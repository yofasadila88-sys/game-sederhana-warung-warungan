import { STICKERS, pageOf, drawSticker } from '../src/state/stiker.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh, sanitize, rollDaily, applyRun, buy, claimMission, claimAchievement, runSetup, loginDay, claimLogin, openChest, refresh, claimEvent, claimWeek, claimPage, feedPet } from '../src/state/save.js';
import { encodeDuel, decodeDuel } from '../src/ui/share.js';
import { eventKey, schedule, toDate, weekIndex, weekly, levelOf, EVENTS } from '../src/state/musim.js';
import { RULES, reviveCost, ABILITY_IDS, PET_SKILLS } from '../src/sim/config.js';
import { MISSIONS, CHARACTERS, OUTFITS, SHOES, PETS, CHEST, petFood } from '../src/state/catalog.js';

const RUN = { money: 200000, dist: 900, score: 5000, koin: 500, notes: 20, jumps: 50, slides: 30, powers: 6, maxMult: 5 };

test('data rusak tidak membuat game gagal', () => {
  for (const bad of [null, 5, 'x', { money: 'NaN', best: null, outfits: 'zz', upgrades: { magnet: 99 }, difficulty: 'toString' }]) {
    const s = sanitize(bad);
    assert.equal(s.money, 0);
    assert.deepEqual(s.outfits, ['hiu']);
    assert.ok(Number.isFinite(runSetup(s).power.magnet));
    assert.equal(s.difficulty, 'normal');
  }
});
test('misi harian: tetap di hari yang sama, berganti esok, progres ikut tersimpan', () => {
  const a = rollDaily(fresh(), '2026-01-01');
  assert.equal(a.daily.list.length, 3);
  assert.equal(rollDaily(a, '2026-01-01'), a);
  const { save } = applyRun(a, RUN, '2026-01-01');
  assert.ok(save.daily.list.some((m) => m.progress > 0));
  assert.deepEqual(sanitize(JSON.parse(JSON.stringify(save))), save);
  assert.ok(rollDaily(save, '2026-01-02').daily.list.every((m) => m.progress === 0));
});
test('rekor dan saldo diperbarui', () => {
  const { save, records, xp } = applyRun(fresh(), RUN);
  assert.deepEqual(xp, { gain: 90, from: 1, to: 2, prize: 20000 });
  assert.equal(save.money, 200000 + xp.prize);
  assert.ok(records.money && records.dist);
  const again = applyRun(save, { ...RUN, money: 10 });
  assert.equal(again.save.best.money, 200000);
  assert.ok(!again.records.money);
});
test('beli hanya bila uang cukup; memakai ulang gratis', () => {
  let s = fresh();
  assert.equal(buy(s, 'outfit', 'batik'), s);
  s.money = 350000;
  s = buy(s, 'outfit', 'batik');
  assert.equal(s.money, 0); assert.equal(s.outfit, 'batik');
  s = buy(s, 'outfit', 'hiu'); s = buy(s, 'outfit', 'batik');
  assert.equal(s.money, 0);
  s.money = 40000;
  s = buy(s, 'upgrade', 'magnet');
  assert.equal(runSetup(s).power.magnet, 8);
});
test('karakter harus dibeli dulu; simpanan lama tetap terbaca', () => {
  let s = fresh();
  s.money = 299999;
  assert.equal(buy(s, 'char', 'manto'), s);
  assert.equal(sanitize({ ...s, char: 'manto' }).char, 'syereyansh', 'tidak bisa dipakai tanpa dibeli');
  s.money = 300000;
  s = buy(s, 'char', 'manto');
  assert.deepEqual([s.money, s.char], [0, 'manto']);
  assert.ok(Math.abs(runSetup(s).bonus - 0.1) < 1e-9);
  assert.equal(sanitize(JSON.parse(JSON.stringify(s))).char, 'manto');
  s = buy(s, 'char', 'syereyansh');
  assert.equal(buy(s, 'char', 'manto').money, 0);
  const old = { ...fresh(), money: 777, outfits: ['hiu', 'batik'], outfit: 'batik' };
  delete old.chars; delete old.char;
  const up = sanitize(old);
  assert.deepEqual([up.money, up.outfit, up.char], [777, 'batik', 'syereyansh']);
});
test('setiap karakter berbayar harus dibeli dulu, satu per satu', () => {
  for (const { id, price, bonus } of CHARACTERS.slice(1)) {
    const s = { ...fresh(), money: price - 1 };
    assert.equal(buy(s, 'char', id), s, id);
    const t = buy({ ...s, money: price }, 'char', id);
    assert.deepEqual([t.money, t.char, t.chars], [0, id, ['syereyansh', id]]);
    assert.ok(Math.abs(runSetup(t).bonus - bonus) < 1e-9);
    assert.equal(sanitize({ ...s, char: id }).char, 'syereyansh');
  }
});
test('harga dan bonus selalu naik bersama', () => {
  for (const list of [CHARACTERS, OUTFITS.filter((o) => !o.only && !o.gift), SHOES]) for (let i = 1; i < list.length; i++) {
    assert.ok(list[i].price > list[i - 1].price && list[i].bonus > list[i - 1].bonus, list[i].id);
  }
});
test('area awal tersimpan; simpanan lama mulai dari desa', () => {
  const old = fresh(); delete old.area;
  assert.equal(sanitize(old).area, 'desa');
  assert.equal(sanitize({ ...old, area: 'toString' }).area, 'desa');
  assert.equal(runSetup(sanitize({ ...old, area: 'horor' })).area, 'horor');
});
test('skin khusus Mutia hanya bisa dibeli dan dipakai oleh Mutia', () => {
  let s = { ...fresh(), money: 1050000 };
  assert.equal(buy(s, 'outfit', 'mutia2'), s, 'karakter lain ditolak');
  s = buy(buy(s, 'char', 'mutia'), 'outfit', 'mutia2');
  assert.deepEqual([s.money, s.outfit], [300000, 'mutia2']);
  assert.equal(sanitize(JSON.parse(JSON.stringify(s))).outfit, 'mutia2');
  const kid = buy(s, 'char', 'syereyansh');
  assert.deepEqual([kid.outfit, kid.outfits.includes('mutia2')], ['hiu', true], 'dilepas, tapi tetap dimiliki');
  assert.equal(sanitize({ ...s, char: 'syereyansh' }).outfit, 'hiu');
  assert.equal(buy(buy(kid, 'char', 'mutia'), 'outfit', 'mutia2').money, 300000);
});
test('hadiah hanya bisa diklaim sekali', () => {
  const s = applyRun(fresh(), RUN, '2026-01-01').save;
  const m = s.daily.list.find((x) => x.progress >= MISSIONS.find((d) => d.id === x.id).target);
  if (m) { const c = claimMission(s, m.id); assert.ok(c.money > s.money); assert.equal(claimMission(c, m.id), c); }
  const c = claimAchievement(s, 'a1');
  assert.equal(c.money, s.money + 10000);
  assert.equal(claimAchievement(c, 'a1'), c);
  assert.equal(claimAchievement(s, 'a4'), s);
});
test('hadiah harian: berurutan, sekali sehari, bolos kembali ke hari 1, hari 7 dapat kostum', () => {
  let s = fresh();
  assert.equal(buy({ ...s, money: 1e9 }, 'outfit', 'tulang').outfit, 'hiu', 'tidak bisa dibeli');
  for (let d = 1; d <= 7; d++) {
    const date = `2026-03-0${d}`;
    assert.equal(loginDay(s, date), d);
    s = claimLogin(s, date);
    assert.equal(claimLogin(s, date), s, 'sekali sehari');
    assert.equal(s.outfits.includes('tulang'), d === 7);
  }
  assert.equal(s.money, 560000);
  assert.equal(loginDay(s, '2026-03-08'), 1, 'putaran baru');
  assert.equal(loginDay({ ...s, login: { date: '2026-02-28', day: 3 } }, '2026-03-01'), 4, 'ganti bulan');
  assert.equal(loginDay({ ...s, login: { date: '2026-03-01', day: 3 } }, '2026-03-03'), 1, 'bolos');
  assert.equal(loginDay(s, '2026-03-01'), 0, 'jam dimundurkan');
  assert.deepEqual(sanitize(JSON.parse(JSON.stringify(s))), s);
  assert.equal(buy(s, 'outfit', 'tulang').outfit, 'tulang');
});
test('link tantangan: bolak-balik utuh, yang rusak ditolak', () => {
  const d = { seed: 123456789, area: 'horor', difficulty: 'ngebut', ability: 'oki', dist: 1250, name: 'Budi S. Jr' };
  assert.deepEqual(decodeDuel(encodeDuel(d)), d);
  assert.equal(decodeDuel(encodeDuel({ ...d, name: '' })).name, 'Temanmu');
  assert.ok(!decodeDuel(encodeDuel({ ...d, name: '<b>x</b>' })).name.includes('<'));
  for (const bad of [null, '', 'x', '1.a.0.0.a.', '9.a.0.0.0.a.', '3.a.9.0.0.a.', '3.a.0.9.0.a.', '3.a.0.0.99.a.', '3.zzzzzzzzz.0.0.0.a.', '3.a.0.0.0.0.', '3.a.0.0.0.-5.']) assert.equal(decodeDuel(bad), null, String(bad));
});
test('setiap karakter punya kemampuan, dan kemampuannya ikut terpakai saat lari', () => {
  assert.deepEqual(CHARACTERS.map((c) => c.id), ABILITY_IDS);
  assert.equal(runSetup({ ...fresh(), chars: ['syereyansh', 'oki'], char: 'oki' }).ability, 'oki');
  const s = applyRun(fresh(), { ...RUN, bosses: 2, rams: 7 }).save;
  assert.equal(s.stats.bosses, 2); assert.equal(s.stats.rams, 7);
  assert.equal(applyRun(s, RUN).save.stats.bosses, 2);
});
test('hewan: dibeli sekali, dipakai, diistirahatkan; simpanan lama tetap terbaca', () => {
  assert.deepEqual(PETS.map((p) => p.id), Object.keys(PET_SKILLS));
  let s = { ...fresh(), money: 300000 };
  assert.equal(buy(s, 'pet', 'tuyul'), s);
  s = buy(s, 'pet', 'kucing'); assert.equal(s.money, 50000); assert.equal(s.pet, 'kucing'); assert.equal(runSetup(s).pet, 'kucing');
  assert.deepEqual(sanitize(JSON.parse(JSON.stringify(s))), s);
  s = buy(s, 'pet', 'kucing'); assert.equal(s.pet, ''); assert.equal(s.money, 50000);
  assert.equal(buy(s, 'pet', 'kucing').pet, 'kucing');
  const { pets, pet, chest, ...lama } = fresh(); assert.deepEqual(sanitize(lama), fresh());
});
test('peti: peluang pas 100, tidak bisa jadi mesin uang, kostum langka terjamin', () => {
  assert.equal(CHEST.odds.reduce((a, o) => a + o.chance, 0), 100);
  const rata = CHEST.odds.reduce((a, o) => a + o.chance / 100 * (o.id === 'kostum' ? CHEST.duplicate : (o.min + o.max) / 2), 0);
  assert.ok(rata < CHEST.price * 0.85 && rata > CHEST.price * 0.6, `rata-rata ${rata}`);
  assert.equal(openChest({ ...fresh(), money: CHEST.price - 1 }), null);
  let s = { ...fresh(), money: 1e9 }; const rare = OUTFITS.filter((o) => o.chest).map((o) => o.id);
  for (let k = 0; k < 3; k++) for (let i = 1; i <= CHEST.pity; i++) { const r = openChest(s, () => 0); s = r.save; assert.equal(r.prize.id, i === CHEST.pity ? 'kostum' : 'kecil'); }
  assert.ok(rare.every((id) => s.outfits.includes(id)));
  assert.equal(new Set(s.outfits).size, s.outfits.length);
  assert.equal(s.chest.opened, 30); assert.deepEqual(sanitize(JSON.parse(JSON.stringify(s))), s);
  const hit = {}; for (let i = 0; i < 20000; i++) { const r = openChest({ ...s, chest: { opened: 0, dry: 0 } }); hit[r.prize.id] = (hit[r.prize.id] ?? 0) + 1; }
  for (const o of CHEST.odds) assert.ok(Math.abs(hit[o.id] / 200 - o.chance) < 1.6, `${o.id} ${hit[o.id] / 200}%`);
  assert.equal(buy({ ...fresh(), money: 1e9 }, 'outfit', 'macan').outfit, 'hiu', 'tidak bisa dibeli langsung');
});
test('volume: simpanan lama nyala/mati diterjemahkan, nilai aneh kembali ke sedang', () => {
  assert.deepEqual([1, 3, 0, 9, 'x', true].map((v) => sanitize({ settings: { music: v } }).settings.music), [1, 3, 0, 2, 2, 2]);
  assert.equal(sanitize({ settings: { sfx: false } }).settings.alam, 0);
  assert.equal(sanitize({ settings: { sfx: true } }).settings.alam, 2);
  assert.equal(sanitize({ settings: { sfx: true, alam: false } }).settings.alam, 0);
});
test('kalender event: Ramadan, Lebaran, dan Agustus jatuh di tanggal yang benar', () => {
  const at = (k) => eventKey(toDate(k));
  assert.deepEqual(['2027-02-20', '2027-03-15', '2027-08-17', '2028-02-10', '2026-12-29'].map(at), ['ramadan-1448', 'lebaran-1448', 'agustus-2027', 'ramadan-1449', '']);
  const next = schedule(toDate('2026-12-29'));
  assert.deepEqual(Object.keys(next).sort(), ['agustus', 'lebaran', 'ramadan']);
  for (const x of Object.values(next)) assert.ok(x.from >= toDate('2026-12-29') && x.to > x.from);
});
test('misi event: progres bertahan selama acara, kostum setelah semua diklaim, berganti di acara berikutnya', () => {
  let s = refresh(fresh(), '2027-08-10');
  assert.equal(runSetup(s).acara, 'agustus');
  s = applyRun(s, { ...RUN, dist: 4000, jumps: 100, acara: 30 }, '2027-08-10').save;
  assert.equal(claimEvent(s, 'm1'), s, 'belum selesai');
  s = sanitize(JSON.parse(JSON.stringify(applyRun(s, { ...RUN, dist: 4000, jumps: 100, acara: 30 }, '2027-08-20').save)));
  const m0 = s.money;
  for (const m of EVENTS.agustus.missions) { assert.ok(!s.outfits.includes('pejuang')); s = claimEvent(s, m.id); }
  assert.ok(s.outfits.includes('pejuang')); assert.equal(s.money, m0 + 370000);
  assert.equal(claimEvent(s, 'm1'), s, 'tidak bisa dua kali');
  s = refresh(s, '2027-09-02'); assert.deepEqual(s.event, { key: '', list: [] }); assert.equal(runSetup(s).acara, null);
  assert.ok(s.outfits.includes('pejuang'));
});
test('tantangan mingguan: sama sepekan penuh, berganti tiap Senin, hadiah sekali', () => {
  assert.equal(weekIndex(toDate('2026-12-28')), weekIndex(toDate('2027-01-03')));
  assert.equal(weekIndex(toDate('2027-01-04')), weekIndex(toDate('2027-01-03')) + 1);
  const n = weekIndex(toDate('2027-01-05')); assert.deepEqual(weekly(n), weekly(n)); assert.notEqual(weekly(n).seed, weekly(n + 1).seed);
  assert.equal(new Set([0, 1, 2, 3, 4, 5].map((i) => weekly(n + i).rule)).size, Object.keys(RULES).length);
  let s = applyRun(fresh(), { ...RUN, weekly: n }, '2027-01-05').save;
  assert.equal(s.week.best, 900);
  const m = s.money; s = claimWeek(claimWeek(s, 1), 1); assert.equal(s.money, m + 100000); assert.equal(claimWeek(s, 2), s);
  assert.deepEqual(sanitize(JSON.parse(JSON.stringify(s))), s);
  assert.equal(applyRun(s, { ...RUN, dist: 3000 }, '2027-01-05').save.week.best, 900, 'lari biasa tidak dihitung');
  assert.equal(refresh(s, '2027-01-11').week.best, 0);
});
test('level: pemain lama mulai dari jarak yang sudah ditempuh, tanpa hadiah susulan', () => {
  const old = fresh(); delete old.xp; delete old.event; delete old.week; old.stats.dist = 20000; old.stats.bosses = 4; old.money = 5;
  const s = sanitize(old); assert.equal(s.xp, 2100); assert.equal(s.money, 5);
  assert.equal(levelOf(0).title, 'Anak Kampung'); assert.equal(levelOf(1e6).title, 'Sultan Cuan');
  assert.ok(reviveCost(600) < reviveCost(2000) && reviveCost(1e6) === 250000);
});
test('link tantangan mingguan membawa nomor pekan dan aturannya', () => {
  const d = decodeDuel(encodeDuel({ ...weekly(52), dist: 1234, name: 'Budi' }));
  assert.deepEqual(d, { ...weekly(52), dist: 1234, name: 'Budi' });
  for (const bad of ['m.', 'm.zzzzzz.1.a', 'm.1.0.a', 'm.-5.9.a']) assert.equal(decodeDuel(bad), null, bad);
});
test('makan hewan: perlu punya hewannya dan uangnya, berhenti di level 5', () => {
  let s = fresh(); s.money = 5e6; assert.equal(feedPet(s, 'kucing'), s);
  s = buy(s, 'pet', 'kucing'); const m = s.money; const cost = petFood('kucing', 1);
  s = feedPet(s, 'kucing'); assert.equal(s.money, m - cost); assert.equal(runSetup(s).petLevel, 2);
  for (let i = 0; i < 9; i++) s = feedPet(s, 'kucing');
  assert.equal(s.petLv.kucing, 5); assert.deepEqual(sanitize(JSON.parse(JSON.stringify(s))), s);
  assert.equal(sanitize({ ...s, pets: [], petLv: { kucing: 5 } }).petLv.kucing, 1, 'tanpa hewan tidak ada level');
  assert.equal(sanitize({ ...s, petLv: undefined }).petLv.kucing, 1, 'simpanan lama mulai dari level 1');
});
test('album: halaman penuh dibayar sekali, semua halaman memberi jaket', () => {
  let s = applyRun(fresh(), { ...RUN, stiker: ['d1', 'd2', 'd1'] }).save;
  assert.deepEqual(s.stickers, ['d1', 'd2']); assert.equal(claimPage(s, 'desa'), s);
  s = applyRun(s, { ...RUN, stiker: STICKERS.map((x) => x.id) }).save; assert.equal(s.stickers.length, 24);
  const m = s.money; for (const a of ['desa', 'bukit', 'horor', 'pantai', 'kota']) s = claimPage(claimPage(s, a), a);
  assert.equal(s.money, m + 750000); assert.ok(!s.outfits.includes('kolektor'));
  s = claimPage(s, 'pasar'); assert.ok(s.outfits.includes('kolektor')); assert.deepEqual(sanitize(JSON.parse(JSON.stringify(s))), s);
});
test('album: satu halaman lengkap dalam jumlah stiker yang wajar', () => {
  let total = 0; const N = 2000;
  for (let i = 0; i < N; i++) { const own = new Set(); while (own.size < pageOf('kota').length) { own.add(drawSticker('kota', own, Math.random(), Math.random()).id); total++; } }
  assert.ok(total / N > 5 && total / N < 9, `${total / N}`);
});
