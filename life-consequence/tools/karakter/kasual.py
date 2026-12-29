"""Busana kasual: kaos, jaket bomber, celana pendek, sepatu kets, jam tangan. Tubuh, wajah, dan rangka sama dengan versi Sunda."""
import os, pickle
import numpy as np
from scipy.ndimage import gaussian_filter1d
os.environ['BUSANA'] = 'kasual'
import bangun as B, mh
from geo import *
from rangka import IDX

BAG, H, V, W, TB, badan = B.BAG, B.H, B.V, B.W, B.TB, B.badan
for n in ('beskap', 'bordir', 'kerah', 'emas', 'kain', 'wiru', 'celana', 'sepatu', 'iket', 'jumbai'): del BAG[n]
rng = np.random.default_rng(11)


def arah_luar(m, pusat):
    """balik segitiga yang menghadap ke dalam; pusat(c) = titik sumbu terdekat"""
    v, t, u = m; c = v[t].mean(1); n = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]])
    return (v, t[:, ::-1], u) if ((c - pusat(c)) * n).sum() < 0 else m


sumbu_y = lambda c: np.c_[c[:, 0] * 0, c[:, 1], c[:, 0] * 0 + B.PZ]
leher = lambda a: 6.98 + .70 * smooth(0, np.pi, np.abs(B.wr(a)))            # tinggi garis leher
sudut = lambda P: np.arctan2(P[:, 0], P[:, 2]); jari = lambda P: np.hypot(P[:, 0], P[:, 2]); RL = 1.12


def lubang_leher(v, t, e):  # hanya di sekitar leher, supaya puncak bahu tetap tertutup
    return clip(v, t, np.where(v[:, 1] > 6, np.maximum(leher(sudut(v)) + e - v[:, 1], jari(v) - RL), 1))


def tinggi_leher(ref, a, e):
    y = []
    for q in a:
        h, _ = ref.ray([RL * np.sin(q), 8.2, RL * np.cos(q)], [0, -1, 0]); y.append(max(leher(q) + e, h[1] - .02 if h is not None and h[1] < 8 else 0))
    y = np.array(y); k = smooth(1.2, 2.1, np.abs(B.wr(a))); return gaussian_filter1d(y, 1.5, mode='nearest') * (1 - k) + gaussian_filter1d(y, 6, mode='nearest') * k


# ---------- KAOS ----------
B.tepi = lambda th: .62 + 0 * th
kv, kt = B.beskap(.72); kutuh = BVH(kv, kt); kuw = B.ratakan_bobot(B.bobot_beskap(kv), kt); kv, kt = lubang_leher(kv, kt, .02)
kv, kt = clip(kv, kt, np.maximum(np.minimum(1.45 - np.abs(kv[:, 0]), kv[:, 2]), 1.9 - kv[:, 1]))      # bagian di balik jaket dibuang
kw = kutuh.attr(kv, kuw)
v, t, w = B.lipatan(kv, kt, kw, .05); B.tambah('kaos', (v, t, B.uv_kain(v)), w, 'kaos')


def gelang_leher(ref, a, y0, tinggi, r_atas, tebal, ulang):
    """pita rib berdiri di sekeliling leher"""
    R0, R1 = [], []
    for ai, y, h in zip(a, y0, tinggi):
        d = np.array([np.sin(ai), 0, np.cos(ai)]); o = np.array([0, y - .06, 0]); q, _ = ref.ray(o + d * .05, d); q2, _ = badan.ray(np.array([0, y + h, .06]) + d * .05, d)
        R0.append(1. if q is None else min(RL + .02, np.linalg.norm(q - o))); R1.append(np.linalg.norm(q2 - [0, y + h, .06]) + r_atas if q2 is not None else R0[-1])
    R0, R1 = gaussian_filter1d(R0, 2.5), gaussian_filter1d(R1, 2.5); R1 = np.minimum(R1, R0 + .02)
    def c(f, e): r = R0 * (1 - f) + R1 * f + e; return np.stack([np.sin(a) * r, y0 - .06 + (tinggi + .06) * f, .06 * f + np.cos(a) * r], -1)
    P = np.array([c(0, tebal * .6), c(.3, tebal), c(.7, tebal), c(.95, tebal * .8), c(1.02, tebal * .3), c(.95, -tebal * .3), c(.3, -tebal * .3)]); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P[1], axis=0), axis=1))]
    return arah_luar(grid(P, uv=np.stack(np.broadcast_arrays(s[None] * ulang, np.linspace(0, 1, 7)[:, None]), -1)), lambda c_: c_ * [0, 1, 0])


