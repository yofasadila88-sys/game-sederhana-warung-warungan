"""Langkah 1: tubuh dasar + pencocokan wajah ke foto. Pakai: python cocok.py foto.png [x y w h kotak wajah]"""
import os, pickle, sys
import cv2
import mh, wajah

K = os.environ.get('KERJA', 'kerja'); os.makedirs(K, exist_ok=True)
foto = cv2.imread(sys.argv[1])[..., ::-1].copy(); kotak = tuple(map(int, sys.argv[2:6])) or None
v, vt, f, fuv, g = mh.body(weight=.93, muscle=.55, height=.3)        # berisi, proporsional
mh.apply(v, 'stomach/stomach-pregnant-incr', .12)                    # sedikit perut
lm = wajah.deteksi(foto, kotak)
assert lm is not None, 'wajah tidak terdeteksi di foto'
d = wajah.cocokkan(v, f, g, lm); v2, rbf = wajah.bengkokkan(v, f, g, d)
d['lm3'] = d['src'] + rbf(d['src']); d['foto'] = lm
pickle.dump((v2, v, d), open(f'{K}/fit.pkl', 'wb')); print('wajah dicocokkan')
