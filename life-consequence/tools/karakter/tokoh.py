"""Tokoh pendukung: busana dijahit pada tubuh acuan lalu dipindah ke tubuh tiap tokoh dengan pembengkok ruang (RBF).
Pakai: python tokoh.py jahit            -> KERJA/jahitan.pkl (sekali saja)
       python tokoh.py zaskia|syereyansh|yayan  -> KERJA/<id>/bagian.pkl"""
import os, sys, pickle
os.environ['BUSANA'] = 'kasual'
import numpy as np
from scipy.interpolate import RBFInterpolator
from scipy.ndimage import gaussian_filter1d
import mh, rangka, tubuh
from geo import *
from rangka import IDX

K = os.environ.get('KERJA', 'kerja')


def uv_badan(v, t, lengan, H, besar=2.6):
    """UV motif: badan melingkar, lengan mengikuti sumbunya. Titik di jahitan digandakan. -> indeks asal, t, uv"""
    c = v[t].mean(1); L = lengan[t].mean(1) > .5; key, asal, uv, out = {}, [], [], []
    ax = {}
    for s, m in (('L', 1), ('R', -1)):
        a, b = H[IDX[f'upperarm_{s}']], H[IDX[f'hand_{s}']]; d = unit(b - a); u = unit(np.cross(d, [0, 0, 1.])); ax[m] = (a, d, u, np.cross(d, u))
    for i, f in enumerate(t):
        m = (1 if c[i, 0] > 0 else -1) if L[i] else 0; ids = []; q = []
        for k in f:
            if m: a, d, u, w = ax[m]; p = v[k] - a; q.append([np.arctan2(p @ w, p @ u), p @ d, .62])
            else: q.append([np.arctan2(v[k, 0], v[k, 2] + .1), v[k, 1], 1.55])
        q = np.array(q); q[:, 0] = np.where(q[:, 0] - q[0, 0] > np.pi, q[:, 0] - 2 * np.pi, np.where(q[:, 0] - q[0, 0] < -np.pi, q[:, 0] + 2 * np.pi, q[:, 0]))
        for k, (g, y, r) in zip(f, q):
            z = (k, m, round(g, 3))
            if z not in key: key[z] = len(asal); asal.append(k); uv.append([g * r / besar, y / besar])
            ids.append(key[z])
        out.append(ids)
    return np.array(asal), np.array(out), np.array(uv)


# ====================================================================== JAHIT (tubuh acuan)
def jahit():
    v = tubuh.acuan(); pickle.dump((v, v.copy(), None), open(f'{K}/fit.pkl', 'wb'))
    import kasual as Q
    B = Q.B; J = {}
    lengan = lambda P: Q.badan.attr(P, Q.W)[:, [IDX[n] for n in IDX if n.split('_')[0] in ('upperarm', 'forearm', 'hand')]].sum(1)

    def simpan(n, m, w, **k): J[n] = dict(v=np.asarray(m[0], float), t=np.asarray(m[1], int), uv=np.asarray(m[2], float), w=w, **k)
    for n in ('kaki', 'celana_pendek', 'jahit', 'sepatu', 'sol', 'tali', 'aksen', 'kaus_kaki', 'jam', 'jarum', 'rambut'): b = Q.BAG[n]; simpan(n, (b['v'], b['t'], b['uv']), b['w'])
    a, t = celana_panjang(Q); kp = smooth(-1.3, .5, a[:, 1])[:, None]; w = B.ratakan_bobot(Q.badan.attr(a, Q.W) * (1 - kp) + B.bobot_rok(a) * kp, t, 8); u = BVH(a, t); sm = Q.sm
    simpan('celana', gabung((a, t, B.uv_kain(a)), sm), np.r_[w, B.ratakan_bobot(u.attr(sm[0], w), sm[1], 6)])
    ps = []
    for s in 'LR':   # sepatu pantofel tanpa tali
        (v_, t, u), w = B.sepatu(s); n = len(v_) - 4 * 49; t = t[(t < n).all(1)]; e = np.arange(14 * 15, 15 * 15); t = np.r_[t, np.c_[np.full(13, e[0]), e[1:-1], e[2:]]]; ps.append(((v_[:n], t, u[:n]), w[:n]))
    simpan('pantofel', gabung(ps[0][0], ps[1][0]), np.r_[ps[0][1], ps[1][1]])

    def atasan(nama, longgar, tepi_, lengan_pendek=None):
        B.tepi = tepi_; a, t = B.beskap(longgar); w = B.ratakan_bobot(B.bobot_beskap(a), t); ut = BVH(a, t); wu = w
        if lengan_pendek:
            for s in 'LR':
                p, q = Q.H[IDX[f'upperarm_{s}']], Q.H[IDX[f'forearm_{s}']]; d = unit(q - p); f = lengan_pendek * np.linalg.norm(q - p) - (a - p) @ d; e = a - p; jr = np.linalg.norm(e - np.outer(e @ d, d), axis=1); f[(np.sign(a[:, 0]) != np.sign(p[0])) | ((f < 0) & ((lengan(a) < .5) | (a[:, 1] < 2.36)))] = 1; a, t = clip(a, t, f)
            a, t = Q.lubang_leher(a, t, .02); w = ut.attr(a, w)
        simpan(nama, (a, t, B.uv_kain(a)), w, lengan=lengan(a), kain=True); return ut, wu, a, t
    # tunik Zaskia, kemeja batik Pak Yayan, kaos anak
    atasan('tunik', 1.0, lambda th: -2.15 + .12 * np.cos(th))
    kv, kw, a, t = atasan('kemeja', 1.15, lambda th: .38 + 0 * th); km, km_w = B.kerah(), None
    v_, t, u = km; c = v_[t].mean(1); nn = np.cross(v_[t[:, 1]] - v_[t[:, 0]], v_[t[:, 2]] - v_[t[:, 0]]); sisi = np.tile(np.repeat(np.arange(7), 72), 2)
    if ((nn * (c - [0, 0, .05]) * [1, 0, 1]).sum(1))[sisi < 5].mean() < 0: t = t[:, ::-1]
    f = np.repeat(np.r_[np.linspace(0, .75, 6), .75, .4], 73)[:, None]
    L = np.zeros((1, len(IDX))); L[0, IDX['neck']] = .75; L[0, IDX['spine3']] = .25; simpan('kerah', (v_, t, u), kv.attr(v_, kw) * (1 - f) + L * f)

    def depan(x, y, e): q, n = kv.ray([x, y, 5.], [0, 0, -1]); return q + (n if n[2] > 0 else -n) * e
    ys = np.linspace(6.95, .42, 50); P = np.array([[depan(x, y, e) for y in ys] for x, e in ((-.17, .0), (-.165, .022), (.155, .022), (.16, .0))]); m = Q.arah_luar(grid(P), Q.sumbu_y); simpan('lajur', m, kv.attr(m[0], kw))
    kc = [bola(depan(0, y, .035), (.055, .055, .025), 12, 7) for y in np.linspace(6.45, 1.2, 7)]; m = gabung(*kc); simpan('kancing', m, kv.attr(m[0], kw))
    xs = np.linspace(.62, 1.42, 9); yy = np.r_[np.linspace(5.45, 4.5, 10)]; P = np.array([[depan(x, y - (.10 * (1 - abs((x - 1.02) / .4)) if j == 9 else 0), .028 if 0 < i < 8 and j < 9 else .004) for i, x in enumerate(xs)] for j, y in enumerate(yy)]); m = Q.arah_luar(grid(P), Q.sumbu_y); simpan('saku', m, kv.attr(m[0], kw))
    kv, kw, a, t = atasan('kaos', .82, lambda th: .45 + 0 * th, .62)
    g = np.linspace(0, 2 * np.pi, 73); m = Q.gelang_leher(kv, g, Q.tinggi_leher(kv, g, 0), .15 + 0 * g, .05, .045, 1.6); simpan('kaos_rib', m, kv.attr(m[0], kw))
    xs = np.linspace(-1.12, 1.12, 41); ys = np.linspace(5.75, 3.35, 45); P = np.array([[depan(x, y, .016) for x in xs] for y in ys]); m = Q.arah_luar(grid(P, uv=np.stack(np.meshgrid(np.linspace(0, 1, 41), np.linspace(1, 0, 45)), -1)), Q.sumbu_y); simpan('gambar', m, kv.attr(m[0], kw))
    # kulit lengan anak
    ar = [IDX[n] for n in IDX if n.split('_')[0] in ('upperarm', 'forearm', 'shoulder')]; pilih = [f for f in B.FB if Q.W[f][:, ar].sum(1).mean() > .6 and abs(V_(Q, f)[0]) > 1.55 or Q.W[f][:, [IDX['hand_L'], IDX['hand_R']]].sum(1).mean() > .2 and abs(V_(Q, f)[0]) > 3.3]
    a, t, w = compact(Q.V, mh.tris(pilih), Q.W); J['lengan'] = dict(v=a, t=t, uv=np.c_[a[:, 0] + a[:, 2], a[:, 1]] / 4., w=w)
    b = Q.BAG; J['_'] = dict(V=Q.V, W=Q.W, TB=B.TB, scalp=(B.kulitkepala, B.kkt, B.kkn), KZ=B.KZ, H=Q.H, kulit={k: b['kulit'][k] for k in ('t', 'uv', 'w', 'asal')}, gigi=b['gigi'], lidah=b['lidah'], mata={s: b[f'mata_{s}'] for s in 'LR'})
    pickle.dump(J, open(f'{K}/jahitan.pkl', 'wb')); print({n: len(x['t']) for n, x in J.items() if n != '_'})


