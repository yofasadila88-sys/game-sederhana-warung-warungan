import { bebas, D, S, mut, toast } from '../state/store'; import { tr, type T3 } from '../data/i18n'; import { on, emit } from './ctx'; import { UPGRADES } from '../data/items'; import { money, xp } from './economy'; import { sfx } from '../engine/audio'; import { avgStars, reviewCount } from './reputation'; import { SIDES, sd } from './side'; import { hired } from './staff';
/** Statistik permainan dan pencapaian. */
export const regulars = () => Object.values(D().regular).filter(n => n > 1).length; export const upgrades = () => UPGRADES.reduce((a, u) => a + (u.id === 'kendaraan' ? Math.max(0, D().vehicle - 1) : D().up[u.id] ?? 0), 0);
export interface Ach { id: string; icon: string; t: T3; d: T3; v: () => number; g: number; cash: number; }
const A = (id: string, icon: string, g: number, cash: number, v: () => number, t: T3, d: T3): Ach => ({ id, icon, g, cash, v, t, d });
export const ACH: Ach[] = [
  A('gelas1', '☕', 1, 5000, () => D().sold, ['Gelas Pertama', 'Gelas Kahiji', 'First Cup'], ['Jual gelas pertama', 'Jual gelas kahiji', 'Sell your first cup']),
  A('gelas50', '🫖', 50, 15000, () => D().sold, ['Tangan Terampil', 'Leungeun Parigel', 'Skilled Hands'], ['Jual 50 gelas', 'Jual 50 gelas', 'Sell 50 cups']),
  A('gelas250', '🏆', 250, 60000, () => D().sold, ['Barista Kampung', 'Barista Kampung', 'Village Barista'], ['Jual 250 gelas', 'Jual 250 gelas', 'Sell 250 cups']),
  A('untung', '💰', 1000000, 50000, () => D().st.profit, ['Juta Pertama', 'Juta Kahiji', 'First Million'], ['Kumpulkan untung Rp1.000.000', 'Kumpulkeun bati Rp1.000.000', 'Earn Rp1,000,000 in profit']),
  A('langgan5', '🤝', 5, 20000, regulars, ['Punya Langganan', 'Boga Langganan', 'Regulars'], ['5 pelanggan tetap', '5 langganan', '5 regular customers']),
  A('langgan10', '💞', 10, 50000, regulars, ['Satu Kampung', 'Sakampung', 'Whole Village'], ['10 pelanggan tetap', '10 langganan', '10 regular customers']),
  A('bintang', '⭐', 1, 30000, () => +(reviewCount() >= 15 && avgStars() >= 4.2), ['Bintang Lima', 'Béntang Lima', 'Five Stars'], ['Rata-rata 4,2 dari 15 ulasan', 'Rata-rata 4,2 tina 15 ulasan', '4.2 average over 15 reviews']),
  A('rep50', '📣', 50, 25000, () => Math.floor(D().rep), ['Buah Bibir', 'Jadi Omongan', 'Talk of the Town'], ['Reputasi 50', 'Réputasi 50', 'Reputation 50']),
  A('acara', '🎉', 3, 40000, () => D().st.cater, ['Langganan Acara', 'Langganan Acara', 'Event Supplier'], ['Antar 3 pesanan acara', 'Anteur 3 pesenan acara', 'Deliver 3 event orders']),
  A('upgrade5', '🔧', 5, 20000, upgrades, ['Terus Berkembang', 'Terus Maju', 'Growing'], ['5 upgrade', '5 upgrade', '5 upgrades']),
  A('motor', '🛵', 3, 30000, () => D().vehicle, ['Naik Kelas', 'Naék Kelas', 'Moving Up'], ['Punya Motor Kopi', 'Boga Motor Kopi', 'Own the Coffee Motorbike']),
  A('truk', '🚚', 5, 100000, () => D().vehicle, ['Juragan Keliling', 'Juragan Kuriling', 'Rolling Boss'], ['Punya Coffee Truck', 'Boga Coffee Truck', 'Own the Coffee Truck']),
  A('rumah', '🏡', 1, 50000, () => (D().up.rumah || D().tinggal) ? 1 : 0, ['Atap Sendiri', 'Hateup Sorangan', 'A Roof of My Own'], ['Punya rumah sendiri', 'Boga imah sorangan', 'Own a house']),
  A('karyawan', '👥', 1, 15000, () => +hired(), ['Buka Lapangan Kerja', 'Muka Pagawéan', 'Job Creator'], ['Rekrut Anto', 'Rékrut Anto', 'Hire Anto']),
  A('sahabat', '🫂', 3, 25000, () => Object.values(D().rel).filter(r => r >= 75).length, ['Banyak Sahabat', 'Loba Sobat', 'Many Friends'], ['Bersahabat dengan 3 warga', 'Nyobat jeung 3 warga', 'Best friends with 3 villagers']),
  A('shalat', '🕌', 50, 20000, () => D().prayTotal, ['Istiqamah', 'Istiqomah', 'Steadfast'], ['Shalat 50 kali', 'Solat 50 kali', 'Pray 50 times']),
  A('servis', '🛞', 3, 15000, () => D().st.serv, ['Rajin Merawat', 'Getol Ngarawat', 'Well Maintained'], ['Servis kendaraan 3 kali', 'Sérvis tutumpakan 3 kali', 'Service your vehicle 3 times']),
  A('warga', '🌻', 7, 40000, () => SIDES.filter(s => sd(s.id) >= 3).length, ['Tetangga Teladan', 'Tatangga Teladan', 'Model Neighbor'], ['Selesaikan 7 misi sampingan', 'Réngsékeun 7 misi samping', 'Finish 7 side missions']),
  A('hari30', '📅', 30, 30000, () => D().day, ['Sebulan di Melati', 'Sabulan di Melati', 'A Month in Melati'], ['Bermain sampai hari ke-30', 'Maén nepi ka poé ka-30', 'Reach day 30']),
  A('petani', '🌾', 100, 40000, () => D().panen.gabah, ['Juragan Sawah', 'Juragan Sawah', 'Rice Farmer'], ['Panen 100 kg gabah', 'Panén 100 kg gabah', 'Harvest 100 kg of paddy']),
  A('pancing', '🎣', 20, 25000, () => D().pancing.n, ['Pemancing Sabar', 'Tukang Nguseup Sabar', 'Patient Angler'], ['Tangkap 20 ikan', 'Beunangkeun 20 lauk', 'Catch 20 fish']),
  A('bangun', '🏗️', 1, 75000, () => D().kav.filter(k => k.b >= 4).length, ['Bangun dari Nol', 'Ngawangun ti Nol', 'Built from Scratch'], ['Selesaikan rumah di kavling', 'Réngsékeun imah di kavling', 'Finish a house on your land']),
  A('kerja', '🧹', 3, 20000, () => D().biz.job.n, ['Tidak Pilih Kerja', 'Teu Milih Gawé', 'Any Honest Work'], ['Selesaikan 3 kerja paruh waktu', 'Réngsékeun 3 gawé paruh waktu', 'Finish 3 part-time shifts']),
  A('nyanyi', '🎤', 90, 25000, () => D().biz.tot.nilai, ['Suara Emas', 'Sora Emas', 'Golden Voice'], ['Nilai karaoke 90', 'Peunteun karaoké 90', 'Score 90 at karaoke']),
  A('cabang3', '🏬', 3, 75000, () => Object.values(D().biz.u).filter(u => u.k).length, ['Buka Cabang', 'Muka Cabang', 'Branching Out'], ['Punya 3 usaha di kawasan', 'Boga 3 usaha di kawasan', 'Own 3 district businesses']),
  A('bos', '🏢', 1, 100000, () => +!!D().biz.pt, ['Pak Bos', 'Pa Bos', 'The Boss'], ['Dirikan perusahaan', 'Adegkeun pausahaan', 'Found a company']),
  A('tamat', '👑', 9, 100000, () => bebas() ? 0 : D().ch, ['Juragan Kopi', 'Juragan Kopi', 'Coffee Boss'], ['Tamatkan cerita utama', 'Tamatkeun carita utama', 'Finish the main story']),
];
export function tickAch() { const s = S(); if (!s.playing || s.busy || s.dialog) return; const a = ACH.find(x => !D().ach[x.id] && x.v() >= x.g); if (!a) return; mut(d => { d.ach = { ...d.ach, [a.id]: d.day }; }); money(a.cash, [`Pencapaian: ${a.t[0]}`, `Prestasi: ${a.t[1]}`, `Achievement: ${a.t[2]}`], true); xp(15); toast(`${a.icon} ${tr(['Pencapaian', 'Prestasi', 'Achievement'])}: ${tr(a.t)}`, 'star'); sfx('sukses'); emit('ach', a.id); }
/* simpanan lama: yang sudah tercapai diberikan sekaligus dengan satu pemberitahuan */
on('loaded', () => { const l = ACH.filter(x => !D().ach[x.id] && x.v() >= x.g); if (!l.length) return; mut(d => { d.ach = { ...d.ach, ...Object.fromEntries(l.map(x => [x.id, d.day])) }; }); money(l.reduce((a, x) => a + x.cash, 0), ['Pencapaian', 'Prestasi', 'Achievements'], true); toast(tr(['{n} pencapaian terbuka. Lihat di aplikasi Prestasi', '{n} prestasi kabuka. Tingali di aplikasi Prestasi', '{n} achievements unlocked. See the Awards app'], { n: l.length }), 'star'); });
/* untung dicatat dari penjualan, bukan dari hadiah atau pinjaman */
on('served', x => mut(d => { d.st.profit += x.gain ?? 0; })); on('staffSold', x => mut(d => { d.st.profit += x.gain ?? 0; })); on('cater', c => mut(d => { d.st.profit += c.gain; }));
