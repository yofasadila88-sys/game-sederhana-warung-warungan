import * as THREE from 'three';
import { Character } from './character.js';
import { costume } from './costumes.js';
import { SHOES } from '../state/catalog.js';

// Karakter dari model 3D jadi (bukan bentuk buatan kode); daftarnya di MODELS. Gerakannya memakai animasi yang sama dengan karakter lain:
// pose tiap sendi dihitung oleh Character, lalu disalin ke tulang model di sini.
const SEAT = 0.14; // tinggi tulang pinggul saat duduk (satuan model)
const GROUNDED = new Set(['idle', 'sapa', 'run', 'stumble', 'happy']);
// ekspresi game -> bentuk wajah model
const FACE = {
  netral: {}, senyum: { senyum: 0.75 }, ketawa: { senyum: 1, mulutBuka: 0.75, alisNaik: 0.5 }, kaget: { mulutBuka: 0.9, alisNaik: 1 },
  sedih: { monyong: 0.45 }, kedip: { kedip: 1 },
};
const MORPH = ['kedip', 'mulutBuka', 'senyum', 'monyong', 'mulutLebar', 'alisNaik'];
const Q = () => new THREE.Quaternion(); const E = new THREE.Euler(); const V = THREE.Vector3; const DOWN = new V(0, -1, 0);

const HITAM = [0.004, 0.004, 0.02];
// pakai: warna baju khasnya (linear). khas: bagian yang hanya tampil dengan baju khas. lengan/kain: sudut ekstra lengan, pengulangan serat kain pada UV kostum.
const MODELS = {
  yofasadila: {
    scale: 0.95, lift: 0.02, arm: 0.1, cape: [1.44, -0.17], aset: () => import('./yofasadila-aset.js'),
    baju: ['jaket', 'kaos'], pakai: { jaket: [0.07, 0.082, 0.04], lengan: [0.07, 0.082, 0.04], kaos: [0.74, 0.73, 0.7], celana: [0.4, 0.3, 0.185], rib: [0.04, 0.047, 0.023] },
    sepatu: [0.74, 0.73, 0.71], aksen: [0.05, 0.07, 0.03], khas: [],
  },
  anto: {
    scale: 1.04, lift: 0, arm: 0.06, cape: [1.31, -0.13], aset: () => import('./anto-aset.js'),
    baju: ['baju', 'kerah'], pakai: { baju: HITAM.map((x) => x * 2.2), lengan: HITAM.map((x) => x * 2.2), kerah: HITAM.map((x) => x * 2), celana: [0.42, 0.3, 0.2] },
    sepatu: [0.02, 0.022, 0.028], aksen: [0.02, 0.02, 0.02], khas: ['logo', 'tas'], serat: { baju: [14, 9], kerah: [14, 9], lengan: [5, 4], celana: [6, 10] },
  },
};
export const isModel = (id) => id in MODELS;
const siap = {}; const loading = {};
export const ready = (id) => !!siap[id];
/** Memuat model sekali; bila gagal (misalnya koneksi putus) boleh dicoba lagi. */
export const load = (id) => (loading[id] ??= MODELS[id].aset().then(async (m) => {
  const tex = {};
  await Promise.all(Object.entries(m.gambar).map(async ([k, src]) => {
    const img = new Image(); img.src = src; await img.decode();
    const t = (tex[k] = new THREE.Texture(img)); t.flipY = false; t.anisotropy = 4; t.needsUpdate = true;
    if (k === 'kain' || k === 'rib') t.wrapS = t.wrapT = THREE.RepeatWrapping; else t.colorSpace = THREE.SRGBColorSpace;
  }));
  siap[id] = { meta: m.meta, data: m.data, tex };
}).catch((e) => { delete loading[id]; throw e; }));