a = np.linspace(0, 2 * np.pi, 73); m = gelang_leher(kutuh, a, tinggi_leher(kutuh, a, 0), .15 + 0 * a, .05, .045, 1.6); B.tambah('kaos_rib', m, kutuh.attr(m[0], kuw), 'kaos_rib')

# ---------- JAKET ----------
HEM = .98
B.tepi = lambda th: HEM + 0 * th
jv, jt = B.beskap(1.3); utuh = BVH(jv, jt); uw = B.ratakan_bobot(B.bobot_beskap(jv), jt)
buka = lambda y: np.interp(y, [HEM, 2.4, 4.5, 7.2], [.62, .60, .58, .74])     # setengah lebar bukaan depan
jv, jt = lubang_leher(jv, jt, .03); jv, jt = clip(jv, jt, np.maximum(np.abs(jv[:, 0]) - buka(jv[:, 1]), .15 - jv[:, 2]))
v, t, w = B.lipatan(jv, jt, utuh.attr(jv, uw), .07); B.tambah('jaket', (v, t, B.uv_kain(v)), w, 'jaket'); wj = lambda P: utuh.attr(P, uw)


def depan(x, y, e):
    q, n = utuh.ray([x, y, 5.], [0, 0, -1]); return q + n * e if n[2] > 0 else q - n * e


# kerah rib, berhenti di tepi bukaan
a0 = .74; a = np.linspace(a0, 2 * np.pi - a0, 73); d = np.minimum(a - a0, 2 * np.pi - a0 - a); h = .46 * smooth(-.12, .5, d); m = gelang_leher(utuh, a, tinggi_leher(utuh, a, .03), h, .15, .06, 1.5); f = smooth(6.9, 8.0, m[0][:, 1])[:, None] * .5; L = np.zeros((1, len(IDX))); L[0, IDX['neck']] = 1
rib = [m]; rw = [wj(m[0]) * (1 - f) + L * f]
# manset rib
for s, mundur in (('L', .42), ('R', .16)):
    h_, e = H[IDX[f'hand_{s}']], H[IDX[f'forearm_{s}']]; ax = unit(e - h_); o = h_ + ax * mundur; u0 = unit(np.cross(ax, [0, 1, 0])); u1 = np.cross(ax, u0); a = np.linspace(0, 2 * np.pi, 41); D = np.cos(a)[:, None] * u0 + np.sin(a)[:, None] * u1; P = []
    for k, e_ in ((.03, -.05), (-.02, .0), (.0, .035), (.12, .05), (.3, .055), (.45, .045), (.5, .0)):
        r = []
        for q in D: hh, _ = utuh.ray(o + ax * max(k, .03) + q * .02, q); r.append(.45 if hh is None else np.linalg.norm(hh - o - ax * max(k, .03)))
        P.append(o + ax * k + D * (gaussian_filter1d(r, 1.5, mode='wrap') + e_)[:, None])
    P = np.array(P); P[:, 0] = P[:, -1]; m = arah_luar(grid(P, uv=np.stack(np.broadcast_arrays(a[None] / 6.283 * 4, np.linspace(0, 1, 7)[:, None]), -1)), lambda c: o + ax * ((c - o) @ ax)[:, None]); rib.append(m); rw.append(wj(m[0]))
# pita rib bawah
y = np.array([HEM + .02, HEM - .03, HEM, HEM + .15, HEM + .33, HEM + .40, HEM + .42]); ee = [-.06, .0, .04, .055, .055, .04, .0]; th = np.linspace(.36, 2 * np.pi - .36, 121); P = []
for y_, e in zip(y, ee):
    r = []
    for q in th: hh, _ = utuh.ray([0, max(y_, HEM + .03), B.PZ], [np.sin(q), 0, np.cos(q)]); r.append(np.hypot(hh[0], hh[2] - B.PZ))
    P.append(B.pol(th, gaussian_filter1d(r, 1.5) + e, y_ + 0 * th))
