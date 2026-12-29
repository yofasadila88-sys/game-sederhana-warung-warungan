import * as THREE from 'three';
import { Builder } from './builder.js';
import { mulberry32 } from '../sim/spawner.js';
import { car, motor, chicken, person } from './props.js';

const PI = Math.PI;
export const CHUNK = 40;

export function roof(b, w, d, h, y, color, over = 0.5) { // atap pelana genteng
  const W = w / 2 + over; const L = d + over * 2; const s = Math.hypot(W, h); const a = Math.atan2(h, W);
  for (const k of [-1, 1]) {
    b.box(s, 0.12, L, color, [k * W / 2, y + h / 2, 0], [0, 0, -k * a]);
    for (let i = 1; i < 6; i++) { const t = i / 6; b.box(0.07, 0.07, L + 0.02, i % 2 ? '#8f3f25' : '#a84c2d', [k * W * t, y + h * (1 - t) + 0.08, 0], [0, 0, -k * a]); }
  }
  b.box(0.24, 0.16, L + 0.1, '#7d3520', [0, y + h + 0.05, 0]);
  const g = new THREE.BufferGeometry(); // segitiga gevel
  const x = w / 2;
  g.setAttribute('position', new THREE.Float32BufferAttribute([-x, 0, 0, x, 0, 0, 0, h * 0.86, 0], 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1], 2)); g.computeVertexNormals();
  b.add(g, '#efe6d2', [0, y, d / 2 - 0.02]); b.add(g, '#efe6d2', [0, y, -d / 2 + 0.02], [0, PI, 0]);
}

// Rumah menghadap +z lokal
export function house(b, rng, x, z, ry) {
  b.at(x, 0, z, ry);
  const wall = ['#f3dfae', '#bfe0d2', '#f0bfa4', '#cfe0ef', '#f5efe2', '#e6d0e6'][Math.floor(rng() * 6)];
  const w = 6 + rng() * 1.5; const d = 6; const h = 2.9;
  b.box(w + 0.6, 0.3, d + 2.8, '#b9b1a4', [0, 0.15, 0.9]);
  b.box(w, h, d, wall, [0, h / 2 + 0.3, 0], [0, 0, 0], { shade: 0.22 });
  b.box(w + 0.04, 0.55, d + 0.04, '#8b5a44', [0, 0.57, 0]);
  roof(b, w, d, 1.9, h + 0.3, '#b65a37');
  b.box(w + 0.7, 0.1, 2.3, '#a34d2e', [0, 2.75, d / 2 + 1.05], [0.17, 0, 0]);
  for (const s of [-1, -0.36, 0.36, 1]) { b.cyl(0.08, 0.09, 2.3, '#f7f3ea', [s * (w / 2 - 0.1), 1.42, d / 2 + 1.9]); }
  b.box(1.05, 2.1, 0.08, '#6b4126', [0, 1.35, d / 2 + 0.03]); b.box(0.42, 1.6, 0.1, '#83532f', [-0.24, 1.4, d / 2 + 0.05]); b.box(0.42, 1.6, 0.1, '#83532f', [0.24, 1.4, d / 2 + 0.05]);
  for (const s of [-1, 1]) {
    b.sign('window', 1.3, 1.3, [s * w * 0.31, 1.75, d / 2 + 0.03]); b.box(1.5, 0.09, 0.2, '#f7f3ea', [s * w * 0.31, 1.06, d / 2 + 0.08]);
    b.sign('window', 1.2, 1.2, [s * (w / 2 + 0.03), 1.75, 0.5], [0, s * PI / 2, 0]);
    b.cyl(0.22, 0.16, 0.34, '#b5583a', [s * (w / 2 - 0.5), 0.47, d / 2 + 1.7]);
    for (let i = 0; i < 6; i++) b.ball(0.17, ['#3f8f3d', '#57a844', '#e2477a'][i % 3], [s * (w / 2 - 0.5) + Math.cos(i) * 0.16, 0.8 + (i % 3) * 0.12, d / 2 + 1.7 + Math.sin(i) * 0.16], [1, 1, 1], { seg: 6, seg2: 5, sway: 0.3 });
  }
  for (const s of [-1, 1]) { b.box(0.5, 0.05, 0.5, '#c9853f', [s * 1.35, 0.7, d / 2 + 1]); b.box(0.5, 0.55, 0.05, '#c9853f', [s * 1.35, 0.95, d / 2 + 0.76]); for (const p of [-0.2, 0.2]) for (const q of [-0.2, 0.2]) b.box(0.05, 0.4, 0.05, '#7d4c22', [s * 1.35 + p, 0.5, d / 2 + 1 + q]); }
  if (rng() < 0.6) { // jemuran
    b.rod([w / 2 + 1.2, 0, 1], [w / 2 + 1.2, 1.9, 1], 0.04, '#c3a14a'); b.rod([w / 2 + 1.2, 0, 4.4], [w / 2 + 1.2, 1.9, 4.4], 0.04, '#c3a14a'); b.rod([w / 2 + 1.2, 1.8, 1], [w / 2 + 1.2, 1.8, 4.4], 0.012, '#eeeeee');
    ['#e2574c', '#f2cf5b', '#5aa7d6', '#ffffff'].forEach((c, i) => b.box(0.03, 0.75, 0.62, c, [w / 2 + 1.2, 1.4, 1.5 + i * 0.8], [0, 0, 0], { sway: 0.35, cell: i === 3 ? 'batikcloth' : undefined }));
  }
  b.at();
}

