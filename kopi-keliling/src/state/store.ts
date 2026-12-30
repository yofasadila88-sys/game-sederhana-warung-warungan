import { create } from 'zustand';
import { setLangIndex, type Lang, type T3 } from '../data/i18n'; import { DRINKS, ITEMS } from '../data/items';
export interface Tx { d: number; m: number; label: T3; amt: number; }
export interface ChatMsg { me?: boolean; t: T3; d: number; m: number; }
export interface Mission { id: string; goal: number; cur: number; done: boolean; reward: number; }
export interface SaveData {
  v: 1; name: string; day: number; min: number; weather: 'cerah' | 'berawan' | 'hujan'; pos: [number, number, number, number]; playSec: number; savedAt: number;
  money: number; saving: number; loan: null | { left: number; inst: number; due: number; n: number }; rentDue: number; late: number; tx: Tx[]; inv: Record<string, number>;
  needs: { energi: number; lapar: number; bersih: number; sehat: number; mood: number }; wudhu: boolean; prayed: string[]; prayTotal: number;
  vehicle: number; vpos: [number, number, number]; cartClean: number; up: Record<string, number>; outfit: string; outfits: string[]; prices: Record<string, number>; rep: number; xp: number; level: number;
  sold: number; omzet: number; today: { sold: number; omzet: number; cost: number; served: number; happy: number }; hist: { d: number; omzet: number; profit: number; sold: number }[];
  rel: Record<string, number>; regular: Record<string, number>; chats: Record<string, ChatMsg[]>; unread: Record<string, number>; pend: Record<string, string>; talked: Record<string, number>;
  ch: number; flags: Record<string, any>; missions: Mission[]; side: Record<string, number>; carrying: string | null; notes: string; packages: { items: Record<string, number>; at: number; ready: boolean }[]; news: { t: T3; d: number }[]; ended: boolean;
  /** inv = gerobak, gud = gudang rumah, tas = dibawa Egi; lots = tanggal beli barang yang bisa basi */
  gud: Record<string, number>; tas: Record<string, number>; lots: Record<string, { q: number; b: number }[]>;
  wear: Record<Part, number>; reviews: Review[]; stars: number[]; mem: Record<string, Memo[]>; cater: null | Cater; wx: Weather[]; wxn: Weather[];
  st: { cust: number; profit: number; km: number; cater: number; serv: number }; ach: Record<string, number>; tut: Record<string, number>; staffLog: StaffDay[];
}
export type Weather = SaveData['weather']; export type Part = 'ban' | 'rem' | 'rantai' | 'badan';
export interface Review { n: string; id?: string; s: number; t: T3; d: number; drink: string; } export interface Memo { k: string; d: number; v?: string; told?: boolean; }
export interface Cater { npc: string; drink: string; n: number; by: number; pay: number; ready: boolean; } export interface StaffDay { d: number; st: 'hadir' | 'telat' | 'libur' | 'kosong'; from: number; to: number; n: number; omzet: number; good: number; wage: number; }
export const newSave = (): SaveData => ({
  v: 1, name: 'Egi Yofasadila', day: 1, min: 4 * 60 + 40, weather: 'cerah', pos: [-11.2, .16, -5.4, 0], playSec: 0, savedAt: 0, money: 500000, saving: 0, loan: null, rentDue: 8, late: 0, tx: [],
  inv: {}, needs: { energi: 92, lapar: 62, bersih: 48, sehat: 96, mood: 72 }, wudhu: false, prayed: [], prayTotal: 0,
  vehicle: 0, vpos: [18.6, 14.0, Math.PI], cartClean: 60, up: {}, outfit: 'kasual', outfits: ['kasual', 'muslim'], prices: Object.fromEntries(DRINKS.map(d => [d.id, d.base])), rep: 0, xp: 0, level: 1,
  sold: 0, omzet: 0, today: { sold: 0, omzet: 0, cost: 0, served: 0, happy: 0 }, hist: [], rel: {}, regular: {}, chats: {}, unread: {}, pend: {}, talked: {}, ch: 1, flags: {}, missions: [], side: {}, carrying: null, notes: '', packages: [], news: [], ended: false,
  gud: { sabun: 4, odol: 6, bahan: 2 }, tas: { roti: 1 }, lots: {}, wear: { ban: 100, rem: 100, rantai: 100, badan: 100 }, reviews: [], stars: [0, 0, 0, 0, 0], mem: {}, cater: null, wx: ['cerah', 'cerah', 'cerah'], wxn: ['cerah', 'cerah', 'cerah'],
  st: { cust: 0, profit: 0, km: 0, cater: 0, serv: 0 }, ach: {}, tut: {}, staffLog: [],
});
export interface Settings { lang: Lang; gfx: 'low' | 'medium' | 'high' | 'ultra'; res: number; shadow: 0 | 1 | 2; music: number; sfx: number; amb: number; azan: number; cam: number; ctl: number; }
const SK = 'kks_settings'; const mobile = typeof matchMedia !== 'undefined' && matchMedia('(pointer:coarse)').matches;
const presets = { low: { res: .7, shadow: 0 }, medium: { res: 1, shadow: 1 }, high: { res: 1.25, shadow: 2 }, ultra: { res: 1.5, shadow: 2 } } as const;
export const presetFor = (g: Settings['gfx']) => presets[g];
const defS: Settings = { lang: 'id', gfx: mobile ? 'low' : 'high', ...(mobile ? { res: .85, shadow: 1 as const } : presets.high), music: .5, sfx: .8, amb: .7, azan: .7, cam: 1, ctl: 1 };
const loadS = (): Settings => { try { return { ...defS, ...JSON.parse(localStorage.getItem(SK) || '{}') }; } catch { return defS; } };
export interface DialogUI { who: string; name: string; role?: string; text: string; opts?: string[]; color?: string; }
export interface Order { id: number; npc: string; name: string; drink: string; patience: number; max: number; money: number; note?: string; }
export interface Marker { id: string; x: number; y: number; icon: string; label: string; active: boolean; }
export interface UIState {
  screen: 'load' | 'intro' | 'menu' | 'game'; progress: number; d: SaveData; slot: number; set: Settings; touch: boolean; playing: boolean;
  panel: null | 'pause' | 'shop' | 'wardrobe' | 'stall' | 'storage' | 'house' | 'end'; shop: 'grosir' | 'pribadi'; store: 'home' | 'cart'; phone: boolean; app: string | null; dialog: DialogUI | null; prompt: { label: string; icon: string } | null; toasts: { id: number; t: string; k: string }[];
  intro: { n: number; logo: boolean };
  busy: string | null; busySkip: boolean; fade: number; title: { a: string; b: string } | null; stall: { open: boolean; orders: Order[]; cur: number | null; steps: string[]; fill: number; hold: string | null; msg: string } | null; riding: boolean; camMode: boolean; hud: number; inside: string | null; marks: Marker[]; bars: boolean; coach: null | { g: string; i: number; n: number; title: string; text: string; low: boolean };
}
export const useStore = create<UIState>(() => ({ screen: 'load', progress: 0, d: newSave(), slot: 0, set: loadS(), touch: mobile, playing: false, panel: null, shop: 'grosir', store: 'home', phone: false, app: null, dialog: null, prompt: null, toasts: [], busy: null, busySkip: false, fade: 1, title: null, intro: { n: 0, logo: false }, stall: null, riding: false, camMode: false, hud: 0, inside: null, marks: [], bars: false, coach: null }));
export const S = () => useStore.getState(); export const D = () => useStore.getState().d; export const put = (p: Partial<UIState>) => useStore.setState(p);
/** Ubah data simpanan lalu beri tahu UI. */
/** simpanan yang selalu terkini: mut() mengganti objeknya, jadi fungsi panjang yang memancing kejadian lain memakai ini */
export const live = new Proxy({} as SaveData, { get: (_, k) => (D() as any)[k], set: (_, k, v) => { (D() as any)[k] = v; return true; } });
export const mut = (f: (d: SaveData) => void) => { const d = D(); f(d); useStore.setState({ d: { ...d } }); };
setLangIndex(S().set.lang);
export function setSetting(p: Partial<Settings>) { const s = { ...S().set, ...p }; if (p.gfx) Object.assign(s, presets[p.gfx], p); if (p.lang) setLangIndex(p.lang); try { localStorage.setItem(SK, JSON.stringify(s)); } catch { /* penyimpanan penuh */ } put({ set: s }); settingListeners.forEach(f => f(s)); }
export const settingListeners = new Set<(s: Settings) => void>();
let tid = 0; export function toast(t: string, k = 'info') { const id = ++tid; put({ toasts: [...S().toasts.slice(-3), { id, t, k }] }); setTimeout(() => put({ toasts: S().toasts.filter(x => x.id !== id) }), 3800); }
/* ---- simpanan ---- */
/** Simpanan lama: satu inventori dipecah, statistik diperkirakan dari catatan yang ada, tutorial dianggap selesai. */
const PERSONAL = new Set(ITEMS.filter(i => i.cat === 'pribadi').map(i => i.id));
function migrate(j: any): SaveData {
  const d: SaveData = { ...newSave(), ...j }; if (j.gud) return d;
  d.gud = {}; d.tas = {}; d.inv = {}; for (const k in j.inv ?? {}) (PERSONAL.has(k) ? d.gud : d.inv)[k] = j.inv[k];
  d.st = { cust: j.sold ?? 0, profit: (j.hist ?? []).reduce((a: number, h: any) => a + h.profit, 0) + (j.today?.omzet ?? 0) - (j.today?.cost ?? 0), km: 0, cater: 0, serv: 0 }; d.tut = { off: 1 }; d.wx = [d.weather, d.weather, d.weather]; return d;
}
const key = (i: number) => `kks_save_${i}`;
export function readSlot(i: number): SaveData | null { try { const r = localStorage.getItem(key(i)); if (!r) return null; const j = JSON.parse(r); return j.v === 1 ? migrate(j) : null; } catch { return null; } }
export function writeSlot(i = S().slot) { try { const d = D(); d.savedAt = Date.now(); localStorage.setItem(key(i), JSON.stringify(d)); localStorage.setItem('kks_last', String(i)); return true; } catch { return false; } }
export const deleteSlot = (i: number) => localStorage.removeItem(key(i)); export const lastSlot = () => { const r = localStorage.getItem('kks_last'); return r != null && readSlot(+r) ? +r : null; };
export const readPhotos = (): string[] => { try { return JSON.parse(localStorage.getItem('kks_photos_' + S().slot) || '[]'); } catch { return []; } };
export const writePhotos = (p: string[]) => { try { localStorage.setItem('kks_photos_' + S().slot, JSON.stringify(p)); return true; } catch { return false; } };
