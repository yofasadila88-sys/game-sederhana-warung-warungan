"""Perkakas geometri: potong implisit, subdivisi, haluskan, loft, raycast, transfer bobot."""
import numpy as np, bpy  # noqa: F401  (bpy menyediakan mathutils)
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from scipy.spatial import ConvexHull
import mh

unit = lambda a: a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-12)
smooth = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))


class BVH:
    def __init__(s, v, t):
        s.v, s.t = np.asarray(v), np.asarray(t)
        s.b = BVHTree.FromPolygons([Vector(p) for p in s.v], s.t.tolist(), all_triangles=True)

    def ray(s, o, d):
        h, n, i, _ = s.b.ray_cast(Vector(o), Vector(d))
        return (None, None) if h is None else (np.array(h), np.array(n))

    def near(s, P):
        """titik terdekat -> (titik, normal, tri, bary)"""
        q, n, i = [], [], []
        for p in P:
            a, b, c, _ = s.b.find_nearest(Vector(p)); q.append(a[:]); n.append(b[:]); i.append(c)
        q = np.array(q); i = np.array(i); T = s.v[s.t[i]]
        e0, e1, e2 = T[:, 1] - T[:, 0], T[:, 2] - T[:, 0], q - T[:, 0]
        d = lambda a, b: (a * b).sum(1)
        d00, d01, d11, d20, d21 = d(e0, e0), d(e0, e1), d(e1, e1), d(e2, e0), d(e2, e1)
        k = np.maximum(d00 * d11 - d01 ** 2, 1e-15); b1 = (d11 * d20 - d01 * d21) / k; b2 = (d00 * d21 - d01 * d20) / k
        bc = np.clip(np.c_[1 - b1 - b2, b1, b2], 0, 1); bc /= bc.sum(1, keepdims=True)
        return q, np.array(n), i, bc

    def attr(s, P, A):
        _, _, i, bc = s.near(P)
        return (A[s.t[i]] * bc[..., None]).sum(1)


def compact(v, t, *A):
    u, inv = np.unique(t, return_inverse=True)
    return (v[u], inv.reshape(-1, 3)) + tuple(a[u] for a in A)


def clip(v, t, f):
    """sisakan bagian f>=0, potong segitiga tepat di f=0"""
    v = list(map(np.asarray, v)); f = list(f); out = []; cache = {}
    def cut(a, b):
        k = (min(a, b), max(a, b))
        if k not in cache:
            w = f[a] / (f[a] - f[b]); v.append(v[a] * (1 - w) + v[b] * w); f.append(0.); cache[k] = len(v) - 1
        return cache[k]
    for tri in t:
        s = [f[i] >= 0 for i in tri]; n = sum(s)
        if n == 3: out.append(tuple(tri))
        elif n:
            k = next(j for j in range(3) if s[j] == (n == 1) and s[(j + 1) % 3] != s[j] and s[(j + 2) % 3] != s[j])
            a, b, c = tri[k], tri[(k + 1) % 3], tri[(k + 2) % 3]
            ab, ac = cut(a, b), cut(a, c)
            if n == 1: out.append((a, ab, ac))
            else: out += [(ab, b, c), (ab, c, ac)]
    return compact(np.array(v), np.array(out, int))


def subdiv(v, t):
    E = np.sort(np.r_[t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]], 1)
    u, inv = np.unique(E, axis=0, return_inverse=True); inv = inv.ravel()
    n = len(t); a, b, c = [len(v) + inv[k * n:(k + 1) * n] for k in range(3)]
    nv = np.r_[v, v[u].mean(1)]
    return nv, np.r_[np.c_[t[:, 0], a, c], np.c_[a, t[:, 1], b], np.c_[c, b, t[:, 2]], np.c_[a, b, c]]


def loops(t):
    """urutan titik tiap tepi terbuka"""
    E = {}
    S = {(a, b) for x in t.tolist() for a, b in ((x[0], x[1]), (x[1], x[2]), (x[2], x[0]))}
    for a, b in S:
        if (b, a) not in S: E[a] = b
    out = []
    while E:
        s = next(iter(E)); L = [s]; n = E.pop(s)
        while n != s and n in E: L.append(n); n = E.pop(n)
        out.append(L)
    return out


