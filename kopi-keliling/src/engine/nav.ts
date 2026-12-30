import { boxes, floorY } from './collision';
/** A* pada petak 0,25 m untuk NPC. */
const C = .25, X0 = -44, Z0 = -24, W = 352, H = 190; const cost = new Uint8Array(W * H); // 0 = terhalang
const ix = (x: number) => Math.max(0, Math.min(W - 1, Math.floor((x - X0) / C))), iz = (z: number) => Math.max(0, Math.min(H - 1, Math.floor((z - Z0) / C)));
const paved = [[-44, 3, 44, 9], [-16, -.8, 5, 3], [5, -9, 20, 3], [-27.4, -11.2, -2.6, -10], [-27.4, -15, -25.4, -10], [-4.8, -14.7, -2.4, -13.3], [-3.4, -22, 1.5, -18], [-4, 8, 10.5, 20], [-18, 8, 23, 10.8], [-2.4, -19, 2.4, 3], [24.5, -1, 34, 3], [-20.6, -.6, -17.7, 3], [20.6, -.6, 23.7, 3], [24, -14, 31, -10.6]];
export function buildNav() {
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = X0 + (i + .5) * C, z = Z0 + (j + .5) * C; cost[j * W + i] = paved.some(p => x > p[0] && x < p[2] && z > p[1] && z < p[3]) ? 1 : 3; }
  const R = .24; for (const b of boxes) { if (b.soft || b.id === 'portal') continue; const y = floorY((b.x0 + b.x1) / 2, (b.z0 + b.z1) / 2); if (b.y1 < y + .28 || b.y0 > y + 1.6) continue; for (let j = iz(b.z0 - R); j <= iz(b.z1 + R); j++) for (let i = ix(b.x0 - R); i <= ix(b.x1 + R); i++) { const x = X0 + (i + .5) * C, z = Z0 + (j + .5) * C; if (x > b.x0 - R && x < b.x1 + R && z > b.z0 - R && z < b.z1 + R) cost[j * W + i] = 0; } }
}
const g = new Float32Array(W * H), from = new Int32Array(W * H), st = new Uint32Array(W * H); let gen = 0;
function near(x: number, z: number) { const i = ix(x), j = iz(z); if (cost[j * W + i]) return j * W + i; for (let r = 1; r < 14; r++) for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { if (Math.max(Math.abs(a), Math.abs(b)) !== r) continue; const p = i + a, q = j + b; if (p >= 0 && q >= 0 && p < W && q < H && cost[q * W + p]) return q * W + p; } return j * W + i; }
function clear(ax: number, az: number, bx: number, bz: number) { const d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d / (C * .5)); const c0 = cost[iz(az) * W + ix(ax)]; for (let k = 0; k <= n; k++) { const c = cost[iz(az + (bz - az) * k / n) * W + ix(ax + (bx - ax) * k / n)]; if (!c || c > Math.max(1, c0)) return false; } return true; }
export function findPath(ax: number, az: number, bx: number, bz: number): [number, number][] {
  const s = near(ax, az), e = near(bx, bz), ex = e % W, ez = (e / W) | 0; gen++; const heap: number[] = [], hf: number[] = [];
  const push = (n: number, f: number) => { let i = heap.length; heap.push(n); hf.push(f); while (i > 0) { const p = (i - 1) >> 1; if (hf[p] <= f) break; heap[i] = heap[p]; hf[i] = hf[p]; i = p; } heap[i] = n; hf[i] = f; };
  const pop = () => { const r = heap[0], ln = heap.pop()!, lf = hf.pop()!; const m = heap.length; if (m) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= m) break; if (c + 1 < m && hf[c + 1] < hf[c]) c++; if (hf[c] >= lf) break; heap[i] = heap[c]; hf[i] = hf[c]; i = c; } heap[i] = ln; hf[i] = lf; } return r; };
  g[s] = 0; st[s] = gen; from[s] = -1; push(s, 0); let ok = false, it = 0; const done = new Set<number>();
  while (heap.length && it++ < 60000) { const c = pop(); if (c === e) { ok = true; break; } if (done.has(c)) continue; done.add(c); const cx = c % W, cz = (c / W) | 0; for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dz) continue; const nx = cx + dx, nz = cz + dz; if (nx < 0 || nz < 0 || nx >= W || nz >= H) continue; const n = nz * W + nx, w = cost[n]; if (!w) continue; if (dx && dz && (!cost[cz * W + nx] || !cost[nz * W + cx])) continue; const ng = g[c] + (dx && dz ? 1.414 : 1) * w; if (st[n] === gen && g[n] <= ng) continue; st[n] = gen; g[n] = ng; from[n] = c; push(n, ng + Math.hypot(nx - ex, nz - ez)); } }
  if (!ok) return [[bx, bz]]; const raw: [number, number][] = []; for (let c = e; c !== -1; c = from[c]) raw.push([X0 + (c % W + .5) * C, Z0 + (((c / W) | 0) + .5) * C]); raw.reverse(); raw[raw.length - 1] = [bx, bz];
  const out: [number, number][] = []; let i = 0; while (i < raw.length - 1) { let j = Math.min(raw.length - 1, i + 60); while (j > i + 1 && !clear(raw[i][0], raw[i][1], raw[j][0], raw[j][1])) j--; out.push(raw[j]); i = j; } return out;
}