def celana_panjang(Q):
    B, V = Q.B, Q.V; tt = mh.tris([f for f, g in zip(B.FACES, B.GRUP) if g == 'helper-tights']); c = V[tt].mean(1); tt = tt[(c[:, 1] < 2.6) & (c[:, 1] > -8.3) & (np.abs(c[:, 0]) < 3.2)]
    v, t = compact(V, tt); v, t = subdiv(v, t); sisi = np.where(v[:, 0] >= 0, 1, -1); pin = np.array(sum(loops(t), [])); mid = np.abs(v[:, 0]) < .03
    for k in range(6):
        v = laplace(v, t, 8 if k < 4 else 3, .5, pin); q, n, _, _ = B.badan.near(v); d = ((v - q) * n).sum(1); e = .045 + .13 * smooth(1.2, -2.3, v[:, 1]) + .17 * smooth(-3.6, -6.4, v[:, 1]); v = v + n * np.clip(e - d, 0, .4)[:, None]
        b = v[:, 1] < -.55; v[b, 0] = np.where(v[b, 0] * sisi[b] < .035, .035 * sisi[b], v[b, 0]); v[mid & (v[:, 1] > -.55), 0] = 0
    v, t = clip(v, t, 1.5 - v[:, 1]); yc = -6.75; v, t = clip(v, t, v[:, 1] - yc)
    for L in [L for L in loops(t) if abs(v[L][:, 1] - yc).max() < 1e-6]:      # ujung kaki jatuh lurus sampai di atas sepatu
        L = np.array(L); p = v[L]; c = p.mean(0); m = len(L); N = 6; f = np.linspace(0, 1, N + 1)[1:, None, None]; q = p + (p - c) * [1, 0, 1] * f * .06 + np.array([0, -.80, 0]) * f + np.array([0, .10, 0]) * f * ((p[:, 2:] - c[2]) / .6)[None] + np.array([0, 0, .06]) * f; n0 = len(v)
        ix = np.r_[L[None], n0 + np.arange(N * m).reshape(N, m)]; ix = np.c_[ix, ix[:, :1]]; a, b_, c_, d_ = ix[:-1, :-1].ravel(), ix[:-1, 1:].ravel(), ix[1:, 1:].ravel(), ix[1:, :-1].ravel(); v = np.r_[v, q.reshape(-1, 3)]; t = np.r_[t, np.c_[a, c_, b_], np.c_[a, d_, c_]]
    return v, t


V_ = lambda Q, f: Q.V[f].mean(0)


