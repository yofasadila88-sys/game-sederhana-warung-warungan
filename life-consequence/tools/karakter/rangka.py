"""Kerangka game (58 tulang) hasil penyederhanaan rig bawaan MakeHuman."""
import json
import numpy as np
import mh

# nama game: (induk, tulang MH untuk kepala sendi, tulang MH yang bobotnya digabung)
B = {'hips': (None, 'root', ['root', 'pelvis.L', 'pelvis.R'])}
B['spine1'] = ('hips', 'spine05', ['spine05', 'spine04'])
B['spine2'] = ('spine1', 'spine03', ['spine03', 'spine02', 'breast.L', 'breast.R'])
B['spine3'] = ('spine2', 'spine01', ['spine01'])
B['neck'] = ('spine3', 'neck01', ['neck01', 'neck02', 'neck03'])
B['head'] = ('neck', 'head', [])
for s in 'LR':
    B[f'eye_{s}'] = ('head', f'eye.{s}', [f'eye.{s}'])
    B[f'shoulder_{s}'] = ('spine3', f'clavicle.{s}', [f'clavicle.{s}', f'shoulder01.{s}'])
    B[f'upperarm_{s}'] = (f'shoulder_{s}', f'upperarm01.{s}', [f'upperarm01.{s}', f'upperarm02.{s}'])
    B[f'forearm_{s}'] = (f'upperarm_{s}', f'lowerarm01.{s}', [f'lowerarm01.{s}', f'lowerarm02.{s}'])
    B[f'hand_{s}'] = (f'forearm_{s}', f'wrist.{s}', [f'wrist.{s}'] + [f'metacarpal{i}.{s}' for i in range(1, 5)])
    for i, n in enumerate(('thumb', 'index', 'middle', 'ring', 'pinky'), 1):
        for j in range(1, 4):
            B[f'{n}{j}_{s}'] = (f'{n}{j-1}_{s}' if j > 1 else f'hand_{s}', f'finger{i}-{j}.{s}', [f'finger{i}-{j}.{s}'])
    B[f'thigh_{s}'] = ('hips', f'upperleg01.{s}', [f'upperleg01.{s}', f'upperleg02.{s}'])
    B[f'shin_{s}'] = (f'thigh_{s}', f'lowerleg01.{s}', [f'lowerleg01.{s}', f'lowerleg02.{s}'])
    B[f'foot_{s}'] = (f'shin_{s}', f'foot.{s}', [f'foot.{s}'])
    B[f'toe_{s}'] = (f'foot_{s}', f'toe2-1.{s}', [f'toe{i}-{j}.{s}' for i in range(1, 6) for j in range(1, 4)])
# tulang bantu kain: depan mengikuti paha yang maju, belakang mengikuti paha yang mundur
for s in 'LR':
    for d in 'FB':
        B[f'kain{d}_{s}'] = ('hips', f'upperleg01.{s}', [])
NAMA = list(B)
IDX = {n: i for i, n in enumerate(NAMA)}
INDUK = [IDX[B[n][0]] if B[n][0] else -1 for n in NAMA]


def sendi(v):
    """-> kepala sendi, ekor (untuk arah)"""
    r = json.load(open(f'{mh.MH}/rigs/default.mhskel'))
    J = lambda b, e: v[r['joints'][r['bones'][b][e]]].mean(0)
    H = np.array([J(B[n][1], 'head') for n in NAMA])
    H[0] = [0, 1.95, -.12]
    T = np.array([J(B[n][1], 'tail') for n in NAMA])
    for n, m in (('hips', 'spine1'), ('spine1', 'spine2'), ('spine2', 'spine3'), ('spine3', 'neck'), ('neck', 'head')):
        T[IDX[n]] = H[IDX[m]]
    for s in 'LR':
        for n, m in (('shoulder', 'upperarm'), ('upperarm', 'forearm'), ('forearm', 'hand'), ('thigh', 'shin'), ('shin', 'foot'), ('foot', 'toe')):
            T[IDX[f'{n}_{s}']] = H[IDX[f'{m}_{s}']]
    for s in 'LR':
        for d in 'FB': T[IDX[f'kain{d}_{s}']] = T[IDX[f'thigh_{s}']]
    return H, T


def bobot(nv):
    W = np.zeros((nv, len(NAMA)))
    peta = {m: IDX[n] for n in NAMA for m in B[n][2]}
    for b, L in json.load(open(f'{mh.MH}/rigs/default_weights.mhw'))['weights'].items():
        L = np.array(L); np.add.at(W, (L[:, 0].astype(int), peta.get(b, IDX['head'])), L[:, 1])
    s = W.sum(1); W[s == 0, IDX['hips']] = 1
    return W / W.sum(1, keepdims=True)
