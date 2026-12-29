import * as THREE from 'three';

const SIZE = 1024;
const DISPLAY = '"Lilita One", "Arial Black", sans-serif';
const BODY = '"Nunito Variable", Arial, sans-serif';

const board = (bg, fg, lines, o = {}) => (c, w, h) => {
  c.fillStyle = bg; c.fillRect(0, 0, w, h);
  if (o.border) { c.strokeStyle = o.border; c.lineWidth = 8; c.strokeRect(8, 8, w - 16, h - 16); }
  c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle';
  const total = lines.reduce((a, l) => a + l[1] * 1.15, 0);
  let y = (h - total) / 2;
  for (const [text, size, color] of lines) {
    c.fillStyle = color ?? fg;
    c.font = `${size}px ${DISPLAY}`;
    c.fillText(text, w / 2, y + size * 0.6, w - 36);
    y += size * 1.15;
  }
};

const arrow = (c, x, y, s, dir) => {
  c.beginPath(); c.moveTo(x + dir * s, y); c.lineTo(x, y - s * 0.8); c.lineTo(x, y - s * 0.3); c.lineTo(x - dir * s, y - s * 0.3);
  c.lineTo(x - dir * s, y + s * 0.3); c.lineTo(x, y + s * 0.3); c.lineTo(x, y + s * 0.8); c.fill();
};

const CELLS = {
  white: [0, 0, 128, 128, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); }],
  plate: [128, 0, 256, 80, board('#f5f5f0', '#1c1c1c', [['D 1234 UIT', 46]], { border: '#1c1c1c' })],
  caution: [384, 0, 128, 128, (c, w, h) => {
    c.fillStyle = '#ffcf24'; c.fillRect(0, 0, w, h); c.fillStyle = '#1c1c1c';
    for (let i = -2; i < 5; i++) { c.beginPath(); c.moveTo(i * 44, h); c.lineTo(i * 44 + 22, h); c.lineTo(i * 44 + 86, 0); c.lineTo(i * 44 + 64, 0); c.fill(); }
  }],
  truk: [768, 0, 256, 128, board('#2563b8', '#fff', [['UTAMAKAN', 40, '#ffe14d'], ['SELAMAT', 50]], { border: '#ffe14d' })],
  redwhite: [512, 0, 256, 64, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#fff' : '#d8322f'; c.fillRect(i * w / 8, 0, w / 8 + 1, h); } }],
  warung1: [0, 128, 512, 128, board('#c62828', '#fff', [['WARUNG BERKAH', 58, '#ffe14d'], ['Sembako • Kopi • Es Teh', 30]], { border: '#ffe14d' })],
  warung2: [512, 128, 512, 128, board('#1666b0', '#fff', [['TOKO MAJU JAYA', 58], ['Pulsa • Jajanan • Gas', 30, '#ffe14d']], { border: '#fff' })],
  desa: [0, 256, 512, 160, board('#1f7a46', '#fff', [['SELAMAT DATANG', 42, '#ffe14d'], ['DESA SUKAMAJU', 62]], { border: '#fff' })],
  bakso: [512, 256, 256, 128, board('#fff3d6', '#c62828', [['BAKSO', 60], ['Mie Ayam', 32, '#1c1c1c']], { border: '#c62828' })],
  arah1: [768, 256, 256, 96, (c, w, h) => { board('#1f6e43', '#fff', [['Balai Desa', 38]])(c, w - 50, h); c.fillStyle = '#1f6e43'; c.fillRect(w - 52, 0, 52, h); c.fillStyle = '#fff'; arrow(c, w - 34, h / 2, 20, 1); }],
  arah2: [768, 352, 256, 96, (c, w, h) => { c.fillStyle = '#1f6e43'; c.fillRect(0, 0, w, h); c.save(); c.translate(50, 0); board('#1f6e43', '#fff', [['Pasar', 42]])(c, w - 50, h); c.restore(); c.fillStyle = '#fff'; arrow(c, 34, h / 2, 20, -1); }],
  hati: [512, 384, 256, 128, board('#ffcf24', '#1c1c1c', [['PELAN-PELAN', 38], ['Banyak Anak Kecil', 28]], { border: '#1c1c1c' })],
  ronda: [0, 416, 256, 96, board('#f5f0dc', '#23405c', [['POS RONDA', 44]], { border: '#23405c' })],
  snack: [256, 416, 256, 256, (c, w, h) => {
    c.fillStyle = '#5b3b22'; c.fillRect(0, 0, w, h);
    const p = ['#e53935', '#fdd835', '#43a047', '#1e88e5', '#fb8c00', '#8e24aa', '#f06292', '#00acc1'];
    for (let y = 0; y < 5; y++) for (let x = 0; x < 6; x++) {
      const X = x * 42 + 6; const Y = y * 50 + 6;
      c.fillStyle = p[(x * 3 + y * 5) % 8]; c.fillRect(X, Y, 34, 42);
      c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.ellipse(X + 17, Y + 20, 12, 8, 0, 0, 7); c.fill();
      c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(X, Y, 34, 4);
    }
  }],
  window: [0, 512, 256, 256, (c, w, h) => {
    c.fillStyle = '#f7f2e6'; c.fillRect(0, 0, w, h);
    const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#6ea3b8'); g.addColorStop(0.5, '#33566a'); g.addColorStop(1, '#22394a');
    for (const [x, y] of [[20, 20], [136, 20]]) {
      c.fillStyle = g; c.fillRect(x, y, 100, 216);
      c.fillStyle = 'rgba(244,190,120,.8)'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 100, y); c.quadraticCurveTo(x + 30, y + 60, x, y + 150); c.fill();
      c.strokeStyle = '#f7f2e6'; c.lineWidth = 7; c.beginPath(); c.moveTo(x, y + 108); c.lineTo(x + 100, y + 108); c.stroke();
    }
  }],
  batikcloth: [512, 512, 256, 256, (c, w, h) => {
    c.fillStyle = '#7b3f1d'; c.fillRect(0, 0, w, h); c.strokeStyle = '#efcf8f'; c.lineWidth = 5;
    for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) for (const r of [8, 18]) { c.beginPath(); c.arc(x * 60 + (y % 2) * 30, y * 60, r, 0, 7); c.stroke(); }
  }],
  sayur: [768, 448, 256, 128, board('#2e7d32', '#fff', [['SAYUR SEGAR', 40], ['Murah Meriah', 28, '#ffe14d']])],
  bukit: [0, 768, 512, 160, board('#2f6b3a', '#fff', [['WISATA ALAM', 42, '#ffe14d'], ['BUKIT TEH ASRI', 62]], { border: '#ffe14d' })],
  angker: [512, 768, 512, 160, board('#2b2622', '#d9d2c0', [['HATI-HATI', 42, '#ff5a3c'], ['KAMPUNG ANGKER', 58]], { border: '#6d5b48' })],
  pandang: [0, 928, 256, 96, board('#7a4f2a', '#fff3cf', [['GARDU PANDANG', 34], ['200 m', 26, '#ffe14d']], { border: '#4d2f17' })],
  teh: [256, 928, 256, 96, board('#2e7d32', '#fff', [['KEBUN TEH', 42]], { border: '#fff' })],
  balik: [512, 928, 256, 96, board('#3a2f28', '#ff6a4a', [['PUTAR BALIK!', 40]], { border: '#ff6a4a' })],
  makam: [768, 928, 256, 96, board('#3b4038', '#d9d2c0', [['MAKAM TUA', 42]], { border: '#d9d2c0' })],
  angkot: [768, 576, 256, 96, board('#ffe14d', '#1c1c1c', [['PASAR - DESA', 36]])],
};

