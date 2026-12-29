"""Membangun seluruh bagian karakter (satuan desimeter MakeHuman, y ke atas, +z depan, +x kiri badan)."""
import os, sys, pickle
import numpy as np
from scipy.ndimage import gaussian_filter, gaussian_filter1d
from scipy.interpolate import RegularGridInterpolator
import mh, rangka
from geo import *
from rangka import IDX

SEMENTARA = os.environ.get('KERJA', 'kerja')
rng = np.random.default_rng(7)
V, V0, FIT = pickle.load(open(f'{SEMENTARA}/fit.pkl', 'rb'))
_, VT, FACES, FUV, GRUP = mh.load_obj(f'{mh.MH}/3dobjs/base.obj')
W = rangka.bobot(len(V)); H, T = rangka.sendi(V)
FB = [f for f, g in zip(FACES, GRUP) if g == 'body']; UB = [f for f, g in zip(FUV, GRUP) if g == 'body']
TB = mh.tris(FB); badan = BVH(V, TB)
BAG = {}


def tambah(nama, m, w, bahan, **k):
    """w: matriks bobot, nama tulang, atau BVH-transfer dari badan (None)"""
    v, t, u = m
    if isinstance(w, str): X = np.zeros((len(v), len(IDX))); X[:, IDX[w]] = 1; w = X
    elif w is None: w = badan.attr(v, W)
    BAG[nama] = dict(v=np.asarray(v, float), t=np.asarray(t, int), uv=np.asarray(u, float), w=w, bahan=bahan, **k)


def bobot_rok(P):
    """pinggul/kain bawah: berbagi antara pinggul dan paha kiri/kanan supaya kain ikut langkah"""
    w = np.zeros((len(P), len(IDX))); a = smooth(1.75, -1.3, P[:, 1]); s = smooth(-.95, .95, P[:, 0])
    d = smooth(-.75, .55, P[:, 2] - PZ); w[:, IDX['hips']] = 1 - a
    for q, m in (('L', s), ('R', 1 - s)): w[:, IDX[f'kainF_{q}']] = a * m * d; w[:, IDX[f'kainB_{q}']] = a * m * (1 - d)
    return w


# ---------- selubung pinggul & paha ----------
PZ = -.12
kaki = np.unique(TB); kaki = kaki[(W[kaki][:, [IDX[n] for n in ('hips', 'spine1', 'spine2', 'thigh_L', 'thigh_R', 'shin_L', 'shin_R')]].sum(1) > .6)]
YS = np.linspace(-4.2, 4.2, 57); TH = np.linspace(-np.pi, np.pi, 97)
SEL = np.array([hull_r(V[kaki][np.abs(V[kaki][:, 1] - y) < .22][:, [0, 2]], TH, np.array([0, PZ])) for y in YS])
SEL = gaussian_filter(SEL, (1.2, 1.2), mode=('nearest', 'wrap'))
sel = RegularGridInterpolator((YS, TH), SEL, bounds_error=False, fill_value=None)
turun = np.maximum.accumulate(SEL[::-1], 0)[::-1]                       # kain jatuh lurus dari titik terlebar
turun = gaussian_filter1d(turun, 1.5, axis=0)
jatuh = RegularGridInterpolator((YS, TH), turun, bounds_error=False, fill_value=None)
wr = lambda t: (np.asarray(t) + np.pi) % (2 * np.pi) - np.pi


def pol(th, r, y):
    return np.stack([r * np.sin(th), np.broadcast_to(y, np.shape(r)), PZ + r * np.cos(th)], -1)


# ---------- BESKAP ----------
def beskap(longgar=1.):
    """baju atasan; longgar = kelonggaran relatif, panjangnya mengikuti tepi()"""
    tt = mh.tris([f for f, g in zip(FACES, GRUP) if g == 'helper-tights'])
    c = V[tt].mean(1); tt = tt[c[:, 1] > .6]
    v, t = compact(V, tt); v, t = subdiv(v, t)
    lengan = badan.attr(v, W)[:, [IDX[n] for n in IDX if n.split('_')[0] in ('upperarm', 'forearm', 'hand')]].sum(1)
    def ease(v):
        torso = .15 + smooth(5.9, 3.9, v[:, 1]) * (.13 + .10 * smooth(-.6, .8, v[:, 2]))
        return (torso * (1 - lengan) + .125 * lengan) * longgar
    pin = np.array(sum(loops(t), []))
    for k in range(5):
        v = laplace(v, t, 7 if k < 3 else 3, .55, pin)
        q, n, _, _ = badan.near(v); d = ((v - q) * n).sum(1); e = ease(v)
        v = v + n * np.maximum(e - d, 0)[:, None]
    v = laplace(v, t, 2, .4, pin)
    # ujung lengan
    for s, mundur in (('L', .42), ('R', .16)):
        h, a = H[IDX[f'hand_{s}']], H[IDX[f'forearm_{s}']]; ax = unit(h - a)
        f = -((v - (h - ax * mundur)) @ ax); far = np.sign(v[:, 0]) != np.sign(h[0]); f[far] = 1
        dekat = np.linalg.norm(v - h, axis=1) < 2.2; f[~dekat & (f < 0)] = 1
        v, t = clip(v, t, f)
    # leher (tersembunyi di dalam kerah)
    ax = unit(H[IDX['head']] - H[IDX['neck']]); f = -((v - (H[IDX['neck']] + [0, .10, 0])) @ ax)
    v, t = clip(v, t, f)
    ycut = 2.35
    v, t = clip(v, t, v[:, 1] - ycut)
    pinggang = max((L for L in loops(t) if abs(v[L][:, 1] - ycut).max() < 1e-6), key=len)
    P = v[pinggang]; th = np.arctan2(P[:, 0], P[:, 2] - PZ); r0 = np.hypot(P[:, 0], P[:, 2] - PZ)
    o = np.argsort(th); pinggang = np.array(pinggang)[o]; th = th[o]; r0 = r0[o]
    base = jatuh(np.c_[np.full(len(th), ycut), th])
    rows = [P[o]]; N = 11
    yh = tepi(th)
    for k in range(1, N + 1):
        s = k / N; y = ycut + (yh - ycut) * s
        r = r0 + np.maximum(jatuh(np.c_[y, th]) - base, 0) * smooth(0, .5, s) + .05 * s * longgar
        r = np.maximum(r, sel(np.c_[y, th]) + .2 * longgar)
        rows.append(pol(th, r, y))
    G = np.array(rows); n0 = len(v); m = len(th)
    v = np.r_[v, G[1:].reshape(-1, 3)]
    ix = np.r_[pinggang[None], n0 + np.arange(N * m).reshape(N, m)]; ix = np.c_[ix, ix[:, :1]]
    a, b, c, d = ix[:-1, :-1].ravel(), ix[:-1, 1:].ravel(), ix[1:, 1:].ravel(), ix[1:, :-1].ravel()
    t = np.r_[t, np.c_[a, c, b], np.c_[a, d, c]]
    v = laplace(v, t, 2, .4, np.array(sum(loops(t), [])))
    return v, t