export function shop(b, rng, x, z, ry) {
  b.at(x, 0, z, ry);
  const red = rng() < 0.5; const main = red ? '#c62828' : '#1666b0';
  b.box(5.4, 0.25, 4.6, '#a9a296', [0, 0.12, 0]);
  b.box(5, 2.7, 0.15, '#e8c98f', [0, 1.6, -1.8]);
  for (const s of [-1, 1]) b.box(0.15, 2.7, 3, '#dcb87a', [s * 2.45, 1.6, -0.35]);
  b.box(5.7, 0.14, 4.4, '#8d9296', [0, 3.08, -0.1], [0.08, 0, 0]);
  for (let i = 0; i < 12; i++) b.box(0.1, 0.05, 4.4, '#777c80', [-2.7 + i * 0.49, 3.17, -0.1], [0.08, 0, 0]);
  for (let i = 0; i < 10; i++) { const c = i % 2 ? '#ffffff' : main; b.box(0.54, 0.05, 1.3, c, [-2.43 + i * 0.54, 2.45, 1.75], [0.35, 0, 0]); b.box(0.54, 0.25, 0.04, c, [-2.43 + i * 0.54, 2.12, 2.36]); }
  b.box(4.7, 0.95, 0.7, '#b98248', [0, 0.72, 1.05]); b.box(4.9, 0.08, 0.85, '#e0b070', [0, 1.23, 1.05]);
  b.sign('snack', 1.9, 1.5, [-1.3, 1.95, -1.7]); b.sign('snack', 1.9, 1.5, [0.9, 1.95, -1.7]);
  for (let i = 0; i < 3; i++) { b.box(0.6, 0.75, 0.03, '#ffffff', [-1.5 + i * 1.5, 1.98, 1.35], [0, 0, 0], { cell: 'snack', sway: 0.12, shade: 0 }); }
  for (let i = 0; i < 6; i++) { b.cyl(0.14, 0.14, 0.32, ['#f7c948', '#f08a5d', '#d8f0f2'][i % 3], [-1.9 + i * 0.42, 1.43, 1.05]); b.cyl(0.145, 0.145, 0.06, '#d8322f', [-1.9 + i * 0.42, 1.62, 1.05]); }
  for (let i = 0; i < 10; i++) b.ball(0.12, ['#f7b32b', '#4caf50', '#e4572e'][i % 3], [1 + (i % 5) * 0.23, 1.34 + (i > 4 ? 0.1 : 0), 1 + (i > 4 ? 0.12 : 0)]);
  b.box(4.2, 0.85, 0.1, '#ffffff', [0, 3.7, 1.6], [0, 0, 0], { cell: red ? 'warung1' : 'warung2', shade: 0 });
  for (const s of [-1, 1]) b.rod([s * 1.9, 3.1, 1.5], [s * 1.9, 3.7, 1.5], 0.04, '#777c80');
  for (const s of [-1, 1]) b.cyl(0.18, 0.18, 0.55, s > 0 ? '#5cb85c' : '#4a90d9', [2 + s * 0.22, 0.53, 1.85]);
  b.box(1.7, 0.07, 0.35, '#a8713c', [-1, 0.68, 2.2]); for (const s of [-1, 1]) b.box(0.07, 0.45, 0.3, '#7d4c22', [-1 + s * 0.7, 0.45, 2.2]);
  b.at(x + Math.sin(ry) * 0.2, 0.2, z + Math.cos(ry) * 0.2, ry); person(b, { shirt: '#c85a8a', skirt: true, hijab: '#f0d9a0', pants: '#5a3c78' });
  b.at();
}

