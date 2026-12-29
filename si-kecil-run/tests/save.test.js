import test from 'node:test';
import assert from 'node:assert/strict';
import { fresh, sanitize, rollDaily, applyRun, buy, claimMission, claimAchievement, runSetup } from '../src/state/save.js';
import { MISSIONS } from '../src/state/catalog.js';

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
  const { save, records } = applyRun(fresh(), RUN);
  assert.equal(save.money, 200000);
  assert.ok(records.money && records.dist);
  const again = applyRun(save, { ...RUN, money: 10 });
  assert.equal(again.save.best.money, 200000);
  assert.ok(!again.records.money);
});
test('beli hanya bila uang cukup; memakai ulang gratis', () => {
  let s = fresh();
  assert.equal(buy(s, 'outfit', 'batik'), s);
  s.money = 300000;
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
test('Mutia juga harus dibeli dan tidak ikut terbuka bersama Mang Manto', () => {
  const s = buy({ ...fresh(), money: 699999 }, 'char', 'manto');
  assert.equal(buy(s, 'char', 'mutia'), s);
  const t = buy({ ...s, money: 400000 }, 'char', 'mutia');
  assert.deepEqual([t.money, t.char, t.chars], [0, 'mutia', ['syereyansh', 'manto', 'mutia']]);
  assert.equal(sanitize(JSON.parse(JSON.stringify(t))).char, 'mutia');
});
test('Mba Rara harus dibeli dulu', () => {
  const s = { ...fresh(), money: 499999 };
  assert.equal(buy(s, 'char', 'rara'), s);
  const t = buy({ ...s, money: 500000 }, 'char', 'rara');
  assert.deepEqual([t.money, t.char], [0, 'rara']);
  assert.equal(sanitize({ ...s, char: 'rara' }).char, 'syereyansh');
});
test('Mas Oki harus dibeli dulu', () => {
  const s = { ...fresh(), money: 599999 };
  assert.equal(buy(s, 'char', 'oki'), s);
  const t = buy({ ...s, money: 600000 }, 'char', 'oki');
  assert.deepEqual([t.money, t.char], [0, 'oki']);
  assert.equal(sanitize({ ...s, char: 'oki' }).char, 'syereyansh');
});
test('Pak Sriyanto harus dibeli dulu', () => {
  const s = { ...fresh(), money: 699999 };
  assert.equal(buy(s, 'char', 'sriyanto'), s);
  const t = buy({ ...s, money: 700000 }, 'char', 'sriyanto');
  assert.deepEqual([t.money, t.char], [0, 'sriyanto']);
  assert.equal(sanitize({ ...s, char: 'sriyanto' }).char, 'syereyansh');
});
test('Muntolip harus dibeli dulu', () => {
  const s = { ...fresh(), money: 799999 };
  assert.equal(buy(s, 'char', 'muntolip'), s);
  const t = buy({ ...s, money: 800000 }, 'char', 'muntolip');
  assert.deepEqual([t.money, t.char], [0, 'muntolip']);
  assert.equal(sanitize({ ...s, char: 'muntolip' }).char, 'syereyansh');
});
test('skin khusus Mutia hanya bisa dibeli dan dipakai oleh Mutia', () => {
  let s = { ...fresh(), money: 900000 };
  assert.equal(buy(s, 'outfit', 'mutia2'), s, 'karakter lain ditolak');
  s = buy(buy(s, 'char', 'mutia'), 'outfit', 'mutia2');
  assert.deepEqual([s.money, s.outfit], [300000, 'mutia2']);
  assert.equal(sanitize(JSON.parse(JSON.stringify(s))).outfit, 'mutia2');
  const kid = buy(s, 'char', 'syereyansh');
  assert.deepEqual([kid.outfit, kid.outfits.includes('mutia2')], ['hiu', true], 'dilepas, tapi tetap dimiliki');
  assert.equal(sanitize({ ...s, char: 'syereyansh' }).outfit, 'hiu');
  assert.equal(buy(buy(kid, 'char', 'mutia'), 'outfit', 'mutia2').money, 300000);
});
test('Alya Rona harus dibeli dulu', () => {
  const s = { ...fresh(), money: 899999 };
  assert.equal(buy(s, 'char', 'alya'), s);
  const t = buy({ ...s, money: 900000 }, 'char', 'alya');
  assert.deepEqual([t.money, t.char], [0, 'alya']);
  assert.equal(sanitize({ ...s, char: 'alya' }).char, 'syereyansh');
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
