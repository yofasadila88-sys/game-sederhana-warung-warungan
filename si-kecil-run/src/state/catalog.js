// Data toko, upgrade, misi, dan prestasi. Patokan harga: lari 600 m tingkat Normal menghasilkan sekitar Rp100.000-300.000. Menambah konten = menambah baris di sini.
export const CHARACTERS = [
  { id: 'syereyansh', name: 'Syereyansh', price: 0, bonus: 0, text: 'Si kecil lincah', outfit: 'Kaos Hiu', shoe: 'Putih Klasik' },
  { id: 'manto', name: 'Mang Manto', price: 300000, bonus: 0.1, text: 'Jagoan kampung', outfit: 'Kaos Manto 23', shoe: 'Sandal Jepit' },
  { id: 'mutia', name: 'Mutia', price: 500000, bonus: 0.15, text: 'Staf administrasi', outfit: 'Batik Ungu', shoe: 'Pantofel Hitam' },
  { id: 'rara', name: 'Mba Rara', price: 800000, bonus: 0.2, text: 'Kepala keuangan', outfit: 'Kemeja Bunga Biru', shoe: 'Pantofel Hitam' },
  { id: 'oki', name: 'Mas Oki', price: 1200000, bonus: 0.25, text: 'Staf marketing', outfit: 'Kaos Hitam Oki', shoe: 'Putih Klasik' },
  { id: 'sriyanto', name: 'Pak Sriyanto', price: 1700000, bonus: 0.3, text: 'Komandan', outfit: 'Seragam Komandan', shoe: 'Sepatu Kulit' },
  { id: 'muntolip', name: 'Muntolip', price: 2300000, bonus: 0.4, text: 'Marketing lepas', outfit: 'Kaos Selempang', shoe: 'Kets Hitam' },
  { id: 'alya', name: 'Alya Rona', price: 3000000, bonus: 0.5, text: 'Psikolog', outfit: 'Blazer Ungu', shoe: 'Pantofel Krem' },
];
// 'hiu' dan 'putih' adalah baju/alas kaki khas: tampilannya mengikuti karakter yang dipakai
export const OUTFITS = [
  { id: 'hiu', name: 'Kaos Hiu', price: 0, bonus: 0 },
  { id: 'mutia2', name: 'Kemeja Dasi Abu', price: 250000, bonus: 0.05, only: 'mutia', text: 'Skin khusus Mutia' }, // only: hanya untuk karakter ini
  { id: 'tulang', name: 'Kostum Tulang', price: 0, bonus: 0.15, gift: true, text: 'Hadiah masuk 7 hari' }, // gift: tidak dijual
  { id: 'merahputih', name: 'Merah Putih', price: 150000, bonus: 0.04 },
  { id: 'batik', name: 'Batik Lebaran', price: 350000, bonus: 0.08 },
  { id: 'juragan', name: 'Juragan Warung', price: 800000, bonus: 0.12 },
  { id: 'kapten', name: 'Kapten Cuan', price: 1800000, bonus: 0.18 },
  { id: 'sultan', name: 'Sultan Emas', price: 5000000, bonus: 0.3 },
];
// Hadiah masuk harian; hari ke-7 juga memberi kostum. Bolos sehari = mulai lagi dari hari pertama.
export const DAILY = [15000, 25000, 40000, 60000, 90000, 130000, 200000];
export const DAILY_OUTFIT = 'tulang';
export const SHOES = [
  { id: 'putih', name: 'Putih Klasik', price: 0, bonus: 0, color: '#f4f4f2', accent: '#23252e' },
  { id: 'merah', name: 'Merah Kilat', price: 100000, bonus: 0.03, color: '#dd3636', accent: '#ffffff' },
  { id: 'biru', name: 'Biru Laut', price: 250000, bonus: 0.05, color: '#2b7fd9', accent: '#ffd84a' },
  { id: 'neon', name: 'Neon Malam', price: 700000, bonus: 0.09, color: '#23252e', accent: '#7dff5a', glow: true },
  { id: 'emas', name: 'Emas Juragan', price: 2500000, bonus: 0.18, color: '#f0b429', accent: '#fff3c4', metal: true },
];
export const UPGRADES = [
  { id: 'magnet', name: 'Magnet Uang', unit: 'detik', values: [6, 8, 10, 12, 14, 17], costs: [40000, 90000, 200000, 450000, 900000] },
  { id: 'dobel', name: 'Dobel Cuan', unit: 'detik', values: [8, 10, 12, 14, 17, 20], costs: [40000, 90000, 200000, 450000, 900000] },
  { id: 'perisai', name: 'Perisai Payung', unit: 'detik', values: [8, 11, 14, 17, 20, 25], costs: [50000, 110000, 240000, 500000, 1000000] },
  { id: 'dompet', name: 'Dompet Tebal', unit: 'persen uang tambahan', values: [0, 5, 10, 16, 23, 30], costs: [60000, 140000, 300000, 650000, 1300000] },
];