# ====================================================================== PER TOKOH
class Tokoh:
    def __init__(s, id):
        s.id = id; s.J = pickle.load(open(f'{K}/jahitan.pkl', 'rb')); A = s.J['_']; s.A = A; s.V = tubuh.bangun_tubuh(id); s.Vr = A['V']; s.W, s.TB = A['W'], A['TB']; s.BAG = {}
        rng = np.random.default_rng(5); b = np.unique(s.TB); kp = b[s.W[b][:, IDX['head']] > .5]; bd = np.setdiff1d(b, kp); i = np.r_[rng.choice(kp, 1300, False), rng.choice(bd, 2400, False)]
        s.f = RBFInterpolator(s.Vr[i], s.V[i] - s.Vr[i], kernel='linear', smoothing=1e-6); s.warp = lambda P: P + s.f(P)
        s.badan = BVH(s.V, s.TB); s.H, s.T = rangka.sendi(s.V); s.b = b; s.puncak = s.V[b, 1].max(); s.skala = np.linalg.norm(s.H[IDX['head']] - s.H[IDX['hips']]) / np.linalg.norm(A['H'][IDX['head']] - A['H'][IDX['hips']])
        s.garis_wajah()

    def garis_wajah(s):
        """478 titik wajah pada mesh, dari pendeteksi yang dijalankan di render tubuh karangan ini"""
        import wajah
        _, _, F, _, G = mh.load_obj(f'{mh.MH}/3dobjs/base.obj'); cy = s.puncak - 1.25; im, t, tid, bc = wajah.render_kepala(s.V, F, G, 0, cy, 230); lm = wajah.deteksi(im); px = np.clip(lm[:, :2].round().astype(int), 0, [699, 799]); T = tid[px[:, 1], px[:, 0]]
        s.lm = (s.V[t[T]] * bc[px[:, 1], px[:, 0]][..., None]).sum(1); s.lm[:, 0] = (lm[:, 0] - 350) / 230; s.lm[:, 1] = cy - (lm[:, 1] - 400) / 230

    def tambah(s, n, m, w, bahan, **k):
        v, t, u = m
        if isinstance(w, str): X = np.zeros((len(v), len(IDX))); X[:, IDX[w]] = 1; w = X
        elif w is None: w = s.badan.attr(v, s.W)
        s.BAG[n] = dict(v=np.asarray(v, float), t=np.asarray(t, int), uv=np.asarray(u, float), w=w, bahan=bahan, **k)

    def longgar(s, v, t, jarak, halus=0):
        """haluskan jatuhnya kain lalu dorong keluar dari kulit"""
        tepi = np.array(sum(loops(t), []), int)
        for k in range(3):
            if halus: v = laplace(v, t, halus, .5, tepi)
            q, n, _, _ = s.badan.near(v); d = ((v - q) * n).sum(1); v = v + n * np.clip(jarak - d, 0, .4)[:, None]
        return v

    def pakai(s, n, bahan, jarak=None, halus=0, tebal=0., motif=None, nama=None):
        b = s.J[n]; v, t, u, w = s.warp(b['v']), b['t'], b['uv'], b['w']
        if jarak: v = s.longgar(v, t, jarak * s.skala, halus)
        if motif: i, t, u = uv_badan(v, t, b['lengan'], s.H, motif * s.skala); v, w = v[i], w[i]
        if tebal:
            m0 = len(v); v, t, w = lipatan(v, t, w, tebal * s.skala); u = np.r_[u, np.zeros((len(v) - m0, 2))]
        s.tambah(nama or n, (v, t, u), w, bahan)

    def dasar(s):
        A = s.A; a = A['kulit']['asal']; s.BAG['kulit'] = dict(v=s.V[a].copy(), t=A['kulit']['t'], uv=A['kulit']['uv'], w=A['kulit']['w'], asal=a, bahan='kulit')
        # gigi bawah tidak dipakai (tertutup bibir); gigi atas diam: 'asal' diarahkan ke titik ubun-ubun yang tidak ikut morph
        b = A['gigi']; h = len(b['v']) // 2; assert s.V[b['asal'][:h], 1].mean() > s.V[b['asal'][h:], 1].mean()
        v = s.V[b['asal'][:h]] * [.80, 1, 1] - [0, .045 * s.skala, .16 * s.skala]; diam = int(np.unique(s.TB)[s.V[np.unique(s.TB), 1].argmax()])
        s.BAG['gigi'] = {**b, 'v': v, 't': b['t'][(b['t'] < h).all(1)], 'uv': b['uv'][:h], 'w': b['w'][:h], 'asal': np.full(h, diam)}
        b = A['lidah']; s.BAG['lidah'] = {**b, 'v': s.V[b['asal']] * [.76, 1, 1] - [0, .17 * s.skala, .20 * s.skala]}
        _, _, F, _, G = mh.load_obj(f'{mh.MH}/3dobjs/base.obj')
        for q in 'LR':
            e = np.unique([i for f, g in zip(F, G) if g == f'helper-{q.lower()}-eye' for i in f]); b = A['mata'][q]; c = (s.V[e].max(0) + s.V[e].min(0)) / 2; r = np.ptp(s.V[e][:, 1]) / 2; s.H[IDX[f'eye_{q}']] = c; s.BAG[f'mata_{q}'] = dict(b, v=(b['v'] - b['c']) / b['r'] * r + c, c=c, r=r)

    def morph(s):
        U = 'expression/units/asian/'; M = {'kedip': [('eye-left-closure', 1.), ('eye-right-closure', 1.)], 'mulutBuka': [('mouth-open', .62)], 'senyum': [('mouth-corner-puller', .6)], 'monyong': [('mouth-pursing', .7)], 'mulutLebar': [('mouth-retraction', .5)], 'alisNaik': [('eyebrows-left-up', .8), ('eyebrows-right-up', .8)]}; out = {}
        for k, L in M.items():
            d = np.zeros_like(s.Vr)
            for n, w in L: i, x = mh.target(U + n); d[i] += x * w
            i = np.nonzero(np.abs(d).sum(1) > 1e-6)[0]; o = np.zeros_like(d); o[i] = s.f(s.Vr[i] + d[i]) - s.f(s.Vr[i]) + d[i]; out[k] = o
        return out

    def simpan(s, KEL, BAHAN, LANTAI, puncak=None, **k):
        d = f'{K}/{s.id}'; os.makedirs(d, exist_ok=True)
        for n, b in s.BAG.items(): assert np.isfinite(b['v']).all() and len(b['w']) == len(b['v']) == len(b['uv']), n; print(f"{n:14s}{len(b['t']):6d}", b['v'].min(0).round(2), b['v'].max(0).round(2))
        print('segitiga', sum(len(b['t']) for b in s.BAG.values())); T = tubuh.TOKOH[s.id]
        pickle.dump(dict(BAG=s.BAG, H=s.H, T=s.T, LANTAI=LANTAI, V=s.V, Vr=s.Vr, TB=s.TB, lm=s.lm, KEL=KEL, BAHAN=BAHAN, NAMA=T['nama'], TINGGI=T['tinggi'], PUNCAK=puncak or s.puncak, MORPH=s.morph(), PUSAT_KEPALA=s.warp(np.array([[0, 9.3, .28]]))[0], ID=s.id, **k), open(f'{d}/bagian.pkl', 'wb'))