export function palm(b, rng, x, z) {
  const h = 6.5 + rng() * 3; const lx = (rng() - 0.5) * 2.4; const lz = (rng() - 0.5) * 1.6;
  b.at(x, 0, z, rng() * 6);
  b.tube([[0, 0, 0], [lx * 0.2, h * 0.35, lz * 0.2], [lx * 0.6, h * 0.7, lz * 0.6], [lx, h, lz]], 0.17, '#8d7355', { seg: 7, n: 9 });
  b.cyl(0.2, 0.34, 0.5, '#7d6448', [0, 0.25, 0]);
  for (let i = 0; i < 11; i++) { // pelepah: lembar melengkung berlipat
    const a = i * 0.571 * 1.0 + rng() * 0.2; const len = 2.7 + rng() * 0.7; const up = i % 2 ? 0.75 : 0.25;
    const g = new THREE.PlaneGeometry(1, len, 2, 6); const p = g.attributes.position;
    for (let k = 0; k < p.count; k++) {
      const t = (p.getY(k) + len / 2) / len; const side = p.getX(k) * 2; const wd = 0.42 * Math.sin(Math.min(1, t * 1.25 + 0.12) * PI * 0.86);
      p.setXYZ(k, side * wd, up * len * t - 1.35 * len * 0.62 * t * t - Math.abs(side) * wd * 0.55, len * t * (1 - 0.18 * t));
    }
    g.computeVertexNormals(); g.rotateY(a);
    b.add(g, i % 3 ? '#4f9a3a' : '#6cb045', [lx, h, lz], [0, 0, 0], { sway: 0.9, shade: 0.25 });
  }
  for (let i = 0; i < 5; i++) b.ball(0.17, i % 2 ? '#7fae3f' : '#8a6a3a', [lx + Math.cos(i * 1.3) * 0.25, h - 0.18, lz + Math.sin(i * 1.3) * 0.25], [1, 1.15, 1], { seg: 7, seg2: 6 });
  b.at();
}
export function tree(b, rng, x, z) {
  const h = 2.2 + rng(); b.at(x, 0, z, rng() * 6);
  b.cyl(0.14, 0.24, h, '#6d4c33', [0, h / 2, 0]);
  const c = ['#3f8a37', '#4e9b3e', '#357a35'];
  for (let i = 0; i < 7; i++) b.add(new THREE.IcosahedronGeometry(0.85 + rng() * 0.45, 1), c[i % 3], [Math.cos(i * 2.4) * (i ? 0.8 : 0), h + 0.5 + (i % 3) * 0.5, Math.sin(i * 2.4) * (i ? 0.8 : 0)], [i, i, 0], { sway: 0.35, shade: 0.35 });
  for (let i = 0; i < 6; i++) b.ball(0.12, '#f2a72e', [Math.cos(i) * 1.35, h + 0.4 + (i % 2) * 0.6, Math.sin(i) * 1.35], [0.8, 1.2, 0.8], { seg: 6, seg2: 5, sway: 0.35 });
  b.at();
}
export function banana(b, rng, x, z) {
  b.at(x, 0, z, rng() * 6);
  b.cyl(0.13, 0.19, 1.9, '#9db35b', [0, 0.95, 0]);
  for (let i = 0; i < 7; i++) {
    const len = 1.9; const g = new THREE.PlaneGeometry(0.62, len, 2, 5); const p = g.attributes.position;
    for (let k = 0; k < p.count; k++) { const t = (p.getY(k) + len / 2) / len; const X = p.getX(k) * Math.sin(Math.min(1, t + 0.12) * PI * 0.9); p.setXYZ(k, X, 1.25 * t - 1.35 * t * t - Math.abs(X) * 0.3 + t * 0.35, len * t * 0.85); }
    g.computeVertexNormals(); g.rotateY(i * 0.9); b.add(g, i % 2 ? '#6bb544' : '#5aa23c', [0, 1.85, 0], [0, 0, 0], { sway: 0.7 });
  }
  b.at();
}
export function bush(b, rng, x, z, s = 1) {
  for (let i = 0; i < 3; i++) b.add(new THREE.IcosahedronGeometry((0.35 + rng() * 0.25) * s, 1), ['#4a9440', '#5aa548', '#3d8238'][i], [x + (rng() - 0.5) * 0.8 * s, 0.22 * s, z + (rng() - 0.5) * 0.8 * s], [i, 0, 0], { sway: 0.15, shade: 0.35 });
  if (rng() < 0.5) for (let i = 0; i < 4; i++) b.ball(0.07, ['#ff5c8a', '#ffd23c', '#ffffff'][Math.floor(rng() * 3)], [x + (rng() - 0.5) * 0.9, 0.5 * s, z + (rng() - 0.5) * 0.9], [1, 1, 1], { seg: 5, seg2: 4, sway: 0.15 });
}

