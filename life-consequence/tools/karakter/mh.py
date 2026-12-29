"""Pemuat data dasar MakeHuman (CC0): mesh, target morph, bobot tulang."""
import json, os
import numpy as np
from functools import lru_cache

MH = os.environ.get('MH_DATA', '/home/user/makehumancommunity/makehuman/makehuman/data')


def load_obj(path):
    v, vt, faces, fuv, groups, g = [], [], [], [], [], ''
    for l in open(path):
        p = l.split()
        if not p: continue
        if p[0] == 'v': v.append([float(x) for x in p[1:4]])
        elif p[0] == 'vt': vt.append([float(x) for x in p[1:3]])
        elif p[0] == 'g': g = p[1]
        elif p[0] == 'f':
            c = [q.split('/') for q in p[1:]]
            faces.append([int(q[0]) - 1 for q in c])
            fuv.append([int(q[1]) - 1 if len(q) > 1 and q[1] else 0 for q in c])
            groups.append(g)
    return np.array(v), np.array(vt), faces, fuv, np.array(groups)


@lru_cache(None)
def target(rel):
    idx, d = [], []
    for l in open(f'{MH}/targets/{rel}.target'):
        p = l.split()
        if len(p) == 4 and p[0] != '#':
            idx.append(int(p[0])); d.append([float(x) for x in p[1:]])
    return np.array(idx, int), np.array(d).reshape(-1, 3)


def apply(v, rel, w):
    i, d = target(rel)
    v[i] += d * w


def body(weight=0.6, muscle=0.55, height=0.3):
    """Tubuh laki-laki muda Asia. weight/muscle 0..1 (0.5 = rata-rata)."""
    v, vt, faces, fuv, groups = load_obj(f'{MH}/3dobjs/base.obj')
    v = v.copy()
    apply(v, 'macrodetails/asian-male-young', 1)
    w = {'averageweight': 1 - abs(weight - .5) * 2, 'maxweight': max(0, weight - .5) * 2, 'minweight': max(0, .5 - weight) * 2}
    m = {'averagemuscle': 1 - abs(muscle - .5) * 2, 'maxmuscle': max(0, muscle - .5) * 2, 'minmuscle': max(0, .5 - muscle) * 2}
    for mk, mv in m.items():
        for wk, wv in w.items():
            if mv * wv < 1e-6: continue
            apply(v, f'macrodetails/universal-male-young-{mk}-{wk}', mv * wv)
            apply(v, f'macrodetails/proportions/male-young-{mk}-{wk}-idealproportions', mv * wv * .5)
            if height > 0:
                apply(v, f'macrodetails/height/male-young-{mk}-{wk}-maxheight', mv * wv * height)
    return v, vt, faces, fuv, groups


def tris(faces):
    out = []
    for f in faces:
        for k in range(1, len(f) - 1): out.append((f[0], f[k], f[k + 1]))
    return np.array(out, int)


def vnormals(v, t):
    n = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]])
    r = np.zeros_like(v)
    for k in range(3): np.add.at(r, t[:, k], n)
    return r / np.maximum(np.linalg.norm(r, axis=1, keepdims=True), 1e-12)


def raster(xy, z, t, W, H):
    """Z-buffer sederhana. xy dalam piksel, z besar = dekat. -> (tri id, barycentric)."""
    zb = np.full((H, W), -1e18); tid = np.full((H, W), -1, int); bc = np.zeros((H, W, 3))
    P = xy[t]; Z = z[t]
    lo = np.floor(P.min(1)).astype(int); hi = np.ceil(P.max(1)).astype(int)
    area = (P[:, 1, 0] - P[:, 0, 0]) * (P[:, 2, 1] - P[:, 0, 1]) - (P[:, 2, 0] - P[:, 0, 0]) * (P[:, 1, 1] - P[:, 0, 1])
    for i in np.nonzero(np.abs(area) > 1e-12)[0]:
        x0, y0 = max(lo[i, 0], 0), max(lo[i, 1], 0); x1, y1 = min(hi[i, 0] + 1, W), min(hi[i, 1] + 1, H)
        if x0 >= x1 or y0 >= y1: continue
        X, Y = np.meshgrid(np.arange(x0, x1) + .5, np.arange(y0, y1) + .5)
        a, b, c = P[i]
        w1 = ((X - a[0]) * (c[1] - a[1]) - (Y - a[1]) * (c[0] - a[0])) / area[i]
        w2 = ((b[0] - a[0]) * (Y - a[1]) - (b[1] - a[1]) * (X - a[0])) / area[i]
        w0 = 1 - w1 - w2
        zz = w0 * Z[i, 0] + w1 * Z[i, 1] + w2 * Z[i, 2]
        s = (slice(y0, y1), slice(x0, x1))
        m = (w0 >= -1e-6) & (w1 >= -1e-6) & (w2 >= -1e-6) & (zz > zb[s])
        zb[s][m] = zz[m]; tid[s][m] = i
        bc[s][m] = np.stack([w0, w1, w2], -1)[m]
    return tid, bc
