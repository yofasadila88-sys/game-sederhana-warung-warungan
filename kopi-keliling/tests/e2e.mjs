// Uji asap build produksi: npm run build && npm test
// Butuh Playwright (npm i -g playwright). Argumen opsional: pc | hp
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { preview } from 'vite';
const { chromium } = createRequire(import.meta.url)('playwright');
const only = process.argv[2];
mkdirSync('tests/shots', { recursive: true });
const srv = await preview({ preview: { port: only === 'hp' ? 4174 : 4173, strictPort: false }, logLevel: 'error' });
const url = srv.resolvedUrls.local[0] + '?uji';
const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let gagal = 0;
const ok = (nama, syarat, info = '') => { console.log((syarat ? 'OK    ' : 'GAGAL ') + nama + (info !== '' ? ' · ' + info : '')); if (!syarat) gagal++; };

async function mulai(ctx, set) {
  const c = await br.newContext(ctx), p = await c.newPage(), err = [];
  p.on('pageerror', e => err.push(e.message));
  p.on('console', m => { if (m.type() === 'error') err.push(m.text()); });
  await p.addInitScript(s => { localStorage.kks_settings ??= JSON.stringify(s); }, set);
  await p.goto(url);
  await p.click('#mulai', { timeout: 60000 });
  return { c, p, err };
}
const pos = p => p.evaluate(() => { const q = KKS.G.player.pos; return [q.x, q.z]; });
const jarak = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const low = { gfx: 'low', res: .7, shadow: 0 };
/** buang adegan bangun tidur dan percakapan pembuka, lalu taruh Egi di jalan */
async function keJalan(p) {
  /* kalimat pembuka muncul sesaat setelah adegan bangun: tunggu sampai kalimat itu ditutup lalu tenang 1,5 detik */ for (let i = 0, sepi = 0, bicara = false; i < 120 && sepi < (bicara ? 6 : 48); i++) { bicara ||= await p.evaluate(() => !!KKS.S().dialog); if (!await p.evaluate(() => KKS.S().busy || !!KKS.S().dialog)) { sepi++; await p.waitForTimeout(250); continue; } sepi = 0; await p.evaluate(() => { if (KKS.S().dialog) KKS.answer(0); else KKS.skipScene(); }); await p.waitForTimeout(250); }
  await p.evaluate(() => { KKS.G.player.spawn(0, 6, 1.57); KKS.G.cam.snap(0, 0, 6, 4.71); }); await p.waitForTimeout(400);
}

