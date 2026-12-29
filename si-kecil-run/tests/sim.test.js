import test from 'node:test';
import assert from 'node:assert/strict';
import { RunSim, autopilot } from '../src/sim/sim.js';
import { OBSTACLES, laneX, DIFFICULTY, AREA_LEN, areaAt, RISE, CHASE } from '../src/sim/config.js';

const place = (kind, s = 20, lane = 1) => {
  const sim = new RunSim({ seed: 1 });
  sim.items = [];
  sim.obstacles = kind ? [{ id: 0, kind, lane, s0: s, s, x: laneX(lane), dir: 1, def: OBSTACLES[kind], dead: false }] : [];
  sim.populate = () => {};
  return sim;
};
const run = (sim, until, act) => {
  while (!sim.over && sim.dist < until) { act?.(sim); sim.step(1 / 60); }
  return sim;
};
const once = (at, fn) => { let done = false; return (sim) => { if (!done && sim.dist >= at) { done = true; fn(sim); } }; };

test('lintasan selalu bisa dilewati di semua kesulitan', () => {
  for (const difficulty of Object.keys(DIFFICULTY)) for (let seed = 1; seed <= 40; seed++) {
    const sim = new RunSim({ seed, difficulty });
    run(sim, 5000, autopilot);
    assert.ok(!sim.over, `${difficulty} seed ${seed} berhenti di ${sim.dist.toFixed(0)} m (${JSON.stringify(sim.events.at(-1))})`);
    assert.equal(sim.p.stumbleT, 0);
    assert.ok(sim.money > 0);
  }
});
test('tetap adil pada frame rate rendah (20 fps)', () => {
  for (let seed = 1; seed <= 20; seed++) {
    const sim = new RunSim({ seed, difficulty: 'ngebut' });
    while (!sim.over && sim.dist < 3000) { autopilot(sim); sim.step(1 / 20); }
    assert.ok(!sim.over, `seed ${seed} ${sim.dist}`);
  }
});
test('semua rintangan menyebabkan game over bila didiamkan', () => {
  for (const kind of Object.keys(OBSTACLES)) {
    const sim = run(place(kind), 40);
    assert.ok(sim.over, kind);
    assert.equal(sim.cause, kind === 'lubang' ? 'fall' : 'crash');
  }
});
test('lompat melewati rintangan rendah, slide melewati portal', () => {
  for (const kind of ['barang', 'pagar', 'lubang', 'ayam']) assert.ok(!run(place(kind), 40, once(15.6, (s) => s.jump())).over, kind);
  assert.ok(!run(place('portal'), 40, once(17, (s) => s.slide())).over);
  assert.ok(run(place('portal'), 40, once(15.6, (s) => s.jump())).over, 'portal tak bisa dilompati');
  assert.ok(run(place('barang'), 40, once(17, (s) => s.slide())).over, 'barang tak bisa di-slide');
});
test('pindah jalur menghindari, tidak keluar dari tiga jalur', () => {
  assert.ok(!run(place('mobil'), 40, once(5, (s) => s.move(-1))).over);
  const s = place(null);
  for (let i = 0; i < 5; i++) s.move(1);
  assert.equal(s.p.lane, 2);
  run(s, 10);
  assert.ok(Math.abs(s.p.x - laneX(2)) < 1e-6);
});
test('senggol samping: pertama terpental, kedua game over', () => {
  const sim = place('mobil', 20, 0);
  run(sim, 40, once(20, (s) => s.move(-1)));
  assert.ok(!sim.over);
  assert.equal(sim.p.lane, 1);
  const two = place('mobil', 20, 0);
  two.p.stumbleT = 4;
  run(two, 40, once(20, (s) => s.move(-1)));
  assert.ok(two.over);
});
test('perisai menahan satu tabrakan', () => {
  const sim = place('mobil');
  sim.active.perisai = 8;
  run(sim, 40);
  assert.ok(!sim.over);
  assert.equal(sim.active.perisai, 0);
});
test('uang, multiplier, dan hadiah jarak', () => {
  const sim = place(null);
  for (let i = 0; i < 20; i++) sim.items.push({ id: i, type: 'koin', s: 5 + i * 1.5, x: 0, y: 0.75, taken: false });
  run(sim, 40);
  assert.equal(sim.count.koin, 20);
  assert.equal(sim.comboMult, 2);
  assert.equal(sim.money, 14 * 125 + 6 * 250); // 100 x 1,25 (Normal)
  const before = sim.money;
  run(sim, 251);
  assert.ok(sim.money > before);
});
test('setelah game over kontrol tidak berpengaruh', () => {
  const sim = run(place('mobil'), 40);
  const d = sim.dist;
  sim.jump(); sim.move(1); sim.step(0.1);
  assert.equal(sim.dist, d);
});
test('area berganti tiap 1.000 m, berputar, dan mengubah nilai uang', () => {
  assert.deepEqual([0, 999, 1000, 2000, 3000].map((s) => areaAt('desa', s)), ['desa', 'desa', 'bukit', 'horor', 'desa']);
  assert.equal(areaAt('horor', AREA_LEN), 'desa');
  const sim = place(null);
  run(sim, 2100);
  assert.deepEqual(sim.events.filter((e) => e.type === 'area').map((e) => e.area), ['bukit', 'horor']);
  assert.equal(sim.pay(1000), 1625); // 1000 x 1,25 (Normal) x 1,3 (Horor)
});
test('area horor: makhluk muncul dari bawah, hanya di sana, dan selalu bisa dihindari', () => {
  let n = 0;
  for (const difficulty of Object.keys(DIFFICULTY)) for (let seed = 1; seed <= 40; seed++) {
    const sim = new RunSim({ seed, difficulty, area: 'horor' });
    while (!sim.over && sim.dist < 4000) {
      autopilot(sim); sim.step(1 / 60);
      for (const e of sim.drain()) if (e.type === 'rise') { n++; assert.ok(e.ahead / sim.speed > 1, 'waktu bereaksi lebih dari 1 detik'); }
      for (const o of sim.obstacles) if (o.def.rise) assert.equal(areaAt('horor', o.s0), 'horor');
    }
    assert.ok(!sim.over, `${difficulty} seed ${seed} berhenti di ${sim.dist.toFixed(0)} m`);
  }
  assert.ok(n > 500, `terlalu jarang: ${n}`);
});
test('rintangan yang muncul sudah berdiri penuh sebelum pemain tiba', () => {
  for (const kind of ['tangan', 'bangkit']) {
    const sim = place(kind, 40);
    run(sim, 40 - sim.speedAt(40) * RISE.from - 0.5);
    assert.equal(sim.obstacles[0].rise, 0, 'masih di bawah');
    run(sim, 40 - sim.speedAt(40) * RISE.to + 0.5);
    assert.equal(sim.obstacles[0].rise, 1);
  }
  assert.ok(!run(place('tangan'), 40, once(15.6, (s) => s.jump())).over, 'tangan bisa dilompati');
});
test('dikejar hantu: hanya di horor, uang membuatnya menjauh, tiga senggolan tertangkap', () => {
  const at = (area) => { const s = new RunSim({ seed: 1, area }); s.obstacles = []; s.items = []; s.populate = () => {}; return s; };
  assert.equal(run(at('desa'), 200).chase, null);
  const s = run(at('horor'), 700);
  assert.equal(s.chase, CHASE.creepMax, 'merayap mendekat tapi tidak menangkap sendiri');
  s.items = Array.from({ length: 30 }, (_, i) => ({ id: i, type: 'koin', s: s.dist + 3 + i, x: 0, y: 0.75, taken: false }));
  run(s, 740);
  assert.ok(s.chase < 0.5);
  const o = { def: { hole: false }, kind: 'mobil' };
  let n = 0; const v = run(at('horor'), 30);
  while (!v.over) { v.p.stumbleT = 0; v.hit(o, 'side'); n++; }
  assert.deepEqual([n, v.cause], [3, 'caught']);
  const w = run(at('horor'), 1001);
  assert.equal(w.chase, null);
  assert.ok(w.drain().some((e) => e.type === 'escape' && e.value > 0));
});
test('benih yang sama menghasilkan lintasan yang sama, apa pun bonus dan frame rate-nya', () => {
  const jejak = (o, dt) => { const s = new RunSim({ seed: 99, area: 'bukit', difficulty: 'ngebut', ...o }); const a = new Map(); while (s.dist < 2500 && !s.over) { autopilot(s); s.step(dt); for (const x of s.obstacles) a.set(x.id, `${x.kind}${x.lane}${x.s0.toFixed(3)}`); } return [...a.values()].slice(0, 150); };
  assert.deepEqual(jejak({}, 1 / 60), jejak({ bonus: 1, power: { magnet: 17, dobel: 20, perisai: 25 } }, 1 / 24));
});
