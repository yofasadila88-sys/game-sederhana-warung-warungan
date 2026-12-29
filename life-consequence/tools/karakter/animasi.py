"""Animasi prosedural: FK + IK dua tulang, di ruang MakeHuman (dm). Rotasi disimpan relatif pose istirahat."""
import numpy as np
from scipy.spatial.transform import Rotation
from rangka import NAMA, IDX, INDUK

FPS = 30; pi = np.pi; rad = np.radians
unit = lambda a: np.asarray(a, float) / max(np.linalg.norm(a), 1e-12)
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
KEC_JALAN, KEC_LARI = 1.3, 3.6      # m/dtk
T_JALAN, T_LARI = 1.02, .68
TINGGI_BANGKU = .46                 # m
T_PUTAR, SUDUT_PUTAR = .9, 90.       # 90 derajat per siklus


def Rx(a): c, s = np.cos(a), np.sin(a); return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])
def Ry(a): c, s = np.cos(a), np.sin(a); return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
def Rz(a): c, s = np.cos(a), np.sin(a); return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])
def E(p=0, y=0, r=0): return Ry(rad(y)) @ Rx(rad(p)) @ Rz(rad(r))      # tunduk +, toleh kiri +, miring
def sumbu(k, a): k = unit(k); K = np.array([[0, -k[2], k[1]], [k[2], 0, -k[0]], [-k[1], k[0], 0]]); return np.eye(3) + np.sin(a) * K + (1 - np.cos(a)) * K @ K
def bingkai(d, h): d = unit(d); h = unit(h - d * (h @ d)); return np.stack([d, h, np.cross(d, h)], 1)


