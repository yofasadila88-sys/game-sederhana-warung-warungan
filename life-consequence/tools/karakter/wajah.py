"""Mencocokkan wajah mesh ke foto referensi.
1. Deteksi 478 landmark di foto dan di render mesh dasar (MediaPipe).
2. Landmark render -> titik barycentric pada mesh = korespondensi otomatis.
3. Procrustes + thin-plate spline membengkokkan kepala mengikuti foto."""
import os, sys
import numpy as np, cv2
from scipy.interpolate import RBFInterpolator
import mh

_det = None


def deteksi(im, box=None, k=1):
    """im: RGB uint8. box: (x,y,w,h). -> (478,3) piksel gambar asli."""
    global _det
    import mediapipe as mp
    from mediapipe.tasks import python as P
    from mediapipe.tasks.python import vision as V
    if _det is None:
        _det = V.FaceLandmarker.create_from_options(V.FaceLandmarkerOptions(
            base_options=P.BaseOptions(model_asset_path=os.environ.get('FACE_TASK', 'face_landmarker.task')),
            min_face_detection_confidence=.2, min_face_presence_confidence=.2))
    x, y, w, h = box or (0, 0, im.shape[1], im.shape[0])
    c = cv2.resize(im[y:y + h, x:x + w], None, fx=k, fy=k, interpolation=cv2.INTER_CUBIC)
    r = _det.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(c)))
    if not r.face_landmarks: return None
    return np.array([[p.x * w + x, p.y * h + y, p.z * w] for p in r.face_landmarks[0]])


def procrustes(A, B, w=None):
    """s,R,t sehingga s*A@R+t ~ B"""
    w = np.ones(len(A)) if w is None else w
    w = w / w.sum(); a = w @ A; b = w @ B
    U, S, Vt = np.linalg.svd((A - a).T @ ((B - b) * w[:, None]))
    d = np.sign(np.linalg.det(U @ Vt)); D = np.diag([1, 1, d])
    R = U @ D @ Vt; s = (S * [1, 1, d]).sum() / (w @ ((A - a) ** 2).sum(1))
    return s, R, b - s * a @ R


def render_kepala(v, faces, groups, cx, cy, s, W=700, H=800):
    """render sederhana dengan mata, alis, bibir supaya detektor mengenali wajah"""
    keep = [f for f, g in zip(faces, groups) if g in ('body', 'helper-l-eye', 'helper-r-eye')]
    t = mh.tris(keep); n = mh.vnormals(v, t)
    ok = v[t].min(1)[:, 1] > cy - 3; t = t[ok]
    xy = np.c_[(v[:, 0] - cx) * s + W / 2, H / 2 - (v[:, 1] - cy) * s]
    tid, bc = mh.raster(xy, v[:, 2], t, W, H)
    N = (n[t[tid]] * bc[..., None]).sum(2)
    L = np.array([.15, .35, .9]); sh = np.clip(N @ L / np.linalg.norm(L), 0, 1) * .7 + .3
    im = sh[..., None] * np.array([215, 165, 135.]); im[tid < 0] = 25
    P = (v[t[tid]] * bc[..., None]).sum(2)
    for g in ('l', 'r'):
        ev = np.unique([i for f, q in zip(faces, groups) if q == f'helper-{g}-eye' for i in f])
        c = (v[ev].min(0) + v[ev].max(0)) / 2; r = (v[ev].max(0) - v[ev].min(0))[1] / 2
        eye = np.linalg.norm(P - c, axis=2) < r * 1.004
        eye &= np.isin(tid, np.nonzero(np.isin(t, ev).any(1))[0])
        im[eye] = 235
        d = np.linalg.norm(P[..., :2] - c[:2], axis=2)
        im[eye & (d < r * .48)] = 30
    return np.clip(im, 0, 255).astype(np.uint8), t, tid, bc


