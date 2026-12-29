import * as THREE from 'three';
import { Builder } from './builder.js';

const PI = Math.PI;
const GLASS = '#24404f';
const RUBBER = '#1d1d20';
const CHROME = '#c9ced3';

// ---------- kendaraan (menghadap +z) ----------
function wheel(b, x, z, r, w) {
  b.cyl(r, r, w, RUBBER, [x, r, z], [0, 0, PI / 2], { seg: 18, shade: 0 });
  b.cyl(r * 0.58, r * 0.58, w + 0.02, CHROME, [x, r, z], [0, 0, PI / 2], { seg: 14, shade: 0 });
  b.cyl(r * 0.2, r * 0.2, w + 0.04, '#6b7076', [x, r, z], [0, 0, PI / 2], { seg: 8, shade: 0 });
}
export function car(b, color, van = false) {
  const L = 3.9; const W = 1.7;
  const h = van ? 1.75 : 1.5;
  b.rbox(W, 0.62, L, 0.14, color, [0, 0.62, 0]);
  b.rbox(W - 0.12, h - 0.8, van ? 3.1 : 2.1, 0.16, color, [0, (h + 0.8) / 2, van ? -0.25 : -0.2]);
  const cz = van ? -0.25 : -0.2; const cl = van ? 3.1 : 2.1; const gy = (h + 0.86) / 2;
  b.box(W - 0.3, h - 1.05, 0.04, GLASS, [0, gy, cz + cl / 2 + 0.005], [-0.06, 0, 0], { shade: -0.6 });
  b.box(W - 0.35, h - 1.1, 0.04, GLASS, [0, gy, cz - cl / 2 - 0.005], [0.06, 0, 0], { shade: -0.6 });
  for (const s of [-1, 1]) {
    for (const [z, l] of van ? [[-1.2, 0.8], [-0.25, 0.9], [0.75, 0.8]] : [[-0.65, 0.8], [0.25, 0.8]]) b.box(0.03, h - 1.1, l, GLASS, [s * (W / 2 - 0.05), gy, z], [0, 0, 0], { shade: -0.6 });
    b.box(0.02, 0.03, 0.18, CHROME, [s * (W / 2 + 0.005), 0.78, 0.3]);
    b.rbox(0.12, 0.13, 0.18, 0.04, color, [s * (W / 2 + 0.06), 1.0, 0.95]);
    b.rbox(0.36, 0.17, 0.08, 0.035, '#fff6d8', [s * 0.6, 0.7, L / 2 - 0.02], [0, 0, 0], { shade: 0 });
    b.rbox(0.3, 0.16, 0.08, 0.03, '#d3221f', [s * 0.62, 0.72, -L / 2 + 0.02], [0, 0, 0], { shade: 0 });
    for (const z of [-1.2, 1.2]) { wheel(b, s * (W / 2 - 0.12), z, 0.33, 0.24); b.cyl(0.4, 0.4, 0.03, '#26262a', [s * (W / 2 - 0.005), 0.36, z], [0, 0, PI / 2], { seg: 18 }); }
  }
  b.box(0.75, 0.16, 0.05, '#2a2d31', [0, 0.68, L / 2 + 0.005]);
  b.rbox(W + 0.02, 0.16, 0.18, 0.05, '#3a3d42', [0, 0.42, L / 2 - 0.02]);
  b.rbox(W + 0.02, 0.16, 0.18, 0.05, '#3a3d42', [0, 0.42, -L / 2 + 0.02]);
  b.sign('plate', 0.42, 0.13, [0, 0.46, L / 2 + 0.08]);
  b.sign('plate', 0.42, 0.13, [0, 0.5, -L / 2 - 0.08], [0, PI, 0]);
  if (van) { b.sign('angkot', 1.1, 0.22, [0, h - 0.12, cz + cl / 2 + 0.03], [-0.05, 0, 0]); b.box(W + 0.01, 0.1, L - 0.5, '#ffd84a', [0, 0.8, 0]); }
}
export function motor(b, color) {
  for (const z of [-0.6, 0.62]) {
    b.torus(0.235, 0.055, RUBBER, [0, 0.29, z], [0, PI / 2, 0], { shade: 0 });
    b.cyl(0.05, 0.05, 0.1, CHROME, [0, 0.29, z], [0, 0, PI / 2]);
    for (let i = 0; i < 4; i++) b.box(0.015, 0.46, 0.02, CHROME, [0, 0.29, z], [i * PI / 4, 0, 0]);
  }
  b.rbox(0.24, 0.24, 0.75, 0.1, color, [0, 0.6, -0.4], [0.12, 0, 0]);
  b.rbox(0.27, 0.1, 0.72, 0.05, '#1f2023', [0, 0.78, -0.34], [0.04, 0, 0]);
  b.rbox(0.2, 0.18, 0.5, 0.06, color, [0, 0.42, 0.1]);
  b.rbox(0.36, 0.6, 0.1, 0.05, color, [0, 0.66, 0.42], [-0.32, 0, 0]);
  b.rbox(0.28, 0.24, 0.24, 0.08, color, [0, 0.98, 0.36]);
  b.ball(0.09, '#fff6d8', [0, 0.98, 0.47], [1, 0.8, 0.5]);
  b.rod([-0.34, 1.06, 0.24], [0.34, 1.06, 0.24], 0.022, '#2b2d31');
  for (const s of [-1, 1]) {
    b.rod([s * 0.24, 1.06, 0.26], [s * 0.3, 1.22, 0.28], 0.008, CHROME); b.ball(0.055, '#2b2d31', [s * 0.3, 1.25, 0.28], [1.1, 0.8, 0.3]);
    b.rod([s * 0.07, 0.29, 0.64], [s * 0.07, 0.75, 0.46], 0.02, CHROME);
  }
  b.rbox(0.13, 0.05, 0.4, 0.02, color, [0, 0.57, 0.68], [0.1, 0, 0]);
  b.rod([0.16, 0.34, 0.05], [0.18, 0.42, -0.72], 0.045, CHROME);
  b.rbox(0.16, 0.08, 0.05, 0.02, '#d3221f', [0, 0.72, -0.79]);
  b.sign('plate', 0.22, 0.09, [0, 0.55, -0.82], [0, PI, 0]);
}