def tepi(th):
    """tinggi tepi bawah beskap; membuka seperti V terbalik di depan"""
    th = wr(th); x = np.abs(np.sin(th)) * 1.75; depan = np.cos(th) > 0
    return .55 + np.where(depan, 1.75 * np.exp(-(x / .62) ** 1.7), 0)


jv, jt = beskap()
bes = BVH(jv, jt); jn = mh.vnormals(jv, jt)


def bobot_beskap(P):
    w = badan.attr(P, W); q = P.copy()
    f = smooth(2.9, 1.9, P[:, 1])[:, None] * (np.abs(P[:, 0]) < 2.6)[:, None]
    return w * (1 - f) + bobot_rok(q) * f


import scipy.sparse as sp


def ratakan_bobot(w, t, kali=6):
    a, b = np.r_[t[:, 0], t[:, 1], t[:, 2]], np.r_[t[:, 1], t[:, 2], t[:, 0]]
    A = sp.csr_matrix((np.ones(2 * len(a)), (np.r_[a, b], np.r_[b, a])), (len(w),) * 2); A.data[:] = 1
    A = sp.diags(1 / np.asarray(A.sum(1)).ravel()) @ A
    for _ in range(kali): w = .5 * w + .5 * (A @ w)
    return w


jw = ratakan_bobot(bobot_beskap(jv), jt)


def lipatan(v, t, w, tebal=.1):
    """lipatan ke dalam pada semua tepi supaya kain tampak tebal"""
    n = mh.vnormals(v, t); V2, T2, W2 = [v], [t], [w]; o = len(v)
    for L in loops(t):
        L = np.array(L); p = v[L]; m = len(L)
        V2 += [p, p - n[L] * tebal]; W2 += [w[L], w[L]]
        i = np.arange(m); j = (i + 1) % m
        T2 += [np.c_[o + j, o + i, o + m + i], np.c_[o + j, o + m + i, o + m + j]]; o += 2 * m
    return np.concatenate(V2), np.concatenate(T2), np.concatenate(W2)


def uv_kain(v):  # kain polos: proyeksi tiga arah sederhana
    return np.c_[v[:, 0] + v[:, 2] * .7, v[:, 1] + v[:, 2] * .3] * 1.6


v, t, w = lipatan(jv, jt, jw)
tambah('beskap', (v, t, uv_kain(v)), w, 'kain_hitam')
badan_j = lambda P: bes.attr(P, jw)


def tempel(P, D, angkat, uv, tutup=False, balik=False, nama=None, bahan='bordir'):
    """jaring titik P ditembakkan ke arah D lalu menempel di atas beskap"""
    R, C = P.shape[:2]; Q = np.zeros_like(P); ok = np.zeros((R, C), bool)
    D = np.broadcast_to(D, P.shape)
    for i in range(R):
        for j in range(C):
            h, n = bes.ray(P[i, j], unit(D[i, j]))
            if h is None: Q[i, j] = P[i, j]; continue
            n = n if n @ D[i, j] < 0 else -n
            Q[i, j] = h + n * angkat; ok[i, j] = True
    return Q, ok


# ---------- bordir ----------
def deret(P):
    d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; return d


def bordir():
    out = []
    # A. dada kanan badan (kiri gambar): bunga + lajur emas di tepi bukaan
    y = np.linspace(7.02, 2.28, 54); x = np.linspace(-.98, .02, 13)
    P = np.stack(np.broadcast_arrays(x[None, :], y[:, None], 4.), -1)
    Q, _ = tempel(P, np.array([0, 0, -1.]), .022, None)
    # atlas: baris 0 = dada (v .0-.34) diputar: u sepanjang y
    L = y[0] - y[-1]
    uv = np.stack(np.broadcast_arrays((y[0] - y)[:, None] / 5., .012 + .30 * (x[None, :] - x[0]) / (x[-1] - x[0])), -1)
    out.append(grid(Q, uv=uv, balik=False))
    # B. tepi bawah depan mengikuti lengkung bukaan, dua sisi
    for s in (-1, 1):
        a = np.linspace(.012, 1.62, 44) * s; k = np.linspace(0, 1, 9)
        # arah menjauhi tepi
        p0 = np.c_[a * 1.75, tepi(a)]; tg = np.gradient(p0, axis=0); tg = unit(tg); nn = np.c_[-tg[:, 1], tg[:, 0]] * s
        q = p0[None] + nn[None] * (k[:, None, None] * .62 + .015)
        # di garis tengah kedua sisi tidak boleh bersilangan
        q[..., 0] = np.where(q[..., 0] * s < .02, .02 * s, q[..., 0])
        th = q[..., 0] / 1.75; P = pol(th, np.full(th.shape, 4.), q[..., 1]); D = np.stack([-np.sin(th), 0 * th, -np.cos(th)], -1)
        Q, _ = tempel(P, D, .02 if s < 0 else .017, None)
        d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p0, axis=0), axis=1))]
        uv = np.stack(np.broadcast_arrays(d[None] / 3.2, .345 + .30 * k[:, None]), -1)
        out.append(grid(Q, uv=uv, balik=s > 0))
    # C. manset
    for s, mundur in (('L', .42), ('R', .16)):
        h, e = H[IDX[f'hand_{s}']], H[IDX[f'forearm_{s}']]; ax = unit(e - h); o = h + ax * mundur
        u0 = unit(np.cross(ax, [0, 1, 0])); u1 = np.cross(ax, u0); a = np.linspace(0, 2 * np.pi, 33); k = np.linspace(.012, 1, 9)
        D = np.cos(a)[:, None] * u0 + np.sin(a)[:, None] * u1
        P = o + ax * (k * .95)[:, None, None] + D[None] * 0.02
        Q = np.zeros(P.shape)
        for i in range(P.shape[0]):
            for j in range(P.shape[1]):
                q, n = bes.ray(P[i, j], D[j]); Q[i, j] = P[i, j] + D[j] * .5 if q is None else q + D[j] * .02
        uv = np.stack(np.broadcast_arrays(a[None] / (2 * np.pi), .678 + .30 * k[:, None]), -1)
        out.append(grid(Q, uv=uv))
    return gabung(*out)


