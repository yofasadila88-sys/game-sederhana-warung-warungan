import * as THREE from 'three';
import { A } from '../engine/assets'; import { Char, damp, dampA, wrapPi } from '../engine/char'; import { findPath } from '../engine/nav'; import { floorY, resolve } from '../engine/collision'; import { LOOKS, randomLook } from '../data/looks'; import { NPCS, VILLAGERS, PLACES, SPOTS, type NpcDef } from '../data/npcs'; import { pt, type Seat } from '../world/village'; import { G, on } from './ctx'; import { D } from '../state/store'; import { callTime } from './prayer';
/** NPC: berjalan mencari rute (A*), jadwal harian, ibadah berjamaah, duduk, dan menoleh saat disapa. */
const V = new THREE.Vector3(); /** ketukan bersama agar gerakan shalat berjamaah serempak */ const SH = { t: 0 };
export class Walker {
  ch: Char; pos = new THREE.Vector3(); ry = 0; path: [number, number][] = []; sp = 0; pace = 1.35; act: string | null = 'Diam'; vis = true; seat: Seat | null = null; lookAt = 0; talkT = 0; busy = false; fade = 1; private done: (() => void) | null = null; private sit = 0; stuck = 0; private skip = 0; head = 0; goalRy: number | null = null; private bare = false;
  constructor(public id: string, model: { root: THREE.Group; skeleton: THREE.Skeleton }) { this.ch = new Char(model.root, model.skeleton); G.gfx.scene.add(this.ch.root); this.ch.play('Diam', { fade: 0, at: Math.random() * 3 }); }
  place(x: number, z: number, ry = 0) { this.pos.set(x, floorY(x, z), z); this.ry = ry; this.goalRy = null; this.path = []; this.done = null; this.leaveSeat(true); this.sync(); }
  sync() { this.ch.root.position.copy(this.pos); this.ch.root.rotation.set(0, this.ry, 0); this.ch.root.visible = this.vis; }
  show(v: boolean) { this.vis = v; this.ch.root.visible = v; }
  go(x: number, z: number, ry: number | null = null): Promise<void> { this.leaveSeat(); this.path = findPath(this.pos.x, this.pos.z, x, z); this.goalRy = ry; this.act = null; this.stuck = 0; const d = this.done; this.done = null; d?.(); return new Promise(r => { this.done = r; }); }
  leaveSeat(now = false) { if (!this.seat) return; const s = this.seat; s.used = null; this.seat = null; this.pos.set(s.x + Math.sin(s.ry) * .45, floorY(s.x, s.z), s.z + Math.cos(s.ry) * .45); if (now) return; this.ch.play('Diam', { fade: .35 }); }
  takeSeat(s: Seat, clip = 'Duduk') { this.seat = s; s.used = this.id; this.path = []; this.pos.set(s.x, floorY(s.x, s.z), s.z); this.ry = s.ry; this.act = clip; this.sit = .75; void this.ch.once('KeDuduk', { fade: .25 }).then(() => { if (this.seat === s && !this.busy) this.ch.play(this.act ?? 'Duduk', { fade: .2 }); }); this.sync(); }
  /** sedang membawa kardus */ box = false;
  dist(x: number, z: number) { return Math.hypot(this.pos.x - x, this.pos.z - z); }
  private jam = 0; /** sisa waktu melambat karena mengalah pada orang di depan */ yieldT = 0;
  /** geser sedikit tanpa menembus dinding; bila tujuannya sudah ditempati orang, cukup berhenti di sampingnya */
  nudge(dx: number, dz: number, dt: number) { const [x, z] = resolve(this.pos.x + dx, this.pos.z + dz, .24, this.pos.y); this.pos.x = x; this.pos.z = z; if (this.path.length !== 1 || this.dist(...this.path[0]) > .9) { this.jam = 0; return; } if ((this.jam += dt) > .6) { this.jam = 0; this.path = []; this.sp = 0; const f = this.done; this.done = null; f?.(); } }
  face(x: number, z: number) { this.goalRy = Math.atan2(x - this.pos.x, z - this.pos.z); }
  update(dt: number, camD: number, seen: boolean) {
    if (!this.vis) return; const P = G.player.pos; const inM = this.pos.x > 7 && this.pos.x < 18 && this.pos.z > -21 && this.pos.z < -8.9; if (inM !== this.bare) { this.bare = inM; this.ch.barefoot(inM, LOOKS[this.id]?.colors.kulit_npc); }
    if (this.path.length) {
      const [tx, tz] = this.path[0], dx = tx - this.pos.x, dz = tz - this.pos.z, d = Math.hypot(dx, dz); const pd = this.dist(P.x, P.z); let tgt = this.yieldT > 0 ? .3 : this.pace; this.yieldT -= dt; let ang = Math.atan2(dx, dz); if (pd < .8 && this.stuck < 3) { const a = Math.atan2(P.x - this.pos.x, P.z - this.pos.z); if (Math.abs(wrapPi(a - ang)) < .9) { tgt = .35; this.stuck += dt; ang += .9; } } else this.stuck = Math.max(0, this.stuck - dt * .3);
      this.sp = damp(this.sp, tgt, 6, dt); this.ry = dampA(this.ry, ang, 8, dt); const s = Math.min(d, this.sp * dt); this.pos.x += dx / (d || 1) * s; this.pos.z += dz / (d || 1) * s; if (d < .12 || s >= d) { this.path.shift(); if (!this.path.length) { this.sp = 0; const f = this.done; this.done = null; f?.(); } } this.ch.play('Walk', { fade: .25, speed: this.sp / 1.45 / this.ch.root.scale.x });
    } else { this.sp = 0; if (this.goalRy != null && !this.seat) { this.ry = dampA(this.ry, this.goalRy, 7, dt); if (Math.abs(wrapPi(this.goalRy - this.ry)) < .02) this.goalRy = null; } if (this.act && !this.busy) { if (this.seat) this.sit -= dt; else { this.ch.play(this.act, { fade: .35, at: this.act === 'Shalat' && this.ch.curName !== 'Shalat' ? SH.t % this.ch.dur('Shalat') : 0 }); } } }
    this.pos.y = damp(this.pos.y, floorY(this.pos.x, this.pos.z), 12, dt); this.sync(); this.lookAt -= dt; if (this.talkT > 0) this.talkT -= dt;
    this.skip++; const every = !seen ? 0 : camD < 14 ? 1 : camD < 28 ? 2 : 4; if (every && this.skip % every === 0) this.ch.update(dt * every); else if (!every) this.ch.unseen(dt);
    if (every === 1 && this.act !== 'Shalat') { const near = this.dist(P.x, P.z) < 2.6; let t = 0; if (near || this.lookAt > 0) { const a = wrapPi(Math.atan2(P.x - this.pos.x, P.z - this.pos.z) - this.ry); t = Math.abs(a) < 1.6 ? THREE.MathUtils.clamp(a, -.9, .9) : 0; } this.head = damp(this.head, t, 5, dt); if (Math.abs(this.head) > .01 || this.talkT > 0) this.ch.yawHead(this.head * .75, this.talkT > 0 ? Math.sin(performance.now() * .012) * .05 : 0); }
  }
}
const RAIN = new Set(['kursi', 'pohon', 'jalan_b', 'jalan_c', 'kebun', 'lapak', 'halaman_kos', 'halaman_masjid', 'gang', 'depan_erna', 'taman_masjid', 'pertigaan', 'jalan_barat', 'gerbang_sri', 'kebun_beli']);
export class Npc extends Walker {
  stop = ''; inMosque = false; override = false; private chk = Math.random(); constructor(public def: NpcDef) { super(def.id, A.npc.build(LOOKS[def.id])); this.pace = def.walk ?? 1.3; }
  target(): { key: string; pos: [number, number, number] | null; act: string } {
    const d = D(), h = d.min / 60, f = this.def; const plan = G.npcs?.plans[f.id]?.(); if (f.mosque != null && !(D().weather === 'hujan' && f.mosque > 1)) { const c = callTime(); if (c) { const p = pt(f.mosque < 0 ? 'imam' : f.mosque > 5 ? `saf2_${(f.mosque - 6) * 2 + 1}` : `saf0_${f.mosque}`); return { key: 'masjid', pos: [p[0], p[2], p[3]], act: 'Shalat' }; } }
    if (plan) return plan; if (f.days && !f.days.includes((d.day - 1) % 7)) return { key: 'pergi', pos: null, act: '' }; const st = f.day.filter(s => s[0] <= h).pop() ?? f.day[f.day.length - 1]; const [, w, act] = st; /* hujan: yang hanya bersantai di luar pulang berteduh */ if (D().weather === 'hujan' && f.id !== 'supplier' && typeof w === 'string' && RAIN.has(w) && act !== 'Kerja') return { key: 'rumah', pos: null, act: '' }; if (typeof w !== 'string') return { key: String(st[0]), pos: w, act }; if (w === 'rumah') return { key: 'rumah', pos: null, act: '' }; if (w === 'kursi') return { key: 'kursi' + st[0], pos: null, act: 'Duduk' }; if (w === 'toko_antre') return { key: w, pos: [-11.4, 13, 2], act }; const p = SPOTS[w + '/' + f.id] ?? PLACES[w]; if (p) return { key: w, pos: p, act: w === 'timur' || w === 'barat' ? '' : act }; const q = pt(w); return { key: w, pos: [q[0], q[2], q[3]], act };
  }
  homePos(): [number, number] { const h = this.def.home; if (PLACES[h]) return [PLACES[h][0], PLACES[h][1]]; if (h === 'toko') return [-8.6, 15.6]; if (h === 'bengkel') return [16.2, 14.3]; if (h === 'masjid') return [9.6, -5.4]; const p = pt(h); return [p[0], p[2]]; }
  /** pindahkan langsung ke tempat seharusnya (setelah lompat waktu) */
  snap() { if (this.busy || this.override) return; const t = this.target(); this.stop = t.key; this.leaveSeat(true); this.inMosque = t.key === 'masjid'; if (!t.pos && t.key.startsWith('kursi')) { const s = G.npcs.freeSeat(); if (s) { this.show(true); this.takeSeat(s); return; } } if (!t.pos || t.key === 'timur' || t.key === 'barat') { const [x, z] = this.homePos(); this.place(x, z); this.show(false); this.act = null; return; } this.show(true); this.place(...t.pos); this.act = t.act || 'Diam'; this.ch.play(this.act, { fade: 0, at: this.act === 'Shalat' ? SH.t % this.ch.dur('Shalat') : Math.random() * 3 }); }
  think(dt: number) {
    if (this.busy || this.override) return; if ((this.chk -= dt) > 0) return; this.chk = .8 + Math.random() * .5; const t = this.target(); if (t.key === this.stop) return; if (!this.vis && t.key !== 'pergi' && t.key !== 'rumah' && G.npcs.doorBusy(this)) { this.chk = .3; return; } this.stop = t.key; this.inMosque = t.key === 'masjid'; const k = t.key; if (!this.vis) { const [x, z] = this.homePos(); this.place(x, z); this.show(k !== 'pergi' && k !== 'rumah'); }
    if (t.pos) void this.go(t.pos[0], t.pos[1], t.pos[2]).then(() => { if (this.stop !== k) return; if (k === 'timur' || k === 'barat') this.show(false); else this.act = t.act || 'Diam'; }); else if (k.startsWith('kursi')) { const s = G.npcs.freeSeat(); if (!s) { this.act = 'Diam'; return; } s.used = this.id; void this.go(s.x + Math.sin(s.ry) * .5, s.z + Math.cos(s.ry) * .5).then(() => { if (this.stop === k && !this.busy) this.takeSeat(s); else if (s.used === this.id && this.seat !== s) s.used = null; }); } else if (k === 'rumah' || k === 'pergi') { const [x, z] = this.homePos(); void this.go(x, z).then(() => { if (this.stop === k) this.show(false); }); }
  }
}
export class NpcSystem {
  /** jadwal pengganti (mis. karyawan yang sedang bertugas) */ plans: Record<string, () => { key: string; pos: [number, number, number] | null; act: string } | null> = {};
  list: Npc[] = []; guests: Walker[] = []; private fr = new THREE.Frustum(); private pm = new THREE.Matrix4(); private sph = new THREE.Sphere(new THREE.Vector3(), 1.2);
  build() { for (const d of VILLAGERS) this.list.push(new Npc(d)); this.snapAll(); on('skip', () => this.snapAll()); }
  get(id: string): Walker | null { return this.list.find(n => n.id === id) ?? this.guests.find(n => n.id === id) ?? null; }
  npc(id: string) { return this.list.find(n => n.id === id)!; }
  snapAll() { this.list.forEach(n => n.snap()); }
  freeSeat(near?: THREE.Vector3): Seat | null { const f = G.vil.seats.filter(s => !s.used && !(D().vehicle && Math.hypot(s.x - G.veh.root.position.x, s.z - G.veh.root.position.z) < 1.6)); if (!f.length) return null; if (near) return f.sort((a, b) => Math.hypot(a.x - near.x, a.z - near.z) - Math.hypot(b.x - near.x, b.z - near.z))[Math.floor(Math.random() * Math.min(4, f.length))]; return f[Math.floor(Math.random() * f.length)]; }
  near(x: number, z: number, r: number) { const o: Walker[] = []; for (const n of [...this.list, ...this.guests]) if (n.vis && !n.seat && n.dist(x, z) < r) o.push(n); return o; }
  /** keluar rumah bergiliran: tunggu sampai yang di depan pintu sudah melangkah menjauh */
  doorBusy(me: Npc) { const [x, z] = me.homePos(); return [...this.list, ...this.guests].some(n => n !== me && n.vis && n.path.length > 0 && n.dist(x, z) < 1.4); }
  /** Jarak pribadi: warga yang terlalu dekat saling memberi ruang. Yang berjalan menyisih, yang berdiri tetap di tempat. */
  private apart(dt: number) {
    const L = [...this.list, ...this.guests].filter(n => n.vis && !n.seat && !(n instanceof Npc && n.inMosque && !n.path.length));
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
      const a = L[i], b = L[j], dx = b.pos.x - a.pos.x, dz = b.pos.z - a.pos.z; if (Math.abs(dx) > 1.15 || Math.abs(dz) > 1.15) continue; const wa = a.path.length > 0, wb = b.path.length > 0; if (wa && wb && Math.cos(a.ry - b.ry) > .3) { const fr = dx * (Math.sin(a.ry) + Math.sin(b.ry)) + dz * (Math.cos(a.ry) + Math.cos(b.ry)); if (Math.hypot(dx, dz) < 1.1) (fr >= 0 ? a : b).yieldT = .15; } const R = wa || wb ? .6 : .78; let d = Math.hypot(dx, dz); if (d >= R) continue;
      const fa = !a.busy && (wa || !wb), fb = !b.busy && (wb || !wa); if (!fa && !fb) continue; let ux = d > .02 ? dx / d : Math.cos(i * 2.4), uz = d > .02 ? dz / d : Math.sin(i * 2.4); if (wa || wb) { const m = wb ? b : a, k = wb ? 1 : -1, sx = -Math.cos(m.ry) * k, sz = Math.sin(m.ry) * k; ux += sx * .8; uz += sz * .8; const q = Math.hypot(ux, uz) || 1; ux /= q; uz /= q; }
      const s = Math.min(R - d, 1.5 * dt) / (fa && fb ? 2 : 1); if (fa) a.nudge(-ux * s, -uz * s, dt); if (fb) b.nudge(ux * s, uz * s, dt);
    }
  }
  /** pelanggan umum dirakit sekali lalu dipakai ulang */
  guest(): Walker { let g = this.guests.find(x => !x.vis && !x.busy); if (!g) { const w = new Walker('tamu' + this.guests.length, A.npc.build(randomLook(Math.random))); g = w; this.guests.push(w); w.show(false); } return g; }
  update(dt: number, cam: THREE.Camera) { SH.t += dt; this.pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); this.fr.setFromProjectionMatrix(this.pm); const c = cam.position; for (const n of this.list) n.think(dt); this.apart(dt); for (const n of [...this.list, ...this.guests]) { if (!n.vis) continue; this.sph.center.copy(n.pos).y += .9; const d = V.copy(n.pos).distanceTo(c); n.update(dt, d, d < 60 && this.fr.intersectsSphere(this.sph)); n.ch.root.visible = d < 60; } }
}
export { NPCS };
