"""Tekstur tokoh karangan: kulit dilukis prosedural (bukan foto), batik, gambar dino, rambut."""
import os, sys, pickle
os.environ['BUSANA'] = 'kasual'
import numpy as np, cv2
from scipy.ndimage import gaussian_filter
import mh, tekstur as X
from geo import BVH, unit, smooth
from bangun_garis import garis

ID = sys.argv[1]; K = os.environ.get('KERJA', 'kerja') + '/' + ID; X.OUT = f'{K}/tex'; os.makedirs(X.OUT, exist_ok=True)
rng = np.random.default_rng(4); simpan = X.simpan; blur = lambda a, s: cv2.GaussianBlur(a, (0, 0), s)
GAYA = {
    'zaskia': dict(kulit=(203, 150, 118), bibir=(178, 78, 78), bibir_a=.70, alis=(66, 44, 36), alis_a=.60, alis_naik=.035, alis_n=260, alis_t=.021, pipi=(206, 112, 98), pipi_a=.22, garis_mata=.85, usia=0., rambut=0.),
    'syereyansh': dict(kulit=(200, 147, 112), bibir=(186, 98, 90), bibir_a=.42, alis=(38, 27, 22), alis_a=.55, alis_naik=.035, alis_n=200, alis_t=.034, pipi=(212, 112, 94), pipi_a=.30, garis_mata=.40, usia=0., rambut=.9),
    'yayan': dict(kulit=(166, 113, 82), bibir=(134, 80, 70), bibir_a=.42, alis=(92, 84, 80), alis_a=.75, alis_naik=.035, alis_n=320, alis_t=.060, pipi=(170, 96, 74), pipi_a=.14, garis_mata=.35, usia=1., rambut=.55),
}
BIBIR = [61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291, 375, 321, 405, 314, 17, 84, 181, 91, 146]
ALIS = (([70, 63, 105, 66, 107], [46, 53, 52, 65, 55]), ([300, 293, 334, 296, 336], [276, 283, 282, 295, 285]))
MATA = (([33, 246, 161, 160, 159, 158, 157, 173, 133], [33, 7, 163, 144, 145, 153, 154, 155, 133]), ([263, 466, 388, 387, 386, 385, 384, 398, 362], [263, 249, 390, 373, 374, 380, 381, 382, 362]))


