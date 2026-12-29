import { CHARACTERS, OUTFITS, SHOES, UPGRADES, MISSIONS, ACHIEVEMENTS, DAILY, DAILY_OUTFIT, PETS, CHEST, petFood } from './catalog.js';
import { STICKERS, pageOf, PAGE_REWARD, ALBUM_OUTFIT, ALBUM_PAGES } from './stiker.js';
import { PET_LEVELS, DIFFICULTY, AREAS } from '../sim/config.js';
import { mulberry32 } from '../sim/spawner.js';
import { EVENTS, eventKey, eventId, toDate, weekIndex, WEEK_GOALS, xpOf, levelOf, levelPrize } from './musim.js';

const KEY = 'si-kecil-run';
const STAT_KEYS = ['runs', 'dist', 'koin', 'notes', 'jumps', 'slides', 'powers', 'money', 'maxMult', 'bosses', 'rams'];

export const fresh = () => ({
  v: 1, money: 0,
  best: { money: 0, dist: 0, score: 0 },
  stats: Object.fromEntries(STAT_KEYS.map((k) => [k, 0])),
  chars: ['syereyansh'], char: 'syereyansh',
  outfits: ['hiu'], shoes: ['putih'], outfit: 'hiu', shoe: 'putih',
  upgrades: Object.fromEntries(UPGRADES.map((u) => [u.id, 0])),
  petLv: Object.fromEntries(PETS.map((p) => [p.id, 1])), stickers: [], pages: [], // level hewan; stiker terkumpul; halaman album yang sudah diklaim
  pets: [], pet: '', chest: { opened: 0, dry: 0 }, // dry: peti berturut-turut tanpa kostum langka
  daily: { date: '', list: [] },
  login: { date: '', day: 0 },
  xp: 0,
  event: { key: '', list: [] }, // misi event musiman yang sedang berlangsung
  week: { n: -1, best: 0, claimed: [] }, // tantangan pekan ke-n
  achieved: [],
  difficulty: 'normal', area: 'desa',
  settings: { sfx: 2, music: 2, alam: 2, // volume: 0 mati, 1 pelan, 2 sedang, 3 keras
    quality: 'auto' },
  tutorial: false, name: '',
});

export const dateKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const num = (v, max = 1e12) => (Number.isFinite(v) && v >= 0 ? Math.min(max, Math.floor(v)) : 0);

/** Nama untuk tantangan: tanpa karakter kendali, maksimal 16 huruf. */
export const cleanName = (v) => (typeof v === 'string' ? [...v.replace(/[\p{C}<>]/gu, '').trim()].slice(0, 16).join('') : '');

/** Skin khusus dilepas bila karakternya bukan pemilik skin itu. */
const fitOutfit = (s) => { const { only } = OUTFITS.find((o) => o.id === s.outfit); if (only && only !== s.char) s.outfit = 'hiu'; };

