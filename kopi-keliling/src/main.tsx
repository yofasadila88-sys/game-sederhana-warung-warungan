import '@fontsource/baloo-2/600.css'; import '@fontsource/baloo-2/700.css'; import '@fontsource/plus-jakarta-sans/500.css'; import '@fontsource/plus-jakarta-sans/600.css'; import '@fontsource/plus-jakarta-sans/700.css';
import { createRoot } from 'react-dom/client'; import { App } from './ui/App'; import './ui/style.css'; import './ui/hud.css';
import { back } from './systems/game'; import { S } from './state/store';
declare global { interface Window { /** jembatan versi PC dan Android */ KKSApp?: { quit(): void }; kksBack?: () => boolean } }
/** tombol kembali Android: true bila gim yang menanganinya */
window.kksBack = () => { if (!S().playing) return false; back(); return true; };
// versi website: simpan berkas gim supaya bisa dipasang dan dimainkan tanpa internet
if (import.meta.env.MODE === 'production' && !window.KKSApp && 'serviceWorker' in navigator && location.protocol.startsWith('http')) addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(() => { /* hosting tidak mendukung */ }); });
createRoot(document.getElementById('root')!).render(<App />);
