import * as THREE from 'three';
import { A } from '../engine/assets'; import { boxes, addBox, resolve, floorY, type Box } from '../engine/collision'; import world from '../data/world.json'; import { damp } from '../engine/char';
import type { RideSpec } from '../engine/clips';
/** Kendaraan kopi: model per tingkat, fisika sederhana, roda/pedal/setang bergerak. */
export interface VSpec extends RideSpec { x0: number; x1: number; z0: number; z1: number; yc: number; wheel: number; len: [number, number]; width: number; }
export const VNAMES = ['', 'sepeda1', 'sepeda2', 'motor', 'roda3', 'truk']; const SP = [0, 4.6, 4.8, 7.4, 6.6, 7.2, 9.2], ACC = [0, 2.6, 2.4, 4.2, 3.2, 3.0, 6.2], TURN = [0, .62, .6, .55, .5, .46, .62];
const F = new THREE.Vector3();
export class Vehicle {
  root = new THREE.Group(); level = 0; spec!: VSpec; name = ''; ry = 0; v = 0; steer = 0; crank = 0; roll = 0; lean = 0; ridden = false; /** pengaruh keausan: laju, tarikan, rem */ kv = 1; ka = 1; kb = 1; private bx: Box[] = []; private parts: Record<string, THREE.Object3D | undefined> = {}; models: Record<string, THREE.Object3D> = {};
  constructor(scene: THREE.Scene, lib = 'kendaraan', names = VNAMES.slice(1)) { for (const n of names) { const o = A.m[lib].getObjectByName(n)!; o.removeFromParent(); o.position.set(0, 0, 0); this.models[n] = o; } scene.add(this.root); for (let i = 0; i < 5; i++) this.bx.push(addBox({ x0: 0, z0: 0, x1: 0, z1: 0, y0: 0, y1: 1.5, off: true, id: 'kendaraan', soft: true })); }
  setLevel(l: number, up: Record<string, number>) { this.use(VNAMES[Math.max(1, l)], l, up); }
  protected use(name: string, l: number, up: Record<string, number>) { this.root.clear(); this.level = l; this.name = name; const m = this.models[this.name]; this.root.add(m); this.spec = (world.vehicles as any)[this.name]; for (const k of ['steer', 'wf', 'wl', 'wr', 'crank', 'pl', 'pr', 'wfl', 'wfr', 'wfsteerl', 'wfsteerr']) this.parts[k] = m.getObjectByName(`${this.name}_${k}`); this.deco(up); this.sync(); }
  deco(up: Record<string, number>) { const m = this.models[this.name]; for (const [k, u, lv] of [['grinder', 'grinder', 1], ['mesin1', 'mesin', 1], ['mesin2', 'mesin', 2], ['hias1', 'hias', 1], ['hias2', 'hias', 2]] as [string, string, number][]) { const o = m.getObjectByName(`${this.name}_${k}`); if (o) o.visible = k.startsWith('mesin') ? (up[u] ?? 0) === lv : (up[u] ?? 0) >= lv; } }
  place(x: number, z: number, ry: number) { this.root.position.set(x, floorY(x, z), z); this.ry = ry; this.v = 0; this.steer = 0; this.sync(); }
  /** ruang lokal kendaraan → dunia */
  at(x: number, y: number, z: number, out = new THREE.Vector3()) { const c = Math.cos(this.ry), s = Math.sin(this.ry); return out.set(this.root.position.x + x * c + z * s, this.root.position.y + y, this.root.position.z - x * s + z * c); }
  sync() { this.root.rotation.set(0, this.ry, 0); const s = this.spec, n = this.bx.length, w = s.width * .82; const L0 = s.len[0] + w * .7, L1 = s.len[1] - w * .7; this.bx.forEach((b, i) => { this.at(0, 0, L0 + (L1 - L0) * i / (n - 1), F); b.x0 = F.x - w; b.x1 = F.x + w; b.z0 = F.z - w; b.z1 = F.z + w; b.y0 = F.y; b.y1 = F.y + 1.6; b.off = this.ridden || !this.root.visible; }); }
  private spin(d: number) { const p = this.parts, a = d / this.spec.wheel; for (const k of ['wf', 'wl', 'wr', 'wfl', 'wfr']) { const o = p[k]; if (o) o.rotation.x += a; } if (this.spec.pedal) { this.crank += a * .52; if (p.crank) p.crank.rotation.x = this.crank; for (const k of ['pl', 'pr']) if (p[k]) p[k]!.rotation.x = -this.crank; } }
  /** gerak sinematik mengikuti jarak tempuh */
  glide(d: number, steer = 0) { this.spin(d); this.steer = steer; this.applySteer(); }
  private applySteer() { const p = this.parts; if (p.steer) p.steer.rotation.y = this.steer; if (p.wfsteerl) p.wfsteerl.rotation.y = this.steer; if (p.wfsteerr) p.wfsteerr.rotation.y = this.steer; }
  drive(dt: number, sx: number, sy: number, boost: boolean) {
    const l = this.level, mx = SP[l] * this.kv * (boost ? 1.25 : 1) * (sy < 0 ? .3 : 1), tgt = sy * mx; const br = this.v * sy < 0; this.v += THREE.MathUtils.clamp(tgt - this.v, -dt * (br ? 9 * this.kb : sy ? ACC[l] * this.ka : 2.2), dt * (br ? 9 * this.kb : ACC[l] * this.ka)); if (!sy && Math.abs(this.v) < .05) this.v = 0;
    const st = -sx * TURN[l] / (1 + Math.abs(this.v) * .11); this.steer = damp(this.steer, st, 7, dt); const wb = this.spec.len[1] - this.spec.len[0] > 4 ? 2.6 : 1.7; this.ry += this.v * Math.tan(this.steer) / wb * dt; const P = this.root.position, d = this.v * dt; P.x += Math.sin(this.ry) * d; P.z += Math.cos(this.ry) * d; let hit = 0;
    const r = this.spec.width * .78, a = this.spec.len[0] + r, b = this.spec.len[1] - r; for (const z of [b, (a + b) / 2, a]) { this.at(0, 0, z, F); const [nx, nz, h] = resolve(F.x, F.z, r, 0); if (h) { const dx = nx - F.x, dz = nz - F.z; P.x += dx; P.z += dz; const lx = Math.cos(this.ry) * dx - Math.sin(this.ry) * dz; this.ry += THREE.MathUtils.clamp(lx * z * .5, -.03, .03); hit = Math.max(hit, Math.hypot(dx, dz)); } }
    if (hit > .001) this.v *= Math.max(0, 1 - hit * 14); P.y = damp(P.y, floorY(P.x, P.z), 10, dt); this.spin(d); this.lean = damp(this.lean, this.spec.inside || l === 4 ? 0 : this.steer * Math.abs(this.v) * (l === 6 ? .085 : .055), 6, dt); this.applySteer(); this.root.rotation.set(0, this.ry, 0); this.root.rotation.z = -this.lean * .6; return hit > .02;
  }
  /** cari titik turun yang bebas di samping kendaraan */
  exit(): [number, number] { const s = this.spec, w = s.width + .42; for (const [x, z] of [[-w, s.seat[2]], [w, s.seat[2]], [-w, s.seat[2] - 1], [w, s.seat[2] - 1], [0, s.len[1] + .5], [0, s.len[0] - .5]] as [number, number][]) { this.at(x, 0, z, F); const [nx, nz] = resolve(F.x, F.z, .28, 0); if (Math.hypot(nx - F.x, nz - F.z) < .12) return [nx, nz]; } this.at(-w, 0, 0, F); return [F.x, F.z]; }
  touch(b: Box) { return this.bx.includes(b); }
}
/** Motor supermoto pribadi Egi: tidak membawa gerobak, hanya untuk jalan-jalan dan urusan keliling kampung. */
export class Moto extends Vehicle {
  private stand?: THREE.Object3D; private pool: THREE.Mesh; private lampM: THREE.MeshStandardMaterial | null = null;
  constructor(scene: THREE.Scene) {
    super(scene, 'crf', ['crf']); const m = this.models.crf; m.scale.setScalar((world.vehicles as any).crf.k); this.stand = m.getObjectByName('crf_standar');
    m.traverse(o => { const x = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined; if (x?.name === 'crf_lampu') { this.lampM = x; x.emissive.set('#fff1d6'); x.emissiveMap = x.map; x.emissiveIntensity = .15; } });
    const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d')!, d = g.createRadialGradient(32, 92, 2, 32, 74, 60); d.addColorStop(0, '#fff'); d.addColorStop(.35, '#8a8068'); d.addColorStop(1, '#000'); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = d; g.fillRect(0, 0, 64, 128); const ed = g.createLinearGradient(0, 0, 64, 0); ed.addColorStop(0, '#000'); ed.addColorStop(.35, '#fff'); ed.addColorStop(.65, '#fff'); ed.addColorStop(1, '#000'); g.globalCompositeOperation = 'multiply'; g.fillStyle = ed; g.fillRect(0, 0, 64, 128);
    this.pool = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 7.5).rotateX(-Math.PI / 2).rotateY(Math.PI), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: .42, color: '#ffe9bf', fog: false })); this.pool.position.set(0, .05, 4.4); this.pool.visible = false; this.use('crf', 6, {}); this.root.add(this.pool); this.root.visible = false; this.sync();
  }
  /** lampu depan: menyala saat dikendarai; cahaya di jalan hanya saat gelap */
  lamp(on: boolean, dark: boolean) { if (this.lampM) this.lampM.emissiveIntensity = on ? 1.6 : .15; this.pool.visible = on && dark; }
  /** saat diparkir: standar turun dan motor rebah sedikit ke kiri */
  sync() { super.sync(); if (this.stand) this.stand.rotation.x = this.ridden ? 1.42 : 0; if (!this.ridden) this.root.rotation.z = -.055; }
}
export { boxes };
