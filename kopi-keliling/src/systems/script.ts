import * as THREE from 'three';
import { G, emit } from './ctx'; import { S, D, put } from '../state/store'; import { rayDist, floorY } from '../engine/collision'; import { stopLoops, sfx } from '../engine/audio'; import { advance } from './time'; import { wrapPi } from '../engine/char'; import { findPath } from '../engine/nav';
/** Penjalan adegan: jalan → animasi → selesai, dengan bidikan kamera. LEWATI memotong dengan fade lalu menyelesaikan semua akibatnya. */
let skipped = false, running_ = false; let waits: { t: number; res: () => void }[] = []; let sig: Promise<void> = Promise.resolve(), fire: () => void = () => { };
export const inScene = () => running_;
export function skipScene() { if (!running_ || skipped || !S().busySkip) return; put({ fade: 1 }); sfx('klik'); setTimeout(() => { if (!running_) return; skipped = true; fire(); waits.forEach(w => w.res()); waits = []; }, 380); }
export function tickScript(dt: number) { if (!waits.length) return; waits = waits.filter(w => { if ((w.t -= dt) <= 0) { w.res(); return false; } return true; }); }
/** menunggu gerakan, tetapi langsung selesai bila adegan dilewati */
export const sampai = (p: Promise<unknown>): Promise<unknown> => running_ ? Promise.race([p, sig]) : p; export const dilewati = () => skipped && running_;
export const wait = (t: number) => skipped && running_ ? Promise.resolve() : new Promise<void>(r => waits.push({ t, res: r }));
export class Scene {
  props: THREE.Object3D[] = []; private temp: (() => void)[] = []; get skip() { return skipped; }
  wait = wait; onEnd(f: () => void) { this.temp.push(f); }
  async clip(n: string, o: { speed?: number; fade?: number } = {}) { if (skipped) return; await Promise.race([G.egi.once(n, o), sig]); }
  loop(n: string, o: { speed?: number; fade?: number } = {}) { if (!skipped) G.egi.play(n, o); }
  async turn(ry: number) { const p = G.player; if (!skipped && Math.abs(wrapPi(ry - p.ry)) > .04) { const e0 = wrapPi(ry - p.ry), r0 = p.ry, T = .22 + Math.abs(e0) * .26, was = G.egi.curName; if (Math.abs(e0) > .5 && !D().carrying && !G.egi.held.length) G.egi.play('Putar', { fade: .15 }); let t = 0; while (!skipped && t < T) { await frame(); t += Math.min(.05, lastDt); const u = Math.min(1, t / T); p.ry = r0 + e0 * u * u * (3 - 2 * u); p.apply(); } if (G.egi.curName === 'Putar') G.egi.play(was === 'Putar' ? 'Idle' : was, { fade: .3 }); } p.ry = ry; p.apply(); }
  /** berjalan ke titik; direct=true tanpa pencarian rute (jarak dekat). Berangkat dan berhenti perlahan, menikung melengkung. */
  async walk(x: number, z: number, ry?: number, o: { direct?: boolean; speed?: number; clip?: string } = {}) {
    const p = G.player, sp = o.speed ?? 1.35, path = o.direct ? [[x, z] as [number, number]] : findPath(p.pos.x, p.pos.z, x, z); if (!path.length) path.push([x, z]);
    if (!skipped && Math.hypot(x - p.pos.x, z - p.pos.z) > .06) { const f = path[0], a0 = Math.atan2(f[0] - p.pos.x, f[1] - p.pos.z); if (Math.hypot(f[0] - p.pos.x, f[1] - p.pos.z) > .35 && Math.abs(wrapPi(a0 - p.ry)) > 1.2) await this.turn(a0); let v = Math.min(p.sp, sp), guard = 0; const clip = o.clip ?? (D().carrying ? 'JalanBawa' : 'Walk');
      for (let i = 0; i < path.length; i++) { const [a, b] = path[i], last = i === path.length - 1; while (!skipped && guard++ < 1800) { const dx = a - p.pos.x, dz = b - p.pos.z, d = Math.hypot(dx, dz), dt = Math.min(.05, lastDt); if (d < (last ? .015 : .22)) break; const tgt = last ? Math.min(sp, .28 + Math.sqrt(1.9 * d)) : sp; v += (tgt - v) * Math.min(1, dt * (tgt > v ? 4.5 : 8)); const s = Math.min(d, v * dt); p.pos.x += dx / d * s; p.pos.z += dz / d * s; if (d > .08) p.ry += wrapPi(Math.atan2(dx, dz) - p.ry) * Math.min(1, dt * 7); p.pos.y += (floorY(p.pos.x, p.pos.z) - p.pos.y) * Math.min(1, dt * 12); p.apply(); G.egi.play(clip, { fade: .25, speed: Math.max(.45, v / 1.45) }); if (d <= s + .005) break; await frame(); } } }
    p.pos.set(x, floorY(x, z), z); p.sp = 0; if (!skipped) G.egi.play(D().carrying ? 'Bawa' : 'Idle', { fade: .3 }); if (ry != null) await this.turn(ry); else p.apply(); }
  /** duduk di (x, z) menghadap ry, dan bangkit lagi; k = jarak berdiri di depan bangku */
  async sit(x: number, y: number, z: number, ry: number, k?: number) { const p = G.player; if (!skipped) await Promise.race([p.lower(x, y, z, ry, k), sig]); if (skipped) p.halt(); p.pos.set(x, y, z); p.ry = ry; p.apply(); }
  async rise(k?: number) { if (!skipped) await Promise.race([G.player.raise(k), sig]); if (skipped) G.player.halt(); }
  /** bidikan relatif terhadap karakter: off = sudut dari arah hadap (0 = depan) */
  shot(off: number, dist: number, h: number, look = 1, dur = 1.1, fov = 42, side = 0) { if (skipped) return; const p = G.player, a = p.ry + off, l = new THREE.Vector3(p.pos.x + Math.cos(p.ry) * side, p.pos.y + look, p.pos.z - Math.sin(p.ry) * side), d = new THREE.Vector3(Math.sin(a) * dist, h - look, Math.cos(a) * dist), L = d.length(); d.normalize(); const m = Math.max(.6, rayDist(l.x, l.y, l.z, d.x, d.y, d.z, L + .15) - .15); G.cam.shotTo({ pos: l.clone().addScaledVector(d, Math.min(L, m)), look: l, fov }, dur); }
  /** jarak bebas kamera pada sudut itu sebelum terhalang dinding */
  room(off: number, dist: number, h: number, look = 1) { const p = G.player, a = p.ry + off, d = new THREE.Vector3(Math.sin(a) * dist, h - look, Math.cos(a) * dist), L = d.length(); d.normalize(); return Math.min(L, rayDist(p.pos.x, p.pos.y + look, p.pos.z, d.x, d.y, d.z, L + .15)); }
  /** pilih sudut terbaik (paling lapang) dari beberapa kandidat */
  best(offs: number[], dist: number, h: number, look = 1, dur = 1.1, fov = 46) { const p = G.player; let b = offs[0], bm = -9; for (const o of offs) { const a = p.ry + o, d = new THREE.Vector3(Math.sin(a) * dist, h - look, Math.cos(a) * dist), L = d.length(); d.normalize(); let m = Math.min(L, rayDist(p.pos.x, p.pos.y + look, p.pos.z, d.x, d.y, d.z, L + .15)); /* jangan sampai kamera terjepit daun pintu */ for (let k = .5; k <= 1; k += .25) if (G.vil.doors.some(q => Math.hypot(q.x - p.pos.x - d.x * m * k, q.z - p.pos.z - d.z * m * k) < .75)) { m -= 2; break; } if (m > bm + .05) { bm = m; b = o; } } this.shot(b, dist, h, look, dur, fov); }
  shotAt(pos: [number, number, number], look: [number, number, number], dur = 1.2, fov = 42) { if (!skipped) G.cam.shotTo({ pos: new THREE.Vector3(...pos), look: new THREE.Vector3(...look), fov }, dur); }
  camBack(dur = .9) { G.cam.shotTo(null, skipped ? .01 : dur); }
  async fade(v: number) { put({ fade: v }); await wait(.42); }
  add(o: THREE.Object3D, x: number, y: number, z: number, ry = 0) { o.position.set(x, y, z); o.rotation.y = ry; G.gfx.scene.add(o); this.props.push(o); return o; }
  time(m: number, o: { sleep?: boolean; quiet?: boolean } = {}) { advance(m, o); if (m > 14) emit('skip'); }
  sfx(n: string) { if (!skipped) sfx(n); }
  /** jalankan f berulang selama adegan (mis. suara langkah kerja) */
  every(s: number, f: () => void) { const t = setInterval(() => { if (!skipped) f(); }, s * 1000); const c = () => clearInterval(t); this.temp.push(c); return c; }
  /** jalankan f tiap bingkai gambar sampai dihentikan atau adegan selesai */
  each(f: (dt: number) => void) { let on = true; const c = () => { on = false; }; const g = () => { if (!on) return; if (!skipped) f(lastDt); fr.push(g); }; fr.push(g); this.temp.push(c); return c; }
  cleanup() { this.temp.forEach(f => f()); this.temp = []; this.props.forEach(o => o.removeFromParent()); this.props = []; }
}
let lastDt = .016, fr: (() => void)[] = []; const frame = () => new Promise<void>(r => fr.push(r)); export function tickFrame(dt: number) { lastDt = dt; const f = fr; fr = []; f.forEach(x => x()); }
export async function scene(name: string, fn: (c: Scene) => Promise<void>, o: { skip?: boolean; bars?: boolean; keepCam?: boolean } = {}) {
  if (running_) return false; running_ = true; skipped = false; sig = new Promise<void>(r => fire = r); const c = new Scene(), p = G.player, m0 = p.mode; p.mode = 'script'; put({ busy: name, busySkip: o.skip !== false, bars: o.bars !== false, prompt: null, marks: [] }); let ok = true;
  try { await fn(c); } catch (e) { console.error('adegan', name, e); ok = false; }
  try { c.cleanup(); stopLoops(); G.fx.clear(); G.egi.finish(); p.carryModel(); p.rest(); if (p.mode === 'script') p.mode = m0 === 'script' ? 'free' : m0; if (p.mode === 'free') G.egi.play(D().carrying ? 'Bawa' : 'Idle', { fade: skipped ? 0 : .3 }); if (!o.keepCam) G.cam.shotTo(null, skipped ? .01 : .8); } catch (e) { console.error(e); }
  running_ = false; put({ busy: null, busySkip: false, fade: 0, bars: false }); emit('sceneEnd', name); return ok;
}