class Rig:
    def __init__(s, H, skala):
        s.H, s.k = H, skala; s.maks = 0; s.sikap = {}                # sikap: tunduk tambahan per tulang (derajat)
        s.lentur = {}
        for q in 'LR':
            A = []
            for n in ('index', 'middle', 'ring', 'pinky'):
                a, b, c = (H[IDX[f'{n}{j}_{q}']] for j in (1, 2, 3)); A.append(unit(np.cross(b - a, c - b)))
            s.lentur[q] = unit(np.mean(A, 0)); a, b, c = (H[IDX[f'thumb{j}_{q}']] for j in (1, 2, 3)); s.lentur['j' + q] = unit(np.cross(b - a, c - b))

    def pose(s, p):
        """p: kamus parameter -> (Q lokal per tulang, geser pinggul)"""
        H = s.H; n = len(NAMA); D = [np.eye(3)] * n; Q = [np.eye(3)] * n; X = np.zeros((n, 3))
        geser = np.array(p.get('geser', (0, 0, 0)), float)

        def setel(b, Dg=None, q=None):
            i = IDX[b]; k = INDUK[i]; Dp = D[k] if k >= 0 else np.eye(3)
            X[i] = X[k] + Dp @ (H[i] - H[k]) if k >= 0 else H[i] + geser
            if Dg is None: Dg = Dp @ (np.eye(3) if q is None else q)
            D[i] = Dg; Q[i] = Dp.T @ Dg
            return X[i]
        for b in ('hips', 'spine1', 'spine2', 'spine3', 'neck', 'head'): r_ = p.get(b, (0, 0, 0)); setel(b, q=E(r_[0] + s.sikap.get(b, 0), r_[1], r_[2]))
        for q in 'LR':
            m = 1 if q == 'L' else -1; setel(f'eye_{q}', q=E(*p.get('mata', (0, 0, 0))))
            # --- kaki ---
            ak, Df = p['kaki' + q]; a = setel(f'thigh_{q}'); i1, i2, i3 = (IDX[f'{b}_{q}'] for b in ('thigh', 'shin', 'foot'))
            l1, l2 = np.linalg.norm(H[i2] - H[i1]), np.linalg.norm(H[i3] - H[i2]); d = ak - a; L = np.linalg.norm(d); s.maks = max(s.maks, L - (l1 + l2)); L = min(L, (l1 + l2) * .9995); d = unit(d)
            kut = Df @ np.array([m * .12, 0, 1.]) * .5 + D[0] @ np.array([m * .10, 0, 1.]) * .5 + p.get('lutut', np.zeros(3)) * [m, 1, 1]; kut = unit(kut - d * (kut @ d)); c = (l1 ** 2 + L ** 2 - l2 ** 2) / (2 * l1 * L); lt = a + l1 * (c * d + np.sqrt(max(0, 1 - c * c)) * kut)
            h = np.cross(kut, d); hr = np.cross(unit(np.array([0., 0, 1]) - 0), unit(H[i3] - H[i1])); u, w = lt - a, a + d * L - lt
            setel(f'thigh_{q}', bingkai(u, h) @ bingkai(H[i2] - H[i1], hr).T)
            rv = Rotation.from_matrix(Q[i1]).as_rotvec(); dk = p.get('duduk', 0.); maju, mundur = min(rv[0], 0), max(rv[0], 0)
            setel(f'kainF_{q}', q=Rotation.from_rotvec([maju + .3 * mundur, rv[1], rv[2]]).as_matrix()); setel(f'kainB_{q}', q=Rotation.from_rotvec([(.35 + .65 * dk) * maju + mundur, rv[1], rv[2]]).as_matrix())
            setel(f'shin_{q}', bingkai(w, h) @ bingkai(H[i3] - H[i2], hr).T); setel(f'foot_{q}', Df); setel(f'toe_{q}', q=Rx(-rad(p.get('jari_kaki' + q, 0))))
            # --- lengan ---
            bh = p.get('bahu' + q, (0, 0, 0)); setel(f'shoulder_{q}', q=E(bh[0], bh[1], bh[2] - 7 * m)); L_ = p['lengan' + q]; i1, i2, i3 = (IDX[f'{b}_{q}'] for b in ('upperarm', 'forearm', 'hand')); a = setel(f'upperarm_{q}'); C = D[IDX['spine3']]
            if 'target' in L_:
                l1, l2 = np.linalg.norm(H[i2] - H[i1]), np.linalg.norm(H[i3] - H[i2]); tg = X[IDX['spine3']] + C @ (np.array(L_['target']) * [m, 1, 1]) if not L_.get('dunia') else np.array(L_['target']) * [m, 1, 1]
                d = tg - a; L = min(np.linalg.norm(d), (l1 + l2) * .998); d = unit(d); po = C @ (np.array(L_.get('siku', (.6, -.8, -.3))) * [m, 1, 1]); po = unit(po - d * (po @ d)); c = (l1 ** 2 + L ** 2 - l2 ** 2) / (2 * l1 * L); el = a + l1 * (c * d + np.sqrt(max(0, 1 - c * c)) * po); d1, d2 = unit(el - a), unit(a + d * L - el)
            else:
                ay, bu, si, pu = L_['ayun'], L_['buka'], L_['siku_'], L_.get('putar', 0); d1 = C @ (Rx(-rad(ay)) @ Rz(rad(bu) * m) @ np.array([0, -1., 0])); dp = C @ np.array([np.sin(rad(pu)) * -m, 0, np.cos(rad(pu))]); dp = unit(dp - d1 * (dp @ d1)); d2 = np.cos(rad(si)) * d1 + np.sin(rad(si)) * dp
            h = np.cross(d1, d2); r1, r2 = H[i2] - H[i1], H[i3] - H[i2]; hr = np.cross(r1, r2)
            setel(f'upperarm_{q}', bingkai(d1, h) @ bingkai(r1, hr).T); DF = bingkai(d2, h) @ bingkai(r2, hr).T
            ax = s.lentur[q]; tw = rad(L_.get('pilin', 0)) * m; arah = unit(H[IDX[f'middle1_{q}']] - H[i3]); Dt = None
            if 'telapak' in L_:  # orientasi tangan eksplisit di ruang dada: arah jari + arah telapak
                f_, p_ = (C @ (np.array(z) * [m, 1, 1]) for z in L_['telapak']); Dt = bingkai(f_, np.cross(f_, p_)) @ bingkai(arah, ax).T
                a0, a1 = (z - d2 * (z @ d2) for z in (DF @ ax, Dt @ ax)); tw = .6 * np.arctan2(np.cross(a0, a1) @ d2, a0 @ a1)
            tw = tw * L_.get('kuat', 1.); DF = sumbu(d2, tw) @ DF; setel(f'forearm_{q}', DF)
            t = L_.get('tangan', (0, 0)); Qt = sumbu(ax, rad(t[0]))
            if Dt is not None: Qt = _ort(DF.T @ Dt * L_.get('kuat', 1.) + Qt * (1 - L_.get('kuat', 1.)))
            setel(f'hand_{q}', q=Qt); pl = np.cross(ax, arah); rp = L_.get('rapat', .25); md = unit(H[IDX[f'middle2_{q}']] - H[IDX[f'middle1_{q}']])
            def rapat(nm):
                d_ = unit(H[IDX[f'{nm}2_{q}']] - H[IDX[f'{nm}1_{q}']]); return sumbu(pl, rp * np.arctan2(np.cross(d_, md) @ pl, d_ @ md))
            ku = L_.get('kepal', 22)
            for nm, f in (('index', .85), ('middle', 1.), ('ring', 1.08), ('pinky', 1.15)):
                for j, g in ((1, .8), (2, 1.), (3, .7)): setel(f'{nm}{j}_{q}', q=sumbu(ax, rad(ku * f * g)) @ (rapat(nm) if j == 1 else np.eye(3)))
            for j, g in ((1, .25), (2, .5), (3, .6)): setel(f'thumb{j}_{q}', q=sumbu(s.lentur['j' + q], rad(ku * g)))
        return Q, geser


