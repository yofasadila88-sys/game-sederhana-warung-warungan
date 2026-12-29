"""Semua tekstur: kulit (dipanggang dari foto), bordir, batik, mata, rambut."""
import os, sys, pickle
import numpy as np, cv2
import scipy.sparse as sp, scipy.sparse.linalg as sla
from scipy.ndimage import gaussian_filter
import mh, wajah

K = os.environ.get('KERJA', 'kerja'); OUT = f'{K}/tex'; os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(3)


def simpan(n, im):
    im = np.clip(im, 0, 255).astype(np.uint8)
    cv2.imwrite(f'{OUT}/{n}.png', im[..., ::-1] if im.shape[-1] == 3 else im[..., [2, 1, 0, 3]])


# ================= ragam hias =================
class Kanvas:
    """tinggi benang emas di kanvas; satuan bebas, skala s piksel"""
    def __init__(k, w, h, s, ulang=(False, False)):
        k.W, k.H, k.s, k.ulang = int(w * s), int(h * s), s, ulang; k.halo = 0; k.m = np.zeros((k.H, k.W), np.float32)

    def garis(k, P, r):
        r = np.broadcast_to(np.asarray(r, float), len(P))
        if k.halo: k._gores(P, r + k.halo, 0.)
        k._gores(P, r, 1.)

    def _gores(k, P, r, isi):
        P = np.asarray(P, float) * k.s; r = r * k.s
        for ox in ((-k.W, 0, k.W) if k.ulang[0] else (0,)):
            for oy in ((-k.H, 0, k.H) if k.ulang[1] else (0,)):
                Q = P + [ox, oy]
                if Q[:, 0].max() < -40 or Q[:, 0].min() > k.W + 40 or Q[:, 1].max() < -40 or Q[:, 1].min() > k.H + 40: continue
                for a, b, c in zip(Q[:-1], Q[1:], r[1:]):
                    cv2.line(k.m, tuple((a * 16).astype(int)), tuple((b * 16).astype(int)), isi, max(1, int(round(c * 2))), cv2.LINE_AA, 4)

    def daun(k, x, y, a, L, l):
        """tetes/daun runcing dari (x,y) arah a"""
        s = np.linspace(0, 1, 14); r = l * np.sin(np.pi * s ** .75) ** .8
        b = a + .35 * s; P = np.c_[x + np.cumsum(np.cos(b)) * L / 14, y + np.cumsum(np.sin(b)) * L / 14]; k.garis(P, np.maximum(r, .002))
        if k.halo and l > .022: k._gores(P[2:11], np.full(9, .0035), 0.)

    def helai(k, x, y, a, L, l, n=3, buka=.55):
        """daun akantus berlobus"""
        for q in sorted(np.linspace(-1, 1, 2 * n - 1), key=lambda z: -abs(z)): k.daun(x, y, a - .17 + q * buka * 1.4, L * (1 - .42 * abs(q)), l * (1 - .3 * abs(q)))

    def ikal(k, x, y, a, R, arah=1, putaran=1.35, tebal=.09, daun=True):
        """sulur spiral (akantus): mulai di (x,y) menuju a, menggulung ke dalam"""
        n = 60; s = np.linspace(0, 1, n); rr = R * (1 - .80 * s ** .9); th = a - arah * np.pi / 2 + arah * s * putaran * 2 * np.pi
        c = np.array([x, y]) - R * np.array([np.cos(th[0]), np.sin(th[0])]); P = c + rr[:, None] * np.c_[np.cos(th), np.sin(th)]
        k.garis(P, R * tebal * (1.15 - .55 * s)); e = P[-1]; k.garis([e, e + 1e-3], R * tebal * 1.7)
        if daun:
            for q in np.linspace(.08, .52, 6):
                i = int(q * n); t = th[i]; k.daun(*P[i], t + arah * .75, R * .52 * (1 - q * .5), R * .105)
        return P

    def kembang(k, x, y, R, n=5, a0=0.):
        for i in range(n):
            a = a0 + i * 2 * np.pi / n; k.daun(x + np.cos(a) * R * .22, y + np.sin(a) * R * .22, a - .17, R * .85, R * .2)
        k.garis([[x, y], [x + 1e-3, y]], R * .16)