def hadap_luar(m, ref):
    """pastikan sisi depan mengikuti normal beskap"""
    v, t, u = m; n = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); c = v[t].mean(1)
    _, nn, _, _ = ref.near(c); b = (n * nn).sum(1) < 0; t = t.copy(); t[b] = t[b][:, ::-1]
    return v, t, u


m = hadap_luar(bordir(), bes); tambah('bordir', m, badan_j(m[0]), 'bordir')


# ---------- kerah ----------
def kerah():
    n = 73; a = np.linspace(.035, 2 * np.pi - .035, n); aw = np.abs(wr(a))
    yb = 6.98 + .72 * smooth(0, np.pi, aw); tinggi = .60 * (1 - .82 * np.exp(-(aw / .16) ** 1.5))
    base, atas = [], []
    for ai, y, h in zip(a, yb, tinggi):
        d = np.array([np.sin(ai), 0, np.cos(ai)]); zc = .0
        o = np.array([0, y, zc]); q, _ = bes.ray(o + d * .05, d); r = np.linalg.norm((q - o)[[0, 2]]) if q is not None else 1.
        r = min(r, 1.02)
        yt = y + h; o2 = np.array([0, yt, .12]); q, _ = badan.ray(o2 + d * .02, d); r2 = np.linalg.norm((q - o2)[[0, 2]]) + .1 if q is not None else r
        r = min(r, r2 + .25)
        base.append(np.r_[r, 0]); atas.append(np.r_[r2, h])
    rb = gaussian_filter1d(np.array(base)[:, 0], 2.5); ra = gaussian_filter1d(np.array(atas)[:, 0], 2.5)
    def cincin(f, ex): # f 0..1 dari bawah ke atas
        r = rb * (1 - f) + ra * f + ex; zc = .12 * f
        return np.stack([np.sin(a) * r, yb + tinggi * f, zc + np.cos(a) * r], -1)
    F = np.linspace(-.12, 1, 6); luar = [cincin(f, .055) for f in F]; dalam = [cincin(f, -.015) for f in (1., .4)]
    P = np.array(luar + dalam); d = deret(P[2]) / 5.6
    uv = np.stack(np.broadcast_arrays(d[None] - d.mean() + .5, np.r_[np.linspace(0, 1, 6), 1.02, 1.04][:, None]), -1)
    v, t, u = grid(P, uv=uv, balik=False)
    return v, t, u


v, t, u = kerah()
c = v[t].mean(1); nn = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); luar = (nn * (c - [0, 0, .05]) * [1, 0, 1]).sum(1)
sisi = np.tile(np.repeat(np.arange(7), 72), 2); 
if luar[sisi < 5].mean() < 0: t = t[:, ::-1]
kw = np.zeros((len(v), len(IDX))); f = np.tile(np.repeat(np.r_[np.linspace(0, .75, 6), .75, .4], 73), 1)
kb = badan_j(v); kw[:, IDX['neck']] = .75; kw[:, IDX['spine3']] = .25
tambah('kerah', (v, t, u), kb * (1 - f[:, None]) + kw * f[:, None], 'kerah')


# ---------- kancing, bros, rantai, jam ----------
def di_dada(x, y, angkat=0.):
    q, n = bes.ray([x, y, 5.], [0, 0, -1]); return q + n * angkat, n


def basis(n):
    a = unit(np.cross([0, 1., 0], n)); return np.stack([a, np.cross(n, a), n])  # baris: kanan, atas, luar


emas = []; ew = []
def pasang(m, p, titik=None):
    emas.append(m); ew.append(np.repeat(badan_j(np.array([p if titik is None else titik])), len(m[0]), 0))


def putar(m, p, R): return m[0] @ R + p, m[1], m[2]


KANCING = [6.62, 5.72, 4.86, 4.0, 3.16, 2.52]
for y in KANCING:
    p, n = di_dada(.13, y); R = basis(n)
    pasang(putar(bola(np.zeros(3), (.085, .085, .05), 14, 7), p + n * .02, R), p)
    a = np.linspace(0, 2 * np.pi, 16, endpoint=False)
    pasang(putar(tabung(np.c_[np.cos(a) * .088, np.sin(a) * .088, 0 * a + .012], .014, 5, True), p, R), p)
    pasang(putar(bola(np.array([0, 0, .06]), (.03, .03, .02), 8, 5), p, R), p)
# bros di dada kiri
bp, bn = di_dada(.92, 5.98); R = basis(bn)
pasang(putar(bola(np.zeros(3), (.095, .11, .06), 14, 8), bp + bn * .03, R), bp)
for k in range(9):
    a = np.pi * 2 * k / 9 + np.pi / 2; r = .16 if k else .2
    pasang(putar(bola(np.array([np.cos(a) * r, np.sin(a) * r, .02]), (.052, .06, .035), 8, 6), bp, R), bp)
