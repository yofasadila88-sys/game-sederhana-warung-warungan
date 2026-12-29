// Kalender event musiman dan tantangan mingguan. Semuanya dihitung dari tanggal perangkat, tanpa server.
import { AREA_IDS, RULES } from '../sim/config.js';
import { mulberry32 } from '../sim/rng.js';

// Tiap misi event dihitung sepanjang acara. Ketiganya diklaim = kostum event, milik pemain selamanya.
export const EVENTS = {
  ramadan: {
    name: 'Ramadan', token: 'Lentera', outfit: 'koko', text: 'Jalan dihiasi lentera dan bulan bintang.',
    missions: [
      { id: 'r1', text: 'Kumpulkan 60 lentera', key: 'acara', target: 60, reward: 100000 },
      { id: 'r2', text: 'Berlari total 8.000 m', key: 'dist', target: 8000, reward: 120000 },
      { id: 'r3', text: 'Ambil 80 uang kertas', key: 'notes', target: 80, reward: 150000 },
    ],
  },
  lebaran: {
    name: 'Lebaran', token: 'Ketupat', outfit: 'raya', text: 'Janur, ketupat, dan bedug di sepanjang jalan.',
    missions: [
      { id: 'l1', text: 'Kumpulkan 50 ketupat', key: 'acara', target: 50, reward: 100000 },
      { id: 'l2', text: 'Kumpulkan 1.000 koin THR', key: 'koin', target: 1000, reward: 120000 },
      { id: 'l3', text: 'Kalahkan 3 bos area', key: 'bosses', target: 3, reward: 150000 },
    ],
  },
  agustus: {
    name: '17 Agustus', token: 'Bendera', outfit: 'pejuang', text: 'Merah putih berkibar dan panjat pinang di pinggir jalan.',
    missions: [
      { id: 'm1', text: 'Kumpulkan 45 bendera', key: 'acara', target: 45, reward: 100000 },
      { id: 'm2', text: 'Melompat 170 kali', key: 'jumps', target: 170, reward: 120000 },
      { id: 'm3', text: 'Berlari total 8.000 m', key: 'dist', target: 8000, reward: 150000 },
    ],
  },
};

// Kalender Hijriah bawaan browser (Umm al-Qura); bisa selisih sehari dari sidang isbat.
let fmt;
function hijri(d) {
  if (fmt === undefined) {
    try { fmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { year: 'numeric', month: 'numeric', day: 'numeric' }); if (!fmt.resolvedOptions().calendar.startsWith('islamic')) fmt = null; } catch { fmt = null; }
  }
  if (!fmt) return null;
  const p = Object.fromEntries(fmt.formatToParts(d).map((x) => [x.type, parseInt(x.value, 10)]));
  return { y: p.year ?? p.relatedYear, m: p.month, d: p.day };
}
export const toDate = (key) => { const [y, m, d] = key.split('-').map(Number); return new Date(y, m - 1, d, 12); };

/** Event pada tanggal ini: 'ramadan-1448', 'lebaran-1448', 'agustus-2027', atau ''. */
export function eventKey(d) {
  const h = hijri(d);
  if (h?.m === 9) return `ramadan-${h.y}`;
  if (h?.m === 10 && h.d <= 14) return `lebaran-${h.y}`;
  return d.getMonth() === 7 ? `agustus-${d.getFullYear()}` : '';
}
export const eventId = (key) => (Object.hasOwn(EVENTS, key.split('-')[0]) ? key.split('-')[0] : '');

/** Jadwal terdekat tiap event mulai hari ini: { ramadan: { from, to }, ... }. */
export function schedule(d) {
  const out = {};
  for (let i = -31; i < 420; i++) {
    const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i, 12); const id = eventId(eventKey(x));
    if (!id) continue;
    const last = out[id];
    if (last && x - last.to < 2 * 864e5) last.to = x;
    else if (!last || last.to < new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12)) out[id] = { from: x, to: x };
  }
  return out;
}

/** Nomor pekan sejak Senin 5 Januari 2026; berganti tiap Senin menurut jam perangkat. */
export const weekIndex = (d) => Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2026, 0, 5)) / 6048e5);
const mod = (a, n) => ((a % n) + n) % n;
const RULE_IDS = Object.keys(RULES);
/** Tantangan pekan ke-n: sama untuk semua pemain karena hanya bergantung pada nomornya. */
export const weekly = (n) => ({
  weekly: n, rule: RULE_IDS[mod(n, RULE_IDS.length)], area: AREA_IDS[mod(n * 5 + Math.floor(n / RULE_IDS.length), AREA_IDS.length)],
  seed: Math.floor(mulberry32((n * 7919 + 77) >>> 0)() * 2 ** 31), difficulty: 'normal', ability: null,
});
export const WEEK_GOALS = [{ dist: 400, reward: 50000 }, { dist: 900, reward: 100000 }, { dist: 1800, reward: 200000 }];

// Level: 1 XP tiap 10 m, ditambah bonus bos. Naik level berhadiah uang.
export const XP_BOSS = 25;
export const TITLES = [[1, 'Anak Kampung'], [3, 'Pelari Gang'], [6, 'Jagoan RT'], [10, 'Bintang Kelurahan'], [15, 'Juragan Muda'], [21, 'Jawara Kota'], [28, 'Legenda Nusantara'], [36, 'Sultan Cuan']];
export const xpOf = (r) => Math.floor(r.dist / 10) + (r.bosses ?? 0) * XP_BOSS;
const need = (level) => 40 + 15 * (level - 1);
export function levelOf(xp) {
  let level = 1; let left = xp;
  while (left >= need(level)) { left -= need(level); level++; }
  const i = TITLES.findLastIndex(([l]) => l <= level);
  return { level, into: left, need: need(level), title: TITLES[i][1], next: TITLES[i + 1] ?? null };
}
export const levelPrize = (level) => 10000 * level;
