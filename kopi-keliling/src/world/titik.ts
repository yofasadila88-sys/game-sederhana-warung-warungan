import { SAWAH } from '../engine/collision';
/** titik berdiri di pematang tengah, di tepi petak sawah i */
export const tepiSawah = (i: number): [number, number] => { const [x0, z0, x1, z1] = SAWAH[i]; return [i % 2 ? x0 + 1.4 : x1 - 1.4, z0 < 15 ? z1 + .7 : z0 - .7]; };
