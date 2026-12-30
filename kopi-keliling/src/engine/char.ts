import * as THREE from 'three';
import { A } from './assets';
/** Karakter ber-rig: AnimationMixer, ekspresi wajah, dan barang di tangan. */
const v = new THREE.Vector3(), v2 = new THREE.Vector3(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0);
export type HoldMode = 'upright' | 'grip';
interface Held { o: THREE.Object3D; side: 'L' | 'R'; mode: HoldMode; off: THREE.Vector3; both?: boolean; rot?: number; }
export class Char {
  root = new THREE.Group(); mixer: THREE.AnimationMixer; bones: Record<string, THREE.Bone> = {}; held: Held[] = []; talk = 0; smile = .12; sad = 0; blinkOff = false; speed = 1; face: THREE.SkinnedMesh | null = null;
  private acts = new Map<string, THREE.AnimationAction>(); private cur: THREE.AnimationAction | null = null; curName = ''; private wait: { t: number; res: () => void } | null = null; private bt = 2; private tt = 0; private dirL: Record<string, THREE.Vector3> = {}; private invRest: Record<string, THREE.Quaternion> = {};
  constructor(model: THREE.Object3D, skeleton: THREE.Skeleton, face: THREE.SkinnedMesh | null = null) {
    this.root.add(model); this.face = face; skeleton.bones.forEach(b => this.bones[b.name] = b); this.mixer = new THREE.AnimationMixer(model);
    for (const s of ['L', 'R']) this.invRest[s] = A.rig.restQ['hand_' + s].clone().invert(); this.play('Diam', { fade: 0 });
  }
  has(n: string) { return A.clips.some(c => c.name === n); }
  private action(n: string) { let a = this.acts.get(n); if (!a) { const c = A.clips.find(c => c.name === n); if (!c) { console.warn('klip tidak ada', n); return this.acts.get('Diam')!; } a = this.mixer.clipAction(c); this.acts.set(n, a); } return a; }
  play(n: string, o: { fade?: number; loop?: boolean; speed?: number; at?: number } = {}) {
    const a = this.action(n), { fade = .28, loop = true, speed = 1 } = o; if (a === this.cur && loop) { a.timeScale = speed; return a; }
    a.reset(); a.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, Infinity); a.clampWhenFinished = true; a.timeScale = speed; a.enabled = true; a.setEffectiveWeight(1); if (o.at) a.time = o.at; a.play();
    if (this.cur && this.cur !== a) { if (fade > 0) a.crossFadeFrom(this.cur, fade, false); else this.cur.stop(); } this.cur = a; this.curName = n; return a;
  }
  dur(n: string) { return this.action(n).getClip().duration; }
  setRate(s: number) { if (this.cur) this.cur.timeScale = s; }
  /** mainkan sekali, selesai saat klip berakhir */
  /** di luar pandangan animasinya tidak digambar, tetapi gerakan sekali jalan tetap harus selesai */
  unseen(dt: number) { if (this.wait && (this.wait.t -= dt) <= 0) this.finish(); }
  once(n: string, o: { fade?: number; speed?: number } = {}) { this.finish(); const a = this.play(n, { ...o, loop: false }); return new Promise<void>(res => { this.wait = { t: a.getClip().duration / (o.speed ?? 1), res }; }); }
  finish() { const w = this.wait; this.wait = null; w?.res(); }
  hold(o: THREE.Object3D | null, side: 'L' | 'R' = 'R', mode: HoldMode = 'upright', off: [number, number, number] = [0, 0, 0], both = false, rot = 0) { const i = this.held.findIndex(h => h.side === side); if (i >= 0) { this.held[i].o.removeFromParent(); this.held.splice(i, 1); } if (o) { this.root.parent?.add(o); o.traverse(c => { (c as any).castShadow = true; }); this.held.push({ o, side, mode, off: new THREE.Vector3(...off), both, rot }); } }
  private feet: THREE.Object3D[] = [];
  /** alas kaki dilepas di sajadah: tulang telapak diciutkan lalu diganti telapak polos (kaus kaki / kulit) */
  barefoot(on: boolean, color = '#efece6') {
    if (on === (this.feet.length > 0)) return; if (!on) { this.feet.forEach(f => f.removeFromParent()); this.feet = []; for (const s of ['L', 'R']) this.bones['foot_' + s].scale.setScalar(1); return; }
    const K = .02; for (const s of ['L', 'R']) { const b = this.bones['foot_' + s], y = A.rig.restP['foot_' + s].y; const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color, roughness: .9 }); const part = (r: number, a: number, h: number, c: number, py: number, pz: number) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), m); o.scale.set(a, h, c); o.position.set(0, py, pz); o.castShadow = true; g.add(o); }; part(.05, .92, 1.15, 1, -.005, 0); part(.05, .86, .8, 1.15, -y + .042, -.022); part(.05, .92, .66, 1.9, -y + .035, .055); part(.045, 1.04, .5, 1.1, -y + .026, .115); const lg = new THREE.Mesh(new THREE.CylinderGeometry(.05, .047, .1, 16), m); lg.position.y = .045; g.add(lg); g.quaternion.copy(A.rig.restQ['foot_' + s]).invert(); g.scale.setScalar(1 / K); b.scale.setScalar(K); b.add(g); this.feet.push(g); }
  }
  clearHands() { this.held.forEach(h => h.o.removeFromParent()); this.held = []; }
  palm(s: 'L' | 'R', out: THREE.Vector3) { const h = this.bones['hand_' + s]; h.getWorldPosition(out); h.getWorldQuaternion(q).multiply(this.invRest[s]); const k = this.root.scale.x; return out.addScaledVector(v2.copy(A.rig.handDir[s]).applyQuaternion(q), .085 * k).addScaledVector(v2.copy(A.rig.palm[s]).applyQuaternion(q), .035 * k); }
  /** menoleh pada sumbu tegak dunia, apa pun orientasi tulangnya */
  private headRaw: THREE.Quaternion | null = null; private headBuf = new THREE.Quaternion();
  yawHead(a: number, nod = 0) { const b = this.bones.head; if (this.headRaw) b.quaternion.copy(this.headRaw); this.headRaw = this.headBuf.copy(b.quaternion); const par = b.parent!; par.getWorldQuaternion(q); const ax = v2.set(0, 1, 0).applyQuaternion(q.invert()); b.quaternion.premultiply(q2.setFromAxisAngle(ax, a)); if (nod) { this.root.getWorldQuaternion(q2); par.getWorldQuaternion(q); ax.set(1, 0, 0).applyQuaternion(q2).applyQuaternion(q.invert()); b.quaternion.premultiply(q2.setFromAxisAngle(ax, nod)); } }
  headPos(out: THREE.Vector3) { return this.bones.head.getWorldPosition(out); }
  update(dt: number, anim = true) {
    dt *= this.speed; if (anim) { /* lepas tolehan frame lalu: mixer tidak menulis ulang tulang yang nilainya tetap, sehingga tolehan bisa menumpuk dan kepala berputar */ if (this.headRaw) { this.bones.head.quaternion.copy(this.headRaw); this.headRaw = null; } this.mixer.update(dt); if (this.feet.length) for (const s of ['L', 'R']) this.bones['foot_' + s].scale.setScalar(.02); } if (this.wait && (this.wait.t -= dt) <= 0) this.finish();
    if (this.held.length && anim) { this.root.updateMatrixWorld(true); for (const h of this.held) { this.palm(h.side, v); if (h.both) { const a = v.clone(); this.palm(h.side === 'R' ? 'L' : 'R', v); v.add(a).multiplyScalar(.5); } if (h.mode === 'upright') { h.o.quaternion.setFromAxisAngle(Y, this.root.rotation.y + (h.rot ?? 0)); h.o.position.copy(v).add(v2.copy(h.off).applyQuaternion(h.o.quaternion)); } else { const across = v2.copy(A.rig.handDir[h.side]).cross(A.rig.palm[h.side]).normalize(); if (h.side === 'L') across.negate(); this.bones['hand_' + h.side].getWorldQuaternion(q).multiply(this.invRest[h.side]); across.applyQuaternion(q); h.o.quaternion.copy(q2.setFromUnitVectors(Y, across)); h.o.position.copy(v).add(v2.copy(h.off).applyQuaternion(h.o.quaternion)); } } }
    if (this.face) { const d = this.face.morphTargetDictionary!, m = this.face.morphTargetInfluences!; this.bt -= dt; if (this.bt < -.16) this.bt = 1.8 + Math.random() * 3.5; const b = this.blinkOff ? 1 : this.bt < 0 ? Math.sin(-this.bt / .16 * Math.PI) : 0; m[d.kedip] = b; const L = (k: string, t: number) => { if (k in d) m[d[k]] += (t - m[d[k]]) * Math.min(1, dt * 12); }; L('senyum', this.smile); this.tt += dt; if (this.talk > 0) { this.talk -= dt; const k = Math.abs(Math.sin(this.tt * 13) * .6 + Math.sin(this.tt * 7.3) * .4); L('mulutBuka', k * .5); L('mulutLebar', Math.abs(Math.sin(this.tt * 5.1)) * .25); } else { L('mulutBuka', 0); L('mulutLebar', 0); } L('alisNaik', this.sad ? 0 : this.talk > 0 ? .25 : 0); }
  }
}
export const wrapPi = (a: number) => { a = (a + Math.PI) % (Math.PI * 2); return a < 0 ? a + Math.PI : a - Math.PI; };
export const damp = (a: number, b: number, l: number, dt: number) => a + (b - a) * (1 - Math.exp(-l * dt));
export const dampA = (a: number, b: number, l: number, dt: number) => a + wrapPi(b - a) * (1 - Math.exp(-l * dt));
