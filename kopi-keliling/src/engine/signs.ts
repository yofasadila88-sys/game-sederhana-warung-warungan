import { DEFS2 } from './merek2'; import { DEFS3 } from './merek3'; import { DEFS4 } from './merek4'; import { DEFS5 } from './merek5';
import * as THREE from 'three'; import { SKALA } from './hemat'; import { DEFS } from './merek';
/** Semua papan nama digambar di canvas supaya mudah diganti teksnya. */
export const FONT = "'Baloo 2'", UI = "'Plus Jakarta Sans'";
type Draw = (g: CanvasRenderingContext2D, w: number, h: number) => void;
export function make(w: number, h: number, draw: Draw) {
  const c = document.createElement('canvas'); c.width = Math.round(w * SKALA); c.height = Math.round(h * SKALA);
  const g = c.getContext('2d')!; g.scale(SKALA, SKALA); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.flipY = false; return t;
}
const text = (g: CanvasRenderingContext2D, s: string, x: number, y: number, px: number, color: string, font = FONT, weight = 700, max?: number) => {
  g.font = `${weight} ${px}px ${font}`; g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y, max);
};
const board = (bg: string, fg: string, l1: string, l2 = '', border = true): Draw => (g, w, h) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  if (border) { g.strokeStyle = fg; g.lineWidth = h * .03; g.strokeRect(h * .06, h * .06, w - h * .12, h - h * .12); }
  if (l2) { text(g, l1, w / 2, h * .38, h * .4, fg, FONT, 700, w * .88); text(g, l2, w / 2, h * .73, h * .22, fg, UI, 600, w * .86); }
  else text(g, l1, w / 2, h * .54, h * .52, fg, FONT, 700, w * .88);
};
export function cupIcon(g: CanvasRenderingContext2D, x: number, y: number, s: number, color: string) {
  g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = color; g.fillStyle = color; g.lineWidth = .07; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.ellipse(0, -.2, .5, .1, 0, 0, 7); g.stroke();
  g.beginPath(); g.moveTo(-.5, -.2); g.bezierCurveTo(-.48, .3, -.25, .5, 0, .5); g.bezierCurveTo(.25, .5, .48, .3, .5, -.2); g.stroke();
  g.beginPath(); g.ellipse(.58, .02, .17, .2, .3, -1.7, 2.2); g.stroke();
  g.beginPath(); g.ellipse(0, .56, .68, .12, 0, .12, 3.02); g.stroke();
  for (const o of [-.14, .1]) { g.beginPath(); g.moveTo(o, -.42); g.bezierCurveTo(o - .18, -.6, o + .2, -.72, o + .02, -.95); g.stroke(); }
  g.restore();
}
const bean = (g: CanvasRenderingContext2D, x: number, y: number, r: number, a: number, c: string, bg: string) => {
  g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, r * .68, r, 0, 0, 7); g.fill();
  g.strokeStyle = bg; g.lineWidth = r * .16; g.beginPath(); g.moveTo(0, -r); g.bezierCurveTo(r * .5, -r * .3, -r * .5, r * .3, 0, r); g.stroke(); g.restore();
};
const kopi: Draw = (g, w, h) => {
  g.clearRect(0, 0, w, h); const c = '#f3deb6';
  cupIcon(g, w * .5, h * .27, h * .32, c); bean(g, w * .3, h * .33, h * .075, -.4, c, '#6b3a22'); bean(g, w * .7, h * .3, h * .075, .5, c, '#6b3a22');
  g.strokeStyle = c; g.lineWidth = h * .014; g.beginPath(); g.moveTo(w * .36, h * .47); g.lineTo(w * .17, h * .47); g.arcTo(w * .07, h * .47, w * .07, h * .7, h * .16); g.arcTo(w * .07, h * .93, w * .3, h * .93, h * .16);
  g.lineTo(w * .83, h * .93); g.arcTo(w * .93, h * .93, w * .93, h * .7, h * .16); g.arcTo(w * .93, h * .47, w * .8, h * .47, h * .16); g.lineTo(w * .64, h * .47); g.stroke();
  text(g, 'Kopi Keliling', w / 2, h * .715, h * .3, c, FONT, 700, w * .8);
};
let menuTex: THREE.CanvasTexture | null = null;
export function drawMenu(rows: [string, number][]) {
  const draw: Draw = (g, w, h) => {
    g.fillStyle = '#23211f'; g.fillRect(0, 0, w, h); text(g, 'Menu', w / 2, h * .09, h * .11, '#f5e6c8');
    g.strokeStyle = '#f5e6c8'; g.lineWidth = 3; g.beginPath(); g.moveTo(w * .2, h * .155); g.lineTo(w * .8, h * .155); g.stroke();
    const n = Math.max(rows.length, 5), d = Math.min(.125, .66 / n);
    rows.forEach(([a, p], i) => { const y = h * (.225 + d * i); g.font = `600 ${h * Math.min(.062, d * .56)}px ${FONT}`; g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText(a, w * .07, y, w * .64); g.textAlign = 'right'; g.fillText(`${Math.round(p / 100) / 10}K`, w * .94, y); });
    if (rows.length < 7) cupIcon(g, w / 2, h * .92, h * .07, '#f5e6c8');
  };
  if (!menuTex) menuTex = make(320, 528, draw); else { draw((menuTex.image as HTMLCanvasElement).getContext('2d')!, 320, 528); menuTex.needsUpdate = true; }
  return menuTex;
}
/** papan lipat di depan toko dan bengkel: BUKA hijau, TUTUP merah */
export const hoursTexture = (open: boolean, hours: string) => make(256, 320, (g, w, h) => { g.fillStyle = open ? '#1d6b42' : '#9d2a22'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff3d6'; g.lineWidth = 8; g.strokeRect(14, 14, w - 28, h - 28); text(g, open ? 'BUKA' : 'TUTUP', w / 2, h * .4, h * .24, '#fff3d6', FONT, 700, w * .8); text(g, hours, w / 2, h * .7, h * .1, '#fff3d6', UI, 700, w * .8); });
export const boardTexture = (a: string, b: string) => make(568, 256, board('#3f5a24', '#fff3cf', a, b));
const cache = new Map<string, THREE.Texture>();
const defs: Record<string, [number, number, Draw]> = {
  sign_kopi: [768, 384, kopi],
  sign_pasar: [1200, 131, board('#8c2f1f', '#ffe9b5', 'PASAR TRADISIONAL WARGA')],
  sign_kolam: [768, 150, board('#17536b', '#fff7dc', 'Kolam Pancing Asri', 'Joran • Umpan • Karcis')],
  sign_sawah: [512, 172, board('#3f5a24', '#fff3cf', 'Sawah Dijual', 'Per petak, siap tanam')],
  sign_kontrakan: [512, 262, board('#4b2a19', '#f6e7cb', 'Kontrakan', 'Kamar 01', false)],
  sign_masjid: [768, 170, board('#1c5a43', '#fff7dc', 'Masjid Baiturrahman')],
  sign_wudhu: [512, 130, board('#1c5a43', '#fff7dc', 'Tempat Wudhu')],
  sign_amal: [256, 150, board('#4b2a19', '#f1d48a', 'Kotak Amal')],
  sign_toko: [1400, 126, (g, w, h) => { g.fillStyle = '#17336b'; g.fillRect(0, 0, w, h); text(g, 'TOKO SUMBER REJEKI', w * .36, h * .56, h * .74, '#ffd54a', FONT, 700, w * .6); text(g, 'Grosir • Sembako • Bahan Kopi', w * .83, h * .53, h * .3, '#fff', UI, 700, w * .3); }],
  sign_bengkel: [1200, 82, (g, w, h) => { g.fillStyle = '#c02a22'; g.fillRect(0, 0, w, h); text(g, 'BENGKEL PAK DARMO', w * .32, h * .56, h * .8, '#fff'); text(g, 'Sepeda • Motor • Gerobak', w * .78, h * .53, h * .42, '#ffe08a', UI, 700); }],
  sign_adie: [900, 158, board('#8a1f1f', '#ffe08a', 'GROSIR MAS ADIE', 'Borongan makin banyak makin murah')],
  sign_erna: [800, 162, board('#1f6b45', '#fff3d6', 'WARUNG BU ERNA', 'Roti • Jajanan • Kebutuhan Harian')],
  sign_bibit: [700, 160, board('#2f5d1f', '#fff3d6', 'TOKO BIBIT SUBUR', 'Buah • Alpukat • Pete • Padi')],
  sign_kebun: [512, 230, board('#3f2a17', '#ffe7ae', 'LAHAN KEBUN', 'Hubungi Pak RT')],
  sign_dijual: [512, 270, board('#f6efe0', '#b3261e', 'DIJUAL', 'Rumah siap huni • Pak Haji Umar')],
  sign_gapura: [1400, 140, board('#5a3019', '#ffe7ae', 'SELAMAT DATANG DI KAMPUNG MELATI')],
  sign_ronda: [512, 130, board('#5a3019', '#ffe7ae', 'Pos Ronda RT 03')],
  sign_kalender: [256, 180, (g, w, h) => { g.fillStyle = '#faf6ec'; g.fillRect(0, 0, w, h); g.fillStyle = '#b3261e'; g.fillRect(0, 0, w, h * .24); text(g, 'KOPI & DOA', w / 2, h * .13, h * .15, '#fff'); g.fillStyle = '#333'; for (let i = 0; i < 30; i++) { g.font = `600 ${h * .085}px ${UI}`; g.textAlign = 'center'; g.fillStyle = i % 7 === 6 ? '#b3261e' : '#333'; g.fillText(String(i + 1), w * (.1 + (i % 7) * .133), h * (.35 + Math.floor(i / 7) * .14)); } }],
  sign_kaligrafi: [512, 205, (g, w, h) => { g.fillStyle = '#123f30'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d9b65a'; g.lineWidth = 5; g.strokeRect(9, 9, w - 18, h - 18); g.font = `700 ${h * .44}px 'Amiri','Noto Naskh Arabic','Geeza Pro',serif`; g.fillStyle = '#eccf7e'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('الله أكبر', w / 2, h * .52); }],
  layar_tv: [256, 144, (g, w, h) => { const k = g.createLinearGradient(0, 0, w, h); k.addColorStop(0, '#2b5f9e'); k.addColorStop(1, '#e08a4a'); g.fillStyle = k; g.fillRect(0, 0, w, h); text(g, 'Berita Kampung', w / 2, h * .82, h * .14, '#fff', UI, 700); }],
};
export function signTexture(name: string): THREE.Texture | null {
  if (name === 'sign_menu') return menuTex ?? drawMenu([['Kopi Hitam', 5000], ['Kopi Susu', 8000], ['Es Kopi', 8000], ['Kopi Gula Aren', 10000], ['Teh Manis', 4000]]);
  const df = defs[name] ?? DEFS[name] ?? DEFS2[name] ?? DEFS3[name] ?? DEFS4[name] ?? DEFS5[name]; if (!df) return null;
  if (!cache.has(name)) { const t = make(...df); if (name === 'rak_botol') t.wrapS = THREE.RepeatWrapping; cache.set(name, t); } return cache.get(name)!;
}