function paddy(b, rng, side) { // sawah berpetak dengan pematang
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    const x = side * (9.5 + c * 8.2); const z = -13.3 + r * 13.3; const y = -0.12 + c * 0.22;
    const ripe = rng() < 0.35;
    b.box(7.7, 0.5, 12.7, ripe ? '#8f9a4a' : '#6f9fa0', [x, y - 0.2, z], [0, 0, 0], { shade: 0 });
    for (const [w, d, dx, dz] of [[8.3, 0.5, 0, 6.6], [0.5, 13.3, -4 * side, 0]]) b.box(w, 0.62, d, '#7d8f47', [x + dx, y - 0.1, z + dz]);
    const col = ripe ? ['#d9b84a', '#c9a93e'] : ['#6fbf3f', '#86cc4c'];
    const nx = c === 0 ? 9 : 6; const nz = c === 0 ? 13 : 8;
    for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) {
      // satu rumpun: empat helai daun yang merekah dari pangkal
      const px = x - 3.4 + i * (6.8 / (nx - 1)) + (rng() - 0.5) * 0.2; const pz = z - 5.8 + k * (11.6 / (nz - 1)) + (rng() - 0.5) * 0.2; const a0 = rng() * 3;
      for (let q = 0; q < 4; q++) {
        const g = new THREE.ConeGeometry(0.075, 0.8, 3, 1, true); g.translate(0, 0.4, 0); g.rotateX(0.42); g.rotateY(a0 + q * PI / 2);
        b.add(g, col[(i + k + q) % 2], [px, y, pz], [0, 0, 0], { sway: 0.22, shade: 0.35 });
      }
    }
  }
  b.at(side * 12, 0.1, 3, rng() * 6); person(b, { shirt: '#3f6fb0', pants: '#4a3b30', hat: 'caping' }); // petani
  b.at(side * 17, 0, -7, 0); // gubuk
  for (const s of [-1, 1]) for (const k of [-1, 1]) b.cyl(0.07, 0.07, 2.6, '#8a6a3a', [s * 1.1, 1.3, k * 0.9]);
  b.box(2.5, 0.1, 2.1, '#a8713c', [0, 0.95, 0]); b.add(new THREE.ConeGeometry(2.3, 1.2, 4), '#a08a52', [0, 3.1, 0], [0, PI / 4, 0]);
  b.at();
}