def emas(m, s, warna=(196, 158, 108)):
    """tinggi benang -> warna RGB, tinggi"""
    d = cv2.distanceTransform((m > .5).astype(np.uint8), cv2.DIST_L2, 5); h = np.clip(d / (s * .03), 0, 1) ** .6
    H, W = m.shape; y, x = np.mgrid[:H, :W]; ben = .5 + .5 * np.sin((x * .8 + y * 1.0) * 2 * np.pi / 5.)
    nz = cv2.GaussianBlur(rng.normal(0, 1, m.shape).astype(np.float32), (0, 0), 1.2) * 2
    L = .50 + .42 * h + .14 * ben * h + .07 * nz
    return np.clip(np.array(warna)[None, None] * L[..., None] * 1.12, 0, 255), h * (.8 + .2 * ben)


def normal(h, kuat):
    gx = cv2.Sobel(h.astype(np.float32), cv2.CV_32F, 1, 0) * kuat; gy = cv2.Sobel(h.astype(np.float32), cv2.CV_32F, 0, 1) * kuat
    n = np.dstack([-gx, gy, np.ones_like(h)]); n /= np.linalg.norm(n, axis=2, keepdims=True); return n * 127.5 + 127.5


def lajur_dada(S):  # lebar: 0 = luar (kanan badan), 1.0 = bukaan
    k = Kanvas(5, 1.0, S); k.halo = .007
    x = .30; i = 0
    while x < 4.6:
        s = 1 if i % 2 else -1
        k.helai(x + .30, .66, -1.25, .40, .032, 3, .5); k.helai(x - .02, .52, -2.3, .34, .030, 3, .5)
        P = k.ikal(x + .02, .76, -np.pi / 2 + .5, .19, -1, 1.45, .085); k.kembang(*P[-1], .055, 6)
        k.ikal(x + .30, .74, -np.pi / 2 - .45, .105, 1, 1.4, .10); k.kembang(x + .34, .20 + .07 * (i % 2), .085, 5, i * 1.1)
        k.garis([[x - .1, .77], [x + .06, .735], [x + .3, .75], [x + .5, .77]], .012); k.daun(x + .47, .74, -1.6, .2, .024); k.daun(x + .43, .74, -2.1, .16, .02)
        x += .555; i += 1
    k.halo = 0; k.m[int(.785 * S):] = 0
    for y in (.80, .965): k.garis([[0, y], [5, y]], .011)
    for x in np.arange(0, 5, .05): k.garis([[x, .83], [x + .035, .935]], .012); k.garis([[x + .035, .83], [x, .935]], .008)
    return k.m


def lajur_tepi(S):  # u ulang 3.2 satuan; 0 = tepi kain
    k = Kanvas(3.2, .62, S, (True, False)); k.halo = .006
    for i in range(8):
        x = i * .4; k.helai(x + .29, .17, np.pi / 2, .30, .025, 3, .5)
        P = k.ikal(x + .015, .19, .55, .115, 1, 1.45, .085); k.kembang(*P[-1], .035, 6)
        k.kembang(x + .29, .50, .062, 5, np.pi / 2); k.garis([[x, .165], [x + .2, .185], [x + .4, .165]], .011)
    k.halo = 0; k.m[:int(.15 * S)] = 0
    for y, r in ((.035, .011), (.135, .010)): k.garis([[0, y], [3.2, y]], r)
    for x in np.arange(0, 3.2, .05): k.garis([[x, .06], [x + .03, .11]], .011)
    return k.m