def lukis(lm, G, atas):
    """riasan wajah di bidang depan -> warna, alfa, faktor gelap. Skala S piksel per dm"""
    S = 700; W, H = int(2.6 * S), int(3. * S); px = lambda p: np.c_[(np.asarray(p)[:, 0] + 1.3) * S, (atas - np.asarray(p)[:, 1]) * S]; C = np.zeros((H, W, 3), np.float32); A = np.zeros((H, W), np.float32); D = np.ones((H, W), np.float32)
    def timpa(m, c):
        nonlocal C, A
        m = np.clip(m, 0, 1); a = m + A * (1 - m); C = np.where(a[..., None] > 1e-4, (np.array(c, np.float32) * m[..., None] + C * (A * (1 - m))[..., None]) / np.maximum(a, 1e-4)[..., None], C); A = a
    poli = lambda P: (lambda m: (cv2.fillPoly(m, [np.round(P * 8).astype(np.int32)], 255, cv2.LINE_AA, 3), m.astype(np.float32) / 255)[1])(np.zeros((H, W), np.uint8))
    def gores(P, r, a=1.):  # garis meruncing
        m = np.zeros((H, W), np.uint8); P = np.asarray(P)
        for p, q, t in zip(P[:-1], P[1:], np.broadcast_to(r, len(P))[1:]): cv2.line(m, tuple(np.round(p * 8).astype(int)), tuple(np.round(q * 8).astype(int)), 255, max(1, int(round(t))), cv2.LINE_AA, 3)
        return m.astype(np.float32) / 255 * a
    y, x = np.mgrid[:H, :W].astype(np.float32); bulat = lambda c, rx, ry: np.exp(-(((x - c[0]) / (rx * S)) ** 2 + ((y - c[1]) / (ry * S)) ** 2))
    L = px(lm)
    for i in (50, 280): timpa(bulat(L[i] + [0, .02 * S], .27, .20) * G['pipi_a'], G['pipi'])
    timpa(bulat(L[4], .14, .12) * G['pipi_a'] * .7, G['pipi']); timpa(bulat(L[152], .22, .13) * G['pipi_a'] * .35, G['pipi'])
    # bibir: tepi lembut, garis tengah lebih gelap, guratan halus
    m = blur(poli(L[BIBIR]), .012 * S); n = blur(rng.normal(0, 1, (H, W)).astype(np.float32), 1.2); n = cv2.blur(n, (1, 25)); m = m * (1 + n * .8); timpa(m * G['bibir_a'], G['bibir'])
    P = L[[61, 78, 191, 80, 81, 82, 13, 312, 311, 310, 415, 308, 291]]; D *= 1 - blur(gores(P, .014 * S), .008 * S) * .5
    # kelopak
    for (u, b) in MATA:
        Q = L[u]; k = np.linspace(0, 1, 40); q = np.stack([np.interp(k * 8, np.arange(9), Q[:, j]) for j in range(2)], -1)
        D *= 1 - np.clip(blur(gores(q - [0, .012 * S], .030 * S * (1 - .6 * k)), .006 * S), 0, 1) * G['garis_mata']
        q2 = q - np.array([0, 1]) * (.075 * S * np.sin(np.pi * np.clip(k * .9 + .08, 0, 1)) ** .6)[:, None]; D *= 1 - blur(gores(q2, .010 * S), .010 * S) * .28
        D *= 1 - blur(gores(L[b], .012 * S), .010 * S) * .22; D *= 1 - bulat(Q[4] - [0, .03 * S], .20, .08) * (.10 if G['usia'] < .5 else .14)
        if G['usia']: D *= 1 - bulat(L[b][4] + [0, .12 * S], .20, .07) * .10
    # alis: helai demi helai
    for sg, (u, b) in zip((-1, 1), ALIS):
        U, B = L[u].copy(), L[b].copy(); ang = np.array([0, 0, .1, .5, 1.]) * G['alis_naik'] * S; U[:, 1] -= ang; B[:, 1] -= ang; k = np.linspace(0, 1, G['alis_n']); lap = np.zeros((H, W), np.float32)
        for t in k:
            f = rng.random(); a_ = np.array([np.interp(t * 4, np.arange(5), U[:, j]) for j in (0, 1)]); c_ = np.array([np.interp(t * 4, np.arange(5), B[:, j]) for j in (0, 1)]); c = (a_ + c_) / 2; g = c + (a_ - c_) / max(np.linalg.norm(a_ - c_), 1) * (f - .5) * 2 * G['alis_t'] * S * (.45 + .55 * np.sin(np.pi * np.clip(t * .75 + .25, 0, 1)))
            d = np.array([sg * (.35 + .65 * (1 - t)), -.85 * t + .10 * (1 - t) * (1 if f < .5 else 3) * (f - .3)]); d /= np.linalg.norm(d); l = rng.uniform(.5, .9) * G['alis_t'] * S; cv2.line(lap, tuple((g * 8).astype(int)), tuple(((g + d * l) * 8).astype(int)), 1., 2, cv2.LINE_AA, 3)
        timpa(np.clip(blur(lap, 5) * 1.1, 0, 1) * G['alis_a'], G['alis']); timpa(blur(lap, 1.0) * .6 * G['alis_a'], G['alis'])
    D *= 1 - (bulat(L[98] + [.07 * S, -.005 * S], .045, .026) + bulat(L[327] - [.07 * S, .005 * S], .045, .026)) * .5
    if G['usia']:   # kerut halus: dahi, sudut mata, senyum
        for j, yy in enumerate((.24, .40, .55)):
            t = np.linspace(-1, 1, 30); q = np.c_[t * (.52 - .05 * j), lm[9, 1] + yy + .05 * np.cos(t * 2.6) + .012 * np.sin(t * 9 + j)]; D *= 1 - blur(gores(px(q), .010 * S * (1 - t ** 2) + 1), .010 * S) * .20
        for sg, i in ((-1, 33), (1, 263)):
            for an in (-.35, 0., .35): t = np.linspace(.05, .24, 9); q = lm[i, :2] + np.c_[sg * t * np.cos(an), t * np.sin(an) - .15 * t ** 1.3]; D *= 1 - blur(gores(px(q), .008 * S), .007 * S) * .22
        for u in ([129, 203, 206, 216, 212], [358, 423, 426, 436, 432]): D *= 1 - blur(gores(L[u], .016 * S), .022 * S) * .24
        for q in rng.normal(0, 1, (22, 2)) * [.55, .5] + [0, lm[4, 1] + .3]: D *= 1 - bulat(px([q])[0], .012 * rng.uniform(.6, 1.6), .012) * .22
    return C, A, D, px