def lipatan(v, t, w, tebal):
    n = mh.vnormals(v, t); V2, T2, W2 = [v], [t], [w]; o = len(v)
    # jahitan UV bukan tepi kain: cari tepi pada mesh yang titiknya dilas
    _, a, inv = np.unique(v.round(5), axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); nl = mh.vnormals(v[a], inv[t])
    for L in loops(inv[t]):
        L = np.array(L); p = v[a][L]; m = len(L); V2 += [p, p - nl[L] * tebal]; W2 += [w[a][L]] * 2; i = np.arange(m); j = (i + 1) % m; T2 += [np.c_[o + j, o + i, o + m + i], np.c_[o + j, o + m + i, o + m + j]]; o += 2 * m
    return np.concatenate(V2), np.concatenate(T2), np.concatenate(W2)


def bobot_halus(w, t, kali):
    import scipy.sparse as sp
    a, b = np.r_[t[:, 0], t[:, 1], t[:, 2]], np.r_[t[:, 1], t[:, 2], t[:, 0]]; A = sp.csr_matrix((np.ones(2 * len(a)), (np.r_[a, b], np.r_[b, a])), (len(w),) * 2); A.data[:] = 1; A = sp.diags(1 / np.asarray(A.sum(1)).ravel()) @ A
    for _ in range(kali): w = .5 * w + .5 * (A @ w)
    return w


# ---------------------------------------------------------------------- hijab
def hijab(s):
    """cincin-cincin kain: tudung kepala -> jatuh dari dagu ke bahu -> juntai di dada, lalu bukaan wajah dipotong"""
    V, lm = s.V, s.lm; dagu, dahi = lm[152], lm[10]; P0 = s.H[IDX['neck']]; n = 145; th = np.linspace(-np.pi, np.pi, n); D = np.stack([np.sin(th), 0 * th, np.cos(th)], -1)
    cy = (dagu[1] + dahi[1]) / 2 + .10; ry = (dahi[1] - dagu[1]) / 2 + .12; rx = np.ptp(lm[[234, 454], 0]) / 2 * .93; oval = lambda x, y: np.sqrt((x / rx) ** 2 + np.abs((y - cy) / ry) ** 2.3) - 1
    k = s.BAG['kulit']; kv = k['v']; u = k['uv']; ku = (u[:, 0] < .175) & (u[:, 1] > .55) & (u[:, 1] < .7); k['t'] = k['t'][~ku[k['t']].any(1)]                    # telinga tertutup hijab
    hd = kv[(kv[:, 1] > dagu[1] - .25) & ~ku & (s.V[k['asal']][:, 1] > P0[1])]; hd = hd[(hd[:, 2] < lm[234, 2]) | (oval(hd[:, 0], hd[:, 1]) > -.12)]; zc = (hd[:, 2].max() + hd[:, 2].min()) / 2 - .05; pt = np.array([0, zc]); pc = s.puncak + .11
    ys = dagu[1] + .02 + (s.puncak - dagu[1] - .02) * np.sin(np.linspace(0, .965, 24) * np.pi / 2); R = np.array([hull_r(hd[np.abs(hd[:, 1] - y) < .13][:, [0, 2]], th, pt) for y in ys]); f = np.clip((ys - ys[0]) / (pc - ys[0]), 0, 1)
    from scipy.ndimage import gaussian_filter
    R = gaussian_filter(R, (1.4, 2), mode=('nearest', 'wrap')) + .085; i1 = int(np.argmin(np.abs(f - .62))); kep = [D * r[:, None] + [0, y, zc] for y, r in zip(ys[:i1 + 1], R)]
    for fi in np.linspace(0, .985, 16)[1:] * np.pi / 2: kep.append(D * (R[i1] * np.cos(fi) ** .92)[:, None] + [0, ys[i1] + (pc - ys[i1]) * np.sin(fi), zc])        # kubah
    kep = np.array(kep)[::-1]
    # juntai: sinar dari titik di dalam dada mengenai badan & tunik
    C = np.array([0, P0[1] - .75, P0[2] + .15]); tn = s.BAG['tunik']; bd = BVH(*gabung((V, s.TB, V[:, :2]), (tn['v'], tn['t'], tn['uv']))[:2]); dl = lambda q: np.array([q[0], q[1], q[2]])
    lb_ = abs(s.H[IDX['upperarm_L']][0]) + .22; Q = np.stack([lb_ * np.sin(th), P0[1] - np.where(np.cos(th) > 0, 2.0, 1.75) * np.abs(np.cos(th)) ** 1.1 - .30 * np.abs(np.sin(th)), C[2] + 1.1 * np.cos(th)], -1) - C; ph1 = np.arctan2(Q[:, 1], np.hypot(Q[:, 0], Q[:, 2])); az = np.arctan2(Q[:, 0], Q[:, 2]); ph0 = np.radians(52 - 14 * np.cos(th) ** 2); nr = 20; J = np.zeros((nr, n))
    e_ = np.linspace(0, 1, nr); PH = ph0 + (ph1 - ph0) * e_[:, None]; DR = np.stack([np.cos(PH) * np.sin(az), np.sin(PH), np.cos(PH) * np.cos(az)], -1)
    for i in range(nr):
        for j in range(n):
            o = C + DR[i, j] * 4.; h, _ = bd.ray(o, -DR[i, j]); J[i, j] = np.linalg.norm(h - C) if h is not None else J[i - 1, j]
    J = gaussian_filter(J, (1.6, 2.2), mode=('nearest', 'wrap')); J = np.maximum(J, gaussian_filter(J, (3, 4), mode=('nearest', 'wrap'))) + .11 + .05 * e_[:, None]
    gel = lambda x: .5 + .5 * np.sin(x) + .18 * np.sin(2 * x + 1); J += (.075 * smooth(.15, .9, e_)[:, None]) * gel(th * 9 + 1.2 * np.sin(e_[:, None] * 3 + th)); jun = C + DR * J[..., None]
    # peralihan dagu -> bahu dengan lipit melingkar
    A_, B_ = kep[-1], jun[0]; ft = np.linspace(0, 1, 13)[1:-1]; al = []
    for g in ft:
        p = A_ * (1 - g) + B_ * g; ke = p - [0, 0, zc]; ke[:, 1] = 0; p = p - unit(ke) * (.13 * np.sin(np.pi * g) * (.5 - .5 * np.cos(2 * th)))[:, None] + unit(ke) * (.085 * np.sin(np.pi * g) ** .5 * gel(g * 15 + 2.2 * np.cos(th - .7) + .4 * th))[:, None]; al.append(p)
    G = np.concatenate([kep, np.array(al), jun]); G[:, -1] = G[:, 0]; m = grid(G, uv=np.stack(np.broadcast_arrays(th[None] * .9, np.linspace(0, 5, len(G))[:, None]), -1)); v, t, u = m
    c = v[t].mean(1); nn = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]]); t = t if ((c - [0, cy - .5, zc]) * nn).sum() > 0 else t[:, ::-1]
    _, i0, inv = np.unique(v.round(5), axis=0, return_index=True, return_inverse=True); v, u, t = v[i0], u[i0], inv.ravel()[t]; t = t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])]
    q, nr_, _, _ = s.badan.near(v); d = ((v - q) * nr_).sum(1); dp = ((v[:, 1] < dagu[1] + .1) | (v[:, 1] > dahi[1] + .1)) & (np.linalg.norm(v - q, axis=1) < .5); v = v + nr_ * (np.clip(.06 - d, 0, .3) * dp)[:, None]
    fm = np.where(v[:, 2] > zc, oval(v[:, 0], v[:, 1]), 1); m, t = clip(np.c_[v, u], t, fm); v, u = m[:, :3], m[:, 3:]
    w = bobot_halus(s.badan.attr(v, s.W), t, 25); L = min(loops(t), key=lambda q: abs(v[q][:, 1].mean() - cy)); P = v[L]; P = np.array([P[np.argsort(np.linalg.norm(P - p, axis=1))[:9]].mean(0) for p in P]); P = gaussian_filter1d(P, 2.5, axis=0, mode='wrap')[::2]; tp = tabung(P, .034, 7, True); wt = BVH(v, t).attr(tp[0], w)
    m0 = len(v); vv, tt, ww = lipatan(v, t, w, .06); s.tambah('hijab', gabung((vv, tt, np.r_[u, np.zeros((len(vv) - m0, 2))]), tp), np.r_[ww, wt], 'hijab')
    # ciput: pita dalaman tipis di garis dahi
    th = np.linspace(0, 2 * np.pi, 73); R = []
    for f, e in ((1.07, .035), (1.02, .05), (.965, .035), (.955, .0)):
        q = []
        for a_ in th:
            x = np.sin(a_) * rx * f; cs = np.cos(a_); y = cy + np.sign(cs) * np.abs(cs) ** (2 / 2.3) * ry * f; h, nn = s.badan.ray([x, y, 6.], [0, 0, -1]); q.append(h + nn * e if h is not None else q[-1])
        R.append(q)
    R = gaussian_filter1d(np.array(R), 1.2, axis=1, mode='wrap'); m = grid(R); c = m[0][m[1]].mean(1); nn = np.cross(m[0][m[1][:, 1]] - m[0][m[1][:, 0]], m[0][m[1][:, 2]] - m[0][m[1][:, 0]])
    m = (m[0], m[1] if nn[:, 2].sum() > 0 else m[1][:, ::-1], m[2]); s.tambah('ciput', m, None, 'ciput')


