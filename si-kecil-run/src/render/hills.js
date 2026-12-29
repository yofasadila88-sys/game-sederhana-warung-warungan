// Area perbukitan: kebun teh, terasering, hutan pinus, curug, dan kampung di lereng.
import * as THREE from 'three';
import { Builder } from './builder.js';
import { mulberry32 } from '../sim/spawner.js';
import { base, bush, gate, house, palm, roadSign, shop, tree, CHUNK } from './village.js';
import { car, person } from './props.js';

const PI = Math.PI;
const ss = (x, a, b) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const edge = (x) => 11 * ss(x, 7, 42) + 5 * ss(x, 38, 62) - 0.1; // tinggi di sambungan ruas: sama untuk semua jenis
const INNER = {
  teh: (x, z) => 12 * ss(x, 6.5, 32) * (0.85 + 0.15 * Math.cos(z / 7)) + 5 * ss(x, 38, 62) - 0.1,
  teras: (x) => edge(x) * 0.75 - 0.3 * ss(x, 7, 9),
  pinus: (x, z) => edge(x) + 1.3 * ss(x, 9, 20) * Math.cos(z / 5),
  curug: (x) => 15 * ss(x, 12.5, 16) + 3 * ss(x, 30, 60) - 0.1,
  kampung: (x) => 12 * ss(x, 19, 44) + 4 * ss(x, 44, 62) - 0.1,
};
const height = (kind, x, z) => { const e = ss(Math.abs(z), 12, 20); return INNER[kind](x, z) * (1 - e) + edge(x) * e; };