// ---------- orang ----------
const SKINS = ['#c98f63', '#b57c52', '#d6a071'];
export function person(b, o = {}) {
  const { shirt = '#3a7bbf', pants = '#3b3a45', skin = SKINS[0], hat, hair = '#1b1512', skirt, hijab, helmet, ride, arms = true, cloth } = o;
  const y = ride ? 0.05 : 0;
  if (ride) {
    for (const s of [-1, 1]) {
      b.rod([s * 0.1, 0.88, -0.28], [s * 0.2, 0.8, 0.14], 0.085, pants); b.rod([s * 0.2, 0.8, 0.14], [s * 0.17, 0.42, 0.12], 0.065, pants);
      b.rbox(0.1, 0.08, 0.24, 0.03, '#2a211c', [s * 0.17, 0.38, 0.17]);
      b.rod([s * 0.2, 1.33, -0.24], [s * 0.3, 1.08, -0.02], 0.055, shirt); b.rod([s * 0.3, 1.08, -0.02], [s * 0.31, 1.08, 0.24], 0.045, skin);
    }
    b.cyl(0.16, 0.18, 0.54, shirt, [0, 1.12, -0.26], [0.1, 0, 0], { scale: [1.15, 1, 0.8] });
  } else {
    if (skirt) b.cyl(0.15, 0.25, 0.72, pants, [0, 0.42, 0], [0, 0, 0], { seg: 14, cell: cloth });
    else for (const s of [-1, 1]) b.cyl(0.08, 0.065, 0.72, pants, [s * 0.09, 0.42, 0]);
    for (const s of [-1, 1]) b.rbox(0.1, 0.07, 0.22, 0.03, '#4a3325', [s * 0.09, 0.04, 0.04]);
    b.cyl(0.15, 0.17, 0.56, shirt, [0, 1.02, 0], [0, 0, 0], { scale: [1.2, 1, 0.8], seg: 14 });
    b.ball(0.17, shirt, [0, 1.27, 0], [1.15, 0.5, 0.78]);
    if (arms) for (const s of [-1, 1]) arm(b, shirt, skin, s, [s * 0.23, 1.25, 0], s * 0.14);
  }
  const hy = ride ? 1.58 : 1.5; const hz = ride ? -0.22 : 0;
  b.cyl(0.055, 0.06, 0.12, skin, [0, hy - 0.16, hz]);
  b.ball(0.135, skin, [0, hy + y * 0, hz], [0.92, 1.1, 0.98], { seg: 16, seg2: 12 });
  for (const s of [-1, 1]) b.ball(0.016, '#1a1210', [s * 0.045, hy + 0.01, hz + 0.123]);
  b.ball(0.02, skin, [0, hy - 0.025, hz + 0.135]);
  b.box(0.05, 0.01, 0.01, '#8c4038', [0, hy - 0.07, hz + 0.122]);
  if (helmet) { b.ball(0.175, helmet, [0, hy + 0.045, hz - 0.015], [1, 1, 1.05], { seg: 16 }); b.box(0.24, 0.09, 0.03, GLASS, [0, hy + 0.02, hz + 0.155]); }
  else if (hijab) { b.ball(0.165, hijab, [0, hy + 0.02, hz - 0.035], [1, 1.12, 1], { seg: 16 }); b.cyl(0.13, 0.25, 0.26, hijab, [0, hy - 0.22, hz - 0.01], [0, 0, 0], { seg: 14 }); }
  else { b.ball(0.145, hair, [0, hy + 0.045, hz - 0.022], [0.97, 0.98, 1], { seg: 14 }); }
  if (hat === 'caping') b.add(new THREE.ConeGeometry(0.36, 0.2, 20), '#d9b36a', [0, hy + 0.17, hz]);
  if (hat === 'peci') b.cyl(0.128, 0.135, 0.12, '#17171a', [0, hy + 0.13, hz - 0.01], [0, 0, 0], { seg: 16 });
}
export function arm(b, shirt, skin, s, p, tilt) {
  const [x, y, z] = p;
  b.rod([x, y, z], [x + Math.sin(tilt) * 0.26, y - 0.26, z], 0.055, shirt);
  b.rod([x + Math.sin(tilt) * 0.26, y - 0.26, z], [x + Math.sin(tilt) * 0.48, y - 0.5, z + 0.05], 0.04, skin);
  b.ball(0.05, skin, [x + Math.sin(tilt) * 0.5, y - 0.54, z + 0.055]);
}
const LOOKS = [
  { shirt: '#2f7d5b', pants: '#4a3b30', hat: 'caping', skin: SKINS[1] },
  { shirt: '#c85a8a', pants: '#7b3f1d', skirt: true, hijab: '#e9a6c1', skin: SKINS[2] },
  { shirt: '#f1efe8', pants: '#35506e', hat: 'peci', skin: SKINS[0] },
  { shirt: '#e08a2c', pants: '#2c2e3a', skin: SKINS[1] },
  { shirt: '#5a4fb0', pants: '#33324a', skirt: true, hijab: '#8fd0c6', skin: SKINS[0] },
];
/** Warga: badan + lengan terpisah (poros di bahu) supaya bisa melambai/berjalan. */
export function villagerParts() {
  return LOOKS.map((l) => {
    const body = new Builder(); person(body, { ...l, arms: false });
    const a = new Builder(); arm(a, l.shirt, l.skin, 1, [0, 0, 0], 0.14);
    return { body: body.build(), arm: a.build() };
  });
}

