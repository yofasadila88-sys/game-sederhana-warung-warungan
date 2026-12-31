import * as THREE from 'three';
import { Rig, STAND, P, Pose, Key, V3, buildClip } from './rig';
/** Perpustakaan animasi kustom. Semua pose ditulis dalam meter di ruang karakter. */
const S = Math.sin, W = Math.PI * 2;
export const seq = (...a: [number, Pose][]): Key[] => { let t = 0; return a.map(([d, p]) => ({ t: (t += d), p })); };
export const mir = (a: V3): V3 => [-a[0], a[1], a[2]];
export const both = (h: V3, d: V3, n: V3, e: V3 = [.6, -.4, -.6], c = .25): Partial<Pose> => ({ hL: h, hR: mir(h), dL: d, dR: mir(d), nL: n, nR: mir(n), eL: e, eR: mir(e), aL: 1, aR: 1, cL: c, cR: c });
export const sway = (a = .004, f = .25) => (p: Pose, t: number) => ({ ...p, sp: p.sp + S(t * f * W) * .8, hip: [p.hip[0] + S(t * f * .5 * W) * a, p.hip[1], p.hip[2]] as V3 });
/** jarak titik berdiri di depan bangku ke titik duduk, dan geseran akar karakter selama duduk / bangkit */
export const SITZ = .37; const ss = (u: number) => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); }; export const SIT_T = 1.7, RISE_T = 1.45;
export const sitOff = (t: number) => SITZ * (1 - ss((t - .35) / 1)), riseOff = (t: number) => SITZ * ss((t - .4) / .9);
export const SIT = (y = .5, z = -.1): Pose => P({ hip: [0, y + .085, z], hipR: [-6, 0, 0], sp: 6, fL: [.13, .0974, z + .47], fR: [-.13, .0974, z + .47], hL: [.13, y + .17, z + .33], hR: [-.13, y + .17, z + .33], eL: [.9, -.1, -.5], eR: [-.9, -.1, -.5], dL: [-.15, -.35, 1], dR: [.15, -.35, 1], nL: [0, -1, -.2], nR: [0, -1, -.2], aL: 1, aR: 1 });
/* ---- shalat: gerakan ringkas, tenang, dan berurutan ---- */
const QIYAM = P({ hd: [16, 0, 0], hL: [.03, 1.175, .175], hR: [-.0, 1.2, .205], eL: [.9, -.35, -.25], eR: [-.9, -.35, -.25], dL: [-1, .08, .05], dR: [1, .1, .05], nL: [0, 0, -1], nR: [0, 0, -1], aL: 1, aR: 1, cL: .2, cR: .3, fL: [.11, .0974, 0], fR: [-.11, .0974, 0] });
const TAKBIR = P({ ...both([.21, 1.56, .07], [0, 1, .05], [0, 0, 1], [.8, -.7, -.2], .2), hd: [8, 0, 0] });
const LURUS = P({ hd: [12, 0, 0], hL: [.25, .9, .03], hR: [-.25, .9, .03] });
const RUKUK = P({ hip: [0, .945, -.2], hipR: [72, 0, 0], sp: 14, hd: [-4, 0, 0], hL: [.14, .57, .0], hR: [-.14, .57, .0], eL: [.9, 0, .1], eR: [-.9, 0, .1], dL: [.05, -.8, .5], dR: [-.05, -.8, .5], nL: [0, -.4, -.9], nR: [0, -.4, -.9], aL: 1, aR: 1, fL: [.11, .0974, -.02], fR: [-.11, .0974, -.02], kL: [.05, 0, 1], kR: [-.05, 0, 1] });
const lutut = (x = .11): Partial<Pose> => ({ fL: [x - .02, .1, -.5], fR: [-x + .02, .1, -.5], pL: [68, 0, 0], pR: [68, 0, 0], tL: -62, tR: -62, kL: [.12, -.55, 1], kR: [-.12, -.55, 1] });
const TURUN = P({ hip: [0, .53, -.1], hipR: [18, 0, 0], sp: 12, hL: [.13, .55, .14], hR: [-.13, .55, .14], ...lutut(), hd: [10, 0, 0] });
const SUJUD = P({ hip: [0, .47, -.13], hipR: [104, 0, 0], sp: 26, hd: [18, 0, 0], ...both([.2, .035, .44], [0, 0, 1], [0, -1, 0], [.7, .6, -.3], .22), ...lutut() });
const DUDUK = P({ hip: [0, .235, -.31], hipR: [2, 0, 0], sp: 6, hd: [18, 0, 0], ...both([.12, .29, .07], [-.05, -.15, 1], [0, -1, 0], [.8, .1, -.6], .24), fL: [.06, .06, -.36], fR: [-.13, .1, -.4], pL: [84, 28, 0], pR: [70, 0, 0], tL: 0, tR: -60, kL: [.16, .3, 1], kR: [-.16, .3, 1] });
const TASYAHUD = P({ cR: .85 }, DUDUK);
const DOA = P({ ...both([.085, 1.0 - .28, .2], [-.12, .55, .75], [-.1, .85, -.6], [.8, -.6, -.2], .3), hd: [20, 0, 0] }, DUDUK);
const DOA_BERDIRI = P({ ...both([.09, 1.24, .27], [-.12, .6, .7], [-.1, .85, -.6], [.8, -.6, -.2], .3), hd: [18, 0, 0] });
const USAP = (b: Pose, y: number) => P({ ...both([.065, y, .19], [-.15, 1, -.08], [-.1, 0, -1], [.8, -.6, 0], .3), hd: [10, 0, 0] }, b);
export const PRAYER_KEYS = (rakaat = 2): Key[] => {
  const k: [number, Pose][] = [[0, LURUS], [1.2, LURUS], [1.1, TAKBIR], [.7, TAKBIR], [1.1, QIYAM]];
  for (let r = 0; r < rakaat; r++) {
    if (r) k.push([1.6, QIYAM]); k.push([5, QIYAM], [1.7, RUKUK], [2.8, RUKUK], [1.6, LURUS], [1.4, LURUS], [1.3, TURUN], [1.2, SUJUD], [3.0, SUJUD], [1.3, DUDUK], [1.8, DUDUK], [1.3, SUJUD], [3.0, SUJUD]);
    if (r < rakaat - 1) k.push([1.2, TURUN]);
  }
  k.push([1.4, DUDUK], [.8, TASYAHUD], [5.5, TASYAHUD], [1.1, P({ hd: [12, -66, 0] }, DUDUK)], [1.2, P({ hd: [12, -66, 0] }, DUDUK)], [1.4, P({ hd: [12, 66, 0] }, DUDUK)], [1.2, P({ hd: [12, 66, 0] }, DUDUK)], [1.2, DUDUK]);
  return seq(...k);
};
export function makeClips(rig: Rig): THREE.AnimationClip[] {
  const C: THREE.AnimationClip[] = []; const add = (n: string, k: Key[], m?: (p: Pose, t: number) => Pose, fps?: number) => C.push(buildClip(rig, n, k, m, fps));
  add('Diam', seq([0, STAND], [8, STAND]), sway(.007));
  add('Shalat', PRAYER_KEYS(2), sway(.001, .22), 10);
  add('ShalatSingkat', PRAYER_KEYS(1), sway(.001, .22), 10);
  add('Doa', seq([0, DUDUK], [1.2, DOA], [6.5, DOA], [.9, USAP(DUDUK, .93)], [.9, USAP(DUDUK, .84)], [1, DUDUK], [.9, TURUN], [1.4, STAND]), sway(.001));
  add('DoaBerdiri', seq([0, STAND], [1.1, DOA_BERDIRI], [3.4, DOA_BERDIRI], [.8, USAP(STAND, 1.62)], [.7, USAP(STAND, 1.5)], [1, STAND]), sway());
  /* wudhu di keran depan (keran ~1.0 m, 0.6 m di depan) */
  const bk = (o: Partial<Pose>) => P({ hip: [0, .955, -.07], hipR: [14, 0, 0], sp: 18, hd: [14, 0, 0], ...o }), kr: V3 = [.05, .93, .5];
  const cuci = bk({ ...both(kr, [-.35, -.35, .9], [-.9, .3, 0], [.8, -.5, -.3], .35) }), tadah = bk({ ...both([.045, .92, .49], [-.1, .1, 1], [-.3, .95, -.1], [.8, -.5, -.3], .42) });
  const muka = bk({ hd: [22, 0, 0], ...both([.06, 1.47, .29], [-.12, 1, -.1], [-.15, 0, -1], [.8, -.6, .1], .3) }), kumur = bk({ hd: [16, 0, 0], hR: [-.03, 1.4, .31], dR: [.6, .6, -.2], nR: [.1, .3, -1], aR: 1, cR: .5, eR: [-.8, -.6, 0] });
  const lengan = (s: 'L' | 'R', u: number) => { const o: V3 = [s === 'L' ? .14 : -.14, .98, .42], w: V3 = [s === 'L' ? .1 + .1 * u : -.1 - .1 * u, 1.0 + .06 * u, .44 - .16 * u]; return s === 'L' ? bk({ hL: o, dL: [-.3, .1, 1], nL: [0, 1, 0], aL: 1, hR: [w[0] - .03, w[1], w[2]], dR: [1, .1, .1], nR: [0, -.6, .2], aR: 1, cR: .6, eR: [-.8, -.6, 0] }) : bk({ hR: o, dR: [.3, .1, 1], nR: [0, 1, 0], aR: 1, hL: [w[0] + .03, w[1], w[2]], dL: [-1, .1, .1], nL: [0, -.6, .2], aL: 1, cL: .6, eL: [.8, -.6, 0] }); };
  const kepala = (z: number) => bk({ hd: [26, 0, 0], ...both([.07, 1.70 + (z > .15 ? -.02 : 0), z], [-.3, .3, -1], [-.2, -1, -.1], [1, .2, 0], .3) }), kuping = bk({ hd: [16, 0, 0], ...both([.13, 1.55, .17], [-.2, 1, -.2], [-1, 0, 0], [1, -.4, 0], .45) });
  const kaki = (s: 'L' | 'R', u: number) => { const f: V3 = [s === 'L' ? .1 : -.1, .34, .4], h: V3 = [f[0], .44 + .05 * u, .36 + .1 * u]; const b: Partial<Pose> = { hip: [s === 'L' ? -.06 : .06, .86, -.12], hipR: [38, 0, 0], sp: 34, hd: [6, 0, 0], hL: [h[0] + .06, h[1], h[2]], hR: [h[0] - .06, h[1], h[2]], dL: [-.2, -.6, .7], dR: [.2, -.6, .7], nL: [-1, 0, 0], nR: [1, 0, 0], aL: 1, aR: 1, cL: .4, cR: .4, eL: [1, .1, 0], eR: [-1, .1, 0] }; return s === 'L' ? P({ ...b, fL: f, pL: [12, 0, 0], kL: [.5, .4, 1] }) : P({ ...b, fR: f, pR: [12, 0, 0], kR: [-.5, .4, 1] }); };
  const rub = (p: Pose, t: number) => { const k = S(t * 9) * .018; return { ...p, hL: [p.hL[0], p.hL[1] + k * .6, p.hL[2] + k] as V3, hR: [p.hR[0], p.hR[1] - k * .6, p.hR[2] - k] as V3 }; };
  add('Wudhu', seq([0, STAND], [1, cuci], [2.4, cuci], [.6, tadah], [.6, kumur], [1.1, kumur], [.6, tadah], [.6, muka], [1.8, muka], [.6, tadah], [.5, lengan('R', 0)], [.8, lengan('R', 1)], [.7, lengan('R', 0)], [.6, lengan('L', 0)], [.8, lengan('L', 1)], [.7, lengan('L', 0)], [.6, tadah], [.6, kepala(.13)], [.7, kepala(-.02)], [.7, kepala(.13)], [.4, kuping], [1, kuping], [.8, STAND], [.9, kaki('R', 0)], [1.3, kaki('R', 1)], [.9, STAND], [.9, kaki('L', 0)], [1.3, kaki('L', 1)], [1, STAND]), rub, 12);
  /* mandi */
  const sb = (o: Partial<Pose>) => P(o); const rambut = sb({ hd: [-8, 0, 0], ...both([.09, 1.76, .02], [-.4, .3, -.8], [-.3, -1, 0], [1, .3, .1], .5) }), dada = sb({ hd: [10, 0, 0], hL: [-.08, 1.32, .2], dL: [-1, .1, 0], nL: [0, 0, -1], aL: 1, hR: [.02, 1.12, .22], dR: [1, .1, 0], nR: [0, 0, -1], aR: 1, eL: [.8, -.6, 0], eR: [-.8, -.6, 0] }), bahu = sb({ hd: [6, 18, 0], hR: [.2, 1.36, .12], dR: [.9, .3, -.2], nR: [-.4, -.4, -1], aR: 1, eR: [-.5, -.8, .4] }), tengadah = sb({ hd: [-22, 0, 0], ...both([.07, 1.6, .2], [-.1, 1, -.2], [-.1, 0, -1], [.8, -.5, .1], .3) });
  add('Mandi', seq([0, STAND], [1, tengadah], [1.4, tengadah], [.7, rambut], [2.6, rambut], [.8, dada], [2, dada], [.8, bahu], [1.8, bahu], [.8, rambut], [1.6, rambut], [.8, tengadah], [1.2, tengadah], [1, STAND]), (p, t) => { const k = S(t * 10) * .022, r = S(t * 1.2) * 4; return { ...p, tw: p.tw + r, hL: [p.hL[0] + (p.hL[1] > 1 ? k : 0), p.hL[1], p.hL[2] + k * .3] as V3, hR: [p.hR[0] + (p.hR[1] > 1 ? k : 0), p.hR[1] + k * .3, p.hR[2]] as V3 }; });
  add('KeringRambut', seq([0, STAND], [.7, rambut], [2.2, rambut], [.6, dada], [1, dada], [.6, STAND]), (p, t) => { const k = S(t * 14) * .03; return { ...p, hL: [p.hL[0] + (p.hL[1] > 1 ? k : 0), p.hL[1], p.hL[2]] as V3, hR: [p.hR[0] + (p.hR[1] > 1 ? k : 0), p.hR[1], p.hR[2] + k * .4] as V3 }; });
  /* lemari & ganti baju */
  const buka = (u: number) => P({ hip: [0, .985, -.03 - .05 * u], ...both([.12 + .3 * u, 1.14, .42 - .12 * u], [-.1 + .4 * u, .1, 1], [-.9, 0, .1], [.7, -.7, -.3], .7) });
  add('BukaLemari', seq([0, STAND], [.7, buka(0)], [.3, buka(0)], [1.1, buka(1)], [.6, STAND]));
  add('TutupLemari', seq([0, STAND], [.6, buka(1)], [1, buka(0)], [.6, STAND]));
  add('PilihBaju', seq([0, STAND], [.7, P({ hR: [-.12, 1.42, .5], dR: [0, .1, 1], nR: [1, 0, 0], aR: 1, cR: .4, hd: [-4, -10, 0] })], [.8, P({ hR: [.1, 1.42, .5], dR: [0, .1, 1], nR: [1, 0, 0], aR: 1, cR: .5, hd: [-4, 12, 0] })], [.5, P({ hR: [.08, 1.42, .48], dR: [0, .1, 1], nR: [1, 0, 0], aR: 1, cR: .95, hd: [-2, 8, 0] })], [.9, P({ hR: [-.02, 1.25, .3], dR: [.1, .3, 1], nR: [1, 0, 0], aR: 1, cR: .95, hL: [.16, 1.1, .3], hd: [16, 0, 0] })], [.8, STAND]));
  add('PakaiBaju', seq([0, STAND], [.6, dada], [.5, P({ ...both([.13, 1.3, .22], [-.5, .7, .2], [-.6, 0, -.8], [.9, -.3, 0], .8), hd: [16, 0, 0] })], [.6, P({ ...both([.15, 1.48, .14], [-.4, .7, -.3], [-.5, 0, -.8], [1, 0, 0], .8), hd: [8, 0, 0] })], [.8, P({ ...both([.14, 1.02, .2], [-.3, -.9, .2], [-.6, 0, -.8], [.9, -.1, -.3], .8), hd: [18, 0, 0] })], [.7, STAND]));
  /* masak: tangan kiri memegang gagang wajan, kanan mengaduk */
  const msk = P({ hip: [0, .985, -.02], sp: 8, hd: [20, 6, 0], hL: [.24, 1.1, .42], dL: [-.2, -.1, 1], nL: [-.4, -.9, 0], aL: 1, cL: .95, hR: [-.06, 1.2, .38], dR: [.1, -.5, .8], nR: [.8, -.3, -.2], aR: 1, cR: .95, eR: [-.8, -.5, -.3], eL: [.8, -.5, -.3] });
  add('Masak', seq([0, STAND], [.9, msk], [6.2, msk], [.9, STAND]), (p, t) => { const k = Math.min(1, Math.max(0, t - .7)) * Math.min(1, Math.max(0, 7.4 - t)); return { ...p, hR: [p.hR[0] + S(t * 7) * .05 * k, p.hR[1] + Math.abs(S(t * 3.5)) * .012 * k, p.hR[2] + S(t * 7 + 1.5) * .035 * k] as V3, hL: [p.hL[0], p.hL[1] + Math.max(0, S(t * 2.3)) * .02 * k, p.hL[2]] as V3 }; });
  /* duduk makan / minum */
  const st = SIT(.455), mk = P({ hL: [.17, .8, .22], dL: [-.9, 0, .4], nL: [0, -1, 0], hR: [-.12, .84, .26], dR: [.2, -.35, .9], nR: [.7, -.5, 0], cR: .8, sp: 12, hd: [16, 0, 0] }, st), sp_ = P({ hR: [-.09, 1.04, .22], dR: [.7, .5, -.1], nR: [.1, .1, -1], cR: .8, sp: 14, hd: [8, 0, 0], eR: [-.9, -.4, -.1] }, mk);
  /* penumpang motor: kaki di pijakan, tangan di paha; sopir: tangan di setir. Akar karakter ada di titik kursi, 45 cm di bawah dudukan. */
  const bc = P({ hL: [.17, .7, .22], hR: [-.17, .7, .22], fL: [.2, .13, .16], fR: [-.2, .13, .16], kL: [.55, .5, 1], kR: [-.55, .5, 1], sp: 8 }, st), st2 = P({ hL: [.17, .82, .27], hR: [-.17, .82, .27], dL: [-.1, .1, 1], dR: [.1, .1, 1], nL: [-.3, -1, 0], nR: [.3, -1, 0], cL: .9, cR: .9, sp: 4, fL: [.13, .1, .5], fR: [-.13, .1, .5] }, st);
  /* air: berenang gaya dada (pinggul setinggi .35 di atas akar), mengapung tegak, dan meluncur bersandar */
  const kg = (z: number, x: number, y: number): Partial<Pose> => ({ fL: [x, y, z], fR: [-x, y, z], pL: [72, 0, 0], pR: [72, 0, 0], kL: [.35, -.8, .3], kR: [-.35, -.8, .3] }), rn = (o: Partial<Pose>) => P({ hip: [0, .35, -.25], hipR: [82, 0, 0], sp: -6, hd: [-48, 0, 0], ...o }), lj = rn({ ...both([.08, .33, .82], [0, 0, 1], [0, -1, 0], [.8, .2, 0], .15), ...kg(-1.12, .1, .33) }), sp1 = rn({ ...both([.52, .22, .5], [.5, -.3, .8], [0, -.3, -1], [.5, .6, -.3], .15), ...kg(-1.1, .1, .33), hd: [-56, 0, 0] }), tk = rn({ ...both([.13, .22, .36], [-.3, .1, 1], [0, -1, 0], [.8, -.2, -.6], .15), ...kg(-.78, .24, .28), hd: [-58, 0, 0] });
  add('Renang', seq([0, lj], [.35, lj], [.5, sp1], [.4, tk], [.55, lj]));
  const ap = P({ hip: [0, .98, 0], sp: 4, hd: [-4, 0, 0], ...both([.42, 1.17, .3], [.3, -.1, 1], [0, -1, 0], [.8, -.3, -.4], .15), fL: [.15, .24, -.06], fR: [-.15, .24, -.06], pL: [38, 0, 0], pR: [38, 0, 0], kL: [.25, 0, 1], kR: [-.25, 0, 1] });
  add('Ngapung', seq([0, ap], [4, ap]), (p, t) => { const a = S(t * W * .75), b = S(t * W * .5); return { ...p, hL: [p.hL[0] + a * .11, p.hL[1] + b * .02, p.hL[2] + a * .05] as V3, hR: [p.hR[0] - a * .11, p.hR[1] + b * .02, p.hR[2] + a * .05] as V3, fL: [p.fL[0], p.fL[1] + b * .05, p.fL[2] + b * .16] as V3, fR: [p.fR[0], p.fR[1] - b * .05, p.fR[2] - b * .16] as V3 }; });
  const lc = P({ hip: [0, .13, 0], hipR: [-34, 0, 0], sp: 4, hd: [26, 0, 0], ...both([.36, .3, .1], [.2, .2, 1], [0, -1, 0], [.9, 0, -.4], .3), fL: [.09, .13, .86], fR: [-.09, .13, .86], pL: [-42, 0, 0], pR: [-42, 0, 0], kL: [.05, 1, .2], kR: [-.05, 1, .2] }), lc2 = P({ ...both([.33, .82, .12], [.1, 1, .1], [0, 0, 1], [.8, .2, -.3], .2) }, lc);
  add('Luncur', seq([0, lc], [1.4, lc], [.6, lc2], [1.3, lc2], [.7, lc]), sway(.004)); add('Bonceng', seq([0, bc], [4, bc]), sway(.0012)); add('Nyetir', seq([0, st2], [4, st2]), sway(.001));
  add('Duduk', seq([0, st], [4, st]), sway(.001)); /* telapak kaki tetap menapak: akar karakter digeser SITZ selama klip oleh pemanggil (lihat sitOff / riseOff) */
  add('KeDuduk', seq([0, STAND], [.35, P({ hip: [0, .9, -.07], hipR: [20, 0, 0], sp: 12, hd: [12, 0, 0], hL: [.24, .84, .16], hR: [-.24, .84, .16] })], [.5, P({ hip: [0, .7, .06], hipR: [30, 0, 0], sp: 12, hd: [2, 0, 0], fL: [.127, .0974, .185], fR: [-.127, .0974, .185], hL: [.17, .74, .38], hR: [-.17, .74, .38] })], [.5, P({ sp: 13 }, st)], [.35, st]));
  add('DariDuduk', seq([0, st], [.4, P({ hip: [0, .56, .08], hipR: [34, 0, 0], sp: 14, hd: [-8, 0, 0], hL: [.15, .66, .34], hR: [-.15, .66, .34] }, st)], [.45, P({ hip: [0, .84, .12], hipR: [18, 0, 0], sp: 9, fL: [.127, .0974, .185], fR: [-.127, .0974, .185], hL: [.23, .84, .3], hR: [-.23, .84, .3] })], [.45, STAND], [.15, STAND]));
  add('Makan', seq([0, st], [.7, mk], ...[0, 1, 2, 3].flatMap(() => [[.6, mk], [.7, sp_], [.35, sp_], [.6, mk]] as [number, Pose][]), [.8, st]));
  const pg = P({ hR: [-.12, .9, .2], dR: [.5, .1, .85], nR: [.85, 0, -.5], cR: .62 }, st), mn = P({ hR: [-.07, 1.04, .2], dR: [.8, .35, .1], nR: [.3, .1, -.9], cR: .62, eR: [-.9, -.5, 0], hd: [-6, 0, 0] }, st);
  add('MinumDuduk', seq([0, pg], [2.4, pg], [.8, mn], [1, mn], [.8, pg], [1.4, pg]), sway(.001)); const pgb = P({ hR: [-.15, 1.16, .27], dR: [.5, .1, .85], nR: [.85, 0, -.5], aR: 1, cR: .62, eR: [-.6, -.8, -.2] }), mnb = P({ hR: [-.045, 1.47, .22], dR: [.8, .3, .3], nR: [.3, .1, -.9], aR: 1, cR: .62, eR: [-.9, -.5, 0], hd: [-6, 0, 0] });
  add('MinumBerdiri', seq([0, pgb], [2.6, pgb], [.8, mnb], [1, mnb], [.8, pgb], [1.2, pgb]), sway()); add('PegangGelas', seq([0, pgb], [3, pgb]), sway());
  /* tidur: duduk di tepi (muka -x lokal kasur) lalu berbaring. origin = tepi kasur */
  const tp = SIT(.36, -.12), miring = P({ hip: [0, .5, -.3], hipR: [-20, -60, 0], sp: 0, fL: [-.38, .40, -.25], fR: [-.42, .42, -.05], hL: [.3, .46, -.3], hR: [.2, .5, -.45], kL: [-.3, 1, .4], kR: [-.3, 1, .4] }), baring = P({ hip: [-.2, .5, -.62], hipR: [-88, -90, 0], sp: 0, hd: [8, 0, 0], fL: [-1.05, .46, -.53], fR: [-1.05, .46, -.71], pL: [-70, -90, 0], pR: [-70, -90, 0], kL: [0, 1, 0], kR: [0, 1, 0], hL: [.03, .64, -.56], hR: [.05, .65, -.68], dL: [-.2, 0, -1], dR: [-.2, 0, 1], nL: [0, -1, 0], nR: [0, -1, 0], aL: 1, aR: 1, eL: [0, .2, 1], eR: [0, .2, -1] });
  const napas = (p: Pose, t: number) => ({ ...p, sp: p.sp + S(t * 1.7) * 1.2 });
  add('KeTidur', seq([0, STAND], [.9, tp], [.6, tp], [1.1, miring], [1.1, baring], [.6, baring])); add('Tidur', seq([0, baring], [3.7, baring]), napas); add('BangunTidur', seq([0, baring], [.6, baring], [1.1, miring], [1, tp], [.4, tp], [.7, P({ ...both([.2, 1.0 + .25, .1], [.1, 1, 0], [0, 0, 1], [1, -.2, 0], .7), hd: [-16, 0, 0] }, tp)], [1, P({ ...both([.2, 1.32, .08], [.1, 1, 0], [0, 0, 1], [1, -.2, 0], .7), hd: [-18, 0, 0] }, tp)], [.8, tp], [1, STAND]));
  /* bisnis: meja setinggi 1.07 di depan */
  const mj = (o: Partial<Pose>) => P({ sp: 7, hd: [20, 0, 0], ...o }), kT: Partial<Pose> = { hL: [.09, 1.17, .4], dL: [-.55, 0, .85], nL: [-.8, 0, -.4], aL: 1, cL: .62, eL: [.8, -.6, -.2] };
  add('Ambil', seq([0, STAND], [.5, mj({ hR: [-.18, 1.22, .48], dR: [0, 0, 1], nR: [1, 0, 0], aR: 1, cR: .2 })], [.25, mj({ hR: [-.18, 1.2, .48], dR: [0, 0, 1], nR: [1, 0, 0], aR: 1, cR: .7 })], [.5, mj({ hR: [-.05, 1.2, .36], dR: [.4, 0, 1], nR: [1, 0, 0], aR: 1, cR: .7, ...kT })], [.35, STAND]));
  add('Tuang', seq([0, STAND], [.4, mj({ ...kT, hR: [-.12, 1.32, .4], dR: [.4, 0, .9], nR: [1, 0, 0], aR: 1, cR: .95, eR: [-1, .1, 0] })], [.3, mj({ ...kT, hR: [-.1, 1.4, .4], dR: [.5, -.6, .6], nR: [.8, .5, 0], aR: 1, cR: .95, eR: [-1, .5, 0] })], [1.1, mj({ ...kT, hR: [-.1, 1.42, .4], dR: [.5, -.7, .5], nR: [.8, .5, 0], aR: 1, cR: .95, eR: [-1, .5, 0] })], [.4, STAND]));
  add('Aduk', seq([0, STAND], [.4, mj({ ...kT, hR: [.02, 1.36, .4], dR: [.2, -.8, .3], nR: [.8, -.2, -.4], aR: 1, cR: .9, eR: [-1, .1, 0] })], [1.2, mj({ ...kT, hR: [.02, 1.36, .4], dR: [.2, -.8, .3], nR: [.8, -.2, -.4], aR: 1, cR: .9, eR: [-1, .1, 0] })], [.4, STAND]), (p, t) => t > .3 && t < 1.7 ? { ...p, hR: [p.hR[0] + S(t * 14) * .018, p.hR[1], p.hR[2] + Math.cos(t * 14) * .018] as V3 } : p);
  const beri = P({ sp: 10, hd: [2, 0, 0], hR: [-.06, 1.25, .56], dR: [.35, .05, 1], nR: [.9, .1, 0], aR: 1, cR: .62, eR: [-.5, -.9, -.1] });
  add('Serah', seq([0, STAND], [.55, beri], [.7, beri], [.6, STAND])); add('Terima', seq([0, STAND], [.5, P({ sp: 8, hR: [-.08, 1.2, .52], dR: [.1, .1, 1], nR: [0, 1, 0], aR: 1, cR: .3, eR: [-.5, -.9, -.1] })], [.5, P({ sp: 6, hR: [-.08, 1.18, .46], dR: [.1, .1, 1], nR: [.3, .9, 0], aR: 1, cR: .8, eR: [-.5, -.9, -.1] })], [.6, P({ hR: [-.21, .93, .1], dR: [.1, -1, 0], nR: [.8, 0, -.3], aR: 1, cR: .7, hd: [12, -10, 0] })], [.5, STAND]));
  const kt = P({ hd: [26, 0, 0], hL: [.06, 1.2, .3], dL: [-.5, .6, .5], nL: [-.2, .6, -.8], aL: 1, cL: .55, hR: [-.05, 1.2, .29], dR: [.6, .5, .4], nR: [.2, .5, -.8], aR: 1, cR: .6, eL: [.7, -.8, -.1], eR: [-.7, -.8, -.1] }); add('Ketik', seq([0, kt], [3.2, P({ hd: [26, 4, 0] }, kt)], [.6, P({ hd: [4, 14, 0] }, kt)], [1.2, P({ hd: [4, 10, 0] }, kt)], [.7, kt], [1.6, kt]), (p, t) => p.hd[0] > 18 ? { ...p, hR: [p.hR[0] + S(t * W) * .008, p.hR[1] + S(t * W * 2) * .008, p.hR[2]] as V3 } : p);
  /* angkat, bawa, taruh */
  const bw = P({ sp: -4, ...both([.205, 1.06, .33], [-.25, -.1, 1], [-1, .15, 0], [.8, -.5, -.5], .4) }), jk = P({ hip: [0, .6, -.16], hipR: [44, 0, 0], sp: 22, hd: [-14, 0, 0], ...both([.2, .2, .4], [-.2, -.3, 1], [-1, 0, 0], [.8, .2, -.4], .4), fL: [.15, .0974, .06], fR: [-.15, .0974, -.1], pR: [14, 0, 0], tR: -12 });
  add('Angkat', seq([0, STAND], [.6, jk], [.3, jk], [.8, bw])); add('Taruh', seq([0, bw], [.7, jk], [.3, jk], [.7, STAND])); add('Bawa', seq([0, bw], [3, bw]), sway(.002));
  add('Kerja', seq([0, P({ ...both([.12, 1.02, .42], [-.4, -.2, 1], [-.6, -.7, 0], [.8, -.4, -.3], .7), sp: 14, hd: [22, 0, 0] })], [.5, P({ ...both([.12, 1.02, .42], [-.4, -.2, 1], [-.6, -.7, 0], [.8, -.4, -.3], .7), hR: [-.16, 1.08, .36], sp: 14, hd: [22, 0, 0] })], [.5, P({ ...both([.12, 1.02, .42], [-.4, -.2, 1], [-.6, -.7, 0], [.8, -.4, -.3], .7), sp: 14, hd: [22, 0, 0] })]));
  add('Senang', seq([0, STAND], [.35, P({ hip: [0, .94, 0], hR: [-.24, 1.1, .2], cR: .95 })], [.3, P({ hip: [0, 1.0, 0], hR: [-.26, 1.62, .16], dR: [0, 1, .1], nR: [.6, 0, .6], aR: 1, cR: .98, eR: [-.8, -.4, .1], hd: [-8, 0, 0] })], [.25, P({ hR: [-.24, 1.45, .2], dR: [0, 1, .1], nR: [.6, 0, .6], aR: 1, cR: .98, eR: [-.8, -.6, .1], hd: [-4, 0, 0] })], [.6, P({ hR: [-.25, 1.56, .18], dR: [0, 1, .1], nR: [.6, 0, .6], aR: 1, cR: .98, eR: [-.8, -.6, .1], hd: [-6, 0, 0] })], [.7, STAND]));
  add('Kecewa', seq([0, STAND], [.6, P({ sp: 10, hd: [14, 12, 0], ...both([.3, 1.1, .2], [.5, .1, .8], [0, 1, 0], [.4, -1, -.1], .2) })], [.6, P({ sp: 12, hd: [18, -12, 0], ...both([.31, 1.08, .2], [.5, .1, .8], [0, 1, 0], [.4, -1, -.1], .2) })], [.7, STAND]));
  add('LambaiTinggi', seq([0, STAND], [.5, P({ hR: [-.3, 1.75, .12], dR: [-.2, 1, 0], nR: [0, 0, 1], aR: 1, eR: [-1, -.2, 0], cR: .15 })], [1.6, P({ hR: [-.3, 1.75, .12], dR: [-.2, 1, 0], nR: [0, 0, 1], aR: 1, eR: [-1, -.2, 0], cR: .15 })], [.6, STAND]), (p, t) => t > .4 && t < 2.1 ? { ...p, hR: [p.hR[0] + S(t * 11) * .07, p.hR[1], p.hR[2]] as V3 } : p);
  return C;
}
/** Gabungkan kaki dari klip jalan dengan tangan dari klip membawa. */
export function mergeArms(rig: Rig, legs: THREE.AnimationClip, arms: THREE.AnimationClip, name: string, side?: 'L' | 'R') {
  const isArm = (n: string) => /^(shoulder|upperarm|forearm|hand|index|middle|ring|pinky|thumb)/.test(n) && (!side || new RegExp(`_${side}\\.`).test(n));
  const a = arms.tracks.filter(t => isArm(t.name)).map(t => { const c = t.clone(); c.times = new Float32Array([0, legs.duration]) as any; const v = t.values.slice(0, 4); c.values = new Float32Array([...v, ...v]) as any; return c; });
  return new THREE.AnimationClip(name, legs.duration, [...legs.tracks.filter(t => !isArm(t.name)), ...a]);
}
/** Pose mengendarai: dihitung tiap frame supaya kaki mengikuti pedal dan tangan mengikuti setang. */
export interface RideSpec { seat: V3; hand: V3; bb?: V3; foot?: V3; pedal?: boolean; inside?: boolean; /** hand = pergelangan di belakang setang, telapak rata menggenggam */ grip?: V3; /* [tinggi poros, z poros, kemiringan] */ }
export function ridePose(r: RideSpec, crank: number, steer: number, lean: number): Pose {
  const [hx, hy, hz] = r.hand, s = steer * .5, off = r.inside ? r.seat[0] : 0; const hip: V3 = [r.seat[0], r.seat[1] + .075, r.seat[2] + .02];
  const p = P({ hip, hipR: [r.inside ? -8 : 10, 0, lean * 3], sp: r.inside ? 4 : 12, hd: [r.inside ? 0 : -10, steer * 25, 0], cL: .95, cR: .95, aL: 1, aR: 1 });
  p.hL = [off + hx * Math.cos(s) , hy + (r.inside ? S(s) * .05 : 0), hz - S(s) * hx * (r.inside ? 0 : 1)]; p.hR = [off - hx * Math.cos(s), hy - (r.inside ? S(s) * .05 : 0), hz + S(s) * hx * (r.inside ? 0 : 1)];
  const dy = r.grip ? -.12 : -.35; p.dL = [-.1, dy, 1]; p.dR = [.1, dy, 1]; p.nL = [-.25, -1, 0]; p.nR = [.25, -1, 0]; if (r.grip) { const [py, pz, rk] = r.grip, ax = new THREE.Vector3(0, Math.cos(rk), -S(rk)), tw = (v: V3, o = true): V3 => { const q = new THREE.Vector3(v[0], v[1] - (o ? py : 0), v[2] - (o ? pz : 0)).applyAxisAngle(ax, steer); return [q.x, q.y + (o ? py : 0), q.z + (o ? pz : 0)]; }; p.hL = tw([hx, hy, hz]); p.hR = tw([-hx, hy, hz]); p.dL = tw([-.1, dy, 1], false); p.dR = tw([.1, dy, 1], false); p.nL = tw(p.nL as V3, false); p.nR = tw(p.nR as V3, false); } p.eL = [.6, -.7, -.3]; p.eR = [-.6, -.7, -.3];
  if (r.pedal && r.bb) { const f = (sg: number): V3 => { const a = crank + (sg > 0 ? 0 : Math.PI); return [sg * .125, r.bb![1] + Math.cos(a) * .165 + .115, r.bb![2] + S(a) * .165 - .07]; }; p.fL = f(1); p.fR = f(-1); p.pL = [10 + 12 * S(crank), 0, 0]; p.pR = [10 - 12 * S(crank), 0, 0]; p.kL = [.18, .2, 1]; p.kR = [-.18, .2, 1]; }
  else if (r.foot) { p.fL = [off + r.foot[0], r.foot[1] + .07, r.foot[2]]; p.fR = [off - r.foot[0], r.foot[1] + .07, r.foot[2]]; p.kL = [.2, .5, 1]; p.kR = [-.2, .5, 1]; }
  return p;
}
