import {
  PLAYER as P, DIFFICULTY, OBSTACLES, MONEY, MOVE_RANGE, laneX,
  COMBO_STEP, COMBO_MAX, COMBO_HOLD, MILESTONE, AREAS, areaAt, RISE, CHASE, DROP,
  RIDES, RIDE, SLIPPERY, BOSS_PRIZE, ABILITIES, petSkill, STICKER_DUPE, RULES, TOKEN, REVIVE,
} from './config.js';
import { Spawner } from './spawner.js';
import { mulberry32 } from './rng.js';
import { Plan } from './plan.js';
import { drawSticker } from '../state/stiker.js';

const SUB = 1 / 120;
export const VIEW_AHEAD = 175;

/** Logika murni satu kali lari: tanpa Three.js/DOM sehingga bisa dites di Node. */
export class RunSim {
  constructor({ seed = 1, difficulty = 'normal', power = { magnet: 6, dobel: 8, perisai: 8 }, bonus = 0, area = 'desa', ability = null, pet = null, petLevel = 1, stickers = [], rule = null, acara = null } = {}) {
    this.rule = RULES[rule] ?? {}; // aturan tantangan mingguan
    this.revivedAt = null; // jarak saat bangkit
    this.pet = petSkill(pet, petLevel); // hanya memengaruhi uang
    this.petT = 0;
    this.owned = new Set(stickers); this.found = []; // stiker baru di lari ini
    this.nextEgg = this.pet.egg ?? Infinity;
    this.hold = COMBO_HOLD * (this.pet.hold ?? 1);
    this.can = ABILITIES[ability] ?? {}; // kemampuan karakter; tidak pernah mengubah lintasan
    this.startArea = area;
    this.area = area;
    this.diff = DIFFICULTY[difficulty];
    this.power = { ...power, magnet: power.magnet * (this.can.magnet ?? 1) };
    this.bonus = bonus;
    this.plan = new Plan(seed, area);
    this.spawner = new Spawner(mulberry32(seed), this.diff, (s) => areaAt(area, s), this.plan, { noJump: this.rule.noJump, token: !!acara });
    this.zone = null; // kejutan yang sedang berlangsung
    this.boss = null; // { area, s0, s1, lead }
    this.ride = null; // { type, t, max }
    this.boost = 1;
    this.lives = this.can.lives ?? 0;
    this.obstacles = [];
    this.items = [];
    this.events = [];
    this.time = 0;
    this.dist = 0;
    this.speed = this.speedAt(0);
    this.money = 0;
    this.score = 0;
    this.combo = 0;
    this.comboT = 0;
    this.nextMilestone = MILESTONE;
    this.active = { magnet: 0, dobel: 0, perisai: 0 };
    this.count = { koin: 0, notes: 0, jumps: 0, slides: 0, powers: 0, maxMult: 1, bosses: 0, rams: 0, acara: 0 };
    this.chase = null; // null = tidak dikejar
    this.over = false;
    this.cause = null;
    this.p = {
      lane: 1, prevLane: 1, x: 0, y: 0, vy: 0, grounded: true,
      slideT: 0, jumpBuf: 0, slideQueued: false, stumbleT: 0, safeT: 0, doubled: false,
    };
    if (this.can.umbrella) this.umbrella();
    this.populate();
  }

  speedAt = (s) => (this.diff.v0 + (this.diff.v1 - this.diff.v0) * (1 - Math.exp(-Math.max(0, s) / 1500))) * (this.rule.speed ?? 1);

  get comboMult() { return Math.max(this.can.floor ?? 1, Math.min(COMBO_MAX, 1 + Math.floor(this.combo / COMBO_STEP))); }
  get mult() { return this.comboMult * (this.active.dobel > 0 ? 2 : 1); }

  emit(type, data) { this.events.push({ type, ...data }); }
  drain() { const e = this.events; this.events = []; return e; }