# ---------------------------------------------------------------------- rambut
def helai(s, n, panjang, lebar, tebal, sisir, garis_, seed=3, ruas=5, seg=None):
    """helai rambut yang mengikuti lengkung kepala. sisir(p, n) -> arah; panjang(p, rng) dm"""
    rng = np.random.default_rng(seed); kv, kt, kn = s.A['scalp']; ting = kv[:, 1] - garis_(np.arctan2(kv[:, 0], kv[:, 2] - s.A['KZ'])); kv = s.warp(kv); n_ = mh.vnormals(kv, kt)
    ok = ting[kt].min(1) > .02; T = kt[ok]; ar = np.linalg.norm(np.cross(kv[T[:, 1]] - kv[T[:, 0]], kv[T[:, 2]] - kv[T[:, 0]]), axis=1); i = rng.choice(len(T), n, p=ar / ar.sum()); bc = rng.dirichlet([1, 1, 1], n)
    p = (kv[T[i]] * bc[..., None]).sum(1); nn = unit((n_[T[i]] * bc[..., None]).sum(1)); L = panjang(p, rng) * rng.uniform(.75, 1.15, n); acak = rng.normal(0, .22, (n, 3)); X, N = [p - nn * .01], [nn]; angkat = tebal * rng.uniform(.35, 1.1, n)
    for k in range(1, ruas):
        d = sisir(p, nn) + acak; d = unit(d - nn * (d * nn).sum(1, keepdims=True)); p = p + d * (L / (ruas - 1))[:, None]; q, nn, _, _ = s.badan.near(p); f = k / (ruas - 1); p = q; X.append(p + nn * (angkat * np.sin(np.pi * min(.5 + .0, .15 + f * .62)) )[:, None]); N.append(nn)
    X, N = np.array(X), np.array(N); Tg = unit(np.gradient(X, axis=0)); S = unit(np.cross(Tg, N)); l = lebar * rng.uniform(.7, 1.3, n)[None, :, None] * np.interp(np.linspace(0, 1, ruas), [0, .3, .7, 1], [.7, 1, .85, .08])[:, None, None]
    P = np.stack([X - S * l, X + S * l + N * l * .35], 2); r, m = ruas, n; ix = np.arange(r * m * 2).reshape(r, m, 2); a, b, c, d = ix[:-1, :, 0].ravel(), ix[:-1, :, 1].ravel(), ix[1:, :, 1].ravel(), ix[1:, :, 0].ravel()
    u0 = rng.random(n); uv = np.stack([np.broadcast_to(np.stack([u0, u0 + .03], -1), (r, m, 2)), np.broadcast_to(np.linspace(0, 1, r)[:, None, None], (r, m, 2))], -1); return P.reshape(-1, 3), np.r_[np.c_[a, b, c], np.c_[a, c, d]], uv.reshape(-1, 2)


def alas_rambut(s, garis_, e, bahan='rambut_solid'):
    kv, kt, kn = s.A['scalp']; t = kv[:, 1] - garis_(np.arctan2(kv[:, 0], kv[:, 2] - s.A['KZ'])); v, T = clip(np.c_[kv, kn, t], kt, t - .06); p = s.warp(v[:, :3]); s.tambah('alas', (p + mh.vnormals(p, T) * e, T, v[:, :2] * 0), 'head', bahan)


