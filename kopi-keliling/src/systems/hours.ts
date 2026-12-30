import { D } from '../state/store'; import { clock, tr, type T3 } from '../data/i18n';
/** Jam buka toko, warung, kios, dan bengkel. */
export const HOURS = { toko: [360, 1230], bengkel: [390, 1050], erna: [330, 1260], adie: [420, 1080], bibit: [480, 1020], pengepul: [540, 990], pasar: [300, 840], kolam: [390, 1080] } as Record<string, [number, number]>;
export const PLACEN: Record<string, T3> = { toko: ['Toko', 'Toko', 'The shop'], bengkel: ['Bengkel', 'Béngkél', 'The workshop'], erna: ['Warung Bu Erna', 'Warung Bu Erna', 'Bu Erna’s stall'], adie: ['Grosir Mas Adie', 'Grosir Mas Adie', 'Mas Adie’s wholesale'], bibit: ['Toko Bibit', 'Toko Binih', 'The seedling shop'], pengepul: ['Pengepul', 'Pangumpul', 'The fruit buyer'], pasar: ['Kios pasar', 'Kios pasar', 'The market stall'], kolam: ['Kolam pancing', 'Balong', 'The fishing pond'] };
export const isOpen = (k: string, m = D().min) => m >= HOURS[k][0] && m < HOURS[k][1];
export const hoursText = (k: string) => `${clock(HOURS[k][0])}–${clock(HOURS[k][1])}`;
export const closedMsg = (k: string): string => tr(['{n} tutup. Buka pukul {h}', '{n} tutup. Muka jam {h}', '{n} is closed. Open {h}'], { n: tr(PLACEN[k]), h: hoursText(k) });
