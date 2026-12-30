import { furGeometry, furMaterial } from './fur';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Rig } from './rig'; import { tex } from './materials';
/** Merakit NPC dari potongan npc.glb dan memberi skin ke rig humanoid. Mesh NPC 100% terpisah dari karakter utama. */
export interface Look { /** karakter utuh ber-rig dari GLB sendiri (bukan rakitan) */ model?: string; fem?: boolean; torso: 'badan_m' | 'badan_bapak' | 'badan_f'; parts: string[]; colors: Record<string, string>; scale?: number; wide?: number; /** benih bentuk wajah: rahang, hidung, bibir, dan alis berbeda tiap orang */ wajah?: string; }
/** ubah bentuk wajah sedikit menurut benih; kulit kepala dan leher tetap supaya rambut dan kerah pas */
function muka(g: THREE.BufferAttribute | THREE.InterleavedBufferAttribute, mat: string, benih: string) {
  let h = 2166136261; for (let i = 0; i < benih.length; i++) h = Math.imul(h ^ benih.charCodeAt(i), 16777619); const r = () => { h = Math.imul(h ^ h >>> 15, 2246822507) + 0x9e3779b9 | 0; return ((h ^ h >>> 13) >>> 0) / 4294967296 * 2 - 1; }; r(); const rahang = r() * .11, pipi = r() * .06, dagu = r() * .009, hid = r() * .011, hidL = r() * .3, bib = r() * .32, bibL = r() * .16, alis = r() * .0045, miring = r() * .005, o = new Float32Array(g.count * 3);
  for (let i = 0; i < g.count; i++) { let x = g.getX(i), y = g.getY(i), z = g.getZ(i); const bawah = smooth(1.69, 1.605, y) * smooth(1.5, 1.565, y), dpn = smooth(0, .07, z); x *= 1 + rahang * bawah + pipi * Math.exp(-(((y - 1.655) / .026) ** 2)) * dpn; const dg = smooth(1.625, 1.598, y) * smooth(1.53, 1.575, y) * smooth(.03, .09, z); if (mat.startsWith('bibir')) { y = 1.6295 + (y - 1.6295) * (1 + bib); x *= 1 + bibL; } else if (mat === 'rambut_npc' && y > 1.69) y += alis + miring * (Math.abs(x) / .05 - .5); else if (y > 1.63 && y < 1.7 && Math.abs(x) < .026 && z > .1) { const k = (1 - Math.abs(x) / .026) * Math.sin((y - 1.63) / .07 * Math.PI) * smooth(.1, .125, z); z += hid * k; x *= 1 + hidL * k; } y -= dagu * dg; o[i * 3] = x; o[i * 3 + 1] = y; o[i * 3 + 2] = z; }
  return new THREE.BufferAttribute(o, 3);
}
const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
type W = [string, number][];
export function skinGeometry(name: string, src: THREE.BufferGeometry, rig: Rig, boneIndex: Record<string, number>) {
  const g = src.clone(); for (const a of ['normal', 'uv']) { const at = g.getAttribute(a); if (at && !(at.array instanceof Float32Array && !(at as any).isInterleavedBufferAttribute)) { const f = new Float32Array(at.count * at.itemSize); for (let i = 0; i < at.count; i++) for (let k = 0; k < at.itemSize; k++) f[i * at.itemSize + k] = at.getComponent(i, k); g.setAttribute(a, new THREE.BufferAttribute(f, at.itemSize)); } } g.deleteAttribute('uv1'); const pos = g.getAttribute('position'), n = pos.count, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), P = rig.restP; const p = new THREE.Vector3();
  const along = (a: string, b: string) => { const A = P[a], B = P[b], d = B.clone().sub(A); return p.clone().sub(A).dot(d) / d.lengthSq(); };
  const spine = (y: number): W => { const ys: [string, number][] = [['hips', .93], ['spine1', 1.05], ['spine2', 1.2], ['spine3', 1.36]]; if (y <= ys[0][1]) return [['hips', 1]]; for (let i = 0; i < 3; i++) if (y < ys[i + 1][1]) { const t = smooth(ys[i][1], ys[i + 1][1], y); return [[ys[i][0], 1 - t], [ys[i + 1][0], t]]; } return [['spine3', 1]]; };
  const kind = /^(kepala|rambut|topi|aks_(kaca|kumis|jeng))/.test(name) ? 'head' : /^(badan|aks_|luar)/.test(name) ? 'torso' : /^lengan/.test(name) ? 'arm' : /^tangan/.test(name) ? 'hand' : /^(celana|kaki)/.test(name) ? 'leg' : /^rok/.test(name) ? 'skirt' : 'foot';
  const fingers = ['index', 'middle', 'ring', 'pinky', 'thumb'];
  if (kind === 'head' && !name.endsWith('_egi')) { const f = g.getAttribute('position').clone(); for (let i = 0; i < n; i++) { const y = f.getY(i), k = 1 + .09 * smooth(1.5, 1.62, y); f.setXYZ(i, f.getX(i) * k, 1.57 + (y - 1.57) * k, .02 + (f.getZ(i) - .02) * k); } g.setAttribute('position', f); }
  for (let i = 0; i < n; i++) {
    p.fromBufferAttribute(pos, i); const s = p.x >= 0 ? 'L' : 'R'; let w: W = [];
    if (kind === 'head') { const y = p.y; const t = smooth(1.575, 1.63, y), u = smooth(1.49, 1.56, y); w = name.includes('hijab') ? [['head', smooth(1.54, 1.63, y)], ['spine3', 1 - smooth(1.54, 1.63, y)]] : name.startsWith('kepala') ? [['head', t], ['neck', (1 - t) * u], ['spine3', (1 - t) * (1 - u)]] : name.includes('panjang') && y < 1.56 ? [['head', smooth(1.4, 1.56, y)], ['spine3', 1 - smooth(1.4, 1.56, y)]] : [['head', 1]]; }
    else if (kind === 'torso') { w = p.y < .9 && name.startsWith('luar') ? [] : spine(p.y); if (!w.length) { const m = smooth(-.08, .08, p.x), k = smooth(.95, .75, p.y) * .75; w = [['hips', 1 - k], ['thigh_L', k * m], ['thigh_R', k * (1 - m)]]; } else if (p.y > 1.33 && Math.abs(p.x) > .09) { const k = smooth(.09, .19, Math.abs(p.x)) * smooth(1.33, 1.42, p.y) * .55; w = [...w.map(([b, v]) => [b, v * (1 - k)] as [string, number]), ['shoulder_' + s, k]]; } }
    else if (kind === 'arm') { const a = along('upperarm_' + s, 'forearm_' + s), b = along('forearm_' + s, 'hand_' + s); if (a < .85 && b < .15) { const k = smooth(-.5, .3, a); w = [['shoulder_' + s, (1 - k) * .6], ['spine3', (1 - k) * .4], ['upperarm_' + s, k]]; } else { const k = smooth(-.14, .16, b), h = smooth(.9, 1.05, b); w = [['upperarm_' + s, 1 - k], ['forearm_' + s, k * (1 - h * .6)], ['hand_' + s, k * h * .6]]; } }
    else if (kind === 'hand') { let best = 'hand_' + s, bd = 1e9; for (const f of fingers) for (let q = 1; q <= 3; q++) { const A = P[`${f}${q}_${s}`], B = q < 3 ? P[`${f}${q + 1}_${s}`] : A.clone().add(A.clone().sub(P[`${f}2_${s}`]).normalize().multiplyScalar(.026)); const d = B.clone().sub(A), t = p.clone().sub(A).dot(d) / d.lengthSq(); if (t < (q === 1 ? -.05 : -.3)) continue; const D = p.distanceTo(A.clone().addScaledVector(d, Math.min(1, Math.max(0, t)))); if (D < bd && D < .0155) { bd = D; best = `${f}${q}_${s}`; } } w = [[best, 1]]; }
    else if (kind === 'leg') { const a = along('thigh_' + s, 'shin_' + s), b = along('shin_' + s, 'foot_' + s); if (p.y > .8) { const k = smooth(1.0, .84, p.y), m = smooth(-.05, .05, p.x); w = [['hips', 1 - k], ['thigh_L', k * m], ['thigh_R', k * (1 - m)]]; } else if (a < .86) w = [['thigh_' + s, 1]]; else { const k = smooth(-.12, .14, b), h = smooth(.96, 1.02, b); w = [['thigh_' + s, 1 - k], ['shin_' + s, k * (1 - h * .5)], ['foot_' + s, k * h * .5]]; } }
    else if (kind === 'skirt') { const y = p.y, m = smooth(-.15, .15, p.x), k = smooth(.97, .78, y), q = smooth(.66, .34, y); w = [['hips', 1 - k], ['thigh_L', k * m * (1 - q)], ['thigh_R', k * (1 - m) * (1 - q)], ['shin_L', k * m * q], ['shin_R', k * (1 - m) * q]]; }
    else { const F = P['foot_' + s], T = P['toe_' + s]; const t = (p.z - F.z) / (T.z - F.z); const k = smooth(.78, 1.05, t); w = p.y > .11 ? [['shin_' + s, smooth(.1, .15, p.y)], ['foot_' + s, 1 - smooth(.1, .15, p.y)]] : [['foot_' + s, 1 - k], ['toe_' + s, k]]; }
    w.sort((a, b) => b[1] - a[1]); w = w.slice(0, 4); const sum = w.reduce((a, b) => a + b[1], 0) || 1; w.forEach(([b, v], q) => { si[i * 4 + q] = boneIndex[b] ?? 0; sw[i * 4 + q] = v / sum; });
  }
  g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); return g;
}
const FIX: Record<string, [string, number]> = { mata_putih: ['#f6f3ee', .25], iris: ['#3a2114', .15], pupil: ['#070505', .1], kilau: ['#ffffff', .1], bulu_mata: ['#1a1210', .8], kancing: ['#e8e2d6', .3], hitam_kilap: ['#0b0b0c', .15], hitam: ['#19191a', .5], pita: ['#d6456a', .6], sol: ['#e6e0d4', .7], peci: ['#17171b', .85], sandal: ['#5a3a26', .7], celemek: ['#8a4f2a', .85], celemek2: ['#a3673a', .85], helm: ['#9c2a22', .2] };
export class NpcFactory {
  private geo = new Map<string, { mat: string; g: THREE.BufferGeometry }[]>(); private bi: Record<string, number> = {}; private mats = new Map<string, THREE.MeshStandardMaterial>();
  constructor(private lib: THREE.Object3D, private rig: Rig, private sk: THREE.Skeleton, private models: Record<string, THREE.Object3D> = {}) { sk.bones.forEach((b, i) => this.bi[b.name] = i); }
  private part(name: string) {
    let r = this.geo.get(name); if (r) return r; r = []; const o = this.lib.getObjectByName(name); if (!o) { console.warn('bagian NPC tidak ada', name); return []; }
    o.traverse(c => { const m = c as THREE.Mesh; if (m.isMesh) r!.push({ mat: (m.material as THREE.Material).name.replace(/\.\d+$/, ''), g: skinGeometry(name, m.geometry, this.rig, this.bi) }); }); this.geo.set(name, r); return r;
  }
  mat(name: string, color?: string) {
    const f = FIX[name]; const c = color ?? f?.[0] ?? '#ff00ff'; const k = name + c; let m = this.mats.get(k); if (m) return m;
    m = new THREE.MeshStandardMaterial({ color: c, roughness: f?.[1] ?? (/kulit/.test(name) ? .58 : /rambut/.test(name) ? .7 : .88), name, side: /celemek|rambut|hijab|sarung|bawahan|baju|topi|handuk|kaos/.test(name) ? THREE.DoubleSide : THREE.FrontSide });
    if (/^(baju|bawahan|hijab|celemek|topi|handuk|kaos)/.test(name)) { m.normalMap = tex('kain_n', false, .12); m.normalScale.setScalar(.35); m.map = tex('kain', true, .4); }
    if (name === 'sarung') { m.color.set(color ?? '#fff'); m.map = tex('sarung', true, .42); m.polygonOffset = true; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -2200; } if (name === 'kaca_helm') { m.transparent = true; m.opacity = .3; m.color.set('#223'); m.roughness = .05; }
    this.mats.set(k, m); return m;
  }
  /** potongan ber-skin untuk aksesori karakter utama (peci, sarung, celemek, helm) */
  accessory(name: string, skeleton: THREE.Skeleton, bind: THREE.Matrix4, colors: Record<string, string> = {}) { const g = new THREE.Group(); g.name = name; for (const { mat, g: ge } of this.part(name)) { const m = new THREE.SkinnedMesh(ge, this.mat(mat, colors[mat])); m.bind(skeleton, bind); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; g.add(m); } return g; }
  /** model utuh: bobot dari GLB dipetakan ke urutan tulang rangka bersama, jadi semua klip gerak langsung cocok */
  private whole(root: THREE.Group, skeleton: THREE.Skeleton, src: THREE.Object3D) {
    src.traverse(o => { const m = o as THREE.SkinnedMesh; if (!m.isSkinnedMesh) return; const g = m.geometry, k = 'whole_' + m.name; if (!g.userData[k]) { g.userData[k] = 1; const at = g.getAttribute('skinIndex'), n = new Uint16Array(at.count * 4); for (let i = 0; i < at.count; i++) for (let j = 0; j < 4; j++) n[i * 4 + j] = this.bi[m.skeleton.bones[at.getComponent(i, j)].name] ?? 0; g.setAttribute('skinIndex', new THREE.BufferAttribute(n, 4)); const mt = m.material as THREE.MeshStandardMaterial; mt.metalness = 0; mt.side = THREE.DoubleSide; mt.shadowSide = THREE.BackSide; }
      const hair = m.name.startsWith('rambut'); if (hair && !g.userData.fur) { g.userData.fur = furGeometry(g); g.userData.mat = furMaterial('#1d1714'); } else if (!hair) (m.material as THREE.MeshStandardMaterial).color.setScalar(.9);
      const me = new THREE.SkinnedMesh(hair ? g.userData.fur : g, hair ? g.userData.mat : m.material); me.bind(skeleton, new THREE.Matrix4()); me.castShadow = me.receiveShadow = true; me.frustumCulled = false; me.name = m.name; root.add(me); });
  }
  build(look: Look): { root: THREE.Group; skeleton: THREE.Skeleton } {
    const clones = new Map<THREE.Object3D, THREE.Bone>(); this.sk.bones.forEach(b => { const c = new THREE.Bone(); c.name = b.name; clones.set(b, c); });
    this.sk.bones.forEach(b => { const c = clones.get(b)!; const p = b.parent && clones.get(b.parent); if (p) p.add(c); });
    // kembalikan ke bind pose
    this.sk.bones.forEach(b => { const c = clones.get(b)!; const rp = this.rig.parent[b.name]; const m = new THREE.Matrix4().compose(this.rig.restP[b.name], this.rig.restQ[b.name], new THREE.Vector3(1, 1, 1)); if (rp) m.premultiply(new THREE.Matrix4().compose(this.rig.restP[rp], this.rig.restQ[rp], new THREE.Vector3(1, 1, 1)).invert()); m.decompose(c.position, c.quaternion, c.scale); });
    const root = new THREE.Group(); const top = this.sk.bones.filter(b => !this.rig.parent[b.name]).map(b => clones.get(b)!); top.forEach(t => root.add(t));
    const skeleton = new THREE.Skeleton(this.sk.bones.map(b => clones.get(b)!), this.sk.boneInverses.map(m => m.clone()));
    if (look.model) { this.whole(root, skeleton, this.models[look.model]); if (look.scale) root.scale.setScalar(look.scale); return { root, skeleton }; }
    // semua warna dipanggang ke vertex color -> 1 draw call per NPC (sarung bertekstur dipisah)
    const plain: THREE.BufferGeometry[] = [], tex_: THREE.BufferGeometry[] = []; const list = [look.torso, look.fem ? 'kepala_f' : 'kepala_m', 'tangan', ...look.parts]; const col = new THREE.Color();
    for (const n of list) for (const { mat, g } of this.part(n)) {
      const c = new THREE.BufferGeometry(); for (const a of ['position', 'normal', 'uv', 'skinIndex', 'skinWeight']) c.setAttribute(a, g.getAttribute(a)); c.setIndex(g.index); if (look.wajah && /^(kepala_|aks_kumis|aks_jenggot)/.test(n)) c.setAttribute('position', muka(g.getAttribute('position'), mat, look.wajah));
      if (mat === 'sarung') { tex_.push(c); continue; } if (mat === 'kaca_helm') continue;
      col.set(look.colors[mat] ?? FIX[mat]?.[0] ?? look.colors[mat.replace(/2$/, '')] ?? '#ff00ff'); const N = g.getAttribute('position').count, ca = new Float32Array(N * 3); for (let i = 0; i < N; i++) { ca[i * 3] = col.r; ca[i * 3 + 1] = col.g; ca[i * 3 + 2] = col.b; } c.setAttribute('color', new THREE.BufferAttribute(ca, 3)); plain.push(c);
    }
    if (!this.mats.has('npc')) { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .72, side: THREE.DoubleSide, name: 'npc' }); m.shadowSide = THREE.BackSide; this.mats.set('npc', m); }
    const mk = (gs: THREE.BufferGeometry[], m: THREE.Material) => { if (!gs.length) return; const me = new THREE.SkinnedMesh(mergeGeometries(gs)!, m); me.bind(skeleton, new THREE.Matrix4()); me.castShadow = me.receiveShadow = true; me.frustumCulled = false; root.add(me); };
    mk(plain, this.mats.get('npc')!); mk(tex_, this.mat('sarung'));
    if (look.scale) root.scale.set(look.scale * (look.wide ?? 1), look.scale, look.scale * (look.wide ?? 1)); return { root, skeleton };
  }
}