  // ---- kontrol ----
  move(dir) {
    const p = this.p;
    if (this.over) return;
    const to = p.lane + dir;
    if (to < 0 || to > 2) return;
    p.prevLane = p.lane;
    p.lane = to;
    this.emit('lane', { dir });
  }
  jump() { if (!this.over && !this.rule.noJump) this.p.jumpBuf = P.jumpBuffer; }
  slide() {
    const p = this.p;
    if (this.over || this.ride) return;
    if (p.grounded) this.beginSlide();
    else { p.vy = Math.min(p.vy, P.dropV); p.slideQueued = true; }
  }
  beginSlide() {
    this.p.slideT = P.slideTime;
    this.p.slideQueued = false;
    this.count.slides++;
    this.emit('slide');
  }

  step(dt) {
    if (this.over) return;
    const n = Math.max(1, Math.ceil(dt / SUB - 1e-6));
    for (let i = 0; i < n && !this.over; i++) this.sub(dt / n);
    this.populate();
  }

  sub(dt) {
    const p = this.p;
    this.time += dt;
    this.boost += ((this.ride ? RIDES[this.ride.type].speed : 1) - this.boost) * Math.min(1, dt * 4);
    this.speed = this.speedAt(this.dist) * this.boost * (p.stumbleT > P.stumbleTime - 0.6 ? 0.7 : 1);
    const ds = this.speed * dt;
    this.dist += ds;
    this.score += ds * this.mult * this.diff.reward;

    p.stumbleT = Math.max(0, p.stumbleT - dt * (p.stumbleT < P.stumbleTime - 0.6 ? this.can.recover ?? 1 : 1));
    p.safeT = Math.max(0, p.safeT - dt);
    for (const k in this.active) {
      if (this.active[k] > 0 && (this.active[k] -= dt) <= 0) { this.active[k] = 0; this.emit('powerEnd', { power: k }); }
    }
    if (this.ride && (this.ride.t -= dt) <= 0) { this.ride = null; p.safeT = RIDE.safe; this.emit('rideEnd'); }
    if (this.combo > 0 && !this.can.calm && (this.comboT -= dt) <= 0) {
      this.combo = Math.max(0, (this.comboMult - 2) * COMBO_STEP);
      this.comboT = this.hold;
    }
    if (this.dist >= this.nextEgg) {
      this.nextEgg += this.pet.egg;
      this.emit('egg', { value: this.pay(this.pet.value) });
    }
    if (this.dist >= this.nextMilestone) {
      const m = this.nextMilestone;
      const value = this.pay(Math.min(25000, (m / MILESTONE) * 2500) * (this.can.milestone ?? 1), false);
      this.nextMilestone += MILESTONE;
      this.emit('milestone', { dist: m, value });
    }

    const area = areaAt(this.startArea, this.dist);
    if (area !== this.area) { this.area = area; this.emit('area', { area }); if (this.can.umbrella) this.umbrella(); }
    this.special();
    this.haunt(dt);

    // gerak samping
    const prevX = p.x;
    const tx = laneX(p.lane);
    const dx = tx - p.x;
    p.x += Math.sign(dx) * Math.min(Math.abs(dx), (this.zone === 'licin' && !this.ride ? SLIPPERY : P.laneSpeed) * dt);

    // lompat / slide / gravitasi
    if (p.jumpBuf > 0) {
      p.jumpBuf -= dt;
      if (p.grounded) {
        p.vy = P.jumpV; p.grounded = false; p.slideT = 0; p.jumpBuf = 0; p.slideQueued = false;
        this.count.jumps++;
        this.emit('jump');
      } else if (this.can.double && !p.doubled) {
        p.vy = P.jumpV * 0.9; p.doubled = true; p.jumpBuf = 0; p.slideQueued = false;
        this.count.jumps++;
        this.emit('jump', { double: true });
      }
    }
    if (p.slideT > 0) p.slideT = Math.max(0, p.slideT - dt);
    const prevY = p.y;
    if (!p.grounded) { p.vy -= P.gravity * dt; p.y += p.vy * dt; }

    this.moveObstacles();
    const floor = this.collide(prevX, prevY);
    if (this.over) return;

    if (p.vy <= 0 && p.y <= floor) {
      if (!p.grounded) {
        this.emit('land');
        if (p.slideQueued) this.beginSlide();
      }
      p.y = floor; p.vy = 0; p.grounded = true; p.doubled = false;
    } else if (p.grounded && p.y > floor + 0.01) {
      p.grounded = false; p.vy = 0; // berlari melewati tepi atap/tumpukan
    }
    this.collect(dt);
  }

