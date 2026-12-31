import type { Wil } from './wilayah';
/** Taman Linggarjati (waterpark, danau, bukit kemah, gardu pandang) dan Pantai Gemati. Medan dihitung sekali menjadi peta ketinggian 1 meter. */
type P3 = [number, number, number]; type K4 = [number, number, number, number];
const deret = (a: number, b: number, s: number) => Array.from({ length: Math.floor((b - a) / s) + 1 }, (_, i) => a + i * s);
const ss = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, cam = (a: number, b: number, t: number) => a + (b - a) * t;
const bis = (x: number, z: number) => Math.sin(x * .071 + 1.3) * Math.cos(z * .083) * .5 + Math.sin(x * .19 + z * .13) * .3 + Math.sin(x * .031 - z * .047 + 2) * .6;
/** kolam dan danau: gabungan elips; air = tinggi permukaan, dalam = kedalaman dasar */
export interface Kolam { id: string; e: K4[]; air: number; dalam: number; /** kotak lurus alih-alih elips */ kotak?: boolean; /** pulau yang tidak bisa dilewati: x, z, jari-jari */ pulau?: P3[]; /** titik turun dan naik: x, z, arah masuk */ tangga: P3[]; dangkal?: boolean; alami?: boolean; }
export const KOLAM: Record<'wisata' | 'pantai', Kolam[]> = {
  wisata: [
    { id: 'utama', e: [[-18, -38, 15, 9], [-2, -31, 10, 7]], air: -.12, dalam: 1.35, tangga: [[-18, -28.3, Math.PI], [-1, -23.3, Math.PI], [-31, -31, Math.PI * .75]] },
    { id: 'anak', e: [[22, -27, 9, 7]], air: -.1, dalam: .42, dangkal: true, tangga: [] },
    { id: 'luncur', e: [[24, -48, 9.5, 9.5]], kotak: true, air: -.12, dalam: 1.25, tangga: [[14, -46, Math.PI / 2], [22, -57.8, 0]] },
    { id: 'danau', e: [[80, -34, 16, 13], [79, -48, 5, 8.6]], air: -.35, dalam: 1.7, alami: true, tangga: [] },
  ],
  pantai: [{ id: 'laut', e: [[-20, 57.5, 44, 19]], kotak: true, air: -1, dalam: 2, alami: true, tangga: [[-34, 36.5, 0], [-18, 36.5, 0], [0, 36.5, 0], [16, 36.5, 0]] }],
};
/** nilai < 1 berarti di dalam kolam */
export const dalamKolam = (k: Kolam, x: number, z: number, pinggir = 0) => { let m = 9; for (const [a, b, r, s] of k.e) m = Math.min(m, k.kotak ? Math.max(Math.abs(x - a) / (r - pinggir), Math.abs(z - b) / (s - pinggir)) : Math.hypot((x - a) / (r - pinggir), (z - b) / (s - pinggir))); return m; };
export const kolamDi = (w: 'wisata' | 'pantai', x: number, z: number, pinggir = 0) => KOLAM[w].find(k => dalamKolam(k, x, z, pinggir) < 1) ?? null;
/** jalan naik: titik x, z, tinggi */
export const NAIK: { w: 'wisata' | 'pantai'; lebar: number; m: string; p: P3[] }[] = [
  { w: 'wisata', lebar: 2.7, m: 'aspal2', p: [[-62, -3.6, 0], [-62, -14, 0], [-60, -24, .7], [-56, -33, 1.9], [-59, -43, 3.2], [-64, -52, 4.6], [-60, -62, 6], [-48, -69, 7], [-32, -72, 8], [-14, -76, 9.4], [4, -81, 10.6], [14, -84, 11]] },
  { w: 'wisata', lebar: 1.2, m: 'tegel_jalan', p: [[-6, -57, 0], [-8, -64, 2], [-2, -70, 5.2], [6, -74, 8.2], [17, -79.6, 11]] },
  { w: 'pantai', lebar: 2.4, m: 'aspal2', p: [[-72, 3.6, 0], [-72, 12, .3], [-78, 20, 2], [-84, 30, 4.8], [-82, 40, 7], [-88, 48, 8.6], [-94, 54, 9]] },
];
/** dataran untuk bangunan: x, z, setengah lebar, setengah panjang, tinggi, landai */
const RATA: Record<'wisata' | 'pantai', number[][]> = { wisata: [[-80, -40, 14, 11, 3, 7], [-78, -66, 14, 10, 6, 7], [20, -85, 14, 7, 11, 7]], pantai: [[-94, 56, 7, 6, 9, 7]] };
const jarakRuas = (x: number, z: number, P: P3[]) => { let d = 99, y = 0; for (let i = 1; i < P.length; i++) { const [a, b, c] = P[i - 1], [e, f, g] = P[i], L = (e - a) ** 2 + (f - b) ** 2, t = Math.max(0, Math.min(1, ((x - a) * (e - a) + (z - b) * (f - b)) / L)), q = Math.hypot(x - a - (e - a) * t, z - b - (f - b) * t); if (q < d) { d = q; y = cam(c, g, t); } } return [d, y]; };
/** titik halus sepanjang jalan naik */
export const halus = (P: P3[], n = 8): P3[] => { const Q = [P[0], ...P, P[P.length - 1]], o: P3[] = []; for (let i = 1; i < Q.length - 2; i++) for (let j = 0; j < n; j++) { const t = j / n, f = (k: 0 | 1 | 2) => .5 * (2 * Q[i][k] + (Q[i + 1][k] - Q[i - 1][k]) * t + (2 * Q[i - 1][k] - 5 * Q[i][k] + 4 * Q[i + 1][k] - Q[i + 2][k]) * t * t + (3 * Q[i][k] - Q[i - 1][k] - 3 * Q[i + 1][k] + Q[i + 2][k]) * t * t * t); o.push([f(0), f(1), f(2)]); } o.push(P[P.length - 1]); return o; };
const NH = NAIK.map(q => ({ ...q, p: halus(q.p) }));
const bentuk = { wisata: (x: number, z: number) => {
  let y = ss(-60, -98, z) * (13 + 3 * bis(x, z)) + ss(-48, -78, x) * ss(-12, -36, z) * 3.4 * (1 - ss(-60, -90, z)); /* luar batas */ y += ss(40, 95, z) * (16 + 9 * bis(x, z)) + ss(108, 165, Math.abs(x)) * ss(8, 34, Math.abs(z)) * (20 + 10 * bis(x, z)) + ss(-98, -160, z) * (24 + 12 * bis(x, z));
  /* tebing air terjun */ const k = ss(11, 7.5, Math.abs(x - 79)); y = Math.max(y, cam(y, 12.4, k * ss(-58.6, -61.2, z))); return Math.max(0, y); },
pantai: (x: number, z: number) => {
  let y = z < 18 ? 0 : -ss(18, 52, z) * 1.9 - ss(50, 130, z) * 7; const t = ss(-66, -90, x) * ss(8, 26, z); y = cam(y, 11 + 3 * bis(x, z), t * (1 - ss(66, 80, z))); y += ss(-34, -92, z) * (18 + 9 * bis(x, z)) + ss(108, 160, x) * ss(8, 30, -z) * 16 + ss(-108, -160, x) * ss(8, 30, Math.abs(z)) * (1 - ss(66, 84, z)) * (12 + 8 * bis(x, z)); return y; } };