P = np.array(P); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P[3], axis=0), axis=1))]; m = arah_luar(grid(P, uv=np.stack(np.broadcast_arrays(s[None] * 1.3, np.linspace(0, 1, 7)[:, None]), -1)), sumbu_y); rib.append(m); rw.append(wj(m[0]))
B.tambah('rib', gabung(*rib), np.concatenate(rw), 'rib')
# ritsleting di kedua tepi, saku miring
pita, logam = [], []
for s in (-1, 1):
    y = np.linspace(HEM + .02, 6.98, 60); P = np.array([[depan(s * (buka(q) + dx), q, e) for q in y] for dx, e in ((-.0, -.03), (.005, .03), (.10, .03), (.12, .0))]); pita.append(arah_luar(grid(P), sumbu_y))
    logam.append(tabung(np.array([depan(s * (buka(q) + .015), q, .04) for q in y]), .02 + .006 * (np.arange(60) % 2), 6))
    k = np.linspace(0, 1, 14); S = np.array([depan(s * (1.35 + .55 * q), 3.35 - 1.0 * q, .025) for q in k]); lb = np.array([.07 * s, .04, 0]); pita.append(arah_luar(grid(np.array([S - lb, S + [0, 0, .015], S + lb])), sumbu_y)); logam.append(tabung(S + [0, 0, .02], .014, 5))
p = depan(buka(HEM) + .015, HEM + .35, .07); logam.append(bola(p, (.03, .09, .02), 8, 6))
m = gabung(*pita); B.tambah('pita', m, wj(m[0]), 'rib'); m = gabung(*logam); B.tambah('logam', m, wj(m[0]), 'perak')


# ---------- CELANA PENDEK ----------
LUTUT = -2.35
def celana_pendek():
    tt = mh.tris([f for f, g in zip(B.FACES, B.GRUP) if g == 'helper-tights']); c = V[tt].mean(1); tt = tt[(c[:, 1] < 2.6) & (c[:, 1] > -3.4) & (np.abs(c[:, 0]) < 2.8)]
    v, t = compact(V, tt); v, t = subdiv(v, t); sisi = np.where(v[:, 0] >= 0, 1, -1); pin = np.array(sum(loops(t), [])); mid = np.abs(v[:, 0]) < .03
    for k in range(5):
        v = laplace(v, t, 6 if k < 3 else 2, .5, pin); q, n, _, _ = badan.near(v); d = ((v - q) * n).sum(1); e = .045 + .185 * smooth(1.2, -2.3, v[:, 1]); v = v + n * np.maximum(e - d, 0)[:, None]
        b = v[:, 1] < -.55; v[b, 0] = np.where(v[b, 0] * sisi[b] < .035, .035 * sisi[b], v[b, 0]); v[mid, 0] = 0
    v, t = clip(v, t, 1.5 - v[:, 1]); return clip(v, t, v[:, 1] - LUTUT)


cv, ct = celana_pendek(); kp = smooth(-1.3, .5, cv[:, 1])[:, None]; cw = B.ratakan_bobot(badan.attr(cv, W) * (1 - kp) + B.bobot_rok(cv) * kp, ct, 8); cel = BVH(cv, ct)
def selangkang():
    """kain yang menjembatani kedua paha; tanpa ini celahnya naik sampai perut"""
    u = np.linspace(-1, 1, 11); y = np.linspace(1.2, -.62, 18); sisi = []
    kena = lambda q, r: all(cel.ray([q * m, r, 5. * s], [0, 0, -s])[0] is not None for m in (-1, 1) for s in (1, -1))
    celah = np.array([next(q for q in np.arange(.02, .8, .02) if kena(q, r)) for r in y]); lb = np.maximum(np.interp(y, [-.62, .1, .8], [.0, .14, .28]), np.maximum(celah, gaussian_filter1d(celah, 1)) + .05)
    for s in (1, -1):   # makin ke bawah makin masuk ke celah paha, bertemu di selangkangan
        z = np.array([[cel.ray([q * l, r, 5. * s], [0, 0, -s])[0][2] * s for q in (-1, 1)] for r, l in zip(y, lb)]); z = gaussian_filter1d(z, 1.2, axis=0)
        Z = z[:, :1] + (z[:, 1:] - z[:, :1]) * (u + 1) / 2 - .02; dalam = .04 + (Z.mean(1) - .08 * s - .04) * smooth(.95, -.5, y) ** 1.3; Z = Z - dalam[:, None] * (1 - np.abs(u) ** 1.6); sisi.append(np.stack([lb[:, None] * u, np.repeat(y[:, None], 11, 1), Z * s], -1))
    k = np.linspace(0, 1, 7)[1:-1, None, None]; bw = sisi[0][-1] * (1 - k) + sisi[1][-1] * k; P = np.concatenate([sisi[0], bw, sisi[1][::-1]])
    m = grid(P); m = arah_luar(m, lambda c: c * [0, 0, 0] + [0, .3, .1]); return m[0], m[1], B.uv_kain(m[0])