  moveObstacles() {
    for (const o of this.obstacles) {
      const { approach, cross, rise, drop } = o.def;
      if (drop) o.drop = Math.min(1, Math.max(0, (DROP.from - (o.s0 - this.dist) / this.speedAt(o.s0)) / (DROP.from - DROP.to)));
      if (rise) {
        const t = (o.s0 - this.dist) / this.speedAt(o.s0);
        const k = Math.min(1, Math.max(0, (RISE.from - t) / (RISE.from - RISE.to)));
        if (k > 0 && !o.rise) this.emit('rise', { x: o.x, ahead: o.s0 - this.dist, kind: o.kind });
        o.rise = k;
      }
      if (!approach && !cross) continue;
      // Posisi adalah fungsi jarak pemain: tepat di s0 saat pemain tiba, jadi selalu adil.
      const rel = Math.min(MOVE_RANGE, o.s0 - this.dist);
      if (approach) o.s = o.s0 + rel * approach;
      if (cross) o.x = laneX(o.lane) + o.dir * rel * cross;
    }
  }

  umbrella() {
    this.active.perisai = this.power.perisai;
    this.emit('power', { power: 'perisai', x: this.p.x, y: 1 });
  }

  /** Kejutan dan bos yang berlaku di jarak ini. */
  special() {
    const z = this.plan.at(this.dist);
    const type = z && z.type !== 'bos' ? z.type : this.rule.wet ? 'licin' : null;
    if (type !== this.zone) {
      this.zone = type;
      this.emit('zone', { zone: type, area: this.area });
    }
    const lead = this.speedAt(this.dist) * DROP.from; // jarak bos di depan pemain
    if (!this.boss) {
      const b = this.plan.at(this.dist + lead);
      if (b?.type === 'bos') { this.boss = { area: b.area, s0: b.s0, s1: b.s1, lead }; this.emit('boss', { area: b.area }); }
    } else {
      this.boss.lead = lead;
      if (this.dist >= this.boss.s1) {
        const { area } = this.boss;
        this.boss = null;
        this.count.bosses++;
        this.emit('bossWin', { area, value: this.pay(BOSS_PRIZE, false) });
      }
    }
  }

  haunt(dt) {
    const on = (this.area === 'horor' || !!this.rule.chase) && this.dist > CHASE.from;
    const max = this.rule.creepMax ?? CHASE.creepMax;
    if (on && this.chase === null) { this.chase = CHASE.start; this.emit('chase'); } else if (!on && this.chase !== null) {
      this.chase = null;
      this.emit('escape', { value: this.pay(CHASE.prize, false) });
    }
    if (this.chase !== null && !this.boss && this.chase < max) this.chase = Math.min(max, this.chase + CHASE.creep * dt);
  }
  repel(k) { if (this.chase !== null) this.chase = Math.max(0, this.chase - k); }

  /** Mengembalikan tinggi pijakan; memicu crash/stumble/fall bila menabrak. */
  collide(prevX, prevY) {
    const p = this.p;
    const h = p.slideT > 0 ? P.slideHeight : P.height;
    let floor = 0;
    for (const o of this.obstacles) {
      if (o.dead) continue;
      const d = o.def;
      const dz = Math.abs(o.s - this.dist);
      if (this.ride) {
        if (!d.hole && dz <= d.d / 2 + 1.1 && Math.abs(o.x - p.x) < d.w / 2 + RIDES[this.ride.type].halfW) this.ram(o);
        continue;
      }
      if (dz > d.d / 2 + P.halfD) continue;
      const dx = Math.abs(o.x - p.x);
      if (d.hole) {
        if (p.y <= 0.02 && p.vy <= 0 && dz < d.d / 2 - 0.1 && dx < d.w / 2 - 0.05) this.hit(o, 'fall');
        if (this.over) return 0;
        continue;
      }
      if (dx >= d.w / 2 + P.halfW) continue;
      if (d.y0 === 0 && p.vy <= 0 && prevY >= d.y1 - 0.14) { floor = Math.max(floor, d.y1); continue; }
      if (p.y >= d.y1 || p.y + h <= d.y0) continue;
      const side = Math.abs(p.x - laneX(p.lane)) > 0.02 && Math.abs(o.x - prevX) >= d.w / 2 + P.halfW;
      this.hit(o, side ? 'side' : 'crash');
      if (this.over) return 0;
    }
    return floor;
  }

