import * as THREE from 'three';
import { A, loadBarat } from '../engine/assets'; import { addBox, boxes, ROOMS, type Box } from '../engine/collision'; import { buildNav } from '../engine/nav'; import { material, TERANG } from '../engine/materials'; import { make } from '../engine/signs'; import { layarKaraoke, papanUsaha, spanduk, type Lirik } from '../engine/merek'; import { PT, pt, type Seat } from './village'; import { damp } from '../engine/char'; import { G } from '../systems/ctx'; import world from '../data/world.json';
/** Kawasan bisnis di barat jalan raya: gedung, pintu otomatis, lalu lintas, isi ruko, dan layar karaoke. Modelnya dimuat di latar. */
type V3 = [number, number, number]; interface Isi { colliders: number[][]; points: Record<string, [number, number, number, number]>; }
const ISI = (world as unknown as { isi: Record<string, Isi> }).isi;
/** gedung: titik tengah, jari-jari isi terlihat, dan batas ruangannya */
export const GEDUNG: Record<string, { c: [number, number]; r: number[]; ceil: number }> = { alfa: { c: [-63, -12.7], r: [-68.4, -17.4, -57.6, -8.1], ceil: 3.6 }, indo: { c: [-76.5, -12.7], r: [-81.9, -17.4, -71.1, -8.1], ceil: 3.6 }, super: { c: [-96, -15], r: [-106.9, -21.9, -85.1, -8.1], ceil: 4.7 }, karaoke: { c: [-119.5, -13], r: [-129.4, -21.9, -109.6, -8.1], ceil: 3.8 }, warteg: { c: [-61, 22.5], r: [-64.9, 19.1, -57.1, 25.9], ceil: 3.2 }, kafe: { c: [-71, 23.5], r: [-75.4, 19.1, -66.6, 27.9], ceil: 3.5 }, roti: { c: [-81, 23], r: [-84.7, 19.1, -77.3, 26.9], ceil: 3.4 }, ruko: { c: [-103, 23.5], r: [], ceil: 3.4 } };
export const UNIT = ['ruko2', 'ruko3', 'ruko4', 'ruko5', 'lapakb0', 'lapakb1']; const T = new THREE.Vector3();
const WARNA = ['#d9dce0', '#1d1f23', '#8f1a1f', '#23477c', '#f3f3ef', '#6e7277', '#b98a2f', '#2e5b46'];
interface Mobil { o: THREE.Object3D; z: number; v: number; vm: number; dir: 1 | -1; len: number; box: Box; roda: THREE.Object3D[]; }
interface Geser { L: THREE.Object3D; R: THREE.Object3D; l0: THREE.Vector3; r0: THREE.Vector3; ax: THREE.Vector3; w: number; k: number; x: number; z: number; n: string; bunyi: boolean; }
export class Barat {
  group = new THREE.Group(); siap = false; private ext: THREE.Object3D[] = []; private dalam: { n: string; o: THREE.Object3D[] }[] = []; geser: Geser[] = []; gulung: { o: THREE.Object3D; k: number; want: number; y: number; n: string; box: Box }[] = []; mobil: Mobil[] = []; private isi: Record<string, { k: string; o: THREE.Object3D; b: Box[] }> = {}; private papan: Record<string, { m: THREE.MeshStandardMaterial; k: string; o: THREE.Mesh }> = {}; lirik: Lirik | null = null; private lt = 0; private t = 0; orang: () => { x: number; z: number }[] = () => []; /** pintu yang boleh terbuka otomatis (jam buka) */ buka: (n: string) => boolean = () => true;
  constructor(public scene: THREE.Scene) {
    this.group.name = 'kawasan'; this.group.visible = false; scene.add(this.group);
    for (const n in GEDUNG) if (GEDUNG[n].r.length) ROOMS.push({ id: 'k_' + n, b: GEDUNG[n].r, ceil: GEDUNG[n].ceil }); for (let k = 0; k < 6; k++) ROOMS.push({ id: 'k_ruko' + k, b: [-92.9 - 5 * k, 19.1, -88.1 - 5 * k, 27.1], ceil: 3.4 });
    // tempat duduk kawasan: dipakai pelanggan dan Egi, tidak dipakai warga yang sekadar bersantai
    for (const n in PT) if (/_duduk\d|kar_sofa|halte\d/.test(n)) { const p = PT[n]; G.vil.seats.push({ x: p[0], z: p[2], y: 0, ry: p[3], used: null, kind: 'kawasan', id: n }); }
    for (const [, , x, z, ry] of PARKIR) { const c = Math.abs(Math.sin(ry)) > .5; addBox({ x0: x - (c ? 2 : .8), x1: x + (c ? 2 : .8), z0: z - (c ? .8 : 2), z1: z + (c ? .8 : 2), y0: 0, y1: 1.25 }); } for (const [, x, z] of MOTOR) addBox({ x0: x - .3, x1: x + .3, z0: z - .85, z1: z + .85, y0: 0, y1: 1.1 });
    for (let k = 0; k < 6; k++) { const p = pt(`ruko${k}_pusat`); this.gulung.push({ o: new THREE.Object3D(), k: 0, want: 0, y: .15, n: 'ruko' + k, box: addBox({ x0: p[0] - 2.1, x1: p[0] + 2.1, z0: 18.95, z1: 19.15, y0: 0, y1: 2.9, soft: true, id: 'gulung' }) }); } buildNav();
  }
  seat(id: string): Seat { return G.vil.seats.find(s => s.id === id)!; }
  async muat() {
    if (this.siap) return; await loadBarat(); if (this.siap) return; const g = this.group; const peta: Record<string, THREE.Object3D[]> = {};
    for (const f of ['barat', 'barat2']) for (const o of [...A.m[f].children]) {
      g.add(o); const n = o.name, m = /^(ext|int|prod|kaca)_(\w+)$/.exec(n); if (m) { if (m[1] === 'ext' || m[2] === 'lapak') this.ext.push(o); else (peta[m[2]] ??= []).push(o); if (m[1] === 'int' || m[1] === 'prod') this.terangi(o); if (m[1] === 'prod' || m[1] === 'kaca') o.traverse(q => { q.castShadow = false; }); continue; }
      const gs = /^geser_(\w+)_L$/.exec(n); if (gs) { const q = pt('geser_' + gs[1]); this.geser.push({ L: o, R: null as unknown as THREE.Object3D, l0: o.position.clone(), r0: new THREE.Vector3(), ax: new THREE.Vector3(Math.cos(q[3]), 0, -Math.sin(q[3])), w: ({ super: 1.55, karaoke: 1.45 } as Record<string, number>)[gs[1]] ?? .95, k: 0, x: q[0], z: q[2], n: gs[1], bunyi: false }); (peta[gs[1]] ??= []).push(o); }
      const gr = /^geser_(\w+)_R$/.exec(n); if (gr) o.userData.gr = gr[1];
      const gl = /^gulung_(\d)$/.exec(n); if (gl) { const q = this.gulung[+gl[1]]; q.o = o; q.y = o.position.y; }
      if (n.startsWith('door_')) { const id = n, x = o.position.x, z = o.position.z, s = z > 10 ? -1 : 1, w = id === 'door_kafe' || id === 'door_roti' ? 1.14 : 1.05, xa = Math.min(x, x + s * w); G.vil.doors.push({ id, o, open: 0, want: false, base: o.rotation.y, arah: 1.62, auto: 0, x: x + s * w / 2, z, box: addBox({ x0: xa, x1: xa + w, z0: z - .06, z1: z + .06, y0: .15, y1: 2.3, soft: true, id }) }); }
    }
    for (const o of g.children) if (o.userData.gr) { const q = this.geser.find(x => x.n === o.userData.gr)!; q.R = o; q.r0.copy(o.position); peta[q.n].push(o); }
    for (const n in peta) this.dalam.push({ n, o: peta[n] }); this.kendaraan(); this.papanUnit(); g.updateMatrixWorld(true); this.siap = true; for (const u of UNIT) { const w = this.isi[u]; if (w) { const k = w.k; delete this.isi[u]; this.pasang(u, k); } } for (const f of this.tunggu.splice(0)) f();
  }
  /** bahan di dalam ruangan punya salinan yang ikut terang oleh lampu ruangan, tanpa menambah lampu sungguhan */
  private lit: Record<string, THREE.MeshStandardMaterial> = {}; private terangi(o: THREE.Object3D) { o.traverse(q => { const x = q as THREE.Mesh; if (!x.isMesh) return; const m = x.material as THREE.MeshStandardMaterial, n = m.name; if (!m.isMeshStandardMaterial || n in TERANG || m.emissive.getHex() || m.transparent || this.lit[n] === m) return; x.material = this.lit[n] ??= (() => { const c = m.clone(); c.name = n; c.onBeforeCompile = m.onBeforeCompile; c.emissive.copy(c.color); c.emissiveMap = c.map; c.emissiveIntensity = this.li; return c; })(); }); } private li = .1;
  private tunggu: (() => void)[] = []; saat(f: () => void) { if (this.siap) f(); else this.tunggu.push(f); }
  private warnai(o: THREE.Object3D, c: string) { const m = material('cat_mobil').clone(); m.color.set(c); m.name = 'cat_mobil_v'; o.traverse(q => { const x = q as THREE.Mesh; if (x.isMesh && (x.material as THREE.Material).name === 'cat_mobil') x.material = m; }); return o; }
  private kendaraan() {
    const L = A.m.mobil, buat = (n: string, c: string) => this.warnai(L.getObjectByName(n)!.clone(true), WARNA[+c]); for (const [n, c, x, z, ry] of PARKIR) { const o = buat(n, String(c)); o.position.set(x, 0, z); o.rotation.y = ry; this.group.add(o); }
    for (const [c, x, z, ry] of MOTOR) { const o = buat('motor_matic', String(c)); o.position.set(x, 0, z); o.rotation.set(0, ry, -.07); this.group.add(o); }
    const J: [string, number][] = [['mobil_mpv', 0], ['mobil_angkot', 0], ['mobil_kecil', 2], ['mobil_bak', 4], ['mobil_sedan', 3], ['mobil_mpv', 5], ['mobil_kecil', 6]]; J.forEach(([n, c], i) => { const o = buat(n, String(c)), dir = i % 2 ? -1 : 1; this.group.add(o); this.mobil.push({ o, z: -70 + i * 27, v: 7, vm: 6.5 + (i * 37 % 10) / 4, dir, len: 2.2, roda: [], box: addBox({ x0: 0, x1: 0, z0: 0, z1: 0, y0: 0, y1: 1.5, soft: true, id: 'mobil' }) }); });
  }
  /** lalu lintas jalan raya: jalur kiri, menjaga jarak, dan berhenti bila ada yang menyeberang */
  private lalin(dt: number) {
    const O = this.orang(); for (const m of this.mobil) {
      const x = m.dir > 0 ? -44.6 : -49.4; let jarak = 60; for (const n of this.mobil) if (n !== m && n.dir === m.dir) { const d = (n.z - m.z) * m.dir; if (d > 0) jarak = Math.min(jarak, d - 5.2); }
      for (const p of O) { if (p.x < -52.4 || p.x > -41.6) continue; const d = (p.z - m.z) * m.dir - 2.4, zebra = p.z > 2.4 && p.z < 9.6; if (d > -.4 && (Math.abs(p.x - x) < 1.9 || zebra)) jarak = Math.min(jarak, zebra ? Math.min(d, ((m.dir > 0 ? 1.7 : 10.3) - m.z) * m.dir - 2.3 > 0 ? ((m.dir > 0 ? 1.7 : 10.3) - m.z) * m.dir - 2.3 : d) - .2 : d - 1); }
      const tgt = jarak < .3 ? 0 : Math.min(m.vm, Math.sqrt(2 * 3.4 * Math.max(0, jarak))); m.v += THREE.MathUtils.clamp(tgt - m.v, -8 * dt, 2.2 * dt); if (m.v < .05 && tgt === 0) m.v = 0; m.z += m.v * m.dir * dt; if (m.z * m.dir > 88) { let z = -86 * m.dir; for (const n of this.mobil) if (n !== m && n.dir === m.dir && Math.abs(n.z - z) < 14) z = (n.z * m.dir - 16) * m.dir; m.z = z; }
      m.o.position.set(x, Math.sin(this.t * 9 + m.vm) * .006 * Math.min(1, m.v), m.z); m.o.rotation.y = m.dir > 0 ? 0 : Math.PI; const b = m.box; b.x0 = x - .85; b.x1 = x + .85; b.z0 = m.z - 2.1; b.z1 = m.z + 2.1;
    }
  }
  /** mobil terdekat dan kecepatannya, untuk suara lalu lintas */
  bising(x: number, z: number) { let k = 0; for (const m of this.mobil) k = Math.max(k, Math.max(0, 1 - Math.hypot(m.o.position.x - x, m.z - z) / 26) * (.25 + m.v / 9)); return k; }
  /** papan nama dan spanduk tiap unit yang bisa dimiliki */
  private papanUnit() { for (const u of UNIT) { const p = pt(u + '_papan'), lap = u.startsWith('lapak'), w = lap ? 3 : 4.36, h = lap ? .5 : .8, m = new THREE.MeshStandardMaterial({ roughness: .6 }), q = new THREE.PlaneGeometry(w, h), uv = q.getAttribute('uv') as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i)); const o = new THREE.Mesh(q, m); o.position.set(p[0], p[1], p[2]); o.rotation.y = p[3]; if (lap) { const b = new THREE.Mesh(new THREE.BoxGeometry(w + .08, h + .08, .04), material('cat_hitam')); b.position.z = -.025; o.add(b); } o.name = 'papan_' + u; this.group.add(o); this.papan[u] = { m, k: '', o }; } }
  tulis(u: string, a: string, b: string, warna: string | null) { this.saat(() => { const p = this.papan[u], k = [a, b, warna].join('|'); if (p.k === k) return; p.k = k; p.m.map?.dispose(); p.m.map = make(872, 160, warna ? papanUsaha(a, b, warna) : spanduk(a, b)); p.m.emissive.set('#fff'); p.m.emissiveMap = p.m.map; p.m.emissiveIntensity = .15; p.m.needsUpdate = true; }); }
  /** titik kegiatan di dalam unit, setelah diputar menghadap jalan */
  titik(u: string, n: string): [number, number, number, number] { const w = this.isi[u], c = pt(u + '_pusat'), q = w && ISI[w.k].points[n]; if (!q) return [c[0], .15, c[2], Math.PI]; let r = q[3] + Math.PI; if (r > Math.PI) r -= 2 * Math.PI; return [c[0] - q[0], q[1], c[2] - q[2], r]; }
  ada(u: string, n: string) { const w = this.isi[u]; return !!w && !!ISI[w.k].points[n]; }
  /** isi unit dengan perabot konsep k, atau kosongkan */
  pasang(u: string, k: string | null) {
    const L = this.isi[u]; if (L?.k === k || (!L && !k)) return; if (L) { L.o.removeFromParent(); for (const b of L.b) { const i = boxes.indexOf(b); if (i >= 0) boxes.splice(i, 1); } G.vil.seats = G.vil.seats.filter(s => !s.id?.startsWith(u + '_i')); delete this.isi[u]; }
    if (k) { const c = pt(u + '_pusat'), o = new THREE.Group(); o.position.set(c[0], 0, c[2]); o.rotation.y = Math.PI; if (this.siap) for (const n of ['isi_', 'isip_', 'isik_']) { const q = A.m.isi.getObjectByName(n + k); if (q) { const z = q.clone(true); this.terangi(z); if (n !== 'isi_') z.traverse(y => { y.castShadow = false; }); o.add(z); } } this.group.add(o); o.updateMatrixWorld(true); const b = ISI[k].colliders.map(([x0, z0, x1, z1, y0, y1]) => addBox({ x0: c[0] - x1, x1: c[0] - x0, z0: c[2] - z1, z1: c[2] - z0, y0, y1 })); this.isi[u] = { k, o, b }; for (const n in ISI[k].points) if (n.startsWith('duduk')) { const p = this.titik(u, n); G.vil.seats.push({ x: p[0], z: p[2], y: 0, ry: p[3], used: null, kind: 'kawasan', id: `${u}_i${n}` }); } }
    buildNav();
  }
  update(dt: number, focus: THREE.Vector3, low: boolean, night: number) {
    if (!this.siap) { if (focus.x < 20) void this.muat().catch(() => { }); return; } this.t += dt; const vis = focus.x < (low ? -8 : 14); this.group.visible = vis; const P = this.orang();
    for (const d of this.dalam) { const c = GEDUNG[d.n]?.c ?? [0, 0], on = vis && Math.hypot(focus.x - c[0], focus.z - c[1]) < (d.n === 'ruko' ? 34 : low ? 20 : 30); for (const o of d.o) o.visible = on; } for (const u in this.isi) { const c = pt(u + '_pusat'); this.isi[u].o.visible = vis && Math.hypot(focus.x - c[0], focus.z - c[2]) < (low ? 18 : 28); }
    for (const g of this.geser) { let near = false; if (this.buka(g.n)) for (const p of P) if (Math.abs(p.x - g.x) < 1.5 && Math.abs(p.z - g.z) < 1.9) { near = true; break; } if (near && !g.bunyi) { g.bunyi = true; this.onPintu(g.n, Math.hypot(focus.x - g.x, focus.z - g.z)); } if (!near) g.bunyi = false; const k = damp(g.k, near ? 1 : 0, near ? 5 : 3, dt); if (Math.abs(k - g.k) > 1e-4) { g.k = k; g.L.position.copy(g.l0).addScaledVector(g.ax, -g.w * k * .96); g.R.position.copy(g.r0).addScaledVector(g.ax, g.w * k * .96); } }
    for (const q of this.gulung) { if (Math.abs(q.k - q.want) > .001) { q.k += THREE.MathUtils.clamp(q.want - q.k, -dt * .7, dt * .7); q.o.scale.y = Math.max(.05, 1 - q.k * .96); q.o.position.y = q.y + 2.8 * (1 - q.o.scale.y); } q.box.off = q.k > .7; }
    if (vis) this.lalin(dt); if (Math.abs(night - this.nl) > .02) { this.nl = night; G.vil.nt.value = night; this.li = .1 + night * .5; for (const n in this.lit) this.lit[n].emissiveIntensity = this.li; for (const n in TERANG) { const m = this.sm[n] ??= material(n); m.emissiveIntensity = TERANG[n] * (n.startsWith('sign') || n.startsWith('poster') ? .35 + 1.0 * night : 1); } for (const u in this.papan) this.papan[u].m.emissiveIntensity = .1 + night * .6; material('lampu_mobil').emissiveIntensity = .2 + night * 2.6; }
    if ((this.lt -= dt) <= 0 && Math.hypot(focus.x + 119, focus.z + 16) < 24) { this.lt = this.lirik ? .1 : .5; const m = material('layar_karaoke').map as THREE.CanvasTexture | null; if (m) { const c = m.image as HTMLCanvasElement; layarKaraoke(c.getContext('2d')!, c.width, c.height, this.lirik, this.t); m.needsUpdate = true; } }
  }
  private nl = -1; private sm: Record<string, THREE.MeshStandardMaterial> = {}; onPintu: (n: string, jarak: number) => void = () => { };
}
/** kendaraan parkir: jenis, warna, x, z, arah */
const PARKIR: [string, number, number, number, number][] = [['mobil_mpv', 4, -61.95, -3.9, 0], ['mobil_kecil', 2, -72.75, -3.9, Math.PI], ['mobil_sedan', 1, -94.35, -3.9, 0], ['mobil_mpv', 0, -97.05, -3.9, Math.PI], ['mobil_kecil', 3, -102.45, -3.9, 0], ['mobil_mpv', 1, -113.25, -3.9, Math.PI], ['mobil_sedan', 4, -124.05, -3.9, 0], ['mobil_kecil', 6, -88.95, -3.9, 0], ['mobil_mpv', 7, -64.65, 14.9, 0], ['mobil_kecil', 4, -78.15, 14.9, Math.PI], ['mobil_bak', 4, -97.05, 14.9, 0], ['mobil_mpv', 3, -113.25, 14.9, Math.PI]];
const MOTOR: [number, number, number, number][] = [[2, -66.6, -5.6, 0], [1, -67.5, -5.6, .1], [3, -70.9, -5.6, 0], [4, -79.4, -5.6, 0], [5, -80.3, -5.6, -.1], [2, -58.6, 16.3, Math.PI], [1, -59.5, 16.3, Math.PI], [0, -74.6, 16.3, Math.PI], [6, -86.4, 16.3, Math.PI], [1, -117.3, -5.6, 0], [2, -118.2, -5.6, .05]]; void T; export type { V3 };