for (x, y, a, b) in ((0, .3, .035, .07), (0, .39, .02, .035), (.1, .27, .03, .045), (-.1, .27, .03, .045), (0, -.23, .06, .05), (0, -.31, .035, .06), (.09, -.2, .035, .03), (-.09, -.2, .035, .03)):
    pasang(putar(bola(np.array([x, y, .02]), (a, b, .03), 8, 6), bp, R), bp)
pin, pn = di_dada(1.36, 5.8); pasang(bola(pin + pn * .03, .04, 10, 7), pin)


def rantai(a, b, jatuh_y, n):
    s = np.linspace(0, 1, n); x = a[0] + (b[0] - a[0]) * s; y = a[1] + (b[1] - a[1]) * s - jatuh_y * 4 * s * (1 - s)
    P = np.array([di_dada(p, q, .035)[0] for p, q in zip(x, y)]); N = np.array([di_dada(p, q)[1] for p, q in zip(x, y)])
    d = deret(P); k = int(d[-1] / .052); ss = np.linspace(0, d[-1], k)
    C = np.stack([np.interp(ss, d, P[:, i]) for i in range(3)], -1); N = np.stack([np.interp(ss, d, N[:, i]) for i in range(3)], -1)
    T = unit(np.gradient(C, axis=0)); g = np.linspace(0, 2 * np.pi, 8, endpoint=False)
    for i in range(k):
        B_ = unit(np.cross(N[i], T[i])); mir = N[i] if i % 2 else B_; mir = unit(B_ * .8 + N[i] * (.6 if i % 2 else -.6))
        L = C[i] + np.cos(g)[:, None] * T[i] * .038 + np.sin(g)[:, None] * mir * .024
        pasang(tabung(L, .0085, 4, True), C[i])


k2, _ = di_dada(.13, KANCING[1]); rantai(k2[:2], bp[:2] + [-.02, -.33], .52, 40); rantai(bp[:2] + [.02, -.33], pin[:2], .16, 24)
m = gabung(*emas); tambah('emas', m, np.concatenate(ew), 'emas')

# jam tangan kiri
h, e = H[IDX['hand_L']], H[IDX['forearm_L']]; ax = unit(h - e); o = h - ax * .16
punggung = unit(np.array([.55, .8, .1])); punggung = unit(punggung - ax * (punggung @ ax)); sd = np.cross(ax, punggung)
a = np.linspace(0, 2 * np.pi, 28, endpoint=False); cincin = []
for q in a:
    d = np.cos(q) * punggung + np.sin(q) * sd; hh, _ = badan.ray(o + d * .01, d); cincin.append(np.linalg.norm(hh - o) + .035 if hh is not None else .35)
cincin = gaussian_filter1d(cincin, 1.5, mode='wrap')
D = np.cos(a)[:, None] * punggung + np.sin(a)[:, None] * sd
prof = [(-.13, 0), (-.13, .035), (-.1, .05), (.1, .05), (.13, .035), (.13, 0)]
P = np.array([o + ax * p + D * (cincin + q)[:, None] for p, q in prof]); v, t, u = grid(P, True)
if (np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]) * (v[t].mean(1) - o)).sum() < 0: t = t[:, ::-1]
jam = [(v, t, u)]; c = o + punggung * (cincin[0] + .03); R = np.stack([sd, ax, punggung])
b = np.linspace(0, 2 * np.pi, 29)[:-1]
def cakram(pf, R=R, c=c):
    P = np.array([np.c_[np.cos(b) * r, np.sin(b) * r, 0 * b + z] for r, z in pf]); v, t, u = grid(P, True)
    if (np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]) * (v[t].mean(1) - [0, 0, .02])).sum() < 0: t = t[:, ::-1]
    return v @ R + c, t, u
jam.append(cakram([(.235, -.03), (.25, 0), (.25, .07), (.225, .1), (.205, .1), (.2, .085), (.0001, .085)]))
jam.append(putar(bola(np.array([.265, 0, .035]), (.03, .035, .03), 8, 6), c, R))
tambah('jam', gabung(*jam), 'forearm_L', 'hitam_kilap')
kk = []
def balok(x0, y0, x1, y1, l, z=.092):
    d = unit(np.array([x1 - x0, y1 - y0])); n = np.array([-d[1], d[0]]) * l
    P = np.array([[x0 + n[0], y0 + n[1], z], [x0 - n[0], y0 - n[1], z], [x1 - n[0], y1 - n[1], z], [x1 + n[0], y1 + n[1], z]])
    return P @ R + c, np.array([[0, 1, 2], [0, 2, 3]]), np.zeros((4, 2))
for k in range(12):
    q = k * np.pi / 6; s = (np.sin(q), np.cos(q)); kk.append(balok(s[0] * .15, s[1] * .15, s[0] * .185, s[1] * .185, .008 if k % 3 else .013))
kk += [balok(0, 0, .07, .07, .009), balok(0, 0, -.1, .1, .007, .094)]
tambah('jarum', gabung(*kk), 'forearm_L', 'perak')


# ---------- KAIN BATIK ----------
def kain():
    n = 97; th = np.linspace(-np.pi, np.pi, n); y = np.linspace(1.98, -2.75, 26); R = []
    for i, yy in enumerate(y):
        r = sel(np.c_[np.full(n, yy), th]) + .085 + .05 * smooth(1., -2.7, yy)
        r = r + .02 * np.sin(th * 9 + 1.3) * smooth(.3, -2.7, yy)
        R.append(pol(th, r, yy))
    R = np.array(R); R = gaussian_filter(R, (1, .8, 0), mode=('nearest', 'nearest', 'nearest')); R[:, 0] = R[:, -1] = (R[:, 0] + R[:, -1]) / 2
    # rim dalam
    R = np.concatenate([R, R[-1:] * [.965, 1, .965] + [0, .02, 0]], 0)
    d = deret(R[14]); d = d - d[-1] / 2; d *= round(d[-1] * 2 / 2.6) * 2.6 / (d[-1] * 2); vv = np.r_[y, y[-1] - .1]
    uv = np.stack(np.broadcast_arrays(d[None] / 2.6, vv[:, None] / 2.6), -1)
    v, t, u = grid(R, uv=uv); return v, t, u


