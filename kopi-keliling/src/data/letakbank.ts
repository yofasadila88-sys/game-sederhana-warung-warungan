import type { AtmDef, Bid } from './bank'; import type { T3 } from './i18n'; import type { Taruh, Wid } from './wilayah';
/** Letak cabang bank dan mesin ATM. Cabang utama ada di Pusat Kota; cabang pembantu di kawasan perdagangan, industri, dan desa. */
export const TARUH_BANK: Record<Wid | 'kampung', Taruh[]> = {
  kampung: [['kcp_bri', 'kcp_bri', -139.5, -13.7, 0], ['kcp_bca', 'kcp_bca', -151, -13.7, 0], ['atm_kampung', 'atm_bri', 9.2, 11.2, 2], ['atm_timur', 'atm_bni', 41, .1, 0], ['atm_super', 'atm_bca', -83.5, -8.7, 0], ['atm_kb1', 'atm_mandiri', -137.2, 20.2, 2], ['atm_kb2', 'atm_bni', -140, 20.2, 2], ['atm_kb3', 'atm_bsi', -142.8, 20.2, 2]],
  kota: [['bank', 'bank_bri', -21, -14.7, 0], ['bank_mandiri', 'bank_mandiri', 98.6, -14.7, 0], ['bank_bca', 'bank_bca', 113.6, -14.7, 0], ['bank_bni', 'bank_bni', 128.6, -14.7, 0], ['bank_bsi', 'bank_bsi', 143.6, -14.7, 0], ['atm_alun', 'atm_bni', 7, 11, 0], ['atm_superk', 'atm_mandiri', 36.95, -9.8, 0], ['atm_spbuk', 'atm_bca', -47.6, 36.4, 0], ['atm_pasark', 'atm_bri', 54.05, 35.4, 0], ['atm_stasiun', 'atm_bsi', 12.6, 57, 2]],
  industri: [['kcp_mandiri', 'kcp_mandiri', -5.2, 14.9, 2], ['atm_sembako', 'atm_bri', -52.6, 12.4, 2], ['atm_spbui', 'atm_bni', -32.45, 12.2, 2]],
  desa: [['kcp_brid', 'kcp_bri', -48.4, 33.7, 0], ['atm_kec', 'atm_bri', -81.6, -11.4, 0], ['atm_pasard', 'atm_mandiri', 70.8, -9.6, 0], ['atm_indod', 'atm_bsi', -30.2, -10, 0]],
};
const N = (a: string, b: string, c: string): T3 => [a, b, c];
/** cabang: awalan titik, bank, wilayah, nama */
export interface Cabang { id: string; b: Bid; w?: Wid; utama: boolean; n: T3; }
const NB: Record<Bid, string> = { bri: 'BRI', mandiri: 'Mandiri', bca: 'BCA', bni: 'BNI', bsi: 'BSI' };
export const CABANG: Cabang[] = [...(['bri', 'mandiri', 'bca', 'bni', 'bsi'] as Bid[]).map((b): Cabang => ({ id: b === 'bri' ? 'bank' : 'bank_' + b, b, w: 'kota', utama: true, n: N(`Bank ${NB[b]} Pusat Kota`, `Bank ${NB[b]} Puseur Kota`, `Bank ${NB[b]} City Branch`) })),
  { id: 'kcp_bri', b: 'bri', utama: false, n: N('BRI Kawasan Bisnis', 'BRI Kawasan Bisnis', 'BRI Business District') }, { id: 'kcp_bca', b: 'bca', utama: false, n: N('BCA Kawasan Bisnis', 'BCA Kawasan Bisnis', 'BCA Business District') }, { id: 'kcp_mandiri', b: 'mandiri', w: 'industri', utama: false, n: N('Mandiri Kawasan Industri', 'Mandiri Kawasan Industri', 'Mandiri Industrial Estate') }, { id: 'kcp_brid', b: 'bri', w: 'desa', utama: false, n: N('BRI Unit Dayeuhluhur', 'BRI Unit Dayeuhluhur', 'BRI Dayeuhluhur Unit') }];
const A = (id: string, b: Bid, w: Wid | undefined, n: T3): AtmDef => ({ id, b, w, n });
export const ATM: AtmDef[] = [
  A('atm_kampung', 'bri', undefined, N('Halaman kampung', 'Buruan kampung', 'Village yard')), A('atm_timur', 'bni', undefined, N('Pasar kampung', 'Pasar kampung', 'Village market')), A('atm_super', 'bca', undefined, N('Supermarket Kawasan Bisnis', 'Supermarkét Kawasan Bisnis', 'Business District supermarket')), A('atm_kb1', 'mandiri', undefined, N('Kawasan Bisnis', 'Kawasan Bisnis', 'Business District')), A('atm_kb2', 'bni', undefined, N('Kawasan Bisnis', 'Kawasan Bisnis', 'Business District')), A('atm_kb3', 'bsi', undefined, N('Kawasan Bisnis', 'Kawasan Bisnis', 'Business District')),
  A('atm_alun', 'bni', 'kota', N('Alun-alun kota', 'Alun-alun kota', 'City plaza')), A('atm_superk', 'mandiri', 'kota', N('Supermarket kota', 'Supermarkét kota', 'City supermarket')), A('atm_spbuk', 'bca', 'kota', N('SPBU kota', 'Pom béngsin kota', 'City gas station')), A('atm_pasark', 'bri', 'kota', N('Pasar kota', 'Pasar kota', 'City market')), A('atm_stasiun', 'bsi', 'kota', N('Stasiun', 'Stasion', 'Train station')),
  A('atm_sembako', 'bri', 'industri', N('Grosir sembako', 'Grosir sembako', 'Staples wholesale')), A('atm_spbui', 'bni', 'industri', N('SPBU industri', 'Pom béngsin industri', 'Industrial gas station')),
  A('atm_kec', 'bri', 'desa', N('Kantor Kecamatan Dayeuhluhur', 'Kantor Kacamatan Dayeuhluhur', 'Dayeuhluhur District Office')), A('atm_pasard', 'mandiri', 'desa', N('Pasar Dayeuhluhur', 'Pasar Dayeuhluhur', 'Village market')), A('atm_indod', 'bsi', 'desa', N('Indomaret Dayeuhluhur', 'Indomaret Dayeuhluhur', 'Dayeuhluhur Indomaret')),
];