def bulu(s, titik, arah, panjang, lebar, seed):
    """rambut wajah pendek: helai runcing dari titik kulit"""
    rng = np.random.default_rng(seed); ar = []
    for p, n in titik:
        d = unit(arah(p) + n * .45 + rng.normal(0, .18, 3)); L = panjang * rng.uniform(.6, 1.2); sd = unit(np.cross(d, n + rng.normal(0, .3, 3))) * lebar; f = np.array([0, .5, 1])[:, None]; q = p - n * .005 + d * f * L - n * (f ** 2) * L * .35; g = grid(np.stack([q - sd * (1 - f ** 2), q + sd * (1 - f ** 2)], 1), uv=np.stack(np.meshgrid([0, .03], [0, .5, 1]), -1) + [rng.random(), 0]); ar.append(g)
    return gabung(*ar)


def titik_wajah(s, poli, n, seed):
    """titik acak pada kulit di dalam poligon tampak depan"""
    import cv2
    rng = np.random.default_rng(seed); po = np.array(poli, np.float32); lo, hi = po.min(0), po.max(0); out = []
    while len(out) < n:
        x, y = rng.uniform(lo, hi)
        if cv2.pointPolygonTest(po, (float(x), float(y)), False) < 0: continue
        h, nn = s.badan.ray([x, y, 6.], [0, 0, -1])
        if h is not None: out.append((h, nn if nn[2] > 0 else -nn))
    return out


# ====================================================================== RESEP
LANTAI = lambda s, n: s.BAG[n]['v'][:, 1].min()
KAIN = lambda w, **k: dict(nrm='kain_n', warna=w, kasar=.82, spek=.28, dua=True, **k)


def zaskia():
    s = Tokoh('zaskia'); s.dasar()
    s.pakai('celana', 'celana_z', .07); s.pakai('pantofel', 'sepatu_z'); s.pakai('tunik', 'tunik', .10, 5, .06, motif=2.6)
    b = s.BAG['tunik']; v = b['v']; hem = v[:, 1].min(); luar = v[:, 1] - (hem + .62)                      # pita batik di keliman & manset
    for q in 'LR':
        h, e = s.H[IDX[f'hand_{q}']], s.H[IDX[f'forearm_{q}']]; dk = (np.sign(v[:, 0]) == np.sign(h[0])) & (np.linalg.norm(v - h, axis=1) < 2.2) & (np.abs(v[:, 0]) > 2.2); luar = np.where(dk, -((v - h) @ unit(h - e)) - .75, luar)
    M_ = np.c_[v, b['uv'], b['w'], luar]
    c = s.BAG['celana']; q, n, _, _ = s.badan.near(c['v']); f = smooth(hem - 1.5, hem + .15, c['v'][:, 1])[:, None]; c['v'] = c['v'] * (1 - f) + (q - n * .07) * f          # celana merapat di balik tunik
    for n, bh, sg in (('tunik', 'tunik', 1), ('tunik_pita', 'batik_z', -1)): m, t = clip(M_, b['t'], luar * sg); s.BAG[n] = dict(b, v=m[:, :3], t=t, uv=m[:, 3:5], w=m[:, 5:-1], bahan=bh)
    hijab(s)
    b = s.BAG['tunik']; m, t = clip(np.c_[b['v'], b['uv'], b['w']], b['t'], np.maximum(s.H[IDX['neck']][1] - .55 - b['v'][:, 1], np.abs(b['v'][:, 0]) - 1.25)); b.update(v=m[:, :3], uv=m[:, 3:5], w=m[:, 5:], t=t)          # bagian di balik hijab
    # bros kecil
    p, n = BVH(s.BAG['hijab']['v'], s.BAG['hijab']['t']).ray([.42, s.H[IDX['neck']][1] - .55, 6.], [0, 0, -1]); m = [bola(p + n * .03, (.05, .05, .03), 12, 7)] + [bola(p + n * .015 + np.array([np.cos(a), np.sin(a), 0]) * .085, (.032, .032, .022), 8, 6) for a in np.arange(6) * np.pi / 3]; m = gabung(*m); w = BVH(s.BAG['hijab']['v'], s.BAG['hijab']['t']).attr(np.array([p]), s.BAG['hijab']['w']); s.tambah('bros', m, np.repeat(w, len(m[0]), 0), 'emas')
    # bulu mata
    m = []
    for ids, sg in (([33, 246, 161, 160, 159, 158, 157, 173], -1), ([263, 466, 388, 387, 386, 385, 384, 398], 1)):
        P = s.lm[ids]; k = np.linspace(0, 1, 34); q = np.stack([np.interp(k * 7, np.arange(8), P[:, j]) for j in range(3)], -1)
        for i, c in enumerate(q):
            h = c + [0, .004, .004]; d = unit(np.array([sg * (.75 - .9 * k[i]), .55, .75])); L = .055 * (1 - .4 * k[i]); f = np.array([0, .5, 1])[:, None]; r = h + d * f * L + np.array([0, .035, -.01]) * f ** 2; m.append(grid(np.stack([r - [.0042, 0, 0] * (1 - f), r + [.0042, 0, 0] * (1 - f)], 1)))
    s.tambah('bulumata', gabung(*m), 'head', 'rambut_solid')
    KEL = {'Wajah': ['kulit', 'gigi', 'lidah'], 'Mata': ['mata_L', 'mata_R'], 'Bulumata': ['bulumata'], 'Hijab': ['hijab', 'ciput', 'bros'], 'Tunik': ['tunik', 'tunik_pita'], 'Bawahan': ['celana', 'pantofel']}
    BAHAN = dict(tunik=KAIN((.27, .105, .115)), hijab=dict(nrm='kain_n', warna=(.66, .53, .42), kasar=.75, spek=.25, dua=True), ciput=KAIN((.50, .38, .29)), celana_z=KAIN((.055, .040, .038)), sepatu_z=dict(warna=(.20, .10, .07), kasar=.42, dua=True), batik_z=dict(tex='batik_z', kasar=.75, spek=.25, dua=True))
    s.simpan(KEL, BAHAN, LANTAI(s, 'pantofel'), s.BAG['hijab']['v'][:, 1].max())