def luar_silinder(m):
    v, t, u = m; c = v[t].mean(1); n = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]])
    if ((c - [0, 0, PZ]) * n * [1, 0, 1]).sum() < 0: t = t[:, ::-1]
    return v, t, u


m = luar_silinder(kain()); tambah('kain', m, bobot_rok(m[0]), 'batik_kain'); kainb = BVH(m[0], m[1])


def wiru():
    """juntai lipit (wiru) runcing di depan, sedikit ke kanan badan"""
    nx, ny = 29, 26; s = np.linspace(0, 1, nx); out = np.zeros((ny, nx, 3)); uv = np.zeros((ny, nx, 2))
    for j in range(nx):
        bawah = -2.55 - 1.35 * max(0, 1 - abs(s[j] - .42) / (.42 if s[j] < .42 else .58)) ** 1.1
        for i in range(ny):
            f = i / (ny - 1); y = 1.9 + (bawah - 1.9) * f; lebar = .95 + .2 * f
            x = -.42 + (s[j] - .5) * lebar - .1 * f
            yy = max(y, -2.5); q, n = kainb.ray([x, yy, 5.], [0, 0, -1]); q = q if q is not None else out[i - 1, j]
            lipat = .05 * (1 - abs(((s[j] * 5.0) % 1) * 2 - 1)) * smooth(0, .25, f) + .045
            z = q[2] + lipat + (yy - y) * .02
            out[i, j] = [x, y, z]; uv[i, j] = [(s[j] - .5) * 1.7 / 2.6 + .13, y / 2.6 + .37]
    return grid(out, uv=uv)


v, t, u = wiru(); 
if np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]])[:, 2].sum() < 0: t = t[:, ::-1]
P = v.copy(); P[:, 1] = np.maximum(P[:, 1], -2.7); P[:, 0] *= .8
ww = bobot_rok(P); k = (smooth(-2.5, -3.9, v[:, 1]) * .6)[:, None]; sh = np.zeros_like(ww); sh[:, IDX['shin_L']] = ww[:, IDX['kainF_L']]; sh[:, IDX['shin_R']] = ww[:, IDX['kainF_R']]; k = k * (ww[:, IDX['hips']] < .5)[:, None]; ww = ww * (1 - k) + sh * k
tambah('wiru', (v, t, u), ww, 'batik_kain', dua_sisi=True)


# ---------- CELANA ----------
def celana(s):
    S = 1 if s == 'L' else -1; i = [IDX[f'{n}_{s}'] for n in ('thigh', 'shin', 'foot')]; J = H[i]
    kakiv = np.unique(TB); kakiv = kakiv[W[kakiv][:, [IDX[n] for n in (f'thigh_{s}', f'shin_{s}', f'foot_{s}', 'hips')]].sum(1) > .7]; m_ = np.isin(TB, kakiv).all(1); kv, tk = compact(V, TB[m_]); kv = subdiv(kv, tk)[0]; kv = kv[kv[:, 0] * S > -.02]
    y = np.r_[np.linspace(-1.45, -7.0, 20), -7.3, -7.62]; n = 33; th = np.linspace(-np.pi, np.pi, n); C, R = [], []
    for yy in y:
        c = np.array([np.interp(-yy, -J[:, 1], J[:, 0]), np.interp(-yy, -J[:, 1], J[:, 2])]); q = kv[np.abs(kv[:, 1] - max(yy, -6.9)) < .2][:, [0, 2]]
        c = (c + (q.max(0) + q.min(0)) / 2) / 2 if yy > -6.9 else C[-1]
        r = hull_r(q, th, c) if yy > -6.9 else R[-1]; C.append(c); R.append(r)
    R = np.array(R); C = gaussian_filter1d(np.array(C), 1.5, axis=0); lut = np.searchsorted(-y, 2.9)
    mx = np.maximum.accumulate(R[lut:], 0) * .93; R[lut:] = np.maximum(R[lut:], mx)
    R = gaussian_filter(R, (1.5, 1), mode=('nearest', 'wrap')) + .1
    dlm = smooth(-3.6, -2.7, y)[:, None]; R = R * (1 - .17 * dlm)
    R[-6:] += np.array([0, .012, -.012, .02, -.005, .02])[:, None]        # kerutan kecil di atas sepatu
    P = np.stack([C[:, :1] + R * np.sin(th), np.repeat(y[:, None], n, 1), C[:, 1:] + R * np.cos(th)], -1)
    P[-1, :, 1] += .1 * np.cos(th); P[:, 0] = P[:, -1] = (P[:, 0] + P[:, -1]) / 2
    P = np.concatenate([P, P[-1:] * 1 + (np.r_[C[-1, 0], 0, C[-1, 1]] - P[-1:] * [1, 0, 1]) * .12], 0)
    v, t, u = grid(P); c = v[t].mean(1); nn = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); m = t.shape[0]
    if ((c - np.r_[J[1, 0], 0, J[1, 2]]) * nn * [1, 0, 1]).sum() < 0: t = t[:, ::-1]
    k = smooth(J[1, 1] + .75, J[1, 1] - .75, v[:, 1]); w = np.zeros((len(v), len(IDX)))
    w[:, i[0]] = 1 - k; w[:, i[1]] = k; hp = smooth(.2, 1.6, v[:, 1]) * .6; w *= 1 - hp[:, None]; w[:, IDX['hips']] += hp
    return (v, t, uv_kain(v)), w


ms = [celana(s) for s in 'LR']; tambah('celana', gabung(ms[0][0], ms[1][0]), np.r_[ms[0][1], ms[1][1]], 'kain_celana')