function geometries({ meta, data }) {
  const out = {};
  for (const [k, p] of Object.entries(meta.parts)) {
    const g = new THREE.BufferGeometry(); const n = p.n;
    const real = (off, by) => { const a = new Int16Array(data, off, n * 3); return new THREE.BufferAttribute(Float32Array.from(a, (x) => x / by), 3); };
    g.setAttribute('position', real(p.pos, 16000));
    g.setAttribute('normal', new THREE.BufferAttribute(Float32Array.from(new Int8Array(data, p.nor, n * 3), (x) => x / 127), 3));
    if (p.uv !== undefined) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(data, p.uv, n * 2), 2));
    if (p.uv2 !== undefined) g.setAttribute('uv1', new THREE.BufferAttribute(new Float32Array(data, p.uv2, n * 2), 2));
    if (p.col !== undefined) g.setAttribute('color', new THREE.BufferAttribute(Float32Array.from(new Uint8Array(data, p.col, n * 3), (x) => (x / 255) ** 2), 3));
    g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(data, p.j, n * 4), 4));
    g.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint8Array(data, p.w, n * 4), 4, true));
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(data, p.ix, p.ic), 1));
    if (p.mo) { g.morphTargetsRelative = true; g.morphAttributes.position = p.mo.map((o) => real(o, 200000)); }
    out[k] = g;
  }
  return out;
}

