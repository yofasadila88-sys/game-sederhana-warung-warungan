import { own } from './home';
import { dana, live, D, S, mut, toast } from '../state/store'; import { tr, rp, type T3 } from '../data/i18n'; import { G, on, emit, pick } from './ctx'; import { PRAYERS } from './prayer'; import { expireDay } from './stock'; import type { Weather } from '../state/store'; import { creditLoan, money, needs, haveAll, lv, RENT, rel } from './economy'; import { azan, sfx } from '../engine/audio';
/** Waktu permainan: 1 menit gim = 1,5 detik nyata. Berhenti saat dialog, HP, atau jeda. */
export const RATE = 1 / 1.5; let awake = 0;
export function news(t: T3) { mut(d => { d.news.unshift({ t, d: d.day }); d.news.length = Math.min(d.news.length, 30); }); }
/** majukan waktu (menit); memicu pergantian hari dan azan */
export function advance(m: number, o: { sleep?: boolean; quiet?: boolean } = {}) {
  const d = live, a = d.min; let b = a + m; const cross = (x: number) => (a < x && b >= x) || (b >= 1440 && b - 1440 >= x);
  for (const p of PRAYERS) if (p.wajib && cross(p.from) && !o.quiet) { emit('azan', p); }
  const k = m / 60, sl = !!o.sleep; const bored = lv('perabot') ? .8 : 1.3; d.needs.energi = Math.max(0, Math.min(100, d.needs.energi + (sl ? [9.5, 12, 15][lv('kasur')] * k : -3.2 * k))); d.needs.lapar = Math.max(0, d.needs.lapar - (sl ? 2.2 : 4.6) * k); d.needs.bersih = Math.max(0, d.needs.bersih - (sl ? 1.4 : 3) * k); d.needs.mood = Math.max(0, Math.min(100, d.needs.mood + (sl ? 1.6 : -bored) * k)); d.needs.sehat = Math.max(0, Math.min(100, d.needs.sehat + (d.needs.lapar < 12 ? -5 : d.needs.bersih < 12 ? -2 : d.needs.energi < 8 ? -3 : .7) * k)); if (d.wudhu && sl) d.wudhu = false;
  while (b >= 1440) { b -= 1440; d.min = 0; newDay(); } d.min = b; weatherNow(); awake = sl ? 0 : awake + m;
}
function newDay() {
  const d = live; d.hist.push({ d: d.day, omzet: d.today.omzet, profit: d.today.omzet - d.today.cost, sold: d.today.sold }); if (d.hist.length > 30) d.hist.shift(); emit('dayEnd', d.today); d.day++; d.today = { sold: 0, omzet: 0, cost: 0, served: 0, happy: 0 }; d.prayed = []; d.talked = {}; d.wx = d.day < 3 ? rollDay(1) : d.wxn; d.wxn = rollDay(d.day + 1);
  expireDay(news); if (haveAll('es') > 0 && !lv('kulkas')) { delete d.inv.es; delete d.gud.es; delete d.tas.es; news(['Es batu kemarin mencair karena belum ada kulkas.', 'És batu kamari leeh sabab can aya kulkas.', 'Yesterday’s ice melted because there is no fridge.']); }
  if (d.saving > 0) d.saving = Math.round(d.saving * 1.002);
  if (!own()) { if (d.day === d.rentDue - 1) { news(['Besok jatuh tempo kontrakan ' + rp(RENT) + '.', 'Isukan waktuna mayar kontrakan ' + rp(RENT) + '.', 'Rent of ' + rp(RENT) + ' is due tomorrow.']); emit('rentSoon'); } else if (d.day > d.rentDue && (d.day - d.rentDue) % 7 === 1) { d.late = Math.min(3, d.late + (d.day - d.rentDue > 7 ? 1 : 0)); rel('bukos', -8); emit('rentLate'); } }
  const L = d.loan; if (L && d.day > L.due) { if (dana(d) >= L.inst) { const a = Math.min(L.inst, L.left); money(-a, ['Cicilan otomatis koperasi', 'Cicilan otomatis koperasi', 'Automatic loan installment'], true); creditLoan(a, true); } else { L.left = Math.round(L.left * 1.03); L.late = (L.late ?? 0) + 1; needs({ mood: -6 }); news(['Cicilan koperasi terlambat, denda 3%.', 'Cicilan koperasi telat, denda 3%.', 'Loan installment late, 3% penalty.']); emit('loanLate'); } }
  mut(() => { }); emit('day', d.day);
}
/** cuaca berganti tiga kali sehari: pagi, siang, sore–malam; besok sudah bisa diramal */
export const SEG = [0, 660, 960]; const roll = (): Weather => pick<Weather>(['cerah', 'cerah', 'cerah', 'berawan', 'berawan', 'hujan']);
const rollDay = (day: number): Weather[] => { if (day < 3) return ['cerah', 'cerah', 'cerah']; const a = roll(), b = Math.random() < .45 ? a : roll(), c = Math.random() < .45 ? b : roll(); return [a, b, c]; };
function weatherNow() { const d = D(), w = d.wx[d.min < SEG[1] ? 0 : d.min < SEG[2] ? 1 : 2] ?? 'cerah'; if (w === d.weather) return; const old = d.weather; d.weather = w; if (S().playing) toast(tr(w === 'hujan' ? ['Mulai turun hujan', 'Mimiti turun hujan', 'It starts to rain'] : w === 'berawan' ? ['Langit mendung', 'Langit reueuk', 'It turns cloudy'] : old === 'hujan' ? ['Hujan reda, langit cerah', 'Hujan raat, langit caang', 'The rain stops, clear skies'] : ['Langit kembali cerah', 'Langit caang deui', 'Clear skies again']), 'info'); emit('weather', w); }
let slow = 0;
export function tickTime(dt: number) {
  const s = S(); if (!s.playing || s.phone || s.dialog || s.panel || s.busy) return; advance(dt * RATE); if ((slow += dt) > .5) { slow = 0; mut(() => { }); const d = D(); if (d.needs.energi <= 0) emit('faint'); else if (d.needs.energi < 12 && Math.random() < .01) toast(tr(['Egi sangat lelah. Istirahatlah.', 'Egi cape pisan. Istirahat heula.', 'Egi is exhausted. Get some rest.']), 'bad'); else if (d.needs.lapar < 12 && Math.random() < .01) toast(tr(['Egi lapar. Makanlah sesuatu.', 'Egi lapar. Tuang heula.', 'Egi is hungry. Eat something.']), 'bad'); }
}
on('azan', p => { toast(tr(['Waktu {n} telah tiba', 'Waktos {n} parantos dugi', 'It is time for {n}'], { n: tr(p.name) }), 'pray'); if (S().playing) { azan(true, .8); sfx('notif'); } });
export const partOfDay = (m: number) => m < 240 ? 'night' : m < 360 ? 'dawn' : m < 660 ? 'morning' : m < 900 ? 'noon' : m < 1080 ? 'afternoon' : 'night';
export const awakeMin = () => awake; export { G };
