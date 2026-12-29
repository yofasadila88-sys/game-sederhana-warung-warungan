// Area horor: kampung angker di malam hari. Seram bergaya kartun, tanpa darah.
import * as THREE from 'three';
import { Builder } from './builder.js';
import { mulberry32 } from '../sim/spawner.js';
import { base, gate, roadSign, roof } from './village.js';
import { arm, car, make, motor, person } from './props.js';

const PI = Math.PI;
const FIRE = { glow: 5, shade: 0 };

// ---------- makhluk halus ----------
function pocong(b) {
  b.cyl(0.22, 0.15, 1.05, '#ece8dc', [0, 0.56, 0], [0, 0, 0], { seg: 14, shade: 0.3, glow: 1.5 }); b.ball(0.23, '#ece8dc', [0, 1.1, 0], [1, 0.75, 0.9], { glow: 1.5 });
  b.ball(0.2, '#f4f0e4', [0, 1.36, 0], [0.95, 1.1, 0.95], { seg: 14, glow: 1.5 }); b.ball(0.135, '#6d5a4c', [0, 1.36, 0.075], [0.95, 1.1, 0.95], { seg: 12 });
  for (const s of [-1, 1]) { b.ball(0.042, '#120c0a', [s * 0.05, 1.39, 0.185]); b.ball(0.016, '#ff4a2a', [s * 0.05, 1.39, 0.222], [1, 1, 1], FIRE); }
  b.ball(0.03, '#120c0a', [0, 1.3, 0.2], [1.3, 0.8, 0.5]);
  for (const [y, r] of [[0.14, 0.17], [0.62, 0.205], [1.17, 0.21]]) b.torus(r, 0.02, '#a89f88', [0, y, 0], [PI / 2, 0, 0], { seg: 14 });
  b.add(new THREE.ConeGeometry(0.11, 0.22, 8), '#ece8dc', [0, 1.65, 0], [PI, 0, 0], { glow: 1.5 }); b.torus(0.045, 0.02, '#a89f88', [0, 1.57, 0], [PI / 2, 0, 0], { seg: 8 });
}
function kunti(b, lengan = true) {
  b.cyl(0.13, 0.33, 1.05, '#e9ecf5', [0, 0.6, 0], [0, 0, 0], { seg: 16, sway: 0.06, shade: 0.35, glow: 1.6 }); b.ball(0.17, '#e9ecf5', [0, 1.14, 0], [1.15, 0.7, 0.8], { glow: 1.6 });
  b.ball(0.135, '#d5dcd6', [0, 1.4, 0], [0.92, 1.1, 0.98], { seg: 14, glow: 1.4 });
  for (const s of [-1, 1]) { b.ball(0.036, '#15100f', [s * 0.048, 1.41, 0.105]); b.ball(0.013, '#ff4a2a', [s * 0.048, 1.41, 0.142], [1, 1, 1], FIRE); }
  b.ball(0.03, '#5c1a1c', [0, 1.32, 0.115], [1.4, 0.5, 0.5]);
  b.ball(0.165, '#0f0d12', [0, 1.45, -0.04], [1, 1.02, 1], { seg: 14 }); // rambut panjang
  b.cyl(0.15, 0.2, 0.85, '#0f0d12', [0, 1.02, -0.11], [0, 0, 0], { seg: 12, scale: [1.05, 1, 0.55] }); for (const s of [-1, 1]) b.rod([s * 0.13, 1.45, 0.05], [s * 0.17, 0.95, 0.1], 0.045, '#0f0d12');
  if (lengan) for (const s of [-1, 1]) { b.rod([s * 0.18, 1.18, 0], [s * 0.17, 1.12, 0.36], 0.055, '#e9ecf5', { glow: 1.5 }); b.ball(0.045, '#d5dcd6', [s * 0.17, 1.11, 0.42]); }
}
export function tuyul(b, ramah = false) {
  for (const s of [-1, 1]) b.cyl(0.05, 0.045, 0.34, '#a9b89c', [s * 0.08, 0.2, 0]);
  b.ball(0.17, '#f2efe4', [0, 0.42, 0], [1, 0.75, 0.9]); b.ball(0.18, '#a9b89c', [0, 0.62, 0], [0.95, 1.15, 0.85], { glow: 1.3 });
  b.ball(0.24, '#b7c6a8', [0, 0.98, 0], [1, 0.98, 1], { seg: 16, glow: 1.4 });
  for (const s of [-1, 1]) { b.add(new THREE.ConeGeometry(0.06, 0.2, 6), '#a9b89c', [s * 0.27, 1.0, 0], [0, 0, -s * 1.2]); b.ball(0.06, '#fff6d0', [s * 0.09, 1.01, 0.2], [1, 1, 0.5], { glow: 2.5 }); b.ball(0.026, '#1a0f0a', [s * 0.09, 1.01, 0.235]); b.rod([s * 0.17, 0.7, 0], [s * 0.3, 0.52, 0.12], 0.04, '#a9b89c'); }
  if (!ramah) b.box(0.16, 0.03, 0.02, '#3a1a16', [0, 0.87, 0.225]);
}
/** Penghuni pinggir jalan; `arm` kosong berarti tanpa lengan bergerak. */
export function ghostParts() {
  const a = new Builder(); arm(a, '#e9ecf5', '#d5dcd6', 1, [0, 0, 0], 0.1);
  return [{ body: make(pocong) }, { body: make((b) => kunti(b, false)), arm: a.build() }, { body: make(tuyul) }, { body: make(pocong) }];
}

