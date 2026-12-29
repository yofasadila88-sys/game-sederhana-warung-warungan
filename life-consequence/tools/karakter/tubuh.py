"""Tubuh dan wajah KARANGAN tokoh pendukung: hanya parameter target MakeHuman (CC0), tanpa foto siapa pun."""
import numpy as np
import mh


def _campur(x, bawah, tengah, atas):
    return {tengah: 1 - abs(x - .5) * 2, atas: max(0, x - .5) * 2, bawah: max(0, .5 - x) * 2}


def tubuh(jk, usia, berat=.5, otot=.5, tinggi=0., ideal=.5, cup=None):
    """jk: male/female. usia: {'young': .4, 'old': .6}. tinggi -1..1"""
    v = mh.load_obj(f'{mh.MH}/3dobjs/base.obj')[0].copy()
    for u, wu in usia.items():
        mh.apply(v, f'macrodetails/asian-{jk}-{u}', wu)
        for mk, mv in _campur(otot, 'minmuscle', 'averagemuscle', 'maxmuscle').items():
            for wk, wv in _campur(berat, 'minweight', 'averageweight', 'maxweight').items():
                k = wu * mv * wv
                if k < 1e-6: continue
                mh.apply(v, f'macrodetails/universal-{jk}-{u}-{mk}-{wk}', k)
                if u != 'baby':
                    mh.apply(v, f'macrodetails/proportions/{jk}-{u}-{mk}-{wk}-idealproportions', k * ideal)
                    if tinggi: mh.apply(v, f'macrodetails/height/{jk}-{u}-{mk}-{wk}-{"max" if tinggi > 0 else "min"}height', k * abs(tinggi))
    return v


def ubah(v, resep):
    """resep: {'nose/nose-width1-decr': .3, 'eyes/*-eye-scale-incr': .2}; * = kedua sisi"""
    for n, w in resep.items():
        for m in ([n.replace('*', 'l'), n.replace('*', 'r')] if '*' in n else [n]): mh.apply(v, m, w)
    return v


def acuan():
    """tubuh acuan tempat busana dijahit (ukuran sama dengan Egi, wajah umum)"""
    v = mh.body(weight=.93, muscle=.55, height=.3)[0]; mh.apply(v, 'stomach/stomach-pregnant-incr', .12); return v


TOKOH = {
    'zaskia': dict(
        nama='Zaskia', tinggi=1.60, tubuh=dict(jk='female', usia={'young': 1.}, berat=.40, otot=.38, tinggi=0., ideal=.6),
        wajah={'head/head-oval': .65, 'head/head-scale-depth-incr': .1, 'eyes/*-eye-scale-incr': .4, 'eyes/*-eye-corner2-up': .22, 'eyes/*-eye-eyefold-up': .25,
               'nose/nose-width2-decr': .25, 'nose/nose-width3-decr': .5, 'nose/nose-point-up': .15, 'nose/nose-scale-vert-decr': .15, 'nose/nose-hump-incr': .1,
               'mouth/mouth-lowerlip-volume-incr': .1, 'nose/nose-scale-horiz-decr': .25, 'head/head-scale-horiz-decr': .15, 'eyebrows/eyebrows-trans-up': .3, 'mouth/mouth-angles-up': .85, 'mouth/mouth-scale-horiz-decr': .2,
               'chin/chin-width-decr': .25, 'chin/chin-prominent-incr': .1, 'cheek/*-cheek-bones-incr': .25, 'eyebrows/eyebrows-angle-up': .15}),
    'syereyansh': dict(
        nama='Syereyansh', tinggi=1.06, tubuh=dict(jk='male', usia={'child': .62, 'baby': .38}, berat=.55, otot=.5),
        wajah={'head/head-round': .45, 'eyes/*-eye-scale-incr': .45, 'eyes/*-eye-height2-incr': .3, 'nose/nose-point-up': .3, 'nose/nose-width3-decr': .15, 'mouth/mouth-angles-up': .9,
               'mouth/mouth-lowerlip-volume-incr': .15, 'ears/*-ear-wing-incr': .35, 'cheek/*-cheek-volume-incr': .25, 'chin/chin-prominent-incr': .15}),
    'yayan': dict(
        nama='Pak Yayan', tinggi=1.67, tubuh=dict(jk='male', usia={'young': .52, 'old': .48}, berat=.72, otot=.46, tinggi=.1, ideal=.3),
        wajah={'head/head-rectangular': .15, 'head/head-fat-incr': .35, 'nose/nose-hump-incr': .15, 'nose/nose-scale-vert-incr': .1, 'nose/nose-width3-incr': .2,
               'cheek/*-cheek-bones-incr': .35, 'cheek/*-cheek-volume-incr': .15, 'chin/chin-width-incr': .2, 'mouth/mouth-angles-up': .75, 'mouth/mouth-laugh-lines-in': .3, 'mouth/mouth-scale-horiz-incr': .15,
               'eyes/*-eye-bag-incr': .3, 'eyes/*-eye-corner2-down': .25, 'eyes/*-eye-scale-incr': .15, 'ears/*-ear-lobe-incr': .4, 'forehead/forehead-scale-vert-incr': .1, 'eyebrows/eyebrows-angle-up': .3, 'eyebrows/eyebrows-trans-up': .3}),
}


def bangun_tubuh(id):
    k = TOKOH[id]; return ubah(tubuh(**k['tubuh']), k['wajah'])
