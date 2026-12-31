import { G } from './ctx'; import { D } from '../state/store'; import { KAV } from '../engine/collision'; import { pt, PT } from '../world/village';
/** Tempat tinggal Egi: kontrakan, rumah Pak Haji Umar, atau rumah yang dibangun sendiri di kavling. */
export const tinggal = () => D().tinggal ?? 0; export const own = () => tinggal() > 0 || (D().up.rumah ?? 0) > 0;
/** Egi sedang di dalam rumah orang tuanya */ export const diOrtu = () => { const p = G.player?.pos; return !!p && p.x > 3013 && p.x < 3025 && p.z > 29.8 && p.z < 38.6; };
const off = (): [number, number] => tinggal() ? KAV[tinggal() - 1] : [0, 0];
/** titik di dalam rumah milik sendiri, digeser ke kavling bila Egi tinggal di sana */
export const rp4 = (n: string): [number, number, number, number] => { const p = pt(n), [x, z] = off(); return [p[0] + x, p[1], p[2] + z, p[3]]; };
export const at4 = (x: number, y: number, z: number, r = 0): [number, number, number, number] => { const [a, b] = off(); return [x + a, y, z + b, r]; };

/* ---------- kamar sewaan: vila dan penginapan ---------- */
const KAMAR = ['villa0', 'villa1', 'hotel', 'villap0', 'villap1', 'hotelp'];
/** kamar sewaan tempat Egi berada; kasurnya dipakai sebagai kasur Egi selama di dalam */
export const tamu = (): string | null => { const p = G.player?.pos; if (!p || p.x < 4800) return null; for (const k of KAMAR) { const q = PT[k + '_kasur']; if (q && Math.hypot(q[0] - p.x, q[2] - p.z) < 5.2) return k; } return null; };
export const kasurTamu = (k: string): [number, number, number, number] => { const [x, y, z, r] = pt(k + '_kasur'), a = .86, b = -.12; return [x + Math.cos(r) * a + Math.sin(r) * b, y, z - Math.sin(r) * a + Math.cos(r) * b, r + Math.PI / 2]; };
