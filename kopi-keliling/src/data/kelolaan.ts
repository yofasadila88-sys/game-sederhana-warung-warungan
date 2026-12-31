import type { T3 } from './i18n';
/** Usaha wisata: harga sewa dan beli, pembangunan, dan pegawai. Perkiraan mengikuti kisaran taman air dan pantai daerah. */
export interface Bangun { id: string; n: T3; ket: T3; rp: number; /** pengunjung tambahan, belanja per tamu, biaya per hari */ minat: number; per: number; biaya: number; }
export interface Kelolaan { n: T3; w: 'wisata' | 'pantai'; bos: string; beli: number; sewa: number; tiket: number; parkir: number; /** pengunjung per hari biasa */ tamu: number; /** belanja lain per tamu: wahana, makan, sewa tikar */ per: number; biaya: number; muat: number; b: Bangun[]; ket: T3; }
export const KELOLA: Record<string, Kelolaan> = {
  linggar: { n: ['Taman Linggarjati', 'Taman Linggarjati', 'Linggarjati Nature Park'], w: 'wisata', bos: 'wl_bos', beli: 2400000000, sewa: 14000000, tiket: 20000, parkir: 5000, tamu: 330, per: 9000, biaya: 3400000, muat: 900, ket: ['Kolam, wahana, danau, vila, dan bukit kemah.', 'Kolam, wahana, situ, vila, jeung pasir kémah.', 'Pools, rides, lake, villas and camp hill.'], b: [
    { id: 'kora', n: ['Kora-kora', 'Kora-kora', 'Pirate Ship'], ket: ['Wahana baru di dekat danau. Bisa langsung dinaiki.', 'Wahana anyar deukeut situ. Bisa langsung ditumpakan.', 'A new ride by the lake, ready to board.'], rp: 185000000, minat: .16, per: 3500, biaya: 260000 },
    { id: 'lampu', n: ['Lampu taman malam', 'Lampu taman peuting', 'Evening lights'], ket: ['Untaian lampu di jalur kolam. Taman buka sampai malam.', 'Untuyan lampu di jalur kolam. Taman muka nepi ka peuting.', 'String lights along the pools. The park stays open later.'], rp: 28000000, minat: .1, per: 1500, biaya: 120000 },
    { id: 'promo', n: ['Papan promosi kota', 'Papan promosi kota', 'City billboard'], ket: ['Pengunjung dari kota bertambah.', 'Nu datang ti kota nambahan.', 'More visitors from the city.'], rp: 15000000, minat: .12, per: 0, biaya: 90000 }] },
  pantai: { n: ['Pantai Gemati', 'Basisir Gemati', 'Gemati Beach'], w: 'pantai', bos: 'pt_hotel', beli: 1350000000, sewa: 6500000, tiket: 10000, parkir: 5000, tamu: 260, per: 7000, biaya: 1500000, muat: 700, ket: ['Loket, penginapan, sewa tikar, dan persewaan kendaraan pantai.', 'Lokét, panginepan, séwa samak, jeung séwaan kandaraan basisir.', 'Gate, inn, mats and beach vehicle rental.'], b: [
    { id: 'pisang', n: ['Perahu pisang', 'Parahu cau', 'Banana boat'], ket: ['Berangkat dari dermaga. Bisa langsung dinaiki.', 'Miang ti darmaga. Bisa langsung ditumpakan.', 'Departs from the pier, ready to ride.'], rp: 42000000, minat: .14, per: 4000, biaya: 210000 },
    { id: 'atv', n: ['Persewaan motor pantai', 'Séwaan motor basisir', 'Beach bike rental'], ket: ['Empat motor sewaan di dekat loket.', 'Opat motor séwaan deukeut lokét.', 'Four rental bikes near the gate.'], rp: 96000000, minat: .1, per: 4500, biaya: 160000 },
    { id: 'promo', n: ['Papan promosi kota', 'Papan promosi kota', 'City billboard'], ket: ['Pengunjung dari kota bertambah.', 'Nu datang ti kota nambahan.', 'More visitors from the city.'], rp: 12000000, minat: .12, per: 0, biaya: 80000 }] },
};
/** pegawai tambahan: upah harian dan pengaruhnya */
export const STAFW: { id: string; n: T3; ket: T3; rp: number; maks: number }[] = [
  { id: 'bersih', n: ['Petugas kebersihan', 'Patugas kabersihan', 'Cleaner'], ket: ['Menjaga taman tetap bersih saat ramai', 'Ngajaga taman angger beresih basa ramé', 'Keeps the place clean on busy days'], rp: 95000, maks: 8 },
  { id: 'jaga', n: ['Penjaga keselamatan', 'Panjaga kasalametan', 'Lifeguard'], ket: ['Mencegah kecelakaan di air', 'Nyegah kacilakaan di cai', 'Prevents accidents in the water'], rp: 120000, maks: 6 },
  { id: 'loket', n: ['Kasir loket', 'Kasir lokét', 'Ticket cashier'], ket: ['Antrean lebih cepat, pengunjung tidak batal', 'Antrian leuwih gancang', 'Shorter queues, fewer lost visitors'], rp: 105000, maks: 4 },
];