/** Merapikan data tersimpan: nilai rusak/asing diganti bawaan, sisanya dipertahankan. */
export function sanitize(raw) {
  const s = fresh();
  if (!raw || typeof raw !== 'object') return s;
  s.money = num(raw.money);
  for (const k in s.best) s.best[k] = num(raw.best?.[k]);
  for (const k in s.stats) s.stats[k] = num(raw.stats?.[k]);
  const own = (list, cat, base) => [...new Set([base, ...(Array.isArray(list) ? list : [])])].filter((id) => cat.some((c) => c.id === id));
  s.chars = own(raw.chars, CHARACTERS, 'syereyansh');
  if (s.chars.includes(raw.char)) s.char = raw.char;
  s.outfits = own(raw.outfits, OUTFITS, 'hiu');
  s.shoes = own(raw.shoes, SHOES, 'putih');
  if (s.outfits.includes(raw.outfit)) s.outfit = raw.outfit;
  fitOutfit(s);
  if (s.shoes.includes(raw.shoe)) s.shoe = raw.shoe;
  for (const u of UPGRADES) s.upgrades[u.id] = num(raw.upgrades?.[u.id], u.costs.length);
  s.pets = own(raw.pets, PETS, '');
  if (s.pets.includes(raw.pet)) s.pet = raw.pet;
  for (const p of PETS) if (s.pets.includes(p.id)) s.petLv[p.id] = Math.max(1, num(raw.petLv?.[p.id], PET_LEVELS));
  s.stickers = own(raw.stickers, STICKERS, ''); s.pages = Array.isArray(raw.pages) ? Object.keys(AREAS).filter((a) => raw.pages.includes(a)) : [];
  s.chest = { opened: num(raw.chest?.opened), dry: num(raw.chest?.dry, CHEST.pity - 1) };
  s.achieved = own(raw.achieved, ACHIEVEMENTS, '');
  if (Object.hasOwn(DIFFICULTY, raw.difficulty)) s.difficulty = raw.difficulty;
  if (Object.hasOwn(AREAS, raw.area)) s.area = raw.area;
  const vol = (v) => (v === false ? 0 : [0, 1, 2, 3].includes(v) ? v : 2); // simpanan lama: nyala/mati
  s.settings.sfx = vol(raw.settings?.sfx); s.settings.music = vol(raw.settings?.music);
  s.settings.alam = vol(raw.settings?.alam ?? raw.settings?.sfx); // dulu satu tombol dengan efek
  if (['auto', 'rendah', 'tinggi'].includes(raw.settings?.quality)) s.settings.quality = raw.settings.quality;
  if (/^\d{4}-\d\d-\d\d$/.test(raw.login?.date)) s.login = { date: raw.login.date, day: num(raw.login.day, 7) };
  s.xp = raw.xp === undefined ? xpOf({ dist: s.stats.dist, bosses: s.stats.bosses }) : num(raw.xp); // pemain lama mulai dari jarak yang sudah ditempuh
  const ev = typeof raw.event?.key === 'string' ? eventId(raw.event.key) : '';
  if (ev && Array.isArray(raw.event.list)) s.event = { key: raw.event.key, list: EVENTS[ev].missions.map(({ id }) => { const m = raw.event.list.find((x) => x?.id === id); return { id, progress: num(m?.progress), claimed: m?.claimed === true }; }) };
  if (Number.isInteger(raw.week?.n)) s.week = { n: raw.week.n, best: num(raw.week.best), claimed: WEEK_GOALS.map((_, i) => i).filter((i) => raw.week.claimed?.includes?.(i)) };
  s.name = cleanName(raw.name);
  s.tutorial = raw.tutorial === true;
  if (typeof raw.daily?.date === 'string' && Array.isArray(raw.daily.list)) {
    s.daily = {
      date: raw.daily.date,
      list: raw.daily.list.filter((m) => MISSIONS.some((x) => x.id === m?.id))
        .map((m) => ({ id: m.id, progress: num(m.progress), claimed: m.claimed === true })),
    };
  }
  return s;
}

/** Tiga misi per tanggal lokal, dengan jenis yang berbeda-beda. */
export function rollDaily(s, date = dateKey()) {
  if (s.daily.date === date && s.daily.list.length) return s;
  let h = 7;
  for (const c of date) h = Math.imul(h, 31) + c.charCodeAt(0);
  const rng = mulberry32(h);
  const pool = [...MISSIONS];
  const list = [];
  while (list.length < 3) {
    const [m] = pool.splice(Math.floor(rng() * pool.length), 1);
    if (list.some((x) => x.key === m.key)) continue;
    list.push(m);
  }
  return { ...s, daily: { date, list: list.map((m) => ({ id: m.id, progress: 0, claimed: false })) } };
}

/** Menyegarkan semua yang bergantung tanggal: misi harian, event musiman, tantangan mingguan. */
export function refresh(s0, date = dateKey()) {
  let s = rollDaily(s0, date); const d = toDate(date);
  const key = eventKey(d); const n = weekIndex(d);
  if (s.event.key !== key) s = { ...s, event: { key, list: (EVENTS[eventId(key)]?.missions ?? []).map((m) => ({ id: m.id, progress: 0, claimed: false })) } };
  if (s.week.n !== n) s = { ...s, week: { n, best: 0, claimed: [] } };
  return s;
}

const yesterday = (key) => { const [y, m, d] = key.split('-').map(Number); return dateKey(new Date(y, m - 1, d - 1)); };
/** Hari ke berapa (1-7) yang bisa diklaim sekarang; 0 bila hari ini sudah diklaim. */
export function loginDay(s, date = dateKey()) {
  if (s.login.date >= date) return 0; // sama = sudah diklaim; lebih baru = jam perangkat dimundurkan
  return s.login.date === yesterday(date) ? (s.login.day % 7) + 1 : 1;
}
export function claimLogin(s0, date = dateKey()) {
  const day = loginDay(s0, date);
  if (!day) return s0;
  const s = structuredClone(s0);
  s.login = { date, day }; s.money += DAILY[day - 1];
  if (day === 7 && !s.outfits.includes(DAILY_OUTFIT)) s.outfits.push(DAILY_OUTFIT);
  return s;
}

