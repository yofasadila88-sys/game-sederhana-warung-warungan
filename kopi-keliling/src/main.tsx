import '@fontsource/baloo-2/600.css'; import '@fontsource/baloo-2/700.css'; import '@fontsource/plus-jakarta-sans/500.css'; import '@fontsource/plus-jakarta-sans/600.css'; import '@fontsource/plus-jakarta-sans/700.css';
import { createRoot } from 'react-dom/client'; import { App } from './ui/App'; import './ui/style.css'; import './ui/hud.css';
createRoot(document.getElementById('root')!).render(<App />);