async function pc() {
  const { c, p, err } = await mulai({ viewport: { width: 1280, height: 720 } }, low);
  for (let i = 1; i <= 3; i++) {
    await p.waitForFunction(n => KKS.S().intro?.n === n, i, { timeout: 30000 }); await p.waitForTimeout(1500);
    await p.screenshot({ path: `tests/shots/pc-sinema${i}.png` }); ok('sinematik ' + i, true);
    await p.getByRole('button', { name: /SKIP|LEWATI/i }).first().click();
  }
  await p.waitForSelector('#m-new'); await p.waitForTimeout(900); ok('menu utama', await p.locator('#m-new').isVisible());
  await p.screenshot({ path: 'tests/shots/pc-menu.png' });
  await p.click('#m-new'); await p.waitForTimeout(400); ok('pilihan mode', await p.locator('#mode-bebas').isVisible()); await p.click('#mode-cerita'); await p.waitForTimeout(400); await p.locator('.slot').first().click();
  await p.waitForFunction(() => KKS.S().playing, null, { timeout: 30000 }); ok('permainan baru', true); await keJalan(p);
  const a = await pos(p); await p.keyboard.down('w'); await p.waitForTimeout(1500); await p.keyboard.up('w'); const b = await pos(p); ok('WASD menggerakkan Egi', jarak(a, b) > .5, jarak(a, b).toFixed(2) + ' m');
  await p.screenshot({ path: 'tests/shots/pc-main.png' });
  const uang = await p.evaluate(() => { KKS.D().money = 123456; KKS.autosave(true); return KKS.D().money; }); const s = await pos(p);
  await p.reload(); await p.click('#mulai', { timeout: 60000 }); await p.waitForTimeout(400); await p.evaluate(() => KKS.skipAll());
  await p.waitForSelector('#m-cont'); await p.waitForTimeout(900); await p.click('#m-cont'); await p.waitForFunction(() => KKS.S().playing); await p.waitForTimeout(400);
  ok('simpanan utuh setelah refresh', await p.evaluate(() => KKS.D().money) === uang && jarak(s, await pos(p)) < .5);
  ok('tanpa error (PC)', !err.length, err.slice(0, 3).join(' | ')); await c.close();
}
const APPS = 'chat telepon kontak kamera galeri keuangan transfer pinjaman tabungan toko bahan harian inventori upgrade kebun usaha prestasi ibadah misi peta kalender catatan info atur'.split(' ');
async function hp() {
  const { c, p, err } = await mulai({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }, low);
  await p.waitForTimeout(400); await p.evaluate(() => KKS.skipAll()); await p.waitForSelector('#m-new'); await p.waitForTimeout(900); await p.screenshot({ path: 'tests/shots/hp-menu.png' });
  await p.tap('#m-new'); await p.waitForTimeout(400); await p.tap('#mode-cerita'); await p.waitForTimeout(400); await p.locator('.slot').first().tap(); await p.waitForFunction(() => KKS.S().playing, null, { timeout: 30000 }); await keJalan(p);
  const cdp = await c.newCDPSession(p), t = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
  const a = await pos(p); await t('touchStart', [{ x: 74, y: 320, id: 1 }]); for (let y = 310; y >= 270; y -= 10) await t('touchMove', [{ x: 74, y, id: 1 }]); /* menunggu jarak, bukan waktu: mesin uji tanpa GPU hanya ~6 gambar/detik */ await p.waitForFunction(a => { const q = KKS.G.player.pos; return Math.hypot(q.x - a[0], q.z - a[1]) > .55; }, await p.evaluate(() => { const q = KKS.G.player.pos; return [q.x, q.z]; }), { timeout: 6000 }).catch(() => {});
  const yaw = await p.evaluate(() => KKS.G.cam.yaw); await t('touchStart', [{ x: 74, y: 270, id: 1 }, { x: 560, y: 120, id: 2 }]); for (let x = 570; x <= 650; x += 20) await t('touchMove', [{ x: 74, y: 270, id: 1 }, { x, y: 120, id: 2 }]);
  await p.waitForTimeout(200); await t('touchEnd', []);
  const b = await pos(p); ok('joystick sentuh', jarak(a, b) > .5, jarak(a, b).toFixed(2) + ' m'); ok('geser kamera sambil berjalan', Math.abs(await p.evaluate(() => KKS.G.cam.yaw) - yaw) > .05);
  await p.waitForTimeout(600); const d = await pos(p); await p.waitForTimeout(500); ok('berhenti saat joystick dilepas', jarak(d, await pos(p)) < .05);
  await p.screenshot({ path: 'tests/shots/hp-main.png' });
  await p.evaluate(() => KKS.put({ phone: true, app: null })); let rusak = '';
  for (const app of APPS) { await p.evaluate(x => KKS.put({ app: x }), app); await p.waitForTimeout(90); if (!await p.locator('.ph-body').count()) rusak += app + ' '; }
  ok('23 aplikasi HP terbuka', !rusak, rusak); ok('tanpa error (HP)', !err.length, err.slice(0, 3).join(' | ')); await c.close();
}
try { if (only !== 'hp') await pc(); if (only !== 'pc') await hp(); } catch (e) { ok('berjalan sampai selesai', false, e.message.slice(0, 400)); }
await br.close(); console.log(gagal ? `${gagal} GAGAL` : 'SEMUA LOLOS'); process.exit(gagal ? 1 : 0);
