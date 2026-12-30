import * as THREE from 'three';
import { BIT, GRIP, holdBit, type BitId } from '../world/bits'; import { LOOKS } from '../data/looks'; import { G } from './ctx'; import { sfx } from '../engine/audio'; import { resolve } from '../engine/collision'; import type { Walker } from './npc';
/** Keseharian warga: selama berada di satu tempat, tiap orang menjalani urutan kegiatan kecil (menyapu lalu mengusap keringat, membaca koran, menelepon, mengobrol bergantian) dengan alat di tangan. */
interface Beat { /** klip */ c: string; /** lama (detik); tanpa ini klip dimainkan sekali sampai habis */ s?: number; /** benda di tangan */ p?: BitId; /** benda di depan kaki */ o?: BitId; /** suara berkala */ x?: string; e?: number; /** percikan kecil */ f?: string; /** berpindah sedikit dari titik asal */ to?: [number, number]; sp?: number; }
const B = (c: string, s?: number, o: Partial<Beat> = {}): Beat => ({ c, s, ...o }); const go = (x: number, z: number, p?: BitId): Beat => ({ c: '', to: [x, z], p });
const sapu = (s: number): Beat => B('Sapu', s, { p: 'sapu', x: 'sapu', e: 1.76, f: 'debu' });
const SAPU: Beat[] = [sapu(7), go(.75, .15, 'sapu'), sapu(6), B('TopangSapu', 4, { p: 'sapu' }), go(-.6, .35, 'sapu'), sapu(7), B('UsapKeringat'), go(0, 0, 'sapu'), sapu(6), B('TopangSapu', 3, { p: 'sapu' })];
const JAGA: Beat[] = [B('RapiRak'), B('Lap', 5.6, { p: 'lap' }), B('Santai', 6), B('Tulis', 5.9, { p: 'nota' }), B('RapiRak'), B('HitungUang', 4.2, { p: 'uang' }), B('Santai', 7)];
const SERVIS: Beat[] = [B('Servis', 8, { p: 'kunci', o: 'roda', x: 'kerja', e: .9 }), B('UsapKeringat'), B('Servis', 7, { p: 'kunci', o: 'roda', x: 'kerja', e: .9 }), B('LapTangan', undefined, { p: 'lap' }), B('Pinggang', 4), B('Regang')];
/** kegiatan khas per orang: "tempat/nama" lalu "aksi/nama", baru yang umum per aksi */
const R: Record<string, Beat[]> = {
  Sapu: SAPU, Kerja: [B('Kerja', 5), B('Lap', 5.6, { p: 'lap' }), B('UsapKeringat')], 'Kerja/darmo': SERVIS, 'Kerja/joko': [...SERVIS.slice(2), ...SERVIS.slice(0, 2), B('LihatJam')],
  'Kerja/bukos': [B('Siram', 5.2, { p: 'gembor', f: 'keran', x: 'tuang', e: 2.6 }), go(.7, 0, 'gembor'), B('Siram', 5.2, { p: 'gembor', f: 'keran', x: 'tuang', e: 2.6 }), B('Cabut', 6.3, { x: 'langkahRumput', e: 2.1 }), B('UsapKeringat'), go(0, 0), B('Tanam', 6), B('Pinggang', 4)],
  'Diam/koh': JAGA, 'Diam/erna': [JAGA[1], JAGA[0], B('Depan', 6), JAGA[3], JAGA[5], B('Greeting')], 'Diam/adie': [JAGA[3], B('Pinggang', 6), B('Telepon', 9.4, { p: 'hp' }), JAGA[0], B('Sedekap', 6)], 'Diam/jali': [JAGA[3], B('Lap', 3.2), B('Pinggang', 5), B('Greeting')], 'Diam/oding': [B('Potong', 4.8, { p: 'pisau', x: 'sendok', e: .4 }), JAGA[1], B('Santai', 5)], 'Diam/cucu': [B('Tulis', 5.9, { p: 'nota' }), JAGA[0], B('HitungUang', 4.2, { p: 'uang' })], 'Diam/edah': [B('Depan', 5), JAGA[3], B('Lap', 3.2), B('Greeting')], 'Diam/lilis': [JAGA[3], B('Sedekap', 5), JAGA[0], B('Greeting')], 'tepi_kolam/wiryo': [B('Mancing', 24, { p: 'joran' }), B('Mancing', 20, { p: 'joran' }), B('Regang'), B('LihatJam')], 'Diam/asep': [B('Sedekap', 7), B('Tulis', 5.9, { p: 'nota' }), B('Santai', 6)], 'Kerja/ohim': [B('Kerja', 5.2, { x: 'palu', e: .62 }), B('UsapKeringat'), B('Lap', 3.2), B('Pinggang', 3.5), B('Kerja', 4.4, { x: 'palu', e: .62 })], 'Diam/dadang': [B('Siram', 5.2, { p: 'gembor', f: 'keran', x: 'tuang', e: 2.6 }), JAGA[0], B('Santai', 6), JAGA[1]], 'Diam/karta': [B('Tulis', 5.9, { p: 'nota' }), B('Belakang', 7), B('HitungUang', 4.2, { p: 'uang' }), B('Telepon', 9.4, { p: 'hp' })],
  'depan_toko/yanti': [B('HitungUang', 4.2, { p: 'uang' }), B('Depan', 6), B('Greeting'), B('Santai', 6)], 'Diam/imam': [B('Tasbih', 12, { p: 'tasbih' }), B('Belakang', 7), B('Tasbih', 9, { p: 'tasbih' }), B('Santai', 5)], 'Diam/supplier': [B('Tulis', 5.9, { p: 'nota' }), B('Pinggang', 6), B('UsapKeringat'), B('LihatJam'), B('HitungUang', 4.2, { p: 'uang' })],
  'Diam/pakrt': [B('Belakang', 9), B('LihatJam'), B('Belakang', 7), B('Greeting')], 'Diam/sriyanto': [B('Belakang', 9), B('Telepon', 9.4, { p: 'hp' }), B('Sedekap', 7)], 'Diam/rara': [B('Depan', 7), B('Foto', undefined, { p: 'kamera' }), B('Ketik', 7, { p: 'hp' })], 'gerbang_sri/rara': [B('Siram', 5.2, { p: 'gembor', f: 'keran', x: 'tuang', e: 2.6 }), B('Depan', 6), B('Siram', 5.2, { p: 'gembor', f: 'keran', x: 'tuang', e: 2.6 })],
  'Diam/dinda': [B('Foto', undefined, { p: 'kamera' }), B('Santai', 4), B('Foto', undefined, { p: 'kamera' })], 'jalan_c/dinda': [B('Foto', undefined, { p: 'kamera' }), B('Depan', 5), B('Ketik', 6, { p: 'hp' })], 'Diam/hendra': [B('LihatJam'), B('Telepon', 9.4, { p: 'hp' }), B('Santai', 5), B('LihatJam')], 'Diam/bagas': [B('Regang'), B('Santai', 5), B('Ketik', 7, { p: 'hp' }), B('Pinggang', 5)], 'Diam/raka': [B('Ketik', 7, { p: 'hp' }), B('Garuk'), B('Santai', 6)],
  'Diam/maya': [B('Tulis', 5.9, { p: 'nota' }), B('Depan', 6), B('Telepon', 9.4, { p: 'hp' })], 'Diam/rizal': [B('Greeting'), B('Santai', 5), B('Pinggang', 5), B('Ketik', 6, { p: 'hp' })], 'Ketik/maya': [B('Tulis', 5.9, { p: 'nota' }), B('Ketik', 8, { p: 'hp' }), B('Depan', 5)], 'Ketik/dewi': [B('Tulis', 5.9, { p: 'nota' }), B('Ketik', 8, { p: 'hp' }), B('Depan', 5)],
  Ketik: [B('Ketik', 9, { p: 'hp' }), B('Santai', 4), B('Telepon', 9.4, { p: 'hp' }), B('LihatJam')], Talking: [B('Telepon', 9.4, { p: 'hp' }), B('Santai', 5), B('Ketik', 7, { p: 'hp' })],
  'Duduk/pakrt': [B('DudukKoran', 14, { p: 'koran' }), B('DudukSandar', 7), B('DudukKipas', 6, { p: 'kipas' })], 'Duduk/raka': [B('DudukBaca', 14, { p: 'buku' }), B('DudukHP', 8, { p: 'hp' }), B('DudukSandar', 5)], 'Duduk/dinda': [B('DudukHP', 8, { p: 'hp' }), B('DudukBaca', 9.7, { p: 'buku' }), B('DudukSandar', 5)], 'Duduk/putri': [B('DudukBaca', 14, { p: 'buku' }), B('DudukSandar', 6)], 'Duduk/anto': [B('DudukKoran', 10, { p: 'koran' }), B('DudukMaju', 6), B('DudukHP', 8, { p: 'hp' })], 'Duduk/siti': [B('DudukKipas', 9, { p: 'kipas' }), B('DudukSandar', 6), B('DudukHP', 8, { p: 'hp' })],
  Duduk: [B('DudukSandar', 8), B('DudukHP', 8, { p: 'hp' }), B('DudukMaju', 6)], lapak: [B('Lap', 5.6, { p: 'lap' }), B('Santai', 6), B('HitungUang', 4.2, { p: 'uang' }), B('RapiRak'), B('Sedekap', 5)],
  'Diam/l': [B('Santai', 7), B('LihatJam'), B('Pinggang', 5), B('Garuk'), B('Sedekap', 7), B('Regang')], 'Diam/p': [B('Depan', 7), B('Santai', 6), B('LihatJam'), B('Depan', 5), B('Ketik', 6, { p: 'hp' })],
};
const MINE = new Set(['Diam', 'Talking', 'Sapu', 'Kerja', 'Ketik', 'Duduk']); const KEEP = new Set(['toko', 'kurir']); const V = new THREE.Vector3(), T = new THREE.Vector3();
const rnd = (a: number, b: number) => a + Math.random() * (b - a), pick = <X,>(a: X[]) => a[Math.floor(Math.random() * a.length)];
export class Life {
  private key = ''; private list: Beat[] = []; private i = 0; private t = 0; private b: Beat | null = null; private sx = 0; private item: BitId | null = null; private objs: THREE.Object3D[] = []; private spot: THREE.Object3D | null = null; private spotId: BitId | null = null; private k = 0; private old: { o: THREE.Object3D; k: number }[] = []; private ox = 0; private oz = 0; private ory = 0; strolling = false; speaking = false; mate: Walker | null = null; private turn = 0;
  constructor(private n: Walker) { }
  /** klip jalan sesuai barang yang dibawa dan pembawaan orangnya */
  gait() { const n = this.n, h = n.ch.held; if (n.box || h.some(x => x.both)) return 'JalanBawa'; if (this.item) return GRIP[this.item]?.walk ?? 'Walk'; if (h.some(x => x.side === 'R' && x.mode === 'upright')) return 'JalanGelas'; return ELDER.has(n.id) ? 'JalanBelakang' : 'Walk'; }
  /** hentikan kegiatan dan simpan alatnya */
  drop() { if (!this.key && !this.item && !this.spot) return; this.key = ''; this.b = null; this.strolling = this.speaking = false; this.mate = null; this.take(null); this.place(null); }
  /** menenteng belanjaan selama perjalanan berikutnya */
  carry(p: BitId) { if (!this.n.ch.held.length) this.take(p); }
  private free(s: 'L' | 'R') { return !this.n.ch.held.some(h => h.side === s && !this.objs.includes(h.o)); }
  private take(p: BitId | null) {
    if (p === this.item) return; const ch = this.n.ch; for (const o of this.objs) { const h = ch.held.find(x => x.o === o); if (h) { if (this.n.vis) { this.old.push({ o, k: 1 }); ch.held.splice(ch.held.indexOf(h), 1); } else ch.hold(null, h.side); } } this.objs = []; this.item = null;
    if (!p || !this.free('R') || !this.free('L')) return; this.item = p; this.k = 0; const g = GRIP[p]!; this.objs.push(holdBit(ch, p)); if (g.with) this.objs.push(holdBit(ch, g.with)); this.objs.forEach(o => o.scale.setScalar(.01));
  }
  private place(p: BitId | null) { if (p === this.spotId) return; if (this.spot) this.old.push({ o: this.spot, k: 1 }); this.spot = null; this.spotId = p; if (!p) return; const n = this.n, o = BIT[p](); o.position.set(n.pos.x + Math.sin(n.ry) * .62, n.pos.y, n.pos.z + Math.cos(n.ry) * .62); o.rotation.y = n.ry; o.scale.setScalar(.01); G.gfx.scene.add(o); this.spot = o; }
  /** benda muncul dan menghilang dengan halus */
  fades(dt: number) { if (this.k < 1 && (this.item || this.spot)) { this.k = Math.min(1, this.k + dt * 5); this.objs.forEach(o => o.scale.setScalar(Math.max(.01, this.k))); } if (this.spot && this.spot.scale.x < 1) this.spot.scale.setScalar(Math.min(1, this.spot.scale.x + dt * 4)); if (this.old.length) this.old = this.old.filter(x => { x.k -= dt * 7; if (x.k <= 0) { x.o.removeFromParent(); return false; } x.o.scale.setScalar(x.k); return true; }); }
  hide() { this.drop(); this.old.forEach(x => x.o.removeFromParent()); this.old = []; }
  private pickList(): Beat[] { const n = this.n, a = n.act!, stop = (n as any).stop as string | undefined ?? '', s = stop.replace(/\d+$/, ''); if (stop === 'lapak_anto' || stop.startsWith('cabang')) return R.lapak; return R[s + '/' + n.id] && a !== 'Sapu' && a !== 'Talking' ? R[s + '/' + n.id] : R[a + '/' + n.id] ?? (a === 'Diam' ? R[LOOKS[n.id]?.fem || n.fem ? 'Diam/p' : 'Diam/l'] : R[a]); }
  /** lawan bicara terdekat yang juga sedang santai di tempatnya */
  private partner(): Walker | null { const n = this.n; let b: Walker | null = null, m = 2.7; for (const o of G.npcs.list) { if (o === n || !o.vis || o.busy || o.path.length || !o.act || o.act === 'Shalat' || o.act === 'Kerja' || KEEP.has(o.def.kind) || (o.act === 'Sapu')) continue; const d = o.dist(n.pos.x, n.pos.z); if (d < m) { m = d; b = o; } } return b; }
  private start(b: Beat) {
    const n = this.n; /* sedang memegang minuman atau kardus: kedua tangan sudah terpakai */ const h = n.ch.held.find(x => !this.objs.includes(x.o)); if (h) { this.take(null); b = h.both ? { c: 'Bawa', s: 5 } : n.seat ? { c: 'MinumDuduk', s: 7.4 } : { c: Math.random() < .5 ? 'MinumBerdiri' : 'PegangGelas', s: 7.2 }; } this.b = b; this.sx = (b.e ?? 1) * .5; this.take(b.p && this.free('R') ? b.p : null); this.place(b.o ?? null); if (b.p && !this.item && b.c !== 'Sapu') b = this.b = { c: n.seat ? 'Duduk' : 'Diam', s: 5 };
    if (b.to) { const c = Math.cos(this.ory), s = Math.sin(this.ory), x = this.ox + b.to[0] * c + b.to[1] * s, z = this.oz - b.to[0] * s + b.to[1] * c; if (Math.hypot(x - n.pos.x, z - n.pos.z) > .15 && clear(x, z, n)) { this.strolling = true; n.path = [[x, z]]; n.goalRy = this.ory; } this.t = .1; return; }
    if (b.s) { this.t = b.s * rnd(.85, 1.25); n.ch.play(b.c, { fade: .5, speed: b.sp ?? n.tempo }); } else { this.t = n.ch.dur(b.c) / n.tempo; n.ch.play(b.c, { fade: .45, loop: false, speed: n.tempo }); }
  }
  private next() {
    const n = this.n, was = this.speaking; this.speaking = false; this.mate = null; const a = n.act!, def = (n as any).def as { kind: string } | undefined;
    if ((a === 'Talking' || a === 'Diam' || a === 'Duduk') && def && !KEEP.has(def.kind) && Math.random() < (a === 'Talking' ? 1 : .7)) {
      const m = this.partner(); if (m) { this.mate = m; const sit = !!n.seat, other = m.life.speaking; if (!sit) { const w = Math.atan2(m.pos.x - n.pos.x, m.pos.z - n.pos.z), d = Math.abs(Math.atan2(Math.sin(w - n.ry), Math.cos(w - n.ry))); if (d > .5) n.goalRy = w; }
        if (!other && (!was || Math.random() < .3)) { this.speaking = true; this.start(sit ? B('DudukCerita', rnd(4, 8)) : B(pick(['Cerita1', 'Cerita2', 'Talking', 'Cerita1']), rnd(4.5, 9))); } else this.start(!sit && Math.random() < .16 ? B('Tertawa') : sit ? B('DudukAngguk', rnd(3, 6)) : B('Angguk', rnd(3, 6))); return; }
    }
    this.start(this.list[this.i++ % this.list.length]);
  }
  /** false = biarkan sistem lama memainkan aksinya */
  tick(dt: number, near: boolean): boolean {
    const n = this.n; if (!n.act || !MINE.has(n.act)) { this.drop(); return false; } const key = ((n as any).stop ?? '') + '|' + n.act; if (key !== this.key) { this.take(null); this.place(null); this.key = key; this.list = this.pickList(); this.i = Math.floor(Math.random() * this.list.length); if (this.list[this.i].to) this.i++; this.t = 0; this.ox = n.pos.x; this.oz = n.pos.z; this.ory = n.goalRy ?? n.ry; }
    this.strolling = false; if ((this.t -= dt) <= 0) this.next(); const b = this.b!; if (n.path.length) return true; if (!b.s && !b.to && n.ch.curName !== b.c) this.t = 0; if (b.s && n.ch.curName !== b.c) n.ch.play(b.c, { fade: .45, speed: b.sp ?? n.tempo });
    if (b.e && (this.sx -= dt) <= 0) { this.sx = b.e / n.tempo; if (near) { const x = n.pos.x + Math.sin(n.ry) * .6, z = n.pos.z + Math.cos(n.ry) * .6; if (b.f) G.fx.burst(b.f as any, x, n.pos.y + (b.f === 'keran' ? .5 : .05), z, b.f === 'keran' ? 9 : 3); if (b.x && n.dist(G.player.pos.x, G.player.pos.z) < 7) sfx(b.x); } }
    return true;
  }
  /** titik yang sedang dipandang: lawan bicara, orang lewat, atau sekadar melihat sekitar */
  private gl = 0; private gt = 0; gaze(dt: number, passer: Walker | null): number {
    const n = this.n, look = (w: Walker) => { w.ch.headPos(V); n.ch.headPos(T); return Math.atan2(V.x - T.x, V.z - T.z) - n.ry; }; if (this.mate && this.mate.vis) return look(this.mate) + Math.sin(this.turn += dt * .9) * .12; if (this.b && /Sapu|Servis|Tulis|HP|Baca|Koran|Ketik|Tanam|Cabut|Siram|Uang|Lap|Foto/.test(this.b.c)) return 0;
    if ((this.gt -= dt) <= 0) { this.gt = rnd(1.2, 4.5); this.gl = Math.random() < .45 ? 0 : rnd(-.75, .75); if (passer && Math.random() < .6) this.gl = 9; } return this.gl === 9 ? passer ? look(passer) : 0 : this.gl;
  }
}
const ELDER = new Set(['pakrt', 'sriyanto', 'karta', 'imam']);
const clear = (x: number, z: number, n: Walker) => !resolve(x, z, .3, n.pos.y)[2] && !G.npcs.near(x, z, .95).some(o => o !== n) && Math.hypot(G.player.pos.x - x, G.player.pos.z - z) > .8;
