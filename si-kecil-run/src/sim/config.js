// Semua angka penyeimbang permainan ada di sini.
export const LANE_W = 2.3;
export const laneX = (lane) => (lane - 1) * LANE_W;

export const PLAYER = {
  halfW: 0.3, halfD: 0.25,
  height: 1.5, slideHeight: 0.75,
  gravity: 30, jumpV: 11, dropV: -20,
  laneSpeed: 13.5,
  slideTime: 0.72,
  jumpBuffer: 0.16,
  stumbleTime: 5,
};

export const DIFFICULTY = {
  santai: { name: 'Santai', v0: 10, v1: 19, gap0: 1.65, gap1: 1.25, extra: 0.35, reward: 1 },
  normal: { name: 'Normal', v0: 12, v1: 25, gap0: 1.45, gap1: 1.08, extra: 0.6, reward: 1.25 },
  ngebut: { name: 'Ngebut', v0: 15, v1: 31, gap0: 1.25, gap1: 0.98, extra: 0.85, reward: 1.6 },
};

// Kotak tabrakan: w lebar, d panjang, y0..y1 rentang tinggi (meter).
// act: cara melewatinya di jalur yang sama (null = harus pindah jalur).
export const OBSTACLES = {
  barang:   { w: 1.6, d: 1.0, y0: 0, y1: 0.85, act: 'jump' },
  pagar:    { w: 2.0, d: 0.25, y0: 0, y1: 0.85, act: 'jump' },
  lubang:   { w: 1.6, d: 1.7, hole: true, act: 'jump' },
  ayam:     { w: 0.5, d: 0.5, y0: 0, y1: 0.55, act: 'jump', cross: 0.05 },
  portal:   { w: 2.1, d: 0.25, y0: 0.95, y1: 2.7, act: 'slide' },
  motor:    { w: 0.7, d: 1.8, y0: 0, y1: 1.1, act: null },
  motorJalan: { w: 0.75, d: 1.8, y0: 0, y1: 1.8, act: null, approach: 0.4 },
  mobil:    { w: 1.75, d: 3.9, y0: 0, y1: 1.5, act: null },
  mobilJalan: { w: 1.75, d: 3.9, y0: 0, y1: 1.5, act: null, approach: 0.35 },
  gerobak:  { w: 1.3, d: 1.7, y0: 0, y1: 2.0, act: null },
  npc:      { w: 0.5, d: 0.45, y0: 0, y1: 1.65, act: null },
  npcJalan: { w: 0.5, d: 0.45, y0: 0, y1: 1.65, act: null, cross: 0.11 },
  // khusus area horor: bangkit dari bawah jalan saat pemain mendekat
  tangan:   { w: 1.5, d: 0.6, y0: 0, y1: 0.85, act: 'jump', rise: true },
  bangkit:  { w: 0.6, d: 0.5, y0: 0, y1: 1.65, act: null, rise: true },
  // khusus zona bos: dilempar dari depan, mendarat jauh sebelum pemain tiba
  lemparan: { w: 1.5, d: 0.9, y0: 0, y1: 0.85, act: 'jump', drop: true },
  hantaman: { w: 1.6, d: 1.3, y0: 0, y1: 1.6, act: null, drop: true },
};
export const DROP = { from: 1.9, to: 1.35 }; // detik sebelum pemain tiba: mulai dilempar, sudah mendarat
export const RISE = { from: 1.3, to: 0.95 }; // detik sebelum pemain tiba: mulai muncul, selesai muncul
// Kuntilanak pengejar di area horor: kedekatan 0..1, tertangkap di 1.
// Ia merayap mendekat sampai `creepMax`, mundur tiap uang diambil, dan melompat maju saat pemain tersenggol.
export const CHASE = { start: 0.25, creep: 0.02, creepMax: 0.6, money: 0.006, power: 0.25, stumble: 0.35, prize: 15000, from: 25 };
export const MOVE_RANGE = 60; // jarak (m) saat rintangan bergerak mulai bergerak

