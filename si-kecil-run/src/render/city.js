// Area kota: gedung kaca, deretan ruko, taman, halte, dan papan iklan.
import * as THREE from 'three';
import { Builder } from './builder.js';
import { mulberry32 } from '../sim/spawner.js';
import { base, bush, CHUNK, gate, roadSign, tree } from './village.js';
import { car, make, motor, person } from './props.js';
import { melintang } from './coast.js';

const PI = Math.PI;
const flat = (w) => new THREE.PlaneGeometry(w, CHUNK, 1, 14).rotateX(-PI / 2);
/** Dinding berjendela: sel tekstur diulang per petak 4 lantai. */
function fasad(b, w, h, d, cell, x, z) {
  const nx = Math.max(1, Math.round(w / 6)); const ny = Math.max(1, Math.round(h / 6)); const nz = Math.max(1, Math.round(d / 6));
  for (let j = 0; j < ny; j++) {
    const y = (j + 0.5) * (h / ny);
    for (let i = 0; i < nx; i++) b.sign(cell, w / nx, h / ny, [x + (i + 0.5 - nx / 2) * (w / nx), y, z + d / 2 + 0.02]);
    for (let i = 0; i < nz; i++) for (const s of [-1, 1]) b.sign(cell, d / nz, h / ny, [x + s * (w / 2 + 0.02), y, z + (i + 0.5 - nz / 2) * (d / nz)], [0, s * PI / 2, 0]);
  }
}
function gedung(b, rng, x, z, ry, h) { // menghadap jalan (+z lokal)
  b.at(x, 0, z, ry); const w = 11 + rng() * 3; const d = 10; const c = ['#9fb4c4', '#c9b8a0', '#8a94a8', '#b8c4c0'][Math.floor(rng() * 4)];
  b.box(w, h, d, c, [0, h / 2, 0], [0, 0, 0], { shade: 0.1 }); fasad(b, w, h, d, rng() < 0.6 ? 'kaca' : 'kantor', 0, 0);
  b.box(w + 0.5, 0.6, d + 0.5, '#e8e4da', [0, h + 0.2, 0]); b.box(3, 1.6, 3, '#8d9296', [-2, h + 1.2, 0]); b.rod([3, h, 0], [3, h + 5, 0], 0.09, '#d8322f');
  b.box(w + 0.3, 0.3, 2.4, '#3a3d42', [0, 3.4, d / 2 + 1]); b.box(3.4, 3, 0.1, '#24404f', [0, 1.5, d / 2 + 0.08]); for (const s of [-1, 1]) b.box(0.4, 3.4, 0.4, '#e8e4da', [s * (w / 2 - 0.4), 1.7, d / 2 + 1.9]); b.at();
}
const TOKO = ['kopi', 'warung2', 'pulsa', 'warung1'];
function ruko(b, rng, x, z, ry, i) {
  b.at(x, 0, z, ry); const c = ['#f0c9a0', '#a8d0c8', '#f0a8a0', '#c8c0e0', '#f3e2a0'][Math.floor(rng() * 5)]; const h = 6.4 + rng() * 2.6;
  b.box(6, h, 7, c, [0, h / 2, 0], [0, 0, 0], { shade: 0.15 }); b.box(6.2, 0.35, 7.2, '#ffffff', [0, h, 0]); b.box(5.2, 2.6, 0.08, '#8d9296', [0, 1.35, 3.52]); for (let k = 0; k < 9; k++) b.box(5.2, 0.04, 0.1, '#6d7276', [0, 0.35 + k * 0.28, 3.54]); b.box(2.4, 2.4, 0.1, '#2b2420', [-1.2, 1.25, 3.56]); b.sign('snack', 2.1, 1.9, [-1.2, 1.35, 3.63]);
  b.box(5.8, 1.15, 0.2, '#ffffff', [0, 3.35, 3.65], [0, 0, 0], { cell: TOKO[i % 4], shade: 0 }); for (let k = 0; k < 8; k++) b.box(0.72, 0.05, 1.3, k % 2 ? '#ffffff' : ['#d8322f', '#2563b8'][i % 2], [-2.52 + k * 0.72, 2.68, 4.15], [0.3, 0, 0]);
  for (const s of [-1, 1]) for (let y = 5; y < h - 0.6; y += 2) { b.sign('window', 1.3, 1.3, [s * 1.5, y, 3.53]); b.box(0.8, 0.45, 0.4, '#e8eaec', [s * 1.5, y - 0.95, 3.7]); }
  b.at();
}
function lampu(b, s, z) { b.rod([s * 5.5, 0, z], [s * 5.5, 6.4, z], 0.075, '#4d5358'); b.rod([s * 5.5, 6.3, z], [s * 3.8, 6.6, z], 0.055, '#4d5358'); b.box(0.75, 0.1, 0.28, '#fff2c0', [s * 3.8, 6.55, z], [0, 0, 0], { glow: 2, shade: 0 }); }
function halte(b, s) {
  b.at(s * 7.2, 0, 0, -s * PI / 2); b.box(6, 0.2, 2.2, '#b9b1a4', [0, 0.1, 0]); for (const k of [-2.7, 2.7]) b.box(0.14, 2.7, 0.14, '#2563b8', [k, 1.4, -0.8]); b.box(6.4, 0.16, 2.6, '#2563b8', [0, 2.8, 0], [0.06, 0, 0]); b.box(5.4, 1.5, 0.05, '#bfe0ea', [0, 1.5, -0.9]); b.box(3.6, 0.1, 0.5, '#e8a020', [-0.6, 0.62, -0.5]); b.box(2.6, 0.62, 0.08, '#ffffff', [0, 3.2, 0.9], [0, 0, 0], { cell: 'halte', shade: 0 });
  b.at(s * 7, 0.2, 1.6, -s * PI / 2); person(b, { shirt: '#ffffff', pants: '#23405c' }); b.at(s * 7.2, 0.2, -1.4, -s * PI / 2); person(b, { shirt: '#c85a8a', hijab: '#f0d9a0', skirt: true }); b.at();
}
function taman(b, rng, s) {
  b.add(flat(12), '#7fb45a', [s * 12.5, 0.02, 0], [0, 0, 0], { shade: 0 }); for (let i = 0; i < 7; i++) tree(b, rng, s * (8 + rng() * 9), -18 + i * 5.7);
  b.cyl(2.6, 2.7, 0.5, '#d9d2c4', [s * 12.5, 0.25, 0], [0, 0, 0], { seg: 24 }); b.cyl(2.3, 2.3, 0.1, '#5fb3d4', [s * 12.5, 0.5, 0], [0, 0, 0], { seg: 24, shade: 0 }); b.cyl(0.25, 0.4, 1.4, '#d9d2c4', [s * 12.5, 1, 0]); for (let i = 0; i < 10; i++) { const a = i * 0.63; b.tube([[s * 12.5, 1.7, 0], [s * 12.5 + Math.cos(a) * 0.8, 2.6, Math.sin(a) * 0.8], [s * 12.5 + Math.cos(a) * 1.7, 0.6, Math.sin(a) * 1.7]], 0.05, '#e8f8ff', { sway: 0.2, n: 6, glow: 1.2 }); }
  for (const z of [-7, 7]) { b.box(0.5, 0.09, 2, '#a8713c', [s * 7.4, 0.5, z]); b.box(0.09, 0.5, 2, '#a8713c', [s * 7.65, 0.8, z]); for (const k of [-0.8, 0.8]) b.box(0.5, 0.5, 0.09, '#3a3d42', [s * 7.4, 0.25, z + k]); }
}
function iklan(b, s, z, cell) { b.cyl(0.28, 0.32, 7, '#6b7076', [s * 8.6, 3.5, z]); b.box(8.4, 3.5, 0.4, '#3a3d42', [s * 8.6, 8.4, z], [0, -s * 0.28, 0]); b.add(new THREE.PlaneGeometry(8, 3.1), '#ffffff', [s * 8.6 - s * 0.07, 8.4, z + 0.23], [0, -s * 0.28, 0], { cell, shade: 0, glow: 1.15 }); }
const PLANS = [['ruko', 'gedung'], ['gedung', 'taman'], ['ruko', 'halte'], ['gedung', 'ruko'], ['taman', 'gedung'], ['ruko', 'ruko'], ['halte', 'gedung']];
export function buildCity() {
  return PLANS.map((plan, i) => {
    const rng = mulberry32(1300 + i * 37); const b = new Builder();
    base(b, { kerb: '#b8b8b8', glow: 1.6 });
    plan.forEach((kind, k) => {
      const s = k ? 1 : -1; const ry = -s * PI / 2;
      b.add(flat(70), '#a9a8a4', [s * 40, -0.02, 0], [0, 0, 0], { shade: 0 }); for (let j = 0; j < 20; j++) b.box(3.2, 0.02, 0.05, '#8d8c88', [s * 6.8, 0, -19 + j * 2]); b.box(0.35, 0.02, 40, '#e8c23c', [s * 6, 0.005, 0]); // jalur pemandu di trotoar
      if (kind === 'gedung') { gedung(b, rng, s * 15.5, -10, ry, 24 + rng() * 16); gedung(b, rng, s * 15.5, 9.5, ry, 14 + rng() * 14); } else if (kind === 'ruko') for (let j = 0; j < 6; j++) ruko(b, rng, s * 12.4, -16.6 + j * 6.6, ry, j + i); else if (kind === 'taman') { taman(b, rng, s); gedung(b, rng, s * 28, -9, ry, 34); gedung(b, rng, s * 28, 10, ry, 26); } else { halte(b, s); for (const z of [-14, 13]) tree(b, rng, s * 7.6, z); gedung(b, rng, s * 19, -9, ry, 30); gedung(b, rng, s * 19, 10, ry, 20); }
      lampu(b, s, -12); lampu(b, s, 8); if ((i + k) % 3 === 0) iklan(b, s, -3, i % 2 ? 'iklan1' : 'iklan2');
      b.box(0.7, 0.55, 1.5, '#d9d2c4', [s * 7.2, 0.28, 16]); bush(b, rng, s * 7.2, 16, 1.1);
      if (kind === 'ruko') { b.at(s * 7.3, 0, -4, 0); (i % 2 ? car : motor)(b, ['#d8322f', '#ffffff', '#2563b8'][i % 3]); b.at(); }
    });
    if (i === 5) gate(b, 'kota', '#5d7488', '#e8a020');
    roadSign(b, ['stasiun', 'arah2', 'hati'][i % 3], i % 2 ? 5.6 : -5.4, i % 2 ? 13 : 4);
    return b.build();
  });
}
export const cityObstacles = () => ({
  barang: [make((b) => { for (const x of [-0.55, 0, 0.55]) { b.box(0.46, 0.05, 0.46, '#2b2b2e', [x, 0.03, 0]); b.add(new THREE.CylinderGeometry(0.05, 0.19, 0.74, 14), '#ff6a1f', [x, 0.42, 0]); b.cyl(0.105, 0.135, 0.14, '#ffffff', [x, 0.46, 0], [0, 0, 0], { seg: 14 }); } }),
    make((b) => { for (const s of [-1, 1]) { b.rbox(0.72, 0.66, 0.62, 0.02, '#b98248', [s * 0.4, 0.34, 0], [0, s * 0.1, 0]); b.box(0.12, 0.67, 0.63, '#e8c98f', [s * 0.4, 0.345, 0], [0, s * 0.1, 0]); } })],
  pagar: [make((b) => { for (const s of [-1, 1]) { b.box(0.08, 0.8, 0.5, '#e8e4da', [s * 0.85, 0.4, 0]); b.ball(0.07, '#ffb02a', [s * 0.85, 0.86, 0], [1, 1, 1], { glow: 3 }); } for (const y of [0.3, 0.65]) b.box(1.95, 0.26, 0.06, '#ffffff', [0, y, 0.05], [0, 0, 0], { cell: 'caution', shade: 0 }); })],
  portal: [make((b) => melintang(b, 'proyek', '#ffc21f', '#3a3d42'))],
  npc: [0, 1, 2].map((i) => make((b) => { person(b, { shirt: ['#ffffff', '#a8c8f0', '#f0c0d0'][i], pants: ['#23262e', '#3a3f55', '#4a3b50'][i], hijab: i === 2 ? '#8a6a9c' : undefined, skirt: i === 2 }); b.box(0.32, 0.24, 0.1, '#5a3c28', [0.33, 0.62, 0]); })),
  gerobak: [make((b) => { // kios kopi keliling
    b.rbox(1.25, 0.85, 1.45, 0.06, '#5a3c28', [0, 0.75, 0]); b.box(1.32, 0.08, 1.55, '#e8c98f', [0, 1.2, 0]); b.box(1.15, 0.36, 0.03, '#ffffff', [0, 0.8, 0.74], [0, 0, 0], { cell: 'kopi', shade: 0 }); for (const x of [-0.55, 0.55]) for (const z of [-0.65, 0.65]) b.rod([x, 1.2, z], [x, 1.95, z], 0.03, '#3a3d42'); b.box(1.5, 0.1, 1.75, '#2f6b5a', [0, 1.98, 0]);
    for (let i = 0; i < 4; i++) b.cyl(0.07, 0.055, 0.18, '#ffffff', [-0.35 + i * 0.24, 1.33, 0.45]); for (const s of [-1, 1]) b.torus(0.28, 0.05, '#1d1d20', [s * 0.64, 0.32, 0], [0, PI / 2, 0]);
  })],
});
