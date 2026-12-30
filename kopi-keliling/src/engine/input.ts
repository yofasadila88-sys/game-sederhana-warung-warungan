import { S, put } from '../state/store';
/** Masukan keyboard, mouse, dan sentuh. UI sentuh menulis ke `joy`, `run`, dst. */
export const inp = { joy: { x: 0, y: 0 }, run: false, jump: false, yaw: 0, pitch: 0, zoom: 0, keys: new Set<string>(), act: false, back: false, gas: 0, rem: 0 };
type Fn = () => void; const on: Record<string, Fn> = {}; export const bindKey = (k: string, f: Fn) => { on[k] = f; };
export function initInput(el: HTMLElement) {
  const typing = () => /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName ?? '');
  addEventListener('keydown', e => { if (typing()) return; if (['Space', 'ArrowUp', 'ArrowDown', 'Tab'].includes(e.code)) e.preventDefault(); if (!e.repeat) on[e.code]?.(); inp.keys.add(e.code); if (S().touch && /^(Key|Arrow)/.test(e.code)) put({ touch: false }); });
  addEventListener('keyup', e => inp.keys.delete(e.code)); addEventListener('blur', () => { inp.keys.clear(); inp.joy.x = inp.joy.y = 0; inp.run = false; inp.gas = inp.rem = 0; });
  let id = -1, lx = 0, ly = 0; const pts = new Map<number, [number, number]>(); let pd = 0;
  el.addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && !S().touch) put({ touch: true }); pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2) { const [a, b] = [...pts.values()]; pd = Math.hypot(a[0] - b[0], a[1] - b[1]); } id = e.pointerId; lx = e.clientX; ly = e.clientY; try { el.setPointerCapture(e.pointerId); } catch { /* pointer sudah lepas */ } });
  el.addEventListener('pointermove', e => { if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); inp.zoom += (pd - d) * .012; pd = d; lx = e.clientX; ly = e.clientY; return; } if (e.pointerId !== id) return; const k = (e.pointerType === 'touch' ? .0062 : .0045) * S().set.cam; inp.yaw -= (e.clientX - lx) * k; inp.pitch += (e.clientY - ly) * k; lx = e.clientX; ly = e.clientY; });
  const up = (e: PointerEvent) => { pts.delete(e.pointerId); if (e.pointerId === id) { id = [...pts.keys()][0] ?? -1; const p = pts.get(id); if (p) [lx, ly] = p; } }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  el.addEventListener('wheel', e => { inp.zoom += Math.sign(e.deltaY) * .35; }, { passive: true }); el.addEventListener('contextmenu', e => e.preventDefault());
}
/** arah gerak: x kanan, y maju (−1..1) */
export function axis(): [number, number] {
  const k = inp.keys; let x = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0), y = (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0) - (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0); if (!x && !y) { const c = S().set.ctl, f = (a: number) => Math.sign(a) * Math.min(1, Math.abs(a) * c); x = f(inp.joy.x); y = f(inp.joy.y); } const l = Math.hypot(x, y); return l > 1 ? [x / l, y / l] : [x, y];
}
/** kendali kendaraan: [setir, gas/rem]. Di layar sentuh joystick hanya menyetir; laju diatur tombol Gas dan Rem. */
export function kendali(): [number, number, boolean] {
  const k = inp.keys, x = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0) || Math.max(-1, Math.min(1, inp.joy.x * S().set.ctl));
  const rem = !!inp.rem || k.has('KeyS') || k.has('ArrowDown'), gas = !!inp.gas || k.has('KeyW') || k.has('ArrowUp'); return [x, rem ? -1 : gas ? 1 : 0, rem];
}
export const running = () => inp.run || inp.keys.has('ShiftLeft') || inp.keys.has('ShiftRight');