sm = selangkang()
v, t, w = B.lipatan(cv, ct, cw, .06); B.tambah('celana_pendek', gabung((v, t, B.uv_kain(v)), sm), np.r_[w, B.ratakan_bobot(cel.attr(sm[0], cw), sm[1], 6)], 'celana_pendek')
jh = []
for s in (-1, 1):   # jahitan keliman, sisi, saku
    c = np.array([1.5 * s, 0, .1]); a = np.linspace(0, 2 * np.pi, 49)[:-1]
    P = []
    for q in a: d = np.array([np.sin(q), 0, np.cos(q)]); hh, _ = cel.ray(c + [0, LUTUT + .22, 0], d); P.append(hh + d * .002 if hh is not None else P[-1])
    jh.append(tabung(np.array(P), .009, 4, True))
    P = [cel.ray([s * 5, y, .02], [-s, 0, 0])[0] for y in np.linspace(.5, LUTUT + .03, 26)]; jh.append(tabung(np.array(P), .009, 4))
    P = [cel.ray([s * 5, y, z], [-s, 0, -.35])[0] for y, z in zip(np.linspace(.55, -.55, 14), np.linspace(1.75, 1.25, 14))]; P = [p for p in P if p is not None]; jh.append(tabung(np.array(P), .015, 4))
m = gabung(*jh); B.tambah('jahit', m, cel.attr(m[0], cw), 'jahit')

# ---------- TUNGKAI ----------
pilih = [f for f in B.FB if -6.98 < V[f][:, 1].mean() < LUTUT + .75 and abs(V[f][:, 0].mean()) < 3]; tk = mh.tris(pilih); lv, lt, lw = compact(V, tk, W)
B.tambah('kaki', (lv, lt, np.c_[lv[:, 0] + lv[:, 2] * .8, lv[:, 1]] / 4.), lw, 'kaki')