export function cellUV(name = 'white') {
  const [x, y, w, h] = CELLS[name];
  const p = name === 'white' ? 40 : 1;
  return {
    u0: (x + p) / SIZE, u1: (x + w - p) / SIZE, v0: 1 - (y + h - p) / SIZE, v1: 1 - (y + p) / SIZE,
    uc: (x + w / 2) / SIZE, vc: 1 - (y + h / 2) / SIZE,
  };
}

export function makeCanvas(w, h, draw) {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  draw(cv.getContext('2d'), w, h);
  return cv;
}
export function canvasTexture(w, h, draw, repeat) {
  const t = new THREE.CanvasTexture(makeCanvas(w, h, draw));
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

export function makeAtlas() {
  return canvasTexture(SIZE, SIZE, (c) => {
    c.fillStyle = '#fff'; c.fillRect(0, 0, SIZE, SIZE);
    for (const [x, y, w, h, draw] of Object.values(CELLS)) {
      c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(x, y); draw(c, w, h); c.restore();
    }
  });
}

/** Uang mainan: sengaja bukan tiruan rupiah asli. */
export const noteTexture = (value, bg, ink) => canvasTexture(256, 128, (c, w, h) => {
  const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, bg); g.addColorStop(0.5, '#ffffff'); g.addColorStop(1, bg);
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.strokeStyle = ink; c.lineWidth = 7; c.strokeRect(8, 8, w - 16, h - 16);
  c.lineWidth = 2; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(w / 2, h / 2, 26 + i * 4, 0, 7); c.globalAlpha = 0.25; c.stroke(); } c.globalAlpha = 1;
  c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = `52px ${DISPLAY}`; c.fillText(value, w / 2, h / 2 + 3);
  c.font = `900 14px ${BODY}`; c.fillText('DUIT SI KECIL', w / 2, 25);
});