function tangan(b) { // tangan zombi mencuat dari aspal
  for (const [x, z, h, tilt] of [[-0.48, 0.05, 0.62, 0.18], [0.02, -0.1, 0.74, -0.08], [0.5, 0.08, 0.58, -0.24]]) {
    const c = '#8fae7c'; const X = x - Math.sin(tilt) * h; const o = { glow: 1.6, shade: 0.35 };
    b.rod([x, -0.25, z], [x - Math.sin(tilt) * h * 0.72, h * 0.72, z], 0.075, c, o); b.torus(0.085, 0.035, '#5a4a52', [x - Math.sin(tilt) * h * 0.2, h * 0.22, z], [PI / 2, 0, 0], { seg: 10 });
    b.ball(0.12, c, [X, h * 0.84, z], [1, 1, 0.55], o);
    for (let i = 0; i < 4; i++) { const a = (i - 1.5) * 0.32 - tilt; const p = [X + Math.sin(a) * 0.13, h * 0.86 + Math.cos(a) * 0.12, z]; const q = [p[0] + Math.sin(a) * 0.12, p[1] + 0.12, z + 0.05]; b.rod(p, q, 0.03, c, o); b.rod(q, [q[0] + Math.sin(a) * 0.03, q[1] + 0.03, z + 0.14], 0.025, c, o); b.ball(0.026, '#2c3328', [q[0] + Math.sin(a) * 0.03, q[1] + 0.03, z + 0.15]); }
    b.rod([X + 0.09, h * 0.78, z], [X + 0.21, h * 0.9, z + 0.05], 0.032, c, o);
  }
}
/** Kuntilanak yang mengejar pemain. */
export const chaserGeometry = () => make((b) => kunti(b));
/** Retakan aspal bercahaya: petunjuk bahwa sesuatu akan muncul di sini. */
export const crackGeometry = () => make((b) => {
  const disc = (r, y, c, o) => { const g = new THREE.CircleGeometry(r, 18).rotateX(-PI / 2); const p = g.attributes.position; for (let i = 1; i < p.count; i++) { const k = i % 2 ? 1 : 0.72; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k * 0.75); } b.add(g, c, [0, y, 0], [0, 0, 0], { shade: 0, ...o }); };
  disc(0.98, 0.014, '#7dff5a', { glow: 1.7 }); disc(0.82, 0.02, '#17120f');
  for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.3; b.box(0.06, 0.012, 0.6, '#7dff5a', [Math.cos(a) * 1.02, 0.012, Math.sin(a) * 0.8], [0, -a + PI / 2, 0], { glow: 1.7, shade: 0 }); }
  for (let i = 0; i < 11; i++) { const a = i * 0.57; b.add(new THREE.DodecahedronGeometry(0.07 + (i % 3) * 0.03), i % 2 ? '#6d6a72' : '#524f58', [Math.cos(a) * 0.88, 0.04, Math.sin(a) * 0.66], [i, i, 0]); }
});

