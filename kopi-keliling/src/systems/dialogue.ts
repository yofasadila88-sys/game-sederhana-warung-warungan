import { S, put } from '../state/store'; import { tr, type T3 } from '../data/i18n'; import { G } from './ctx'; import { NPCS } from '../data/npcs'; import { voice } from '../engine/audio';
/** Dialog kecil di bawah layar: say() menunggu tombol lanjut, ask() menunggu pilihan. */
let res: ((i: number) => void) | null = null;
export const nameOf = (id: string) => id === 'egi' ? 'Egi' : id === 'hp' ? 'HP' : NPCS[id]?.name ?? id;
function face(id: string) { const n = G.npcs?.get(id); if (n && !n.act?.startsWith('Shalat')) { n.lookAt = 6; } if (id === 'egi') G.egi.talk = 1.6; else if (n) n.talkT = 1.6; }
export function say(id: string, t: T3 | string, v?: Record<string, string | number>): Promise<void> { return new Promise(r => { face(id); voice(id, tr(t, v).length); res = () => r(); put({ dialog: { who: id, name: nameOf(id), role: NPCS[id] ? tr(NPCS[id].job) : undefined, text: tr(t, v) } }); }); }
export function ask(id: string, t: T3 | string, opts: (T3 | string)[], v?: Record<string, string | number>): Promise<number> { return new Promise(r => { face(id); res = r; put({ dialog: { who: id, name: nameOf(id), role: NPCS[id] ? tr(NPCS[id].job) : undefined, text: tr(t, v), opts: opts.map(o => tr(o, v)) } }); }); }
export function answer(i = 0) { const r = res; if (!r || !S().dialog) return; res = null; r(i); setTimeout(() => { if (!res && S().dialog) put({ dialog: null }); }, 0); }
export const endDialog = () => { if (!res) put({ dialog: null }); };
export const inDialog = () => !!S().dialog;
/* gelembung ucapan singkat di atas kepala NPC (tidak menghentikan permainan) */
export interface Bubble { id: string; text: string; t: number; k: string; } export const bubbles = new Map<string, Bubble>(); let ver = 0; export const bubVer = () => ver;
export function bark(id: string, t: T3 | string, dur = 3.2, k = '') { bubbles.set(id, { id, text: tr(t), t: dur, k }); ver++; const n = G.npcs?.get(id); if (n) { n.talkT = Math.min(1.5, dur); const d = G.player ? n.dist(G.player.pos.x, G.player.pos.z) : 9; if (d < 14) voice(id, tr(t).length, 1 - d / 16); } }
export function tickBubbles(dt: number) { for (const [k, b] of bubbles) if ((b.t -= dt) <= 0) { bubbles.delete(k); ver++; } }
export const clearBubbles = () => { bubbles.clear(); ver++; };
