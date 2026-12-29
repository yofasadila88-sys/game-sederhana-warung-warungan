// Hiasan event musiman di sepanjang jalan, dan barang yang dikumpulkan. Dipasang di atas area mana pun.
import * as THREE from 'three';
import { make } from './props.js';

const PI = Math.PI;
const ON = { glow: 2.2, shade: 0 };
const EMAS = '#ffd23c'; const MERAH = '#d8322f'; const PUTIH = '#fffaf0';

/** Tali di atas jalan; titik(i, x, y) dipanggil di sepanjang lengkungannya. */
function tali(b, n, titik, y = 6.1, turun = 0.8) {
  const P = (t) => [-4.9 + 9.8 * t, y - Math.sin(t * PI) * turun, 0];
  b.tube([P(0), P(0.25), P(0.5), P(0.75), P(1)], 0.018, '#4a3b2a', { seg: 4 });
  for (let i = 1; i < n; i++) { const [x, Y] = P(i / n); titik(i, x, Y); }
}
function tiang(b, color, h = 6.2) { for (const s of [-1, 1]) { b.cyl(0.07, 0.09, h, color, [s * 4.9, h / 2, 0]); b.ball(0.13, EMAS, [s * 4.9, h + 0.08, 0]); } }
function spanduk(b, cell, y = 5.3) { for (const s of [1, -1]) b.sign(cell, 6.4, 1.6, [0, y, s * 0.04], [0, s > 0 ? 0 : PI, 0]); for (const s of [-1, 1]) b.rod([s * 3.2, y + 0.7, 0], [s * 4.9, y + 0.9, 0], 0.014, '#4a3b2a'); }

function lentera(b, x, y, z, s, c) {
  b.cyl(0.2 * s, 0.13 * s, 0.4 * s, c, [x, y, z], [0, 0, 0], { ...ON, seg: 6 });
  b.cyl(0.03 * s, 0.24 * s, 0.2 * s, EMAS, [x, y + 0.3 * s, z], [0, 0, 0], { seg: 6 }); b.cyl(0.2 * s, 0.11 * s, 0.09 * s, EMAS, [x, y - 0.24 * s, z], [0, 0, 0], { seg: 6 });
  for (let i = 0; i < 6; i++) { const a = i * PI / 3; b.rod([x + Math.sin(a) * 0.13 * s, y - 0.2 * s, z + Math.cos(a) * 0.13 * s], [x + Math.sin(a) * 0.2 * s, y + 0.2 * s, z + Math.cos(a) * 0.2 * s], 0.014 * s, EMAS, { seg: 4 }); }
  b.torus(0.06 * s, 0.014 * s, EMAS, [x, y + 0.45 * s, z], [0, 0, 0], { seg: 10, tube: 4 });
}
function bentuk(titik, dalam = 0.1) { const s = new THREE.Shape(); titik.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); return new THREE.ExtrudeGeometry(s, { depth: dalam, bevelEnabled: false }).translate(0, 0, -dalam / 2); }
const BINTANG = bentuk(Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 0.42 : 1; const a = i * PI / 5; return [Math.sin(a) * r, Math.cos(a) * r]; }), 0.24);
const SABIT = bentuk([...Array.from({ length: 19 }, (_, i) => { const a = 0.65 + i * (2 * PI - 1.3) / 18; return [Math.cos(a), Math.sin(a)]; }), ...Array.from({ length: 17 }, (_, i) => { const a = -0.95 - i * (2 * PI - 1.9) / 16; return [0.32 + Math.cos(a) * 0.78, Math.sin(a) * 0.78]; })], 0.2);
const bulanBintang = (b, x, y, z, s) => { b.add(SABIT, EMAS, [x, y, z], [0, 0, 0.3], { ...ON, scale: [s, s, s] }); b.add(BINTANG, EMAS, [x + 0.48 * s, y + 0.1 * s, z], [0, 0, 0], { ...ON, scale: [s * 0.32, s * 0.32, s * 0.32] }); };

