import { useBye } from './bye';
import { useEffect, useRef, useState } from 'react';
import { useStore } from '../state/store'; import { answer } from '../systems/dialogue'; import { PORT } from './portraits'; import { Ic } from './icons'; import { NPCS } from '../data/npcs'; import { sfx } from '../engine/audio';
/** Dialog kecil: avatar, nama, kalimat dengan efek ketik, pilihan jawaban, tombol lanjut. */
export function DialogBox() {
  const bye = useBye<HTMLDivElement>(); const d = useStore(s => s.dialog)!; const [n, setN] = useState(0), full = n >= d.text.length; useEffect(() => { setN(0); let i = 0; const t = setInterval(() => { i += 2; setN(i); if (i >= d.text.length) clearInterval(t); }, 26); return () => clearInterval(t); }, [d]);
  /* ketukan untuk mempercepat teks jangan sampai ikut memilih jawaban yang baru muncul di bawah jari */ const seen = useRef(0); useEffect(() => { seen.current = full ? performance.now() : Infinity; }, [full, d]);
  const next = () => { if (!full) setN(9999); else if (!d.opts) { sfx('klik'); answer(0); } }; useEffect(() => { const f = () => next(); document.addEventListener('dlg-next', f); return () => document.removeEventListener('dlg-next', f); });
  return <div className="dlg" ref={bye} onClick={next}><div className="dlg-a" style={{ borderColor: NPCS[d.who]?.color ?? '#ffc83d' }}>{PORT[d.who] ? <img src={PORT[d.who]} alt="" /> : <span>{d.name[0]}</span>}</div><div className="dlg-b"><header><b>{d.name}</b>{d.role && <small>{d.role}</small>}</header><p>{d.text.slice(0, n)}<span className="ghost">{d.text.slice(n)}</span></p>{d.opts && full && <div className="opts">{d.opts.map((o, i) => <button key={i} className="opt" onClick={e => { e.stopPropagation(); if (performance.now() - seen.current < 320) return; sfx('klik'); answer(i); }}><kbd>{i + 1}</kbd>{o}</button>)}</div>}</div>{!d.opts && <button className="dlg-n" aria-label="Lanjut" onClick={e => { e.stopPropagation(); next(); }}><Ic n="next" /></button>}</div>;
}
