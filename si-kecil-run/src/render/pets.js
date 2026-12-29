// Hewan peliharaan yang ikut berlari di samping pemain. Bentuknya menghadap +z.
import * as THREE from 'three';
import { make } from './props.js';
import { tuyul } from './spooky.js';

const PI = Math.PI; const { damp } = THREE.MathUtils;
const eyes = (b, x, y, z, r = 0.035) => { for (const s of [-1, 1]) { b.ball(r * 1.35, '#ffffff', [s * x, y, z]); b.ball(r, '#1a1210', [s * x, y, z + r * 0.75]); b.ball(r * 0.3, '#ffffff', [s * x + r * 0.3, y + r * 0.4, z + r * 1.7]); } };
const O = '#f08a2a'; const P = '#fff3df';
// kaki: [posisi] yang diayunkan bergantian; ekor digoyangkan
const LOOK = {
  kucing: {
    k: 1.0, badan: (b) => {
      b.ball(0.17, O, [0, 0.33, -0.02], [0.85, 0.9, 1.55], { seg: 14 }); b.ball(0.12, P, [0, 0.27, 0.1], [0.85, 0.8, 1.2]); for (let i = 0; i < 4; i++) b.torus(0.145, 0.017, '#c9601a', [0, 0.35, -0.18 + i * 0.1], [0, 0, 0], { arc: PI, seg: 10, scale: [1, 1.02, 1] });
      b.ball(0.17, O, [0, 0.56, 0.24], [1.08, 0.95, 0.95], { seg: 16, seg2: 12 }); b.ball(0.085, P, [0, 0.51, 0.36], [1.2, 0.8, 0.8]); b.ball(0.02, '#e2677a', [0, 0.545, 0.43]); eyes(b, 0.075, 0.59, 0.36);
      for (const s of [-1, 1]) { b.add(new THREE.ConeGeometry(0.065, 0.13, 4), O, [s * 0.105, 0.73, 0.22], [0, PI / 4, -s * 0.2]); b.add(new THREE.ConeGeometry(0.035, 0.08, 4), '#ffb8b8', [s * 0.105, 0.72, 0.25], [0, PI / 4, -s * 0.2]); for (const y of [0.52, 0.55]) b.rod([s * 0.08, y, 0.38], [s * 0.24, y + 0.02, 0.36], 0.004, '#ffffff', { seg: 3 }); }
      b.torus(0.115, 0.02, '#2563b8', [0, 0.44, 0.17], [PI / 2 - 0.5, 0, 0]); b.ball(0.03, '#ffd23c', [0, 0.39, 0.29]);
    }, kaki: [[-0.08, 0.13], [0.08, 0.13], [-0.08, -0.18], [0.08, -0.18]], kakiB: (b) => { b.cyl(0.035, 0.03, 0.24, O, [0, -0.11, 0]); b.ball(0.042, P, [0, -0.22, 0.015], [1, 0.6, 1.3]); }, pangkal: 0.24,
    ekor: (b) => b.tube([[0, 0, 0], [0, 0.12, -0.13], [0, 0.32, -0.15], [0, 0.42, -0.05]], 0.032, O, { seg: 7 }), pEkor: [0, 0.38, -0.25],
  },
  ayam: {
    k: 1.02, badan: (b) => {
      b.ball(0.17, '#c23a1e', [0, 0.36, 0], [0.8, 0.95, 1.25], { seg: 14 }); b.ball(0.13, '#e8862a', [0, 0.45, 0.13], [0.8, 1.2, 0.85]); b.ball(0.09, '#e8862a', [0, 0.62, 0.17], [0.95, 1, 1], { seg: 14 });
      b.add(new THREE.ConeGeometry(0.03, 0.09, 6), '#ffd23c', [0, 0.61, 0.29], [PI / 2, 0, 0]); for (let i = 0; i < 3; i++) b.ball(0.04, '#e0202a', [0, 0.72, 0.21 - i * 0.055], [0.5, 1.1 - i * 0.1, 0.9]); b.ball(0.032, '#e0202a', [0, 0.54, 0.25], [0.6, 1.3, 0.8]); eyes(b, 0.06, 0.64, 0.22, 0.02);
      for (const s of [-1, 1]) b.ball(0.12, '#8a2414', [s * 0.13, 0.38, -0.03], [0.35, 0.75, 1.25]);
    }, kaki: [[-0.065, 0], [0.065, 0]], kakiB: (b) => { b.cyl(0.015, 0.015, 0.2, '#ffc21f', [0, -0.1, 0]); for (const a of [-0.5, 0, 0.5]) b.rod([0, -0.19, 0], [Math.sin(a) * 0.08, -0.2, Math.cos(a) * 0.08], 0.012, '#ffc21f', { seg: 4 }); }, pangkal: 0.21,
    ekor: (b) => { for (let i = 0; i < 6; i++) b.tube([[0, 0, 0], [(i - 2.5) * 0.02, 0.16 + i * 0.02, -0.08], [(i - 2.5) * 0.045, 0.2 + i * 0.01, -0.2 - i * 0.015], [(i - 2.5) * 0.05, 0.06, -0.3]], 0.022, ['#1f4a3f', '#2f6f58', '#17343a'][i % 3], { seg: 4, n: 7 }); }, pEkor: [0, 0.42, -0.15],
  },
  monyet: {
    k: 0.86, badan: (b) => {
      const C = '#8a5a34'; const M = '#f0c79a'; b.ball(0.16, C, [0, 0.4, 0], [0.9, 1.15, 0.85], { seg: 14 }); b.ball(0.12, M, [0, 0.38, 0.07], [0.85, 1.1, 0.7]); b.ball(0.18, C, [0, 0.72, 0.03], [1.05, 0.98, 0.95], { seg: 16, seg2: 12 }); for (const s of [-1, 1]) { b.ball(0.07, C, [s * 0.2, 0.73, 0.01], [0.6, 1, 1]); b.ball(0.045, M, [s * 0.215, 0.73, 0.035], [0.6, 1, 0.8]); b.ball(0.085, M, [s * 0.06, 0.755, 0.14], [1, 1, 0.6]); }
      b.ball(0.1, M, [0, 0.66, 0.16], [1.15, 0.75, 0.75]); eyes(b, 0.06, 0.765, 0.185); b.torus(0.045, 0.009, '#8c4038', [0, 0.665, 0.235], [0, 0, PI], { arc: PI, seg: 8 }); b.cyl(0.13, 0.15, 0.1, '#d8322f', [0, 0.89, 0.02], [0.05, 0, 0], { seg: 16 }); b.ball(0.035, '#ffd23c', [0, 0.95, 0.02]); // topi kecil
      for (const s of [-1, 1]) { b.rod([s * 0.13, 0.5, 0], [s * 0.24, 0.36, 0.1], 0.035, C); b.ball(0.042, M, [s * 0.25, 0.34, 0.11]); } b.tube([[0.24, 0.32, 0.12], [0.3, 0.38, 0.17], [0.28, 0.47, 0.2]], 0.026, '#ffd83c', { n: 5 });
    }, kaki: [[-0.08, 0], [0.08, 0]], kakiB: (b) => { b.cyl(0.045, 0.036, 0.26, '#8a5a34', [0, -0.12, 0]); b.ball(0.05, '#f0c79a', [0, -0.24, 0.03], [0.9, 0.5, 1.5]); }, pangkal: 0.26,
    ekor: (b) => b.tube([[0, 0, 0], [0, -0.04, -0.17], [0, 0.18, -0.3], [0, 0.32, -0.2], [0, 0.24, -0.13]], 0.024, '#8a5a34', { seg: 6 }), pEkor: [0, 0.3, -0.12],
  },
  tuyul: { k: 0.72, badan: (b) => { // versi ramah: tersenyum, pipi merah, dasi kupu-kupu
    tuyul(b, true); for (const s of [-1, 1]) { b.ball(0.035, '#f0a09a', [s * 0.15, 0.93, 0.17], [1, 0.7, 0.5]); b.add(new THREE.ConeGeometry(0.06, 0.12, 4), '#e23b32', [s * 0.06, 0.74, 0.17], [0, 0, s * PI / 2]); }
    b.torus(0.07, 0.013, '#3a1a16', [0, 0.915, 0.215], [0, 0, PI], { arc: PI, seg: 10 }); b.ball(0.032, '#ffe14d', [0, 0.74, 0.19]); b.box(0.045, 0.035, 0.02, '#ffffff', [0.02, 0.862, 0.225]);
  }, kaki: [] },
};