function ketupat(b, x, y, z, s) { // anyaman janur dua warna
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const u = (i - 1.5) * 0.135 * s; const v = (j - 1.5) * 0.135 * s; b.box(0.14 * s, 0.14 * s, 0.2 * s, (i + j) % 2 ? '#8ecb3c' : '#d9e86a', [x + (u - v) * 0.707, y + (u + v) * 0.707, z], [0, 0, PI / 4], { shade: 0 }); }
  for (const k of [-0.12, 0, 0.12]) b.box(0.035 * s, 0.34 * s, 0.02 * s, '#c9dc58', [x + k * s, y - 0.52 * s, z], [0, 0, k * 1.6], { sway: 0.3 });
  b.rod([x, y + 0.36 * s, z], [x, y + 0.62 * s, z], 0.012 * s, '#c9dc58', { seg: 4 });
}
function janur(b, s) { // batang bambu melengkung dengan juntaian janur
  const X = s * 5; const p = [[X, 0, 0], [X, 2.6, 0], [X - s * 0.25, 4.4, 0], [X - s * 1.1, 5.4, 0], [X - s * 1.9, 5.2, 0]];
  b.tube(p, 0.055, '#c9b04a', { n: 14, seg: 6 });
  for (let i = 0; i < 9; i++) { const t = 1.3 + i * 0.45; const k = Math.min(1, Math.max(0, (t - 2.6) / 2.6)); for (const q of [-1, 1]) b.box(0.05, 0.7, 0.02, i % 2 ? '#e4ea7a' : '#a8d048', [X - s * k * k * 1.3 + q * 0.14, t, 0.03], [0, 0, q * 0.6], { sway: 0.25 }); }
  ketupat(b, X - s * 1.9, 4.5, 0, 1.1); b.rod([X - s * 1.9, 5.2, 0], [X - s * 1.9, 5.1, 0], 0.02, '#c9b04a');
}
function bedug(b, x) {
  b.cyl(0.62, 0.62, 1.5, '#8a3f22', [x, 1.35, 0], [PI / 2, 0, 0], { seg: 18 });
  for (const s of [-1, 1]) { b.cyl(0.6, 0.6, 0.04, '#f3e3bd', [x, 1.35, s * 0.76], [PI / 2, 0, 0], { seg: 18, shade: 0 }); b.torus(0.62, 0.045, EMAS, [x, 1.35, s * 0.73], [0, 0, 0], { seg: 20 }); b.rod([x - 0.6, 0, s * 0.5], [x + 0.35, 1.15, s * 0.5], 0.07, '#5a2f1a'); b.rod([x + 0.6, 0, s * 0.5], [x - 0.35, 1.15, s * 0.5], 0.07, '#5a2f1a'); }
}
const kibar = (b, x, y, z, w, h, s) => { b.box(w, h / 2, 0.03, MERAH, [x + s * w / 2, y + h / 4, z], [0, 0, 0], { sway: 0.3, shade: 0 }); b.box(w, h / 2, 0.03, PUTIH, [x + s * w / 2, y - h / 4, z], [0, 0, 0], { sway: 0.3, shade: 0 }); };
function umbul(b, s) { // umbul-umbul bambu melengkung
  const X = s * 5; b.tube([[X, 0, 0], [X, 3, 0], [X - s * 0.2, 4.6, 0], [X - s * 0.9, 5.6, 0]], 0.045, '#c9b04a', { n: 12, seg: 6 });
  for (let i = 0; i < 7; i++) b.box(0.62 - i * 0.03, 0.5, 0.03, i % 2 ? PUTIH : MERAH, [X - s * (0.33 + (i > 4 ? (i - 4) * 0.13 : 0)), 1.5 + i * 0.5, 0], [0, 0, 0], { sway: 0.22, shade: 0 });
}
function pinang(b, x) { // panjat pinang
  b.cyl(0.11, 0.15, 6.6, '#a8794a', [x, 3.3, 0]); b.torus(0.85, 0.05, MERAH, [x, 6.2, 0], [PI / 2, 0, 0], { seg: 20 }); for (let i = 0; i < 3; i++) { const a = i * PI / 3; b.rod([x - Math.cos(a) * 0.85, 6.2, -Math.sin(a) * 0.85], [x + Math.cos(a) * 0.85, 6.2, Math.sin(a) * 0.85], 0.025, PUTIH); }
  for (let i = 0; i < 6; i++) { const a = i * PI / 3; const X = x + Math.cos(a) * 0.85; const Z = Math.sin(a) * 0.85; b.rod([X, 6.2, Z], [X, 5.85, Z], 0.01, '#4a3b2a', { seg: 4 }); const c = ['#2f8fd8', EMAS, '#35a86a', '#ff7ad0', '#ff8a3c', '#8a4ad0'][i]; if (i % 2) b.ball(0.2, c, [X, 5.65, Z]); else b.box(0.34, 0.34, 0.34, c, [X, 5.66, Z], [0, a, 0]); }
  kibar(b, x, 7, 0, 0.8, 0.52, 1); b.cyl(0.03, 0.03, 0.8, PUTIH, [x, 6.95, 0]);
}

