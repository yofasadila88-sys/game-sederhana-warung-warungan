// Album stiker: empat per area, yang keempat (bosnya) langka. `src`: benda 3D yang difoto untuk gambarnya.
import { AREA_IDS } from '../sim/config.js';

const page = (area, ...list) => list.map(([id, name, ...src], i) => ({ id, name, area, src, rare: i === 3 }));
export const STICKERS = [
  ...page('desa', ['d1', 'Ayam Kampung', 'ayam', 0], ['d2', 'Gerobak Bakso', 'gerobak', 0], ['d3', 'Motor Tua', 'motor', 0], ['d4', 'Truk Ugal-ugalan', 'bos']),
  ...page('bukit', ['b1', 'Pemetik Teh', 'npc', 0], ['b2', 'Keranjang Sayur', 'barang', 1], ['b3', 'Batu Lumut', 'hantaman', 0], ['b4', 'Batu Raksasa', 'bos']),
  ...page('horor', ['h1', 'Kucing Hitam', 'ayam', 0], ['h2', 'Pocong', 'npc', 0], ['h3', 'Kuntilanak', 'npc', 1], ['h4', 'Genderuwo', 'bos']),
  ...page('pantai', ['p1', 'Kepiting', 'ayam', 0], ['p2', 'Istana Pasir', 'barang', 0], ['p3', 'Kelapa Muda', 'gerobak', 0], ['p4', 'Kepiting Raksasa', 'bos']),
  ...page('kota', ['k1', 'Pegawai Kantor', 'npc', 0], ['k2', 'Kopi Senja', 'gerobak', 0], ['k3', 'Kerucut Jalan', 'barang', 0], ['k4', 'Robot Rongsok', 'bos']),
  ...page('pasar', ['m1', 'Gerobak Gulali', 'gerobak', 0], ['m2', 'Balon Terbang', 'npc', 1], ['m3', 'Kado Kejutan', 'barang', 0], ['m4', 'Ondel-ondel', 'bos']),
];
export const stickerOf = (id) => STICKERS.find((s) => s.id === id);
export const pageOf = (area) => STICKERS.filter((s) => s.area === area);
export const PAGE_REWARD = 150000; // per halaman area yang lengkap
export const ALBUM_OUTFIT = 'kolektor'; // setelah semua halaman diklaim
export const ALBUM_PAGES = AREA_IDS.length;

/**
 * Stiker yang didapat di suatu area. `a`, `b` angka 0..1 dari benih lintasan.
 * Separuh kesempatan diarahkan ke stiker yang belum dimiliki, supaya album tidak macet di dobel terus.
 */
export function drawSticker(area, owned, a, b) {
  const all = pageOf(area); const left = all.filter((s) => !owned.has(s.id));
  const pool = left.length && b < 0.5 ? left : all;
  let roll = a * pool.reduce((n, s) => n + (s.rare ? 1 : 3), 0);
  return pool.find((s) => (roll -= s.rare ? 1 : 3) < 0) ?? pool[0];
}