def lajur_manset(S):
    k = Kanvas(2.8, .95, S, (True, False)); k.halo = .007
    for i in range(4):
        x = i * .7; c = x + .35
        k.helai(c, .30, np.pi / 2, .42, .034, 4, .62)
        for s in (-1, 1):
            P = k.ikal(c - s * .33, .24, np.pi / 2 - s * (np.pi / 2 - .5), .15, s, 1.45, .085); k.kembang(*P[-1], .04, 6)
            P = k.ikal(c + s * .03, .55, np.pi / 2 - s * .7, .085, s, 1.4, .1); k.daun(c + s * .05, .24, np.pi / 2 - s * .95 - .17, .22, .024)
        k.helai(c, .66, np.pi / 2, .16, .022, 2, .6); k.kembang(c, .85, .07, 5, np.pi / 2); k.garis([[x, .21], [c, .25], [x + .7, .21]], .013); k.kembang(x, .50, .06, 5, np.pi / 2)
    k.halo = 0; k.m[:int(.19 * S)] = 0
    for y, r in ((.04, .013), (.175, .012)): k.garis([[0, y], [2.8, y]], r)
    for x in np.arange(0, 2.8, .056): k.garis([[x, .075], [x + .035, .14]], .013)
    return k.m


def bordir():
    N = 2048; C = np.zeros((N, N, 3)); A = np.zeros((N, N)); Hh = np.zeros((N, N))
    for fn, v0, v1, balik in ((lajur_dada, .012, .312, False), (lajur_tepi, .345, .645, False), (lajur_manset, .678, .978, False)):
        S = 700; m = fn(S); c, h = emas(m, S); y0, y1 = int(v0 * N), int(v1 * N); sz = (N, y1 - y0)
        f = lambda a: cv2.resize(a.astype(np.float32), sz, interpolation=cv2.INTER_AREA)
        C[y0:y1] = f(c); A[y0:y1] = f(m); Hh[y0:y1] = f(h)
    C[A < .02] = (150, 118, 76)
    # v ke atas -> balik vertikal
    simpan('bordir', np.dstack([C, np.clip(A * 1.3, 0, 1) * 255])[::-1]); simpan('bordir_n', cv2.resize(normal(Hh[::-1], 2.2), (1024, 1024), interpolation=cv2.INTER_AREA))


def kerah():
    S = 900; W = 5.6; k = Kanvas(W, .62, S); k.halo = .006
    for y, r in ((.05, .012), (.575, .014)): k.garis([[0, y], [W, y]], r)
    n = 14; p = W / n
    for i in range(n):
        x = i * p; s = 1 if i % 2 else -1; m = .31
        k.ikal(x + .02, m + s * .02, s * -.9, .125, s, 1.35); k.helai(x + p * .72, m, s * 1.1, .2, .02, 2, .5); k.helai(x + p * .55, m, -s * 1.0, .2, .02, 2, .5)
        k.garis([[x, m], [x + p * .5, m + s * .06], [x + p, m]], .013)
    c, h = emas(k.m, S); b = np.array([17, 17, 22.]); a = k.m[..., None]; im = c * a + b * (1 - a)
    simpan('kerah', cv2.resize(im.astype(np.float32), (2048, 256), interpolation=cv2.INTER_AREA)[::-1]); simpan('kerah_n', cv2.resize(normal(h[::-1], 2.), (2048, 256), interpolation=cv2.INTER_AREA))