// atas: melintang di atas jalan; pinggir: berselang-seling di antara gapura; barang: yang dikumpulkan
const HIAS = {
  ramadan: () => ({
    atas: make((b) => { tiang(b, '#3a7a5a'); tali(b, 10, (i, x, y) => (i % 2 ? lentera(b, x, y - 0.5, 0, 0.9, ['#ff8a3c', '#49c98a', '#5aa8ff', '#ff6a8a', '#ffd23c'][i >> 1]) : b.add(BINTANG, EMAS, [x, y - 0.22, 0], [0, 0, 0], { ...ON, scale: [0.17, 0.17, 0.17] })), 7, 0.6); spanduk(b, 'puasa', 5.2); }),
    pinggir: [1, 0].map((k) => make((b) => { for (const s of [-1, 1]) { b.cyl(0.05, 0.08, 3.6, '#2f6a4e', [s * 4.95, 1.8, 0]); if ((s > 0) === !!k) bulanBintang(b, s * 4.95, 4.15, 0, 0.5); else { b.rod([s * 4.95, 3.5, 0], [s * 4.35, 3.5, 0], 0.03, '#2f6a4e'); lentera(b, s * 4.35, 2.95, 0, 1.25, k ? '#ff8a3c' : '#49c98a'); } } })),
    barang: make((b) => lentera(b, 0, -0.05, 0, 1.15, '#ff8a3c')),
  }),
  lebaran: () => ({
    atas: make((b) => { tiang(b, '#c9b04a'); tali(b, 10, (i, x, y) => ketupat(b, x, y - 0.62, 0, i % 2 ? 0.95 : 0.7), 7.2, 0.5); spanduk(b, 'raya', 5.05); }),
    pinggir: [1, -1].map((s) => make((b) => { janur(b, s); bedug(b, -s * 5.3); })),
    barang: make((b) => ketupat(b, 0, 0, 0, 1)),
  }),
  agustus: () => ({
    atas: make((b) => { tiang(b, PUTIH); const segi = bentuk([[-0.3, 0], [0.3, 0], [0, -0.62]], 0.03); tali(b, 15, (i, x, y) => b.add(segi, i % 2 ? MERAH : PUTIH, [x, y, 0], [0, 0, 0], { sway: 0.15, shade: 0 }), 6.9, 0.6); spanduk(b, 'merdeka', 5.2); }),
    pinggir: [1, -1].map((s) => make((b) => { umbul(b, s); if (s > 0) pinang(b, -5.4); else { b.cyl(0.05, 0.06, 5.2, '#f2f2f2', [5, 2.6, 0]); b.ball(0.1, EMAS, [5, 5.25, 0]); kibar(b, 5, 4.6, 0, 1.3, 0.86, 1); } })),
    barang: make((b) => { b.cyl(0.025, 0.03, 0.95, EMAS, [-0.3, 0, 0]); b.ball(0.055, EMAS, [-0.3, 0.5, 0]); kibar(b, -0.29, 0.2, 0, 0.66, 0.46, 1); }),
  }),
};
const JARAK = 34;

export class Hias {
  constructor(scene, mat) { this.scene = scene; this.mat = mat; this.sets = {}; this.id = null; this.list = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(undefined, mat); m.castShadow = true; m.visible = false; scene.add(m); return m; }); }
  set(id) { return HIAS[id] ? (this.sets[id] ??= HIAS[id]()) : null; }
  use(id) { this.now = this.set(id); this.id = this.now ? id : null; }
  update(dist) {
    if (!this.now) { for (const m of this.list) m.visible = false; return; }
    const n0 = Math.ceil((dist - 40) / JARAK);
    this.list.forEach((m, i) => { const n = n0 + i; m.visible = true; m.geometry = ((n % 3) + 3) % 3 === 1 ? this.now.atas : this.now.pinggir[((n % 2) + 2) % 2]; m.position.z = dist - n * JARAK - 4; });
  }
}