// ---------- wujud rintangan per area (ukuran tabrakan mengikuti OBSTACLES) ----------
function headlights(b, x, y, z) { for (const s of x ? [-1, 1] : [0]) b.ball(0.13, '#fff0b8', [s * x, y, z], [1, 0.8, 0.5], FIRE); }
function nisan(b, x, z, h = 0.8, tilt = 0) { b.rbox(0.5, h, 0.14, 0.06, '#a5a8b2', [x, h / 2, z], [0, 0, tilt], { shade: 0.3 }); b.ball(0.25, '#a5a8b2', [x - Math.sin(tilt) * h * 0.9, h * 0.95, z], [1, 0.75, 0.28]); b.box(0.28, 0.035, 0.02, '#5d6069', [x, h * 0.68, z + 0.08], [0, 0, tilt]); b.box(0.2, 0.03, 0.02, '#5d6069', [x, h * 0.55, z + 0.08], [0, 0, tilt]); }
export function obstacleVariants() {
  return {
    bukit: {
      barang: [make((b) => { // batu longsor
        b.add(new THREE.DodecahedronGeometry(0.52), '#8d8678', [-0.3, 0.34, 0], [0.3, 0.6, 0], { shade: 0.4 }); b.add(new THREE.DodecahedronGeometry(0.42), '#a0988a', [0.42, 0.28, 0.05], [1, 0.2, 0], { shade: 0.4 });
        b.add(new THREE.DodecahedronGeometry(0.22), '#7a7468', [0.05, 0.16, 0.42], [0, 1, 0]); b.ball(0.2, '#5fa548', [-0.35, 0.77, 0], [1.4, 0.3, 1.1]);
      }), make((b) => { // keranjang teh
        for (const s of [-1, 1]) { b.cyl(0.4, 0.3, 0.55, '#c08d4e', [s * 0.4, 0.28, 0], [0, 0, 0], { seg: 14 }); b.torus(0.4, 0.035, '#8a5c2e', [s * 0.4, 0.55, 0], [PI / 2, 0, 0]); for (let i = 0; i < 7; i++) b.ball(0.15, ['#58a844', '#74c04f'][i % 2], [s * 0.4 + Math.cos(i * 0.9) * 0.2, 0.63, Math.sin(i * 0.9) * 0.2]); }
      })],
      npc: [0, 1, 2].map((i) => make((b) => { person(b, { shirt: ['#c85a8a', '#3f6fb0', '#e08a2c'][i], hat: 'caping', skirt: i !== 1, pants: '#4a3b50' }); b.ball(0.23, '#b98548', [0, 1.05, -0.26], [1, 1.2, 0.7]); })),
    },
    horor: {
      barang: [make((b) => { nisan(b, -0.45, 0, 0.8, 0.08); nisan(b, 0.35, 0.05, 0.72, -0.1); b.box(1.5, 0.1, 0.7, '#6e6558', [0, 0.05, 0.1]); b.ball(0.05, '#ffb347', [0, 0.32, 0.3], [1, 1.6, 1], FIRE); b.cyl(0.05, 0.05, 0.2, '#e8e0cc', [0, 0.18, 0.3]); }),
        make((b) => { // peti kayu tua
          b.rbox(1.55, 0.5, 0.75, 0.04, '#7a5236', [0, 0.27, 0]); b.rbox(1.62, 0.16, 0.82, 0.05, '#93663f', [0.05, 0.62, 0], [0.1, 0.08, 0]); for (const s of [-1, 1]) b.box(0.08, 0.52, 0.79, '#c9a34a', [s * 0.5, 0.28, 0]); b.ball(0.09, '#c6ff9a', [0.2, 0.52, 0.38], [2, 0.5, 0.6], { glow: 3 });
        })],
      pagar: [make((b) => { // pagar besi makam
        for (let i = 0; i < 9; i++) { const x = -0.92 + i * 0.23; b.cyl(0.028, 0.028, 0.72, '#6f7488', [x, 0.36, 0], [0, 0, 0], { seg: 6 }); b.add(new THREE.ConeGeometry(0.05, 0.13, 5), '#c9a34a', [x, 0.78, 0]); }
        for (const y of [0.18, 0.6]) b.box(1.95, 0.05, 0.05, '#8d93ab', [0, y, 0]);
      })],
      portal: [make((b) => { // dahan mati melintang dengan kain
        for (const s of [-1, 1]) b.tube([[s * 1.02, 0, 0], [s * 1.08, 1.2, 0], [s * 0.98, 2.6, 0]], 0.1, '#6b5a4e', { seg: 6 });
        b.tube([[-1.15, 2.5, 0], [0, 2.72, 0], [1.15, 2.45, 0]], 0.1, '#6b5a4e', { seg: 6 }); b.tube([[-1.05, 1.15, 0], [0, 1.03, 0], [1.05, 1.15, 0]], 0.055, '#7d6a5b', { seg: 6 });
        b.box(2, 0.75, 0.04, '#ffffff', [0, 1.98, 0], [0, 0, 0], { cell: 'balik', shade: 0, glow: 1.5 }); b.box(1.9, 0.34, 0.05, '#e9e4d2', [0, 1.33, 0], [0, 0, 0], { sway: 0.08, glow: 1.4 });
      })],
      ayam: [make((b) => { // kucing hitam
        b.ball(0.15, '#24222c', [0, 0.26, -0.04], [0.8, 0.85, 1.4]); b.ball(0.11, '#24222c', [0, 0.41, 0.18]); for (const s of [-1, 1]) { b.add(new THREE.ConeGeometry(0.04, 0.1, 4), '#24222c', [s * 0.06, 0.52, 0.17]); b.ball(0.026, '#d8ff5a', [s * 0.045, 0.42, 0.275], [1, 1, 0.6], FIRE); for (const z of [-0.18, 0.1]) b.cyl(0.03, 0.03, 0.2, '#24222c', [s * 0.08, 0.1, z]); }
        b.tube([[0, 0.3, -0.24], [0.04, 0.5, -0.32], [0, 0.68, -0.26]], 0.025, '#24222c');
      })],
      gerobak: [make((b) => { // gerobak kosong berlampu minyak
        b.rbox(1.15, 0.5, 1.3, 0.03, '#7a5a44', [0, 0.72, 0]); b.box(1.2, 0.06, 1.4, '#94765c', [0, 1, 0]); for (const x of [-0.52, 0.52]) for (const z of [-0.6, 0.6]) b.rod([x, 1, z], [x, 1.8, z], 0.03, '#7d6a5b');
        b.box(1.45, 0.08, 1.7, '#8d4a42', [0, 1.88, 0], [0.04, 0, 0.05]); for (const s of [-1, 1]) { b.torus(0.3, 0.04, '#55505c', [s * 0.62, 0.34, 0.1], [0, PI / 2, 0]); for (let i = 0; i < 4; i++) b.box(0.02, 0.58, 0.03, '#94765c', [s * 0.62, 0.34, 0.1], [i * PI / 4, 0, 0]); }
        b.ball(0.12, '#ffae45', [0, 1.45, 0.45], [1, 1.3, 1], FIRE);
      })],
      npc: [pocong, kunti, tuyul].map((f) => make((b) => f(b))),
      tangan: [make(tangan)],
      bangkit: [pocong, kunti].map((f) => make((b) => f(b))),
      npcJalan: [kunti, pocong].map((f) => make((b) => f(b))),
      motor: ['#8a2f2f', '#4d5a86'].map((c) => make((b) => motor(b, c))),
      mobil: ['#7d8296', '#8a4a44'].map((c) => make((b) => car(b, c))),
      motorJalan: [make((b) => { motor(b, '#c23b3b'); person(b, { ride: true, shirt: '#d8c24a', helmet: '#f4f4f2', pants: '#4a5478' }); headlights(b, 0, 0.98, 0.52); })],
      mobilJalan: ['#c9ccd8', '#b8902f'].map((c) => make((b) => { car(b, c); headlights(b, 0.6, 0.72, 1.97); })),
    },
  };
}