def batik_iket():
    S = 1024; k = Kanvas(1, 1, S, (True, True)); pts = []
    for R in (.10, .075, .055, .04, .028, .02):
        for _ in range(1500):
            p = rng.random(2); d = [np.linalg.norm((p - q[:2] + .5) % 1 - .5) - q[2] for q in pts]
            if not d or min(d) > R * .92: pts.append((*p, R * .92))
    k.halo = .004
    for i, (x, y, R) in enumerate(pts):
        R /= .92; a = rng.random() * 6.28
        if R < .03: k.daun(x, y, a, R * 2.2, R * .5)
        elif i % 4 == 3: k.kembang(x, y, R * .95, 6, a)
        else:
            s = 1 if i % 2 else -1; k.helai(x + np.cos(a) * R * .6, y + np.sin(a) * R * .6, a, R * .95, R * .16, 2, .6); P = k.ikal(x - np.cos(a) * R * .2, y - np.sin(a) * R * .8, a, R * .66, s, 1.45, .13)
    dot = Kanvas(1, 1, S, (True, True))
    for x, y in rng.random((160, 2)): dot.garis([[x, y], [x + 1e-3, y]], .0035)
    m = np.maximum(k.m, dot.m * .8); nz = gaussian_filter(rng.normal(0, 1, (S, S)), 14, mode='wrap') * 14
    c = np.array([186, 126, 70.]) * (1 + .22 * nz)[..., None]; im = np.array([20, 16, 17.]) * (1 - m[..., None]) + c * m[..., None]
    simpan('batik_iket', im)


def batik_kain():
    S = 1024; k = Kanvas(1, 1, S, (True, True)); g = Kanvas(1, 1, S, (True, True)); u = np.array([1, 1]) / 2 ** .5; w = np.array([-1, 1]) / 2 ** .5; per = 1 / 2 ** .5
    # pita diagonal: 4 per ubin (jarak antar pita per/4)
    for b in range(4):
        o = w * per * (b + .5) / 4 + np.array([.0, .0]); n = 10 if b % 2 == 0 else 6; L = 2 ** .5
        for e in (-1, 1): 
            q = o + w * per / 8 * .93 * e; k.garis([q - u * .2, q + u * (L + .2)], .0042)
        for i in range(n):
            c = o + u * L * i / n; f = lambda p, q: c + u * p + w * q
            if b % 2 == 0:  # parang
                t = np.linspace(-1, 1, 22); P = np.array([f(.030 * np.sin(z * 2.6) + z * .035, z * .066) for z in t]); k.garis(P, .017 * (1 - np.abs(t) ** 3 * .7)); q = f(.075, .0)
                g.garis(P, .0035); k.kembang(*f(.071, .008), .021, 4, np.pi / 4)
            else:
                k.kembang(*c, .058, 8, i); a = np.pi / 4
                s = 1 if i % 2 else -1; k.ikal(*f(.075, -.045 * s), a + s * .6, .036, s, 1.3, .15, False); k.ikal(*f(.165, .045 * s), a + np.pi + s * .6, .036, s, 1.3, .15, False); k.daun(*f(.118, -.0), a + 1.5 * s, .045, .010); k.daun(*f(.118, 0), a - 1.5 * s, .045, .010)
    m = np.clip(k.m - g.m * .9, 0, 1)[..., None]; nz = gaussian_filter(rng.normal(0, 1, (S, S)), 20, mode='wrap') * 20
    im = np.array([30, 19, 15.]) * (1 - m) + np.array([193, 128, 62.]) * (1 + .16 * nz)[..., None] * m; simpan('batik_kain', im)


def mata():
    S = 512; y, x = np.mgrid[:S, :S]; x = (x + .5) / S * 2 - 1; y = (y + .5) / S * 2 - 1; r = np.hypot(x, y); a = np.arctan2(y, x); I = .50
    ser = np.interp((a + np.pi) / 6.2832 * 200 % 200, np.arange(201), cv2.GaussianBlur(rng.random((1, 201)).astype(np.float32), (0, 0), .8)[0]); f = np.clip(r / I, 0, 1)
    iris = np.array([48, 28, 18.]) * (.55 + .8 * np.sin(np.pi * np.clip((f - .3) / .7, 0, 1)) ** .8 * (.6 + .8 * ser))[..., None]
    sk = np.array([226, 214, 206.]) * (1 - .10 * np.clip((r - I) / .5, 0, 1))[..., None] - np.array([0, 22, 24]) * np.clip((np.abs(x) - .55) / .4, 0, 1)[..., None]
    t = lambda a_, b_, q: np.clip((q - a_) / (b_ - a_), 0, 1)[..., None]
    im = iris * (1 - t(I * .93, I * 1.05, r)) + sk * t(I * .93, I * 1.05, r); im *= 1 - .55 * np.exp(-((r - I * .97) / .035) ** 2)[..., None]; im = im * t(.17, .215, r) + 9 * (1 - t(.17, .215, r)); simpan('mata', im)


