// Bos tiap area, benda yang mereka lempar, kendaraan sementara, dan hujan.
import * as THREE from 'three';
import { make, motor } from './props.js';
import { laneX } from '../sim/config.js';

const PI = Math.PI;
const damp = THREE.MathUtils.damp;
const FIRE = { glow: 4, shade: 0 };
const rock = (b, r, c, p, rot = [0, 0, 0], o = {}) => b.add(new THREE.DodecahedronGeometry(r), c, p, rot, { shade: 0.4, ...o });

// ---------- bos ----------
function truk(b) { // dilihat dari belakang: bak penuh barang, digambar seperti truk pantura
  b.rbox(2.3, 0.3, 5.6, 0.06, '#3a3d42', [0, 0.75, -1.4]);
  b.box(2.4, 1.2, 4.0, '#e8a020', [0, 1.55, -0.7]); b.box(2.2, 0.06, 3.8, '#6b4526', [0, 2.13, -0.7]);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) b.box(0.05, 0.9, 0.7, ['#d42a2a', '#2563b8'][i % 2], [s * 1.21, 1.55, -2.2 + i * 1]);
  b.box(2.44, 0.12, 0.1, '#d42a2a', [0, 2.15, 1.32]); b.box(2.44, 0.12, 0.1, '#d42a2a', [0, 0.98, 1.32]);
  b.sign('truk', 2.2, 1.02, [0, 1.56, 1.32]);
  b.rbox(2.25, 1.9, 1.5, 0.16, '#d42a2a', [0, 1.75, -3.6]); b.box(1.8, 0.6, 0.04, '#24404f', [0, 2.2, -2.83]);
  for (const s of [-1, 1]) {
    for (const z of [-3.5, 0.2, 0.95]) { b.cyl(0.5, 0.5, 0.42, '#1d1d20', [s * 0.95, 0.5, z], [0, 0, PI / 2], { seg: 18, shade: 0 }); b.cyl(0.26, 0.26, 0.44, '#c9ced3', [s * 0.95, 0.5, z], [0, 0, PI / 2], { seg: 12, shade: 0 }); }
    b.box(0.36, 0.16, 0.06, '#ff3b2a', [s * 0.95, 0.76, 1.42], [0, 0, 0], FIRE); b.box(0.2, 0.16, 0.06, '#ffb02a', [s * 0.62, 0.76, 1.42], [0, 0, 0], FIRE); b.box(0.5, 0.4, 0.03, '#17181b', [s * 0.95, 0.42, 1.4]);
  }
  for (const [x, y, z, s] of [[-0.6, 2.5, 0.6, 0.7], [0.3, 2.5, 0.5, 0.75], [-0.1, 3.1, 0.3, 0.6], [0.7, 2.45, -0.5, 0.65], [-0.5, 2.5, -1, 0.75]]) { b.rbox(s, s, s, 0.03, '#a8713c', [x, y, z], [0, x, 0]); b.box(s + 0.03, 0.08, s + 0.03, '#d6a062', [x, y, z], [0, x, 0]); }
  b.ball(0.42, '#e3d3ab', [0.75, 2.5, 0.75], [1, 0.8, 0.8]);
}
function batu(b) {
  rock(b, 1.95, '#8d8678', [0, 0, 0]); for (let i = 0; i < 12; i++) { const a = i * 2.4; const y = 1 - (i / 11) * 2; const k = Math.sqrt(1 - y * y); rock(b, 0.55 + (i % 3) * 0.16, ['#a0988a', '#7a7468', '#958c7c'][i % 3], [Math.cos(a) * k * 1.5, y * 1.5, Math.sin(a) * k * 1.5], [i, i * 2, 0]); if (i % 2) b.ball(0.5, '#5fa548', [Math.cos(a) * k * 1.82, y * 1.82, Math.sin(a) * k * 1.82], [1, 0.6, 0.8]); }
}
const BULU = '#3a2a22';
function genderuwo(b) { // menghadap pemain (+z)
  for (const s of [-1, 1]) { b.cyl(0.36, 0.28, 1.1, BULU, [s * 0.45, 0.6, 0], [0, 0, 0], { seg: 12, shade: 0.4 }); b.ball(0.34, '#2a1d18', [s * 0.45, 0.14, 0.15], [1, 0.5, 1.4]); }
  b.ball(0.95, BULU, [0, 1.75, 0], [1.05, 1.05, 0.8], { seg: 18, glow: 1.5, shade: 0.4 }); b.ball(0.62, '#6b4a38', [0, 1.65, 0.32], [1, 1.1, 0.8], { seg: 14, glow: 1.4 });
  b.ball(0.9, BULU, [0, 2.4, -0.05], [1.35, 0.6, 0.8], { seg: 16, glow: 1.5 });
  b.ball(0.52, BULU, [0, 3.0, 0.12], [1, 1.05, 0.95], { seg: 16, glow: 1.6 }); b.ball(0.4, '#7a5542', [0, 2.92, 0.32], [1, 0.95, 0.75], { seg: 14, glow: 1.5 });
  for (const s of [-1, 1]) {
    b.ball(0.12, '#ffdf3a', [s * 0.18, 3.06, 0.58], [1.1, 0.85, 0.5], FIRE); b.ball(0.05, '#b3120c', [s * 0.17, 3.05, 0.64]); b.box(0.28, 0.08, 0.1, '#1a100c', [s * 0.18, 3.2, 0.58], [0, 0, s * 0.35]);
    b.add(new THREE.ConeGeometry(0.06, 0.24, 6), '#f4ecd2', [s * 0.15, 2.8, 0.62]); b.add(new THREE.ConeGeometry(0.1, 0.34, 6), '#cbb68a', [s * 0.34, 3.5, 0.1], [0, 0, -s * 0.4]);
  }
  b.box(0.42, 0.09, 0.08, '#2a0d0a', [0, 2.7, 0.6]);
  for (let i = 0; i < 16; i++) { const a = i * 0.8; b.add(new THREE.ConeGeometry(0.16, 0.5, 5), i % 2 ? '#2a1d18' : '#4a372c', [Math.cos(a) * 0.95, 1.5 + (i % 5) * 0.28, Math.sin(a) * 0.62], [PI, 0, Math.cos(a) * 0.3], { glow: 1.4 }); }
}
function lengan(b) { b.rod([0, 0, 0], [0.12, -0.75, 0.1], 0.26, BULU, { glow: 1.5 }); b.rod([0.12, -0.75, 0.1], [0.1, -1.4, 0.35], 0.21, '#4a372c', { glow: 1.5 }); b.ball(0.27, '#7a5542', [0.1, -1.5, 0.4], [1, 0.9, 1], { glow: 1.4 }); for (let i = -1; i < 2; i++) b.add(new THREE.ConeGeometry(0.05, 0.22, 5), '#f4ecd2', [0.1 + i * 0.13, -1.72, 0.5], [PI, 0, 0]); }

