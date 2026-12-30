// Penyimpan berkas versi website. VERSI dan BERKAS diisi scripts/situs.mjs; tanpa itu, skrip ini tidak menyimpan apa pun.
const VERSI = 'dev', BERKAS = [];
self.addEventListener('install', e => e.waitUntil((async () => { const c = await caches.open('kks-' + VERSI); for (let i = 0; i < BERKAS.length; i += 6) await Promise.all(BERKAS.slice(i, i + 6).map(f => c.add(new Request(f, { cache: 'no-cache' })))); await self.skipWaiting(); })()));
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('kks-') && k !== 'kks-' + VERSI) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || e.request.headers.has('range') || !BERKAS.length) return; const nav = e.request.mode === 'navigate';
  e.respondWith((async () => { const c = await caches.open('kks-' + VERSI), k = nav ? './index.html' : e.request; if (nav) { try { const r = await fetch(e.request); if (r.ok) return r; } catch { /* sedang tanpa internet */ } } return await c.match(k, { ignoreSearch: true }) ?? fetch(e.request); })());
});
