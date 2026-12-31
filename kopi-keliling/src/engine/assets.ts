import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { Rig } from './rig'; import { makeClips, mergeArms } from './clips'; import { NpcFactory } from './npcMesh'; import { dress } from './materials'; import { makeMoves } from './moves';
/** Pemuat aset dengan progres nyata (berdasarkan byte yang diterima). */
export interface Assets { egi: THREE.Group; skeleton: THREE.Skeleton; bind: THREE.Matrix4; face: THREE.SkinnedMesh | null; rig: Rig; clips: THREE.AnimationClip[]; npc: NpcFactory; m: Record<string, THREE.Group>; clip: (n: string) => THREE.AnimationClip | undefined; }
export const A = {} as Assets;
const SIZE: Record<string, number> = { egi: 2902, egi_ringan: 2015, npc: 760, anto: 763, kontrakan: 833, masjid: 380, toko: 1949, bengkel: 197, warga: 733, rumahku: 500, tambahan: 900, timur: 2900, bangun: 99, atm: 123, kendaraan: 1781, crf: 700, alam: 260, properti: 256, panda: 150 };
const AO = ['atm', 'kontrakan', 'masjid', 'toko', 'bengkel', 'warga', 'rumahku', 'tambahan', 'timur', 'bangun'];
/** build "halaman": model dikemas {"b64":"..."} untuk hosting yang tidak melayani .glb */
const PAGE = import.meta.env.MODE === 'halaman';
const url = (n: string) => `${import.meta.env.BASE_URL}models/${n}.${PAGE ? 'json' : 'glb'}`;
/** membuka {"b64":"..."} sambil diunduh, tanpa menyimpan teks utuhnya di memori */
const B64 = new Uint8Array(256).fill(255); 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'.split('').forEach((c, i) => { B64[c.charCodeAt(0)] = i; });
function pembuka() { let lewat = 8, a = 0, n = 0, tutup = false; return (u: Uint8Array): Uint8Array => { const o = new Uint8Array(Math.ceil(u.length * .75) + 3); let k = 0; for (let i = 0; i < u.length && !tutup; i++) { if (lewat) { lewat--; continue; } const c = u[i]; if (c === 34 || c === 61) { tutup = true; break; } const v = B64[c]; if (v === 255) continue; a = (a << 6 | v) & 0xffffff; n += 6; if (n >= 8) { n -= 8; o[k++] = a >> n & 255; } } return o.subarray(0, k); }; }
const nap = () => new Promise<void>(r => setTimeout(r, 0));
async function fetchBuf(n: string, on: (b: number) => void, tries = 3): Promise<ArrayBuffer> {
  for (let i = 0; ; i++) try {
    const r = await fetch(url(n)); if (!r.ok) throw new Error(`${n}: HTTP ${r.status}`); const buka = PAGE ? pembuka() : (u: Uint8Array) => u; if (!r.body) { const b = new Uint8Array(await r.arrayBuffer()); on(b.length * (PAGE ? .75 : 1)); return buka(b).slice().buffer as ArrayBuffer; }
    const rd = r.body.getReader(), parts: Uint8Array[] = []; let len = 0, isi = 0; for (;;) { const { done, value } = await rd.read(); if (done) break; len += value.length; const v = buka(value); parts.push(v); isi += v.length; on(len * (PAGE ? .75 : 1)); }
    const out = new Uint8Array(isi); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; } return out.buffer;
  } catch (e) { if (i >= tries - 1) throw e; await new Promise(r => setTimeout(r, 600 * (i + 1))); }
}
let L0: GLTFLoader; let barat: Promise<void> | null = null;
/** kawasan bisnis dimuat di latar setelah gim jalan, supaya layar muat awal tetap cepat */
export function loadBarat() { return barat ??= (async () => { for (const n of ['barat', 'barat2', 'isi', 'mobil', 'kit4']) { const b = await fetchBuf(n, () => { }), g = await L0.parseAsync(b, ''); dress(g.scene, n.startsWith('barat') || n === 'kit4' ? 'ao_' + n : undefined); await nap(); A.m[n] = g.scene as THREE.Group; } })().catch(e => { barat = null; throw e; }); }
/** satu pustaka model, dimuat sekali saat dibutuhkan */ const libs: Record<string, Promise<void>> = {}; export const punya = (n: string) => !!A.m?.[n];
export function loadLib(n: string, ao?: string) { return libs[n] ??= (async () => { if (A.m[n]) return; const b = await fetchBuf(n, () => { }), g = await L0.parseAsync(b, ''); dress(g.scene, ao); A.m[n] = g.scene as THREE.Group; await nap(); })().catch(e => { delete libs[n]; throw e; }); }
/** bangunan kota, industri, dan desa: dimuat saat pertama kali bepergian */ let kit: Promise<void> | null = null;
export function loadKit(on: (p: number) => void = () => { }) { return kit ??= (async () => { await loadBarat(); let n = 0; for (const k of ['kit1', 'kit2', 'kit3']) { const b = await fetchBuf(k, () => { }), g = await L0.parseAsync(b, ''); dress(g.scene, 'ao_' + k); A.m[k] = g.scene as THREE.Group; on(++n / 3); await nap(); } })().catch(e => { kit = null; throw e; }); }
export async function loadAssets(light: boolean, on: (p: number) => void) {
  const eg = light ? 'egi_ringan' : 'egi', names = [eg, 'npc', 'anto', ...AO, 'kendaraan', 'crf', 'alam', 'properti', 'panda']; const got: Record<string, number> = {}, total = names.reduce((a, n) => a + SIZE[n] * 1024, 0);
  const upd = () => on(Math.min(.86, Object.values(got).reduce((a, b) => a + b, 0) / total * .86)); const L = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const fonts = ["700 20px 'Baloo 2'", "600 20px 'Baloo 2'", "700 20px 'Plus Jakarta Sans'", "600 20px 'Plus Jakarta Sans'"].map(f => document.fonts.load(f).catch(() => []));
  const res = await Promise.all(names.map(async n => { const b = await fetchBuf(n, x => { got[n] = x; upd(); }); return L.parseAsync(b, ''); })); await Promise.all(fonts); on(.88); await nap();
  A.m = {}; let egi = res[0]; names.forEach((n, i) => { A.m[n] = res[i].scene as THREE.Group; if (i === 0) A.m.egi = res[i].scene as THREE.Group; });
  for (const n of names.slice(3)) { dress(A.m[n], AO.includes(n) ? 'ao_' + n : undefined); await nap(); } on(.92);
  A.egi = egi.scene as THREE.Group; A.face = null; let sk: THREE.SkinnedMesh | null = null;
  A.egi.traverse(o => { const m = o as THREE.SkinnedMesh; if (!m.isMesh) return; m.frustumCulled = false; m.castShadow = m.receiveShadow = true; if (m.isSkinnedMesh) { sk ??= m; if (m.morphTargetInfluences) { m.morphTargetInfluences.fill(0); if (m.morphTargetDictionary && 'kedip' in m.morphTargetDictionary) A.face = m; } } });
  if (!sk) throw new Error('Karakter utama tidak memiliki rig'); A.skeleton = (sk as THREE.SkinnedMesh).skeleton; A.bind = (sk as THREE.SkinnedMesh).bindMatrix.clone();
  A.rig = new Rig(A.skeleton); const base = egi.animations.map(c => { c.tracks = c.tracks.filter(t => !/morph/i.test(t.name)); return c; }); await nap(); const custom = makeClips(A.rig); on(.96); await nap();
  const walk = base.find(c => c.name === 'Walk')!, bw = custom.find(c => c.name === 'Bawa')!, gl = custom.find(c => c.name === 'PegangGelas')!;
  A.clips = [...base, ...custom, mergeArms(A.rig, walk, bw, 'JalanBawa'), mergeArms(A.rig, walk, gl, 'JalanGelas')];
  /* gerakan keseharian dibuat saat pertama kali dipakai supaya pemuatan tetap ringan */ const lazy = makeMoves(A.rig, walk), idx = new Map(A.clips.map(c => [c.name, c])); A.clip = n => { let c = idx.get(n); if (!c && lazy[n]) { c = lazy[n](A.clip); idx.set(n, c); } return c; };
  L0 = L; A.npc = new NpcFactory(A.m.npc, A.rig, A.skeleton, { anto: A.m.anto }); on(1); await nap();
}
/** Ambil salinan properti berdasarkan nama. */
export function prop(name: string, lib = 'properti'): THREE.Object3D { const o = A.m[lib].getObjectByName(name); if (!o) { console.warn('properti tidak ada', name); return new THREE.Object3D(); } const c = o.clone(true); return c; }
