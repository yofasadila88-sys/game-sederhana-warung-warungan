import { D, mut, toast, type Review } from '../state/store'; import { tr, type T3 } from '../data/i18n'; import { NPCS } from '../data/npcs'; import { on, emit, clamp, pick } from './ctx'; import { sfx } from '../engine/audio'; import { news } from './time';
/** Reputasi usaha (0–100), ulasan bintang dari pelanggan, dan kesempatan yang terbuka karenanya. */
export interface Tier { at: number; name: T3; open: T3; }
export const TIERS: Tier[] = [
  { at: 0, name: ['Pendatang Baru', 'Nu Anyar', 'Newcomer'], open: ['Berjualan di Halaman Kampung', 'Jualan di Buruan Kampung', 'Sell at the Village Yard'] },
  { at: 8, name: ['Mulai Dikenal', 'Mimiti Kawanoh', 'Getting Known'], open: ['Boleh berjualan di depan masjid', 'Meunang jualan hareupeun masigit', 'Sell in front of the mosque'] },
  { at: 18, name: ['Dipercaya Warga', 'Dipercaya Warga', 'Trusted'], open: ['Boleh berjualan di gapura timur dan barat', 'Meunang jualan di gapura wétan jeung kulon', 'Sell at the east and west gates'] },
  { at: 30, name: ['Langganan Kampung', 'Langganan Kampung', 'Village Favorite'], open: ['Pesanan kopi untuk acara warga', 'Pesenan kopi keur acara warga', 'Coffee orders for village events'] },
  { at: 50, name: ['Mitra Grosir', 'Mitra Grosir', 'Wholesale Partner'], open: ['Harga mitra 8% lebih murah di toko', 'Harga mitra 8% leuwih murah di toko', '8% partner discount at the shop'] },
  { at: 75, name: ['Kebanggaan Kampung', 'Kareueus Kampung', 'Pride of the Village'], open: ['Pesanan acara besar, bayaran lebih tinggi', 'Pesenan acara gedé, bayaran leuwih luhur', 'Big event orders with better pay'] },
];
/** tingkat tertinggi yang pernah dicapai: izin yang sudah didapat tidak dicabut lagi */
export const tierNo = () => { const d = D(); let n = d.flags.tier ?? 0; TIERS.forEach((t, i) => { if (d.rep >= t.at) n = Math.max(n, i); }); return n; };
export const zoneNeed = (id: string) => id === 'masjid' ? 1 : id === 'gapura' || id === 'barat' ? 2 : 0; export const zoneOpen = (id: string) => tierNo() >= zoneNeed(id) || (D().flags['z_' + id] ?? 0) > 0;
export const zoneLock = (id: string): string => tr(['Belum dapat izin berjualan di sini. Reputasi {n} dulu.', 'Can meunang izin jualan di dieu. Réputasi {n} heula.', 'No permit to sell here yet. Reach reputation {n}.'], { n: TIERS[zoneNeed(id)].at });
export const reviewCount = () => D().stars.reduce((a, b) => a + b, 0); export const avgStars = () => { const s = D().stars, n = reviewCount(); return n ? s.reduce((a, x, i) => a + x * (i + 1), 0) / n : 0; };
/** ulasan bagus mendatangkan lebih banyak pembeli, ulasan buruk sebaliknya */
export const starFactor = () => reviewCount() < 5 ? 1 : 1 + (avgStars() - 3.6) * .09;
export const isRegular = (id: string) => (D().regular[id] ?? 0) > 1;
const GUEST = ['Pak Dedi', 'Bu Rina', 'Asep', 'Neng Sari', 'Pak Tono', 'Bu Lilis', 'Fajar', 'Wulan', 'Pak Yayat', 'Bu Entin', 'Rizky', 'Ayu', 'Kang Dadang', 'Teh Nia', 'Pak Bambang'];
const R: Record<string, T3[]> = {
  5: [['Kopinya pas, orangnya ramah. Pasti balik lagi.', 'Kopina pas, jalmana soméah. Pasti balik deui.', 'Perfect coffee, friendly seller. Coming back.'], ['Rasanya konsisten, harum sekali.', 'Rasana angger, seungit pisan.', 'Consistent taste, wonderful aroma.'], ['Terbaik di kampung ini!', 'Panghadéna di kampung ieu!', 'The best in the village!']],
  4: [['Enak dan cepat. Recommended.', 'Ngeunah jeung gancang.', 'Tasty and quick.'], ['Racikannya mantap, sedikit lagi sempurna.', 'Racikanana mantap, saeutik deui sampurna.', 'Great brew, almost perfect.']],
  3: [['Lumayan, cukup untuk menemani siang.', 'Lumayan, cukup keur maturan beurang.', 'Decent, fine for an afternoon.'], ['Biasa saja, tapi tempatnya nyaman.', 'Biasa waé, tapi tempatna genah.', 'Average, but a nice spot.']],
  lama: [['Nunggunya lama sekali.', 'Ngantosanana lila pisan.', 'Waited far too long.'], ['Saya pergi sebelum dilayani.', 'Abdi mios saméméh diladénan.', 'I left before being served.']], kotor: [['Gerobaknya kurang bersih.', 'Gerobakna kurang beresih.', 'The cart was not clean.']], rasa: [['Takarannya kurang pas.', 'Takeranana kurang pas.', 'The mix was off.'], ['Rasanya hambar hari ini.', 'Rasana hambar poé ieu.', 'Tasted bland today.']], mahal: [['Rasanya oke, tapi harganya kemahalan.', 'Rasana oké, tapi hargana mahal teuing.', 'Fine taste, but overpriced.']],
};
export const starOf = (sat: number) => sat > 84 ? 5 : sat > 70 ? 4 : sat > 54 ? 3 : sat > 36 ? 2 : 1;
export function addReview(o: { id?: string | null; s: number; drink: string; why?: string }) { const r: Review = { n: o.id ? NPCS[o.id].name : pick(GUEST), id: o.id ?? undefined, s: o.s, t: pick(R[o.s >= 3 ? o.s : o.why ?? 'rasa']), d: D().day, drink: o.drink }; mut(d => { d.reviews = [r, ...d.reviews].slice(0, 40); d.stars = d.stars.map((x, i) => i === o.s - 1 ? x + 1 : x); }); emit('review', r); if (o.s === 5 || o.s < 3) toast(`${'★'.repeat(o.s)}${'☆'.repeat(5 - o.s)} ${r.n}: ${tr(r.t)}`, o.s === 5 ? 'star' : 'bad'); return r; }
/** pelanggan yang puas dua kali menjadi pelanggan tetap; yang kecewa bisa berhenti berlangganan */
export function satisfied(id: string, sat: number) { const a = D().regular[id] ?? 0, b = Math.max(0, a + (sat > 55 ? 1 : sat < 40 ? -1 : 0)); if (a === b) return; mut(d => { d.regular = { ...d.regular, [id]: b }; }); if (a < 2 && b === 2) { toast(tr(['{n} kini pelanggan tetap!', '{n} ayeuna langganan!', '{n} is now a regular!'], { n: NPCS[id].name }), 'star'); sfx('sukses'); emit('regular', id); } else if (a === 2 && b < 2) toast(tr(['{n} tidak lagi berlangganan', '{n} geus teu langganan deui', '{n} is no longer a regular'], { n: NPCS[id].name }), 'bad'); }
export function checkTier() { const d = D(), a = d.flags.tier ?? 0, n = tierNo(); if (n <= a) return; mut(x => { x.flags.tier = n; }); const t = TIERS[n]; toast(tr(['Reputasi naik: {n}. Terbuka: {o}', 'Réputasi naék: {n}. Kabuka: {o}', 'Reputation up: {n}. Unlocked: {o}'], { n: tr(t.name), o: tr(t.open).toLowerCase() }), 'star'); sfx('sukses'); news([`Reputasi ${t.name[0]}. ${t.open[0]}.`, `Réputasi ${t.name[1]}. ${t.open[1]}.`, `Reputation ${t.name[2]}. ${t.open[2]}.`]); emit('tier', n); }
on('served', x => { mut(d => { d.st.cust++; }); if (x.id) satisfied(x.id, x.sat); const s = starOf(x.sat); if (x.first || Math.random() < (s < 3 ? .8 : s === 5 ? .6 : .5)) setTimeout(() => addReview({ id: x.id, s, drink: x.drink, why: x.why }), 2600); checkTier(); });
on('left', x => { if (x?.id) satisfied(x.id, 20); if (Math.random() < .5) addReview({ id: x?.id, s: Math.random() < .5 ? 1 : 2, drink: x?.drink ?? 'hitam', why: 'lama' }); });
on('staffSold', x => { mut(d => { d.st.cust++; }); if (x.id) satisfied(x.id, x.good ? 75 : 50); if (Math.random() < .3) addReview({ id: x.id, s: x.good ? (Math.random() < .5 ? 5 : 4) : 3, drink: x.drink }); checkTier(); });
on('sideDone', checkTier); on('loaded', () => { const d = D(); d.flags.tier = tierNo(); }); export { clamp };
