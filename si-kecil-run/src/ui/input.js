const KEYS = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', Space: 'up', ArrowDown: 'down', KeyS: 'down' };
const MIN = 22; // px sebelum gerakan dianggap swipe

export function bindInput(el, { onAction, onPause }) {
  const key = (e) => {
    if (e.target instanceof HTMLInputElement && e.code !== 'Escape') return; // sedang mengetik nama
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === 'Escape' || e.code === 'KeyP') { if (!e.repeat) onPause(); return; }
    const a = KEYS[e.code];
    if (a && onAction(a, e.repeat)) e.preventDefault();
  };
  let id = null; let x = 0; let y = 0;
  const down = (e) => { if (id !== null) return; id = e.pointerId; x = e.clientX; y = e.clientY; };
  const move = (e) => {
    if (e.pointerId !== id) return;
    const dx = e.clientX - x; const dy = e.clientY - y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < MIN) return;
    onAction(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
    // satu usapan = satu aksi; angkat jari untuk aksi berikutnya
    id = -1;
  };
  const up = () => { id = null; };
  addEventListener('keydown', key);
  el.addEventListener('pointerdown', down);
  addEventListener('pointermove', move);
  addEventListener('pointerup', up);
  addEventListener('pointercancel', up);
  return () => {
    removeEventListener('keydown', key); el.removeEventListener('pointerdown', down);
    removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
  };
}
