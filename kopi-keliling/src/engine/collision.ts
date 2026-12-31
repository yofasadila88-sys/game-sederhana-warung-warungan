import world from '../data/world.json';
/** Kolisi lingkaran vs kotak (AABB) dan tinggi lantai. */
export interface Box { x0: number; z0: number; x1: number; z1: number; y0: number; y1: number; off?: boolean; id?: string; soft?: boolean; }
export const boxes: Box[] = (world.colliders as number[][]).map(([x0, z0, x1, z1, y0, y1]) => ({ x0, z0, x1, z1, y0, y1 }));
const floors = world.floors as number[][];
export const addBox = (b: Box) => { boxes.push(b); return b; };
export const addFloor = (f: number[]) => { floors.push(f); return f; }; export const dropFloor = (f: number[]) => { const i = floors.indexOf(f); if (i >= 0) floors.splice(i, 1); };
/** petak sawah yang lebih rendah dari jalan */
export const SAWAH: [number, number, number, number][] = [[38.6, 12.2, 49.6, 18.6], [51, 12.2, 62, 18.6], [38.6, 20, 49.6, 26.4], [51, 20, 62, 26.4]];
/** medan berbukit wilayah yang sedang dikunjungi */ let medan: ((x: number, z: number) => number) | null = null; export const setMedan = (f: typeof medan) => { medan = f; };
export function floorY(x: number, z: number) { let y = medan && x > 500 ? medan(x, z) : 0; if (x > 38 && z > 12) for (const s of SAWAH) if (x > s[0] && x < s[2] && z > s[1] && z < s[3]) y = -.13; for (const f of floors) if (x >= f[0] && x <= f[2] && z >= f[1] && z <= f[3] && f[4] > y) y = f[4]; return y; }
/** dorong keluar dari kotak; mengembalikan posisi baru */
export function resolve(x: number, z: number, r: number, y: number, ignore?: Box): [number, number, boolean] {
  let hit = false; for (let it = 0; it < 3; it++) { let any = false; for (const b of boxes) { if (b.off || b === ignore || b.y1 < y + .28 || b.y0 > y + 1.6) continue; if (x < b.x0 - r || x > b.x1 + r || z < b.z0 - r || z > b.z1 + r) continue; const cx = Math.max(b.x0, Math.min(x, b.x1)), cz = Math.max(b.z0, Math.min(z, b.z1)); let dx = x - cx, dz = z - cz; const d = Math.hypot(dx, dz); if (d >= r) continue; hit = any = true; if (d > 1e-5) { x = cx + dx / d * r; z = cz + dz / d * r; } else { const l = x - b.x0, rr = b.x1 - x, n = z - b.z0, s = b.z1 - z, m = Math.min(l, rr, n, s); if (m === l) x = b.x0 - r; else if (m === rr) x = b.x1 + r; else if (m === n) z = b.z0 - r; else z = b.z1 + r; } } if (!any) break; } return [x, z, hit];
}
/** jarak bebas sinar kamera (0..max) terhadap dinding */
export function rayDist(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, max: number) {
  let best = max; for (const b of boxes) { if (b.off || b.soft || b.y1 - b.y0 < .55 && b.y1 < 2) continue; if (b.y1 < 1.3) continue; let t0 = 0, t1 = best; const e = .12; const s = (o: number, d: number, a: number, c: number) => { if (Math.abs(d) < 1e-6) return o > a && o < c; const i = 1 / d; let p = (a - o) * i, q = (c - o) * i; if (p > q) [p, q] = [q, p]; t0 = Math.max(t0, p); t1 = Math.min(t1, q); return t0 <= t1; }; if (s(ox, dx, b.x0 - e, b.x1 + e) && s(oz, dz, b.z0 - e, b.z1 + e) && s(oy, dy, b.y0 - e, b.y1 + e) && t0 > .001) best = Math.min(best, t0); } return best;
}
/** ruangan: [x0,z0,x1,z1,langit-langit,nama] */
export const ROOMS: { b: number[]; ceil: number; id: string }[] = [
  { id: 'mandi', b: [-16, -8, -13, -1.5], ceil: 3.1 }, { id: 'kamar', b: [-13, -8, -8.5, -1.5], ceil: 3.1 }, { id: 'dapur', b: [-8.5, -8, -5, -1.5], ceil: 3.1 },
  { id: 'masjid', b: [7, -21, 18, -8.9], ceil: 4.5 }, { id: 'toko', b: [-17, 11, -7, 19], ceil: 3.45 }, { id: 'bengkel', b: [13, 11.5, 22, 18], ceil: 3.25 }, { id: 'rumahku', b: [24.4, -9.5, 34.4, -2.1], ceil: 3.1 }];
/** pergeseran rumah di kavling terhadap rumah asli */
/** titik tengah kavling: dua di timur kampung, satu di Pusat Kota, satu di Desa Dayeuhluhur */ export const KAVP: [number, number, ('kota' | 'desa')?][] = [[66.5, -17.5], [80, -17.5], [1080, 31, 'kota'], [2938, 31, 'desa']];
export const KAV: [number, number][] = KAVP.map(([x, z]) => [x - 29.4, z + 5]);
export const roomAt = (x: number, z: number) => ROOMS.find(r => x > r.b[0] && x < r.b[2] && z > r.b[1] && z < r.b[3]) ?? null;

/** di dalam rumah, kamera tidak boleh keluar menembus lubang jendela: jarak sampai dinding luar rumah */
export function shellExit(id: string, x: number, z: number, dx: number, dz: number) { const k = id.startsWith('rumahku') ? KAV[+id.slice(7) - 1] ?? [0, 0] : null, h = k ? [24.55 + k[0], -9.35 + k[1], 34.25 + k[0], -2.25 + k[1]] : id === 'kamar' || id === 'dapur' || id === 'mandi' ? [-15.85, -7.85, -5.15, -1.65] : id.startsWith('k_') ? ROOMS.find(r => r.id === id)!.b : null; if (!h) return 99; const f = (o: number, d: number, a: number, b: number) => d > 1e-6 ? (b - o) / d : d < -1e-6 ? (a - o) / d : 99; return Math.max(0, Math.min(f(x, dx, h[0], h[2]), f(z, dz, h[1], h[3]))); }