export function chicken(b, x = 0, y = 0, z = 0, ry = 0, color = '#b5532a') {
  b.at(x, y, z, ry);
  b.ball(0.17, color, [0, 0.28, 0], [0.8, 0.85, 1.2]); b.ball(0.09, color, [0, 0.45, 0.17], [0.85, 1.3, 0.9]);
  b.add(new THREE.ConeGeometry(0.03, 0.08, 6), '#f0a92e', [0, 0.47, 0.28], [PI / 2, 0, 0]);
  b.box(0.02, 0.09, 0.12, '#d8231f', [0, 0.58, 0.17]); b.ball(0.03, '#d8231f', [0, 0.4, 0.25]);
  for (const s of [-1, 1]) { b.rod([s * 0.06, 0.18, 0], [s * 0.06, 0, 0.02], 0.012, '#f0a92e'); b.ball(0.012, '#111', [s * 0.05, 0.5, 0.22]); b.ball(0.12, '#8f3d1c', [s * 0.11, 0.29, -0.02], [0.3, 0.7, 1.1]); }
  for (let i = -1; i < 2; i++) b.add(new THREE.ConeGeometry(0.05, 0.3, 5), '#1f3b34', [i * 0.04, 0.42, -0.24], [-0.8, 0, i * 0.2]);
  b.at();
}