  ram(o) {
    o.dead = true;
    this.count.rams++;
    this.repel(CHASE.money);
    this.emit('ram', { id: o.id, x: o.x, kind: o.kind, value: this.pay(RIDE.ram) });
  }

  /** Kemampuan Tahan Banting: menggagalkan satu kekalahan. */
  survive(o) {
    if (this.lives <= 0) return false;
    this.lives--;
    this.p.safeT = 1.4;
    if (o && !o.def.hole) o.dead = true;
    if (this.chase !== null) this.chase = Math.min(this.chase, 0.5);
    this.emit('survive', { x: this.p.x });
    return true;
  }

  hit(o, how) {
    const p = this.p;
    if (p.safeT > 0) return;
    if (this.active.perisai > 0) {
      this.active.perisai = 0;
      p.safeT = 1;
      o.dead = !o.def.hole;
      this.emit('shield', { x: o.x, kind: o.kind });
      return;
    }
    if (how === 'side' && p.stumbleT <= 0 && !this.rule.fragile) {
      // senggolan samping pertama: terpental kembali, belum kalah
      [p.lane, p.prevLane] = [p.prevLane, p.lane];
      p.stumbleT = P.stumbleTime;
      if (!this.can.calm) this.combo = 0;
      if (this.chase !== null && (this.chase += CHASE.stumble) >= 1 && !this.survive(null)) { this.lose('caught', 'kuntilanak'); return; }
      this.emit('stumble');
      return;
    }
    if (this.survive(o)) return;
    this.lose(how === 'fall' ? 'fall' : how === 'side' && this.chase !== null ? 'caught' : 'crash', o.kind);
  }
  /** Bangkit di tempat jatuh: jalan di depan dibersihkan supaya pemain sempat bersiap. */
  revive() {
    if (!this.over || this.revivedAt !== null) return false;
    const p = this.p;
    this.over = false; this.cause = null; this.revivedAt = Math.floor(this.dist);
    for (const o of this.obstacles) if (o.s - this.dist < REVIVE.clear) o.dead = true;
    Object.assign(p, { prevLane: p.lane, y: 0, vy: 0, grounded: true, slideT: 0, jumpBuf: 0, slideQueued: false, stumbleT: 0, safeT: REVIVE.safe, doubled: false });
    if (this.chase !== null) this.chase = Math.min(this.chase, CHASE.start);
    this.boost = 0.6;
    return true;
  }
  lose(cause, kind) {
    this.over = true;
    this.cause = cause;
    this.emit('over', { cause, kind });
  }

  pay(base, multiplied = true) {
    const pet = multiplied && this.comboMult >= 3 ? 1 + (this.pet.boost ?? 0) : 1;
    const v = Math.round((base * pet * (multiplied ? this.mult : 1) * this.diff.reward * AREAS[this.area].reward * (1 + this.bonus)) / 5) * 5;
    this.money += v;
    return v;
  }

  /** Hewan mengejar satu uang yang tidak akan terambil sendiri oleh pemain. */
  fetch(dt) {
    if (!this.pet.fetch || (this.petT -= dt) > 0) return;
    const it = this.items.find((i) => !i.taken && !i.pull && this.pet.fetch.includes(i.type) && i.s - this.dist > 0 && i.s - this.dist < (this.pet.near ?? 5) && Math.abs(i.x - laneX(this.p.lane)) > 0.8);
    if (!it) return;
    it.pull = true;
    this.petT = this.pet.every;
    this.emit('fetch', { x: it.x, ahead: it.s - this.dist });
  }