def syereyansh():
    from bangun_garis import garis
    s = Tokoh('syereyansh'); s.dasar(); k = s.skala
    for n, b in (('kaki', 'kaki'), ('lengan', 'kaki')): s.pakai(n, b)
    s.BAG['kaki']['uv'] /= k
    s.pakai('celana_pendek', 'celana_a', .06, 1, .06); s.pakai('jahit', 'jahit_a'); s.pakai('kaos', 'kaos_a', .10, 2, .06); s.pakai('gambar', 'gambar')
    b = s.J['kaos']; v = s.longgar(s.warp(b['v']), b['t'], .10 * k, 2); L = max(loops(b['t']), key=lambda q: v[q][:, 1].mean() - 9 * abs(v[q][:, 0].mean())); P = v[L]; o = np.argsort(np.arctan2(P[:, 0], P[:, 2])); a_ = np.linspace(-np.pi, np.pi, 90); an = np.arctan2(P[o, 0], P[o, 2]); P = np.stack([np.interp(a_, np.r_[an[-1] - 2 * np.pi, an, an[0] + 2 * np.pi], np.r_[P[o[-1], j], P[o, j], P[o[0], j]]) for j in range(3)], -1)[:-1]; P = gaussian_filter1d(P, 2, axis=0, mode='wrap')
    c = s.H[IDX['neck']]; dl = unit((c - P) * [1, 0, 1]); R = []
    for f, e in ((-.035, .0), (-.03, .035), (.0, .05), (.06, .055), (.115, .04), (.125, .0)):
        q = P + dl * f + np.array([0, .55, 0]) * max(f, 0); z, n, _, _ = s.badan.near(q); d = ((q - z) * n).sum(1); R.append(q + n * (np.maximum(.045 - d, 0) + e)[:, None])
    s_ = np.linspace(0, 3.6, 90); m = grid(np.array(R), True, uv=np.stack(np.broadcast_arrays(s_[None], np.linspace(0, 1, 6)[:, None]), -1)); q = m[0][m[1]]; n = np.cross(q[:, 1] - q[:, 0], q[:, 2] - q[:, 0]); m = m if n[:, 1].sum() > 0 else (m[0], m[1][:, ::-1], m[2])
    s.tambah('kaos_rib', m, BVH(v, b['t']).attr(m[0], b['w']), 'rib_a')
    B = BVH(s.BAG['kaos']['v'], s.BAG['kaos']['t']); g = s.BAG['gambar']['v']
    for i, p in enumerate(g):
        q, n = B.ray([p[0], p[1], 8.], [0, 0, -1])
        if q is not None: g[i] = q + (n if n[2] > 0 else -n) * .022
    for n, b in (('sepatu', 'sepatu_a'), ('sol', 'sol'), ('tali', 'kaos'), ('aksen', 'aksen_a'), ('kaus_kaki', 'kaos_rib')): s.pakai(n, b)
    ub = s.warp(np.array([[0, 10.2, -.25]]))[0]                                              # pusar rambut
    def sisir(p, n): d = unit(p - ub) + np.array([.12, -.25, .25]); return d
    muka = s.lm[10]; gr = lambda a: garis(a) - .02
    pj = lambda p, r: k * (.76 + .62 * smooth(muka[2] - 1.0, muka[2] - .2, p[:, 2]) - .34 * smooth(muka[1] - .1, muka[1] - .9, p[:, 1]))
    alas_rambut(s, lambda a: gr(a) + .02, .022 * k, 'alas_a'); s.tambah('helai', helai(s, 7600, pj, .030 * k, .30 * k, sisir, gr, ruas=4), 'head', 'helai')
    KEL = {'Wajah': ['kulit', 'gigi', 'lidah'], 'Mata': ['mata_L', 'mata_R'], 'Rambut': ['alas', 'helai'], 'Kaos': ['kaos', 'kaos_rib', 'gambar'], 'Bawahan': ['celana_pendek', 'jahit', 'kaki', 'lengan'], 'Sepatu': ['sepatu', 'sol', 'tali', 'aksen', 'kaus_kaki']}
    BAHAN = dict(kaos_a=KAIN((.80, .20, .045)), rib_a=dict(nrm='rib_n', warna=(.030, .13, .125), kasar=.85, spek=.25, dua=True), gambar=dict(tex='gambar', kasar=.7, spek=.3, alfa=True), celana_a=KAIN((.035, .15, .145)), jahit_a=dict(warna=(.55, .40, .20), kasar=.9), sepatu_a=dict(warna=(.80, .42, .05), kasar=.5, dua=True), aksen_a=dict(warna=(.035, .15, .145), kasar=.6, dua=True), alas_a=dict(warna=(.010, .007, .006), kasar=1., spek=.02, dua=True), helai=dict(tex='helai', kasar=.62, spek=.3, dua=True))
    h = np.linalg.norm(s.A['H'][IDX['thigh_L']] - s.A['H'][IDX['foot_L']]) / np.linalg.norm(s.H[IDX['thigh_L']] - s.H[IDX['foot_L']])
    s.simpan(KEL, BAHAN, LANTAI(s, 'sol'), BESAR=h, LAJU=.62, BANGKU=.27)


