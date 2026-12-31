import * as THREE from 'three'; import { HEMAT, SISI } from './hemat';
import { signTexture } from './signs'; import { TERANG3 } from './merek3'; import { TERANG4 } from './merek4';
/** Nama material di berkas GLB (Blender) dipetakan ke material PBR di sini. */
interface Def { t?: string; s?: number; c?: string; r?: number; m?: number; n?: number; e?: string; ei?: number; o?: number; two?: boolean; leaf?: boolean; }
const D: Record<string, Def> = {
  plester_putih: { t: 'plester', s: 2, c: '#f3efe6', r: .92 }, plester_krem: { t: 'plester', s: 2, c: '#eedfc4', r: .92 }, plester_cokelat: { t: 'plester', s: 2, c: '#a98a6a', r: .92 }, plester_kuning: { t: 'plester', s: 2, c: '#f1cf83', r: .92 },
  plester_hijau: { t: 'plester', s: 2, c: '#a9c7a0', r: .92 }, plester_biru: { t: 'plester', s: 2, c: '#9fc0d4', r: .92 }, plester_oranye: { t: 'plester', s: 2, c: '#e8b48c', r: .92 }, plester_abu: { t: 'plester', s: 2, c: '#9fa4a8', r: .9 }, plafon: { t: 'plester', s: 3, c: '#f6f3ea', r: .95 },
  kayu: { t: 'kayu', s: 1, r: .62 }, kayu_gelap: { t: 'kayu', s: 1, c: '#8d7468', r: .6 }, kayu_muda: { t: 'kayu_muda', s: 1, r: .65 }, papan: { t: 'papan', s: .8, r: .62 }, papan_gelap: { t: 'kayu_abu', s: 1, c: '#45484c', r: .7 }, kayu_hijau: { t: 'kayu_abu', s: 1, c: '#2c6e54', r: .6 },
  genteng: { t: 'genteng', s: 1.15, r: .82, n: 1.4 }, genteng_polos: { c: '#a3583d', r: .85 }, genteng_hijau: { t: 'genteng_abu', s: 1.15, c: '#2f8f6c', r: .5, n: 1.4 }, genteng_hijau_polos: { c: '#1f6b52', r: .5 }, genteng_tua: { t: 'genteng_abu', s: 1.15, c: '#6d7a8c', r: .6, n: 1.4 }, genteng_tua_polos: { c: '#46515f', r: .6 }, seng: { t: 'logam', s: 1, c: '#a7b0b4', r: .45, m: .6 },
  keramik: { t: 'keramik', s: 1, r: .28 }, keramik_biru: { t: 'keramik_biru', s: 1, r: .25 }, marmer: { t: 'marmer', s: 1.2, r: .2 }, marmer_hijau: { t: 'marmer', s: 1.2, c: '#5d9b83', r: .22 }, tegel: { t: 'tegel', s: .9, r: .6 }, granit: { t: 'beton', s: .8, c: '#4e4a4a', r: .25 }, batu_alam: { t: 'bata', s: 1.3, c: '#8d8f90', r: .85 },
  beton: { t: 'beton', s: 2, r: .9 }, bata: { t: 'bata', s: 1.05, r: .88 }, tanah: { t: 'tanah', s: 1, r: 1 }, karpet: { t: 'karpet', s: 0, r: .95 }, sajadah: { t: 'karpet', s: 0, r: .95 },
  kain_putih: { t: 'kain', s: .5, c: '#f2efe8', r: .95, two: true }, kain_putih2: { t: 'kain', s: .5, c: '#f2efe8', r: .95, two: true }, kain_krem: { t: 'kain', s: .5, c: '#d9c39c', r: .95, two: true }, kain_biru: { t: 'kain', s: .5, c: '#3f6796', r: .95, two: true }, kain_marun: { t: 'kain', s: .5, c: '#7c3037', r: .95, two: true }, kain_merah: { t: 'kain', s: .5, c: '#c23b32', r: .95, two: true }, kain_hijau: { t: 'kain', s: .5, c: '#3d7a58', r: .95, two: true }, kain_hitam: { t: 'kain', s: .5, c: '#25262b', r: .95, two: true }, kain_celemek: { t: 'kain', s: .5, c: '#7a4526', r: .9, two: true }, kain_celemek2: { t: 'kain', s: .5, c: '#8f5631', r: .9 },
  kanopi_loreng: { t: 'kain', s: .6, c: '#a8333a', r: .85 }, kanopi_marun: { t: 'kain', s: .6, c: '#7d3b33', r: .8, two: true }, kanopi_hijau: { t: 'kain', s: .6, c: '#2f6b4f', r: .8, two: true }, kanopi_biru: { t: 'kain', s: .6, c: '#2f5f95', r: .8, two: true }, kanopi_putih: { t: 'kain', s: .6, c: '#f3efe6', r: .8, two: true },
  krom: { c: '#d5d8da', r: .2, m: 1 }, baja: { t: 'logam', s: .5, c: '#c2c6c8', r: .32, m: .9 }, baja_gelap: { c: '#4a4f54', r: .45, m: .7 }, logam_hitam: { c: '#1d1c1c', r: .42, m: .5 }, kuningan: { c: '#c99a45', r: .3, m: .9 }, emas: { c: '#e8b84a', r: .24, m: 1 }, logam_biru: { c: '#2a55a0', r: .45, m: .4 }, biru_tua: { c: '#17336b', r: .55 },
  hitam: { c: '#1a1a1b', r: .5 }, hitam_kilap: { c: '#0b0b0c', r: .12 }, putih: { c: '#f4f2ee', r: .5 }, karet: { c: '#1b1b1c', r: .88 }, kulit_cokelat: { c: '#74402a', r: .45 }, kulit_hitam: { c: '#232021', r: .5 }, meja_hitam: { t: 'kayu', s: 1, c: '#6a5e5b', r: .45 },
  abu_terang: { c: '#6d737c', r: .8, e: '#6d737c', ei: .12 }, cat_hitam: { c: '#141416', r: .22, m: .35 }, cat_hijau: { c: '#1f5a45', r: .22, m: .35 }, cat_merah: { c: '#b3261e', r: .22, m: .3 }, cat_biru: { c: '#2566a8', r: .22, m: .3 }, cat_krem: { c: '#f1e4c6', r: .28, m: .15 }, cat_cokelat: { c: '#6e3d25', r: .28, m: .15 }, cat_hijau_tua: { c: '#1e3f36', r: .4, m: .4 }, merah_mesin: { c: '#a8241d', r: .2, m: .4 },
  plastik_merah: { c: '#cf2f2a', r: .38 }, plastik_biru: { c: '#2d78c8', r: .38 }, plastik_kuning: { c: '#f1b92c', r: .38 }, plastik_hijau: { c: '#2f9a57', r: .38 }, plastik_putih: { c: '#f2f2ef', r: .38 }, biru_muda: { c: '#7fc0e8', r: .3, o: .85 }, hijau_gas: { c: '#52b947', r: .4, m: .1 },
  keramik_kloset: { c: '#f7f7f4', r: .1 }, kulkas: { c: '#c9ced2', r: .28, m: .35 }, kertas: { c: '#f4f1ea', r: .8 }, kertas_cokelat: { c: '#c08a55', r: .85 }, kardus: { t: 'beton', s: 1, c: '#d8a468', r: .9 }, lakban: { c: '#b88d55', r: .3 }, karung: { t: 'kain', s: .2, c: '#e2d6b8', r: .95 }, anyaman: { t: 'kain', s: .16, c: '#cda268', r: .9 }, ijuk: { c: '#3a2c20', r: 1 }, uang: { c: '#c95a5a', r: .8 },
  crf_stiker: { t: 'crf', s: 0, r: .3 }, crf_ban: { t: 'crf_ban', s: 0, r: .9 }, crf_lampu: { t: 'crf', s: 0, r: .15 }, crf_hitam: { c: '#0f1013', r: .24, m: .1 }, crf_matte: { c: '#1a1b1d', r: .62 }, crf_abu: { c: '#3b3f49', r: .32, m: .1 }, crf_putih: { c: '#f0f1f3', r: .3 }, crf_jok: { t: 'kain', s: .12, c: '#26262a', r: .78 }, crf_velg: { c: '#0d0e10', r: .22, m: .4 }, crf_bibir: { c: '#9a9ea2', r: .26, m: .9 }, crf_emas: { c: '#e0a324', r: .22, m: 1 }, crf_titan: { c: '#a39d95', r: .3, m: 1 }, crf_tembaga: { c: '#84614b', r: .34, m: .9 }, crf_lubang: { c: '#030303', r: .95 }, crf_mesin: { c: '#7a7d83', r: .36, m: .75 }, crf_mesin_gelap: { c: '#3d4046', r: .36, m: .45 }, crf_sirip: { c: '#8e9095', r: .36, m: .9 }, crf_lampu_merah: { c: '#b01818', r: .2, e: '#ff2a1a', ei: .35 },
  tanah_liat: { t: 'beton', s: 1, c: '#c4714c', r: .9 }, kulit_pohon: { t: 'tanah', s: .7, c: '#a89683', r: 1, n: 1.5 }, batang_pisang: { t: 'kayu_muda', s: .5, c: '#a9b56a', r: .8 }, kelapa_hijau: { c: '#6d8a35', r: .5 },
  biji: { t: 'beton', s: .05, c: '#4a2816', r: .6 }, gula: { c: '#f5efe2', r: .9 }, teh: { t: 'beton', s: .05, c: '#6a3b1c', r: .9 }, cabai: { c: '#c5301f', r: .5 }, permen: { c: '#f08bb0', r: .3 }, susu: { c: '#fdf8ec', r: .4 }, saus_hitam: { c: '#22130c', r: .2 }, saus_aren: { c: '#8a4a1c', r: .2 }, kopi_cair: { c: '#4a2614', r: .15 }, nasi: { c: '#faf7ee', r: .8 }, telur: { c: '#ffcc4d', r: .4 }, tempe: { c: '#b9824a', r: .8 },
  kaca: { c: '#dfeef2', r: .05, o: .22 }, kaca_buram: { c: '#dfeef2', r: .4, o: .5 }, kaca_hijau: { c: '#6fc7a0', r: .1, e: '#2f7a58', ei: .5 }, kaca_lampu: { c: '#fff6d8', r: .08, e: '#ffe9b0', ei: .3 }, galon: { c: '#7db8e6', r: .1, o: .6 }, cermin: { c: '#dfe8ea', r: .03, m: 1 }, air: { c: '#7fc4d8', r: .04, o: .7 },
  lampu: { c: '#fff1cf', e: '#ffc46b', ei: 2.6 }, lampu_jalan: { c: '#fff1cf', e: '#ffd08a', ei: 0 },
  panda_putih: { t: 'kain', s: .3, c: '#fbf8f2', r: 1 }, panda_hitam: { t: 'kain', s: .3, c: '#2b292c', r: 1 }, panda_pink: { c: '#eeb0b0', r: .9 }, bulu_oranye: { t: 'kain', s: .2, c: '#d98e4a', r: 1 },
  es: { c: '#e4f1f6', r: .15, o: .9 }, ikan_perak: { c: '#9aa3a4', r: .22, m: .45 }, ikan_hitam: { c: '#3b3d38', r: .25, m: .3 }, ikan_merah: { c: '#c9713a', r: .28, m: .3 }, ayam: { c: '#f0cda2', r: .5 }, daging: { c: '#a33a35', r: .4 }, telur_ayam: { c: '#c99a6f', r: .6 }, beras_merah: { c: '#a5604a', r: .9 }, gabah: { t: 'beton', s: .05, c: '#c9a24f', r: .95 }, minyak: { c: '#e2a92a', r: .08, o: .85 }, wortel: { c: '#e2762a', r: .6 }, sayur_muda: { c: '#7fb04c', r: .7 }, sayur_tua: { c: '#2f6b32', r: .7 }, pete: { c: '#4f8f35', r: .5 }, jambu: { c: '#c4d56a', r: .5 }, rambutan: { c: '#b5302a', r: .9 }, alpukat: { c: '#3f5a2a', r: .6 }, durian: { t: 'beton', s: .06, c: '#8d9440', r: .9 }, pisang: { c: '#e8c23a', r: .5 },
  lumpur: { t: 'tanah', s: .5, c: '#8d7360', r: .7 }, pematang: { t: 'rumput', s: .5, c: '#d5dcb8', r: 1 }, daun_atap: { t: 'kayu_muda', s: .5, c: '#a08b5a', r: 1 }, pasir: { t: 'tanah', s: .5, c: '#cdbb98', r: 1 },
  dinding_bank: { c: '#f7f6f2', r: .8, e: '#efece4', ei: .5 }, plafon_bank: { c: '#f4f3ef', r: .9, e: '#f0eee8', ei: .42 },
  bank_bri: { c: '#17489f', r: .38, m: .12 }, bank_bri2: { c: '#f26722', r: .38, m: .12 }, bank_mandiri: { c: '#122a72', r: .38, m: .12 }, bank_mandiri2: { c: '#1d3f93', r: .38, m: .12 }, bank_bca: { c: '#1450a8', r: .38, m: .12 }, bank_bca2: { c: '#0f2f66', r: .38, m: .12 }, bank_bni: { c: '#ee5a24', r: .38, m: .12 }, bank_bni2: { c: '#0b5f6b', r: .38, m: .12 }, bank_bsi: { c: '#0f8f88', r: .38, m: .12 }, bank_bsi2: { c: '#f6a92d', r: .38, m: .12 }, panel_kelabu: { c: '#cfd2d5', r: .42, m: .1 }, karpet_abu: { t: 'kain', s: .3, c: '#5a6068', r: .96 }, kain_abu: { t: 'kain', s: .5, c: '#4d5661', r: .92 }, led_hijau: { c: '#baffcf', e: '#25e06a', ei: 1.6 }, 
  led_putih: { c: '#ffffff', e: '#f4f8ff', ei: 1.5 }, led_hangat: { c: '#ffe9c4', e: '#ffc46b', ei: 2 }, neon_ungu: { c: '#c98bff', e: '#9a2bff', ei: 2.6 }, neon_pink: { c: '#ff9ad0', e: '#ff2f9a', ei: 2.4 }, neon_biru: { c: '#9ad4ff', e: '#1f8dff', ei: 2.4 }, lampu_mobil: { c: '#f6f8ff', r: .12, e: '#fff2d8', ei: .25 }, lampu_rem: { c: '#8f1216', r: .2, e: '#ff2015', ei: .35 },
  panel_hitam: { t: 'plester', s: 2, c: '#2e2a35', r: .55, e: '#2c1a44', ei: .3 }, panel_abu: { t: 'plester', s: 2, c: '#595e64', r: .7 }, panel_marun: { t: 'plester', s: 2, c: '#5a1c3a', r: .6, e: '#4a1030', ei: .3 }, panel_biru: { t: 'plester', s: 2, c: '#1c3566', r: .6, e: '#0e2a60', ei: .3 }, panel_cokelat: { t: 'kayu', s: 1, c: '#7a5a44', r: .55 }, plafon_hitam: { c: '#1b1820', r: .8, e: '#241436', ei: .25 }, plester_terang: { t: 'plester', s: 2, c: '#c8cdd2', r: .9 },
  lantai_hitam: { t: 'marmer', s: 1.4, c: '#4a4450', r: .34, e: '#2a1838', ei: .22 }, marmer_hitam: { t: 'marmer', s: 1, c: '#413e48', r: .24 }, tegel_terang: { t: 'keramik', s: 1.2, c: '#e9e7e2', r: .3 }, karpet_merah: { t: 'kain', s: .3, c: '#8e1420', r: .95 }, karpet_ruang: { t: 'kain', s: .4, c: '#4a365e', r: .98, e: '#2e1a48', ei: .3 }, busa_ungu: { t: 'kain', s: .3, c: '#5c3492', r: .85, e: '#4a2090', ei: .35 }, busa_marun: { t: 'kain', s: .3, c: '#8e2850', r: .85, e: '#801c48', ei: .35 }, busa_biru: { t: 'kain', s: .3, c: '#28549e', r: .85, e: '#1a4090', ei: .35 }, busa_cokelat: { t: 'kain', s: .3, c: '#73502e', r: .85, e: '#6a4018', ei: .35 }, keramik_hijau: { t: 'keramik', s: 1, c: '#4f9a63', r: .28 },
  kanopi_merah: { t: 'kain', s: .6, c: '#c2302c', r: .8, two: true }, kanopi_cokelat: { t: 'kain', s: .6, c: '#7a4a28', r: .8, two: true }, rambu_hijau: { c: '#0d6b3f', r: .5 }, produk: { t: 'produk', s: 0, r: .45 },
  apel: { c: '#c8262c', r: .3 }, jeruk_buah: { c: '#ef8a1d', r: .5 }, naga: { c: '#cf2a6c', r: .5 }, tomat: { c: '#d8351f', r: .28 }, kentang: { c: '#c29a5e', r: .9 }, roti_cokelat: { c: '#b06a2c', r: .55 }, roti_muda: { c: '#dca45a', r: .6 }, cokelat_leleh: { c: '#3b1c0e', r: .22 }, krim: { c: '#fff4e2', r: .5 }, adonan: { c: '#f0dfbd', r: .8 }, kuah_santan: { c: '#f0d9a0', r: .25 }, kuah_opor: { c: '#e2b85a', r: .22 }, ayam_goreng: { c: '#b5682a', r: .55 }, telur_balado: { c: '#d2492a', r: .35 }, tahu: { c: '#e6b75c', r: .7 }, mi_kuning: { c: '#e2b04a', r: .5 }, kacang: { c: '#c68a4a', r: .7 }, gorengan: { c: '#c9822c', r: .65 },
  cat_mobil: { c: '#c9ccd1', r: .2, m: .45 }, cat_aks: { c: '#1b1d21', r: .3, m: .3 }, velg: { c: '#c3c8ce', r: .25, m: .7 }, velg_gelap: { c: '#24262a', r: .45, m: .4 }, kaca_film: { c: '#141c22', r: .06, m: .2, o: .42 }, jok_mobil: { c: '#2c2d31', r: .7 }, jok_bus: { c: '#2b4a7d', r: .85 }, plastik_dasbor: { c: '#24262a', r: .75 }, cat_angkot: { c: '#1f8a5a', r: .28, m: .25 }, kaca_mobil: { c: '#1a2228', r: .08, m: .3 },
  aspal_jembatan: { t: 'beton', s: 1.4, c: '#55585c', r: .95 }, cat_marun: { c: '#7a1518', r: .4, m: .1 }, kaca_bening: { c: '#dce6e4', r: .06, m: .1 }, kaca_cokelat: { c: '#5a2c10', r: .1, m: .15 }, kaca_gelap: { c: '#26323c', r: .1, m: .4 }, kaca_hijau_tua: { c: '#1c4a2c', r: .1, m: .15 }, kaca_merah: { c: '#7a1a22', r: .1, m: .1 }, kain_cokelat: { t: 'kain', s: .5, c: '#7a5a42', r: .95, two: true },
  keramik_hijau_tua: { t: 'keramik', s: .8, c: '#1f5a44', r: .22 }, lantai_epoksi: { t: 'beton', s: 3, c: '#a9b6b3', r: .38 }, panel_putih: { t: 'plester', s: 3, c: '#eef0f1', r: .5 }, panel_teal: { t: 'plester', s: 3, c: '#1f8a83', r: .5 }, papan_tulis: { c: '#f7f8f8', r: .2 }, plastik_oranye: { c: '#ea7a1e', r: .4 }, plester_hijaumuda: { t: 'plester', s: 2, c: '#cfe0c4', r: .92 }, seng_biru: { t: 'logam', s: 1, c: '#3a5d93', r: .5, m: .3 }, seng_putih: { t: 'logam', s: 1, c: '#e6e9ea', r: .5, m: .25 }, tegel_merah: { t: 'tegel', s: .9, c: '#d3a093', r: .5 }, aspal2: { t: 'beton', s: 3, c: '#4d5054', r: .96 }, marka: { c: '#e9e9e2', r: .8 }, kerb: { t: 'beton', s: 1.2, c: '#d6d6d2', r: .9 }, tegel_jalan: { t: 'tegel', s: 1.6, c: '#c3b9ad', r: .85 }, paving2: { t: 'paving', s: 1.8, c: '#c9c2ba', r: .9 }, sungai: { c: '#4f8d86', r: .08, m: .1 },
  daun: { t: 'daun', s: 0, r: .75, leaf: true }, daun_lebar: { t: 'daun_lebar', s: 0, r: .6, leaf: true }, daun_pisang: { t: 'daun_pisang', s: 0, r: .55, leaf: true }, daun_kelapa: { t: 'daun_kelapa', s: 0, r: .6, leaf: true }, daun_kering: { t: 'daun', s: 0, c: '#d99a50', r: .9, leaf: true },
};
/** papan dan layar yang menyala sendiri */ export const TERANG: Record<string, number> = { sign_alfa: .3, sign_alfa_p: .3, sign_alfa_t: .3, sign_indo: .3, sign_indo_p: .3, sign_indo_t: .3, sign_super: .5, sign_karaoke: .9, sign_karaoke2: .7, poster_karaoke: .5, sign_kafe: .4, sign_roti: .25, sign_warteg: .2, layar_karaoke: .85, layar_lagu: .8, layar_mixer: .8, layar_kasir: .7, langit_bintang: .8, oven: .9, vip1: .6, vip2: .6, vip3: .6, vip4: .6, menu_kafe: .35, sign_resepsionis: .6, sign_grosir: .2, sign_pemasaran: .2, sign_es: .3, sign_kawasan: .5, sign_kawasan2: .5, papan_angkot: .4, sign_corner: .9, sign_depot88: .8, sign_spbu: .4, sign_spbu2: .4, harga_bbm: .5, layar_pompa: .7, layar_mesin: .7, sign_kriim_kota: .5, sign_kriim_pusat: .35, sign_bank: .4, sign_rs: .4, jadwal_kereta: .7, jadwal_bus: .7, papan_bus: .8, sign_mergosari: .25, sign_eyang: .3, sign_sumberjaya: .3, rak_botol: .28, ...TERANG3, ...TERANG4 };
const NORMALS = new Set(['paving', 'genteng_abu', 'kayu_abu', 'genteng', 'kayu', 'papan', 'kayu_muda', 'plester', 'keramik', 'keramik_biru', 'marmer', 'tegel', 'rumput', 'tanah', 'beton', 'bata', 'kain', 'karpet']);
const loader = new THREE.ImageLoader(); const texCache = new Map<string, THREE.Texture>();
export const windUniform = { value: 0 };
export let quality = { normals: true, aniso: 4 };
/** tekstur yang punya salinan 1024 piksel di textures/hp (lihat scripts/tekstur_hp.py) */ const BESAR = new Set(['ao_barat', 'ao_barat2', 'ao_kit1', 'ao_kit2', 'ao_kit3', 'ao_kit4', 'ao_kit5', 'ao_kontrakan', 'ao_masjid', 'ao_rumahku', 'ao_timur', 'ao_warga', 'crf', 'produk']);
/** gambar besar dikecilkan sebelum masuk ke kartu grafis pada perangkat yang memorinya terbatas */
function muatTex(name: string) { const t = new THREE.Texture(); loader.load(`${import.meta.env.BASE_URL}textures/${HEMAT && BESAR.has(name) ? 'hp/' : ''}${name}.webp`, i => { const k = SISI / Math.max(i.width, i.height); if (k < 1) { const c = document.createElement('canvas'); c.width = Math.round(i.width * k); c.height = Math.round(i.height * k); const g = c.getContext('2d')!; g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, c.width, c.height); t.image = c; } else t.image = i; t.needsUpdate = true; }); return t; }
export function tex(name: string, srgb = true, size = 0): THREE.Texture {
  const k = `${name}|${size}`; let t = texCache.get(k);
  if (!t) { t = muatTex(name); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.flipY = false; if (srgb) t.colorSpace = THREE.SRGBColorSpace; if (size) t.repeat.set(1 / size, 1 / size); t.anisotropy = quality.aniso; texCache.set(k, t); }
  return t;
}
export function setTextureQuality(normals: boolean, aniso: number) { quality.normals = normals; quality.aniso = aniso; texCache.forEach(t => { if (t.anisotropy !== aniso) { t.anisotropy = aniso; if (t.image) t.needsUpdate = true; } }); mats.forEach(m => { const nm = m.userData.n as [string, number] | undefined; if (nm && (normals || m.normalMap)) { const n = normals ? tex(nm[0], false, nm[1]) : null; m.normalMap = normals ? n : null; m.needsUpdate = true; } }); }
export function addWind(m: THREE.Material, amt = .05) {
  m.onBeforeCompile = s => {
    s.uniforms.uWind = windUniform;
    s.vertexShader = 'uniform float uWind;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vec4 wp0 = vec4(transformed,1.);
      #ifdef USE_INSTANCING
        wp0 = instanceMatrix*wp0;
      #endif
      wp0 = modelMatrix*wp0; float hh = clamp(position.y*.3,0.,1.6);
      transformed.x += sin(uWind*1.3+wp0.x*.7+wp0.z*.5)*${amt.toFixed(3)}*hh + sin(uWind*3.7+wp0.y*3.+wp0.x*2.)*${(amt * .35).toFixed(3)}*hh;
      transformed.z += cos(uWind*1.1+wp0.z*.8)*${(amt * .7).toFixed(3)}*hh;`);
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0'));
  }; m.customProgramCacheKey = () => 'wind' + amt;
}
const mats = new Map<string, THREE.MeshStandardMaterial>();
export function material(name: string, ao?: string): THREE.MeshStandardMaterial {
  name = name.replace(/\.\d+$/, ''); const key = name + '|' + (ao ?? ''); const hit = mats.get(key); if (hit) return hit;
  const sg = signTexture(name); let m: THREE.MeshStandardMaterial;
  if (sg) {
    m = new THREE.MeshStandardMaterial({ map: sg, roughness: .75, name });
    if (name === 'sign_kopi') { m.transparent = true; m.polygonOffset = true; m.polygonOffsetFactor = -2; m.depthWrite = false; }
    if (TERANG[name]) { m.emissive.set('#fff'); m.emissiveMap = sg; m.emissiveIntensity = TERANG[name]; m.roughness = .4; }
    if (name === 'layar_tv') { m.emissive.set('#fff'); m.emissiveMap = sg; m.emissiveIntensity = .7; }
  } else {
    const d = D[name] ?? (console.warn('material tidak dikenal', name), { c: '#f0f' } as Def);
    m = new THREE.MeshStandardMaterial({ color: d.c ?? '#fff', roughness: d.r ?? .7, metalness: d.m ?? 0, name });
    if (d.t) { m.map = tex(d.t, true, d.s); if (NORMALS.has(d.t)) { const n = d.t.replace('_abu', '') + '_n'; m.userData.n = [n, d.s]; m.normalScale.setScalar(d.n ?? .8); if (quality.normals) m.normalMap = tex(n, false, d.s); } }
    if (d.e) { m.emissive.set(d.e); m.emissiveIntensity = d.ei ?? 1; }
    if (d.o) { m.transparent = true; m.opacity = d.o; m.depthWrite = false; }
    if (d.two) m.side = THREE.DoubleSide;
    if (d.leaf) { m.side = THREE.DoubleSide; m.alphaTest = .45; addWind(m, name === 'daun' || name === 'daun_lebar' ? .05 : .07); }
    if (name === 'daun_kering') m.onBeforeCompile = () => { };
  }
  if (ao && !m.transparent) { m.aoMap = tex(ao, false); m.aoMap.channel = 1; m.aoMapIntensity = 1; m.aoMap.wrapS = m.aoMap.wrapT = THREE.ClampToEdgeWrapping; m.aoMap.flipY = false; }
  mats.set(key, m); return m;
}
/** Ganti material GLB dengan material game + atur bayangan. */
export function dress(root: THREE.Object3D, ao?: string) {
  root.traverse(o => {
    const me = o as THREE.Mesh; if (!me.isMesh) return;
    const conv = (x: THREE.Material) => material(x.name, me.geometry.getAttribute('uv1') ? ao : undefined);
    me.material = Array.isArray(me.material) ? me.material.map(conv) : conv(me.material);
    const mt = (Array.isArray(me.material) ? me.material[0] : me.material) as THREE.MeshStandardMaterial;
    me.castShadow = !mt.transparent; me.receiveShadow = true;
  }); return root;
}
export const allMaterials = () => mats;