# ---------- SEPATU ----------
def sepatu(s):
    kv = np.unique(TB); kv = kv[W[kv][:, [IDX[f'foot_{s}'], IDX[f'toe_{s}']]].sum(1) > .6]; p = V[kv]; dasar = p[:, 1].min() - .06
    bw = p[p[:, 1] < dasar + .5]; z0, z1 = bw[:, 2].min(), bw[:, 2].max(); hl = bw[bw[:, 2] < z0 + .5].mean(0); tp = bw[(bw[:, 2] > z1 - .9) & (bw[:, 2] < z1 - .3)].mean(0)
    f = unit((tp - hl) * [1, 0, 1]); r = np.cross([0, 1., 0], f); Lk = (bw @ f).max() - (bw @ f).min() + .3; o = hl.copy(); o[1] = dasar; o += f * ((bw @ f).min() - .12 - o @ f)
    tt = [-.012, 0, .03, .1, .2, .3, .4, .5, .6, .7, .8, .88, .94, .98, 1.]
    lb = np.array([.01, .2, .31, .39, .41, .405, .40, .43, .485, .5, .465, .39, .30, .2, .06]) * 1.03
    tg = np.array([.55, .62, .82, .95, 1.0, 1.02, 1.0, .84, .68, .55, .46, .41, .36, .29, .2])
    gz = np.array([0, 0, 0, 0, 0, .0, .01, .015, .02, .01, 0, -.01, -.02, -.025, -.03]) * (1 if s == 'L' else -1)
    a = np.linspace(0, np.pi, 15); P = []
    for q, l, g, m in zip(tt, lb, tg, gz):
        e = .62 + .2 * smooth(.45, .75, q); cx = np.sign(np.cos(a)) * np.abs(np.cos(a)) ** .72 * l; cy = np.sin(a) ** e * g
        P.append(o + f * (q * Lk) + r * (cx + m)[:, None] + np.array([0, 1, 0]) * (cy + .02)[:, None])
    atas = grid(np.array(P)); sol = []
    ring = lambda k, y: np.array([o + f * ((.5 + (q - .5) * (1 + .03 * k)) * Lk) + r * (sg * l * (1 + .06 * k) + m) + [0, y(q), 0] for sg, rg in ((1, range(1, 15)), (-1, range(14, 0, -1))) for q, l, m in [(tt[j], lb[j], gz[j]) for j in rg]])
    hak = lambda q: -.2 if q < .3 else -.2 + .17 * smooth(.3, .34, q) - .13 * smooth(.42, .62, q) - .04 * smooth(.5, .7, q)
    Q = np.array([ring(0, lambda q: .05), ring(1, lambda q: .05), ring(1, lambda q: -.03), ring(.6, lambda q: -.05), ring(.6, hak), ring(-14, hak)])
    sol = grid(Q, True); bg = [atas, sol]
    for k in range(4):  # tali
        q = .44 + k * .055; g = np.interp(q, tt, tg); c = o + f * (q * Lk); x = np.linspace(-.16, .16, 7)
        bg.append(tabung(c + r * x[:, None] + np.array([0, 1, 0]) * (g + .03 - .5 * x ** 2)[:, None] + f * (.02 * np.sin(x * 20))[:, None], .02, 6))
    for b_ in range(len(bg)):
        v, t, u = bg[b_]; c = v[t].mean(1); n = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); m = v.mean(0) + (f * ((c - v.mean(0)) @ f)[:, None] * .8 if b_ < 2 else 0)
        if ((c - m) * n).sum() < 0: bg[b_] = (v, t[:, ::-1], u)
    v, t, u = gabung(*bg); w = np.zeros((len(v), len(IDX))); k = smooth(.6, .8, ((v - o) @ f) / Lk); w[:, IDX[f'foot_{s}']] = 1 - k; w[:, IDX[f'toe_{s}']] = k
    return (v, t, u), w


ms = [sepatu(s) for s in 'LR']; tambah('sepatu', gabung(ms[0][0], ms[1][0]), np.r_[ms[0][1], ms[1][1]], 'hitam_kilap')
LANTAI = BAG['sepatu']['v'][:, 1].min()


# ---------- IKET ----------
KZ = .28
def ujung(a):  # (bawah, atas) tinggi pita
    d = np.abs(wr(a)); x = np.degrees(d)
    return (np.interp(x, [0, 25, 50, 75, 95, 120, 150, 180], [9.74, 9.68, 9.56, 9.40, 9.27, 9.12, 9.0, 8.97]),
            np.interp(x, [0, 25, 50, 75, 95, 120, 150, 180], [10.28, 10.27, 10.22, 10.13, 10.05, 9.95, 9.82, 9.78]))


def rk(a, y):
    d = np.array([np.sin(a), 0, np.cos(a)]); o = np.array([0, y, KZ]); q, _ = badan.ray(o, d)
    return .3 if q is None else np.linalg.norm(q - o)


na = 97; AA = np.linspace(-np.pi, np.pi, na); lo, hi = ujung(AA); lo = gaussian_filter1d(lo, 2, mode='wrap'); hi = gaussian_filter1d(hi, 2, mode='wrap'); nr = 15
f = np.linspace(0, 1, nr); IY = lo + (hi - lo) * f[:, None]
IR = np.array([[rk(a, y) for a, y in zip(AA, r)] for r in IY]); IR = np.maximum(IR, IR[4] * (1 - .16 * smooth(.35, 1, f)[:, None]))
IR = gaussian_filter(IR, (1, 1.5), mode=('nearest', 'wrap'))
dekat = np.exp(-(np.abs(AA) / .55) ** 1.5)
lip = .032 * np.sin((f[:, None] * 3.2 + .35 * np.sin(AA * 2 + .5) + .25 * np.abs(AA)) * 2 * np.pi) + .02 * np.sin(f[:, None] * 6 * np.pi - np.abs(AA) * 3)
IR = IR + .1 + lip * np.sin(np.pi * np.clip(f, .06, .97))[:, None] + .03 * np.sin(np.pi * f)[:, None]
def di_iket(a, y, r): return np.stack([r * np.sin(a), y, KZ + r * np.cos(a)], -1)
G = di_iket(AA, IY, IR); G[:, 0] = G[:, -1]
bw = di_iket(AA, IY[0] + .03, IR[0] - .1); at = di_iket(AA, IY[-1] - .06, IR[-1] - .13)
G = np.concatenate([bw[None], G, at[None]], 0)
uv = np.stack(np.broadcast_arrays(AA[None] * .95 / 1.5, np.r_[-.05, f * .75, .8][:, None] + 0 * AA), -1)
v, t, u = grid(G, uv=uv); c = v[t].mean(1); n = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); inn = np.tile(np.repeat(np.arange(nr + 1), na - 1), 2); mid = (inn > 1) & (inn < nr)
if ((c - [0, 0, KZ]) * n * [1, 0, 1]).sum(1)[mid].sum() < 0: t = t[:, ::-1]
ik = [(v, t, u)]
rI = RegularGridInterpolator((f, AA), IR, bounds_error=False, fill_value=None)
def di_muka(a, k, ex): # titik di atas pita
    lo_, hi_ = np.interp(a, AA, lo), np.interp(a, AA, hi); return di_iket(a, lo_ + (hi_ - lo_) * k, rI(np.c_[np.clip(k, 0, 1), a]) + ex)
