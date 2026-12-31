import * as THREE from 'three';
import { inp } from './input'; import { rayDist, roomAt, shellExit } from './collision'; import { damp, dampA } from './char';
/** Kamera orang ketiga + mode bidikan sinematik. */
export interface Shot { pos: THREE.Vector3; look: THREE.Vector3; fov?: number; }
const T = new THREE.Vector3(), D = new THREE.Vector3(), P = new THREE.Vector3();
export class CamRig {
  cam = new THREE.PerspectiveCamera(52, 1, .08, 420); yaw = Math.PI; pitch = .16; dist = 3.5; private d = 3.5; private look = new THREE.Vector3(); private shot: Shot | null = null; private from: Shot | null = null; private st = 0; private sd = 1; private blend = 0; private bd = 1; private head = 1.45; free = false; shake = 0; private idle = 0;
  focus: THREE.Vector3 | null = null;
  shotTo(s: Shot | null, dur = 1.2) { /* potongan langsung yang belum sempat tergambar tetap jadi titik awal */ const cut = this.shot && this.sd <= .02 ? this.shot : null; this.from = cut ? { pos: cut.pos.clone(), look: cut.look.clone(), fov: cut.fov ?? 42 } : { pos: this.cam.position.clone(), look: this.lookNow(), fov: this.cam.fov }; this.shot = s; this.st = 0; this.sd = Math.max(.001, dur); if (s && this.cam.aspect < 1) s.fov = Math.min(72, (s.fov ?? 42) * 1.45); if (!s) { this.blend = 1; this.bd = Math.max(.001, dur); } }
  private lk = new THREE.Vector3(); private lookNow() { return this.lk.clone(); }
  get inShot() { return !!this.shot; }
  snap(x: number, y: number, z: number, yaw: number) { this.look.set(x, y + this.head, z); this.yaw = yaw; this.pitch = .16; this.d = this.dist; this.shot = null; this.blend = 0; }
  update(dt: number, target: THREE.Vector3, o: { head?: number; dist?: number; follow?: number | null; fov?: number; maks?: number }) {
    const c = this.cam; this.idle = inp.yaw || inp.pitch ? 0 : this.idle + dt;
    this.yaw += inp.yaw; this.pitch = THREE.MathUtils.clamp(this.pitch + inp.pitch, -.45, 1.15); this.dist = THREE.MathUtils.clamp(this.dist + inp.zoom, 1.6, Math.max(6.5, o.maks ?? 0)); inp.yaw = inp.pitch = inp.zoom = 0;
    if (o.follow != null && this.idle > .7) { this.yaw = dampA(this.yaw, o.follow, 2.2, dt); this.pitch = damp(this.pitch, .2, 1, dt); }
    this.head = damp(this.head, o.head ?? 1.45, 5, dt); T.set(target.x, target.y + this.head, target.z); this.look.x = damp(this.look.x, T.x, 16, dt); this.look.z = damp(this.look.z, T.z, 16, dt); this.look.y = damp(this.look.y, T.y, 9, dt);
    const room = roomAt(this.look.x, this.look.z), want = (o.dist ?? this.dist) * (room && room.id !== 'masjid' && !o.dist ? .78 : 1); const cp = Math.cos(this.pitch); D.set(Math.sin(this.yaw) * cp, Math.sin(this.pitch), Math.cos(this.yaw) * cp);
    let m = Math.max(.35, rayDist(this.look.x, this.look.y, this.look.z, D.x, D.y, D.z, want + .1) - .12); if (room) m = Math.min(m, Math.max(.4, shellExit(room.id, this.look.x, this.look.z, D.x, D.z))); if (room && D.y > .02) m = Math.min(m, Math.max(.4, (room.ceil - .16 - this.look.y) / D.y)); if (D.y < 0) m = Math.min(m, Math.max(.4, (this.look.y - target.y - .14) / -D.y)); this.d = m < this.d ? damp(this.d, m, 26, dt) : damp(this.d, m, 4, dt);
    P.copy(this.look).addScaledVector(D, Math.min(this.d, want)); let L = this.look, fov = o.fov ?? 52; this.st += dt;
    const e = (x: number) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
    if (this.shot) { const k = e(this.st / this.sd), f = this.from!; c.position.lerpVectors(f.pos, this.shot.pos, k); this.lk.lerpVectors(f.look, this.shot.look, k); c.fov = f.fov! + ((this.shot.fov ?? 42) - f.fov!) * k; }
    else if (this.blend > 0) { const k = e(this.st / this.bd), f = this.from!; c.position.lerpVectors(f.pos, P, k); this.lk.lerpVectors(f.look, L, k); c.fov = f.fov! + (fov - f.fov!) * k; if (k >= 1) this.blend = 0; }
    else { c.position.copy(P); this.lk.copy(L); c.fov = damp(c.fov, fov, 5, dt); }
    c.lookAt(this.lk); c.updateProjectionMatrix();
  }
}