def rambut():
    W, h, L = 1024, 72, 9; A = np.zeros((h * L, W)); C = np.zeros((h * L, W, 3)); n = 5200; xs = rng.random(n) * W; ys = rng.random(n) * h; tb = rng.random(n); pj = rng.random(n)
    for k in range(L):
        m = np.zeros((h * 4, W * 2), np.float32); f = k / (L - 1)
        for x, y, b, p in zip(xs, ys, tb, pj):
            rapat = min(1, (h - y) / h * 0 + y / h * 1.8 + .12)      # y besar = jauh dari garis rambut
            if b > rapat or p < f * .72: continue
            r = 2.6 * (1 - .55 * f); cv2.ellipse(m, (int(x * 2), int(y * 4)), (max(1, int(r)), max(2, int(r * 3.2))), 8 * (p - .5), 0, 360, 1., -1, cv2.LINE_AA)
        a = cv2.resize(m, (W, h), interpolation=cv2.INTER_AREA); q = slice((L - 1 - k) * h, (L - k) * h); A[q] = a[::-1]; C[q] = np.array([20, 16, 15.]) * (.7 + .9 * f)
    simpan('rambut', np.dstack([C, np.clip(A * 1.6, 0, 1) * 255]))


def kain():
    """normal map kain wol: anyaman halus + kerut lembut"""
    N = 512; y, x = np.mgrid[:N, :N] * 2 * np.pi / N; h = .22 * (np.sin(x * 64 + np.sin(y * 64)) + np.sin((x + y) * 64)); n = rng.normal(0, 1, (N, N))
    h += gaussian_filter(n, 1.2, mode='wrap') * .35 + gaussian_filter(n, (30, 14), mode='wrap') * 120 + gaussian_filter(rng.normal(0, 1, (N, N)), 34, mode='wrap') * 260; simpan('kain_n', normal(h, .085))


def rib_n():
    """rajutan rib: alur tegak"""
    N = 256; x = np.arange(N) * 2 * np.pi / N; h = np.repeat((np.abs(np.sin(x * 8)) ** .6)[None], N, 0) + rng.normal(0, .03, (N, N)); simpan('rib_n', normal(h, .9))


def kaki():
    """kulit tungkai: warna kulit wajah + variasi halus; v = tinggi"""
    N = 512; k = cv2.imread(f'{OUT}/kulit.png')[0, -1, ::-1].astype(float) * [.98, 1.01, 1.0]; n = lambda s, a: gaussian_filter(rng.normal(0, 1, (N, N)), s, mode='wrap') * s * a
    simpan('kaki', k * (1 + n(1.2, .035) + n(9, .03) + n(40, .03))[..., None])


