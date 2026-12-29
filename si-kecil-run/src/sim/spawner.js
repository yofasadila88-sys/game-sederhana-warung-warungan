import { laneX, LANE_W, OBSTACLES, MOVE_RANGE, PLAYER, POWERS, TOKEN } from './config.js';

export { mulberry32 } from './rng.js';

const JUMPS = ['barang', 'pagar', 'lubang', 'ayam'];
const BLOCKS = ['motor', 'mobil', 'gerobak', 'npc', 'barang', 'pagar'];

/**
 * Membuat rintangan per "baris". Tiap baris selalu punya satu jalur aman
 * (kosong, bisa dilompati, atau bisa di-slide) yang berjarak maksimal satu
 * jalur dari baris sebelumnya, sehingga lintasan selalu bisa diselesaikan.
 */
export class Spawner {
  constructor(rng, diff, areaOf = () => 'desa', plan = null, { noJump = false, token = false } = {}) {
    this.noJump = noJump; // aturan mingguan: jalur aman tidak pernah menuntut lompatan
    this.nextToken = token ? 30 : Infinity; // barang event; tidak memakai angka acak supaya lintasan tetap sama
    this.plan = plan; // jadwal kejutan, kendaraan, dan bos
    this.lastRide = -1; this.lastSticker = -1;
    this.areaOf = areaOf;
    this.rng = rng;
    this.diff = diff;
    this.nextS = 45;
    this.lane = 1;
    this.lastS = 8;
    this.rows = [];
    this.reserved = [0, 0, 0]; // jalur yang dilalui kendaraan bergerak
    this.nextPower = 160;
    this.nextPiggy = 260;
    this.id = 1;
  }

  pick(list) { return list[Math.floor(this.rng() * list.length)]; }

  fill(until, speedAt, obstacles, items) {
    while (this.nextS < until) this.row(this.nextS, speedAt(this.nextS), obstacles, items);
  }

  obstacle(out, kind, lane, s, extra) {
    const def = OBSTACLES[kind];
    const o = { id: this.id++, kind, lane, s0: s, s, x: laneX(lane), dir: 1, def, dead: false, ...extra };
    out.push(o);
    if (def.approach) this.reserved[lane] = s + MOVE_RANGE * def.approach + def.d + 3;
    return o;
  }

  item(out, type, s, x, y, rain = false) {
    out.push({ id: this.id++, type, s, x, y, taken: false, rain });
  }

