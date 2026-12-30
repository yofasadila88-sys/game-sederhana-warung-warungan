// Pembungkus PC (Electron): membuka gim dari berkas lokal, tanpa internet. F11 = layar penuh.
const { app, BrowserWindow, protocol, ipcMain, shell, Menu } = require('electron'); const path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, 'gim'); const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.glb': 'model/gltf-binary', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.m4a': 'audio/mp4', '.woff2': 'font/woff2', '.woff': 'font/woff', '.wasm': 'application/wasm' };
protocol.registerSchemesAsPrivileged([{ scheme: 'kks', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required'); app.commandLine.appendSwitch('force_high_performance_gpu'); // laptop dua kartu grafis: pakai yang kencang
let win; if (!app.requestSingleInstanceLock()) app.quit(); app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
async function serve(req) {
  const p = path.normalize(path.join(ROOT, decodeURIComponent(new URL(req.url).pathname))); if (p !== ROOT && !p.startsWith(ROOT + path.sep)) return new Response('', { status: 403 }); const f = p.endsWith(path.sep) || p === ROOT ? path.join(ROOT, 'index.html') : p;
  try { const b = await fs.promises.readFile(f), h = { 'content-type': MIME[path.extname(f)] ?? 'application/octet-stream', 'accept-ranges': 'bytes' }, r = /^bytes=(\d+)-(\d*)$/.exec(req.headers.get('range') ?? ''); if (r) { const a = +r[1], z = Math.min(b.length - 1, r[2] ? +r[2] : b.length - 1); return new Response(b.subarray(a, z + 1), { status: 206, headers: { ...h, 'content-range': `bytes ${a}-${z}/${b.length}` } }); } return new Response(b, { headers: h }); } catch { return new Response('', { status: 404 }); }
}
app.whenReady().then(() => {
  protocol.handle('kks', serve); Menu.setApplicationMenu(null);
  win = new BrowserWindow({ width: 1280, height: 760, minWidth: 800, minHeight: 500, show: false, backgroundColor: '#0a0e1c', title: 'Kopi Keliling Simulator V1.00', icon: path.join(__dirname, 'ikon.png'), webPreferences: { preload: path.join(__dirname, 'preload.cjs'), contextIsolation: true, sandbox: true, backgroundThrottling: false } });
  win.once('ready-to-show', () => { win.maximize(); win.show(); }); win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:/.test(url)) shell.openExternal(url); return { action: 'deny' }; }); win.webContents.on('will-navigate', (e, u) => { if (!u.startsWith('kks://')) e.preventDefault(); });
  win.webContents.on('before-input-event', (e, i) => { if (i.type === 'keyDown' && (i.key === 'F11' || (i.alt && i.key === 'Enter'))) { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); } });
  win.loadURL('kks://gim/index.html');
});
ipcMain.on('keluar', () => app.quit()); app.on('window-all-closed', () => app.quit());