export const MONEY = {
  koin:     { value: 100 },
  uang1:    { value: 1000 },
  uang2:    { value: 2000 },
  uang5:    { value: 5000 },
  celengan: { value: 5000 },
};
// Kendaraan sementara: kebal, menyeruduk semua rintangan, melewati lubang.
export const RIDES = {
  odong: { name: 'Odong-odong', speed: 1.15, halfW: 1.0 },
  bebek: { name: 'Motor Bebek', speed: 1.35, halfW: 0.7 },
};
export const RIDE = { time: 8, ram: 500, safe: 1.6 };
// Kejutan di tengah lari; `only` membatasi area tempat ia bisa muncul.
export const SURPRISE = {
  uang: { pop: 'Hujan uang!', len: 110 },
  licin: { pop: 'Hujan deras, jalan licin!', len: 140, bad: true },
  ayam: { pop: 'Ayam sekampung lepas!', pops: { horor: 'Kucing hitam di mana-mana!', pantai: 'Kepiting menyerbu jalan!' }, len: 110, bad: true },
  gelap: { pop: 'Mati lampu!', pops: { bukit: 'Kabut tebal turun!' }, len: 130, bad: true, only: ['bukit', 'horor', 'pasar'] },
};
export const SLIPPERY = 8.5; // kecepatan pindah jalur saat jalan licin (biasanya laneSpeed)
export const BOSS = {
  desa: { name: 'Truk Ugal-ugalan' }, bukit: { name: 'Batu Raksasa' }, horor: { name: 'Genderuwo' },
  pantai: { name: 'Kepiting Raksasa' }, kota: { name: 'Robot Rongsok' }, pasar: { name: 'Ondel-ondel Raksasa' },
};
export const BOSS_PRIZE = 30000;

// Kemampuan khas, kuncinya id karakter. Angkanya dibaca RunSim.
export const ABILITIES = {
  syereyansh: { name: 'Lincah', text: 'Pulih dari senggolan 2× lebih cepat', recover: 2.2 },
  manto: { name: 'Tahan Banting', text: 'Selamat dari satu tabrakan tiap lari', lives: 1 },
  mutia: { name: 'Lompat Ganda', text: 'Bisa lompat sekali lagi di udara', double: true },
  rara: { name: 'Jeli Uang', text: 'Uang kertas dan celengan bernilai 1,5×', notes: 1.5 },
  oki: { name: 'Magnet Kuat', text: 'Magnet bertahan 1,75× lebih lama', magnet: 1.75 },
  sriyanto: { name: 'Siaga', text: 'Dapat payung saat mulai dan tiap masuk area baru', umbrella: true },
  muntolip: { name: 'Raja Jalanan', text: 'Naik kendaraan 1,6× lebih lama', ride: 1.6 },
  alya: { name: 'Tenang', text: 'Multiplier tidak pernah turun', calm: true },
  yofasadila: { name: 'Bos Cuan', text: 'Multiplier mulai dari ×2 dan tidak pernah di bawahnya', floor: 2 },
  anto: { name: 'Tas Ajaib', text: 'Hadiah tiap 250 m bernilai 3×', milestone: 3 },
};