# dua lilitan yang menyempit ke simpul
for s in (-1, 1):
    a = np.linspace(.05, 1.5, 24) * s; k = np.linspace(-1, 1, 11); P = []
    for i, q in enumerate(k):
        L = np.interp(np.abs(a), [.05, .3, .8, 1.5], [.12, .24, .36, .36]); c = np.interp(np.abs(a), [.05, .5, 1.5], [.47, .5, .56])
        ang = .085 * (1 - q ** 2) ** .5 * np.interp(np.abs(a), [.05, .4, 1.1, 1.5], [1.1, .9, .5, .05]) + .018 * np.sin(q * 7 + s) * np.exp(-np.abs(a) * 1.) - .01
        P.append(di_muka(a, c + q * L, ang))
    P = np.array(P); uv = np.stack(np.broadcast_arrays(a[None] * .95 / 1.5 + .31, k[:, None] * .3 + .4 + 0 * a), -1); ik.append(grid(P, uv=uv, balik=s < 0))
# simpul
p0 = di_muka(np.array([0.]), np.array([.46]), .1)[0]
Rm = lambda z, x=0: (lambda c, s, cx, sx: np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]]) @ np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]))(np.cos(z), np.sin(z), np.cos(x), np.sin(x))
def lonjong(c, r, rot, n=(16, 11), uvs=(.35, .3)):
    v, t, u = bola(np.zeros(3), 1., *n); tw = .06 * np.sin(np.arctan2(v[:, 0], v[:, 2]) * 5 + v[:, 1] * 3); v = v * (1 + tw[:, None]) * r
    return v @ rot.T + c, t, u * uvs + [c[0], c[1]]
ik.append(lonjong(p0 + [0, 0, .05], (.115, .19, .1), Rm(-.35)))
ik.append(lonjong(p0 + [.05, .1, .03], (.09, .14, .08), Rm(.6)))
ik.append(lonjong(p0 + [-.03, -.13, .02], (.075, .13, .06), Rm(.25)))
def daun(c, tinggi, lebar, miring, rebah, cekung, n=13):
    """helai kain runcing; penampang V"""
    s = np.linspace(0, 1, n); k = np.linspace(-1, 1, 9); L = lebar * (np.interp(s, [0, .3, .55, 1], [.42, 1, .82, .0])); P = []
    for si, l in zip(s, L):
        x = k * l; z = cekung * (1 - np.abs(k)) * (l / lebar) * 1. - rebah * si ** 1.6 + .02 * np.sin(k * 6) * l / lebar; y = np.full(9, tinggi * si) - .05 * np.abs(k) * (1 - si)
        P.append(np.c_[x, y, z] @ Rm(miring).T + c)
    P = np.array(P); d = P - np.array([0, 0, .035]); v, t, u = gabung(grid(P), grid(d, balik=True)); u = u * [.5, .55] + [.15, .1]
    return v, t, u
ik.append(daun(p0 + [-.02, .1, .0], .72, .17, .06, .16, .13)); ik.append(daun(p0 + [.1, .12, -.09], .56, .15, -.42, .12, .08))
ik.append(daun(p0 + [.0, -.05, .02], -.27, -.085, .1, .03, .05))
fix = []
for m in ik[1:]:
    v, t, u = m; c = v[t].mean(1); n = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); fix.append((v, t if (n * (c - [0, 9.7, KZ])).sum() >= 0 else t[:, ::-1], u))
m = gabung(ik[0], *fix); tambah('iket', m, 'head', 'batik_iket', dua_sisi=True)


# ---------- KEPALA, TANGAN (kulit) ----------
LEHER_BAWAH = 6.6
def kulit():
    pilih = []; kanan_kiri = {}; hW = W[:, IDX['head']] + W[:, IDX['neck']]
    for i, f in enumerate(FB):
        c = V[f].mean(0); a = abs(c[0]); tangan = False
        if a > 3.5:
            s = 'L' if c[0] > 0 else 'R'; h, e = H[IDX[f'hand_{s}']], H[IDX[f'forearm_{s}']]; tangan = (c - h) @ unit(h - e) > -.75
        if tangan or (c[1] > LEHER_BAWAH and a < 1.35 and (hW[f].mean() > .25)): pilih.append(i); kanan_kiri[i] = tangan
    # atlas UV: kepala diputar & diperbesar, sisanya di bawah
    key = {}; vi, uv, t = [], [], []
    for i in pilih:
        q = np.array([VT[k] for k in UB[i]]); m = q.mean(0)
        if kanan_kiri[i]:
            if m[1] < .3: A = lambda p: (p - [.36, .0]) * 1.05 + [.56, .56]
            elif m[0] < .3: A = lambda p: (p - [.0, .76]) * 1.0 + [.60, .82]
            else: A = lambda p: (p - [.66, .76]) * 1.0 + [.80, .82]
        elif m[0] > .63 and m[1] > .14: A = lambda p: np.c_[(p[:, 1] - .145) / .68, (p[:, 0] - .635) / .68 + .005]
        elif m[0] < .16 and .5 < m[1] < .66: A = lambda p: (p - [.005, .54]) * [1.15, 1.15] + [.0, .56]
        elif m[0] > .74 and m[1] < .145: A = lambda p: (p - [.755, .005]) * .75 + [.2, .56]
        else: A = lambda p: (p - [.24, .86]) * 1.0 + [.0, .74]
        w = A(q); ids = []
        for k, (vv, uu) in enumerate(zip(FB[i], UB[i])):
            if (vv, uu) not in key: key[vv, uu] = len(vi); vi.append(vv); uv.append(w[k])
            ids.append(key[vv, uu])
        for k in range(1, len(ids) - 1): t.append((ids[0], ids[k], ids[k + 1]))
    return np.array(vi), np.array(t), np.array(uv)


