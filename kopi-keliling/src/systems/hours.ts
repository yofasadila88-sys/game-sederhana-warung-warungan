import { D } from '../state/store'; import { clock, tr, type T3 } from '../data/i18n';
/** Jam buka toko dan bengkel. */
export const HOURS: Record<'toko' | 'bengkel', [number, number]> = { toko: [360, 1230], bengkel: [390, 1050] };
export const isOpen = (k: keyof typeof HOURS, m = D().min) => m >= HOURS[k][0] && m < HOURS[k][1];
export const hoursText = (k: keyof typeof HOURS) => `${clock(HOURS[k][0])}–${clock(HOURS[k][1])}`;
export const closedMsg = (k: keyof typeof HOURS): string => tr((k === 'toko' ? ['Toko tutup. Buka pukul {h}', 'Toko tutup. Muka jam {h}', 'The shop is closed. Open {h}'] : ['Bengkel tutup. Buka pukul {h}', 'Béngkél tutup. Muka jam {h}', 'The workshop is closed. Open {h}']) as T3, { h: hoursText(k) });