// ---------- rintangan ----------
// kepingan stiker yang melayang di jalan: bulat putih, bintang merah muda
export const stickerGeometry = () => make((b) => { b.cyl(0.36, 0.36, 0.05, '#ffffff', [0, 0, 0], [Math.PI / 2, 0, 0], { seg: 28, shade: 0 }); b.cyl(0.3, 0.3, 0.062, '#ff5a9a', [0, 0, 0], [Math.PI / 2, 0, 0], { seg: 28, shade: 0 }); const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.095 : 0.22; const a = i * Math.PI / 5; s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); } b.add(new THREE.ExtrudeGeometry(s, { depth: 0.078, bevelEnabled: false }).translate(0, 0, -0.039), '#ffe14d', [0, 0, 0], [0, 0, 0], { shade: 0 }); });
export const make = (fn) => { const b = new Builder(); fn(b); return b.build(); };
function crate(b, x, y, z, s, ry) {
  b.rbox(s, s, s, 0.02, '#a8713c', [x, y + s / 2, z], [0, ry, 0]);
  for (const k of [-1, 1]) { b.box(s + 0.03, 0.07, s + 0.03, '#c98f52', [x, y + s / 2 + k * (s / 2 - 0.045), z], [0, ry, 0]); }
}
export function obstacleGeometries() {
  return {
    barang: [make((b) => {
      crate(b, -0.5, 0, 0.05, 0.56, 0.1); crate(b, 0.12, 0, 0.1, 0.5, -0.12);
      b.ball(0.32, '#e3d3ab', [0.55, 0.26, -0.1], [0.85, 0.85, 1]); b.ball(0.3, '#d5c294', [0.1, 0.66, -0.05], [1.25, 0.6, 0.95]);
      b.cyl(0.05, 0.09, 0.1, '#b5583a', [0.55, 0.52, -0.1]);
      for (let i = 0; i < 6; i++) b.ball(0.085, ['#e8622a', '#e03a2c', '#f0b429'][i % 3], [-0.65 + (i % 3) * 0.15, 0.61, -0.05 + Math.floor(i / 3) * 0.16]);
    }), make((b) => {
      for (let i = 0; i < 3; i++) b.cyl(0.26, 0.26, 1.5, '#8a5c34', [0, 0.27, -0.28 + i * 0.28], [0, 0, PI / 2], { seg: 12 });
      for (let i = 0; i < 2; i++) b.cyl(0.24, 0.24, 1.45, '#9a6b3e', [0.03, 0.6, -0.14 + i * 0.28], [0, 0, PI / 2], { seg: 12 });
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) b.cyl(0.2, 0.2, 0.01, '#d9b07a', [s * 0.755, 0.27, -0.28 + i * 0.28], [0, 0, PI / 2], { seg: 12 });
      b.torus(0.42, 0.025, '#d8c08a', [-0.4, 0.42, 0], [0, PI / 2, 0]);
    })],
    pagar: [make((b) => {
      for (const s of [-1, 1]) { b.rbox(0.09, 0.85, 0.09, 0.02, '#f2f2ee', [s * 0.88, 0.42, 0]); b.rbox(0.16, 0.06, 0.5, 0.02, '#3a3d42', [s * 0.88, 0.03, 0]); b.ball(0.07, '#ff9f1a', [s * 0.88, 0.86, 0]); }
      b.box(1.95, 0.24, 0.06, '#ffffff', [0, 0.66, 0], [0, 0, 0], { cell: 'redwhite', shade: 0 }); b.box(1.95, 0.16, 0.06, '#ffffff', [0, 0.32, 0], [0, 0, 0], { cell: 'redwhite', shade: 0 });
    }), make((b) => {
      for (let i = 0; i < 8; i++) { const x = -0.88 + i * 0.25; b.cyl(0.045, 0.05, 0.8 + (i % 2) * 0.05, i % 2 ? '#d8b85e' : '#c3a14a', [x, 0.41, 0]); b.torus(0.047, 0.01, '#8c722f', [x, 0.5, 0], [PI / 2, 0, 0], { seg: 8 }); }
      for (const y of [0.25, 0.6]) b.rod([-1, y, 0.06], [1, y, 0.06], 0.035, '#a88a3c');
    })],
    portal: [make((b) => {
      for (const s of [-1, 1]) { b.cyl(0.07, 0.08, 2.7, '#c3a14a', [s * 1.02, 1.35, 0]); for (let i = 1; i < 5; i++) b.torus(0.078, 0.012, '#8c722f', [s * 1.02, i * 0.52, 0], [PI / 2, 0, 0], { seg: 10 }); }
      b.rod([-1.12, 2.62, 0], [1.12, 2.62, 0], 0.06, '#d8b85e'); b.rod([-1.08, 1.05, 0], [1.08, 1.05, 0], 0.055, '#d8b85e');
      b.box(2.0, 0.85, 0.04, '#ffffff', [0, 1.98, 0], [0, 0, 0], { cell: 'hati', shade: 0 });
      b.box(2.0, 0.3, 0.05, '#ffffff', [0, 1.28, 0], [0, 0, 0], { cell: 'redwhite', shade: 0 });
    })],
    lubang: [make((b) => {
      const ring = (r, y, c, jag) => {
        const g = new THREE.CircleGeometry(r, 26); g.rotateX(-PI / 2); const p = g.attributes.position;
        for (let i = 1; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)); const k = 1 + jag * Math.sin(a * 5 + 1) + jag * 0.8 * Math.cos(a * 9); p.setX(i, p.getX(i) * k * 0.95); p.setZ(i, p.getZ(i) * k); }
        b.add(g, c, [0, y, 0], [0, 0, 0], { shade: 0 });
      };
      ring(0.98, 0.012, '#8b8378', 0.05); ring(0.88, 0.018, '#5b4432', 0.05); ring(0.76, 0.024, '#2e2119', 0.04); ring(0.62, 0.03, '#0f0b09', 0.03);
      for (let i = 0; i < 12; i++) { const a = i * 0.55 + (i % 3) * 0.2; b.add(new THREE.DodecahedronGeometry(0.06 + (i % 3) * 0.025), i % 2 ? '#6d6962' : '#4d4a46', [Math.cos(a) * 0.93, 0.03, Math.sin(a) * 0.98], [i, i, 0]); }
      b.add(new THREE.ConeGeometry(0.13, 0.42, 14), '#ff6a1f', [0.72, 0.24, -0.85]); b.cyl(0.075, 0.1, 0.09, '#ffffff', [0.72, 0.25, -0.85]); b.box(0.3, 0.03, 0.3, '#ff6a1f', [0.72, 0.03, -0.85]);
    })],
    ayam: [make((b) => chicken(b)), make((b) => chicken(b, 0, 0, 0, 0, '#efe9dc'))],
    motor: ['#d42a2a', '#2563b8', '#23252b'].map((c) => make((b) => motor(b, c))),
    motorJalan: [['#d42a2a', '#2f7d5b', '#ffd23c'], ['#2563b8', '#e08a2c', '#f4f4f2']].map(([c, s, h]) => make((b) => { motor(b, c); person(b, { ride: true, shirt: s, helmet: h, pants: '#34405c' }); })),
    mobil: ['#e9ebee', '#c62f2f', '#3c6fa8'].map((c) => make((b) => car(b, c))),
    mobilJalan: [make((b) => car(b, '#f0b52b')), make((b) => car(b, '#2f8f6b'))],
    gerobak: [make((b) => {
      b.rbox(1.15, 0.5, 1.3, 0.03, '#2a78b5', [0, 0.72, 0]); b.box(1.2, 0.06, 1.4, '#e8e4d8', [0, 1.0, 0]);
      for (const x of [-0.52, 0.52]) for (const z of [-0.6, 0.6]) b.rod([x, 1, z], [x, 1.8, z], 0.025, '#d8d4c8');
      b.box(1.08, 0.5, 0.02, '#a9cfd8', [0, 1.28, 0.6]); b.box(0.02, 0.5, 1.2, '#a9cfd8', [0.53, 1.28, 0]);
      b.box(1.5, 0.06, 1.75, '#c62828', [0, 1.86, 0]); b.box(1.3, 0.09, 1.5, '#e8e4d8', [0, 1.93, 0]);
      for (let i = 0; i < 8; i++) b.box(0.19, 0.18, 0.02, i % 2 ? '#ffffff' : '#c62828', [-0.66 + i * 0.19, 1.76, 0.88]);
      b.cyl(0.22, 0.22, 0.3, CHROME, [-0.25, 1.17, -0.2], [0, 0, 0], { seg: 16 }); b.ball(0.2, CHROME, [-0.25, 1.32, -0.2], [1, 0.35, 1]);
      for (let i = 0; i < 6; i++) b.ball(0.06, '#a58a72', [0.1 + (i % 3) * 0.13, 1.08, 0.2 + Math.floor(i / 3) * 0.14]);
      for (let i = 0; i < 3; i++) b.cyl(0.045, 0.045, 0.2, ['#c62828', '#1f1f1f', '#e8a020'][i], [0.2 + i * 0.12, 1.13, -0.4]);
      for (const s of [-1, 1]) { b.torus(0.3, 0.035, '#2a2a2d', [s * 0.62, 0.34, 0.1], [0, PI / 2, 0]); for (let i = 0; i < 4; i++) b.box(0.02, 0.58, 0.025, CHROME, [s * 0.62, 0.34, 0.1], [i * PI / 4, 0, 0]); b.rod([s * 0.45, 0.85, -0.65], [s * 0.45, 0.95, -0.98], 0.03, '#8a5c34'); }
      b.rod([-0.45, 0.95, -0.98], [0.45, 0.95, -0.98], 0.03, '#8a5c34'); b.rod([0.4, 0.5, 0.6], [0.4, 0, 0.6], 0.03, '#8a5c34');
      b.sign('bakso', 0.95, 0.44, [0, 0.72, 0.66]);
    })],
    npc: LOOKS.slice(0, 3).map((l) => make((b) => person(b, l))),
    npcJalan: LOOKS.slice(2, 5).map((l) => make((b) => person(b, l))),
  };
}