// ---------- ruas jalan ----------
function dead(b, rng, x, z, s = 1) { // pohon mati
  b.at(x, 0, z, rng() * 6, s); const c = '#5c5058';
  b.tube([[0, 0, 0], [0.2, 1.6, 0.1], [-0.1, 3.2, 0], [0.3, 5, 0.2]], 0.17, c, { seg: 6, n: 7 }); b.cyl(0.2, 0.38, 0.5, c, [0, 0.22, 0], [0, 0, 0], { seg: 7 });
  for (let i = 0; i < 7; i++) { const a = i * 2.4; const y = 2 + i * 0.42; const l = 1.7 - i * 0.13; const e = [Math.cos(a) * l, y + 0.9, Math.sin(a) * l]; b.rod([0, y, 0], e, 0.06, c, { seg: 5 }); for (const k of [-0.5, 0.5]) b.rod(e, [e[0] + Math.cos(a + k) * 0.8, e[1] + 0.55, e[2] + Math.sin(a + k) * 0.8], 0.028, c, { seg: 4 }); }
  b.at();
}
function kamboja(b, rng, x, z) {
  b.at(x, 0, z, rng() * 6); b.cyl(0.13, 0.22, 1.5, '#8d8490', [0, 0.75, 0], [0, 0, 0.08]);
  for (let i = 0; i < 6; i++) { const a = i * 1.05; const e = [Math.cos(a) * 1.2, 2.4 + (i % 2) * 0.5, Math.sin(a) * 1.2]; b.rod([0, 1.4, 0], e, 0.07, '#8d8490', { seg: 6 }); b.ball(0.5, i % 2 ? '#4f7a55' : '#416b4a', e, [1.1, 0.5, 1.1], { seg: 7, seg2: 5, sway: 0.2 }); for (let k = 0; k < 3; k++) b.ball(0.08, '#fff6e6', [e[0] + Math.cos(k * 2) * 0.35, e[1] + 0.25, e[2] + Math.sin(k * 2) * 0.35], [1, 0.6, 1], { sway: 0.2, glow: 1.8, seg: 5, seg2: 4 }); }
  b.at();
}
function kuburan(b, rng, s) {
  for (let i = 0; i < 4; i++) for (let k = 0; k < 9; k++) {
    if (rng() < 0.16) continue; const x = s * (7.4 + i * 2.9 + rng() * 0.5); const z = -17.5 + k * 4.2 + rng() * 0.6;
    b.at(x, 0, z, -s * PI / 2 + (rng() - 0.5) * 0.4); b.box(0.8, 0.22, 1.7, rng() < 0.5 ? '#7d7f8a' : '#75685a', [0, 0.08, 0.8]); nisan(b, 0, 0, 0.8 + rng() * 0.35, (rng() - 0.5) * 0.3);
    if (rng() < 0.22) { b.cyl(0.04, 0.04, 0.16, '#e8e0cc', [0.3, 0.08, 0.3]); b.ball(0.05, '#ffb347', [0.3, 0.22, 0.3], [1, 1.7, 1], FIRE); }
  }
  b.at(); kamboja(b, rng, s * 9, -6); kamboja(b, rng, s * 12, 11); dead(b, rng, s * 20, 0, 1.3); dead(b, rng, s * 22, -13, 1.2);
  for (let i = 0; i < 38; i++) { const z = -19.5 + i * 1.03; b.cyl(0.03, 0.03, 0.95, '#5f6478', [s * 6.2, 0.47, z], [0, 0, 0], { seg: 5 }); b.add(new THREE.ConeGeometry(0.05, 0.14, 4), '#8d93ab', [s * 6.2, 1, z]); }
  for (const y of [0.25, 0.8]) b.add(new THREE.BoxGeometry(0.05, 0.05, 40, 1, 1, 14), '#5f6478', [s * 6.2, y, 0]);
  b.at(s * 10.4, 0, 3, -s * PI / 2); pocong(b); b.at();
}
function rumahAngker(b, rng, s, z) {
  const x = s * 12; const w = 7; const d = 6; b.at(x, 0, z, -s * PI / 2);
  b.box(w + 0.6, 0.3, d + 2.6, '#6f6a72', [0, 0.15, 0.9]); b.box(w, 3.1, d, '#8d8794', [0, 1.8, 0], [0, 0, 0], { shade: 0.45 }); roof(b, w, d, 2.3, 3.3, '#5e4650', 0.6);
  for (let i = 0; i < 9; i++) b.box(0.5 + rng(), 0.35, 0.05, ['#756f7c', '#a49dab'][i % 2], [-3 + rng() * 6, 0.7 + rng() * 2.4, d / 2 + 0.01]);
  for (const k of [-1, 1]) b.cyl(0.09, 0.1, 2.5, '#a49dab', [k * 3.2, 1.5, d / 2 + 1.9], [0, 0, k * 0.03]); b.box(w + 0.4, 0.1, 2.2, '#5e4650', [0, 2.8, d / 2 + 1], [0.2, 0, 0.04]);
  b.box(1.2, 2.2, 0.08, '#17121a', [0, 1.4, d / 2 + 0.03]); b.box(0.6, 2.1, 0.06, '#6d4c3a', [-0.75, 1.35, d / 2 + 0.3], [0, 0.9, 0]);
  for (const k of [-1, 1]) { b.box(1.3, 1.2, 0.05, '#ff9a3c', [k * 2.2, 1.9, d / 2 + 0.02], [0, 0, 0], { glow: k > 0 ? 2.4 : 0.25, shade: 0 }); for (const y of [-0.3, 0.25]) b.box(1.6, 0.2, 0.06, '#6d4c3a', [k * 2.2, 1.9 + y, d / 2 + 0.07], [0, 0, k * 0.16 + y * 0.3]); b.box(0.06, 1.2, 0.06, '#4a3a34', [k * 2.2, 1.9, d / 2 + 0.05]); }
  b.at(x - s * 5.2, 0.3, z + 1.6, -s * PI / 2 + 0.3); kunti(b); b.at();
}
function beringin(b, rng, x, z) {
  b.at(x, 0, z, 0); const c = '#5d5248';
  for (let i = 0; i < 9; i++) { const a = i * 0.7; b.tube([[Math.cos(a) * 1.5, 0, Math.sin(a) * 1.5], [Math.cos(a) * 0.7, 1.4, Math.sin(a) * 0.7], [Math.cos(a) * 0.55, 3.4, Math.sin(a) * 0.55], [Math.cos(a) * 1.6, 5.4, Math.sin(a) * 1.6]], 0.3, c, { seg: 6, n: 6 }); }
  for (let i = 0; i < 16; i++) { const a = i * 2.4; const r = 1 + (i % 4) * 0.9; b.add(new THREE.IcosahedronGeometry(1.5 + rng() * 0.7, 1), ['#2f4f3f', '#3a5c46', '#294636'][i % 3], [Math.cos(a) * r, 6 + (i % 3) * 0.9, Math.sin(a) * r], [i, i, 0], { sway: 0.2, shade: 0.5 }); }
  for (let i = 0; i < 26; i++) { const a = i * 2.4; const r = 1.6 + (i % 5) * 0.5; const l = 2 + rng() * 2.6; b.rod([Math.cos(a) * r, 5.8, Math.sin(a) * r], [Math.cos(a) * r, 5.8 - l, Math.sin(a) * r], 0.03, '#7d6f5e', { seg: 4, sway: 0.12 }); } // akar gantung
  b.at(); b.torus(1.25, 0.16, '#e9e4d2', [x, 1.1, z], [PI / 2, 0, 0], { seg: 18, glow: 1.3 });
}
function bambu(b, rng, x, z) {
  for (let i = 0; i < 15; i++) {
    const h = 6 + rng() * 3; const a = rng() * 6.3; const X = x + Math.cos(a) * rng() * 1.2; const Z = z + Math.sin(a) * rng() * 1.2; const lx = Math.cos(a) * 2; const lz = Math.sin(a) * 2;
    b.tube([[X, 0, Z], [X + lx * 0.12, h * 0.4, Z + lz * 0.12], [X + lx * 0.45, h * 0.75, Z + lz * 0.45], [X + lx, h, Z + lz]], 0.06, i % 2 ? '#6d8a55' : '#5b7a4c', { seg: 5, n: 6 });
    for (let k = 0; k < 7; k++) { const t = 0.5 + k * 0.08; b.add(new THREE.ConeGeometry(0.16, 1.1, 3), '#4c7048', [X + lx * t * t, h * t, Z + lz * t * t], [k * 1.3, k, 1.9], { sway: 0.4 }); }
  }
}
const PLANS = [['makam', 'rumah'], ['rumah', 'hutan'], ['beringin', 'makam'], ['bambu', 'bambu'], ['hutan', 'beringin'], ['hutan', 'makam'], ['bambu', 'rumah']];
export function buildHaunted() {
  return PLANS.map((plan, i) => {
    const rng = mulberry32(700 + i * 31); const b = new Builder();
    base(b, { kerb: '#a5a3ae', lamp: '#ffc46a', glow: 5 });
    plan.forEach((kind, k) => {
      const s = k ? 1 : -1;
      if (kind === 'makam') kuburan(b, rng, s);
      else if (kind === 'rumah') { rumahAngker(b, rng, s, -7); dead(b, rng, s * 8.2, 6); bambu(b, rng, s * 11, 13); dead(b, rng, s * 7.6, -18, 0.8); nisan(b, s * 7, 2, 0.9, 0.2); } else if (kind === 'beringin') { beringin(b, rng, s * 11.5, 0); dead(b, rng, s * 8, 14); dead(b, rng, s * 9, -14); b.at(s * 7.6, 0, 5, -s * PI / 2); tuyul(b); b.at(); } else if (kind === 'bambu') { for (let j = 0; j < 5; j++) bambu(b, rng, s * (8 + (j % 2) * 3.5), -16 + j * 8); } else for (let j = 0; j < 11; j++) dead(b, rng, s * (7 + rng() * 14), -18 + j * 3.6, 0.8 + rng() * 0.6);
      for (let j = 0; j < 9; j++) { const g = s * (5.5 + rng() * 1.2); const z = -18 + j * 4.3; for (let q = 0; q < 5; q++) b.add(new THREE.ConeGeometry(0.05, 0.6 + rng() * 0.4, 3), '#6f7d62', [g + (rng() - 0.5) * 0.5, 0.3, z + (rng() - 0.5) * 0.5], [(rng() - 0.5) * 0.6, 0, (rng() - 0.5) * 0.6], { sway: 0.15 }); }
    });
    if (i === 5) gate(b, 'angker', '#77727e', '#5a3a3a');
    roadSign(b, ['makam', 'balik', 'hati'][i % 3], i % 2 ? 5.4 : -5.3, i % 2 ? 13 : 8);
    return b.build();
  });
}