const TOP = { kucing: [0, 0.705, 0.22], ayam: [0, 0.7, 0.12], monyet: [0, 0.94, 0.02], tuyul: [0, 1.17, 0] };

export class PetView {
  constructor(scene, mat) { this.scene = scene; this.mat = mat; this.sets = {}; this.t = 0; this.x = 0.8; this.y = 0; this.z = 0; this.lari = 0; this.side = 1; this.log = []; }
  model(id) {
    if (this.sets[id]) return this.sets[id];
    const L = LOOK[id]; const g = new THREE.Group(); const m = (f) => { const x = new THREE.Mesh(f.isBufferGeometry ? f : make(f), this.mat); x.castShadow = true; g.add(x); return x; };
    m(L.badan); const legs = []; if (L.kaki.length) { const geo = make(L.kakiB); for (const [x, z] of L.kaki) { const k = m(geo); k.position.set(x, L.pangkal, z); legs.push(k); } }
    let tail; if (L.ekor) { tail = m(L.ekor); tail.position.set(...L.pEkor); }
    g.scale.setScalar(L.k); g.userData = { legs, tail }; g.visible = false; this.scene.add(g); return (this.sets[id] = g);
  }
  /** Hewan level tertinggi memakai mahkota. */
  crown(id, on) {
    const g = this.model(id); let c = g.userData.crown; if (!c && !on) return;
    if (!c) { c = g.userData.crown = new THREE.Mesh(make((b) => { b.cyl(0.075, 0.068, 0.05, '#ffc21f', [0, 0.025, 0], [0, 0, 0], { seg: 12, glow: 1.3 }); for (let i = 0; i < 5; i++) { const a = i * PI * 0.4; b.add(new THREE.ConeGeometry(0.026, 0.07, 5), '#ffd23c', [Math.sin(a) * 0.06, 0.08, Math.cos(a) * 0.06], [0, 0, 0], { glow: 1.3 }); b.ball(0.012, '#e0202a', [Math.sin(a + 0.6) * 0.075, 0.028, Math.cos(a + 0.6) * 0.075], [1, 1, 1], { seg: 6, seg2: 4 }); } }), this.mat); c.position.set(...TOP[id]); g.add(c); }
    c.visible = on;
  }
  set(id) { if (this.id === id) return; if (this.g) this.g.visible = false; this.id = id; this.g = id ? this.model(id) : null; }
  /** Berlari menyambar uang di (x, ahead). */
  dash(x, ahead) { this.go = { x, z: -Math.min(3.2, ahead), t: 0.32 }; }
  hop() { this.lompat = 0.5; }
  update(dt, { phase, root, sim, tall }) {
    const { g } = this; if (!g) return;
    this.t += dt; const run = phase === 'run'; const live = run || phase === 'paused' || phase === 'ending';
    g.visible = !(phase === 'over' && sim?.cause === 'fall') || root.position.z > 0;
    const p = root.position;
    if (live) { if (p.x > 1.3) this.side = -1; else if (p.x < -1.3) this.side = 1; } else this.side = 1;
    let tx = p.x + this.side * (live ? 0.85 : tall ? 0.5 : 0.72); let tz = live ? 0.25 : tall ? p.z + 0.45 : p.z - 0.25; let k = 9;
    if (this.go && (this.go.t -= dt) > 0 && run) { tx = this.go.x; tz = this.go.z; k = 20; } else this.go = null;
    this.x = damp(this.x, tx, k, dt); this.z = damp(this.z, tz, k, dt);
    // meniru lompatan pemain sedikit terlambat
    this.lompat = Math.max(0, (this.lompat ?? 0) - dt); const target = run ? Math.max(0, sim.p.y) : 0; this.y = damp(this.y, target, 16, dt);
    this.lari = damp(this.lari, run ? 1 : 0, 8, dt);
    const w = this.t * (run ? 17 : 2.4); const idle = 1 - this.lari;
    g.position.set(this.x, Math.max(0, this.y) + Math.abs(Math.sin(w)) * 0.07 * this.lari + Math.sin((this.lompat / 0.5) * PI) * 0.45, this.z);
    const lean = THREE.MathUtils.clamp((tx - this.x) * 0.35, -0.5, 0.5);
    g.rotation.set(Math.sin(w * 2) * 0.05 * this.lari, root.rotation.y - (live ? lean : 0.35), Math.sin(this.t * 1.7) * 0.03 * idle);
    const { legs, tail } = g.userData; legs.forEach((l, i) => { l.rotation.x = Math.sin(w + (legs.length === 4 ? [0, PI, PI, 0][i] : i * PI)) * 0.85 * this.lari; });
    if (tail) { tail.rotation.y = Math.sin(this.t * (run ? 9 : 2.6)) * 0.35; tail.rotation.x = -0.25 * this.lari; }
  }
}