/** Benda lemparan per area; ukurannya mengikuti lemparan (rendah) dan hantaman (tinggi) di OBSTACLES. */
export const thrownVariants = () => ({
  desa: {
    lemparan: [make((b) => { for (const s of [-1, 1]) { b.rbox(0.66, 0.6, 0.66, 0.03, '#a8713c', [s * 0.38, 0.31, 0], [0, s * 0.12, 0]); b.box(0.7, 0.08, 0.7, '#d6a062', [s * 0.38, 0.5, 0], [0, s * 0.12, 0]); } b.ball(0.26, '#e3d3ab', [0, 0.66, 0], [1.4, 0.6, 1]); }),
      make((b) => { for (const s of [-1, 1]) { b.torus(0.3, 0.13, '#1d1d20', [s * 0.4, 0.14, 0], [PI / 2, 0, 0]); b.torus(0.3, 0.13, '#2a2a2e', [s * 0.4, 0.4, 0], [PI / 2, 0, 0]); } b.torus(0.3, 0.13, '#1d1d20', [0, 0.66, 0], [PI / 2, 0, 0]); })],
    hantaman: [make((b) => { for (const s of [-1, 1]) { b.cyl(0.38, 0.38, 1.05, s > 0 ? '#2563b8' : '#d42a2a', [s * 0.4, 0.53, 0], [0, 0, 0], { seg: 18 }); for (const y of [0.05, 0.36, 0.7, 1.02]) b.torus(0.385, 0.025, '#ffffff', [s * 0.4, y, 0], [PI / 2, 0, 0]); } b.cyl(0.36, 0.36, 0.55, '#ffcf24', [0, 1.33, 0], [0, 0, 0], { seg: 18 }); }),
      make((b) => { b.rbox(1.5, 1.6, 1.15, 0.05, '#a8713c', [0, 0.8, 0]); for (const y of [0.1, 0.8, 1.5]) b.box(1.56, 0.12, 1.21, '#d6a062', [0, y, 0]); b.box(0.9, 0.35, 0.02, '#ffffff', [0, 1.15, 0.62], [0, 0, 0], { cell: 'caution' }); })],
  },
  bukit: {
    lemparan: [make((b) => { rock(b, 0.42, '#8d8678', [-0.38, 0.36, 0]); rock(b, 0.36, '#a0988a', [0.42, 0.3, 0.05], [1, 0, 0]); rock(b, 0.24, '#7a7468', [0.03, 0.62, 0], [0, 1, 0]); })],
    hantaman: [make((b) => { rock(b, 0.84, '#8d8678', [0, 0.78, 0], [0.3, 0.5, 0]); rock(b, 0.4, '#a0988a', [0.5, 0.35, 0.35]); rock(b, 0.36, '#7a7468', [-0.55, 0.3, 0.3], [1, 1, 0]); b.ball(0.42, '#5fa548', [-0.1, 1.45, 0], [1.2, 0.35, 1]); })],
  },
  horor: {
    lemparan: [make((b) => { b.cyl(0.27, 0.32, 1.5, '#6b5a4e', [0, 0.32, 0], [0, 0, PI / 2], { seg: 9, glow: 1.4 }); b.rod([0.3, 0.45, 0], [0.55, 0.82, 0.1], 0.06, '#6b5a4e', { glow: 1.4 }); b.rod([-0.3, 0.45, 0], [-0.45, 0.78, -0.1], 0.05, '#6b5a4e', { glow: 1.4 }); for (const s of [-1, 1]) b.cyl(0.24, 0.24, 0.02, '#c9a77a', [s * 0.76, 0.32, 0], [0, 0, PI / 2], { seg: 9, glow: 1.5 }); })],
    hantaman: [make((b) => { b.ball(0.5, '#ff7a1a', [0, 0.55, 0], [1.3, 1, 1], { seg: 14, glow: 2.4, shade: 0 }); b.ball(0.34, '#ffe35a', [0, 0.5, 0.3], [1.2, 1, 0.8], FIRE); for (let i = 0; i < 9; i++) { const a = i * 0.7; b.add(new THREE.ConeGeometry(0.24, 0.9 - (i % 3) * 0.16, 7), i % 2 ? '#ff4a1a' : '#ffb02a', [Math.cos(a) * 0.42, 1.1, Math.sin(a) * 0.3], [0, 0, -Math.cos(a) * 0.25], { glow: 2.6, shade: 0 }); } })],
  },
});