  collect(dt) {
    const p = this.p;
    const cy = p.y + (p.slideT > 0 ? 0.4 : 0.75);
    const magnet = this.active.magnet > 0;
    const reach = this.ride ? 1.3 : 0.8;
    this.fetch(dt);
    for (const it of this.items) {
      if (it.taken) continue;
      let ds = it.s - this.dist;
      if (ds > 14) continue;
      const isMoney = it.type in MONEY;
      if ((it.pull || (magnet && isMoney)) && ds > -1) {
        const k = 1 - Math.exp(-11 * dt);
        it.s += (this.dist + 0.3 - it.s) * k;
        it.x += (p.x - it.x) * k;
        it.y += (cy - it.y) * k;
        ds = it.s - this.dist;
      }
      if (Math.abs(ds) > 0.6 || Math.abs(it.x - p.x) > reach || Math.abs(it.y - cy) > 0.95) continue;
      it.taken = true;
      if (isMoney) {
        this.combo++;
        if (!it.pull) this.repel(CHASE.money);
        this.comboT = this.hold;
        this.count.maxMult = Math.max(this.count.maxMult, this.mult);
        if (it.type === 'koin') this.count.koin++; else this.count.notes++;
        const value = this.pay(MONEY[it.type].value * (it.pull ? 1 + (this.pet.extra ?? 0) : 1) * (it.type === 'koin' ? 1 : this.can.notes ?? 1));
        this.score += 10 * this.mult;
        this.emit('money', { item: it.type, value, x: it.x, y: it.y });
      } else if (it.type === 'acara') { // hanya uang dan misi, tidak menyentuh multiplier atau pengejar
        this.count.acara++;
        this.emit('token', { value: this.pay(TOKEN.value), x: it.x, y: it.y });
      } else if (it.type === 'stiker') {
        const { a, b, area } = this.plan.stiker(it.s);
        const st = drawSticker(area, this.owned, a, b); const fresh = !this.owned.has(st.id);
        if (fresh) { this.owned.add(st.id); this.found.push(st.id); }
        this.emit('sticker', { name: st.name, rare: st.rare, fresh, value: fresh ? 0 : this.pay(STICKER_DUPE, false), x: it.x, y: it.y });
      } else if (it.type in RIDES) {
        const max = RIDE.time * (this.can.ride ?? 1);
        this.ride = { type: it.type, t: max, max };
        p.slideT = 0; p.slideQueued = false; p.stumbleT = 0;
        this.emit('ride', { ride: it.type });
      } else {
        this.active[it.type] = this.power[it.type];
        this.count.powers++;
        this.repel(CHASE.power);
        this.emit('power', { power: it.type, x: it.x, y: it.y });
      }
    }
  }

  populate() {
    this.spawner.fill(this.dist + VIEW_AHEAD, this.speedAt, this.obstacles, this.items);
    const back = this.dist - 12;
    if (this.obstacles.length && this.obstacles[0].s0 < back) this.obstacles = this.obstacles.filter((o) => o.s0 >= back);
    if (this.items.length && (this.items[0].taken || this.items[0].s < back)) this.items = this.items.filter((i) => !i.taken && i.s >= back);
    const rows = this.spawner.rows;
    while (rows.length && rows[0].s < back) rows.shift();
  }

  result() {
    return {
      money: this.money, dist: Math.floor(this.dist), score: Math.floor(this.score),
      ...this.count, cause: this.cause, bangkit: this.revivedAt, stiker: this.found,
    };
  }
}

/** Pilot otomatis yang mengikuti jalur aman; dipakai untuk membuktikan lintasan selalu bisa dilewati. */
export function autopilot(sim) {
  const row = sim.spawner.rows.find((r) => r.s > sim.dist - 1.2);
  if (!row) return;
  const passed = sim.spawner.rows.filter((r) => r.s <= sim.dist - 1.2).pop();
  const p = sim.p;
  const busy = passed && sim.dist - passed.s < 2.6; // tunggu bodi kendaraan panjang lewat
  if (!busy && p.lane !== row.lane) sim.move(Math.sign(row.lane - p.lane));
  const t = (row.s - sim.dist) / sim.speed;
  if (row.act === 'jump' && row.done !== 1 && t < 0.37) { sim.jump(); row.done = 1; }
  if (row.act === 'slide' && row.done !== 1 && t < 0.3) { sim.slide(); row.done = 1; }
}