function postRonda(b, x, z, ry) {
  b.at(x, 0, z, ry);
  b.box(3.2, 0.5, 2.6, '#a9a296', [0, 0.25, 0]); b.box(3, 0.9, 0.1, '#e9e3cf', [0, 0.95, -1.1]); for (const s of [-1, 1]) { b.box(0.1, 0.9, 2.2, '#e9e3cf', [s * 1.45, 0.95, 0]); for (const k of [-1, 1]) b.cyl(0.07, 0.07, 2.3, '#23405c', [s * 1.45, 1.6, k * 1.1]); }
  b.add(new THREE.ConeGeometry(2.7, 1.2, 4), '#b65a37', [0, 3.3, 0], [0, PI / 4, 0]); b.sign('ronda', 1.7, 0.62, [0, 2.5, 1.2]);
  b.cyl(0.1, 0.1, 0.7, '#8a5c34', [1.1, 2.1, 0.9], [0, 0, 0.1]); // kentongan
  b.at();
}
function flag(b, x, z) {
  b.rod([x, 0, z], [x, 3.6, z], 0.035, '#e8e4d8');
  b.box(0.95, 0.32, 0.02, '#d8322f', [x + 0.5, 3.35, z], [0, 0, 0], { sway: 0.3, shade: 0 }); b.box(0.95, 0.32, 0.02, '#ffffff', [x + 0.5, 3.03, z], [0, 0, 0], { sway: 0.3, shade: 0 });
}
export function gate(b, cell = 'desa', wall = '#e9e3cf', trim = '#c62828') { // gapura selamat datang membentang di atas jalan
  for (const s of [-1, 1]) {
    b.box(1.1, 4.4, 1.1, wall, [s * 5.3, 2.2, 0]); b.box(1.3, 0.35, 1.3, trim, [s * 5.3, 0.6, 0]); b.box(1.35, 0.3, 1.35, trim, [s * 5.3, 4.45, 0]);
    b.add(new THREE.ConeGeometry(0.95, 1.1, 4), '#b65a37', [s * 5.3, 5.15, 0], [0, PI / 4, 0]);
  }
  b.box(10.4, 0.25, 0.4, trim, [0, 4.1, 0]); b.box(6, 1.75, 0.2, '#ffffff', [0, 5.1, 0], [0, 0, 0], { cell, shade: 0 });
}
export function roadSign(b, cell, x, z) { b.rod([x, 0, z], [x, 2.5, z], 0.045, '#8d9296'); b.box(1.7, 0.62, 0.05, '#ffffff', [x, 2.45, z + 0.05], [0, 0, 0], { cell, shade: 0 }); }

const long = (w, h) => new THREE.BoxGeometry(w, h, CHUNK, 1, 1, 14); // beruas supaya ikut lengkungan jalan
export function base(b, { glow = 1, kerb = '#c9c4b8', lamp = '#fff2c0' } = {}) {
  for (const s of [-1, 1]) {
    b.add(long(0.32, 0.2), kerb, [s * 4.15, 0.06, 0]); // kanstin
    b.add(long(0.55, 0.05), '#5d6f70', [s * 4.6, 0, 0]); b.add(long(0.2, 0.18), '#aaa598', [s * 4.95, 0.04, 0]); // selokan
    for (let i = 0; i < 4; i++) b.box(0.33, 0.21, 1.6, i % 2 ? '#f4f1ea' : '#2b2b2e', [s * 4.15, 0.062, -15 + i * 10]);
  }
  // tiang listrik; kabel tepat sepanjang satu ruas sehingga tersambung terus
  b.cyl(0.1, 0.15, 7.6, '#a39c90', [-5.6, 3.8, 0]); b.box(1.7, 0.1, 0.1, '#6d5a48', [-5.6, 7.1, 0]); b.box(1.2, 0.1, 0.1, '#6d5a48', [-5.6, 6.5, 0]);
  for (const x of [-6.3, -5.6, -4.9]) {
    b.cyl(0.05, 0.05, 0.16, '#e8f0ee', [x, 7.23, 0]);
    for (const k of [-1, 1]) b.tube([[x, 7.3, 0], [x, 6.75, k * 10], [x, 6.55, k * 20]], 0.018, '#26262a', { seg: 3, n: 5 });
  }
  b.cyl(0.24, 0.24, 0.7, '#7d8588', [-5.3, 5.7, 0]); b.rod([-5.6, 6, 0], [-4.4, 6.3, 0], 0.035, '#7d8588'); b.ball(0.16, lamp, [-4.4, 6.25, 0], [1.4, 0.5, 1], { glow });
}