// mode "sum": dijumlahkan antar-lari; "max": harus tercapai dalam satu lari
export const MISSIONS = [
  { id: 'koin150', text: 'Kumpulkan 150 koin', key: 'koin', mode: 'sum', target: 150, reward: 30000 },
  { id: 'koin400', text: 'Kumpulkan 400 koin', key: 'koin', mode: 'sum', target: 400, reward: 60000 },
  { id: 'kertas15', text: 'Ambil 15 uang kertas', key: 'notes', mode: 'sum', target: 15, reward: 35000 },
  { id: 'lari2000', text: 'Berlari total 2.000 m', key: 'dist', mode: 'sum', target: 2000, reward: 40000 },
  { id: 'sekali800', text: 'Capai 800 m dalam satu lari', key: 'dist', mode: 'max', target: 800, reward: 45000 },
  { id: 'lompat40', text: 'Melompat 40 kali', key: 'jumps', mode: 'sum', target: 40, reward: 25000 },
  { id: 'slide25', text: 'Sliding 25 kali', key: 'slides', mode: 'sum', target: 25, reward: 25000 },
  { id: 'power5', text: 'Ambil 5 kekuatan', key: 'powers', mode: 'sum', target: 5, reward: 35000 },
  { id: 'mult4', text: 'Capai multiplier x4', key: 'maxMult', mode: 'max', target: 4, reward: 30000 },
  { id: 'bos1', text: 'Kalahkan 1 bos area', key: 'bosses', mode: 'sum', target: 1, reward: 60000 },
  { id: 'seruduk15', text: 'Seruduk 15 rintangan naik kendaraan', key: 'rams', mode: 'sum', target: 15, reward: 45000 },
  { id: 'cuan150', text: 'Dapat Rp150.000 dalam satu lari', key: 'money', mode: 'max', target: 150000, reward: 50000 },
];

export const ACHIEVEMENTS = [
  { id: 'a1', name: 'Langkah Pertama', text: 'Selesaikan lari pertama', get: (s) => s.stats.runs, target: 1, reward: 10000 },
  { id: 'a2', name: 'Kaki Seribu', text: 'Capai 1.000 m dalam satu lari', get: (s) => s.best.dist, target: 1000, reward: 50000 },
  { id: 'a3', name: 'Lintas Desa', text: 'Capai 3.000 m dalam satu lari', get: (s) => s.best.dist, target: 3000, reward: 200000 },
  { id: 'a4', name: 'Pelari Maraton', text: 'Berlari total 42.195 m', get: (s) => s.stats.dist, target: 42195, reward: 500000 },
  { id: 'a5', name: 'Celengan Penuh', text: 'Kumpulkan 1.000 koin', get: (s) => s.stats.koin, target: 1000, reward: 75000 },
  { id: 'a6', name: 'Juragan Kecil', text: 'Dapat Rp500.000 dalam satu lari', get: (s) => s.best.money, target: 500000, reward: 150000 },
  { id: 'a7', name: 'Pegas Kaki', text: 'Melompat 500 kali', get: (s) => s.stats.jumps, target: 500, reward: 80000 },
  { id: 'a8', name: 'Raja Slide', text: 'Sliding 300 kali', get: (s) => s.stats.slides, target: 300, reward: 80000 },
  { id: 'a9', name: 'Cuan Beruntun', text: 'Capai multiplier x10', get: (s) => s.stats.maxMult, target: 10, reward: 100000 },
  { id: 'a10', name: 'Modis', text: 'Miliki 4 kostum', get: (s) => s.outfits.length, target: 4, reward: 150000 },
  { id: 'a11', name: 'Penakluk Bos', text: 'Kalahkan 10 bos area', get: (s) => s.stats.bosses, target: 10, reward: 250000 },
  { id: 'a12', name: 'Tukang Seruduk', text: 'Seruduk 100 rintangan', get: (s) => s.stats.rams, target: 100, reward: 120000 },
  { id: 'a13', name: 'Kolektor', text: 'Miliki 5 karakter', get: (s) => s.chars.length, target: 5, reward: 300000 },
];
