import { useEffect, useRef } from 'react';
import { Icon, VERSI } from './bits.jsx';

const NAMA = 'YOFASADILA';

/** Lapisan teks film pembuka; gambarnya di render/pembuka.js. `film`: { step, top } atau step 'tunggu' sebelum disentuh. */
export function Pembuka({ film, onStart, onSkip }) {
  const { step, top } = film; const first = useRef(null);
  const keys = useRef(true); // tombol Lewati hanya difokuskan bila dimulai dari keyboard
  useEffect(() => { if (keys.current) first.current?.focus({ preventScroll: true }); }, [step === 'tunggu']);
  if (step === 'tunggu') return <button ref={first} className="film gate" onClick={(e) => { keys.current = e.detail === 0; onStart(); }}><span>Sentuh untuk mulai</span><small>{VERSI} · Yofasadila Studio 88</small></button>;
  const name = step === 'nama' || step === 'studio';
  return (
    <div className={`film on ${step}`}>
      <b className="pita" /><b className="pita" />
      {(name || step === 'pecah') && (
        <h1 aria-label="Yofasadila Studio 88" style={{ bottom: `${(1 - top) * 100}%` }}>
          <span className="nm" aria-hidden="true">{[...NAMA].map((c, i) => <i key={i} style={{ animationDelay: `${i * 0.055}s` }}>{c}</i>)}</span>
          <span className={`st ${step === 'nama' ? 'off' : ''}`} aria-hidden="true">STUDIO</span>
        </h1>
      )}
      {step === 'hentak' && <em className="flash" />}{step === 'pecah' && <em className="flash end" />}
      <button ref={first} className="skip" onClick={onSkip}>Lewati<Icon n="play" /></button>
    </div>
  );
}