# ================= kulit =================
def kulit(D, foto):
    B = D['BAG']['kulit']; v, t, uv, asal = B['v'], B['t'], B['uv'], B['asal']; V, V0, FIT = pickle.load(open(f'{K}/fit.pkl', 'rb')); N = 2048
    lm = FIT['foto']; f = wajah.proyektor(FIT, FIT['lm3'], lm)
    im = foto.copy()
    # hapus bola mata dari foto agar tidak tercetak di kelopak
    kiri = [33, 7, 163, 144, 145, 153, 154, 155, 133, 173, 157, 158, 159, 160, 161, 246]; kanan = [263, 249, 390, 373, 374, 380, 381, 382, 362, 398, 384, 385, 386, 387, 388, 466]
    M = np.zeros(im.shape[:2], np.uint8)
    for e in (kiri, kanan): cv2.fillPoly(M, [np.round(lm[e, :2]).astype(np.int32)], 255)
    im = cv2.inpaint(im, cv2.erode(M, np.ones((2, 2))), 4, cv2.INPAINT_TELEA)
    oval = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109]
    P = lm[oval, :2].copy(); m = np.zeros(im.shape[:2], np.uint8); cv2.fillPoly(m, [np.round(P).astype(np.int32)], 255)
    m = cv2.erode(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (13, 13))); hsv = im.astype(float); gelap = (hsv.sum(2) < 230)  # kain/rambut di tepi oval
    tepi_atas = np.zeros_like(m); tepi_atas[:int(lm[10, 1]) + 40] = 1; g = cv2.dilate((gelap & (tepi_atas > 0)).astype(np.uint8), np.ones((9, 9))); alis = np.zeros_like(m)
    for b in ([70, 63, 105, 66, 107, 55, 65, 52, 53, 46], [300, 293, 334, 296, 336, 285, 295, 282, 283, 276]): cv2.fillPoly(alis, [cv2.convexHull(np.round(lm[b, :2]).astype(np.int32))], 1)
    g[cv2.dilate(alis, np.ones((25, 25))) > 0] = 0; m[g > 0] = 0; m = cv2.GaussianBlur(m, (0, 0), 7).astype(np.float32) / 255; m = np.clip(m * 1.6 - .5, 0, 1)
    def smp(I, q):
        n = len(q); L = 1000; k = -(-n // L); q = np.r_[q, np.repeat(q[-1:], k * L - n, 0)].astype(np.float32).reshape(k, L, 2)
        o = cv2.remap(I.astype(np.float32), q[..., 0], q[..., 1], cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE); return o.reshape((-1,) + I.shape[2:])[:n]
    # normal & arah pandang
    tb = mh.tris([a for a, g_ in zip(*[mh.load_obj(f'{mh.MH}/3dobjs/base.obj')[i] for i in (2, 4)]) if g_ == 'body']); vn = mh.vnormals(V, tb); lihat = (np.array([0, 0, 1.]) @ FIT['R'])
    kepala = V[:, 1] > 7.2; q, z = f(V[kepala]); hadap = np.zeros(len(V)); hadap[kepala] = vn[kepala] @ lihat
    wv = np.zeros(len(V)); wv[kepala] = smp(m, q) * np.clip((hadap[kepala] - .12) / .3, 0, 1)
    wv[(V[:, 2] < .35)] = 0
    # warna dasar menerus: harmonik di atas mesh
    kabur = cv2.GaussianBlur(im, (0, 0), 9); cv = np.zeros((len(V), 3)); cv[kepala] = smp(kabur, q); tahu = wv > .95
    pipi = np.median(cv[tahu], 0); print('warna kulit', pipi.round())
    cv[~tahu] = pipi; pinjam = np.unique(tb); bawah = (V[:, 1] < 7.0); tahu2 = tahu | bawah; cv[bawah] = pipi * [.93, .92, .92]
    i = np.r_[tb[:, 0], tb[:, 1], tb[:, 2]]; j = np.r_[tb[:, 1], tb[:, 2], tb[:, 0]]; A = sp.csr_matrix((np.ones(2 * len(i)), (np.r_[i, j], np.r_[j, i])), (len(V),) * 2); A.data[:] = 1
    deg = np.asarray(A.sum(1)).ravel(); bebas = np.nonzero(~tahu2 & (deg > 0))[0]; tet = np.nonzero(tahu2 & (deg > 0))[0]; Lp = sp.diags(deg) - A; sol = sla.splu(Lp[bebas][:, bebas].tocsc()); cv[bebas] = np.c_[tuple(sol.solve(-Lp[bebas][:, tet] @ cv[tet][:, c]) for c in range(3))]
    # panggang
    xy = np.c_[uv[:, 0] * N, (1 - uv[:, 1]) * N]; tid, bc = mh.raster(xy, np.zeros(len(v)), t, N, N); ada = tid >= 0; T = t[tid[ada]]; w = bc[ada]
    PP = (v[T] * w[..., None]).sum(1); base = (cv[asal][T] * w[..., None]).sum(1); mw = (wv[asal][T] * w).sum(1); nn = (vn[asal][T] * w[..., None]).sum(1)
    col = base.copy(); fc = mw > .003; ix = np.nonzero(fc)[0]; qq = np.concatenate([f(PP[c])[0] for c in np.array_split(ix, max(1, len(ix) // 100000))]); c = smp(im, qq); a = mw[ix] * np.clip(smp(m, qq), 0, 1); a = np.clip(a * 1.15, 0, 1)[:, None]
    # bintik/pori halus untuk area tanpa foto
    no = rng.normal(0, 1, (N, N)).astype(np.float32); no = cv2.GaussianBlur(no, (0, 0), 1.6) * 5 + cv2.GaussianBlur(no, (0, 0), 9) * 22; col *= 1 + .009 * no[ada][:, None]
    col[ix] = col[ix] * (1 - a) + c * a
    # rongga mulut, telinga, garis rambut, kuku
    uvx = np.c_[np.nonzero(ada)[1] / N, 1 - np.nonzero(ada)[0] / N]; mulut = (uvx[:, 0] > .19) & (uvx[:, 0] < .32) & (uvx[:, 1] > .55) & (uvx[:, 1] < .68) & (PP[:, 1] > 7.6); col[mulut] = np.array([96, 42, 40.]) * .8
    teli = ((uvx[:, 0] < .175) & (uvx[:, 1] > .55) & (uvx[:, 1] < .7)) | ((np.abs(PP[:, 0]) > .9) & (PP[:, 1] > 8.3) & (PP[:, 2] < .6)); col[teli] = col[teli] * [1.0, .93, .92]
    from bangun_garis import garis
    ang = np.arctan2(PP[:, 0], PP[:, 2] - .28); d = PP[:, 1] - garis(ang); d[(PP[:, 1] < 8.2) | ((PP[:, 2] > .75) & (np.abs(PP[:, 0]) < .55) & (PP[:, 1] < 9.55)) | teli] = -1
    rb = np.clip((d + .05 + .03 * no[ada]) / .22, 0, 1)[:, None]; col = col * (1 - rb * .86) + np.array([24, 19, 18.]) * rb * .86
    im2 = np.zeros((N, N, 3), np.float32); im2[ada] = col; ms = ada.astype(np.uint8)
    for _ in range(10):  # perluas tepi pulau UV
        b = cv2.blur(im2 * ms[..., None], (3, 3)); wt = cv2.blur(ms.astype(np.float32), (3, 3)); new = (wt > 0) & (ms == 0); im2[new] = (b / np.maximum(wt, 1e-6)[..., None])[new]; ms[new] = 1
    im2[ms == 0] = pipi; simpan('kulit', im2)


if __name__ == '__main__':
    D = pickle.load(open(f'{K}/bagian.pkl', 'rb')); apa = sys.argv[2:] or ['bordir', 'kerah', 'kain', 'batik_iket', 'batik_kain', 'mata', 'rambut', 'kulit']
    if not sys.argv[2:] and os.environ.get('BUSANA') == 'kasual': apa = ['kain', 'rib_n', 'mata', 'rambut', 'kulit', 'kaki']
    for a in apa:
        if a == 'kulit': kulit(D, cv2.imread(sys.argv[1])[..., ::-1].copy())
        else: globals()[a]()