// Kebiasaan hewan peliharaan. Hanya menambah uang, tidak pernah membantu bertahan, supaya tantangan antar teman adil.
// Larik = nilai di level 1 sampai 5; `text` menerima nilai yang sudah dipilih petSkill().
export const PET_LEVELS = 5;
const koma = (n) => n.toLocaleString('id-ID');
export const PET_SKILLS = {
  kucing: { fetch: [['koin', 'uang1'], ['koin', 'uang1'], ['koin', 'uang1', 'uang2'], ['koin', 'uang1', 'uang2'], ['koin', 'uang1', 'uang2', 'uang5']], every: [0.35, 0.3, 0.26, 0.22, 0.18], text: (k) => `Menyambar koin dan uang ${k.fetch.length < 3 ? 'Rp1.000' : k.fetch.length < 4 ? 'sampai Rp2.000' : 'sampai Rp5.000'}, ${koma(Math.round(10 / k.every) / 10)} kali per detik` },
  ayam: { egg: 200, value: [1000, 1500, 2100, 2800, 3600], text: (k) => `Bertelur emas Rp${koma(k.value)} tiap 200 m` },
  monyet: { hold: 2.5, boost: [0, 0.05, 0.1, 0.16, 0.24], text: (k) => `Multiplier bertahan ${koma(k.hold)}× lebih lama${k.boost ? `, uang +${Math.round(k.boost * 100)}% saat multiplier ×3 ke atas` : ''}` },
  tuyul: { fetch: ['uang1', 'uang2', 'uang5', 'celengan', 'koin'], every: 0.18, near: 8, extra: [0, 0.1, 0.2, 0.32, 0.45], text: (k) => `Mengambil semua uang di semua jalur${k.extra ? `, nilainya +${Math.round(k.extra * 100)}%` : ''}` },
};
/** Kebiasaan hewan pada level tertentu. */
export function petSkill(id, level = 1) {
  const d = PET_SKILLS[id]; if (!d) return {};
  const at = (v) => (Array.isArray(v) && v.length === PET_LEVELS && (Array.isArray(v[0]) || typeof v[0] === 'number') ? v[level - 1] : v);
  return Object.fromEntries(Object.entries(d).map(([k, v]) => [k, at(v)]));
}
export const STICKER_DUPE = 3000; // nilai uang stiker yang sudah dimiliki
// Aturan unik tantangan mingguan. Angkanya dibaca RunSim, Spawner, dan Engine (mirror).
export const RULES = {
  tanpalompat: { name: 'Tanpa Lompat', text: 'Lompat dimatikan. Pindah jalur atau sliding saja.', noJump: true },
  kilat: { name: 'Serba Cepat', text: 'Lari 1,3× lebih cepat dari biasanya.', speed: 1.3 },
  kaca: { name: 'Kaki Kaca', text: 'Sekali tersenggol langsung kalah.', fragile: true },
  balik: { name: 'Kontrol Terbalik', text: 'Geser kiri jadi ke kanan, geser kanan jadi ke kiri.', mirror: true },
  hujan: { name: 'Hujan Seharian', text: 'Jalan licin dari awal sampai akhir.', wet: true },
  hantu: { name: 'Dikejar Terus', text: 'Kuntilanak mengejar di semua area. Ambil uang supaya dia menjauh.', chase: true, creepMax: 0.9 },
};
export const TOKEN = { every: 70, value: 2000 }; // barang event musiman: jarak minimal antar barang, nilai uang
// Bangkit sekali tiap lari, dibayar uang game. Tidak ditawarkan di tantangan teman dan mingguan.
export const REVIVE = { min: 200, safe: 2.5, clear: 34 };
export const reviveCost = (dist) => Math.min(250000, Math.round((20000 + 40 * dist) / 5000) * 5000);

export const ABILITY_IDS = Object.keys(ABILITIES);

export const POWERS = ['magnet', 'dobel', 'perisai'];

export const COMBO_STEP = 15;     // uang per kenaikan multiplier
export const COMBO_MAX = 5;
export const COMBO_HOLD = 6;      // detik tanpa uang sebelum multiplier turun
export const MILESTONE = 250;     // meter

// Area lari berurutan dan berputar; pemain memilih area awal di menu.
export const AREAS = {
  desa: { name: 'Desa', pop: 'Area Desa', reward: 1 },
  bukit: { name: 'Bukit', pop: 'Area Perbukitan', reward: 1.15 },
  horor: { name: 'Horor', pop: 'Area Horor... hiii!', reward: 1.3 },
  pantai: { name: 'Pantai', pop: 'Area Pantai', reward: 1.2 },
  kota: { name: 'Kota', pop: 'Area Kota', reward: 1.25 },
  pasar: { name: 'Pasar Malam', pop: 'Area Pasar Malam', reward: 1.35 },
};
export const AREA_IDS = Object.keys(AREAS);
export const AREA_LEN = 1000; // meter per area
/** Area pada jarak s bila lari dimulai dari area `start`. */
export const areaAt = (start, s) => AREA_IDS[(AREA_IDS.indexOf(start) + Math.floor(Math.max(0, s) / AREA_LEN)) % AREA_IDS.length];