// ---------- kendaraan (menghadap +z, seperti karakter) ----------
function odong(b) {
  b.rbox(1.5, 0.42, 2.3, 0.16, '#ff5a8a', [0, 0.45, -0.1]); b.box(1.54, 0.09, 2.2, '#ffe14d', [0, 0.52, -0.1]);
  b.rbox(1.0, 0.12, 0.6, 0.05, '#2563b8', [0, 0.7, -0.05]); b.rbox(1.2, 0.5, 0.14, 0.06, '#2f9e6b', [0, 0.72, -1.0]);
  b.ball(0.42, '#ffd23c', [0, 1.02, 0.95], [1, 1, 0.95], { seg: 18 }); b.cyl(0.26, 0.4, 0.4, '#ffd23c', [0, 0.7, 0.9]); b.ball(0.2, '#ff8a1f', [0, 0.95, 1.36], [1.3, 0.45, 1]); // kepala bebek
  for (const s of [-1, 1]) {
    b.ball(0.1, '#ffffff', [s * 0.17, 1.14, 1.26]); b.ball(0.055, '#111111', [s * 0.17, 1.14, 1.35]); b.ball(0.3, '#ffb81f', [s * 0.8, 0.62, -0.2], [0.3, 0.7, 1.5]);
    for (const z of [-0.8, 0.65]) { b.cyl(0.27, 0.27, 0.16, '#1d1d20', [s * 0.72, 0.27, z], [0, 0, PI / 2], { seg: 16, shade: 0 }); b.cyl(0.15, 0.15, 0.18, '#ffe14d', [s * 0.72, 0.27, z], [0, 0, PI / 2], { seg: 12, shade: 0 }); }
    for (let i = 0; i < 6; i++) b.ball(0.05, ['#ff3b2a', '#ffe14d', '#49e06b', '#3ab6ff'][i % 4], [s * 0.77, 0.52, -1.05 + i * 0.36], [1, 1, 1], FIRE);
    b.rod([s * 0.66, 0.9, -1.05], [s * 0.66, 1.75, -1.15], 0.02, '#c9ced3'); b.box(0.02, 0.2, 0.32, s > 0 ? '#ff3b2a' : '#3ab6ff', [s * 0.66, 1.62, -1.3], [0, 0, 0], { sway: 0.5 });
  }
  for (let i = 0; i < 5; i++) b.ball(0.06, ['#ff3b2a', '#ffe14d', '#49e06b'][i % 3], [-0.5 + i * 0.25, 0.86, -1.08], [1, 1, 1], FIRE);
}
export const RIDE_LOOK = { odong: { build: odong, seat: 0.62, z: 0 }, bebek: { build: (b) => motor(b, '#e23b32'), seat: 0.7, z: -0.34 } };
export const rideGeometries = () => Object.fromEntries(Object.entries(RIDE_LOOK).map(([k, v]) => [k, make(v.build)]));

