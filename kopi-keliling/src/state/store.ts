import { CLN } from '../data/bisnis';
import { create } from 'zustand';
import { setLangIndex, type Lang, type T3 } from '../data/i18n'; import { PRODUCTS, ITEMS } from '../data/items';
export interface Tx { d: number; m: number; label: T3; amt: number; }
export interface ChatMsg { me?: boolean; t: T3; d: number; m: number; }
export interface Mission { id: string; goal: number; cur: number; done: boolean; reward: number; }
export type Mode = 'cerita' | 'bebas';
export interface SaveData {
  v: 1; /** cerita = delapan bab; bebas = tanpa cerita, semua fitur terbuka */ mode: Mode; name: string; day: number; min: number; weather: 'cerah' | 'berawan' | 'hujan'; pos: [number, number, number, number]; playSec: number; savedAt: number;
  money: number; saving: number; loan: null | Loan; rentDue: number; late: number; tx: Tx[]; inv: Record<string, number>;
  needs: { energi: number; lapar: number; bersih: number; sehat: number; mood: number }; wudhu: boolean; prayed: string[]; prayTotal: number;
  vehicle: number; vpos: [number, number, number]; /** letak motor pribadi */ mpos: [number, number, number]; /** bensin CRF dalam liter */ bbm: number; /** kendaraan pribadi; id 0 = CRF. mpos dan bbm selalu milik kendaraan yang sedang dipakai */ gar: Own[]; aktif: number; /** teman yang sedang ikut jalan */ ikut: string[]; /** keluarga yang minta dijemput */ jemput: string[]; antar: null | { id: string; x: number; z: number; n: T3 }; trans: Trans; wis: Wis; cartClean: number; up: Record<string, number>; outfit: string; outfits: string[]; prices: Record<string, number>; rep: number; xp: number; level: number;
  sold: number; omzet: number; today: { sold: number; omzet: number; cost: number; served: number; happy: number }; hist: { d: number; omzet: number; profit: number; sold: number }[];
  rel: Record<string, number>; regular: Record<string, number>; chats: Record<string, ChatMsg[]>; unread: Record<string, number>; pend: Record<string, string>; talked: Record<string, number>;
  ch: number; flags: Record<string, any>; missions: Mission[]; side: Record<string, number>; carrying: string | null; notes: string; packages: Pkg[]; news: { t: T3; d: number }[]; ended: boolean;
  /** inv = gerobak, gud = gudang rumah, tas = dibawa Egi; lots = tanggal beli barang yang bisa basi */
  gud: Record<string, number>; tas: Record<string, number>; lots: Record<string, { q: number; b: number }[]>;
  wear: Record<Part, number>; reviews: Review[]; stars: number[]; mem: Record<string, Memo[]>; cater: null | Cater; wx: Weather[]; wxn: Weather[];
  st: { cust: number; profit: number; km: number; cater: number; serv: number }; ach: Record<string, number>; tut: Record<string, number>; staffLog: StaffDay[];
  /** penjualan per produk: total dan hari ini */ prod: Record<string, Prod>; prodHari: Record<string, Prod>;
  /** stok, harga, dan nilai tiap toko; eco = keadaan harga umum */ toko: Record<string, TokoState>; eco: number;
  loanLog: { a: number; n: number; total: number; d: number; end: number; late: number }[]; loanPay: { d: number; a: number; auto?: boolean }[]; kirim: { to: string; a: number; d: number; m: number }[];
  crew: Record<string, CrewState>; farm: Farm; reqs: Req[];
  /** empat petak sawah, catatan mancing, kavling, dan rumah yang ditinggali (0 = kontrakan/rumah Pak Haji) */ sawah: Paddy[]; panen: { gabah: number; sold: number }; pancing: { n: number; w: Record<string, [number, number]>; best: Record<string, number>; tiket: number; sold: number }; kav: Kav[]; jajan: Record<string, number>; biz: Biz; tinggal: number; bank: Bank; pasar: Pasar; lap: Lap[];
}
/** s: 0 kosong, 1 siap tanam, 2 ditanami; w = sisa hari air menggenang */ export interface Paddy { own: boolean; /** hari bayar sewa berikutnya bila petaknya disewa */ sw?: number; s: 0 | 1 | 2; g: number; w: number; f: number; r: number; ripe: number; crop: number; n: number; }
/** b = tahap yang sudah jadi (0–4), sisa = hari pengerjaan tahap berikutnya, sewa = hari sewa berikutnya */ export interface Kav { own: boolean; b: number; sisa: number; sewa: number; }
export const paddy0 = (): Paddy => ({ own: false, s: 0, g: 0, w: 0, f: 0, r: 0, ripe: 0, crop: 0, n: 0 });
export interface Prod { n: number; omzet: number; cost: number; } export interface TokoState { s: Record<string, number>; p: Record<string, number>; r: number; n: number; }
export interface Loan { left: number; inst: number; due: number; n: number; a?: number; total?: number; tenor?: number; bunga?: number; start?: number; late?: number; }
/** pesanan antar: proses → jalan → antar (kurir menunggu) → selesai, atau teras bila tidak ada yang menerima */
export interface Pkg { id: number; items: Record<string, number>; shop: string; kur: string; fee: number; total: number; at: number; st: 'proses' | 'jalan' | 'antar' | 'teras' | 'selesai'; /** rumah, lapak, atau c:<karyawan> */ lok: string; d: number; }
export interface CrewDay { d: number; st: 'hadir' | 'libur' | 'kosong'; n: number; omzet: number; wage: number; }
export interface CrewState { since: number; cart: boolean; zone: string; shift: 'pagi' | 'penuh' | 'sore'; off: number; on: boolean; cups: number; stok: Record<string, number>; kas: number; n: number; omzet: number; cost: number; good: number; day: number; log: CrewDay[]; debt: number; }
export interface Plot { s: 0 | 1 | 2; k: string; g: number; w: number; f: number; r: number; h: number; ripe: number; crop: number; n: number; } export interface Farm { /** hari bayar sewa berikutnya untuk lahan terakhir */ sw?: number; land: number; plots: Plot[]; can: number; sold: number; got: Record<string, number>; mk: number; }
export interface Req { id: number; k: 'belanja' | 'antar' | 'kopi' | 'kirim' | 'bantu'; from: string; to: string; item: string; n: number; cash: number; by: number; st: 'tawar' | 'jalan' | 'bawa' | 'lapor' | 'selesai' | 'lewat'; d: number; }
export interface UnitBiz { own: 'sewa' | 'milik'; due: number; k: string | null; nama: string; warna: string; alat: string[]; /** modal rata-rata per satuan termasuk ongkos kirim */ mod?: Record<string, number>; stok: Record<string, number>; harga: Record<string, number>; buka: boolean; jam: [number, number]; rep: number; h: { n: number; omzet: number; modal: number; gagal: number; laku: Record<string, number> }; log: { d: number; n: number; omzet: number; modal: number; gaji: number; bersih: number; gagal: number }[]; kas: number; promo: number; f: number; nunggak: number; }
export interface StafBiz { u: string; gaji: number; sejak: number; shift: 'pagi' | 'sore' | 'penuh'; off: number; mood: number; n: number; utang: number; }
export interface KirimBiz { id: number; u: string; items: Record<string, number>; kur: string; total: number; at: number; st: 'proses' | 'jalan' | 'selesai'; /** modal per satuan termasuk ongkir */ m?: Record<string, number>; d: number; }
export interface Biz { bab: number; job: { d: number; n: number; k: string; i: number; bawa: boolean; w: Record<string, number> }; pt: { nama: string; d: number } | null; manajer: boolean; u: Record<string, UnitBiz>; staf: Record<string, StafBiz>; kirim: KirimBiz[]; kardus: Record<string, number> | null; saing: number; saingD: number; tot: { n: number; omzet: number; bersih: number; kunj: Record<string, number>; lagu: number; nilai: number }; resv: { r: number; d: number; jam: number; lagu: number; lc: boolean } | null; }
/** rekening, kartu, kredit, dan catatan bank */
export interface Rek { no: string; s: number; d: number; } export interface MutBank { b: string; d: number; m: number; l: T3; a: number; }
/** j: kta, agunan, atau pembelian; p = sisa pokok, a = pokok awal, k = cicilan ke-, n = tenor bulan, due = hari jatuh tempo berikutnya */
export interface Kredit { id: number; b: string; j: 'kta' | 'agunan' | 'rumah' | 'properti' | 'kendaraan'; nm: T3; a: number; p: number; n: number; k: number; c: number; r: number; t: 'anuitas' | 'flat'; due: number; d0: number; telat: number; denda: number; nTelat: number; ag: string[]; macet?: boolean; bayar: { d: number; a: number; auto?: boolean }[]; }
export interface Ajuan { id: number; b: string; j: 'kta' | 'agunan'; a: number; n: number; ag: string[]; at: number; d: number; st: 'proses' | 'cair' | 'tolak'; why?: T3; }
export interface Bank { rek: Record<string, Rek>; utama: string; kr: Kredit[]; lunas: { b: string; nm: T3; a: number; d: number; end: number; nTelat: number }[]; log: MutBank[]; aju: Ajuan[]; skor: number; debet: boolean; setor: boolean; sita: number; }
export const bank0 = (): Bank => ({ rek: {}, utama: '', kr: [], lunas: [], log: [], aju: [], skor: 60, debet: true, setor: false, sita: 0 });
/** indeks harga per golongan, riwayatnya, kabar pasar, dan harga pesaing tiap usaha */
export interface Pasar { i: Record<string, number>; h: Record<string, number[]>; ev: { k: string; f: number; end: number; t: T3 } | null; s: Record<string, { n: string; f: number; q: number }[]>; }
export const pasar0 = (): Pasar => ({ i: {}, h: {}, ev: null, s: {} });
/** laporan keuangan per bulan gim (28 hari) menurut pos */ export interface Lap { m: number; i: Record<string, number>; o: Record<string, number>; }
export const biz0 = (): Biz => ({ bab: 1, job: { d: 0, n: 0, k: '', i: 0, bawa: false, w: {} }, pt: null, manajer: false, u: {}, staf: {}, kirim: [], kardus: null, saing: 0, saingD: 0, tot: { n: 0, omzet: 0, bersih: 0, kunj: {}, lagu: 0, nilai: 0 }, resv: null });
export type Weather = SaveData['weather']; export type Part = 'ban' | 'rem' | 'rantai' | 'badan';
export interface Review { n: string; id?: string; s: number; t: T3; d: number; drink: string; } export interface Memo { k: string; d: number; v?: string; told?: boolean; }
export interface Cater { npc: string; drink: string; n: number; by: number; pay: number; ready: boolean; } export interface StaffDay { d: number; st: 'hadir' | 'telat' | 'libur' | 'kosong'; from: number; to: number; n: number; omzet: number; good: number; wage: number; }
export interface Own { id: number; m: string; c: string; mod: Record<string, string>; at: [number, number, number]; bbm: number; km: number; beli: number; nama?: string; /** km saat servis terakhir */ sv?: number; /** unit pinjaman test drive */ uji?: boolean; /** dipakai usaha transportasi */ kerja?: string; }
/** satu kendaraan yang dipakai usaha transportasi */ export interface Arm { g: number; jasa: string; rute: string; sopir: string | null; kon: string | null; tarif: number; jam: [number, number]; on: boolean; /** sisa menit perjalanan yang sedang jalan */ sisa: number; /** pesanan khusus yang sedang dikerjakan */ ps?: { n: T3; rp: number; sisa: number; km: number } | null; hari: { masuk: number; keluar: number; trip: number; pax: number }; tot: { masuk: number; keluar: number; pax: number } }
export interface Pesan { id: number; n: T3; dari: string; jasa: string; rp: number; menit: number; km: number; batas: number }
export interface Trans { izin: boolean; arm: Arm[]; kru: string[]; rep: number; pes: Pesan[]; log: { d: number; masuk: number; keluar: number; gaji: number; pax: number }[]; narik: { trip: number; pax: number; rp: number }; nid: number }
/** usaha wisata: 0 belum, 1 disewa, 2 milik sendiri */
export interface Usw { st: 0 | 1 | 2; tiket: number; parkir: number; bangun: string[]; staf: Record<string, number>; rep: number; bersih: number; buka: boolean; sampai: number; hari: { masuk: number; keluar: number; tamu: number }; log: { d: number; masuk: number; keluar: number; tamu: number }[]; ulas: [number, T3][]; }
/** tiket masuk hari ini, kamar sewaan, dan usaha wisata */
export interface Wis { tiket: Record<string, number>; inap: { u: string; d: number } | null; naik: Record<string, number>; basah: boolean; ziarah: number; us: Record<string, Usw>; }
export const usw0 = (t: number, p: number): Usw => ({ st: 0, tiket: t, parkir: p, bangun: [], staf: {}, rep: 55, bersih: 85, buka: true, sampai: 0, hari: { masuk: 0, keluar: 0, tamu: 0 }, log: [], ulas: [] });
export const wis0 = (): Wis => ({ tiket: {}, inap: null, naik: {}, basah: false, ziarah: -9, us: { linggar: usw0(20000, 5000), pantai: usw0(10000, 5000) } });
export const trans0 = (): Trans => ({ izin: false, arm: [], kru: [], rep: 20, pes: [], log: [], narik: { trip: 0, pax: 0, rp: 0 }, nid: 1 });
export const gar0 = (): Own[] => [{ id: 0, m: 'crf', c: '', mod: {}, at: [-14.8, 1.5, Math.PI / 2], bbm: 5, km: 0, beli: 0 }];
export const newSave = (): SaveData => ({
  v: 1, mode: 'cerita', name: 'Egi Yofasadila', day: 1, min: 4 * 60 + 40, weather: 'cerah', pos: [-11.2, .16, -5.4, 0], playSec: 0, savedAt: 0, money: 2100000, saving: 0, loan: null, rentDue: 8, late: 0, tx: [],
  inv: {}, needs: { energi: 92, lapar: 62, bersih: 48, sehat: 96, mood: 72 }, wudhu: false, prayed: [], prayTotal: 0,
  vehicle: 0, vpos: [18.6, 14.0, Math.PI], mpos: [-14.8, 1.5, Math.PI / 2], bbm: 5, gar: gar0(), aktif: 0, ikut: [], jemput: [], antar: null, trans: trans0(), wis: wis0(), cartClean: 60, up: {}, outfit: 'kasual', outfits: ['kasual', 'muslim'], prices: Object.fromEntries(PRODUCTS.map(d => [d.id, d.base])), rep: 0, xp: 0, level: 1,
  sold: 0, omzet: 0, today: { sold: 0, omzet: 0, cost: 0, served: 0, happy: 0 }, hist: [], rel: {}, regular: {}, chats: {}, unread: {}, pend: {}, talked: {}, ch: 1, flags: { eko: 2, upah: 1, nyata: 1 }, missions: [], side: {}, carrying: null, notes: '', packages: [], news: [], ended: false,
  gud: { sabun: 4, odol: 6, bahan: 2 }, tas: { roti: 1 }, lots: {}, wear: { ban: 100, rem: 100, rantai: 100, badan: 100 }, reviews: [], stars: [0, 0, 0, 0, 0], mem: {}, cater: null, wx: ['cerah', 'cerah', 'cerah'], wxn: ['cerah', 'cerah', 'cerah'],
  st: { cust: 0, profit: 0, km: 0, cater: 0, serv: 0 }, ach: {}, tut: {}, staffLog: [], prod: {}, prodHari: {}, toko: {}, eco: 1, loanLog: [], loanPay: [], kirim: [], crew: {}, farm: { land: 0, plots: [], can: 0, sold: 0, got: {}, mk: 1 }, reqs: [],
  sawah: [0, 1, 2, 3].map(paddy0), panen: { gabah: 0, sold: 0 }, pancing: { n: 0, w: {}, best: {}, tiket: 0, sold: 0 }, kav: [0, 1, 2, 3].map(() => ({ own: false, b: 0, sisa: 0, sewa: 0 })), tinggal: 0, jajan: {}, biz: biz0(), bank: bank0(), pasar: pasar0(), lap: [],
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
export interface PancingUI { st: 'lempar' | 'tunggu' | 'gigit' | 'tarik' | 'dapat' | 'lepas'; ten: number; prog: number; msg: string; ikan?: string; kg?: number; umpan: number; }
export interface UIState {
  screen: 'load' | 'intro' | 'menu' | 'game'; progress: number; d: SaveData; slot: number; set: Settings; touch: boolean; playing: boolean;
  panel: null | 'pause' | 'shop' | 'wardrobe' | 'stall' | 'storage' | 'house' | 'end' | 'rak' | 'kasirb' | 'sajian' | 'ruang' | 'lagu' | 'sewa' | 'grosirb' | 'usaha' | 'pergi' | 'unit' | 'katalog' | 'servis' | 'modif' | 'trans' | 'atm' | 'bank' | 'kredit'; /** konteks panel kawasan: toko, kategori, atau unit */ kw: { n: string; k?: string }; keranjang: { shop: string; items: Record<string, number> } | null; jaga: { u: string; antre: string | null; nama: string; sibuk: boolean } | null; nyanyi: import('../systems/karaoke').NyanyiUI | null; shop: string; store: 'home' | 'cart'; phone: boolean; app: string | null; dialog: DialogUI | null; prompt: { label: string; icon: string } | null; toasts: { id: number; t: string; k: string }[];
  intro: { n: number; logo: boolean };
  busy: string | null; busySkip: boolean; fade: number; title: { a: string; b: string } | null; /** tempat pilihan di peta */ pin: { x: number; z: number; n: T3 } | null; tuju: string | null; /** Egi sedang menjadi sopir */ narik: { j: 'umum' | 'taksi'; pax: number; kap: number; rp: number; ke: T3 | null } | null; pancing: PancingUI | null; stall: { open: boolean; orders: Order[]; cur: number | null; steps: string[]; fill: number; hold: string | null; msg: string } | null; riding: boolean; camMode: boolean; hud: number; inside: string | null; marks: Marker[]; bars: boolean; coach: null | { g: string; i: number; n: number; title: string; text: string; low: boolean };
}
export const useStore = create<UIState>(() => ({ screen: 'load', progress: 0, d: newSave(), slot: 0, set: loadS(), touch: mobile, playing: false, panel: null, narik: null, kw: { n: '' }, keranjang: null, jaga: null, nyanyi: null, shop: 'koh', store: 'home', phone: false, app: null, dialog: null, prompt: null, toasts: [], busy: null, busySkip: false, fade: 1, title: null, pin: null, tuju: null, intro: { n: 0, logo: false }, stall: null, pancing: null, riding: false, camMode: false, hud: 0, inside: null, marks: [], bars: false, coach: null }));
export const S = () => useStore.getState(); export const D = () => useStore.getState().d; export const put = (p: Partial<UIState>) => useStore.setState(p);
/** Mode Bebas: syarat level, bab, dan reputasi tidak berlaku. */
export const bebas = () => D().mode === 'bebas'; export const lvOk = (n = 0) => bebas() || D().level >= n; export const repOk = (n = 0) => bebas() || D().rep >= n;
/** simpanan awal Mode Bebas: sepeda dan bahan sudah siap, modal lebih besar, cerita tidak dijalankan */
export const newBebas = (): SaveData => ({ ...newSave(), mode: 'bebas', ch: 9, money: 5000000, vehicle: 1, vpos: [2.5, 11.2, Math.PI / 2], cartClean: 100, inv: { kompor: 1, gas: 8, biji: 8, gula: 8, air: 8, gelas: 10 }, flags: { first: 1, eko: 2, upah: 1, nyata: 1 } });
/** uang yang bisa dibelanjakan: tunai ditambah semua rekening */ export const danaBank = (d = D()) => Object.values(d.bank.rek).reduce((a, r) => a + r.s, 0); export const dana = (d = D()) => d.money + danaBank(d);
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
/** Harga panen versi lama dihitung per lima buah; sekarang per kg atau per buah menurut harga pasar. */
function eko(d: SaveData) {
  if (d.flags?.eko >= 2) return; const F = ['jambu', 'rambutan', 'durian'], n0 = newSave().prices; for (const k of F) { d.prices[k] = n0[k]; if (k === 'durian') continue; const c = (b?: Record<string, number>) => { if (b?.[k]) b[k] = Math.max(1, Math.round(b[k] / 5)); }; for (const b of [d.inv, d.gud, d.tas, d.farm.got, ...Object.values(d.crew ?? {}).map(x => x.stok)]) c(b); if (d.lots?.[k]) d.lots[k] = d.lots[k].map(l => ({ ...l, q: l.q / 5 })); } d.flags = { ...d.flags, eko: 2 };
}
/** Upah disesuaikan dengan upah nyata: gaji pegawai lama dinaikkan sekali ke permintaan yang baru supaya mereka tidak langsung kecewa. */
function upahNyata(d: SaveData) {
  if (d.flags.upah) return; d.flags.upah = 1; const st = d.biz?.staf ?? {}; if (Object.keys(st).length) d.biz = { ...d.biz, staf: Object.fromEntries(Object.entries(st).map(([k, x]) => [k, { ...x, gaji: Math.max(x.gaji, CLN[k]?.gaji ?? 0) }])) };
  const t: T3 = ['Harga barang, sewa, dan upah di kampung menyesuaikan harga pasar. Gaji pegawai Anda ikut disesuaikan.', 'Harga barang, séwa, jeung buruhan di lembur nyaluyukeun harga pasar. Gajih pagawé ogé dirobah.', 'Prices, rents and wages now follow the real market. Your staff wages were adjusted.']; d.news = [{ t, d: d.day }, ...d.news].slice(0, 30);
}
/** Harga aset kini mengikuti pasar nyata. Pemain lama yang belum punya sepeda diberi selisihnya supaya ceritanya tetap bisa jalan. */
function nyata(d: SaveData, j: any) {
  d.bank = { ...bank0(), ...(j.bank ?? {}) }; d.pasar = { ...pasar0(), ...(j.pasar ?? {}) }; d.lap ??= []; if (d.flags.nyata) return; d.flags.nyata = 1; if (!d.vehicle) d.money += 1450000;
  const t: T3 = ['Harga tanah, rumah, kendaraan, dan peralatan kini mengikuti harga pasar. Yang sudah kamu miliki tetap milikmu. Bank dan ATM juga sudah buka.', 'Harga tanah, imah, kandaraan, jeung parabot ayeuna nuturkeun harga pasar. Nu geus kaboga tetep boga anjeun. Bank jeung ATM ogé geus muka.', 'Land, house, vehicle and equipment prices now follow the real market. What you own stays yours. Banks and ATMs are open too.']; d.news = [{ t, d: d.day }, ...d.news].slice(0, 30);
}
function migrate(j: any): SaveData {
  const d: SaveData = { ...newSave(), ...j }; d.prices = { ...newSave().prices, ...d.prices }; d.flags = { ...(j.flags ?? {}) }; eko(d); upahNyata(d); nyata(d, j); /* simpanan lama hanya punya CRF */ if (!j.gar?.length) { d.gar = gar0(); d.gar[0].at = [d.mpos[0], d.mpos[1], d.mpos[2]]; d.gar[0].bbm = d.bbm; d.aktif = 0; } d.trans = { ...trans0(), ...(j.trans ?? {}) }; { const a = wis0(), b = j.wis ?? {}; d.wis = { ...a, ...b, us: { linggar: { ...a.us.linggar, ...(b.us?.linggar ?? {}) }, pantai: { ...a.us.pantai, ...(b.us?.pantai ?? {}) } } }; } d.gar = d.gar.filter(g => !g.uji); if (!d.gar.some(g => g.id === d.aktif)) d.aktif = d.gar[0].id; /* dua kavling baru di kota dan desa */ while (d.kav.length < 4) d.kav = [...d.kav, { own: false, b: 0, sisa: 0, sewa: 0 }];
  /* pesanan versi lama belum mengenal toko dan kurir */ d.packages = (d.packages as any[]).map((p, i) => p.st ? p : { id: 900 + i, items: p.items, shop: 'koh', kur: 'reguler', fee: 3000, total: 0, at: p.at, st: p.ready ? 'teras' : 'proses', lok: 'rumah', d: d.day }); if (j.gud) return d;
  d.gud = {}; d.tas = {}; d.inv = {}; for (const k in j.inv ?? {}) (PERSONAL.has(k) ? d.gud : d.inv)[k] = j.inv[k];
  d.st = { cust: j.sold ?? 0, profit: (j.hist ?? []).reduce((a: number, h: any) => a + h.profit, 0) + (j.today?.omzet ?? 0) - (j.today?.cost ?? 0), km: 0, cater: 0, serv: 0 }; d.tut = { off: 1 }; d.wx = [d.weather, d.weather, d.weather]; return d;
}
const key = (i: number) => `kks_save_${i}`;
export function readSlot(i: number): SaveData | null { try { const r = localStorage.getItem(key(i)); if (!r) return null; const j = JSON.parse(r); return j.v === 1 ? migrate(j) : null; } catch { return null; } }
export function writeSlot(i = S().slot) { try { const d = D(); d.savedAt = Date.now(); localStorage.setItem(key(i), JSON.stringify(d)); localStorage.setItem('kks_last', String(i)); return true; } catch { return false; } }
export const deleteSlot = (i: number) => localStorage.removeItem(key(i)); export const lastSlot = () => { const r = localStorage.getItem('kks_last'); return r != null && readSlot(+r) ? +r : null; };
export const readPhotos = (): string[] => { try { return JSON.parse(localStorage.getItem('kks_photos_' + S().slot) || '[]'); } catch { return []; } };
export const writePhotos = (p: string[]) => { try { localStorage.setItem('kks_photos_' + S().slot, JSON.stringify(p)); return true; } catch { return false; } };
