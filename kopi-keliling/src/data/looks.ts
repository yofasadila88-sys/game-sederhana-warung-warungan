import type { Look } from '../engine/npcMesh';
const K = { a: '#c98f68', b: '#b57a52', c: '#9c6440', d: '#dba883', e: '#8a5636' };
const H = { hitam: '#17120f', uban: '#8d8a86', cokelat: '#2c1c13' };
const m = (kulit: string, o: Record<string, string>) => ({ kulit_npc: kulit, kulit_npc2: kulit, rambut_npc: H.hitam, bibir_m: '#a8604c', bibir: '#c4565a', baju2: '#ece6d8', sepatu: '#2b2a2c', ...o });
const kemeja = ['aks_kemeja', 'lengan_pendek', 'lengan_kulit', 'celana_panjang'], kaosP = ['lengan_pendek', 'lengan_kulit', 'celana_panjang'];
export const LOOKS: Record<string, Look> = {
  pakrt: { torso: 'badan_bapak', parts: ['aks_kemeja_bapak', 'lengan_pendek', 'lengan_kulit', 'celana_panjang', 'sandal', 'rambut_tipis', 'topi_peci', 'aks_kumis'], colors: m(K.b, { baju: '#6d8fa8', baju2: '#6d8fa8', bawahan: '#3b3632', rambut_npc: H.uban }), scale: .97, wide: 1.05 },
  bukos: { fem: true, torso: 'badan_f', parts: ['lengan_f', 'rok_gamis', 'sandal', 'rambut_hijab'], colors: m(K.a, { baju: '#7b4f8c', hijab: '#d9b7dd' }), scale: .93, wide: 1.08 },
  koh: { torso: 'badan_bapak', parts: [...kaosP, 'sandal', 'rambut_pendek', 'aks_kacamata', 'luar_celemek'], colors: m(K.d, { baju: '#d8b23c', bawahan: '#46413b' }), scale: .96 },
  darmo: { torso: 'badan_bapak', parts: ['aks_kemeja_bapak', 'lengan_pendek', 'lengan_kulit', 'celana_panjang', 'sepatu', 'rambut_belah', 'aks_kumis'], colors: m(K.e, { baju: '#2f4a73', baju2: '#2f4a73', bawahan: '#2f4a73' }), scale: .98 },
  supplier: { torso: 'badan_m', parts: ['lengan_panjang', 'celana_panjang', 'sepatu', 'topi_topi', 'rambut_tipis', 'aks_jenggot'], colors: m(K.c, { baju: '#356b4d', bawahan: '#4b4438', topi: '#8a5a2b' }), scale: 1 },
  imam: { torso: 'badan_bapak', parts: ['aks_kemeja_bapak', 'lengan_panjang', 'rok_sarung', 'kaki_kulit', 'sandal', 'topi_peci', 'rambut_tipis', 'aks_jenggot'], colors: m(K.b, { baju: '#f2efe8', baju2: '#f2efe8', rambut_npc: H.uban }), scale: .97 },
  siti: { fem: true, torso: 'badan_f', parts: ['lengan_f', 'rok_gamis', 'sandal', 'rambut_hijab'], colors: m(K.d, { baju: '#c96f6a', hijab: '#f0d9c8' }), scale: .92 },
  yanti: { fem: true, torso: 'badan_f', parts: ['lengan_f_pendek', 'lengan_kulit', 'celana_f', 'sandal', 'rambut_kuncir'], colors: m(K.a, { baju: '#d9853b', bawahan: '#4c3b52' }), scale: .92, wide: 1.05 },
  raka: { torso: 'badan_m', parts: ['lengan_panjang', 'celana_panjang', 'sepatu', 'rambut_belah', 'aks_kacamata'], colors: m(K.a, { baju: '#3d4f7c', bawahan: '#5d6b80', sepatu: '#e9e6df' }), scale: .99, wide: .95 },
  dinda: { fem: true, torso: 'badan_f', parts: ['lengan_f', 'celana_f', 'sepatu', 'rambut_hijab', 'aks_kacamata'], colors: m(K.d, { baju: '#5f9ea0', hijab: '#2e4a5b', bawahan: '#3a3f55', sepatu: '#efe9e0' }), scale: .92 },
  bagas: { torso: 'badan_m', parts: [...kemeja, 'sepatu', 'rambut_pendek'], colors: m(K.b, { baju: '#f4f2ec', baju2: '#e4e0d6', bawahan: '#7d8794' }), scale: .93, wide: .93 },
  putri: { fem: true, torso: 'badan_f', parts: ['lengan_f', 'rok_gamis', 'sepatu', 'rambut_hijab'], colors: m(K.d, { baju: '#eef0f2', hijab: '#f7f6f2', bawahan: '#7d8794' }), scale: .87, wide: .95 },
  hendra: { torso: 'badan_m', parts: ['aks_kemeja', 'lengan_panjang', 'celana_panjang', 'sepatu', 'rambut_belah'], colors: m(K.d, { baju: '#a9c4dc', baju2: '#a9c4dc', bawahan: '#23262e' }), scale: 1 },
  maya: { fem: true, torso: 'badan_f', parts: ['lengan_f', 'rok_sekolah', 'kaki_kulit', 'sepatu', 'rambut_panjang'], colors: m(K.d, { baju: '#f3ece1', bawahan: '#2b2f42' }), scale: .93 },
  ibu: { fem: true, torso: 'badan_f', parts: ['lengan_f', 'rok_gamis', 'sandal', 'rambut_hijab'], colors: m(K.b, { baju: '#8a6a3f', hijab: '#e6d3a8' }), scale: .91, wide: 1.06 },
  anto: { model: 'anto', torso: 'badan_m', parts: [], colors: { kulit_npc: '#a06a48' }, scale: .98 },
  erna: { fem: true, torso: 'badan_f', parts: ['lengan_f', 'rok_gamis', 'sandal', 'rambut_hijab', 'luar_celemek'], colors: m(K.b, { baju: '#2f8f5b', hijab: '#f3e3b8' }), scale: .92, wide: 1.1 },
  adie: { torso: 'badan_bapak', parts: ['aks_kemeja_bapak', 'lengan_pendek', 'lengan_kulit', 'celana_panjang', 'sepatu', 'rambut_belah', 'aks_kumis', 'aks_kacamata'], colors: m(K.b, { baju: '#a33a32', baju2: '#a33a32', bawahan: '#26282e' }), scale: .99, wide: 1.1 },
  sriyanto: { torso: 'badan_bapak', parts: ['aks_kemeja_bapak', 'lengan_panjang', 'celana_panjang', 'sepatu', 'rambut_belah', 'aks_kumis'], colors: m(K.a, { baju: '#5a4a86', baju2: '#c9a54a', bawahan: '#1f2026', sepatu: '#5a3a22', rambut_npc: H.uban }), scale: 1 },
  rara: { fem: true, torso: 'badan_f', parts: ['lengan_f', 'rok_gamis', 'sepatu', 'rambut_hijab'], colors: m(K.d, { baju: '#c25d8b', hijab: '#f7d9e4', sepatu: '#e8c66a' }), scale: .94, wide: .97 },
  dadang: { torso: 'badan_m', parts: ['lengan_pendek', 'lengan_kulit', 'celana_pendek', 'kaki_kulit', 'sandal', 'topi_topi', 'rambut_tipis', 'aks_kumis'], colors: m(K.e, { baju: '#4d7a2f', bawahan: '#5a4a3a', topi: '#c9a86a' }), scale: .96 },
  karta: { torso: 'badan_bapak', parts: ['aks_kemeja_bapak', 'lengan_pendek', 'lengan_kulit', 'rok_sarung', 'kaki_kulit', 'sandal', 'topi_peci', 'rambut_tipis', 'aks_jenggot'], colors: m(K.c, { baju: '#d9c48f', baju2: '#d9c48f', rambut_npc: H.uban }), scale: .97, wide: 1.12 },
  ratna: { fem: true, torso: 'badan_f', parts: ['lengan_f_pendek', 'lengan_kulit', 'rok_gamis', 'sandal', 'rambut_kuncir', 'luar_celemek'], colors: m(K.c, { baju: '#c7782f', bawahan: '#5d3a5e' }), scale: .91, wide: 1.08 },
  dewi: { fem: true, torso: 'badan_f', parts: ['lengan_f', 'celana_f', 'sepatu', 'rambut_hijab'], colors: m(K.d, { baju: '#3f8f8a', hijab: '#27474d', bawahan: '#2c2f38', sepatu: '#efe9e0' }), scale: .93 },
  rizal: { torso: 'badan_m', parts: ['lengan_pendek', 'lengan_kulit', 'celana_panjang', 'sepatu', 'rambut_belah', 'aks_jenggot'], colors: m(K.b, { baju: '#46607d', bawahan: '#3a3630' }), scale: .99 },
  jali: { torso: 'badan_m', parts: ['lengan_pendek', 'lengan_kulit', 'celana_pendek', 'kaki_kulit', 'sandal', 'topi_topi', 'rambut_pendek', 'luar_celemek'], colors: m(K.e, { baju: '#2f6f9a', bawahan: '#2c3440', topi: '#e2ddd2' }), scale: .98 },
  oding: { torso: 'badan_bapak', parts: ['lengan_pendek', 'lengan_kulit', 'celana_panjang', 'sandal', 'rambut_tipis', 'aks_kumis', 'luar_celemek'], colors: m(K.c, { baju: '#b5542f', bawahan: '#3b3632' }), scale: .96, wide: 1.08 },
  cucu: { fem: true, torso: 'badan_f', parts: ['lengan_f', 'rok_gamis', 'sandal', 'rambut_hijab', 'luar_celemek'], colors: m(K.b, { baju: '#8a5fa8', hijab: '#e9dcf2' }), scale: .91, wide: 1.12 },
  edah: { fem: true, torso: 'badan_f', parts: ['lengan_f_pendek', 'lengan_kulit', 'rok_gamis', 'sandal', 'rambut_kuncir', 'luar_celemek'], colors: m(K.c, { baju: '#4f8f3a', bawahan: '#5a4a3a' }), scale: .9, wide: 1.04 },
  lilis: { fem: true, torso: 'badan_f', parts: ['lengan_f', 'rok_gamis', 'sandal', 'rambut_hijab', 'luar_celemek'], colors: m(K.a, { baju: '#d0567a', hijab: '#fbe3c4' }), scale: .93 },
  asep: { torso: 'badan_bapak', parts: ['lengan_pendek', 'lengan_kulit', 'celana_pendek', 'kaki_kulit', 'sandal', 'topi_topi', 'rambut_tipis', 'aks_jenggot'], colors: m(K.c, { baju: '#2d7a72', bawahan: '#5b5140', topi: '#d8c38c', rambut_npc: H.uban }), scale: .97 },
  dedi: { torso: 'badan_m', parts: ['lengan_panjang', 'celana_pendek', 'kaki_kulit', 'sandal', 'topi_topi', 'rambut_tipis', 'aks_kumis'], colors: m(K.e, { baju: '#6a7b3a', bawahan: '#3e3a30', topi: '#c9a86a' }), scale: .97 },
  imas: { fem: true, torso: 'badan_f', parts: ['lengan_f', 'rok_gamis', 'sandal', 'rambut_hijab'], colors: m(K.c, { baju: '#c08a3e', hijab: '#6a4a2c' }), scale: .91, wide: 1.05 },
  fajar: { torso: 'badan_m', parts: ['aks_kemeja', 'lengan_panjang', 'celana_panjang', 'sepatu', 'rambut_pendek', 'aks_kacamata'], colors: m(K.a, { baju: '#3f6f9f', baju2: '#3f6f9f', bawahan: '#2b2d33' }), scale: 1 },
  wiryo: { torso: 'badan_bapak', parts: ['aks_kemeja_bapak', 'lengan_pendek', 'lengan_kulit', 'rok_sarung', 'kaki_kulit', 'sandal', 'topi_peci', 'rambut_tipis', 'aks_kacamata', 'aks_kumis'], colors: m(K.b, { baju: '#7d6a55', baju2: '#7d6a55', rambut_npc: H.uban }), scale: .94 },
  ohim: { torso: 'badan_m', parts: ['lengan_pendek', 'lengan_kulit', 'celana_panjang', 'sepatu', 'topi_topi', 'rambut_pendek', 'aks_kumis'], colors: m(K.c, { baju: '#b5722c', bawahan: '#4a4e58', topi: '#e8c23c' }), scale: .98, wide: 1.05 },
  ...Object.fromEntries([['kur_udin', '#c98a2b', K.e], ['kur_dodi', '#2f7fc4', K.b], ['kur_wawan', '#c4382f', K.c]].map(([id, c, k]): [string, Look] => [id, { torso: 'badan_m', parts: ['lengan_panjang', 'celana_panjang', 'sepatu', 'topi_topi', 'rambut_pendek'], colors: m(k, { baju: c, topi: c, bawahan: '#26282e' }), scale: .97 }])),
  ayah: { torso: 'badan_bapak', parts: ['aks_kemeja_bapak', 'lengan_pendek', 'lengan_kulit', 'rok_sarung', 'kaki_kulit', 'sandal', 'topi_peci', 'rambut_tipis', 'aks_kumis'], colors: m(K.c, { baju: '#5d6b45', baju2: '#5d6b45', rambut_npc: H.uban }), scale: .97 },
  joko: { torso: 'badan_m', parts: ['lengan_pendek', 'lengan_kulit', 'celana_pendek', 'kaki_kulit', 'sandal', 'rambut_pendek'], colors: m(K.c, { baju: '#b8322c', bawahan: '#3a4a3a' }), scale: .97 },
};
/** Pelanggan lewat (warga kampung sebelah) dirakit acak dari variasi ini. */
export function randomLook(r: () => number): Look {
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)]; const fem = r() < .5, kulit = pick(Object.values(K)), cl = ['#b8504a', '#4a6fa5', '#5b8c5a', '#c9a54a', '#7a5c8e', '#e2ddd2', '#3f4a55', '#c77f4f', '#5aa3a0'];
  const pants = pick(['#2e3138', '#4c4a45', '#5a4a3a', '#39465c']);
  if (fem) { const hj = r() < .6, g = r() < .5; return { fem, torso: 'badan_f', parts: ['lengan_f', ...(g ? ['rok_gamis'] : ['celana_f']), pick(['sandal', 'sepatu']), hj ? 'rambut_hijab' : pick(['rambut_kuncir', 'rambut_panjang'])], colors: m(kulit, { baju: pick(cl), hijab: pick(cl), bawahan: pants }), scale: .9 + r() * .05, wide: .96 + r() * .12, wajah: 't' + r() }; }
  const t = r() < .4; return { torso: t ? 'badan_bapak' : 'badan_m', parts: [...(r() < .5 ? [t ? 'aks_kemeja_bapak' : 'aks_kemeja'] : []), ...(r() < .5 ? ['lengan_panjang'] : ['lengan_pendek', 'lengan_kulit']), 'celana_panjang', pick(['sandal', 'sepatu']), pick(['rambut_pendek', 'rambut_belah', 'rambut_tipis']), ...(r() < .25 ? ['topi_topi'] : []), ...(r() < .3 ? ['aks_kumis'] : []), ...(r() < .2 ? ['aks_kacamata'] : [])], colors: m(kulit, { baju: pick(cl), bawahan: pants, topi: pick(cl), ...(t && r() < .5 ? { rambut_npc: H.uban } : {}) }), scale: .95 + r() * .07, wide: .97 + r() * .1, wajah: 't' + r() };
}