/** Menggerakkan bos: masuk dari kejauhan, zig-zag ke jalur yang akan ia lempari, lalu kabur. */
export class BossView {
  constructor(scene, mat) {
    this.scene = scene; this.mat = mat; this.x = 0; this.gap = 0; this.out = 0; this.sets = {}; this.swing = 0;
  }
  model(id) {
    if (this.sets[id]) return this.sets[id];
    const g = new THREE.Group(); const m = (geo) => { const x = new THREE.Mesh(geo, this.mat); x.castShadow = true; g.add(x); return x; };
    g.userData.body = m(make({ desa: truk, bukit: batu, horor: genderuwo }[id]));
    if (id === 'horor') { const a = make(lengan); g.userData.arms = [1, -1].map((s) => { const x = m(a); x.position.set(s * 1.05, 2.45, 0.1); x.scale.x = s; return x; }); }
    g.scale.setScalar({ desa: 1.3, bukit: 1.35, horor: 1.7 }[id]); this.scene.add(g); return (this.sets[id] = g);
  }
  update(dt, sim, t) {
    const b = sim?.boss;
    if (!b || sim.over) { for (const k in this.sets) this.sets[k].visible = false; this.on = false; return; }
    const g = this.model(b.area);
    if (!this.on) { this.on = true; this.gap = 55; this.out = 0; this.x = 0; for (const k in this.sets) this.sets[k].visible = false; }
    g.visible = true;
    this.gap = damp(this.gap, 0, 2.4, dt);
    const at = sim.dist + b.lead;
    const next = sim.obstacles.find((o) => o.def.drop && !o.dead && o.s0 > at);
    if (at > b.s1 || (!next && at > b.s1 - 30)) this.out += dt; // selesai: kabur ke pinggir
    this.x = damp(this.x, next ? next.x : laneX(1), 5, dt);
    this.swing = Math.max(0, this.swing - dt * 3);
    if (next && next.s0 - at < 5) this.swing = 1;
    const k = this.out * this.out * 9; const { body, arms } = g.userData;
    g.position.set(this.x + k, 0, -b.lead - this.gap - this.out * 10);
    g.rotation.set(0, 0, 0);
    if (b.area === 'desa') { g.rotation.z = Math.sin(t * 5) * 0.045 - this.out * 0.12; g.rotation.y = Math.sin(t * 2.3) * 0.1 - Math.min(0.9, this.out); g.position.y = Math.abs(Math.sin(t * 11)) * 0.05; } else if (b.area === 'bukit') { g.position.y = 2.6 + Math.abs(Math.sin(t * 4)) * 0.35; body.rotation.x -= dt * sim.speed / 2.6; body.rotation.z = -this.out * 2; } else {
      g.position.y = Math.abs(Math.sin(t * 5)) * 0.4; g.rotation.z = Math.sin(t * 5) * 0.07;
      arms.forEach((a, i) => { a.rotation.x = -0.4 - Math.sin(this.swing * PI) * 2.4 + Math.sin(t * 5 + i * PI) * 0.4; a.rotation.z = (i ? -1 : 1) * 0.25; });
    }
  }
}

/** Garis-garis hujan di sekitar pemain. */
export class Rain {
  constructor(scene, n = 420) {
    this.n = n; const g = new THREE.BufferGeometry();
    this.p = new Float32Array(n * 6); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3));
    this.s = Array.from({ length: n }, () => [(Math.random() - 0.5) * 22, Math.random() * 11, 5 - Math.random() * 34]);
    this.m = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#dcecff', transparent: true, opacity: 0, depthWrite: false, fog: false }));
    this.m.frustumCulled = false; this.m.visible = false; scene.add(this.m);
  }
  update(dt, k, speed) {
    this.m.visible = k > 0.02; if (!this.m.visible) return;
    this.m.material.opacity = 0.5 * k;
    const lean = speed * 0.022;
    this.s.forEach((s, i) => {
      s[1] -= dt * 24; s[2] += dt * speed; if (s[1] < 0) s[1] += 11; if (s[2] > 5) s[2] -= 34;
      this.p.set([s[0], s[1], s[2], s[0], s[1] + 0.75, s[2] - lean], i * 6);
    });
    this.m.geometry.attributes.position.needsUpdate = true;
  }
}