  row(s, v, obstacles, items) {
    const r = this.rng;
    const hard = 1 - Math.exp(-s / 1400);
    const horor = this.areaOf(s) === 'horor';
    const prevLane = this.lane;
    const prevS = this.lastS;
    const zone = this.plan?.at(s)?.type ?? null;

    // jalur aman berikutnya
    const opts = [prevLane, prevLane - 1, prevLane + 1].filter((l) => l >= 0 && l <= 2);
    const lane = r() < 0.3 ? prevLane : this.pick(opts);
    let act = null;

    const crossing = !zone && s > 200 && r() < 0.1;
    if (zone === 'uang') {
      // jeda tanpa rintangan: uang berjatuhan di ketiga jalur
      for (let k = Math.max(prevS, this.plan.at(s).s0 - 4) + 2; k < s; k += 3.4) for (const l of [0, 1, 2]) this.item(items, r() < 0.12 ? this.noteKind() : 'koin', k, laneX(l), 0.75, true);
    } else if (zone === 'ayam') {
      for (const l of [0, 1, 2]) if (this.reserved[l] < s && !(this.noJump && l === lane)) this.obstacle(obstacles, 'ayam', l, s + (l === lane ? 0 : r() * 1.2 - 0.6), { dir: this.pick([-1, 1]) });
      if (this.reserved[lane] < s && !this.noJump) act = 'jump';
    } else if (zone === 'bos') {
      if (r() < 0.45 && this.reserved[lane] < s && !this.noJump) { act = 'jump'; this.obstacle(obstacles, 'lemparan', lane, s); }
      for (const l of [0, 1, 2]) if (l !== lane && this.reserved[l] < s - 2 && r() < 0.92) this.obstacle(obstacles, r() < 0.65 ? 'hantaman' : 'lemparan', l, s);
    } else if (crossing) {
      // NPC menyeberang: baris ini hanya berisi dia supaya tidak menembus benda lain
      const target = this.pick([0, 1, 2].filter((l) => l !== lane));
      this.obstacle(obstacles, 'npcJalan', target, s, { dir: target === 0 ? -1 : target === 2 ? 1 : this.pick([-1, 1]) });
    } else {
      if (r() < 0.38 + 0.25 * hard && this.reserved[lane] < s) {
        const kind = this.noJump || r() < 0.36 ? 'portal' : horor && r() < 0.5 ? 'tangan' : this.pick(JUMPS);
        act = OBSTACLES[kind].act;
        this.obstacle(obstacles, kind, lane, s, { dir: this.pick([-1, 1]) });
      }
      let placed = act ? 1 : 0;
      for (const l of [0, 1, 2]) {
        if (l === lane || this.reserved[l] > s - 2) continue;
        const p = placed === 0 ? 0.95 : 0.3 + this.diff.extra * (0.35 + 0.65 * hard);
        if (r() > p) continue;
        const moving = s > 120 && r() < 0.22 + 0.2 * hard;
        this.obstacle(obstacles, moving ? this.pick(['motorJalan', 'mobilJalan']) : horor && r() < 0.38 ? 'bangkit' : this.pick(BLOCKS), l, s);
        placed++;
      }
    }

    if (zone !== 'uang') this.money(items, prevLane, lane, prevS, s, v, act);

    const mid = (prevS + s) / 2;
    const ride = this.plan?.ride(s);
    if (ride && s > ride.s && ride.s > this.lastRide) {
      this.item(items, ride.type, mid, laneX(lane), 0.8);
      this.lastRide = ride.s;
    } else if (s > this.nextPower) {
      this.item(items, this.pick(POWERS), mid, laneX(lane), 0.9);
      this.nextPower = s + 260 + r() * 160;
    } else if (s > this.nextPiggy) {
      this.item(items, 'celengan', mid, laneX(lane), 0.7);
      this.nextPiggy = s + 380 + r() * 260;
    } else if (this.plan && s > this.plan.stiker(s).s && this.plan.stiker(s).s > this.lastSticker) {
      this.item(items, 'stiker', mid, laneX(lane), 1);
      this.lastSticker = this.plan.stiker(s).s;
    } else if (s > this.nextToken) {
      this.item(items, 'acara', mid, laneX(lane), 1);
      this.nextToken = s + TOKEN.every;
    }

    this.rows.push({ s, lane, act });
    this.lane = lane;
    this.lastS = s;
    const gapT = this.diff.gap0 + (this.diff.gap1 - this.diff.gap0) * hard;
    this.nextS = s + Math.max(15, v * gapT * (0.95 + r() * 0.25));
  }

  // Uang menandai jalur aman; di atas rintangan lompat ia mengikuti busur lompatan.
  money(items, from, to, s0, s1, v, act) {
    const r = this.rng;
    const arc = act === 'jump';
    const T = 0.367; // waktu menuju puncak lompatan
    const start = s0 + 3.5;
    const end = arc ? s1 - v * T : s1 + (act === 'slide' ? 1 : -1);
    const step = 1.9;
    if (r() < 0.82) {
      const n = Math.floor((end - start) / step);
      const note = r() < 0.4 ? Math.floor(r() * n) : -1;
      for (let i = 0; i < n; i++) {
        const s = start + i * step;
        const k = Math.min(1, Math.max(0, (s - start) / Math.max(4, v * 0.28)));
        const x = laneX(from) + (to - from) * LANE_W * k;
        this.item(items, i === note ? this.noteKind() : 'koin', s, x, act === 'slide' && s > s1 - 4 ? 0.4 : 0.75);
      }
    }
    if (arc) {
      for (let i = -2; i <= 2; i++) {
        const t = T + (i / 2) * T * 0.72;
        const y = PLAYER.jumpV * t - 0.5 * PLAYER.gravity * t * t;
        this.item(items, i === 0 ? this.noteKind() : 'koin', s1 + (t - T) * v, laneX(to), y + 0.7);
      }
    }
  }

  noteKind() {
    const q = this.rng();
    return q < 0.6 ? 'uang1' : q < 0.88 ? 'uang2' : 'uang5';
  }
}