ki, kt, ku = kulit()
# lengan bawah di balik manset mengecil supaya tidak menembus kain
kvv = V[ki].copy()
tambah('kulit', (kvv, kt, ku), W[ki], 'kulit', asal=ki)

# mata: bola licin mengikuti kelopak
for s in 'LR':
    g = f'helper-{s.lower()}-eye'; e = np.unique([i for f, q in zip(FACES, GRUP) if q == g for i in f]); r = (np.ptp(V0[e][:, 1])) / 2; c0 = (V0[e].max(0) + V0[e].min(0)) / 2; c = (V[e].max(0) + V[e].min(0)) / 2
    H[IDX[f'eye_{s}']] = c; v, t, u = bola(np.zeros(3), r, 24, 17); v = v[:, [0, 2, 1]] * [1, 1, 1]; t = t[:, ::-1]
    k = v[:, 2] / r; v[:, 2] += .03 * r * smooth(.86, .98, k)
    u = v[:, :2] / r * .5 + .5; u[v[:, 2] < 0] = .02
    BAG[f'mata_{s}'] = None; tambah(f'mata_{s}', (v + c, t, u), f'eye_{s}', 'mata'); BAG[f'mata_{s}']['c'] = c; BAG[f'mata_{s}']['r'] = r
# gigi, lidah, bulu mata dari helper
for nama, gs, bh in (('gigi', ('helper-upper-teeth', 'helper-lower-teeth'), 'gigi'), ('lidah', ('helper-tongue',), 'lidah')):
    fs = [i for i, g in enumerate(GRUP) if g in gs]; key = {}; vi, uv, t = [], [], []
    for i in fs:
        ids = []
        for a, b in zip(FACES[i], FUV[i]):
            if (a, b) not in key: key[a, b] = len(vi); vi.append(a); uv.append(VT[b])
            ids.append(key[a, b])
        for k in range(1, len(ids) - 1): t.append((ids[0], ids[k], ids[k + 1]))
    vi = np.array(vi); uv = np.array(uv); tambah(nama, (V[vi] - [0, 0, .07], np.array(t), uv), 'head', bh, asal=vi)

# ---------- RAMBUT ----------
from bangun_garis import garis


def rambut():
    kp = [f for f in FB if W[f][:, IDX['head']].mean() > .5 or V[f][:, 1].mean() > 8.2 and abs(V[f][:, 0]).max() < 1]
    t = mh.tris(kp); telinga = np.zeros(len(V), bool); telinga[np.unique([i for f, u in zip(FB, UB) if VT[u].mean(0)[0] < .16 and .5 < VT[u].mean(0)[1] < .66 for i in f])] = True
    t = t[~telinga[t].any(1)]; v, t = compact(V, t); v, t = subdiv(v, t); v = laplace(v, t, 1, .3)
    a = np.arctan2(v[:, 0], v[:, 2] - KZ); d = v[:, 1] - garis(a); d[(v[:, 2] > .75) & (np.abs(v[:, 0]) < .55) & (v[:, 1] < 9.6)] = -1; d[(v[:, 1] < 8.2) | (np.abs(v[:, 0]) > .865)] = -1
    v2, t = clip(np.c_[v, d], t, d); v, d = v2[:, :3], v2[:, 3]; n = mh.vnormals(v, t); a = np.arctan2(v[:, 0], v[:, 2] - KZ); L = []
    lyr = 9; puncak = smooth(9.75, 10.2, v[:, 1])
    for k in range(lyr):
        h = (k + .5) / lyr * (.055 + .06 * smooth(.1, .7, d) + .09 * puncak); arah = unit(n + [0, -.25, 0] * (1 - puncak[:, None]) + [0, .3, .3] * puncak[:, None])
        # UV: u keliling, v = (lapis + kerapatan)/9
        uv = np.c_[np.where(v[:, 1] > 9.9, v[:, 0] * 1.7, a) * 1.6, (k + np.clip(d / .5, .02, .98)) / lyr]
        L.append((v + arah * h[:, None], t, uv))
    return gabung(*L), (v, t, n)


m, (kulitkepala, kkt, kkn) = rambut(); tambah('rambut', m, 'head', 'rambut')
# helai puncak kepala yang menyembul di atas iket
pun = np.nonzero(kulitkepala[:, 1] > 9.93)[0]; ar = []; P, D = [], []
for _ in range(1300):
    i = rng.choice(pun); p = kulitkepala[i] + rng.normal(0, .035, 3) * [1, .2, 1]; n = kkn[i]
    d = unit(n * .9 + np.array([rng.normal(0, .3), .55, .28 + rng.normal(0, .25)])); L = rng.uniform(.13, .25); sd = unit(np.cross(d, rng.normal(size=3))); l = rng.uniform(.012, .02)
    s = np.linspace(0, 1, 4); q = p + d * (s * L)[:, None] + np.array([0, -.12, .06]) * (s[:, None] ** 2) * L; g = np.stack([q - sd * (l * (1 - s ** 1.5))[:, None], q + sd * (l * (1 - s ** 1.5))[:, None]], 1)
    ar.append(grid(g))
tambah('jumbai', gabung(*ar), 'head', 'rambut_solid', dua_sisi=True)

for n, b in BAG.items():
    assert np.isfinite(b['v']).all(), n; print(n, len(b['v']), len(b['t']), b['v'].min(0).round(2), b['v'].max(0).round(2))
print('segitiga', sum(len(b['t']) for b in BAG.values()), 'lantai', LANTAI, 'puncak', V[np.unique(TB), 1].max())
pickle.dump(dict(BAG=BAG, H=H, T=T, LANTAI=LANTAI, V=V), open(f'{SEMENTARA}/bagian.pkl', 'wb'))
