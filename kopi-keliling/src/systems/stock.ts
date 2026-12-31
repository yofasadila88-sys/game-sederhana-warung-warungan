import { D, mut, toast } from '../state/store'; import { tr, type T3 } from '../data/i18n'; import { ITEM } from '../data/items'; import { on, emit } from './ctx';
/** Persediaan di tiga tempat: gerobak (untuk jualan), gudang rumah, dan tas Egi. Bahan jualan dipakai dari gerobak, barang pribadi dari tas lalu gudang. */
export type Place = 'cart' | 'home' | 'bag'; type Bin = Record<string, number>;
export const PLACE: Record<Place, T3> = { cart: ['Gerobak', 'Gerobak', 'Cart'], home: ['Gudang Rumah', 'Gudang Imah', 'Home Storage'], bag: ['Tas Egi', 'Kantong Egi', "Egi's Bag"] };
const KEY = { cart: 'inv', home: 'gud', bag: 'tas' } as const; const up = (k: string) => D().up[k] ?? 0; const PLACES: Place[] = ['cart', 'home', 'bag'];
export const bin = (p: Place): Bin => D()[KEY[p]]; const own = (id: string) => ITEM[id]?.cat === 'pribadi' || ITEM[id]?.cat === 'kebun';
export const cap = (p: Place) => p === 'bag' ? 14 : p === 'home' ? 40 + (up('lemari') ? 10 : 0) + (up('rumah') || D().tinggal ? 40 : 0) : 40 + [0, 25, 60][up('simpan')] + [0, 0, 20, 30, 60, 90][D().vehicle];
const size = (id: string, n: number) => ITEM[id].size * n / ITEM[id].pack;
export const usedIn = (p: Place) => Math.round(Object.entries(bin(p)).reduce((a, [k, n]) => a + (ITEM[k] && n > 0 ? size(k, n) : 0), 0) * 10) / 10;
export const room = (p: Place) => Math.max(0, cap(p) - usedIn(p));
export const at = (p: Place, id: string) => bin(p)[id] ?? 0; export const haveAll = (id: string) => at('cart', id) + at('home', id) + at('bag', id);
export const have = (id: string) => own(id) ? at('bag', id) + at('home', id) : at('cart', id);
const set = (d: ReturnType<typeof D>, p: Place, id: string, n: number) => { const b = { ...d[KEY[p]] }; const v = +n.toFixed(2); if (v > 0) b[id] = v; else delete b[id]; d[KEY[p]] = b; };
export function take(id: string, n = 1) { if (have(id) < n) return false; mut(d => { for (const p of (own(id) ? ['bag', 'home'] : ['cart']) as Place[]) { const q = Math.min(n, at(p, id)); if (q > 0) { set(d, p, id, at(p, id) - q); n -= q; } } }); return true; }
export function addItem(p: Place, id: string, n: number) { mut(d => { set(d, p, id, at(p, id) + n); if (LIFE[id]) d.lots = { ...d.lots, [id]: [...(d.lots[id] ?? []), { q: n, b: d.day }] }; }); }
/** Simpan isi kardus (dalam kemasan) ke satu tempat sampai penuh; mengembalikan sisanya. Barang pribadi yang ditaruh di gerobak masuk ke tas dulu. */
export function stow(c: Bin, p: Place, force = false): Bin {
  const left: Bin = {}; for (const id in c) { let n = c[id]; const go = (q: Place) => { while (n > 0 && (force || room(q) >= ITEM[id].size - .01)) { addItem(q, id, ITEM[id].pack); n--; } }; if (own(id) && p === 'cart') { while (n > 0 && room('bag') >= ITEM[id].size - .01) { addItem('bag', id, ITEM[id].pack); n--; } } go(p); if (n > 0) left[id] = n; }
  emit('items', c); return left;
}
/** Pindahkan satu kemasan (atau sisanya) antar tempat. */
export function move(id: string, from: Place, to: Place) { const n = Math.min(at(from, id), ITEM[id].pack); if (n <= 0 || size(id, n) > room(to) + .01) return 0; mut(d => { set(d, from, id, at(from, id) - n); set(d, to, id, at(to, id) + n); }); return n; }
export function takeOut(id: string, from: Place, n: number) { mut(d => set(d, from, id, at(from, id) - n)); }
/* ---------- kedaluwarsa ---------- */
/** umur simpan (hari); dua kali lebih lama bila ada kulkas */
export const LIFE: Record<string, number> = { susu: 4, bahan: 5, roti: 3, nasi: 1, rotijual: 3, jambu: 4, rambutan: 4, durian: 5, alpukat: 6, pete: 6, sayur: 3, ayam: 2, telur: 10, nila: 2, lele: 2, mas: 2, gurame: 2, kembung: 2, tongkol: 2, kakap: 2, kerapuikan: 2, ikangoreng: 2 }; const life = (id: string) => LIFE[id] * (up('kulkas') ? 2 : 1);
/** cocokkan catatan tanggal beli dengan jumlah barang: yang terpakai selalu yang paling lama */
function sync() { const d = D(); for (const id in LIFE) { const n = haveAll(id), l = (d.lots[id] ?? []).map(x => ({ ...x })); let s = l.reduce((a, x) => a + x.q, 0); while (l.length && s > n + .001) { const q = Math.min(l[0].q, s - n); l[0].q -= q; s -= q; if (l[0].q <= .001) l.shift(); } if (n > s + .001) l.push({ q: n - s, b: d.day }); if (l.length) d.lots[id] = l; else delete d.lots[id]; } }
/** sisa hari untuk kemasan tertua, atau null bila tidak bisa basi */
export const daysLeft = (id: string) => { if (!LIFE[id]) return null; sync(); const l = D().lots[id]?.[0]; return l ? l.b + life(id) - D().day : null; };
const names = (l: string[]) => l.map(id => tr(ITEM[id].name)).join(', ');
export function expireDay(say: (t: T3) => void) {
  sync(); const d = D(), bad: string[] = [], soon: string[] = [];
  for (const id in LIFE) { let q = 0; const keep = (d.lots[id] ?? []).filter(x => { if (d.day - x.b >= life(id)) { q += x.q; return false; } return true; }); if (q > 0) { bad.push(id); d.lots[id] = keep; for (const p of ['home', 'cart', 'bag'] as Place[]) { const t = Math.min(q, at(p, id)); if (t > 0) { set(d, p, id, at(p, id) - t); q -= t; } } } if (keep.some(x => d.day - x.b === life(id) - 1)) soon.push(id); }
  if (bad.length) { const s = names(bad); say([`Kedaluwarsa dan dibuang: ${s}.`, `Basi jeung dipiceun: ${s}.`, `Expired and thrown away: ${s}.`]); setTimeout(() => toast(tr(['Kedaluwarsa: {s}', 'Basi: {s}', 'Expired: {s}'], { s }), 'bad'), 2500); }
  if (soon.length) { const s = names(soon); say([`Pakai hari ini, besok basi: ${s}.`, `Paké poé ieu, isukan basi: ${s}.`, `Use today, expires tomorrow: ${s}.`]); }
}
/* ---------- stok menipis ---------- */
let menu: () => { use: Record<string, number> }[] = () => []; export const setMenuSource = (f: typeof menu) => { menu = f; };
const LOW = 5; /** bahan jualan di gerobak yang cukup untuk kurang dari lima gelas */
export const lowStock = () => { const u: Bin = { gas: .5 }; for (const x of menu()) for (const k in x.use) if (k !== 'sedotan') u[k] = Math.max(u[k] ?? 0, x.use[k]); return Object.keys(u).filter(k => k !== 'sedotan' && haveAll(k) + ((D().flags.pernah ?? {})[k] ? 1 : 0) > 0 && at('cart', k) < u[k] * LOW); };
function checkLow() { const d = D(), seen: Record<string, number> = { ...(d.flags.low ?? {}) }, ever: Record<string, number> = { ...(d.flags.pernah ?? {}) }; for (const k in d.inv) if (d.inv[k] > 0) ever[k] = 1; d.flags.pernah = ever; const l = lowStock(), fresh = l.filter(k => !seen[k]); d.flags.low = Object.fromEntries(l.map(k => [k, 1])); if (fresh.length) { toast(tr(['Stok menipis: {s}', 'Stok ngurangan: {s}', 'Running low: {s}'], { s: names(fresh) }), 'bad'); emit('low', fresh); } }
for (const e of ['served', 'staffSold', 'stallOpen', 'items', 'stored']) on(e, () => checkLow());
export { PLACES };