function persis(w: 'wisata' | 'pantai', x: number, z: number) {
  let y = bentuk[w](x, z); for (const [a, b, hx, hz, h, l] of RATA[w]) { const d = Math.hypot(Math.max(0, Math.abs(x - a) - hx), Math.max(0, Math.abs(z - b) - hz)); if (d < l) y = cam(h, y, ss(0, l, d)); }
  for (const q of NH) if (q.w === w) { const [d, h] = jarakRuas(x, z, q.p), t = q.lebar > 2 ? 7 : 3; if (d < q.lebar + t) y = cam(h, y, ss(q.lebar + .5, q.lebar + t, d)); } return y;
}
/* peta ketinggian */
export const PETAK = { wisata: [-124, -114, 249, 168], pantai: [-124, -50, 249, 134] } as const; const peta: Partial<Record<'wisata' | 'pantai', Float32Array>> = {};
const siap = (w: 'wisata' | 'pantai') => peta[w] ??= (() => { const [X, Z, W, H] = PETAK[w], a = new Float32Array(W * H); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) a[j * W + i] = persis(w, X + i, Z + j); return a; })();
/** tinggi tanah tanpa cekungan kolam */
export function tanahDi(w: 'wisata' | 'pantai', x: number, z: number) { const [X, Z, W, H] = PETAK[w], a = siap(w), u = x - X, v = z - Z; if (u < 0 || v < 0 || u >= W - 1 || v >= H - 1) return persis(w, x, z); const i = u | 0, j = v | 0, p = u - i, q = v - j, k = j * W + i; /* sama dengan segitiga pada jaring */ return p + q <= 1 ? a[k] + (a[k + 1] - a[k]) * p + (a[k + W] - a[k]) * q : a[k + W + 1] + (a[k + W] - a[k + W + 1]) * (1 - p) + (a[k + 1] - a[k + W + 1]) * (1 - q); }
export const medanDi = (w: 'wisata' | 'pantai', x: number, z: number) => { const y = tanahDi(w, x, z); if (w === 'pantai') return y; const k = kolamDi(w, x, z); if (!k) return y; const d = dalamKolam(k, x, z); return k.alami ? -k.dalam * ss(1, .8, d) : -k.dalam; };
type T5 = [string, string, number, number, number]; const T = (r: string, k: string, x: number, z: number, a: number): T5 => [r, k, x, z, a];
export const WISATA: Wil = {
  id: 'wisata', kit: ['kit6'], alam: true, n: ['Taman Linggarjati', 'Taman Linggarjati', 'Linggarjati Nature Park'], ox: 5000, b: [-110, -98, 110, 40], hw: 4, tr: 2.6, H: [[0, -110, 110]], V: [],
  taruh: [T('gerbang', 'gerbang6', 0, -11, 0), T('tembok', 'tembok6', -19, -9.6, 0), T('tembok2', 'tembok6', 24, -9.6, 0), T('menara', 'menara6', 46, -42, 0), T('jamur', 'jamur6', 22, -27, 0), T('resto6', 'resto6', -33, -19, 2), T('kafe6', 'kafe6', 11, -17, 2), T('bilas', 'bilas6', 40, -20, 2), T('musala6', 'musala6', -41, -44, 1), T('kantor6', 'kantor6', -15, -17.4, 2), T('hati', 'hati6', 6, -59, 0),
    ...[[-36, -53, 0], [-6, -50, 0], [4, -46, 0], [58, -26, 1], [62, -50, 1], [98, -34, 3]].map(([x, z, r], i) => T('gz' + i, 'gazebo6', x, z, r)), ...[[-10, -48.6], [-22, -49.2], [-34, -30.4], [11, -36.6], [31, -36.6], [10, -40], [10, -52], [30, -60.6], [18, -60.6]].map(([x, z], i) => T('py' + i, i % 2 ? 'payung6b' : 'payung6', x, z, 0)),
    T('bianglala', 'bianglala6', -25, -58, 0), T('kora', 'kora6', 62, -18, 2), T('komidi', 'komidi6', 60, -62, 0), T('dermaga', 'dermaga6', 63, -36, 1), T('tebing', 'tebing6', 79, -57.2, 0),
    ...[['tenda6', -88, -46], ['tenda6b', -80, -48], ['tenda6c', -72, -46], ['tenda6b', -90, -36], ['tenda6', -70, -35]].map(([k, x, z], i) => T('tenda' + i, k as string, x as number, z as number, 0)), T('api', 'api6', -80, -38, 0), T('villa0', 'villa6', -86, -68, 0), T('villa1', 'villa6', -72, -68, 0), T('gardu', 'gardu6', 24, -85, 0),
    T('hotel', 'hotel6', -70, 23, 2), T('oleh', 'oleh6', 60, 16, 2), ...[[-9, -9.4], [9.6, -9.4], [38, -10], [70, -12], [84, -12], [96, -14], [66, -22], [-46, -12], [-8, -60], [14, -60], [-34, 11], [44, 11]].map(([x, z], i) => T('bg' + i, 'bunga6' + 'abc'[i % 3], x, z, 0))],
  salin: [], paving: [[-46, -61, 54, -6.6], [54, -62, 66, -6.6], [-44, 6.6, 46, 36], [-84, 6.6, -56, 16], [50, 6.6, 70, 12]], rumput: [],
  pohon: [...[[-44, -58], [-38, -60], [-44, -24], [-24, -14.4], [32, -14.6], [52, -14], [34, -62], [46, -56], [-14, -61], [70, -16], [92, -18], [102, -26], [102, -44], [96, -54], [-66, 34], [-90, 14], [-96, 30], [76, 12], [90, 16], [84, 30], [100, 32], [-50, 30], [50, 32], [66, 32]].map(([x, z], i): [string, number, number, number] => [['pohon_a', 'pohon_b', 'pohon_c'][i % 3], x, z, .9 + i % 4 * .08]), ...[[64, -8.6], [88, -9], [-32, 34], [30, 34]].map(([x, z]): [string, number, number, number] => ['kelapa', x, z, 1]), ...[[-94, -28], [-68, -28], [-98, -44], [-96, -60], [-62, -74], [-92, -78], [-40, -66], [-24, -80], [36, -78], [12, -88], [40, -88], [52, -74], [-52, -84], [-72, -86], [-8, -86], [100, -72], [58, -84]].map(([x, z], i): [string, number, number, number] => [['pohon_a', 'pohon_b', 'pohon_c'][i % 3], x, z, 1.1 + i % 3 * .12])],
  lampu: [...deret(-100, 100, 16).filter(x => Math.abs(x) > 8 && Math.abs(x + 62) > 5).map((x, i): [number, number, number] => i % 2 ? [x, -4.6, 0] : [x, 4.6, Math.PI]), [-26, -26, 0], [8, -22, 0], [-4, -45, 0], [36, -34, Math.PI / 2], [12, -56, 0], [56, -34, Math.PI / 2], [-30, 21, Math.PI], [0, 21, Math.PI], [30, 21, Math.PI], [-66, -44, Math.PI / 2], [-79, -56, 0]],
  bangku: [[-14, -26.6, Math.PI], [4, -21.6, Math.PI], [22, -18.4, Math.PI], [68, -52, Math.PI / 2 + .001], [94, -20, 0]], datang: [-100, 5.6, Math.PI / 2], pergi: [[-107, 0, -Math.PI / 2], [107, 0, Math.PI / 2]], ujung: [[-108, 5.6], [108, 5.6], [-108, -5.6], [40, 34], [-40, 34], [0, 34]],
  parkir: [['bus3', -40, 26, 0], ['avanza', -22, 15, 2], ['brio', -10.8, 15, 2], ['hiace', 3.2, 15, 2], ['xpander', 11.6, 15, 2]], lalin: [[0, ['avanza', 'bus3', 'angkot', 'brio', 'xpander', 'hiace']]], larang: [[0, 8, 200], [0, -8, 200]],
  bay: [...[-33.2, -30.4, -27.6, -24.8, -19.2, -16.4, -13.6, -8, -5.2, .4, 6, 8.8, 14.4, 17.2].map((x): [number, number, number] => [x, 15, Math.PI]), ...deret(-33.2, 20, 2.8).map((x): [number, number, number] => [x, 27, 0]), ...deret(24, 40, 1.2).map((x): [number, number, number, 'motor'] => [x, 15, Math.PI, 'motor']), [-40, 26, 0, 'bus'], [28, 27, 0, 'bus'], [34, 27, 0, 'bus'], [-68, -57, Math.PI / 2], [10, -88, Math.PI / 2], [14, -90.6, Math.PI / 2]],
};
export const PANTAI: Wil = {
  id: 'pantai', kit: ['kit7'], alam: true, n: ['Pantai Gemati', 'Basisir Gemati', 'Gemati Beach'], ox: 6000, b: [-110, -34, 110, 78], hw: 4, tr: 2.6, H: [[0, -110, 110]], V: [],
  taruh: [T('gapura7', 'gapura7', -10, 9.4, 0), T('loketp', 'loket7', -20, 10, 2), T('sea1', 'sea1', 14, 16, 0), T('sea2', 'sea2', 27, 16, 0), T('sea3', 'sea3', 40, 16, 0), T('kopip', 'kafe6', 0, 16, 0), T('tpi', 'tpi7', 78, 17, 0), T('dermagap', 'dermaga7', 66, 30, 0), T('jagap', 'jagapantai7', -8, 29, 0), T('ketapang', 'ketapang7', -30, 24, 0), T('bilasp', 'bilas6', -46, 14, 0), T('musalap', 'musala6', 54, 15, 0),
    T('hotelp', 'hotel6', -58, -19, 0), T('villap0', 'villa7', -34, -18, 0), T('villap1', 'villa7', -21, -18, 0), ...[-50, -42, -24, -16, 6, 14, 22].map((x, i) => T('pp' + i, i % 2 ? 'payung6b' : 'payung6', x, 30.4 + i % 2, 0)), ...[[-56, 24, 0], [-38, 26, 0], [34, 26, 0], [46, 26, 0]].map(([x, z, r], i) => T('gzp' + i, 'gazebo6', x, z, r))],
  salin: [], paving: [[-64, 6.6, 92, 12], [-48, -30, -8, -6.6], [-8, -32, 50, -6.6], [-72, -12, -44, -6.6]], rumput: [],
  pohon: [...[-62, -54, -26, -14, 7, 20.5, 33.5, 48, 60].map((x, i): [string, number, number, number] => ['kelapa', x, 21.6 + i % 3 * 1.4, 1 + i % 3 * .12]), ...[[94, 10], [98, 24], [-66, -30], [-46, -31], [-14, -30], [54, -14], [62, -26], [74, -14], [86, -24], [98, -14], [-84, -14], [-96, -24], [-100, -10], [-78, -26]].map(([x, z], i): [string, number, number, number] => [i % 3 ? 'pohon_b' : 'kelapa', x, z, 1]), ...[[-76, 30], [-92, 34], [-98, 42], [-100, 60], [-78, 46], [-86, 60], [-90, 22], [-104, 26], [-74, 54], [-104, 50], [-96, 14]].map(([x, z], i): [string, number, number, number] => [['pohon_a', 'pohon_c', 'pohon_b'][i % 3], x, z, 1.1 + i % 3 * .1])],
  lampu: [...deret(-100, 100, 16).filter(x => Math.abs(x + 72) > 5).map((x, i): [number, number, number] => i % 2 ? [x, -4.6, 0] : [x, 4.6, Math.PI]), [-36, 13, 0], [7, 12.4, 0], [33.4, 12.4, 0], [47, 13, 0], [-28, -9, 0], [10, -19, 0], [34, -19, 0]],
  bangku: [[-28, 12.6, 0], [-54, 12.6, 0], [92, 13, 0]], datang: [-100, 5.6, Math.PI / 2], pergi: [[-107, 0, -Math.PI / 2], [107, 0, Math.PI / 2]], ujung: [[-108, 5.6], [108, 5.6], [-108, -5.6], [108, -5.6], [46, -28], [0, -28]],
  parkir: [['bus3', 46, -21, 0], ['avanza', 1.4, -11, 0], ['brio', 12.6, -11, 0], ['truk_box', 95, 17, 0]], lalin: [[0, ['brio', 'angkot', 'avanza', 'truk_box', 'xpander', 'bus3']]], larang: [[0, 8, 200], [0, -8, 200]],
  bay: [...[-4.2, -1.4, 4.2, 7, 9.8, 15.4, 18.2].map((x): [number, number, number] => [x, -11, 0]), ...deret(-4.2, 20, 2.8).map((x): [number, number, number] => [x, -24, Math.PI]), ...deret(23, 38, 1.2).map((x): [number, number, number, 'motor'] => [x, -11, 0, 'motor']), [46, -21, 0, 'bus'], [40, -21, 0, 'bus'], [-41, -14, 0], [-14, -14, 0], [-88, 56, Math.PI / 2]],
};
/** loket: masuk hanya dengan tiket; pagar mengelilingi taman */
export const PAGAR: Record<'wisata' | 'pantai', K4[]> = { wisata: [[-46, -11, -7.7, -11], [7.7, -11, 106, -11], [-46, -56, -46, -11], [106, -56, 106, -11]], pantai: [[-64, 12.6, -48.5, 12.6]] };
