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
};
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
};
export const AREA_IDS = Object.keys(AREAS);
export const AREA_LEN = 1000; // meter per area
/** Area pada jarak s bila lari dimulai dari area `start`. */
export const areaAt = (start, s) => AREA_IDS[(AREA_IDS.indexOf(start) + Math.floor(Math.max(0, s) / AREA_LEN)) % AREA_IDS.length];