def kulit():
    D = pickle.load(open(f'{K}/bagian.pkl', 'rb')); G = GAYA[ID]; B = D['BAG']['kulit']; v, t, uv, asal = B['v'], B['t'], B['uv'], B['asal']; V, Vr, tb, lm = D['V'], D['Vr'], D['TB'], D['lm']; N = 2048; vn = mh.vnormals(V, tb); atas = V[np.unique(tb), 1].max() + .1
    # oklusi lembut per titik
    bv = BVH(V, tb); q = rng.normal(size=(40, 3)); q = unit(q); ao = np.ones(len(V))
    for i in np.unique(asal):
        d = q * np.sign(q @ vn[i])[:, None]; o = V[i] + vn[i] * .012; w = d @ vn[i]; h = np.array([1. if (z := bv.ray(o, e)[0]) is None else min(1, np.linalg.norm(z - o) / .55) for e in d]); ao[i] = (w * h).sum() / w.sum()
    xy = np.c_[uv[:, 0] * N, (1 - uv[:, 1]) * N]; tid, bc = mh.raster(xy, np.zeros(len(v)), t, N, N); ada = tid >= 0; T = t[tid[ada]]; w = bc[ada]; f = lambda a: (a[asal][T] * (w[..., None] if a.ndim > 1 else w)).sum(1); P, R, n, a = f(V), f(Vr), f(vn), f(ao)
    base = np.array(G['kulit'], float); no = rng.normal(0, 1, (N, N)).astype(np.float32); hal = blur(no, 1.3) * 4.5; sed = blur(no, 9) * 32; bes = blur(no, 46) * 160
    col = base * (1 + .014 * hal[ada] + .016 * sed[ada] + .02 * bes[ada])[:, None]; g = 1 - a[:, None]; col *= 1 - g * np.array([.38, .52, .56])
    C, A, Dk, px = lukis(lm, G, atas); q = px(P).astype(np.float32); s = lambda I: X_smp(I, q); muka = np.clip((n[:, 2] - .02) / .25, 0, 1) * (P[:, 2] > lm[234, 2] - .1) * (P[:, 1] > lm[152, 1] - .15); al = (s(A) * muka)[:, None]; col = col * (1 - al) + s(C) * al; col *= (1 - (1 - s(Dk)) * muka)[:, None]
    uvx = np.c_[np.nonzero(ada)[1] / N, 1 - np.nonzero(ada)[0] / N]; mulut = (uvx[:, 0] > .19) & (uvx[:, 0] < .32) & (uvx[:, 1] > .55) & (uvx[:, 1] < .68) & (R[:, 1] > 7.6); col[mulut] = np.array([77, 34, 32.])
    teli = ((uvx[:, 0] < .175) & (uvx[:, 1] > .55) & (uvx[:, 1] < .7)) | ((np.abs(R[:, 0]) > .9) & (R[:, 1] > 8.3) & (R[:, 2] < .6)); col[teli] *= [1.02, .92, .90]
    if G['rambut']:
        d = R[:, 1] - garis(np.arctan2(R[:, 0], R[:, 2] - .28)) + (.10 if ID == 'syereyansh' else 0); d[(R[:, 1] < 8.2) | teli | ((R[:, 2] > .75) & (np.abs(R[:, 0]) < .55) & (R[:, 1] < 9.35))] = -1; rb = np.clip((d + .05 + .03 * hal[ada]) / .22, 0, 1)[:, None] * G['rambut']; col = col * (1 - rb) + np.array([30, 24, 22.] if ID != 'yayan' else [96, 88, 84.]) * rb
    im = np.zeros((N, N, 3), np.float32); im[ada] = col; ms = ada.astype(np.uint8)
    for _ in range(10):
        b = cv2.blur(im * ms[..., None], (3, 3)); wt = cv2.blur(ms.astype(np.float32), (3, 3)); new = (wt > 0) & (ms == 0); im[new] = (b / np.maximum(wt, 1e-6)[..., None])[new]; ms[new] = 1
    im[ms == 0] = base; simpan('kulit', im)
    M = 512; z = lambda s_, a_: gaussian_filter(rng.normal(0, 1, (M, M)), s_, mode='wrap') * s_ * a_; simpan('kaki', base * (1 + z(1.2, .02) + z(9, .02) + z(40, .025))[..., None])