def yayan():
    s = Tokoh('yayan'); s.dasar(); lm = s.lm
    s.pakai('celana', 'celana_y', .07); s.pakai('pantofel', 'sepatu_y'); s.pakai('kemeja', 'batik_y', .12, 2, .07, motif=2.6); s.pakai('kerah', 'kerah_y'); s.pakai('lajur', 'kerah_y'); s.pakai('kancing', 'kancing'); s.pakai('saku', 'batik_y')
    b = s.BAG['saku']; b['uv'] = np.c_[np.arctan2(b['v'][:, 0], b['v'][:, 2] + .1) * 1.55, b['v'][:, 1]] / (2.6 * s.skala)
    s.pakai('rambut', 'rambut'); s.pakai('jam', 'jam_y'); s.pakai('jarum', 'perak')
    # ---- peci ----
    hd = s.badan; dahi = lm[10]; Kc = np.array([0, 0, s.warp(np.array([[0, 9.8, .2]]))[0][2]]); th = np.linspace(-np.pi, np.pi, 73); y0 = lambda a: dahi[1] + .02 - .30 * smooth(.5, np.pi, np.abs(a)); t1 = s.puncak + .30
    r0 = []
    for a in th:
        r = []
        for y in np.linspace(y0(a), s.puncak - .15, 7): h, _ = hd.ray([0, y, Kc[2]], [np.sin(a), 0, np.cos(a)]); r.append(0 if h is None else np.hypot(h[0], h[2] - Kc[2]))
        r0.append(max(r[:4]))
    r0 = gaussian_filter1d(r0, 3, mode='wrap') + .075; Y0 = y0(th); D = np.stack([np.sin(th), 0 * th, np.cos(th)], -1)
    def cc(f, e, y=None): yy = Y0 + (t1 - .10 * (1 - np.cos(th * 2)) * .5 - Y0) * f; return Kc + D * (r0 * (1 - .055 * f) + e)[:, None] + np.stack([0 * th, yy, 0 * th], -1)
    ata = cc(1, -.03); ps = ata.mean(0); P = [cc(.04, -.07), cc(0, -.03), cc(0, 0.), cc(.02, .012)] + [cc(f, .008 * np.sin(np.pi * f)) for f in np.linspace(.1, .94, 8)] + [cc(.985, -.008), cc(1, -.03)] + [ps + (ata - ps) * f + [0, -.035 * (1 - f), 0] for f in (.9, .8, .5, .02)]
    P = np.array(P); m = grid(P, uv=np.stack(np.broadcast_arrays(th[None] * .9, np.linspace(0, 1, len(P))[:, None]), -1)); c = m[0][m[1]].mean(1); n = np.cross(m[0][m[1][:, 1]] - m[0][m[1][:, 0]], m[0][m[1][:, 2]] - m[0][m[1][:, 0]])
    m = m if ((c - ps) * n).sum() > 0 else (m[0], m[1][:, ::-1], m[2]); s.tambah('peci', m, 'head', 'peci')
    # ---- kacamata: bingkai kotak membulat ----
    bk = []; eL, eR = s.BAG['mata_L'], s.BAG['mata_R']; zf = max(eL['v'][:, 2].max(), lm[6, 2], lm[[50, 280], 2].max() - .02) + .10; a = np.linspace(0, 2 * np.pi, 41)[:-1]; pp = lambda q: np.sign(q) * np.abs(q) ** .62; tpi = {}
    kaca = []
    for e, sg in ((eL, 1), (eR, -1)):
        c = np.array([e['c'][0] + sg * .035, e['c'][1] - .05, zf]); q = np.stack([c[0] + pp(np.cos(a)) * .285, c[1] + pp(np.sin(a)) * .205, zf - .16 * ((pp(np.cos(a)) * sg * .285 + .25) ** 2)], -1); bk.append(tabung(q, .017, 7, True)); tpi[sg] = c; kaca.append(q)
    for sg in (1, -1):   # gagang ke telinga
        c = tpi[sg]; tl = s.V[s.TB][np.abs(s.V[s.TB][..., 0]).max(1) > np.abs(lm[454, 0]) * 1.02]; tl = tl.reshape(-1, 3); tl = tl[(tl[:, 0] * sg > 0) & (tl[:, 1] > lm[2, 1]) & (tl[:, 1] < lm[10, 1])]; ey = np.percentile(tl[:, 1], 80); xk = np.abs(lm[454, 0]) + .06
        z = np.array([zf - .05, zf - .12, zf - .5, .30 * zf, tl[:, 2].min() + .30, tl[:, 2].min() + .12]); x = np.array([abs(c[0]) + .28, xk * .98, xk + .02, xk + .03, xk + .02, xk]); y = np.array([c[1] + .08, c[1] + .09, c[1] + .09, ey, ey, ey - .22]); f = np.linspace(0, 5, 24); f0 = np.arange(6)
        bk.append(tabung(np.c_[np.interp(f, f0, x) * sg, np.interp(f, f0, y), np.interp(f, f0, z)], .016, 7))
    x = np.linspace(-1, 1, 9); L = tpi[1][0] - .27; bk.append(tabung(np.c_[x * L, tpi[1][1] + .045 + .035 * (1 - x ** 2), zf - .01 + .03 * (1 - x ** 2)], .015, 7)); s.tambah('kacamata', gabung(*bk), 'head', 'kacamata')
    # ---- kumis & janggut uban ----
    g = lambda *i: [lm[k, :2] for k in i]; ats, bwh = lm[[0]][0], lm[[17]][0]
    kumis = np.array(g(2, 326, 391, 410, 287, 270, 0, 40, 57, 186, 165, 97)) ; kumis[:, 1] = np.maximum(kumis[:, 1], lm[0, 1] - .02)
    T = titik_wajah(s, kumis, 900, 1); m1 = bulu(s, T, lambda p: np.array([np.sign(p[0]) * .75, -.6, 0]), .10, .0065, 1)
    dg = lm[152]; jg = [(-.30, bwh[1] - .10), (-.16, bwh[1] - .06), (.16, bwh[1] - .06), (.30, bwh[1] - .10), (.34, dg[1] + .10), (.2, dg[1] + .015), (-.2, dg[1] + .015), (-.34, dg[1] + .10)]
    T = titik_wajah(s, jg, 1500, 2); m2 = bulu(s, T, lambda p: np.array([-p[0] * .5, -1., .12]), .17, .0065, 2); s.tambah('kumis', gabung(m1, m2), 'head', 'uban')
    KEL = {'Wajah': ['kulit', 'gigi', 'lidah'], 'Mata': ['mata_L', 'mata_R'], 'Rambut': ['rambut'], 'Bulu': ['kumis'], 'Kepala': ['peci', 'kacamata'], 'Kemeja': ['kemeja', 'saku', 'kerah', 'lajur', 'kancing'], 'Jam': ['jam', 'jarum'], 'Bawahan': ['celana', 'pantofel']}
    BAHAN = dict(batik_y=dict(tex='batik_y', nrm=None, kasar=.75, spek=.28, dua=True), kerah_y=KAIN((.018, .030, .055)), kancing=dict(warna=(.35, .22, .12), kasar=.35), celana_y=KAIN((.018, .017, .019)), sepatu_y=dict(warna=(.050, .022, .012), kasar=.32, dua=True), peci=dict(nrm='kain_n', warna=(.0075, .0075, .010), kasar=.95, spek=.12), kacamata=dict(warna=(.035, .018, .010), kasar=.25), uban=dict(tex='uban', kasar=.75, spek=.2, dua=True), jam_y=dict(warna=(.10, .045, .02), kasar=.5))
    s.simpan(KEL, BAHAN, LANTAI(s, 'pantofel'), s.BAG['peci']['v'][:, 1].max(), LAJU=.85, BUNGKUK=5.)


if __name__ == '__main__':
    os.makedirs(K, exist_ok=True); {'jahit': jahit}.get(sys.argv[1], globals().get(sys.argv[1]))()