# ---------- SEPATU KETS + KAUS KAKI ----------
def kets(s):
    kv = np.unique(TB); kv = kv[W[kv][:, [IDX[f'foot_{s}'], IDX[f'toe_{s}']]].sum(1) > .6]; p = V[kv]; dasar = p[:, 1].min() - .06; bw = p[p[:, 1] < dasar + .5]
    z0, z1 = bw[:, 2].min(), bw[:, 2].max(); hl = bw[bw[:, 2] < z0 + .5].mean(0); tp = bw[(bw[:, 2] > z1 - .9) & (bw[:, 2] < z1 - .3)].mean(0); f = unit((tp - hl) * [1, 0, 1]); r = np.cross([0, 1., 0], f)
    Lk = np.ptp(bw @ f) + .3; o = hl.copy(); o[1] = dasar; o += f * ((bw @ f).min() - .14 - o @ f); g_ = 1 if s == 'L' else -1; Y = np.array([0, 1., 0])
    tt = np.array([0, .015, .05, .1, .2, .3, .4, .5, .6, .7, .8, .88, .94, .98, 1.]); lb = np.array([.12, .24, .34, .41, .44, .435, .43, .46, .51, .53, .50, .44, .35, .23, .08]) * 1.03
    tg = np.array([.50, .72, .92, 1.02, 1.06, 1.10, 1.08, .92, .76, .63, .55, .50, .44, .35, .22]); gz = np.array([0, 0, 0, 0, 0, 0, .01, .015, .02, .01, 0, -.01, -.02, -.025, -.03]) * g_
    a = np.linspace(0, np.pi, 17); Lb, Tg, Gz = (lambda q: np.interp(q, tt, lb)), (lambda q: np.interp(q, tt, tg)), (lambda q: np.interp(q, tt, gz))
    def muka(q, b, e=0.):  # titik di permukaan atas sepatu; b 0..pi
        x = np.sign(np.cos(b)) * np.abs(np.cos(b)) ** .72 * (Lb(q) + e); y_ = np.sin(b) ** (.62 + .2 * smooth(.45, .75, q)) * (Tg(q) + e); return o + f * (q * Lk) + r * (x + Gz(q)) + Y * (y_ + .02)
    qs = np.interp(np.linspace(0, 1, 27), np.linspace(0, 1, 15), tt); sumbu_s = lambda c: o + f * np.clip((c - o) @ f, .3, Lk - .3)[:, None] + Y * .25
    atas = [arah_luar(grid(np.array([[o + r * Gz(0) + Y * .12] * len(a)] + [[muka(q, b) for b in a] for q in qs] + [[o + f * Lk + r * Gz(1) + Y * .1] * len(a)])), sumbu_s)]
    ring = lambda e, y_: np.array([o + f * ((.5 + (q - .5) * (1 + e * .55)) * Lk) + r * (sg * (Lb(q) + e) + Gz(q)) + Y * (y_ + .05 * smooth(.8, 1., q) * (y_ > .1)) for sg, rg in ((1, qs[1:]), (-1, qs[:0:-1])) for q in rg])
    sol = [arah_luar(grid(np.array([ring(.0, .15), ring(.04, .15), ring(.055, .12), ring(.045, .04), ring(.055, -.03), ring(.055, -.17), ring(.03, -.2), ring(-.25, -.2)]), True), lambda c: o + f * np.clip((c - o) @ f, .4, Lk - .4)[:, None] + Y * .02)]
    tali, aks = [], []
    lidah = np.array([[muka(q, np.pi / 2 + z, .035 * np.cos(z * 2.2)) for z in np.linspace(-.42, .42, 9)] for q in np.linspace(.36, .66, 10)]); atas.append(arah_luar(grid(lidah), sumbu_s))
    for k in range(6):
        q = .41 + k * .045; z = np.linspace(-.5, .5, 9); tali.append(tabung(np.array([muka(q + .012 * np.sin(x * 3) * (-1) ** k, np.pi / 2 + x, .06) for x in z]), .024, 6))
    for sg in (-1, 1):       # simpul tali, garis samping
        c = muka(.40, np.pi / 2, .08); b = np.linspace(0, 2 * np.pi, 15)[:-1]; tali.append(tabung(c + r * sg * (.14 - .13 * np.cos(b))[:, None] + f * (.06 * np.sin(b))[:, None] + Y * (.02 - .05 * (1 - np.cos(b)))[:, None], .018, 5, True))
        P = np.array([[muka(q0 + dq, b_ if sg > 0 else np.pi - b_, .012) for q0, b_ in zip(np.linspace(.30, .56, 14), np.linspace(.95, .22, 14))] for dq in (-.045, -.02, .02, .045)]); aks.append(arah_luar(grid(P), sumbu_s))
    P = np.array([[muka(q, b, .014) for b in np.linspace(.5, np.pi - .5, 15)] for q in (.0, .015, .03, .05, .075)]); P = np.concatenate([(P[:1].mean(1, keepdims=True) - f * .012) + 0 * P[:1], P]); aks.append(arah_luar(grid(P), sumbu_s))
    # bantalan bukaan & kaus kaki mengikuti pergelangan
    J = H[IDX[f'foot_{s}']]; K_ = H[IDX[f'shin_{s}']]; b = np.linspace(0, 2 * np.pi, 33)
    def cincin(y_, e):
        yy = y_ if np.ndim(y_) else np.full(len(b), y_); R = []; C = np.array([J + (K_ - J) * (q - J[1]) / (K_[1] - J[1]) for q in yy]); C[:, 2] = np.minimum(C[:, 2], J[2] + .02)
        for c, q in zip(C, b): d = np.array([np.sin(q), 0, np.cos(q)]); hh, _ = badan.ray(c, d); R.append(np.linalg.norm(hh - c) if hh is not None else .5)
        R = np.minimum(gaussian_filter1d(R, 1.5, mode='wrap'), .75); return C + np.stack([np.sin(b), 0 * b, np.cos(b)], -1) * (R + e)[:, None]
    yb = dasar + 1.05 + .10 * np.cos(b); P = cincin(yb, .055)[:-1]; ban = tabung(P, .075, 9, True)
    kk = np.array([cincin(dasar + .85 + .1 * np.cos(b) + dy, e) for dy, e in ((0, .03), (.15, .04), (.3, .04), (.42, .04), (.5, .055), (.62, .055), (.66, .045), (.66, .0))]); kk[:, -1] = kk[:, 0]; ks = arah_luar(grid(kk, uv=np.stack(np.broadcast_arrays(b[None] / 6.283 * 3, np.linspace(0, 1, 8)[:, None]), -1)), lambda c: c * [0, 1, 0] + J * [1, 0, 1])
    def bw_(m): k = smooth(.6, .8, ((m[0] - o) @ f) / Lk); w = np.zeros((len(m[0]), len(IDX))); w[:, IDX[f'foot_{s}']] = 1 - k; w[:, IDX[f'toe_{s}']] = k; return w
    G = dict(sepatu=gabung(*atas, ban), sol=gabung(*sol), tali=gabung(*tali), aksen=gabung(*aks)); G = {n: (m, bw_(m)) for n, m in G.items()}; G['kaus_kaki'] = (ks, badan.attr(ks[0], W)); return G


