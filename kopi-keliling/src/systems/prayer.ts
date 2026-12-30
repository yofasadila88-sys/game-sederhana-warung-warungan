import type { T3 } from '../data/i18n'; import { D } from '../state/store';
/** Jadwal ibadah mengikuti waktu simulasi. */
export interface Prayer { id: string; name: T3; from: number; to: number; wajib: boolean; rakaat: number; }
const h = (a: number, b = 0) => a * 60 + b;
export const PRAYERS: Prayer[] = [
  { id: 'tahajud', name: ['Tahajud', 'Tahajud', 'Tahajjud'], from: h(2), to: h(4, 20), wajib: false, rakaat: 2 }, { id: 'subuh', name: ['Subuh', 'Subuh', 'Fajr'], from: h(4, 35), to: h(5, 55), wajib: true, rakaat: 2 }, { id: 'duha', name: ['Duha', 'Duha', 'Duha'], from: h(7), to: h(11), wajib: false, rakaat: 2 },
  { id: 'zuhur', name: ['Zuhur', 'Lohor', 'Dhuhr'], from: h(11, 55), to: h(15), wajib: true, rakaat: 4 }, { id: 'ashar', name: ['Ashar', 'Asar', 'Asr'], from: h(15, 10), to: h(17, 40), wajib: true, rakaat: 4 }, { id: 'magrib', name: ['Magrib', 'Magrib', 'Maghrib'], from: h(17, 55), to: h(18, 50), wajib: true, rakaat: 3 }, { id: 'isya', name: ['Isya', 'Isa', 'Isha'], from: h(19, 5), to: h(23, 59), wajib: true, rakaat: 4 }];
export const PR = Object.fromEntries(PRAYERS.map(p => [p.id, p])) as Record<string, Prayer>;
export const currentPrayer = (m = D().min) => PRAYERS.find(p => m >= p.from && m <= p.to) ?? null;
export const nextPrayer = (m = D().min) => { const q = PRAYERS.filter(p => p.wajib); return q.find(p => p.from > m) ?? q[0]; };
export const prayedToday = (id: string) => D().prayed.includes(id);
/** jemaah di masjid: mulai 9 menit setelah azan, selama ±47 menit */
export const jamaah = (m = D().min) => PRAYERS.find(p => p.wajib && m >= p.from + 9 && m <= p.from + 56) ?? null;
export const callTime = (m = D().min) => PRAYERS.find(p => p.wajib && m >= p.from && m <= p.from + 58) ?? null;
