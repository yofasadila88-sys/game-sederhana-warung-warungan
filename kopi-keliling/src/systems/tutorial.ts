import { dana, bebas, D, S, mut, put } from '../state/store'; import { tr, type T3 } from '../data/i18n'; import { G, on } from './ctx'; import { sfx } from '../engine/audio'; import { inp } from '../engine/input'; import { haveAll } from './economy'; import { at } from './stock'; import { upgradeState } from './economy'; import { UPGRADES } from '../data/items'; import { inScene } from './script';
/** Panduan pemain baru: satu kartu kecil yang muncul sesuai keadaan, maju sendiri begitu langkahnya dikerjakan, dan selalu bisa dilewati. */
interface Step { t: T3; pc?: T3; ok: () => boolean; } interface Group { id: string; name: T3; when: () => boolean; steps: Step[]; }
let walked = 0, turned = 0, ran = 0, last = { x: 0, z: 0, yaw: 0 }, ev: Record<string, number> = {}; const f = (k: string) => +(D().flags[k] ?? 0), did = (k: string) => (ev[k] ?? 0) > 0; const st = () => S().stall;
for (const e of ['act', 'door', 'buy', 'stored', 'served', 'upgrade', 'price', 'talk', 'ride', 'park']) on(e, () => { ev[e] = (ev[e] ?? 0) + 1; });
export const GROUPS: Group[] = [
  { id: 'gerak', name: ['Gerakan', 'Gerakan', 'Movement'], when: () => true, steps: [
    { t: ['Geser joystick di kiri bawah untuk berjalan', 'Géser joystick di kénca handap pikeun leumpang', 'Drag the joystick at the bottom left to walk'], pc: ['Tekan W A S D untuk berjalan', 'Pencét W A S D pikeun leumpang', 'Press W A S D to walk'], ok: () => walked > 1.5 },
    { t: ['Geser layar untuk memutar kamera', 'Géser layar pikeun muterkeun kaméra', 'Drag the screen to turn the camera'], pc: ['Tahan dan geser mouse untuk memutar kamera', 'Tahan jeung géser mouse pikeun muterkeun kaméra', 'Hold and drag the mouse to turn the camera'], ok: () => turned > .5 },
    { t: ['Ketuk tombol lari di kanan, lalu berjalan', 'Toél tombol lumpat di katuhu, tuluy leumpang', 'Tap the run button on the right, then move'], pc: ['Tahan Shift sambil berjalan untuk lari', 'Tahan Shift bari leumpang pikeun lumpat', 'Hold Shift while walking to run'], ok: () => ran > 1.2 },
    { t: ['Dekati ikon benda, lalu ketuk tombol emas', 'Deukeutan ikon barang, tuluy toél tombol emas', 'Walk up to an object icon and tap the gold button'], pc: ['Dekati ikon benda, lalu tekan E', 'Deukeutan ikon barang, tuluy pencét E', 'Walk up to an object icon and press E'], ok: () => did('act') || did('door') || did('talk') || f('a_mandi') > 0 }] },
  { id: 'rumah', name: ['Aktivitas rumah', 'Kagiatan imah', 'Home activities'], when: () => D().ch === 1 || bebas(), steps: [
    { t: ['Mandi di kamar mandi supaya bersih', 'Mandi di jamban sangkan beresih', 'Shower in the bathroom to get clean'], ok: () => f('a_mandi') > 0 },
    { t: ['Wudhu di keran, lalu shalat di sajadah', 'Wudhu di keran, tuluy solat dina sajadah', 'Do wudhu at the tap, then pray on the mat'], ok: () => D().prayTotal > 0 || D().min > 420 },
    { t: ['Masak di kompor, lalu makan di meja', 'Masak dina kompor, tuluy dahar dina méja', 'Cook at the stove, then eat at the table'], ok: () => f('a_makan') > 0 },
    { t: ['Cincin di kiri atas menunjukkan kebutuhan Egi. Ketuk untuk melihat angkanya', 'Cingcin di kénca luhur nunjukkeun kabutuhan Egi. Toél pikeun ningali angkana', 'The rings at the top left show Egi’s needs. Tap to see numbers'], ok: () => shown > 7 }] },
  { id: 'hp', name: ['Smartphone', 'Smartphone', 'Smartphone'], when: () => f('t_bukos') > 0 || D().ch > 1 || D().unread.ibu > 0 && f('a_makan') > 0, steps: [
    { t: ['Ketuk tombol ungu di kanan bawah untuk membuka HP', 'Toél tombol wungu di katuhu handap pikeun muka HP', 'Tap the purple button at the bottom right to open the phone'], pc: ['Tekan P untuk membuka HP', 'Pencét P pikeun muka HP', 'Press P to open the phone'], ok: () => S().phone },
    { t: ['Buka aplikasi Chat dan balas pesannya', 'Buka aplikasi Chat jeung bales pesenna', 'Open Chat and reply to a message'], ok: () => S().app === 'chat' },
    { t: ['Buka Misi untuk melihat tujuan dan misi harian', 'Buka Misi pikeun ningali tujuan jeung misi poéan', 'Open Missions to see your goals and daily missions'], ok: () => S().app === 'misi' },
    { t: ['Tutup HP lewat garis di bawahnya', 'Tutup HP liwat garis di handapna', 'Close the phone with the bar at its bottom'], ok: () => !S().phone }] },
  { id: 'sepeda', name: ['Kendaraan & parkir', 'Tutumpakan & parkir', 'Vehicle & parking'], when: () => D().vehicle > 0, steps: [
    { t: ['Dekati sadel sepeda, lalu pilih Naik Kendaraan', 'Deukeutan sadel sapédah, tuluy pilih Tumpak', 'Walk to the saddle and choose Ride'], ok: () => G.veh.ridden || f('ride') > 0 },
    { t: ['Pelankan, lalu pilih Turun & Parkir di titik jualan', 'Launan, tuluy pilih Turun & Parkir di tempat jualan', 'Slow down, then choose Park at a selling spot'], ok: () => !S().riding && did('park') || f('parkir') > 0 }] },
  { id: 'belanja', name: ['Belanja', 'Balanja', 'Shopping'], when: () => D().ch >= 3 && f('t_koh') > 0, steps: [
    { t: ['Bicara dengan Koh Liem, pilih Belanja', 'Ngobrol jeung Koh Liem, pilih Balanja', 'Talk to Koh Liem and choose Buy goods'], ok: () => S().panel === 'shop' || !!D().flags.box || did('buy') },
    { t: ['Tekan + pada kompor, gas, biji kopi, gula, air, dan gelas, lalu bayar', 'Pencét + dina kompor, gas, siki kopi, gula, cai, jeung gelas, tuluy mayar', 'Press + on stove, gas, beans, sugar, water and cups, then pay'], ok: () => !!D().flags.box || did('buy') || haveAll('kompor') > 0 },
    { t: ['Bawa kardus ke gerobak, lalu pilih Taruh di Gerobak', 'Bawa kardus kana gerobak, tuluy pilih Teundeun dina Gerobak', 'Carry the box to the cart and choose Load the Cart'], ok: () => at('cart', 'gelas') > 0 },
    { t: ['Bahan jualan dipakai dari gerobak. Sisanya boleh disimpan di rak rumah', 'Bahan jualan dipaké tina gerobak. Sésana meunang disimpen dina rak imah', 'Selling uses the cart’s stock. Extras can go on the home rack'], ok: () => shown > 6 }] },
  { id: 'racik', name: ['Meracik kopi', 'Ngaracik kopi', 'Brewing'], when: () => !!st(), steps: [
    { t: ['Pesanan muncul di atas. Kesabaran pelanggan terlihat dari garis warnanya', 'Pesenan muncul di luhur. Kasabaran nu mésér katingali tina garis warnana', 'Orders appear at the top. The bar shows their patience'], ok: () => st()?.cur != null },
    { t: ['Ketuk bahan yang menyala, urut dari kiri ke kanan resep', 'Toél bahan nu hurung, runtuy tina resép', 'Tap the glowing ingredient, following the recipe'], ok: () => (st()?.steps.length ?? 0) > 0 },
    { t: ['Saat menuang: tahan tombol, lepas di garis hijau', 'Basa nuang: tahan tombol, leupaskeun di garis héjo', 'When pouring: hold, then release in the green zone'], ok: () => did('served') || ((st()?.steps.length ?? 0) > 2 && !st()?.hold) }] },
  { id: 'layani', name: ['Melayani pelanggan', 'Ngaladénan nu mésér', 'Serving'], when: () => !!st() && (D().tut.racik ?? 0) >= 99, steps: [
    { t: ['Tekan Sajikan. Makin cepat dan pas, makin puas dan bisa memberi tip', 'Pencét Sajikeun. Beuki gancang jeung pas, beuki sugema', 'Press Serve. Faster and better means happier customers and tips'], ok: () => did('served') },
    { t: ['Atur harga lewat tombol Harga. Terlalu mahal membuat pelanggan pergi', 'Atur harga liwat tombol Harga. Mahal teuing nu mésér indit', 'Set prices with the Price button. Too high and customers leave'], ok: () => did('price') || shown > 8 }] },
  { id: 'sawah', name: ['Sawah', 'Sawah', 'Rice field'], when: () => D().sawah.some(p => p.own) && !st(), steps: [
    { t: ['Dekati petak sawahmu, lalu pilih Bajak Sawah', 'Deukeutan kotak sawah, tuluy pilih Wuluku Sawah', 'Walk to your plot and choose Plow Field'], ok: () => D().sawah.some(p => p.s > 0) },
    { t: ['Alirkan air, lalu tanam benih padi dari Toko Bibit', 'Alirkeun cai, tuluy tandur binih paré ti Toko Binih', 'Let water in, then plant rice seed from the seedling shop'], ok: () => D().sawah.some(p => p.s === 2) },
    { t: ['Panen sekitar 8 hari. Gabahnya dijual ke Bu Cucu di pasar', 'Panén kira-kira 8 poé. Gabahna dijual ka Bu Cucu di pasar', 'Harvest in about 8 days. Sell the paddy to Bu Cucu at the market'], ok: () => shown > 10 }] },
  { id: 'kebun', name: ['Kebun buah', 'Kebon buah', 'Fruit farm'], when: () => D().farm.land > 0 && !st(), steps: [
    { t: ['Dekati petak bertanda patok, lalu pilih Olah Tanah', 'Deukeutan kotak nu aya patokna, tuluy pilih Olah Taneuh', 'Walk to a staked plot and choose Till Soil'], ok: () => D().farm.plots.some(p => p.s > 0) },
    { t: ['Beli bibit dan pupuk di Toko Bibit Mang Dadang, lalu tanam', 'Meuli binih jeung gemuk di Mang Dadang, tuluy pelak', 'Buy seedlings and manure from Mang Dadang, then plant'], ok: () => D().farm.plots.some(p => p.s === 2) },
    { t: ['Isi penyiram di gentong, lalu siram tiap hari kecuali saat hujan', 'Eusian panyébor di gentong, tuluy cébor unggal poé iwal hujan', 'Fill the can at the jar and water daily unless it rains'], ok: () => D().farm.plots.some(p => p.w > 0) },
    { t: ['Pantau pertumbuhan dan harga jual di aplikasi Lahan', 'Pantau tumuwuhna jeung harga jual di aplikasi Lahan', 'Track growth and prices in the Land app'], ok: () => S().app === 'kebun' || shown > 12 }] },
  { id: 'upgrade', name: ['Upgrade', 'Upgrade', 'Upgrades'], when: () => D().vehicle > 0 && D().ch >= 5 && !st() && UPGRADES.some(u => { const x = upgradeState(u.id); return u.group === 'usaha' && x.next && !x.miss.length && dana() >= x.next.price; }), steps: [
    { t: ['Uangmu cukup untuk upgrade. Buka HP, lalu aplikasi Upgrade', 'Duitna cukup keur upgrade. Buka HP, tuluy aplikasi Upgrade', 'You can afford an upgrade. Open the phone, then Upgrade'], ok: () => S().app === 'upgrade' },
    { t: ['Pilih satu upgrade. Syaratnya tertulis di tiap kartu', 'Pilih hiji upgrade. Saratna ditulis dina unggal kartu', 'Pick an upgrade. Requirements are on each card'], ok: () => did('upgrade') || !S().phone }] },
];
const off = () => !!D().tut.off; let cur = '', shown = 0, done = 0, t = 0;
export const tutLeft = () => off() ? 0 : GROUPS.filter(g => (D().tut[g.id] ?? 0) < 99).length;
const setStep = (id: string, n: number) => mut(d => { d.tut = { ...d.tut, [id]: n }; });
export function skipGroup() { const c = S().coach; if (!c) return; setStep(c.g, 99); put({ coach: null }); cur = ''; sfx('tutup'); }
export function skipAllTut() { mut(d => { d.tut = { ...d.tut, off: 1 }; }); put({ coach: null }); cur = ''; sfx('tutup'); }
/** mulai lagi dari awal: hitungan dihapus supaya setiap langkah benar-benar dikerjakan */
export function restartTut() { ev = {}; walked = turned = ran = 0; cur = ''; mut(d => { d.tut = {}; }); sfx('sukses'); }
on('loaded', () => { ev = {}; walked = turned = ran = 0; cur = ''; shown = 0; put({ coach: null }); last = { x: G.player.pos.x, z: G.player.pos.z, yaw: G.cam.yaw }; });
export function tickCoach(dt: number) {
  const s = S(); if (!s.playing || off()) { if (s.coach) put({ coach: null }); return; } const p = G.player.pos, m = Math.hypot(p.x - last.x, p.z - last.z); if (m < 1 && G.player.mode === 'free') { walked += m; if (inp.run || G.player.sp > 2.6) ran += m; } if (Math.abs(inp.joy.x) + Math.abs(inp.joy.y) < .05 || s.touch) turned += Math.min(.3, Math.abs(G.cam.yaw - last.yaw)); last = { x: p.x, z: p.z, yaw: G.cam.yaw };
  if ((t -= dt) > 0) return; const el = .2 - t; t = .2; const hide = !!s.busy || !!s.dialog || inScene() || s.camMode || s.panel === 'pause' || s.panel === 'end' || !!s.title || (s.phone && ['gerak', 'rumah', 'sepeda', 'kebun'].includes(cur)); /* panduan di luar HP menunggu sampai HP ditutup */ if (hide) { if (s.coach) put({ coach: null }); return; } shown += el; if (done > 0) { done -= el; if (done > 0) return; }
  const g = GROUPS.find(x => x.id === cur && (D().tut[x.id] ?? 0) < 99 && x.when()) ?? GROUPS.find(x => (D().tut[x.id] ?? 0) < 99 && x.when()); if (!g) { if (s.coach) put({ coach: null }); return; } let i = D().tut[g.id] ?? 0; if (cur !== g.id) { cur = g.id; shown = 0; }
  if (s.coach?.g === g.id && s.coach.i === i && shown > .8 && g.steps[i].ok()) { sfx('benar'); i++; shown = 0; setStep(g.id, i >= g.steps.length ? 99 : i); if (i >= g.steps.length) { put({ coach: null }); done = 1.2; return; } }
  /* langkah yang sudah pernah dikerjakan tidak perlu ditampilkan */ else if (s.coach?.g !== g.id) while (i < g.steps.length && g.steps[i].ok()) i++; if (i >= g.steps.length) { setStep(g.id, 99); put({ coach: null }); return; } if (i !== (D().tut[g.id] ?? 0)) setStep(g.id, i);
  const x = g.steps[i], text = tr(!s.touch && x.pc ? x.pc : x.t), c = s.coach; if (!c || c.g !== g.id || c.i !== i || c.text !== text) { shown = 0; put({ coach: { g: g.id, i, n: g.steps.length, title: tr(g.name), text, low: !!s.stall } }); }
}