const PLANS = [ // [kiri, kanan]
  ['rumah', 'warung'], ['sawah', 'rumah'], ['warung', 'sawah'], ['rumah', 'kebun'], ['kebun', 'rumah'], ['gapura', 'ronda'], ['sawah', 'sawah'],
];
export function buildChunks() {
  return PLANS.map((plan, i) => {
    const rng = mulberry32(100 + i * 17);
    const b = new Builder();
    base(b);
    plan.forEach((kind, k) => {
      const s = k ? 1 : -1; const ry = -s * PI / 2; // menghadap jalan
      const fill = (n, x0, x1) => { for (let j = 0; j < n; j++) { const x = s * (x0 + rng() * (x1 - x0)); const z = -19 + (j + rng()) * (38 / n); const q = rng(); (q < 0.45 ? palm : q < 0.75 ? tree : banana)(b, rng, x, z); } };
      if (kind === 'rumah') {
        house(b, rng, s * 12.3, -10, ry); house(b, rng, s * 12.3, 9.5, ry); fill(6, 19, 27); palm(b, rng, s * 8.2, 0.2); flag(b, s * 5.9, -4.5);
        b.at(s * 6.8, 0, 15, 0.1); motor(b, '#2a8c8c'); b.at();
        for (let j = 0; j < 9; j++) if (j !== 2 && j !== 6) for (let q = 0; q < 6; q++) b.box(0.06, 0.8, 0.14, '#f7f3ea', [s * 5.9, 0.45, -18 + j * 4.2 + q * 0.42]);
        for (let j = 0; j < 9; j++) if (j !== 2 && j !== 6) b.box(0.05, 0.08, 2.5, '#e6dfd0', [s * 5.94, 0.55, -17 + j * 4.2]);
        chicken(b, s * 7.4, 0, 3, 1); chicken(b, s * 7.9, 0, 2, -1, '#efe9dc');
      } else if (kind === 'warung') {
        shop(b, rng, s * 8.6, -8, ry); house(b, rng, s * 12.8, 9, ry); fill(5, 17, 27); banana(b, rng, s * 8, -15); tree(b, rng, s * 7.4, 0.5);
        b.at(s * 7, 0, 16.5, 0); car(b, '#3c9a6a', true); b.at();
      } else if (kind === 'sawah') { paddy(b, rng, s); palm(b, rng, s * 6.1, -14); palm(b, rng, s * 6, 9); fill(4, 31, 36); } else if (kind === 'kebun') {
        fill(13, 6.6, 26); for (let j = 0; j < 14; j++) bush(b, rng, s * (5.8 + rng() * 9), -19 + j * 2.8, 1.1); b.at(s * 7.6, 0, 3, ry);
        b.box(2.6, 0.7, 1.1, '#a8713c', [0, 0.6, 0]); b.sign('sayur', 2.2, 0.7, [0, 2.2, 0.62]); for (const t of [-1, 1]) b.rod([t * 1.2, 0, 0.55], [t * 1.2, 2.5, 0.55], 0.04, '#8a5c34'); b.box(3, 0.06, 1.9, '#e0a83a', [0, 2.6, 0.1], [0.12, 0, 0]);
        for (let j = 0; j < 14; j++) b.ball(0.15, ['#e4572e', '#4caf50', '#f7b32b', '#7b3f98'][j % 4], [-1 + (j % 7) * 0.33, 1.03, -0.2 + Math.floor(j / 7) * 0.4]); b.at();
      } else if (kind === 'gapura') { gate(b); house(b, rng, s * 12.4, -11, ry); fill(8, 8, 26); flag(b, s * 6.3, 5); flag(b, s * 6.3, 11); } else {
        postRonda(b, s * 8, -8, ry); house(b, rng, s * 12.5, 10, ry); fill(6, 16, 27); banana(b, rng, s * 7, 1);
      }
      for (let j = 0; j < 5; j++) bush(b, rng, s * (5.5 + rng() * 0.6), -17 + j * 8 + rng() * 3, 0.7);
    });
    roadSign(b, ['arah1', 'arah2', 'hati'][i % 3], i % 2 ? 5.5 : -5.4, i % 2 ? 13 : 8);
    return b.build();
  });
}
