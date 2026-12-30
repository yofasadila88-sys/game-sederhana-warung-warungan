import test from 'node:test';
import assert from 'node:assert/strict';
import { STICKERS } from '../src/state/stiker.js';
import { RunSim, autopilot } from '../src/sim/sim.js';
import { OBSTACLES, laneX, DIFFICULTY, AREA_LEN, areaAt, RISE, CHASE, DROP, SURPRISE, ABILITIES, RIDE, PET_SKILLS, PET_LEVELS, petSkill, RULES, AREA_IDS } from '../src/sim/config.js';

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
  assert.deepEqual([0, 999, 1000, 2000, 3000].map((s) => areaAt('desa', s)), ['desa', 'desa', 'bukit', 'horor', 'pantai']);
  assert.equal(areaAt('horor', AREA_LEN), 'pantai');
  assert.equal(areaAt('pasar', AREA_LEN), 'desa');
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
      for (const e of sim.drain()) if (e.type === 'rise') { n++; if (sim.boost < 1.02) assert.ok(e.ahead / sim.speed > 1, 'waktu bereaksi lebih dari 1 detik'); }
      for (const o of sim.obstacles) if (o.def.rise) assert.equal(areaAt('horor', o.s0), 'horor');
    }
    assert.ok(!sim.over, `${difficulty} seed ${seed} berhenti di ${sim.dist.toFixed(0)} m`);
  }
  assert.ok(n > 250, `terlalu jarang: ${n}`);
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
const empty = (o) => { const s = new RunSim({ seed: 1, ...o }); s.obstacles = []; s.items = []; s.populate = () => {}; return s; };
const crash = { def: { hole: false }, kind: 'mobil' };
test('kejutan dan bos: tersebar, tidak bertumpuk, dan semua jenis muncul', () => {
  const seen = new Set();
  for (let seed = 1; seed <= 60; seed++) for (const area of ['desa', 'bukit', 'horor']) for (let n = 0; n < 4; n++) {
    const s = new RunSim({ seed, area }); const { zones, ride } = s.plan.area(n);
    zones.forEach((z, i) => { seen.add(z.type + z.area); assert.ok(z.s0 >= n * 1000 + 100 && z.s1 <= (n + 1) * 1000 && (!i || z.s0 > zones[i - 1].s1)); assert.ok(!SURPRISE[z.type]?.only || SURPRISE[z.type].only.includes(z.area)); });
    assert.notEqual(zones[0].type, zones[1].type);
    assert.ok(ride.s + 150 < zones[2].s0);
  }
  assert.equal(seen.size, 6 * 3 + 3 + 6);
});
test('lintasan dari tiap area bisa dilewati bersama kejutan, kendaraan, dan bos, dengan kemampuan apa pun', () => {
  let bos = 0; let seruduk = 0;
  for (const difficulty of Object.keys(DIFFICULTY)) for (const area of ['bukit', 'pantai', 'pasar']) for (const [i, ability] of Object.keys(ABILITIES).entries()) for (let seed = 1; seed <= 2; seed++) {
    const s = new RunSim({ seed: seed * 31 + i, difficulty, area, ability });
    run(s, 3300, autopilot);
    assert.ok(!s.over, `${difficulty} ${area} ${ability} ${s.dist.toFixed(0)} m (${s.zone} ${JSON.stringify(s.events.at(-1))})`);
    assert.equal(s.count.bosses, 3); bos += s.count.bosses; seruduk += s.count.rams;
  }
  assert.ok(bos > 0 && seruduk > 100);
});
test('lemparan bos sudah mendarat lebih dari 1 detik sebelum pemain tiba', () => {
  const s = new RunSim({ seed: 5, difficulty: 'ngebut' }); let n = 0;
  while (!s.over && s.dist < 1000) { autopilot(s); s.step(1 / 60); for (const o of s.obstacles) if (o.def.drop && (o.s0 - s.dist) / s.speed > DROP.to) { n++; } else if (o.def.drop && o.s0 > s.dist) assert.equal(o.drop, 1); }
  assert.ok(n > 100);
});
test('kendaraan: menyeruduk, kebal, melewati lubang, lalu aman sebentar setelah turun', () => {
  const s = empty();
  const ob = (kind, at, id) => ({ id, kind, lane: 1, s0: at, s: at, x: 0, dir: 1, def: OBSTACLES[kind], dead: false });
  s.items = [{ id: 1, type: 'odong', s: 5, x: 0, y: 0.8, taken: false }];
  s.obstacles = ['mobil', 'lubang', 'portal', 'gerobak'].map((k, i) => ob(k, 20 + i * 12, i));
  run(s, 60);
  assert.ok(!s.over && s.ride); assert.equal(s.count.rams, 3); assert.ok(s.money > 0);
  while (s.ride) s.step(1 / 60);
  s.obstacles = [ob('mobil', s.dist + 4, 9)];
  run(s, s.dist + 12); assert.ok(!s.over, 'aman sesaat setelah turun');
  s.obstacles = [ob('mobil', s.dist + 40, 10)];
  run(s, s.dist + 60); assert.ok(s.over, 'kembali rentan');
});
test('kemampuan karakter', () => {
  const manto = empty({ ability: 'manto' }); manto.hit(crash, 'crash'); assert.ok(!manto.over); manto.p.safeT = 0; manto.hit(crash, 'crash'); assert.ok(manto.over);
  const jatuh = empty({ ability: 'manto' }); jatuh.hit({ def: { hole: true }, kind: 'lubang' }, 'fall'); assert.ok(!jatuh.over);
  const top = (ability) => { const s = empty({ ability }); let y = 0; s.jump(); for (let i = 0; i < 90; i++) { if (i === 20 || i === 40) s.jump(); s.step(1 / 60); y = Math.max(y, s.p.y); } return [y, s.count.jumps]; };
  assert.ok(top('mutia')[0] > top(null)[0] + 0.8); assert.equal(top('mutia')[1], 2, 'hanya satu lompatan tambahan');
  const pulih = (ability) => { const s = empty({ ability }); s.hit(crash, 'side'); let t = 0; while (s.p.stumbleT > 0) { s.step(1 / 60); t += 1 / 60; } return t; };
  assert.ok(pulih('syereyansh') < pulih(null) * 0.55);
  const nota = (ability) => { const s = empty({ ability }); s.items = [{ id: 1, type: 'uang1', s: 5, x: 0, y: 0.75 }]; return run(s, 8).money; };
  assert.equal(nota('rara'), Math.round(nota(null) * 1.5 / 5) * 5);
  const magnet = (ability) => { const s = empty({ ability }); s.items = [{ id: 1, type: 'magnet', s: 2, x: 0, y: 0.75 }]; return run(s, 4).active.magnet; };
  assert.ok(magnet('oki') > magnet(null) * 1.7);
  const p = empty({ ability: 'sriyanto' }); assert.ok(p.active.perisai > 0); run(p, 900); assert.equal(p.active.perisai, 0); run(p, 1005); assert.ok(p.active.perisai > 0);
  const naik = (ability) => { const s = empty({ ability }); s.items = [{ id: 1, type: 'bebek', s: 2, x: 0, y: 0.8 }]; return run(s, 4).ride.max; };
  assert.ok(naik('muntolip') > RIDE.time * 1.5 && naik(null) === RIDE.time);
  const alya = empty({ ability: 'alya' }); alya.combo = 45; alya.hit(crash, 'side'); run(alya, 300); assert.equal(alya.comboMult, 4);
  const yofa = empty({ ability: 'yofasadila' }); assert.equal(yofa.comboMult, 2); yofa.combo = 45; assert.equal(yofa.comboMult, 4); yofa.hit(crash, 'side'); assert.equal(yofa.comboMult, 2);
  const tonggak = (ability) => { const s = empty({ ability }); const out = []; const e = s.emit; s.emit = function (t, d) { if (t === 'milestone') out.push(d.value); return e.call(this, t, d); }; run(s, 520); return out; };
  assert.deepEqual(tonggak('anto'), tonggak(null).map((x) => x * 3)); assert.equal(tonggak('anto').length, 2);
  const biasa = empty(); biasa.combo = 45; biasa.hit(crash, 'side'); assert.equal(biasa.comboMult, 1);
});
test('kemampuan tidak mengubah lintasan', () => {
  const jejak = (ability) => { const s = new RunSim({ seed: 77, area: 'horor', ability }); const a = new Map(); while (s.dist < 2200 && !s.over) { autopilot(s); s.step(1 / 60); for (const x of [...s.obstacles]) a.set(x.id, `${x.kind}${x.lane}${x.s0.toFixed(3)}`); } return [...a.values()].slice(0, 200); };
  const base = jejak(null);
  for (const a of Object.keys(ABILITIES)) assert.deepEqual(jejak(a), base, a);
});
test('hewan: menambah uang, tidak mengubah lintasan, jarak, atau pengejar', () => {
  const lari = (pet) => { const s = new RunSim({ seed: 12, area: 'horor', pet }); const a = []; while (s.dist < 1800 && !s.over) { autopilot(s); s.step(1 / 60); for (const o of s.obstacles) if (!a[o.id]) a[o.id] = `${o.kind}${o.lane}${o.s0.toFixed(2)}`; } assert.ok(!s.over); return { money: s.money, a: a.slice(0, 120), t: s.time }; };
  const base = lari(null);
  for (const pet of ['kucing', 'ayam', 'tuyul']) { const r = lari(pet); assert.ok(r.money > base.money * 1.005, `${pet} ${r.money} / ${base.money}`); assert.deepEqual(r.a, base.a); assert.equal(r.t, base.t); }
  const s = empty({ area: 'horor', pet: 'kucing' }); run(s, 60); const c = s.chase;
  s.items = [{ id: 1, type: 'koin', s: s.dist + 4, x: laneX(0), y: 0.75 }]; run(s, s.dist + 6);
  assert.equal(s.count.koin, 1); assert.ok(s.chase >= c, 'koin dari hewan tidak mengusir hantu');
});
test('monyet: multiplier bertahan lebih lama tanpa uang baru', () => {
  const lama = (pet) => { const s = empty({ pet }); s.combo = 60; s.comboT = s.hold; const t0 = s.time; while (s.mult === s.comboMult && s.comboMult >= 5 && s.time - t0 < 60) s.step(1 / 60); return s.time - t0; };
  assert.ok(lama('monyet') > lama(null) * 2);
});
test('aturan mingguan: setiap aturan selalu bisa dilewati di area mana pun', () => {
  for (const rule of Object.keys(RULES)) for (let seed = 1; seed <= 12; seed++) {
    const sim = run(new RunSim({ seed: seed * 91, rule, area: AREA_IDS[seed % 6] }), 3000, autopilot);
    assert.ok(!sim.over, `${rule} ${seed} berhenti di ${sim.dist.toFixed(0)} m (${JSON.stringify(sim.events.at(-1))})`);
    assert.equal(sim.p.stumbleT, 0);
    if (rule === 'tanpalompat') assert.equal(sim.count.jumps, 0);
    if (rule === 'hantu') assert.ok(sim.chase !== null);
  }
});
test('aturan mingguan: lompat mati, kaki kaca, lari lebih cepat', () => {
  assert.ok(run(new RunSim({ seed: 1, rule: 'tanpalompat' }), 5, (s) => s.jump()).count.jumps === 0);
  const bump = (rule) => { const s = new RunSim({ seed: 1, rule }); s.hit({ def: {}, kind: 'mobil' }, 'side'); return s.over; };
  assert.deepEqual([bump('kaca'), bump(null)], [true, false]);
  assert.ok(new RunSim({ seed: 1, rule: 'kilat' }).speed > new RunSim({ seed: 1 }).speed * 1.25);
});
test('barang event tidak mengubah lintasan dan bisa diambil', () => {
  const [a, b] = [null, 'agustus'].map((acara) => run(new RunSim({ seed: 5, acara }), 2500, autopilot));
  assert.deepEqual(a.spawner.rows.map((r) => [r.s, r.lane, r.act]), b.spawner.rows.map((r) => [r.s, r.lane, r.act]));
  assert.equal(a.count.acara, 0);
  assert.ok(b.count.acara >= 10 && b.count.acara < 40, `${b.count.acara}`);
});
test('bangkit sekali: lanjut dari jarak yang sama, tidak bisa dua kali', () => {
  for (let seed = 1; seed <= 25; seed++) for (const kind of ['crash', 'fall']) {
    const sim = run(new RunSim({ seed, area: AREA_IDS[seed % 6] }), 300 + seed * 30, autopilot);
    sim.p.safeT = 0; sim.active.perisai = 0; sim.lives = 0; sim.ride = null; sim.hit({ def: { hole: kind === 'fall' }, kind: 'mobil' }, kind);
    assert.ok(sim.over); const at = sim.dist;
    assert.ok(sim.revive()); assert.equal(sim.dist, at); assert.equal(sim.cause, null);
    run(sim, at + 500, autopilot);
    assert.ok(!sim.over, `seed ${seed} ${sim.dist - at}`);
    sim.lose('crash', 'mobil'); assert.ok(!sim.revive()); assert.equal(sim.result().bangkit, Math.floor(at));
  }
});
test('hewan: tiap level lebih menguntungkan, tidak pernah mengubah lintasan atau jarak', () => {
  for (const pet of Object.keys(PET_SKILLS)) {
    const total = (petLevel) => { let sum = 0; for (let seed = 1; seed <= 6; seed++) { const s = new RunSim({ seed, pet, petLevel }); run(s, 2500, (x) => { autopilot(x); if (pet === 'monyet' && Math.floor(x.dist / 90) % 2) for (const i of x.items) if (i.s - x.dist < 12 && i.s > x.dist) i.taken = true; }); assert.ok(!s.over); sum += s.money; } return sum; };
    const v = [1, 3, 5].map(total);
    assert.ok(v[0] < v[1] && v[1] < v[2], `${pet} ${v}`);
    assert.ok(v[2] < v[0] * 1.6, `${pet} terlalu kuat ${v}`);
    for (let l = 1; l <= PET_LEVELS; l++) assert.ok(!/undefined|NaN|\[/.test(petSkill(pet, l).text(petSkill(pet, l))));
  }
});
test('stiker: satu tiap area, dobel diganti uang, lintasan tetap sama', () => {
  for (let seed = 1; seed <= 10; seed++) {
    const s = run(new RunSim({ seed }), 6000, autopilot);
    assert.ok(s.found.length >= 5, `seed ${seed}: ${s.found}`);
    assert.equal(new Set(s.found).size, s.found.length);
    const penuh = run(new RunSim({ seed, stickers: STICKERS.map((x) => x.id) }), 6000, autopilot);
    assert.deepEqual(penuh.found, []); assert.ok(penuh.money > s.money);
    assert.equal(penuh.dist.toFixed(3), s.dist.toFixed(3));
  }
});