def X_smp(I, q):
    L = 1000; n = len(q); k = -(-n // L); q = np.r_[q, np.repeat(q[-1:], k * L - n, 0)].reshape(k, L, 2); o = cv2.remap(I.astype(np.float32), q[..., 0], q[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); return o.reshape((-1,) + I.shape[2:])[:n]


def batik_y():
    """mega mendung + bunga: motif karangan sendiri, warna biru nila & sogan"""
    S = 1024; im = np.zeros((S, S, 3), np.float32) + np.array([17, 24, 42.]); lap = lambda c, m: im * (1 - m[..., None]) + np.array(c, np.float32) * m[..., None]
    pal = [(196, 170, 124), (20, 34, 62), (44, 74, 110), (84, 112, 134), (150, 104, 58)]
    for cx, cy, R, bl in ((.25, .22, .20, 1), (.75, .47, .20, -1), (.25, .72, .20, -1), (.75, .97, .20, 1)):
        for r, c in zip((1.06, 1., .78, .56, .34), pal):
            m = np.zeros((S, S), np.uint8)
            for dx, dy, q in ((0, 0, 1), (-.62, .22, .62), (.62, .22, .62), (-1.12, .38, .36), (1.12, .38, .36), (.32 * bl, -.42, .62)):
                rr = R * q * r - R * .5 * (1 - r) * q * .2
                for ox in (-1, 0, 1):
                    for oy in (-1, 0, 1): cv2.ellipse(m, (int((cx + ox + dx * R * .95) * S * 8), int((cy + oy + dy * R) * S * 8)), (int(rr * S * 8), int(rr * .62 * S * 8)), 0, 0, 360, 255, -1, cv2.LINE_AA, 3)
            im = lap(c, m.astype(np.float32) / 255)
    k = X.Kanvas(1, 1, S, (True, True))
    for i, (x, y) in enumerate(((.75, .20), (.25, .47), (.75, .72), (.25, .97), (.5, .33), (.0, .33), (.5, .83), (.0, .83))): k.kembang(x, y, .085 if i < 4 else .045, 8 if i < 4 else 5, i)
    im = lap((158, 100, 48), blur(k.m, .7)); d = X.Kanvas(1, 1, S, (True, True))
    for x, y in rng.random((150, 2)): d.garis([[x, y], [x + 1e-3, y]], .003)
    im = lap((170, 146, 106), d.m * .7); simpan('batik_y', im * (1 + .07 * gaussian_filter(rng.normal(0, 1, (S, S)), 12, mode='wrap') * 12)[..., None])


def batik_z():
    """kawung + sulur, krem di atas marun"""
    S = 1024; k = X.Kanvas(1, 1, S, (True, True)); n = 6; p = 1 / n
    for i in range(n):
        for j in range(n):
            x, y = (i + .5) * p, (j + .5) * p
            for a in range(4): b = a * np.pi / 2 + np.pi / 4; k.daun(x + np.cos(b) * p * .10, y + np.sin(b) * p * .10, b - .17, p * .52, p * .15)
            k.garis([[x, y], [x + 1e-3, y]], p * .06); k.kembang(x + p / 2, y, p * .13, 6); k.garis([[x, y + p / 2], [x + 1e-3, y + p / 2]], p * .03)
    m = blur(k.m, .7)[..., None]; simpan('batik_z', np.array([92, 32, 40.]) * (1 - m) + np.array([224, 190, 146.]) * m)


def gambar():
    """dino kecil bersepeda roket: gambar orisinal untuk kaos"""
    S = 1024; Z = 4; m = np.zeros((S, S, 4), np.float32); y, x = np.mgrid[:S, :S] / S
    def isi(P, c, garis_=.0):
        a = np.zeros((S, S), np.uint8); cv2.fillPoly(a, [np.round(np.array(P) * S * 8).astype(np.int32)], 255, cv2.LINE_AA, 3); a = a / 255.; m[..., :3] = m[..., :3] * (1 - a[..., None]) + np.array(c) * a[..., None]; m[..., 3] = np.maximum(m[..., 3], a)
    def halus(P, n=16):
        P = np.array(P, float); Q = []
        for i in range(len(P)):
            a, b, c, d = P[i - 1], P[i], P[(i + 1) % len(P)], P[(i + 2) % len(P)]
            for t in np.linspace(0, 1, n, endpoint=False): Q.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
        return np.array(Q)
    bul = lambda c, r, r2=None: np.c_[c[0] + r * np.cos(np.linspace(0, 6.283, 60)), c[1] + (r2 or r) * np.sin(np.linspace(0, 6.283, 60))]
    isi(bul((.5, .5), .47), (250, 226, 170)); isi(bul((.5, .5), .435), (38, 118, 116))
    for q in rng.random((26, 2)): 
        if np.hypot(*(q - .5)) < .40: isi(bul(q, .007), (250, 226, 170))
    isi(halus([(.10, .80), (.35, .73), (.65, .73), (.90, .80), (.70, .90), (.50, .93), (.30, .90)]), (24, 78, 80))
    hj, gl, pr = (150, 200, 84), (96, 150, 58), (240, 236, 170)
    bdn = halus([(.17, .62), (.30, .69), (.38, .56), (.43, .42), (.42, .27), (.50, .17), (.64, .16), (.76, .22), (.78, .31), (.70, .36), (.60, .37), (.60, .48), (.63, .60), (.58, .73), (.45, .76), (.33, .77), (.21, .73)])
    for a, b in (((.44, .22), (.36, .24)), ((.41, .34), (.33, .34)), ((.40, .46), (.32, .45)), ((.35, .58), (.27, .54)), ((.25, .67), (.20, .58))): isi([(a[0] + .05, a[1] - .05), b, (a[0] + .03, a[1] + .07)], (240, 140, 46))
    isi((bdn - .5) * 1.0 + .5, hj); isi(halus([(.47, .44), (.56, .43), (.585, .58), (.55, .70), (.46, .72), (.43, .60)]), pr)
    isi(halus([(.37, .70), (.48, .70), (.50, .80), (.54, .83), (.52, .86), (.38, .86)]), gl); isi(halus([(.52, .70), (.60, .70), (.61, .80), (.66, .83), (.64, .86), (.52, .86)]), hj); isi(halus([(.57, .46), (.68, .45), (.72, .49), (.68, .52), (.57, .52)]), gl)
    isi(bul((.60, .235), .045), (255, 255, 255)); isi(bul((.612, .24), .024), (24, 24, 30)); isi(bul((.620, .230), .008), (255, 255, 255)); isi(bul((.745, .245), .009), (60, 96, 36)); isi(halus([(.60, .325), (.68, .335), (.765, .30), (.70, .352), (.62, .348)]), (90, 40, 40)); isi(bul((.555, .305), .024, .016), (238, 150, 110))
    for i in range(3): isi([(.66 + i * .028, .333 - i * .004), (.672 + i * .028, .352 - i * .004), (.684 + i * .028, .329 - i * .005)], (255, 255, 250))
    m[..., 3] *= 255; simpan('gambar', m)


def helai():
    S = 256; c = np.array([30, 21, 17.]); t = np.repeat(gaussian_filter(rng.normal(0, 1, S), 1.2, mode='wrap')[None], S, 0) * 1.6; g = np.linspace(1.35, .75, S)[:, None]; simpan('helai', c * np.clip((1 + .45 * t) * g, .3, 2.6)[..., None])


def uban():
    S = 128; t = np.repeat(rng.random(S)[None], S, 0); simpan('uban', (np.array([70, 64, 60.]) * (1 - t[..., None]) + np.array([188, 184, 178.]) * t[..., None]))


def rambut_uban():
    X.rambut(); im = cv2.imread(f'{X.OUT}/rambut.png', -1).astype(float); im[..., :3] = im[..., :3] * 3. + 24 + 50 * rng.random(im.shape[1])[None, :, None]; cv2.imwrite(f'{X.OUT}/rambut.png', np.clip(im, 0, 255).astype(np.uint8))


if __name__ == '__main__':
    kulit(); X.kain(); X.mata()
    for f in dict(zaskia=[batik_z], syereyansh=[X.rib_n, gambar, helai], yayan=[batik_y, uban, rambut_uban])[ID]: f()
    print('tekstur', ID)
