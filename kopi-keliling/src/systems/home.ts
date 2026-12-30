import { G } from './ctx'; import { D } from '../state/store'; import { KAV } from '../engine/collision'; import { pt } from '../world/village';
/** Tempat tinggal Egi: kontrakan, rumah Pak Haji Umar, atau rumah yang dibangun sendiri di kavling. */
export const tinggal = () => D().tinggal ?? 0; export const own = () => tinggal() > 0 || (D().up.rumah ?? 0) > 0;
/** Egi sedang di dalam rumah orang tuanya */ export const diOrtu = () => { const p = G.player?.pos; return !!p && p.x > 3013 && p.x < 3025 && p.z > 29.8 && p.z < 38.6; };
const off = (): [number, number] => tinggal() ? KAV[tinggal() - 1] : [0, 0];
/** titik di dalam rumah milik sendiri, digeser ke kavling bila Egi tinggal di sana */
export const rp4 = (n: string): [number, number, number, number] => { const p = pt(n), [x, z] = off(); return [p[0] + x, p[1], p[2] + z, p[3]]; };
export const at4 = (x: number, y: number, z: number, r = 0): [number, number, number, number] => { const [a, b] = off(); return [x + a, y, z + b, r]; };
