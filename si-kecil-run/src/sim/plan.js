import { AREA_LEN, SURPRISE, areaAt } from './config.js';
import { mulberry32 } from './rng.js';

/**
 * Jadwal istimewa tiap area: dua kejutan, satu kendaraan, satu bos.
 * Hanya bergantung pada benih dan jarak, jadi sama persis untuk semua pemain di link tantangan.
 */
export class Plan {
  constructor(seed, start) { this.seed = seed; this.start = start; this.areas = new Map(); }

  area(n) {
    if (this.areas.has(n)) return this.areas.get(n);
    const r = mulberry32((this.seed ^ Math.imul(n + 1, 0x9e3779b1)) >>> 0);
    const base = n * AREA_LEN; const id = areaAt(this.start, base);
    const pool = Object.keys(SURPRISE).filter((k) => !SURPRISE[k].only || SURPRISE[k].only.includes(id));
    const zone = (from) => { const [type] = pool.splice(Math.floor(r() * pool.length), 1); return { type, area: id, s0: from, s1: from + SURPRISE[type].len }; };
    const p = {
      zones: [zone(base + 130 + r() * 60), zone(base + 450 + r() * 80), { type: 'bos', area: id, s0: base + AREA_LEN - 300, s1: base + AREA_LEN - 30 }],
      ride: { type: r() < 0.5 ? 'odong' : 'bebek', s: base + 330 + r() * 50 },
    };
    p.stiker = { s: base + 240 + r() * 430, a: r(), b: r(), area: id }; // satu stiker tiap area; ditarik terakhir supaya jadwal lain tidak bergeser
    this.areas.set(n, p);
    return p;
  }

  /** Zona istimewa pada jarak s, atau null. */
  at(s) { return s < 0 ? null : this.area(Math.floor(s / AREA_LEN)).zones.find((z) => s >= z.s0 && s < z.s1) ?? null; }
  stiker(s) { return this.area(Math.floor(Math.max(0, s) / AREA_LEN)).stiker; }
  ride(s) { return this.area(Math.floor(Math.max(0, s) / AREA_LEN)).ride; }
}