KK = [kets(s) for s in 'LR']
for n, bh in (('sepatu', 'kulit_sepatu'), ('sol', 'sol'), ('tali', 'kaos'), ('aksen', 'aksen'), ('kaus_kaki', 'kaos_rib')): B.tambah(n, gabung(KK[0][n][0], KK[1][n][0]), np.concatenate([KK[0][n][1], KK[1][n][1]]), bh)
LANTAI = BAG['sol']['v'][:, 1].min()

# ---------- RAMBUT PENDEK (tanpa iket) ----------
kv_, kn = B.kulitkepala, B.kkn; tinggi = kv_[:, 1] - B.garis(np.arctan2(kv_[:, 0], kv_[:, 2] - B.KZ)); T_ = B.kkt
luas = np.linalg.norm(np.cross(kv_[T_[:, 1]] - kv_[T_[:, 0]], kv_[T_[:, 2]] - kv_[T_[:, 0]]), axis=1); atas = smooth(9.35, 9.95, kv_[T_].mean(1)[:, 1]); pr = luas * (.42 + atas + 1.1 * (tinggi[T_].mean(1) < .28) * (kv_[T_].mean(1)[:, 2] > .8)) * (tinggi[T_].mean(1) > .0); pr /= pr.sum(); ar = []
for i in rng.choice(len(T_), 5200, p=pr):
    bc = rng.dirichlet([1, 1, 1]); p = bc @ kv_[T_[i]]; n = unit(bc @ kn[T_[i]]); g = atas[i]; dp = smooth(.2, .9, p[2] - B.KZ)
    d = unit(n * (.22 + .42 * g) + np.array([rng.normal(0, .22) + .15, .12 + .35 * g * dp, .25 * g + rng.normal(0, .2)]) + np.array([0, -.5, 0]) * (1 - g) * (1 - dp) + np.array([0, .30, 0]) * dp); L = rng.uniform(.06, .10) + g * rng.uniform(.08, .20); sd = unit(np.cross(d, rng.normal(size=3))); l = rng.uniform(.010, .017)
    s = np.linspace(0, 1, 4); q = p - n * .01 + d * (s * L)[:, None] + np.array([.05, -.12, .10]) * (s[:, None] ** 2) * L * 2; ar.append(grid(np.stack([q - sd * (l * (1 - s ** 1.6))[:, None], q + sd * (l * (1 - s ** 1.6))[:, None]], 1)))
dv, dt = clip(np.c_[kv_ + kn * .012, tinggi], T_, tinggi - .10); ar.append((dv[:, :3], dt, dv[:, :2] * 0))      # lapisan dasar gelap di bawah helai
B.tambah('jumbai', gabung(*ar), 'head', 'rambut_solid', dua_sisi=True)

KEL = {'Wajah': ['kulit', 'gigi', 'lidah'], 'Mata': ['mata_L', 'mata_R'], 'Rambut': ['rambut', 'jumbai'], 'Kaos': ['kaos', 'kaos_rib'], 'Jaket': ['jaket', 'rib', 'pita', 'logam'], 'Jam': ['jam', 'jarum'], 'Bawahan': ['celana_pendek', 'jahit', 'kaki'], 'Sepatu': ['sepatu', 'sol', 'tali', 'aksen', 'kaus_kaki']}
for n, b in BAG.items(): assert np.isfinite(b['v']).all(), n; print(n, len(b['t']), b['v'].min(0).round(2), b['v'].max(0).round(2))
print('segitiga', sum(len(b['t']) for b in BAG.values()), 'lantai', LANTAI)
pickle.dump(dict(BAG=BAG, H=H, T=B.T, LANTAI=B.LANTAI, V=V, KEL=KEL), open(f'{B.SEMENTARA}/bagian.pkl', 'wb'))