def laplace(v, t, it=1, lam=.5, pin=None):
    import scipy.sparse as sp
    n = len(v); i = np.r_[t[:, 0], t[:, 1], t[:, 2], t[:, 1], t[:, 2], t[:, 0]]; j = np.r_[t[:, 1], t[:, 2], t[:, 0], t[:, 0], t[:, 1], t[:, 2]]
    A = sp.csr_matrix((np.ones(len(i)), (i, j)), (n, n)); A.data[:] = 1
    D = sp.diags(1 / np.maximum(np.asarray(A.sum(1)).ravel(), 1)) @ A
    v = v.copy()
    for _ in range(it):
        d = (D @ v - v) * lam
        if pin is not None: d[pin] = 0
        v += d
    return v


def grid(P, tutup_u=False, uv=None, balik=False):
    """P[baris, kolom, 3] -> v,t,uv. Kolom terakhir disalin bila tutup_u supaya UV menerus."""
    if tutup_u: P = np.concatenate([P, P[:, :1]], 1)
    R, C = P.shape[:2]
    if uv is None:
        uv = np.stack(np.meshgrid(np.linspace(0, 1, C), np.linspace(0, 1, R)), -1)
    i = np.arange(R * C).reshape(R, C); a, b, c, d = i[:-1, :-1].ravel(), i[:-1, 1:].ravel(), i[1:, 1:].ravel(), i[1:, :-1].ravel()
    t = np.r_[np.c_[a, b, c], np.c_[a, c, d]]
    if balik: t = t[:, ::-1]
    return P.reshape(-1, 3), t, uv.reshape(-1, 2)


def gabung(*M):
    v, t, u, o = [], [], [], 0
    for m in M:
        v.append(m[0]); t.append(m[1] + o); u.append(m[2]); o += len(m[0])
    return np.concatenate(v), np.concatenate(t), np.concatenate(u)


def bola(c, r, nu=12, nv=8, uv=None):
    """elipsoid; r skalar atau (rx,ry,rz)"""
    th = np.linspace(0, 2 * np.pi, nu, endpoint=False); ph = np.linspace(0, np.pi, nv)
    P = np.stack([np.sin(ph)[:, None] * np.sin(th), np.repeat(np.cos(ph)[:, None], nu, 1), np.sin(ph)[:, None] * np.cos(th)], -1)
    return grid(P * r + c, True, balik=True)


def tabung(path, r, n=8, tutup=False):
    """pipa sepanjang path; r skalar / array"""
    path = np.asarray(path, float); r = np.broadcast_to(r, len(path))
    T = unit(np.gradient(path, axis=0)) if not tutup else unit(np.roll(path, -1, 0) - np.roll(path, 1, 0))
    up = np.array([0, 0, 1.]) if abs(T[0] @ [0, 0, 1]) < .9 else np.array([0, 1., 0]); N = []
    for k in T:
        up = unit(up - k * (up @ k)); N.append(up)
    N = np.array(N); B = np.cross(T, N); a = np.linspace(0, 2 * np.pi, n, endpoint=False)
    P = path[:, None] + r[:, None, None] * (np.cos(a)[None, :, None] * N[:, None] + np.sin(a)[None, :, None] * B[:, None])
    if tutup: P = np.concatenate([P, P[:1]], 0)
    return grid(P, True, balik=True)


def hull_r(pts, th, pusat):
    """jari-jari selubung cembung 2D (x,z) dari pusat ke arah th (0 = +z, positif ke +x)"""
    h = ConvexHull(pts); q = pts[h.vertices] - pusat; n = len(q); r = np.zeros(len(th))
    D = np.c_[np.sin(th), np.cos(th)]
    for i in range(n):
        a, b = q[i], q[(i + 1) % n]; e = b - a
        den = D[:, 0] * e[1] - D[:, 1] * e[0]
        with np.errstate(all='ignore'):
            s = (a[0] * e[1] - a[1] * e[0]) / den; u = (a[0] * D[:, 1] - a[1] * D[:, 0]) / den
        ok = (s > 0) & (u >= -1e-6) & (u <= 1 + 1e-6); r[ok] = np.maximum(r[ok], s[ok])
    return r