export class ModelCharacter extends Character {
  build() {
    const aset = siap[this.id]; const { meta, data, tex } = aset; const conf = (this.conf = MODELS[this.id]);
    const M = (o) => new THREE.MeshStandardMaterial({ roughness: 0.8, ...o });
    const serat = (k) => { // serat kain; tanpa UV sendiri memakai UV kostum yang diulang
      if (!conf.serat) return { normalMap: tex.kain, side: THREE.DoubleSide };
      const t = tex.kain.clone(); t.channel = 1; t.repeat.set(...conf.serat[k]); return { normalMap: t, side: THREE.DoubleSide };
    };
    const rambut = tex.rambut ? { map: tex.rambut, color: '#8a8480', envMapIntensity: 0.3, alphaTest: 0.5 } : { vertexColors: true, color: '#8c8c8c', envMapIntensity: 0.2 };
    const mat = (this.mat = {
      kulit: M({ map: tex.kulit, roughness: 0.56 }), mulut: M({ vertexColors: true, roughness: 0.4 }), kaki: M({ map: tex.kaki ?? null, roughness: 0.58 }),
      mata: M({ map: tex.mata ?? null, vertexColors: !tex.mata, roughness: 0.1 }), rambut: M({ ...rambut, roughness: 0.85, side: THREE.DoubleSide }), bulu: M({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide }),
      polos: M({ vertexColors: true, roughness: 0.75 }), ...Object.fromEntries([...conf.baju, 'lengan', 'celana'].map((k) => [k, M(serat(k))])),
      rib: M({ normalMap: tex.rib ?? null, side: THREE.DoubleSide }), logo: M({ map: tex.logo ?? null, side: THREE.DoubleSide, transparent: true, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), tas: M({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide }),
      keras: M({ vertexColors: true, roughness: 0.3 }), lensa: M({ color: '#cfe0ea', roughness: 0.05, transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide }), sepatu: M({ roughness: 0.42 }), aksen: M({ roughness: 0.6 }),
      cape: M({ side: THREE.DoubleSide }),
    });
    this.model = new THREE.Group(); this.model.scale.setScalar(conf.scale); this.root.add(this.model);
    // tulang
    const at = meta.bones.map(([, , x, y, z]) => new V(x, y, z)); const ix = (this.ix = Object.fromEntries(meta.bones.map(([n], i) => [n, i])));
    const inv = []; this.bindQ = []; const f = new Float32Array(data, meta.bind, meta.bones.length * 16);
    this.bones = meta.bones.map(([name, p], i) => {
      const m = new THREE.Matrix4().fromArray(f, i * 16); inv.push(m); const b = new THREE.Bone(); b.name = name;
      const w = m.clone().invert(); this.bindQ.push(Q().setFromRotationMatrix(w));
      const parentInv = p < 0 ? null : inv[p]; if (parentInv) w.premultiply(parentInv);
      w.decompose(b.position, b.quaternion, b.scale); b.scale.setScalar(1);
      if (meta.curl[name]) b.quaternion.fromArray(meta.curl[name]);
      return b;
    });
    meta.bones.forEach(([, p], i) => (p < 0 ? this.model : this.bones[p]).add(this.bones[i]));
    this.rest = this.bones.map((b) => b.quaternion.clone()); this.parent = meta.bones.map(([, p]) => p);
    const skeleton = new THREE.Skeleton(this.bones, inv);
    this.model.updateMatrixWorld(true); const bindM = new THREE.Matrix4();
    this.meshes = Object.entries(geometries(aset)).map(([k, g]) => {
      const m = new THREE.SkinnedMesh(g, mat[k]); m.bind(skeleton, bindM); m.name = k;
      m.frustumCulled = false; m.castShadow = !['mulut', 'mata', 'bulu', 'lensa', 'logo'].includes(k); m.receiveShadow = k !== 'rambut'; this.model.add(m); return m;
    });
    this.faces = this.meshes.filter((m) => m.morphTargetInfluences);
    // lengan pada model terentang; diluruskan ke bawah supaya cocok dengan pose dasar game
    const align = (a, b) => Q().setFromUnitVectors(at[ix[b]].clone().sub(at[ix[a]]).normalize(), DOWN);
    this.drive = []; const add = (n, src, al) => { if (n in ix) this.drive[ix[n]] = { src, q: al ? al.multiply(this.bindQ[ix[n]]) : this.bindQ[ix[n]].clone() }; };
    add('hips', 'hips'); add('spine1', 's1'); add('spine2', 's2'); add('spine3', 'spine'); add('neck', 'neck'); add('head', 'head');
    for (const s of ['L', 'R']) {
      add(`shoulder_${s}`, `c${s}`); add(`upperarm_${s}`, `a${s}`, align(`upperarm_${s}`, `forearm_${s}`));
      add(`forearm_${s}`, `e${s}`, align(`forearm_${s}`, `hand_${s}`)); add(`hand_${s}`, `e${s}`, align(`forearm_${s}`, `hand_${s}`));
      add(`thigh_${s}`, `l${s}`, align(`thigh_${s}`, `shin_${s}`)); add(`shin_${s}`, `k${s}`, align(`shin_${s}`, `foot_${s}`)); add(`foot_${s}`, `f${s}`);
      add(`kainF_${s}`, `h${s}`); add(`kainB_${s}`, 'hips');
    }
    this.w = Object.fromEntries(['hips', 's1', 's2', 'spine', 'neck', 'head', ...['c', 'a', 'e', 'l', 'k', 'f', 'h'].flatMap((x) => [`${x}L`, `${x}R`])].map((k) => [k, Q()]));
    this.world = this.bones.map(Q); this.pos = this.bones.map(() => new V());
    this.footY = Math.min(at[ix.foot_L].y, at[ix.toe_L].y + conf.lift); this.stand = at[0].y;
    this.j = { head: this.bones[ix.head] };
    const cg = new THREE.PlaneGeometry(0.42, 0.52, 8, 8).translate(0, -0.26, 0); this.capeBase = cg.attributes.position.array.slice();
    this.cape = new THREE.Mesh(cg, mat.cape); this.cape.castShadow = true; this.cape.position.set(0, ...conf.cape); this.cape.scale.setScalar(1.35);
    const back = new THREE.Group(); back.matrixAutoUpdate = false; back.matrix.copy(inv[ix.spine3]); back.add(this.cape); this.bones[ix.spine3].add(back);
    this.solve(this.pose);
  }

  setOutfit(id) {
    const m = this.mat; const { conf } = this; const own = id === 'hiu'; const c = own ? null : costume(id);
    const wear = (mat, map, color) => {
      mat.map = null;
      if (map) { this.maps ??= {}; mat.map = this.maps[map.uuid] ??= Object.assign(map.clone(), { channel: 1, wrapS: THREE.RepeatWrapping }); }
      mat.color.set('#ffffff'); if (color) mat.color.setRGB(...color);
      mat.normalScale.setScalar(map ? 0.5 : 1); mat.metalness = c?.metal ? 0.45 : 0; mat.roughness = c?.metal ? 0.4 : 0.8; mat.needsUpdate = true;
    };
    for (const k of conf.baju) wear(m[k], c?.shirt, own && conf.pakai[k]);
    wear(m.lengan, c?.sleeve, own && conf.pakai.lengan);
    for (const k of ['celana', 'rib']) if (own && conf.pakai[k]) m[k].color.setRGB(...conf.pakai[k]); else if (c) m[k].color.set(c.shorts);
    for (const x of this.meshes) if (conf.khas.includes(x.name)) x.visible = own;
    this.cape.visible = !!c?.cape; if (c?.cape) m.cape.color.set(c.cape);
  }

  setShoes(id) {
    const s = SHOES.find((x) => x.id === id); const { sepatu, aksen } = this.mat; const own = id === 'putih';
    if (own) { sepatu.color.setRGB(...this.conf.sepatu); aksen.color.setRGB(...this.conf.aksen); } else { sepatu.color.set(s.color); aksen.color.set(s.accent); }
    sepatu.metalness = aksen.metalness = s.metal ? 0.7 : 0; sepatu.roughness = s.metal ? 0.28 : 0.42;
    aksen.emissive.set(s.glow && !own ? s.accent : '#000000'); aksen.emissiveIntensity = 0.7;
  }

  applyPose(p) { this.solve(p); }
  applyFace(face, dt) {
    const want = FACE[face] ?? FACE.netral; const k = 1 - Math.exp(-(face === 'kedip' ? 45 : 16) * dt);
    for (const m of this.faces) MORPH.forEach((n, i) => { m.morphTargetInfluences[i] += ((want[n] ?? 0) - m.morphTargetInfluences[i]) * k; });
  }

  solve(p) {
    const { w } = this; const set = (q, x, y, z, base) => { q.setFromEuler(E.set(x, y, z)); if (base) q.premultiply(base); return q; };
    set(w.hips, p.pitch, p.yaw, p.roll); set(w.spine, p.spineX, p.spineY, p.spineZ, w.hips);
    w.s1.slerpQuaternions(w.hips, w.spine, 0.3); w.s2.slerpQuaternions(w.hips, w.spine, 0.65);
    set(w.head, p.headX, p.headY, p.headZ, w.spine); w.neck.slerpQuaternions(w.spine, w.head, 0.45);
    for (const [s, d] of [['L', 1], ['R', -1]]) {
      const az = p[`a${s}z`] + this.conf.arm; // bahu ikut terangkat saat lengan naik
      set(w[`c${s}`], 0, 0, d * 0.38 * Math.max(0, az - 0.7), w.spine);
      set(w[`a${s}`], p[`a${s}x`], 0, d * az, w.spine); set(w[`e${s}`], p[`e${s}`], 0, 0, w[`a${s}`]);
      set(w[`l${s}`], p[`l${s}x`], 0, d * p[`l${s}z`], w.hips); set(w[`k${s}`], p[`k${s}`], 0, 0, w[`l${s}`]); set(w[`f${s}`], p[`f${s}`], 0, 0, w[`k${s}`]);
      w[`h${s}`].slerpQuaternions(w.hips, w[`l${s}`], 0.35);
    }
    const hips = this.bones[0]; hips.position.y = p.y / this.conf.scale + SEAT + (p.hipY - 0.115) / 0.385 * (this.stand - SEAT);
    for (let i = 0; i < this.bones.length; i++) {
      const b = this.bones[i]; const up = this.parent[i]; const d = this.drive[i];
      if (d) this.world[i].copy(w[d.src]).multiply(d.q); else this.world[i].multiplyQuaternions(this.world[up], this.rest[i]);
      if (up < 0) { b.quaternion.copy(this.world[i]); this.pos[i].copy(b.position); } else {
        b.quaternion.copy(this.world[up]).invert().multiply(this.world[i]);
        this.pos[i].copy(b.position).applyQuaternion(this.world[up]).add(this.pos[up]);
      }
    }
    if (GROUNDED.has(this.anim)) { // telapak tidak pernah menembus jalan
      const y = Math.min(...['foot_L', 'foot_R', 'toe_L', 'toe_R'].map((n) => this.pos[this.ix[n]].y)) - p.y / this.conf.scale;
      const low = this.footY - y; hips.position.y += this.anim === 'idle' || this.anim === 'sapa' ? low : Math.max(0, low);
    }
  }
}
