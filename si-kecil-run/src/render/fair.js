// Area pasar malam: tenda warna-warni, lampu hias, komidi putar, dan bianglala.
import * as THREE from 'three';
import { Builder } from './builder.js';
import { mulberry32 } from '../sim/spawner.js';
import { base, CHUNK, gate, roadSign, tree } from './village.js';
import { car, make, motor, person } from './props.js';
import { melintang } from './coast.js';

const PI = Math.PI;
const ON = { glow: 3.2, shade: 0 };
const LAMPU = ['#ff4a5a', '#ffd23c', '#49e06b', '#3ab6ff', '#ff7ad0'];
const BOHLAM = new THREE.IcosahedronGeometry(1, 0);
const bulb = (b, p, i, r = 0.09) => b.add(BOHLAM, LAMPU[i % 5], p, [0, 0, 0], { ...ON, scale: [r, r, r] });
function untai(b, from, to, n, turun = 0.7) { // untaian lampu yang menjuntai
  const P = (t) => [0, 1, 2].map((k) => from[k] + (to[k] - from[k]) * t - (k === 1 ? Math.sin(t * PI) * turun : 0));
  b.tube([P(0), P(0.25), P(0.5), P(0.75), P(1)], 0.014, '#2b2b2e', { seg: 3, n: 8 }); for (let i = 1; i < n; i++) { const q = P(i / n); bulb(b, [q[0], q[1] - 0.09, q[2]], i); }
}
function tenda(b, rng, x, z, ry, cell, c) {
  b.at(x, 0, z, ry); b.box(4.6, 0.95, 0.8, c, [0, 0.5, 1.5]); b.box(4.8, 0.09, 1, '#ffe9b8', [0, 1.02, 1.5]); b.box(4.6, 2.9, 0.1, '#7a3f8a', [0, 1.45, -1.6], [0, 0, 0], { glow: 1.3 });
  for (const s of [-1, 1]) for (const k of [-1.6, 1.9]) b.cyl(0.06, 0.06, 3, '#e8e4da', [s * 2.35, 1.5, k]);
  for (let i = 0; i < 8; i++) { const col = i % 2 ? '#fff6e0' : c; b.box(0.61, 0.06, 4.2, col, [-2.13 + i * 0.61, 3.2, 0.15], [0.12, 0, 0], { glow: 1.3 }); b.add(new THREE.CircleGeometry(0.3, 8, PI, PI), col, [-2.13 + i * 0.61, 2.95, 2.24], [0, 0, 0], { glow: 1.3 }); }
  b.box(3.6, 0.85, 0.1, '#ffffff', [0, 3.9, 1.6], [0, 0, 0], { cell, shade: 0, glow: 1.5 }); for (let i = 0; i < 9; i++) bulb(b, [-2.2 + i * 0.55, 2.62, 2.2], i);
  for (let i = 0; i < 12; i++) b.ball(0.2, LAMPU[(i * 3) % 5], [-2 + (i % 6) * 0.8, i > 5 ? 2.2 : 1.6, -1.4], [1, 1.1, 0.8], { glow: 1.4, seg: 7, seg2: 5 }); b.ball(0.12, '#ffe9a0', [0, 2.7, 0], [1, 1, 1], { ...ON });
  if (rng() < 0.5) { b.at(x + Math.sin(ry) * 0.2, 0, z + Math.cos(ry) * 0.2, ry); person(b, { shirt: LAMPU[Math.floor(rng() * 5)], hijab: rng() < 0.5 ? '#f0d9a0' : undefined }); } b.at();
}
function komidi(b, x, z) { // komidi putar
  b.at(x, 0, z); b.cyl(3.7, 3.9, 0.45, '#b8324a', [0, 0.22, 0], [0, 0, 0], { seg: 24, glow: 1.3 }); b.cyl(0.6, 0.6, 3.6, '#ffe14d', [0, 2.1, 0], [0, 0, 0], { seg: 14, glow: 1.4 });
  for (let i = 0; i < 12; i++) { const a = i * PI / 6; b.add(new THREE.ConeGeometry(4.2, 1.7, 2, 1, true, a, PI / 6), i % 2 ? '#fff6e0' : '#d8325a', [0, 4.7, 0], [0, 0, 0], { glow: 1.4 }); bulb(b, [Math.sin(a) * 4.1, 3.85, Math.cos(a) * 4.1], i, 0.12); }
  for (let i = 0; i < 6; i++) { const a = i * PI / 3; const X = Math.cos(a) * 2.6; const Z = Math.sin(a) * 2.6; const y = 1.25 + (i % 2) * 0.35; const c = ['#ffffff', '#ffb8d0', '#a8d8ff'][i % 3]; b.rod([X, 0.4, Z], [X, 3.9, Z], 0.035, '#ffd23c'); b.at(x + X, y, z + Z, -a); b.ball(0.3, c, [0, 0, 0], [0.75, 0.8, 1.6], { glow: 1.3 }); b.rod([0, 0.1, 0.35], [0, 0.55, 0.62], 0.12, c, { glow: 1.3 }); b.ball(0.14, c, [0, 0.62, 0.75], [0.8, 0.8, 1.5], { glow: 1.3 }); b.box(0.42, 0.1, 0.36, '#d8325a', [0, 0.24, 0]); for (const s of [-1, 1]) for (const q of [-0.32, 0.32]) b.rod([s * 0.13, -0.1, q], [s * 0.13, -0.6, q + 0.12], 0.05, c); b.at(x, 0, z); }
  b.ball(0.22, '#ffe14d', [0, 5.7, 0], [1, 1, 1], ON); b.at();
}
function ombakBanyu(b, x, z) { b.at(x, 0, z); b.cyl(0.18, 0.25, 5, '#8a8f98', [0, 2.5, 0]); b.torus(3, 0.3, '#ffcf24', [0, 1.5, 0], [PI / 2 + 0.14, 0, 0], { seg: 24, glow: 1.4 }); b.torus(3, 0.09, '#d8325a', [0, 1.9, 0], [PI / 2 + 0.14, 0, 0], { seg: 24 }); for (let i = 0; i < 12; i++) { const a = i * PI / 6; b.rod([0, 4.8, 0], [Math.cos(a) * 3, 1.55 - Math.sin(a) * 0.42, Math.sin(a) * 3], 0.03, '#c9ced3'); bulb(b, [Math.cos(a) * 1.5, 3.2 - Math.sin(a) * 0.2, Math.sin(a) * 1.5], i); } b.at(); }
const TENDA = [['gulali', '#ff5a9a'], ['gelang', '#2f8fd8'], ['bakso', '#e8503c'], ['tiket', '#8a4ad0'], ['jagung', '#35a86a']];
const PLANS = [['tenda', 'komidi'], ['tenda', 'tenda'], ['ombak', 'tenda'], ['tenda', 'komidi'], ['parkir', 'tenda'], ['tenda', 'tenda'], ['tenda', 'ombak']];
export function buildFair() {
  return PLANS.map((plan, i) => {
    const rng = mulberry32(1700 + i * 41); const b = new Builder();
    base(b, { glow: 5, lamp: '#ffd98a', kerb: '#b8a8b0' });
    plan.forEach((kind, k) => {
      const s = k ? 1 : -1; const ry = -s * PI / 2; const T = (j, z) => { const [cell, c] = TENDA[(i * 2 + k + j) % 5]; tenda(b, rng, s * 8.8, z, ry, cell, c); };
      b.add(new THREE.PlaneGeometry(26, CHUNK, 1, 14).rotateX(-PI / 2), '#8a6a55', [s * 18, -0.02, 0], [0, 0, 0], { shade: 0 });
      if (kind === 'tenda') { for (let j = 0; j < 6; j++) T(j, -16.4 + j * 6.4); for (let j = 0; j < 4; j++) { const z = -14 + j * 9; b.add(new THREE.ConeGeometry(3.4, 2.4, 8), LAMPU[(j + i) % 5], [s * 18, 4.6, z], [0, 0, 0], { glow: 1.2 }); b.cyl(3, 3, 3.4, '#e8d8c8', [s * 18, 1.7, z], [0, 0, 0], { seg: 8, glow: 1.2 }); } } else { T(0, -15.5); T(1, 15.5); if (kind === 'komidi') komidi(b, s * 11.5, 0); else if (kind === 'ombak') ombakBanyu(b, s * 11, 0); else for (let j = 0; j < 3; j++) { b.at(s * 8, 0, -7 + j * 6.4, 0); (j === 1 ? car : motor)(b, LAMPU[j]); b.at(); } tree(b, rng, s * 20, -8); tree(b, rng, s * 21, 9); }
      b.rod([s * 5.6, 0, -10], [s * 5.6, 5.4, -10], 0.06, '#e8e4da'); b.rod([s * 5.6, 0, 10], [s * 5.6, 5.4, 10], 0.06, '#e8e4da'); untai(b, [s * 5.6, 5.3, -10], [s * 5.6, 5.3, 10], 18, 0.8);
      for (let j = 0; j < 2; j++) { b.at(s * (6.4 + rng() * 0.5), 0, -11 + j * 18, rng() * 6); person(b, { shirt: LAMPU[(i + j) % 5], hijab: j % 2 ? '#e8d0f0' : undefined, skirt: j % 2 === 1 }); b.rod([0.25, 1, 0.1], [0.35, 2.2, 0.1], 0.008, '#ffffff'); b.ball(0.24, LAMPU[(j * 2 + i) % 5], [0.35, 2.4, 0.1], [1, 1.15, 1], { glow: 1.8, sway: 0.4, seg: 8, seg2: 6 }); b.at(); }
    });
    for (const z of [-10, 10]) untai(b, [-5.6, 5.4, z], [5.6, 5.4, z], 14, 0.9); // melintang di atas jalan
    if (i === 5) { gate(b, 'pasar', '#7a3f8a', '#ffcf24'); for (let j = 0; j < 14; j++) bulb(b, [-3.25 + j * 0.5, 6.1, 0], j, 0.12); }
    roadSign(b, ['loket', 'arah2', 'hati'][i % 3], i % 2 ? 5.4 : -5.3, i % 2 ? 13 : 5);
    return b.build();
  });
}
/** Bianglala: roda (berputar), rangka diam, dan satu kabin. */
export const ferrisParts = () => ({
  roda: make((b) => { for (const z of [-0.8, 0.8]) { b.torus(8.6, 0.13, '#ff5a9a', [0, 0, z], [0, 0, 0], { seg: 40, glow: 1.6 }); b.torus(5.4, 0.08, '#ffe14d', [0, 0, z], [0, 0, 0], { seg: 32, glow: 1.6 }); } for (let i = 0; i < 12; i++) { const a = i * PI / 6; const X = Math.cos(a) * 8.6; const Y = Math.sin(a) * 8.6; for (const z of [-0.8, 0.8]) b.rod([0, 0, z], [X, Y, z], 0.07, '#e8e4ff', { glow: 1.5 }); b.rod([X, Y, -0.8], [X, Y, 0.8], 0.06, '#ffffff'); for (let k = 2; k < 9; k++) bulb(b, [Math.cos(a) * k, Math.sin(a) * k, 0.95], i + k, 0.14); for (let k = 0; k < 4; k++) { const q = a + k * PI / 24; bulb(b, [Math.cos(q) * 8.7, Math.sin(q) * 8.7, 0.95], k + i, 0.16); } } }),
  rangka: make((b) => { for (const z of [-1.5, 1.5]) for (const s of [-1, 1]) b.rod([s * 4.6, -10.4, z], [0, 0, z], 0.22, '#5a6ad0', { glow: 1.4 }); b.rod([0, 0, -1.6], [0, 0, 1.6], 0.4, '#ffe14d', { glow: 1.5 }); b.box(11, 0.6, 4.4, '#7a3f8a', [0, -10.3, 0]); }),
  kabin: make((b) => { b.rbox(1.5, 0.8, 1.1, 0.12, '#ffffff', [0, -1.3, 0], [0, 0, 0], { glow: 1.5 }); b.box(1.54, 0.14, 1.14, '#ff5a9a', [0, -0.95, 0], [0, 0, 0], { glow: 1.6 }); b.add(new THREE.ConeGeometry(1.05, 0.5, 4), '#ffcf24', [0, 0.05, 0], [0, PI / 4, 0], { glow: 1.6 }); for (const s of [-1, 1]) b.rod([s * 0.7, -0.9, 0], [s * 0.7, -0.1, 0], 0.04, '#ffffff'); }),
});
const head = (b, x, y, z) => { for (const s of x ? [-1, 1] : [0]) b.ball(0.13, '#fff0b8', [s * x, y, z], [1, 0.8, 0.5], { glow: 5, shade: 0 }); };
export const fairObstacles = () => ({
  barang: [make((b) => { for (const [x, y, s, c, d] of [[-0.42, 0.26, 0.52, '#d8325a', '#ffe14d'], [0.4, 0.29, 0.58, '#2f8fd8', '#ffffff'], [-0.02, 0.66, 0.36, '#8a4ad0', '#ffd23c']]) { b.box(s, s, s, c, [x, y, 0], [0, x, 0], { glow: 1.3 }); b.box(s * 0.2, s + 0.01, s + 0.02, d, [x, y, 0], [0, x, 0], { glow: 1.4 }); b.box(s + 0.02, s + 0.01, s * 0.2, d, [x, y, 0], [0, x, 0], { glow: 1.4 }); } }),
    make((b) => { for (let i = 0; i < 9; i++) b.ball(0.24, LAMPU[i % 5], [-0.6 + (i % 5) * 0.3, i > 4 ? 0.62 : 0.24, (i % 2) * 0.24 - 0.12], [1, 1, 1], { glow: 1.6 }); })],
  pagar: [make((b) => { for (let i = 0; i < 5; i++) { b.cyl(0.045, 0.045, 0.78, i % 2 ? '#ffffff' : '#d8325a', [-0.92 + i * 0.46, 0.39, 0], [0, 0, 0], { glow: 1.4 }); bulb(b, [-0.92 + i * 0.46, 0.84, 0], i, 0.075); } for (const y of [0.28, 0.62]) b.box(1.95, 0.08, 0.05, '#ffe14d', [0, y, 0], [0, 0, 0], { glow: 1.4 }); })],
  portal: [make((b) => { melintang(b, 'gelang', '#8a4ad0', '#ffcf24'); for (let i = 0; i < 9; i++) { bulb(b, [-1 + i * 0.25, 2.68, 0], i, 0.08); bulb(b, [-1 + i * 0.25, 1.2, 0.07], i + 2, 0.06); } })],
  gerobak: [make((b) => { // gerobak gulali
    b.rbox(1.2, 0.8, 1.4, 0.06, '#ff5a9a', [0, 0.74, 0], [0, 0, 0], { glow: 1.3 }); b.box(1.28, 0.08, 1.5, '#fff6e0', [0, 1.17, 0]); b.box(1.1, 0.34, 0.03, '#ffffff', [0, 0.78, 0.72], [0, 0, 0], { cell: 'gulali', shade: 0, glow: 1.4 }); for (let i = 0; i < 5; i++) { b.rod([-0.45 + i * 0.22, 1.2, 0.2], [-0.45 + i * 0.22, 1.5, 0.2], 0.02, '#ffffff'); b.ball(0.17, ['#ffb0d8', '#b8e0ff'][i % 2], [-0.45 + i * 0.22, 1.66, 0.2], [0.85, 1.1, 0.85], { glow: 1.6 }); }
    for (const x of [-0.55, 0.55]) b.rod([x, 1.17, -0.5], [x, 2, -0.5], 0.03, '#ffffff'); b.box(1.5, 0.08, 1.3, '#ffe14d', [0, 2, -0.1], [0.14, 0, 0], { glow: 1.4 }); for (let i = 0; i < 6; i++) bulb(b, [-0.65 + i * 0.26, 1.9, 0.55], i, 0.06); for (const s of [-1, 1]) b.torus(0.28, 0.05, '#e8e4da', [s * 0.62, 0.32, 0], [0, PI / 2, 0]);
  })],
  npc: [0, 1, 2].map((i) => make((b) => { person(b, { shirt: LAMPU[i], hijab: i === 1 ? '#ffe0f0' : undefined, skirt: i === 1 }); b.rod([0.28, 1, 0.1], [0.32, 1.6, 0.1], 0.01, '#ffffff'); b.ball(0.22, LAMPU[i + 2], [0.32, 1.75, 0.1], [1, 1.1, 1], { glow: 1.9 }); })),
  motorJalan: [make((b) => { motor(b, '#d8325a'); person(b, { ride: true, shirt: '#ffe14d', helmet: '#f4f4f2', pants: '#4a5478' }); head(b, 0, 0.98, 0.52); })],
  mobilJalan: ['#e8e4f0', '#d8a02f'].map((c) => make((b) => { car(b, c); head(b, 0.6, 0.72, 1.97); })),
});
