import type { T3 } from './i18n';
/** Lima bank di dalam gim: warna, produk, bunga, dan cabangnya. Bunga mengacu pada kisaran nyata 2026; lihat README. */
export type Bid = 'bri' | 'mandiri' | 'bca' | 'bni' | 'bsi';
/** anuitas = cicilan tetap dengan bunga dari sisa pokok (r per tahun); flat = bunga dari pokok awal (r per tahun) */
export interface Bunga { t: 'anuitas' | 'flat'; r: number; n: T3; }
export interface BankDef { id: Bid; n: string; pt: string; w: string; w2: string; aks: string; ink: string; /** batas tanpa jaminan */ maks: number; kta: (a: number) => Bunga; tenor: number[]; agun: Bunga; admin: number; syariah?: boolean; kode: string; app: string; }
const F = (r: number, n: T3): Bunga => ({ t: 'flat', r, n }), A = (r: number, n: T3): Bunga => ({ t: 'anuitas', r, n });
export const BANKS: BankDef[] = [
  { id: 'bri', n: 'BRI', pt: 'Bank Rakyat Indonesia', w: '#00529c', w2: '#0a3d78', aks: '#f58220', ink: '#fff', maks: 200e6, kta: a => a <= 10e6 ? A(.03, ['KUR Super Mikro', 'KUR Super Mikro', 'Super Micro KUR']) : a <= 100e6 ? A(.06, ['KUR Mikro', 'KUR Mikro', 'Micro KUR']) : A(.12, ['Kupedes', 'Kupedes', 'Kupedes']), tenor: [12, 24, 36, 48], agun: A(.1, ['Kredit Usaha', 'Kridit Usaha', 'Business Credit']), admin: 12000, kode: '002', app: 'BRImo' },
  { id: 'mandiri', n: 'Mandiri', pt: 'Bank Mandiri', w: '#003a70', w2: '#0b2850', aks: '#ffb700', ink: '#fff', maks: 200e6, kta: () => F(.1188, ['Kredit Tanpa Agunan', 'Kridit Tanpa Agunan', 'Unsecured Loan']), tenor: [12, 24, 36, 60], agun: A(.095, ['Kredit Multiguna', 'Kridit Multiguna', 'Multipurpose Credit']), admin: 12500, kode: '008', app: 'Livin' },
  { id: 'bca', n: 'BCA', pt: 'Bank Central Asia', w: '#0060af', w2: '#0a4a86', aks: '#7ec3ee', ink: '#fff', maks: 100e6, kta: () => F(.12, ['Personal Loan', 'Personal Loan', 'Personal Loan']), tenor: [12, 24, 36], agun: A(.09, ['Kredit Refinancing', 'Kridit Refinancing', 'Refinancing Credit']), admin: 15000, kode: '014', app: 'BCA Mobile' },
  { id: 'bni', n: 'BNI', pt: 'Bank Negara Indonesia', w: '#006a75', w2: '#06505a', aks: '#f15a23', ink: '#fff', maks: 200e6, kta: () => F(.1068, ['Fleksi', 'Fleksi', 'Fleksi']), tenor: [12, 24, 36, 60], agun: A(.0975, ['Kredit Wirausaha', 'Kridit Wirausaha', 'Entrepreneur Credit']), admin: 11000, kode: '009', app: 'wondr' },
  { id: 'bsi', n: 'BSI', pt: 'Bank Syariah Indonesia', w: '#00a39d', w2: '#047a76', aks: '#f8ad3c', ink: '#fff', maks: 200e6, kta: () => F(.102, ['Pembiayaan Mitraguna', 'Pangbiayaan Mitraguna', 'Mitraguna Financing']), tenor: [12, 24, 36, 60], agun: A(.1, ['Pembiayaan Usaha', 'Pangbiayaan Usaha', 'Business Financing']), admin: 0, syariah: true, kode: '451', app: 'BYOND' },
];
export const BANK = Object.fromEntries(BANKS.map(b => [b.id, b])) as Record<Bid, BankDef>;
/** tanpa jaminan Rp1 juta–Rp200 juta; dengan jaminan Rp250 juta–Rp5 miliar */
export const NOM_KTA = [1, 2, 5, 10, 25, 50, 75, 100, 150, 200].map(x => x * 1e6), NOM_AGUN = [250, 500, 750, 1000, 1500, 2000, 3000, 5000].map(x => x * 1e6), TENOR_AGUN = [12, 36, 60, 120, 180];
/** kredit pembelian: uang muka, bunga, dan tenor */
export const BELI = {
  rumah: { dp: .01, b: A(.05, ['KPR Subsidi', 'KPR Subsidi', 'Subsidized Mortgage']), tenor: [120, 180, 240] },
  properti: { dp: .2, b: A(.09, ['KPR', 'KPR', 'Mortgage']), tenor: [60, 120, 180] },
  kendaraan: { dp: .2, b: F(.12, ['Kredit Kendaraan', 'Kridit Kandaraan', 'Vehicle Loan']), tenor: [12, 24, 36] },
} as const;
export type JenisBeli = keyof typeof BELI;
/** satu bulan gim sama dengan 28 hari */ export const BULAN = 28;
export const ANTAR = { tarik: 6500, transfer: 2500 };
/** cicilan per bulan */
export const cicilan = (a: number, n: number, b: Bunga) => { const r = b.r / 12; return Math.ceil((b.t === 'flat' ? a / n + a * r : a * r / (1 - (1 + r) ** -n)) / 100) * 100; };
/** tempat cabang dan mesin ATM: [titik, bank, nama tempat]; dipakai peta, panel ATM, dan aplikasi */
export interface AtmDef { id: string; b: Bid; w?: 'kota' | 'industri' | 'desa'; n: T3; }
export const jt = (n: number) => n >= 1e9 ? `Rp${(n / 1e9).toLocaleString('id-ID', { maximumFractionDigits: 2 })} M` : n >= 1e6 ? `Rp${(n / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 1 })} jt` : `Rp${n.toLocaleString('id-ID')}`;