/** Lereng di sisi +x; sisi kiri dibuat dengan memutar 180 derajat. */
function slope(b, kind) {
  const nx = 26; const nz = 16; const pos = []; const uv = []; const idx = [];
  for (let i = 0; i <= nx; i++) for (let k = 0; k <= nz; k++) {
    const x = 6.2 + 56 * (i / nx) ** 1.3; const z = -CHUNK / 2 + (k / nz) * CHUNK;
    pos.push(x, height(kind, x, z), z); uv.push(0, 0);
    if (i < nx && k < nz) { const p = i * (nz + 1) + k; idx.push(p, p + 1, p + nz + 1, p + 1, p + nz + 2, p + nz + 1); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const A = new THREE.Color('#7fb352'); const B = new THREE.Color('#5d9a45'); const R = new THREE.Color('#85796a'); const out = new THREE.Color();
  b.add(g, '#ffffff', [0, 0, 0], [0, 0, 0], { shade: 0, paint: (x, y, z) => {
    out.lerpColors(A, B, 0.5 + 0.5 * Math.sin(x * 0.7 + z * 0.35));
    if (kind === 'curug') out.lerp(R, ss(x, 12, 13.5) * (1 - ss(x, 16, 19)) * (1 - ss(Math.abs(z), 11, 17)));
    return out;
  } });
}
function pine(b, rng, x, y, z) {
  const h = 4.5 + rng() * 3.5; const c = ['#2f6b45', '#3a7a4a', '#28603f'][Math.floor(rng() * 3)];
  b.cyl(0.1, 0.19, h * 0.5, '#6b4a33', [x, y + h * 0.22, z], [0, 0, 0], { seg: 6 });
  for (let i = 0; i < 4; i++) b.add(new THREE.ConeGeometry(1.5 - i * 0.32, h * 0.36, 8, 1, true), c, [x, y + h * (0.42 + i * 0.17), z], [0, i, 0], { sway: 0.08 * (i + 1), shade: 0.4 });
}
const tea = new THREE.IcosahedronGeometry(1, 0);

function side(b, rng, kind) { // semua koordinat di sisi +x
  slope(b, kind); const y = (x, z) => height(kind, x, z);
  if (kind === 'teh') {
    for (let r = 0; r < 15; r++) for (let k = 0; k < 20; k++) {
      const x = 7.6 + r * 1.65 + Math.sin(k * 0.5 + r * 0.2) * 0.3; const z = -19 + k * 2;
      if (k % 10 === 5) continue; // jalan setapak
      b.add(tea, ['#4c9a3c', '#58a844', '#428c37'][(r + k) % 3], [x, y(x, z) + 0.18, z], [0, k, 0], { scale: [0.62, 0.52, 1.15], shade: 0.45 });
    }
    for (const [x, z, s] of [[8.4, 1.2, '#c85a8a'], [11.7, -9, '#3f6fb0'], [13.4, 11, '#e08a2c']]) { // pemetik teh
      b.at(b.flip * x, y(x, z), b.flip * z, rng() * 6); person(b, { shirt: s, hat: 'caping', pants: '#4a3b50', skirt: true }); b.ball(0.24, '#b98548', [0, 1.05, -0.28], [1, 1.2, 0.8]); b.turn();
    }
  } else if (kind === 'teras') {
    for (let i = 0; i < 7; i++) {
      const x = 9.4 + i * 4; const top = 0.45 + i * 1.15; const ripe = (i + (b.flip > 0 ? 1 : 0)) % 3 === 0;
      b.box(4.2, top + 1, 33 - i, '#8a6f45', [x, top / 2 - 0.5, 0], [0, 0, 0], { shade: 0.35 });
      b.box(3.7, 0.08, 32.4 - i, ripe ? '#a59a4a' : '#7fb0b0', [x + 0.1, top + 0.01, 0], [0, 0, 0], { shade: 0 }); b.box(0.35, 0.22, 33 - i, '#7fa04a', [x - 1.95, top + 0.05, 0]);
      if (i < 5) for (let r = 0; r < 3; r++) for (let k = 0; k < 17; k++) for (let q = 0; q < 3; q++) {
        const g = new THREE.ConeGeometry(0.1, 0.75, 3, 1, true); g.translate(0, 0.37, 0); g.rotateX(0.4); g.rotateY(q * 2.1 + k);
        b.add(g, ripe ? ['#d9b84a', '#c9a93e'][k % 2] : ['#6fbf3f', '#86cc4c'][k % 2], [x - 1 + r * 1.1, top, -14.4 + k * 1.8 + rng() * 0.3], [0, 0, 0], { sway: 0.2, shade: 0.35 });
      }
    }
    b.at(b.flip * 13.2, 1.6, b.flip * 6, 2); person(b, { shirt: '#c0392b', hat: 'caping', pants: '#4a3b30' }); b.turn();
  } else if (kind === 'pinus') {
    for (let i = 0; i < 26; i++) { const x = 8 + rng() * 30; const z = -19 + (i + rng()) * (38 / 26); pine(b, rng, x, y(x, z), z); }
    for (let i = 0; i < 6; i++) { const x = 7.5 + rng() * 4; const z = -17 + i * 6.5; b.add(new THREE.DodecahedronGeometry(0.4 + rng() * 0.4), '#8b8a84', [x, y(x, z) + 0.1, z], [i, i, 0], { shade: 0.3 }); }
  } else if (kind === 'curug') { // air terjun
    for (let i = 0; i < 16; i++) { const z = -9 + i * 1.2; if (Math.abs(z) > 2.2) b.add(new THREE.DodecahedronGeometry(1.1 + rng() * 0.9), i % 2 ? '#7d7468' : '#94897a', [13 + rng() * 1.6, 1 + rng() * 9, z], [i, i * 2, 0], { shade: 0.35 }); }
    for (let i = 0; i < 9; i++) b.box(0.1, 14, 0.34, i % 2 ? '#ffffff' : '#c9ecf7', [13.1 + (i % 3) * 0.07, 7.3, -1.4 + i * 0.35], [0, 0, -0.1], { sway: 0.12, shade: 0.08, glow: 1.2 });
    b.cyl(3.6, 3.7, 0.25, '#5fb3c4', [11, 0.05, 0], [0, 0, 0], { seg: 22, shade: 0 }); for (let i = 0; i < 9; i++) b.ball(0.5, '#f2fbff', [12.4 + rng() * 0.5, 0.35, -1.9 + i * 0.48], [1, 0.6, 1], { sway: 0.15 });
    for (let i = 0; i < 15; i++) { const a = i * 0.42; b.add(new THREE.DodecahedronGeometry(0.35 + rng() * 0.25), '#8b8a84', [11 + Math.cos(a) * 3.7, 0.15, Math.sin(a) * 3.7], [i, 0, 0]); }
    for (let i = 0; i < 9; i++) { const z = -18 + i * 4.4; if (Math.abs(z) > 5) pine(b, rng, 9 + rng() * 3, y(10, z), z); }
    for (const z of [-3, 2.6]) { b.at(b.flip * 7.3, 0, b.flip * z, b.flip > 0 ? PI / 2 : -PI / 2); person(b, z < 0 ? { shirt: '#ffcf24', pants: '#35506e' } : { shirt: '#8fd0c6', skirt: true, hijab: '#f1efe8', pants: '#5a4fb0' }); b.turn(); }
  } else {
    b.at(b.flip * 12.6, 0, b.flip * -9.5, -b.flip * PI / 2); // rumah dan warung menghadap jalan
    house(b, rng, b.flip * 12.6, b.flip * -9.5, -b.flip * PI / 2); shop(b, rng, b.flip * 9, b.flip * 9, -b.flip * PI / 2); b.turn();
    for (let i = 0; i < 9; i++) { const x = 21 + rng() * 14; const z = -18 + i * 4.3; pine(b, rng, x, y(x, z), z); }
  }
  // pagar pengaman jalan
  for (let i = 0; i < 10; i++) { b.box(0.14, 0.7, 0.14, '#f4f1ea', [5.55, 0.33, -18 + i * 4]); b.box(0.15, 0.16, 0.15, '#d8322f', [5.55, 0.6, -18 + i * 4]); }
  if (kind !== 'kampung') b.add(new THREE.BoxGeometry(0.06, 0.2, CHUNK, 1, 1, 14), '#c4c9cc', [5.45, 0.45, 0]);
}

const PLANS = [['teh', 'teh'], ['teras', 'pinus'], ['pinus', 'teh'], ['kampung', 'teras'], ['teh', 'curug'], ['pinus', 'pinus'], ['teras', 'kampung'], ['curug', 'teras']];
export function buildHills() {
  return PLANS.map((plan, i) => {
    const rng = mulberry32(300 + i * 23); const b = new Builder();
    base(b);
    plan.forEach((kind, k) => {
      b.flip = k ? 1 : -1; b.turn = () => b.at(0, 0, 0, b.flip > 0 ? 0 : PI); b.turn();
      side(b, rng, kind); b.at();
      for (let j = 0; j < 5; j++) bush(b, rng, b.flip * (6.3 + rng() * 0.5), -17 + j * 8 + rng() * 3, 0.7);
    });
    if (i === 5) gate(b, 'bukit', '#8a6a4a', '#2f6b3a');
    if (i === 3) { palm(b, rng, -7.2, 1); tree(b, rng, 7, 16); b.at(-7.2, 0, 17, 0); car(b, '#e9ebee', true); b.at(); }
    roadSign(b, ['pandang', 'teh', 'hati'][i % 3], i % 2 ? 5.3 : -5.3, i % 2 ? 13 : 8);
    return b.build();
  });
}
