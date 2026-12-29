export const num = (n) => n.toLocaleString('id-ID');
export const rp = (n) => `Rp${num(n)}`;

const P = {
  coin: <><circle cx="12" cy="12" r="10" fill="#ffc021" stroke="#c97d06" strokeWidth="2" /><path d="M9.5 17V7h3.2a2.8 2.8 0 0 1 0 5.6H9.5m3.4 0L15.5 17" stroke="#8a5200" strokeWidth="2" /></>,
  gear: <><circle cx="12" cy="12" r="3.4" /><path d="M12 2.5v3m0 13v3M2.5 12h3m13 0h3M5.3 5.3l2.1 2.1m9.2 9.2 2.1 2.1m0-13.4-2.1 2.1m-9.2 9.2-2.1 2.1" /></>,
  full: <path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" />,
  small: <path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5" />,
  paw: <path d="M12 12.5c-3 0-5 2.6-5 4.8 0 2.4 2.6 2.4 5 2.4s5 0 5-2.4c0-2.2-2-4.8-5-4.8zM5.5 10.5v.3m13-.3v.3M9.3 6.3v.4m5.4-.4v.4" strokeWidth="3.6" />,
  chest: <path d="M3.5 11V9.5A4.5 4.5 0 0 1 8 5h8a4.5 4.5 0 0 1 4.5 4.5V11zm0 0h17v8.5h-17zM10.3 9.5h3.4v4.6h-3.4z" />,
  gift: <path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-2-5-7-4-5-1 1 1 3 1 5 1zm0 0c2-5 7-4 5-1-1 1-3 1-5 1z" />,
  ghost: <path d="M5 21V11a7 7 0 0 1 14 0v10l-3-2-2 2-2-2-2 2-2-2zM9.5 11v.5m5-.5v.5" />,
  share: <path d="M12 15V3m-4 4 4-4 4 4M5 12v8h14v-8" />,
  heart: <path d="M12 20 4.5 12.5a4.6 4.6 0 0 1 7.5-5 4.6 4.6 0 0 1 7.5 5z" fill="currentColor" />,
  horn: <path d="M12 3 2.5 20h19zM12 9v5m0 3v.3" />,
  wheel: <><circle cx="6" cy="16.5" r="3.5" /><circle cx="18" cy="16.5" r="3.5" /><path d="M6 16.5 10 9h5l3 7.5M10 9H7m8 0 1-3h2.5" /></>,
  week: <path d="M4 6h16v14H4zM4 10.5h16M8.5 3.5V7m7-3.5V7M12 13v3.5m0 0h2.5" />,
  star: <path d="m12 3 2.7 5.8 6.3.7-4.7 4.3 1.3 6.2-5.6-3.2L6.4 20l1.3-6.2L3 9.5l6.3-.7z" fill="currentColor" />,
  album: <path d="M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM5 18a2 2 0 0 1 2-2h12M12 7l.9 1.9 2.1.3-1.5 1.5.4 2.1-1.9-1-1.9 1 .4-2.1L9 9.2l2.1-.3z" strokeWidth="2.2" />,
  buka: <path d="M6 15l6-6 6 6" strokeWidth="3.4" />,
  play: <path d="M7 4.5v15l12.5-7.5z" fill="currentColor" />,
  pause: <path d="M8.5 5v14M15.5 5v14" strokeWidth="4" />,
  shirt: <path d="M8 4 3 7l2 4 2-1v10h10V10l2 1 2-4-5-3a4 4 0 0 1-8 0z" fill="currentColor" />,
  list: <path d="m4 6 1.5 1.5L8 5m-4 7 1.5 1.5L8 11m-4 7 1.5 1.5L8 17M12 6.5h8m-8 6h8m-8 6h8" />,
  cup: <path d="M7 4h10v6a5 5 0 0 1-10 0zm0 2H3.5c0 3 1.5 4.5 4 4.5M17 6h3.5c0 3-1.5 4.5-4 4.5M12 15v4m-4 1.5h8" />,
  again: <path d="M19 12a7 7 0 1 1-2.2-5.1M19 3.5V8h-4.5" />,
  home: <path d="M4 11.5 12 4l8 7.5M6.5 10v9.5h11V10" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  magnet: <path d="M6 4v8a6 6 0 0 0 12 0V4h-4v8a2 2 0 0 1-4 0V4zM6 8h4m4 0h4" />,
  dobel: <path d="m4 9 6 7m0-7-6 7M14 9a3 3 0 1 1 5 2l-5 5h6" />,
  perisai: <path d="M3.5 12a8.5 8.5 0 0 1 17 0zM12 12v6.5a2 2 0 0 0 4 0M12 3v1" />,
  lr: <path d="M8 7l-5 5 5 5M16 7l5 5-5 5M3 12h18" />,
  up: <path d="M12 21V4m-6 6 6-6 6 6" />,
  down: <path d="M12 3v17m-6-6 6 6 6-6" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
};
import { version } from '../../package.json';
/** Nomor versi; cukup diubah di package.json. */
export const VERSI = `Versi ${version.replace(/\.0$/, '')}`;

export const Icon = ({ n }) => <svg className="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{P[n]}</svg>;
export const Bar = ({ v, max }) => <div className="bar"><u style={{ width: `${Math.min(100, (v / max) * 100)}%` }} /></div>;
