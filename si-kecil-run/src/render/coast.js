// Area pantai: laut di kiri, warung dan penginapan di kanan.
import * as THREE from 'three';
import { Builder } from './builder.js';
import { mulberry32 } from '../sim/spawner.js';
import { base, CHUNK, gate, palm, roadSign } from './village.js';
import { car, make, motor, person } from './props.js';

const PI = Math.PI;
const flat = (w, seg = 14) => new THREE.PlaneGeometry(w, CHUNK, 1, seg).rotateX(-PI / 2);
const CERAH = ['#ff5a5a', '#2fa8d8', '#ffc21f', '#35b37e'];

function payung(b, x, z, c, r = 1.5) { // payung pantai dan dua kursi malas
  b.rod([x, 0, z], [x + 0.15, 2.3, z], 0.045, '#f4f1ea');
  for (let i = 0; i < 8; i++) b.add(new THREE.ConeGeometry(r, 0.6, 2, 1, true, (i * PI) / 4, PI / 4), i % 2 ? '#ffffff' : c, [x + 0.15, 2.35, z], [0, 0, 0.08], { sway: 0.06, shade: 0.15 });
  for (const k of [-1, 1]) { b.box(1.5, 0.1, 0.55, '#e0b070', [x, 0.32, z + k * 0.75]); b.box(0.75, 0.09, 0.55, c, [x + 0.95, 0.55, z + k * 0.75], [0, 0, 0.65]); for (const q of [-0.6, 0.6]) b.box(0.07, 0.3, 0.45, '#a8713c', [x + q, 0.15, z + k * 0.75]); }
}
function perahu(b, x, z, c, ry = 0.2) { // jukung bercadik
  b.at(x, 0, z, ry);
  b.ball(1, c, [0, 0.55, 0], [0.5, 0.5, 2.9], { seg: 14 }); b.ball(1, '#6b4526', [0, 0.72, 0], [0.38, 0.36, 2.6], { seg: 12 }); b.torus(1, 0.05, '#ffffff', [0, 0.72, 0], [PI / 2, 0, 0], { scale: [0.48, 2.8, 1], seg: 24 });
  for (const s of [-1, 1]) b.add(new THREE.ConeGeometry(0.16, 1, 5), '#ffffff', [0, 1.05, s * 2.75], [s * 0.8, 0, 0]);
  for (const k of [-1, 1]) { b.tube([[-1.9, 0.35, k], [0, 1.05, k], [1.9, 0.35, k]], 0.045, '#d9b36a'); }
  for (const s of [-1, 1]) b.rod([s * 1.9, 0.28, -2.2], [s * 1.9, 0.28, 2.2], 0.08, '#e8c98f');
  b.rod([0, 0.7, 0.3], [0, 3.6, 0.3], 0.05, '#a8713c'); b.add(new THREE.ConeGeometry(1.1, 2.3, 3, 1, true), ['#ff8a3c', '#ffe14d'][c === '#2fa8d8' ? 0 : 1], [0, 2.4, -0.3], [0, 0, 0], { scale: [0.08, 1, 1], sway: 0.15 });
  b.at();
}
function mercusuar(b, x, z) {
  for (let i = 0; i < 6; i++) b.cyl(1.15 - i * 0.1, 1.25 - i * 0.1, 1.6, i % 2 ? '#ffffff' : '#e23b32', [x, 0.8 + i * 1.6, z], [0, 0, 0], { seg: 18 });
  b.cyl(1.1, 1.1, 0.16, '#3a3d42', [x, 9.7, z], [0, 0, 0], { seg: 18 }); b.cyl(0.5, 0.5, 1, '#ffe9a0', [x, 10.3, z], [0, 0, 0], { seg: 12, glow: 2, shade: 0 }); b.add(new THREE.ConeGeometry(0.85, 0.9, 16), '#e23b32', [x, 11.2, z]);
  for (let i = 0; i < 12; i++) b.add(new THREE.DodecahedronGeometry(0.8 + (i % 3) * 0.3), i % 2 ? '#8b8a84' : '#a39c90', [x + Math.cos(i * 0.52) * 2, 0.1, z + Math.sin(i * 0.52) * 2], [i, i, 0]);
}
function laut(b, rng, kind) {
  const S = { shade: 0 };
  b.add(flat(150), '#2a9fc4', [-87.6, 0.05, 0], [0, 0, 0], { ...S, sway: 0.5 }); b.add(flat(7), '#5fd0d4', [-15.4, 0.07, 0], [0, 0, 0], { ...S, sway: 0.5 });
  for (const [x, w] of [[-12, 0.9], [-14.2, 0.4], [-18.5, 0.35], [-26, 0.5], [-38, 0.6]]) for (let k = 0; k < 5; k++) b.box(w, 0.04, 6.4, '#ffffff', [x + Math.sin(k * 1.9 + x) * 0.8, 0.12, -16 + k * 8], [0, Math.sin(k * 2.3) * 0.2, 0], { ...S, sway: 1.6 });
  if (kind === 'pasir') { for (let i = 0; i < 4; i++) payung(b, -8.6 + (i % 2) * 0.7, -15 + i * 10, CERAH[i % 4]); for (let i = 0; i < 3; i++) { b.at(-10.8 + i * 0.3, 0, -10 + i * 9.4, rng() * 6); person(b, { shirt: CERAH[i], hat: 'caping', pants: '#3f6fb0' }); } b.at(); b.ball(0.3, '#ff5a5a', [-10.6, 0.3, 3]); b.ball(0.31, '#ffffff', [-10.6, 0.3, 3], [1, 0.4, 1]); } else if (kind === 'perahu') { perahu(b, -9.4, -12, '#2fa8d8', 0.25); perahu(b, -9.8, -1, '#ff5a5a', -0.15); perahu(b, -9.2, 10.5, '#35b37e', 0.1); perahu(b, -21, 5, '#ffc21f', 0.6); } else if (kind === 'dermaga') {
    b.box(24, 0.18, 2.6, '#a8713c', [-18.5, 0.72, 0]); for (let i = 0; i < 24; i++) b.box(0.06, 0.2, 2.62, '#7d4c22', [-7.1 - i, 0.73, 0]);
    for (let i = 0; i < 7; i++) for (const k of [-1, 1]) { b.cyl(0.13, 0.13, 2.2, '#7d4c22', [-9 - i * 3.6, 0.7, k * 1.25]); if (i < 6) b.rod([-9 - i * 3.6, 1.6, k * 1.25], [-12.6 - i * 3.6, 1.6, k * 1.25], 0.035, '#e8e0cc'); }
    b.at(-14, 0.8, 0.4, 2); person(b, { shirt: '#3f6fb0', hat: 'caping' }); b.at(); perahu(b, -17, 6, '#ff5a5a', 1.2); payung(b, -8.4, -13, '#ffc21f'); payung(b, -8.6, 13, '#2fa8d8');
  } else { for (let i = 0; i < 17; i++) b.add(new THREE.DodecahedronGeometry(0.7 + rng() * 1.3), ['#7d7a74', '#96928a', '#6a6864'][i % 3], [-11 - rng() * 7, 0.2, -18 + i * 2.2], [i, i * 2, 0], { shade: 0.4 }); mercusuar(b, -17, -4); }
  palm(b, rng, -7.6, -18 + rng() * 6); palm(b, rng, -8, 5 + rng() * 6);
}
function saung(b, x, z, cell, c) { // warung beratap ijuk
  b.at(x, 0, z, -PI / 2); b.box(5.2, 0.25, 4.4, '#d9b98a', [0, 0.12, 0]);
  for (const s of [-1, 1]) for (const k of [-1, 1]) b.cyl(0.1, 0.12, 2.9, '#a8713c', [s * 2.3, 1.5, k * 1.9]);
  b.add(new THREE.ConeGeometry(4.1, 1.9, 4), '#c9a45c', [0, 3.8, 0], [0, PI / 4, 0], { shade: 0.35 }); b.add(new THREE.ConeGeometry(2.6, 1.3, 4), '#b8924c', [0, 4.6, 0], [0, PI / 4, 0], { shade: 0.35 });
  b.box(4.4, 1, 0.7, '#b98248', [0, 0.75, 1.5]); b.box(4.6, 0.09, 0.9, '#e8c98f', [0, 1.29, 1.5]); b.box(3.7, 0.85, 0.1, '#ffffff', [0, 2.75, 2.1], [0, 0, 0], { cell, shade: 0 });
  for (let i = 0; i < 8; i++) { b.ball(0.2, i % 3 ? '#6fae3f' : '#8fc24f', [-1.8 + i * 0.5, 1.5, 1.5], [1, 1.1, 1]); if (i % 2) b.rod([-1.8 + i * 0.5, 1.65, 1.5], [-1.7 + i * 0.5, 1.98, 1.5], 0.015, c); }
  b.box(4.4, 0.05, 0.06, c, [0, 2.2, 2]); b.at(x + 0.5, 0.25, z, -PI / 2); person(b, { shirt: c, hat: 'caping' }); b.at();
}
function penginapan(b, rng, x, z) {
  b.at(x, 0, z, -PI / 2); const c = ['#fff3dc', '#cfeef0', '#ffe0d2'][Math.floor(rng() * 3)];
  b.box(8, 5.8, 6, c, [0, 2.9, 0], [0, 0, 0], { shade: 0.2 }); b.box(8.4, 0.25, 6.6, '#2fa8d8', [0, 5.95, 0]);
  for (const y of [1.65, 4.4]) for (const k of [-1, 0, 1]) if (y > 2 || k) b.sign('window', 1.4, 1.4, [k * 2.5, y, 3.03]); b.box(1.2, 2.1, 0.08, '#2f7f9e', [0, 1.05, 3.05]);
  b.box(8.2, 0.16, 1.5, '#ffffff', [0, 2.95, 3.6]); for (let i = 0; i < 17; i++) b.box(0.06, 0.75, 0.06, '#ffffff', [-4 + i * 0.5, 3.4, 4.3]); b.box(8.2, 0.08, 0.08, '#2fa8d8', [0, 3.8, 4.3]);
  b.box(4.2, 0.8, 0.12, '#ffffff', [0, 5.3, 3.1], [0, 0, 0], { cell: 'losmen', shade: 0 }); b.at();
}
function darat(b, rng, kind) {
  if (kind === 'warung') { saung(b, 9.6, -10, 'kelapa', '#35b37e'); saung(b, 9.6, 3, 'ikan', '#ff5a5a'); b.at(7.2, 0, 13, 0); motor(b, '#ffc21f'); b.at(); } else if (kind === 'losmen') { penginapan(b, rng, 12.6, -8); penginapan(b, rng, 12.6, 8); b.at(7.3, 0, 1, 0); car(b, '#2fa8d8', true); b.at(); } else { // sewa papan selancar
    b.at(8.2, 0, 0, -PI / 2); for (const y of [0.8, 1.7]) b.box(5, 0.09, 0.12, '#a8713c', [0, y, 0]); for (let i = 0; i < 7; i++) { const c = CERAH[i % 4]; b.ball(1, c, [-2.1 + i * 0.7, 1.35, 0.2], [0.27, 1.3, 0.05], { seg: 14 }); b.box(0.06, 2.3, 0.02, '#ffffff', [-2.1 + i * 0.7, 1.35, 0.25]); } b.at();
    payung(b, 9, -9, '#ff5a5a'); payung(b, 9.4, 9, '#35b37e'); }
  for (let j = 0; j < (kind === 'losmen' ? 5 : 11); j++) palm(b, rng, (kind === 'losmen' ? 18 : 13) + rng() * 13, -18 + j * (kind === 'losmen' ? 8 : 3.5));
}
const PLANS = [['pasir', 'warung'], ['perahu', 'losmen'], ['pasir', 'papan'], ['dermaga', 'warung'], ['karang', 'losmen'], ['pasir', 'papan'], ['perahu', 'papan']];
export function buildCoast() {
  return PLANS.map(([kiri, kanan], i) => {
    const rng = mulberry32(900 + i * 29); const b = new Builder();
    for (const s of [-1, 1]) b.add(flat(s > 0 ? 72 : 8.4), '#ecd6a2', [s > 0 ? 41 : -9.2, -0.02, 0], [0, 0, 0], { shade: 0 });
    base(b, { kerb: '#d9cfb8' }); laut(b, rng, kiri); darat(b, rng, kanan);
    for (let j = 0; j < 12; j++) { const s = j % 2 ? 1 : -1; b.ball(0.12, ['#ffb3a0', '#ffffff', '#e8c0d8'][j % 3], [s * (5.6 + rng() * 1.6), 0.05, -18 + j * 3.2], [1, 0.5, 1]); }
    if (i === 5) gate(b, 'pantai', '#c9a45c', '#2fa8d8');
    roadSign(b, ['suar', 'renang', 'hati'][i % 3], i % 2 ? 5.4 : -5.3, i % 2 ? 13 : 8);
    return b.build();
  });
}