export function applyRun(s0, r, date = dateKey()) {
  const s = structuredClone(refresh(s0, date));
  s.money += r.money;
  const records = {};
  for (const k in s.best) { records[k] = r[k] > s.best[k]; s.best[k] = Math.max(s.best[k], r[k]); }
  s.stats.runs++;
  for (const k of STAT_KEYS) {
    if (k === 'runs') continue;
    s.stats[k] = k === 'maxMult' ? Math.max(s.stats[k], r[k]) : s.stats[k] + (r[k] ?? 0);
  }
  for (const m of s.daily.list) {
    const def = MISSIONS.find((x) => x.id === m.id);
    m.progress = Math.min(def.target, def.mode === 'sum' ? m.progress + (r[def.key] ?? 0) : Math.max(m.progress, r[def.key] ?? 0));
  }
  for (const m of s.event.list) { const def = EVENTS[eventId(s.event.key)].missions.find((x) => x.id === m.id); m.progress = Math.min(def.target, m.progress + (r[def.key] ?? 0)); }
  if (r.weekly === s.week.n) s.week.best = Math.max(s.week.best, r.dist);
  for (const id of r.stiker ?? []) if (!s.stickers.includes(id)) s.stickers.push(id);
  const xp = { gain: xpOf(r), from: levelOf(s.xp).level, prize: 0 };
  s.xp += xp.gain; xp.to = levelOf(s.xp).level;
  for (let l = xp.from + 1; l <= xp.to; l++) xp.prize += levelPrize(l);
  s.money += xp.prize;
  return { save: s, records, xp };
}

export function buy(s0, type, id) {
  const s = structuredClone(s0);
  if (type === 'upgrade') {
    const u = UPGRADES.find((x) => x.id === id);
    const cost = u.costs[s.upgrades[id]];
    if (cost === undefined || s.money < cost) return s0;
    s.money -= cost; s.upgrades[id]++;
    return s;
  }
  if (type === 'pet') {
    const pet = PETS.find((x) => x.id === id);
    if (!s.pets.includes(id)) {
      if (s.money < pet.price) return s0;
      s.money -= pet.price; s.pets.push(id);
    } else if (s.pet === id) { s.pet = ''; return s; } // ditekan lagi: istirahat di rumah
    s.pet = id;
    return s;
  }
  const [cat, own, slot] = type === 'char' ? [CHARACTERS, 'chars', 'char'] : type === 'outfit' ? [OUTFITS, 'outfits', 'outfit'] : [SHOES, 'shoes', 'shoe'];
  const it = cat.find((x) => x.id === id);
  if (it.only && it.only !== s.char) return s0;
  if (!s[own].includes(id)) {
    if (it.gift) return s0;
    if (s.money < it.price) return s0;
    s.money -= it.price; s[own].push(id);
  }
  s[slot] = id;
  fitOutfit(s);
  return s;
}

/** Membuka satu peti kejutan. Mengembalikan { save, prize }, atau null bila uang kurang. */
export function openChest(s0, rng = Math.random) {
  if (s0.money < CHEST.price) return null;
  const s = structuredClone(s0);
  s.money -= CHEST.price; s.chest.opened++;
  let roll = rng() * 100;
  let o = CHEST.odds.find((x) => (roll -= x.chance) < 0) ?? CHEST.odds[0];
  if (s.chest.dry >= CHEST.pity - 1) o = CHEST.odds.find((x) => x.id === 'kostum');
  s.chest.dry = o.id === 'kostum' ? 0 : s.chest.dry + 1;
  if (o.id === 'kostum') {
    const left = OUTFITS.filter((x) => x.chest && !s.outfits.includes(x.id));
    if (left.length) {
      const { id, name } = left[Math.floor(rng() * left.length)];
      s.outfits.push(id);
      return { save: s, prize: { id: 'kostum', outfit: id, name } };
    }
    s.money += CHEST.duplicate;
    return { save: s, prize: { id: 'kostum', money: CHEST.duplicate } };
  }
  const money = Math.round((o.min + rng() * (o.max - o.min)) / 1000) * 1000;
  s.money += money;
  return { save: s, prize: { id: o.id, money } };
}

