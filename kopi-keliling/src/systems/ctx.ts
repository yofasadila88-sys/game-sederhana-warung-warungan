import type { Fx } from '../engine/fx'; import type { Gfx } from '../engine/gfx'; import type { CamRig } from '../engine/camera'; import type { Char } from '../engine/char'; import type { Village } from '../world/village'; import type { Vehicle, Moto } from '../world/vehicle'; import type { Timur } from '../world/timur'; import type { Barat } from '../world/barat'; import type { Player } from './player'; import type { NpcSystem } from './npc';
/** Konteks bersama antarsistem. Setiap sistem tetap di berkasnya sendiri. */
export interface Ctx { gfx: Gfx; cam: CamRig; vil: Village; /** air, padi, dan kavling di timur */ tim: Timur; /** kawasan bisnis di barat */ bar: Barat; /** kota, industri, dan desa */ wil: import('../world/wilayah').Wilayah; veh: Vehicle; /** motor pribadi */ moto: Moto; egi: Char; player: Player; npcs: NpcSystem; fx: Fx; ready: boolean; }
export const G = {} as Ctx;
type H = (d?: any) => void; const hs: Record<string, H[]> = {};
/** Bus peristiwa: sistem saling memberi kabar tanpa saling mengimpor. */
export const on = (n: string, f: H) => { (hs[n] ??= []).push(f); }; export const emit = (n: string, d?: any) => { hs[n]?.forEach(f => { try { f(d); } catch (e) { console.error('peristiwa', n, e); } }); };
export const clamp = (x: number, a = 0, b = 100) => Math.max(a, Math.min(b, x)); export const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)]; export const sleep = (ms: number) => new Promise<void>(r => setTimeout(r, ms));
