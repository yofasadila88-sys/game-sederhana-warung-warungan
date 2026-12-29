import { createRoot } from 'react-dom/client';
import '@fontsource/lilita-one';
import '@fontsource-variable/nunito';
import './ui/style.css';
import App from './ui/App.jsx';

const root = createRoot(document.getElementById('root'));
root.render(<div className="boot"><h1>Si Kecil Run</h1><p>Menyiapkan desa…</p></div>);
// Font harus siap sebelum papan nama digambar ke tekstur; jeda memberi waktu layar muat tampil.
const fonts = Promise.all([document.fonts.load('40px "Lilita One"'), document.fonts.load('900 16px "Nunito Variable"')]).catch(() => {});
Promise.race([fonts, new Promise((r) => setTimeout(r, 2500))]).then(() => setTimeout(() => root.render(<App />), 60));