def campur(a, b, t):
    """interpolasi parameter pose"""
    if t <= 0: return a
    if t >= 1: return b
    o = {}
    for k in set(a) | set(b):
        x, y = a.get(k), b.get(k)
        if isinstance(x, dict) or isinstance(y, dict): o[k] = campur(x, y, t) if x is not None and y is not None and ('target' in x) == ('target' in y) else (x if t < .5 else y)
        elif isinstance(x, tuple) and len(x) == 2 and isinstance(x[1], np.ndarray): o[k] = (x[0] * (1 - t) + y[0] * t, _ort(x[1] * (1 - t) + y[1] * t))
        elif isinstance(x, bool) or isinstance(y, bool): o[k] = x or y
        else:
            x = np.zeros_like(np.asarray(y, float)) if x is None else np.asarray(x, float); y = np.zeros_like(x) if y is None else np.asarray(y, float); o[k] = x * (1 - t) + y * t
    return o


def _ort(M): U, _, V = np.linalg.svd(M); return U @ V


def klip(rig):
    H, k = rig.H, rig.k; AY = H[IDX['foot_L']][1]; AZ = H[IDX['foot_L']][2]
    def kaki(q, x=1.02, z=0., keluar=8, y=0., pitch=0.): m = 1 if q == 'L' else -1; return np.array([m * x, AY + y, AZ + z]), Ry(rad(keluar * m)) @ Rx(-rad(pitch))
    TUMIT, BOLA = np.array([0, -1.0, -.7]), np.array([0, -1.0, 1.45])

    def diam(t, T=4.):
        w = 2 * pi * t / T; n = np.sin(w); g = np.sin(w - .8)
        L = dict(ayun=-3 + 1.0 * g, buka=15 + .8 * n, siku_=24 + 1.5 * g, putar=28, kepal=30, tangan=(6, 0))
        return dict(geser=(.10 * np.sin(w), -.11 + .02 * n, .03 * np.sin(w)), hips=(0, 0, .5 * np.sin(w)), spine1=(.5, 0, -.3 * np.sin(w)), spine2=(-1 - .5 * n, 0, 0), spine3=(-1.2 - 1.0 * n, 0, -.2 * np.sin(w)), neck=(1.5 + .5 * n, .8 * np.sin(w), 0), head=(-1 + .6 * np.sin(2 * w + .5), 2.2 * np.sin(w + 1), .5 * np.sin(w)),
                    bahuL=(0, 0, .8 * n), bahuR=(0, 0, -.8 * n), kakiL=kaki('L'), kakiR=kaki('R'), lenganL=dict(L), lenganR={**L, 'ayun': -3 + 1.0 * np.sin(w - 1.1)})

    def langkah(ph, v, T, st, zc, p0, p1, angkat, lebar, keluar, q, tendang):
        """satu kaki; ph 0..1 dimulai saat tumit menapak"""
        m = 1 if q == 'L' else -1; Lg = v * T * st; ph %= 1
        def tapak(s):
            pit = p0 * (1 - ss(0, .18, s)) - p1 * ss(.5, 1, s) ** 1.2; z = zc + Lg * (.5 - s); R = Ry(rad(keluar * m)) @ Rx(-rad(pit)); R0 = Ry(rad(keluar * m)); pv = TUMIT if pit >= 0 else BOLA
            return np.array([m * lebar, AY, AZ + z]) + R0 @ pv - R @ pv, pit
        if ph < st: a, pit = tapak(ph / st)
        else:
            s = (ph - st) / (1 - st); A, pA = tapak(1.); B, pB = tapak(0.); dt = T * (1 - st); vz = -v * dt * .55
            h00, h10, h01, h11 = 2 * s ** 3 - 3 * s ** 2 + 1, s ** 3 - 2 * s ** 2 + s, -2 * s ** 3 + 3 * s ** 2, s ** 3 - s ** 2; a = A * h00 + B * h01; a[2] += vz * (h10 + h11) * .6
            a[1] = A[1] * (1 - ss(0, 1, s)) + B[1] * ss(0, 1, s) + angkat * np.sin(pi * s ** .75) ** 1.3; pit = pA * (1 - ss(.05, .75, s)) + pB * ss(.05, .75, s) - tendang * np.sin(pi * min(1, s * 1.5)) * (s < .667)
        return (a, Ry(rad(keluar * m)) @ Rx(-rad(pit))), -max(0, -pit) * .62 * (ph < st) - max(0, -pit) * .3 * (ph >= st)

    def jalan(t):
        p = t / T_JALAN; w = 2 * pi * p; v = KEC_JALAN / k; fl = langkah(p, v, T_JALAN, .61, -.35, 20, 42, 1.05, .72, 6, 'L', 6); fr = langkah(p + .5, v, T_JALAN, .61, -.35, 20, 42, 1.05, .72, 6, 'R', 6); c = np.cos(w - .25)
        A = lambda s: dict(ayun=2 - 23 * s * c, buka=13, siku_=30 - 12 * s * c, putar=24, kepal=34, tangan=(6 + 4 * s * np.cos(w - .9), 0))
        return dict(geser=(.24 * np.sin(w + .2), -.52 - .17 * np.cos(2 * w - .35), .0), hips=(3, -5 * c, 2.6 * np.sin(w)), spine1=(0, 2.5 * c, -1.6 * np.sin(w)), spine2=(0, 4 * c, -1. * np.sin(w)), spine3=(.5, 4 * c, -.4 * np.sin(w)), neck=(0, -2.5 * c, 0), head=(-1.5 + .8 * np.cos(2 * w), -3 * c, 0), kakiL=fl[0], kakiR=fr[0], jari_kakiL=fl[1], jari_kakiR=fr[1], bahuL=(0, -3 * c, 0), bahuR=(0, -3 * c, 0), lenganL=A(1), lenganR=A(-1))

    def lari(t):
        p = t / T_LARI; w = 2 * pi * p; v = KEC_LARI / k; fl = langkah(p, v, T_LARI, .33, -1.05, 8, 48, 3.4, .5, 4, 'L', 42); fr = langkah(p + .5, v, T_LARI, .33, -1.05, 8, 48, 3.4, .5, 4, 'R', 42); c = np.cos(w - .55)
        A = lambda s: dict(ayun=4 - 40 * s * c, buka=21, siku_=88 - 16 * s * c, putar=16, kepal=62, tangan=(8, 0))
        return dict(geser=(.12 * np.sin(w), -.85 - .42 * np.cos(2 * w - 1.35), 0), hips=(9, -8 * c, 3 * np.sin(w)), spine1=(2, 4 * c, -2 * np.sin(w)), spine2=(2, 6 * c, -1 * np.sin(w)), spine3=(2, 7 * c, 0), neck=(-4, -4 * c, 0), head=(-7 + 1.2 * np.cos(2 * w), -5 * c, 0), kakiL=fl[0], kakiR=fr[0], jari_kakiL=fl[1], jari_kakiR=fr[1], bahuL=(0, -5 * c, 0), bahuR=(0, -5 * c, 0), lenganL=A(1), lenganR=A(-1))

    D0 = diam(0)
    tangan = lambda ay, bu, si, pu=26, ke=35: dict(ayun=ay, buka=bu, siku_=si, putar=pu, kepal=ke, tangan=(6, 0))
    JONGKOK = dict(D0, geser=(0, -1.75, -.55), hips=(24, 0, 0), spine1=(5, 0, 0), spine2=(5, 0, 0), spine3=(3, 0, 0), neck=(-10, 0, 0), head=(-12, 0, 0), lenganL=tangan(-42, 18, 28), lenganR=tangan(-42, 18, 28))
    TOLAK = dict(D0, geser=(0, .35, .1), hips=(2, 0, 0), spine2=(-4, 0, 0), spine3=(-4, 0, 0), head=(-4, 0, 0), kakiL=kaki('L', .95, -.15, 8, .72, -42), kakiR=kaki('R', .95, -.15, 8, .72, -42), jari_kakiL=-26, jari_kakiR=-26, lenganL=tangan(62, 24, 42), lenganR=tangan(62, 24, 42))
    UDARA = dict(D0, geser=(0, .2, 0), hips=(8, 0, 0), spine2=(2, 0, 0), spine3=(-2, 0, 0), head=(-4, 0, 0), kakiL=kaki('L', .95, .9, 8, 1.75, -14), kakiR=kaki('R', 1., -1.3, 8, 1.35, -38), lenganL=tangan(24, 42, 48), lenganR=tangan(36, 42, 44))
    MENDARAT = dict(JONGKOK, geser=(0, -1.55, -.5), lenganL=tangan(14, 34, 40), lenganR=tangan(14, 34, 40))

    def kunci(K, halus=True):
        def f(t):
            for (a, x), (b, y) in zip(K[:-1], K[1:]):
                if t <= b: return campur(x, y, ss(a, b, t) if halus else (t - a) / (b - a))
            return K[-1][1]
        return f

    def putar(t, arah):  # arah +1 = kiri. Akar berputar di kode; telapak tumpu dikoreksi di ruang akar
        T = T_PUTAR; p = t / T; w = 2 * pi * p; W = rad(SUDUT_PUTAR) * arah; r = diam(0)
        for q, off in (('L', 0. if arah > 0 else .5), ('R', .5 if arah > 0 else 0.)):
            ph = (p - off) % 1; ay = .42   # fase ayun lalu tumpu
            sud = W * (-.29 + .58 * ss(0, 1, ph / ay)) if ph < ay else W * (.29 - .58 * (ph - ay) / (1 - ay)); y = .62 * np.sin(pi * ph / ay) ** 1.2 if ph < ay else 0; pit = -14 * np.sin(pi * ph / ay) if ph < ay else 0
            a, R = kaki(q, 1.02, 0, 8, y, pit); r['kaki' + q] = (Ry(sud) @ a, Ry(sud) @ R)
        r.update(geser=(.16 * np.sin(w) * arah, -.30 - .06 * np.cos(2 * w), 0), hips=(1, 3 * arah, 1.2 * np.sin(w)), spine2=(0, 5 * arah, 0), spine3=(-1, 6 * arah, 0), neck=(1, 7 * arah, 0), head=(-1, 10 * arah, 0), lenganL=tangan(-3 + 7 * np.sin(w) - 5 * arah, 17, 28), lenganR=tangan(-3 - 7 * np.sin(w) + 5 * arah, 17, 28)); return r

    # Salam "Sampurasun": telapak dirapatkan di depan dada lalu membungkuk
    TL = ((-.03, .93, .36), (-1., 0., 0.)); ruk = dict(target=(.235, -.95, 2.75), siku=(1., -.55, -.25), kepal=-6, telapak=TL, kuat=1., rapat=1.); naik = dict(target=(1.0, -2.2, 2.9), siku=(1., -.7, -.3), kepal=8, telapak=TL, kuat=.55, rapat=.6)
    def ke_target(par, q):  # posisi pergelangan pose FK -> parameter target agar transisi mulus
        Q, g = rig.pose(par); X = np.zeros((len(NAMA), 3)); D = [None] * len(NAMA)
        for i, b in enumerate(NAMA):
            j = INDUK[i]; D[i] = (D[j] if j >= 0 else np.eye(3)) @ Q[i]; X[i] = X[j] + D[j] @ (H[i] - H[j]) if j >= 0 else H[i] + g
        C = IDX['spine3']; m = 1 if q == 'L' else -1; lo = lambda P: (D[C].T @ (P - X[C])) * [m, 1, 1]; w_, e_, s_ = X[IDX[f'hand_{q}']], X[IDX[f'forearm_{q}']], X[IDX[f'upperarm_{q}']]; d = unit(w_ - s_); po = e_ - s_ - d * ((e_ - s_) @ d)
        L = par['lengan' + q]; return dict(target=tuple(lo(w_)), siku=tuple(unit((D[C].T @ po) * [m, 1, 1])), kepal=L.get('kepal', 22), pilin=0, tangan=L.get('tangan', (0, 0)), telapak=TL, kuat=0., rapat=.25)
    DT = dict(D0, lenganL=ke_target(D0, 'L'), lenganR=ke_target(D0, 'R'))
    S1 = dict(DT, lenganL=naik, lenganR=naik); S2 = dict(DT, lenganL=ruk, lenganR=ruk, head=(2, 0, 0)); S3 = dict(S2, geser=(0, -.14, -.35), hips=(11, 0, 0), spine1=(6, 0, 0), spine2=(6, 0, 0), spine3=(4, 0, 0), neck=(5, 0, 0), head=(9, 0, 0)); S4 = dict(S2, head=(-1, 0, 2))
    salam = kunci([(0, DT), (.32, S1), (.75, S2), (.95, S2), (1.4, S3), (1.85, S3), (2.35, S4), (2.75, S4), (3.1, S1), (3.5, DT)])

    def bicara(t, T=6.):
        w = 2 * pi * t / T; r = diam(t, T); g = lambda f, a: np.sin(f * w + a)
        def L(s, a): b = .5 + .5 * g(1, a); b = b * b * (3 - 2 * b); return dict(target=(2.35 - .15 * b + .35 * g(2, a) + .1 * g(5, a), -2.35 + 1.0 * b + .28 * g(3, a) + .14 * g(6, a), 2.35 + .6 * b + .2 * g(2, a + 1)), siku=(.8, -.9, -.6), kepal=16 + 8 * g(2, a), telapak=((-.45 + .25 * g(2, a), .22 + .3 * b + .12 * g(3, a), .85), (-.72, .62 - .25 * g(1, a + .6), .1)), kuat=.85, rapat=.35)
        r.update(lenganL=L(1, 0), lenganR=L(-1, 2.6), spine3=(-1 + 1.4 * g(2, 0), 3.5 * g(1, .6), 0), spine2=(0, 2 * g(1, .6), 0), neck=(1 + 1.5 * g(3, .4), 3 * g(1, 1.2), 1 * g(2, 0)), head=(-1 + 3. * g(4, 0) + 1.6 * g(7, 1), 5 * g(1, 1.6) + 2 * g(3, 0), 2.2 * g(2, .8))); return r

    # duduk di bangku setinggi 0.46 m
    TD = AY - 1.02 + TINGGI_BANGKU / k; yd = TD + 1.02 - H[IDX['thigh_L']][1]
    def duduk(t, T=4.):
        w = 2 * pi * t / T; n = np.sin(w); m_ = lambda a: dict(target=(1.55, TD + 2.12 + .015 * n, .05), dunia=True, siku=(1., -.35, -.7), kepal=16, pilin=8, tangan=(12, 0))
        return dict(duduk=1., geser=(0, yd, -3.45), hips=(-5, 0, 0), spine1=(5, 0, 0), spine2=(2 - .5 * n, 0, 0), spine3=(1 - 1. * n, 0, 0), neck=(1, 1.2 * np.sin(w), 0), head=(-2 + .8 * n, 3.5 * np.sin(w + .6), 0), kakiL=kaki('L', 1.35, .75, 10), kakiR=kaki('R', 1.35, .75, 10), lutut=np.array([.12, 0, 0]), lenganL=m_(0), lenganR=m_(1))
    U0 = duduk(0); cond = dict(DT, duduk=.5, geser=(0, yd * .52, -2.1), hips=(33, 0, 0), spine1=(8, 0, 0), spine2=(6, 0, 0), spine3=(3, 0, 0), neck=(-12, 0, 0), head=(-14, 0, 0), kakiL=kaki('L', 1.2, .4, 9), kakiR=kaki('R', 1.2, .4, 9), lenganL=dict(target=(1.9, -2.3, 3.2), siku=(.8, -.6, -.6), kepal=20, pilin=6, tangan=(6, 0)), lenganR=dict(target=(1.9, -2.3, 3.2), siku=(.8, -.6, -.6), kepal=20, pilin=6, tangan=(6, 0)))
    def lokal(par):  # ubah target dunia -> lokal dada
        r = dict(par)
        for q in 'LR': o = ke_target(par, q); o.update(kepal=20, pilin=8, tangan=(12, 0)); r['lengan' + q] = o
        return r
    UL = lokal(U0); turun = kunci([(0, DT), (.62, cond), (1.25, UL)])

    return {
        'Idle': (diam, 4., True), 'Walk': (jalan, T_JALAN, True), 'Run': (lari, T_LARI, True),
        'JumpStart': (kunci([(0, D0), (.14, JONGKOK), (.27, TOLAK), (.5, UDARA)]), .5, False), 'JumpAir': (lambda t: campur(UDARA, dict(UDARA, lenganL=tangan(28, 47, 44), lenganR=tangan(40, 47, 40)), .5 - .5 * np.cos(2 * pi * t / .8)), .8, True),
        'JumpLand': (kunci([(0, UDARA), (.13, MENDARAT), (.5, D0)]), .5, False), 'TurnLeft': (lambda t: putar(t, 1), T_PUTAR, True), 'TurnRight': (lambda t: putar(t, -1), T_PUTAR, True),
        'Greeting': (salam, 3.5, False), 'Talking': (bicara, 6., True), 'SitDown': (turun, 1.25, False), 'Sitting': (lambda t: lokal(duduk(t)), 4., True), 'StandUp': (kunci([(0, UL), (.55, cond), (1.15, DT)]), 1.15, False)}
