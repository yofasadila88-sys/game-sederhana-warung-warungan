import * as THREE from 'three';
/** Penyelesai pose humanoid (IK dua-tulang) dalam ruang karakter: x kiri, y atas, z depan. */
export type V3 = [number, number, number];
export interface Pose {
  hip: V3; hipR: V3; sp: number; tw: number; ln: number; hd: V3;
  hL: V3; hR: V3; eL: V3; eR: V3; dL: V3; dR: V3; nL: V3; nR: V3; aL: number; aR: number;
  fL: V3; fR: V3; kL: V3; kR: V3; pL: V3; pR: V3; tL: number; tR: number; cL: number; cR: number; sh: number;
}
/** Pose berdiri santai. d*: arah jari, n*: arah telapak, a*: bobot orientasi tangan eksplisit, p*: rotasi telapak kaki, c*: genggaman. */
export const STAND: Pose = {
  hip: [0, .985, -.01], hipR: [0, 0, 0], sp: 0, tw: 0, ln: 0, hd: [0, 0, 0],
  hL: [.285, .885, .05], hR: [-.285, .885, .05], eL: [.35, 0, -1], eR: [-.35, 0, -1], dL: [0, -1, .12], dR: [0, -1, .12], nL: [-1, 0, 0], nR: [1, 0, 0], aL: 0, aR: 0,
  fL: [.125, .0974, 0], fR: [-.125, .0974, 0], kL: [.12, 0, 1], kR: [-.12, 0, 1], pL: [0, 0, 0], pR: [0, 0, 0], tL: 0, tR: 0, cL: .25, cR: .25, sh: 0,
};
const rad = Math.PI / 180; const v = (a: V3) => new THREE.Vector3(...a);
const Q = THREE.Quaternion, V = THREE.Vector3;
const eul = (p: number, y: number, r: number) => new Q().setFromEuler(new THREE.Euler(p * rad, y * rad, r * rad, 'YXZ'));
function basis(d: THREE.Vector3, p: THREE.Vector3) { const x = d.clone().normalize(); const y = p.clone().addScaledVector(x, -p.dot(x)); if (y.lengthSq() < 1e-8) y.set(x.y, x.z, x.x).addScaledVector(x, -(x.y * x.x + x.z * x.y + x.x * x.z)); y.normalize(); const z = x.clone().cross(y); return new Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); }
const swing = (d0: THREE.Vector3, p0: THREE.Vector3, d1: THREE.Vector3, p1: THREE.Vector3) => basis(d1, p1).multiply(basis(d0, p0).invert());
export type Solved = Record<string, THREE.Quaternion>;
export class Rig {
  restP: Record<string, THREE.Vector3> = {}; restQ: Record<string, THREE.Quaternion> = {}; parent: Record<string, string> = {}; names: string[] = [];
  private pole: Record<string, THREE.Vector3> = {}; palm: Record<string, THREE.Vector3> = {}; handDir: Record<string, THREE.Vector3> = {}; private curlAx: Record<string, THREE.Vector3> = {};
  constructor(sk: THREE.Skeleton) {
    sk.bones.forEach((b, i) => { const m = sk.boneInverses[i].clone().invert(), p = new V(), q = new Q(), s = new V(); m.decompose(p, q, s); this.restP[b.name] = p; this.restQ[b.name] = q; this.names.push(b.name); if (b.parent && (b.parent as THREE.Bone).isBone) this.parent[b.name] = b.parent.name; });
    const P = this.restP;
    for (const s of ['L', 'R']) {
      const pl = (a: string, b: string, c: string) => { const A = P[a + s], C = P[c + s], B = P[b + s]; const d = C.clone().sub(A).normalize(); return B.clone().sub(A).addScaledVector(d, -B.clone().sub(A).dot(d)).normalize(); };
      this.pole['arm' + s] = pl('upperarm_', 'forearm_', 'hand_'); this.pole['leg' + s] = new V(0, 0, 1);
      const d = P['middle1_' + s].clone().sub(P['hand_' + s]).normalize(), c = P['middle3_' + s].clone().sub(P['middle1_' + s]); this.handDir[s] = d;
      const across = P['index1_' + s].clone().sub(P['pinky1_' + s]).normalize(); const n = d.clone().cross(across).normalize(); if (n.dot(c) < 0) n.negate(); this.palm[s] = n; this.curlAx[s] = d.clone().cross(n).normalize();
    }
  }
  solve(p: Pose, out: Solved = {}): { q: Solved; hip: THREE.Vector3 } {
    const P = this.restP, D: Record<string, THREE.Quaternion> = {}, W: Record<string, THREE.Vector3> = {};
    const hip = v(p.hip); D.hips = eul(...p.hipR); W.hips = hip;
    const child = (n: string, par: string) => W[n] = P[n].clone().sub(P[par]).applyQuaternion(D[par]).add(W[par]);
    child('spine1', 'hips'); D.spine1 = D.hips.clone().multiply(eul(p.sp * .3, p.tw * .3, p.ln * .3));
    child('spine2', 'spine1'); D.spine2 = D.spine1.clone().multiply(eul(p.sp * .38, p.tw * .35, p.ln * .35));
    child('spine3', 'spine2'); D.spine3 = D.spine2.clone().multiply(eul(p.sp * .32, p.tw * .35, p.ln * .35));
    child('neck', 'spine3'); D.neck = D.spine3.clone().multiply(eul(p.hd[0] * .45, p.hd[1] * .45, p.hd[2] * .45));
    child('head', 'neck'); D.head = D.neck.clone().multiply(eul(p.hd[0] * .55, p.hd[1] * .55, p.hd[2] * .55));
    for (const s of ['L', 'R'] as const) {
      const sg = s === 'L' ? 1 : -1;
      const T = v(p[`h${s}`]); child('shoulder_' + s, 'spine3');
      const lift = THREE.MathUtils.clamp((T.y - (W['shoulder_' + s].y - .05)) * 40, 0, 16) + p.sh; D['shoulder_' + s] = D.spine3.clone().multiply(eul(0, 0, sg * lift));
      child('upperarm_' + s, 'shoulder_' + s);
      this.limb(W, D, 'upperarm_' + s, 'forearm_' + s, 'hand_' + s, T, v(p[`e${s}`]), this.pole['arm' + s]);
      const w = p[`a${s}`]; let H = D['forearm_' + s].clone();
      if (w > 0) {
        const tgt = swing(this.handDir[s], this.palm[s], v(p[`d${s}`]), v(p[`n${s}`])); H.slerp(tgt, w);
        // sebagian puntiran pergelangan dibagi ke lengan bawah
        const ax = P['hand_' + s].clone().sub(P['forearm_' + s]).normalize(); const rel = D['forearm_' + s].clone().invert().multiply(H); const pr = ax.dot(new V(rel.x, rel.y, rel.z)); const t = new Q(ax.x * pr, ax.y * pr, ax.z * pr, rel.w).normalize(); if (t.w < 0) t.set(-t.x, -t.y, -t.z, -t.w); D['forearm_' + s].multiply(new Q().slerp(t, .55));
      }
      D['hand_' + s] = H; const c = p[`c${s}`];
      for (const f of ['index', 'middle', 'ring', 'pinky']) [58, 82, 48].reduce((acc, deg, i) => { const q = acc.clone().multiply(new Q().setFromAxisAngle(this.curlAx[s], deg * rad * (c - .22) * (f === 'index' ? .92 : 1))); D[`${f}${i + 1}_${s}`] = q; return q; }, H);
      [18, 22, 26].reduce((acc, deg, i) => { const q = acc.clone().multiply(new Q().setFromAxisAngle(this.palm[s], -sg * deg * rad * (c - .22)).multiply(new Q().setFromAxisAngle(this.curlAx[s], deg * .5 * rad * (c - .22)))); D[`thumb${i + 1}_${s}`] = q; return q; }, H);
      child('thigh_' + s, 'hips');
      this.limb(W, D, 'thigh_' + s, 'shin_' + s, 'foot_' + s, v(p[`f${s}`]), v(p[`k${s}`]), this.pole['leg' + s]);
      D['foot_' + s] = eul(...p[`p${s}`]); D['toe_' + s] = D['foot_' + s].clone().multiply(eul(p[`t${s}`], 0, 0));
      if (P['kainF_' + s]) { D['kainF_' + s] = D.hips.clone().slerp(D['thigh_' + s], .82); D['kainB_' + s] = D.hips.clone().slerp(D['thigh_' + s], .55); }
    }
    for (const n of this.names) { const par = this.parent[n]; const q = out[n] ?? (out[n] = new Q()); if (!D[n]) { D[n] = D[par] ?? new Q(); } q.copy(D[n]).multiply(this.restQ[n]); if (par) q.premultiply((D[par] ?? new Q()).clone().multiply(this.restQ[par]).invert()); }
    return { q: out, hip };
  }
  private limb(W: Record<string, THREE.Vector3>, D: Record<string, THREE.Quaternion>, a: string, b: string, c: string, T: THREE.Vector3, pole: THREE.Vector3, rp: THREE.Vector3) {
    const P = this.restP, l1 = P[a].distanceTo(P[b]), l2 = P[b].distanceTo(P[c]), A = W[a]; const d = T.clone().sub(A); let L = d.length(); L = THREE.MathUtils.clamp(L, Math.abs(l1 - l2) + .02, (l1 + l2) * .999); d.normalize();
    const pp = pole.clone().addScaledVector(d, -pole.dot(d)); if (pp.lengthSq() < 1e-6) pp.set(0, 0, 1).addScaledVector(d, -d.z); pp.normalize();
    const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)); const E = A.clone().addScaledVector(d, x).addScaledVector(pp, h), H = A.clone().addScaledVector(d, L);
    W[b] = E; W[c] = H; D[a] = swing(P[b].clone().sub(P[a]), rp, E.clone().sub(A), pp); D[b] = swing(P[c].clone().sub(P[b]), rp, H.clone().sub(E), pp);
  }
}
const keysP = Object.keys(STAND) as (keyof Pose)[];
export function mixPose(a: Pose, b: Pose, t: number): Pose { const o = {} as any; for (const k of keysP) { const x = a[k] as any, y = b[k] as any; o[k] = typeof x === 'number' ? x + (y - x) * t : [x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t]; } return o; }
export const P = (o: Partial<Pose>, base: Pose = STAND): Pose => ({ ...base, ...o });
export interface Key { t: number; p: Pose; }
/** Kurva halus melalui semua pose kunci: gerakan mengalir lewat pose antara tanpa berhenti di tiap kunci, tanpa melampaui pose, dan benar-benar diam bila dua kunci berurutan sama. */
export function curve(keys: Key[]): (t: number) => Pose {
  const flat = keys.map(k => keysP.flatMap(n => k.p[n] as any) as number[]), T = keys.map(k => k.t), N = keys.length, W = flat[0].length; const M = flat.map(() => new Array<number>(W).fill(0));
  for (let i = 1; i < N - 1; i++) { const h0 = T[i] - T[i - 1], h1 = T[i + 1] - T[i]; if (h0 <= 0 || h1 <= 0) continue; for (let c = 0; c < W; c++) { const a = (flat[i][c] - flat[i - 1][c]) / h0, b = (flat[i + 1][c] - flat[i][c]) / h1; if (a * b > 0) { const w1 = 2 * h1 + h0, w2 = h1 + 2 * h0; M[i][c] = (w1 + w2) / (w1 / a + w2 / b); } } }
  return t => { let i = 0; while (i < N - 2 && T[i + 1] <= t) i++; const h = T[i + 1] - T[i], u = h > 0 ? Math.min(1, Math.max(0, (t - T[i]) / h)) : 1, u2 = u * u, u3 = u2 * u; const a = 2 * u3 - 3 * u2 + 1, b = (u3 - 2 * u2 + u) * h, c = 1 - a, d = (u3 - u2) * h; const A = flat[i], B = flat[i + 1], P0 = M[i], P1 = M[i + 1], o = {} as any; let k = 0; const g = () => { const v = A[k] * a + P0[k] * b + B[k] * c + P1[k] * d; k++; return v; }; for (const n of keysP) o[n] = typeof STAND[n] === 'number' ? g() : [g(), g(), g()]; return o; };
}
/** Lengan yang melewati titik kritis (mis. tangan naik ke atas kepala) bisa terpuntir dalam satu bingkai; puntiran itu disebar ke bingkai sekitarnya. */
function soften(v: Float32Array, n: number, lim: number) { const a = new Q(), b = new Q(), c = new Q(), g = (q: THREE.Quaternion, i: number) => q.fromArray(v, i * 4), bad = new Uint8Array(n); for (let it = 0; it < 90; it++) { let any = false; bad.fill(0); for (let i = 1; i < n; i++) if (g(a, i - 1).angleTo(g(b, i)) > lim) { any = true; for (let j = Math.max(1, i - 3); j <= Math.min(n - 2, i + 2); j++) bad[j] = 1; } if (!any) return; for (let i = 1; i < n - 1; i++) if (bad[i]) { g(a, i - 1).slerp(g(b, i + 1), .5); g(c, i).slerp(a, .6).toArray(v, i * 4); } } for (let i = 1; i < n; i++) if (g(a, i - 1).dot(g(b, i)) < 0) { b.set(-b.x, -b.y, -b.z, -b.w); b.toArray(v, i * 4); } }
/** Bangun AnimationClip dari pose kunci (dipakai AnimationMixer). mod: gerak halus tambahan per waktu. */
export function buildClip(rig: Rig, name: string, keys: Key[], mod?: (p: Pose, t: number) => Pose, fps = 18, only?: (bone: string) => boolean): THREE.AnimationClip {
  const dur = keys[keys.length - 1].t, at = curve(keys), calm = name.startsWith('Shalat') || name === 'Doa', breath = dur > 2.4 && !name.includes('idur') ? Math.PI * 2 * Math.max(1, Math.round(dur / 3.6)) / dur : 0, n = Math.max(2, Math.round(dur * fps) + 1), times = new Float32Array(n), names = rig.names.filter(b => !b.startsWith('eye') && (!only || only(b)));
  const val: Record<string, Float32Array> = {}; names.forEach(b => val[b] = new Float32Array(n * 4)); const hp = new Float32Array(n * 3); const prev: Solved = {};
  for (let i = 0; i < n; i++) {
    const t = times[i] = dur * i / (n - 1); let p = at(t); /* badan dan kepala bergerak sedikit lebih dulu daripada tangan, seperti gerak tubuh asli */ if (!calm) { const q = at(Math.min(dur, t + .045)), r = at(Math.min(dur, t + .09)); p.hd = r.hd; p.sp = q.sp; p.tw = q.tw; } if (breath) { const b = Math.sin(t * breath); p.sh += .9 + b * .9; p.sp -= b * .45; p.hd = [p.hd[0] + b * .4, p.hd[1], p.hd[2]]; } if (mod) p = mod({ ...p }, t); const { q, hip } = rig.solve(p);
    for (const b of names) { const c = q[b]; if (prev[b] && prev[b].dot(c) < 0) c.set(-c.x, -c.y, -c.z, -c.w); prev[b] = c.clone(); c.toArray(val[b], i * 4); } hip.toArray(hp, i * 3);
  }
  for (const b of names) if (/^(shoulder|upperarm|forearm|hand|thigh|shin)/.test(b)) soften(val[b], n, dur / (n - 1) * 7);
  const tr: THREE.KeyframeTrack[] = names.map(b => new THREE.QuaternionKeyframeTrack(b + '.quaternion', times as any, val[b] as any)); if (!only) tr.push(new THREE.VectorKeyframeTrack('hips.position', times as any, hp as any));
  return new THREE.AnimationClip(name, dur, tr);
}