export const kepiting = (b, c = '#ff6a3c') => { // kira-kira selebar 0,5 m, menghadap +z
  b.ball(0.2, c, [0, 0.2, 0], [1.25, 0.65, 0.9], { seg: 14 }); b.ball(0.17, '#ffd9b8', [0, 0.15, 0.05], [1.2, 0.5, 0.8]);
  for (const s of [-1, 1]) {
    b.rod([s * 0.08, 0.28, 0.12], [s * 0.09, 0.42, 0.15], 0.018, c); b.ball(0.05, '#ffffff', [s * 0.09, 0.45, 0.15]); b.ball(0.026, '#111111', [s * 0.09, 0.455, 0.19]);
    for (let i = 0; i < 3; i++) b.tube([[s * 0.2, 0.2, -0.08 + i * 0.08], [s * 0.36, 0.26, -0.14 + i * 0.12], [s * 0.42, 0, -0.18 + i * 0.15]], 0.022, c, { n: 4 });
    b.rod([s * 0.2, 0.22, 0.1], [s * 0.32, 0.27, 0.25], 0.03, c); b.ball(0.085, c, [s * 0.34, 0.3, 0.3], [0.85, 0.7, 1.3]); b.add(new THREE.ConeGeometry(0.035, 0.13, 5), '#ffd9b8', [s * 0.3, 0.31, 0.42], [PI / 2, 0, 0]);
  }
};
const melintang = (b, cell, tiang, balok) => { for (const s of [-1, 1]) b.cyl(0.08, 0.1, 2.6, tiang, [s * 1.02, 1.3, 0]); b.box(2.2, 0.12, 0.12, balok, [0, 2.55, 0]); b.box(2, 0.75, 0.05, '#ffffff', [0, 2, 0], [0, 0, 0], { cell, shade: 0 }); b.box(2.05, 0.1, 0.1, balok, [0, 1.12, 0]); };
export { melintang };
export const coastObstacles = () => ({
  barang: [make((b) => { // istana pasir
    b.cyl(0.62, 0.75, 0.32, '#d9b878', [0, 0.16, 0], [0, 0, 0], { seg: 14 }); for (const [x, z] of [[-0.42, 0], [0.42, 0], [0, 0.3], [0, -0.3]]) { b.cyl(0.17, 0.2, 0.38, '#e6c98c', [x, 0.48, z]); b.add(new THREE.ConeGeometry(0.2, 0.2, 10), '#c9a45c', [x, 0.76, z]); } b.box(0.2, 0.13, 0.02, '#ff5a5a', [0.1, 0.88, 0]);
  }), make((b) => { for (const s of [-1, 1]) { b.rbox(0.7, 0.55, 0.6, 0.06, s > 0 ? '#2fa8d8' : '#ff5a5a', [s * 0.4, 0.28, 0]); b.rbox(0.74, 0.16, 0.64, 0.05, '#ffffff', [s * 0.4, 0.6, 0]); b.box(0.4, 0.05, 0.08, '#3a3d42', [s * 0.4, 0.71, 0]); } })],
  pagar: [make((b) => { for (const s of [-1, 0, 1]) b.cyl(0.06, 0.07, 0.82, '#a8713c', [s * 0.92, 0.41, 0]); for (const y of [0.35, 0.7]) b.box(1.95, 0.08, 0.07, '#e8c98f', [0, y, 0]); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) b.torus(0.2, 0.065, i % 2 ? '#ffffff' : '#ff5a5a', [s * 0.46, 0.5, 0.09], [0, 0, i * PI / 2], { arc: PI / 2, seg: 6 }); })],
  portal: [make((b) => melintang(b, 'voli', '#ffc21f', '#2fa8d8'))],
  ayam: [make((b) => kepiting(b)), make((b) => kepiting(b, '#e23b5a'))],
  npc: [0, 1, 2].map((i) => make((b) => { person(b, { shirt: CERAH[i], hat: 'caping', pants: ['#ffc21f', '#3f6fb0', '#ff8ab0'][i], skirt: i === 2 }); b.torus(0.33, 0.09, '#ffffff', [0, 0.9, 0], [PI / 2, 0, 0]); for (let k = 0; k < 4; k++) b.torus(0.33, 0.094, '#ff5a5a', [0, 0.9, 0], [PI / 2, 0, k * PI / 2], { arc: PI / 4, seg: 5 }); })),
  gerobak: [make((b) => { // gerobak es kelapa
    b.rbox(1.2, 0.75, 1.4, 0.06, '#2fa8d8', [0, 0.72, 0]); b.box(1.26, 0.08, 1.5, '#ffffff', [0, 1.12, 0]); b.box(1.1, 0.34, 0.03, '#ffffff', [0, 0.75, 0.72], [0, 0, 0], { cell: 'kelapa', shade: 0 }); b.rod([0, 1.1, 0], [0, 2, 0], 0.035, '#ffffff');
    for (let i = 0; i < 8; i++) b.add(new THREE.ConeGeometry(0.95, 0.4, 2, 1, true, i * PI / 4, PI / 4), i % 2 ? '#ffffff' : '#ff5a5a', [0, 2.05, 0]); for (let i = 0; i < 5; i++) b.ball(0.16, '#6fae3f', [-0.4 + i * 0.2, 1.28, 0.3]); for (const s of [-1, 1]) b.torus(0.28, 0.05, '#1d1d20', [s * 0.62, 0.32, 0], [0, PI / 2, 0]);
  })],
});
