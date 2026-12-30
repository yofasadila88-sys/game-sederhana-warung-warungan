import { useLayoutEffect, useRef } from 'react';
/** Gerak tutup: saat panel dilepas React, salinannya memudar sebentar lalu dibuang. */
export function useBye<T extends HTMLElement>() {
  const r = useRef<T>(null);
  useLayoutEffect(() => { const el = r.current; return () => { const p = el?.parentElement; if (!el || !p) return; const c = el.cloneNode(true) as HTMLElement; c.removeAttribute('id'); c.querySelectorAll('[id]').forEach(x => x.removeAttribute('id')); c.setAttribute('aria-hidden', 'true'); c.inert = true; c.classList.add('bye'); p.appendChild(c); setTimeout(() => c.remove(), 210); }; }, []);
  return r;
}