def cocokkan(v, faces, groups, foto_lm, zmix=.6, tampil=None):
    """-> v baru, dict info (kamera proyeksi foto, korespondensi)"""
    body = np.unique(mh.tris([f for f, g in zip(faces, groups) if g == 'body']))
    top = v[body, 1].max(); cy = top - 1.25; s = 230
    im, t, tid, bc = render_kepala(v, faces, groups, 0, cy, s)
    lm = deteksi(im)
    if tampil:
        q = im.copy()
        for p in lm: cv2.circle(q, (int(p[0]), int(p[1])), 1, (0, 255, 0), -1)
        cv2.imwrite(tampil, q[..., ::-1])
    px = np.clip(lm[:, :2].round().astype(int), 0, [im.shape[1] - 1, im.shape[0] - 1])
    T = tid[px[:, 1], px[:, 0]]; ok = (T >= 0)
    src = (v[t[T]] * bc[px[:, 1], px[:, 0]][..., None]).sum(1)
    src[:, 0] = (lm[:, 0] - 350) / s; src[:, 1] = cy - (lm[:, 1] - 400) / s
    # foto: y ke bawah & z menjauh -> balik
    A = foto_lm * [1, -1, -1]
    w = np.ones(478); w[468:] = 0; w[~ok] = 0
    sc, R, tr = procrustes(A[:468], src[:468], w[:468])
    dst = sc * A @ R + tr
    return dict(src=src, dst=dst, ok=ok, s=sc, R=R, t=tr, A=A, w=w)


def bengkokkan(v, faces, groups, d, zmix=.6, tahan=None):
    src, e = d['src'], d['dst'] - d['src']
    w = d['ok'].copy(); w[468:] = False
    w &= np.abs(e).max(1) < .35
    e = e * [1, 1, zmix]
    body = np.unique(mh.tris([f for f, g in zip(faces, groups) if g == 'body']))
    top = v[body, 1].max()
    # jangkar: tengkorak belakang/atas dan leher tidak ikut bergeser
    b = v[body]
    skull = b[(b[:, 1] > top - 2.0) & ((b[:, 2] < src[w, 2].min() - .9) | (b[:, 1] > src[w, 1].max() + .55))]
    neck = b[(b[:, 1] < src[w, 1].min() - .45) & (b[:, 1] > src[w, 1].min() - 1.6) & (np.abs(b[:, 0]) < 1.2)]
    rng = np.random.default_rng(1)
    pick = lambda a, n: a[rng.choice(len(a), min(n, len(a)), False)]
    S = np.r_[src[w], pick(skull, 90), pick(neck, 90)]
    D = np.r_[e[w], np.zeros((len(S) - w.sum(), 3))]
    S, u = np.unique(S.round(5), axis=0, return_index=True); D = D[u]
    rbf = RBFInterpolator(S, D, kernel='thin_plate_spline', smoothing=2e-4)
    out = v.copy()
    m = v[:, 1] > src[w, 1].min() - 1.7
    near = m & (np.abs(v[:, 0]) < 1.5)
    fall = np.clip((v[near, 1] - (src[w, 1].min() - 1.6)) / .8, 0, 1)
    disp = rbf(v[near]) * fall[:, None]
    out[near] += disp
    return out, rbf


def proyektor(d, v_lm, foto_lm):
    """fungsi 3D mesh -> piksel foto; residu landmark dikoreksi RBF 2D"""
    w = d['w'] > 0
    def lin(P):
        A = (P - d['t']) @ d['R'].T / d['s']
        return np.c_[A[:, 0], -A[:, 1]], A[:, 2]
    p, _ = lin(v_lm[w])
    S, u = np.unique(v_lm[w].round(5), axis=0, return_index=True)
    r = RBFInterpolator(S, (foto_lm[w, :2] - p)[u], kernel='thin_plate_spline', smoothing=1e-3, neighbors=60)
    def f(P):
        q, z = lin(P)
        return q + r(P), z
    return f