export function itemGeometries() {
  const coin = make((b) => {
    b.cyl(0.24, 0.24, 0.05, '#ffc021', [0, 0, 0], [PI / 2, 0, 0], { seg: 18, shade: 0 });
    b.torus(0.225, 0.028, '#ffe07a', [0, 0, 0], [0, 0, 0], { seg: 18, tube: 4, shade: 0 });
    for (const s of [-1, 1]) { // huruf R timbul
      b.box(0.04, 0.2, 0.02, '#c97d06', [-0.055 * s, 0, s * 0.03], [0, 0, 0], { shade: 0 });
      b.torus(0.05, 0.018, '#c97d06', [0.0, 0.05, s * 0.03], [0, 0, 0], { seg: 8, tube: 3, shade: 0 });
      b.box(0.035, 0.12, 0.02, '#c97d06', [0.03 * s, -0.045, s * 0.03], [0, 0, s * 0.55], { shade: 0 });
    }
  });
  const celengan = make((b) => { // celengan ayam jago
    b.ball(0.3, '#e23b32', [0, 0.02, 0], [0.85, 0.85, 1.05], { seg: 16 }); b.ball(0.15, '#e23b32', [0, 0.3, 0.2], [0.9, 1.2, 0.9], { seg: 12 });
    b.add(new THREE.ConeGeometry(0.05, 0.13, 8), '#ffc021', [0, 0.32, 0.38], [PI / 2, 0, 0]); for (let i = 0; i < 3; i++) b.ball(0.05, '#ffc021', [0, 0.5 - i * 0.03, 0.27 - i * 0.08]);
    for (const s of [-1, 1]) { b.ball(0.026, '#ffffff', [s * 0.09, 0.36, 0.3]); b.ball(0.015, '#111111', [s * 0.1, 0.36, 0.32]); b.ball(0.18, '#ffc021', [s * 0.21, 0.04, -0.03], [0.35, 0.65, 1]); }
    for (let i = -1; i < 2; i++) b.add(new THREE.ConeGeometry(0.07, 0.32, 6), i ? '#1f7a46' : '#ffc021', [i * 0.07, 0.24, -0.32], [-0.8, 0, i * 0.3]);
    b.box(0.03, 0.02, 0.16, '#3a0f0c', [0, 0.275, -0.05]); b.cyl(0.14, 0.17, 0.06, '#ffc021', [0, -0.26, 0], [0, 0, 0], { seg: 14 });
  });
  const magnet = make((b) => {
    b.torus(0.19, 0.075, '#e02b2b', [0, 0.02, 0], [0, 0, PI], { arc: PI, seg: 18 });
    for (const s of [-1, 1]) { b.cyl(0.075, 0.075, 0.13, '#e02b2b', [s * 0.19, 0.08, 0]); b.cyl(0.077, 0.077, 0.11, '#eef1f4', [s * 0.19, 0.2, 0]); }
  });
  const dobel = make((b) => {
    b.cyl(0.3, 0.3, 0.09, '#7a35c9', [0, 0, 0], [PI / 2, 0, 0], { seg: 28, shade: 0 }); b.torus(0.29, 0.035, '#ffd23c', [0, 0, 0], [0, 0, 0], { shade: 0, seg: 28 });
    for (const s of [-1, 1]) { // x2
      const z = s * 0.055; const X = (x) => x * s; const o = { shade: 0 };
      for (const r of [-0.75, 0.75]) b.box(0.035, 0.17, 0.02, '#ffffff', [X(-0.11), -0.03, z], [0, 0, r], o);
      for (const y of [0.11, 0, -0.11]) b.box(0.14, 0.035, 0.02, '#ffffff', [X(0.09), y, z], [0, 0, 0], o);
      b.box(0.035, 0.11, 0.02, '#ffffff', [X(0.145), 0.055, z], [0, 0, 0], o); b.box(0.035, 0.11, 0.02, '#ffffff', [X(0.035), -0.055, z], [0, 0, 0], o);
    }
  });
  const perisai = make((b) => { // payung
    const n = 10;
    for (let i = 0; i < n; i++) { const g = new THREE.SphereGeometry(0.34, 3, 6, (i / n) * PI * 2, PI * 2 / n, 0, PI / 2); b.add(g, i % 2 ? '#ffffff' : '#1f8fd6', [0, 0, 0], [0, 0, 0], { scale: [1, 0.75, 1] }); }
    b.cyl(0.33, 0.33, 0.005, '#176da3', [0, 0.002, 0], [0, 0, 0], { seg: 10 });
    b.rod([0, -0.32, 0], [0, 0.32, 0], 0.017, '#5a3a22'); b.torus(0.05, 0.017, '#5a3a22', [0.05, -0.32, 0], [0, 0, PI], { arc: PI });
  });
  return { koin: coin, celengan, magnet, dobel, perisai };
}
