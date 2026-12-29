import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: './', // path relatif: bisa di-host di subfolder mana pun
  assetsInclude: ['**/*.bin'], // model karakter
  plugins: [react()],
  build: { chunkSizeWarningLimit: 900 },
});