export function claimMission(s0, id) {
  const s = structuredClone(s0);
  const m = s.daily.list.find((x) => x.id === id);
  const def = MISSIONS.find((x) => x.id === id);
  if (!m || m.claimed || m.progress < def.target) return s0;
  m.claimed = true; s.money += def.reward;
  return s;
}
export function claimEvent(s0, id) {
  const ev = EVENTS[eventId(s0.event.key)]; const def = ev?.missions.find((x) => x.id === id);
  const s = structuredClone(s0); const m = s.event.list.find((x) => x.id === id);
  if (!def || !m || m.claimed || m.progress < def.target) return s0;
  m.claimed = true; s.money += def.reward;
  if (s.event.list.every((x) => x.claimed) && !s.outfits.includes(ev.outfit)) s.outfits.push(ev.outfit);
  return s;
}
/** Memberi makan hewan: naik satu level, kebiasaannya makin kuat. */
export function feedPet(s0, id) {
  const lv = s0.petLv[id]; const cost = petFood(id, lv);
  if (!s0.pets.includes(id) || lv >= PET_LEVELS || s0.money < cost) return s0;
  return { ...s0, money: s0.money - cost, petLv: { ...s0.petLv, [id]: lv + 1 } };
}
export const pageFull = (s, area) => pageOf(area).every((x) => s.stickers.includes(x.id));
export function claimPage(s0, area) {
  if (s0.pages.includes(area) || !pageFull(s0, area)) return s0;
  const s = structuredClone(s0); s.pages.push(area); s.money += PAGE_REWARD;
  if (s.pages.length === ALBUM_PAGES && !s.outfits.includes(ALBUM_OUTFIT)) s.outfits.push(ALBUM_OUTFIT);
  return s;
}
export function claimWeek(s0, i) {
  const g = WEEK_GOALS[i];
  if (!g || s0.week.claimed.includes(i) || s0.week.best < g.dist) return s0;
  return { ...s0, money: s0.money + g.reward, week: { ...s0.week, claimed: [...s0.week.claimed, i] } };
}
export function claimAchievement(s0, id) {
  const a = ACHIEVEMENTS.find((x) => x.id === id);
  if (s0.achieved.includes(id) || a.get(s0) < a.target) return s0;
  return { ...s0, money: s0.money + a.reward, achieved: [...s0.achieved, id] };
}
export const claimable = (s) => ({
  album: Object.keys(AREAS).filter((a) => !s.pages.includes(a) && pageFull(s, a)).length,
  event: s.event.list.filter((m) => !m.claimed && m.progress >= EVENTS[eventId(s.event.key)].missions.find((x) => x.id === m.id).target).length,
  mingguan: WEEK_GOALS.filter((g, i) => !s.week.claimed.includes(i) && s.week.best >= g.dist).length,
  misi: s.daily.list.filter((m) => !m.claimed && m.progress >= MISSIONS.find((x) => x.id === m.id).target).length,
  prestasi: ACHIEVEMENTS.filter((a) => !s.achieved.includes(a.id) && a.get(s) >= a.target).length,
});

/** Parameter lari yang berasal dari progres pemain. */
export function runSetup(s) {
  const val = (id) => UPGRADES.find((u) => u.id === id).values[s.upgrades[id]];
  return {
    acara: eventId(s.event.key) || null,
    difficulty: s.difficulty, area: s.area, ability: s.char, pet: s.pet || null, petLevel: s.petLv[s.pet] ?? 1, stickers: s.stickers,
    power: { magnet: val('magnet'), dobel: val('dobel'), perisai: val('perisai') },
    bonus: val('dompet') / 100 + CHARACTERS.find((c) => c.id === s.char).bonus + OUTFITS.find((o) => o.id === s.outfit).bonus + SHOES.find((o) => o.id === s.shoe).bonus,
  };
}

export function load() {
  let raw = null;
  try { raw = JSON.parse(localStorage.getItem(KEY)); } catch { /* penyimpanan diblokir atau rusak */ }
  return refresh(sanitize(raw));
}
export function persist(s) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch { return false; }
}
