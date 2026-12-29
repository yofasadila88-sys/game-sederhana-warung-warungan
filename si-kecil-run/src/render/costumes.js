import { canvasTexture } from './atlas.js';

const INK = '#2c2a2a';
const stripes = (base, line, n = 8, thick = 0.38) => (c, w, h) => {
  c.fillStyle = base; c.fillRect(0, 0, w, h);
  c.fillStyle = line;
  for (let i = 0; i < n; i++) {
    const y = (i + 0.45) * (h / n);
    c.beginPath(); c.moveTo(0, y);
    for (let x = 0; x <= w; x += 16) c.lineTo(x, y + Math.sin(x * 0.02 + i) * 2);
    for (let x = w; x >= 0; x -= 16) c.lineTo(x, y + (h / n) * thick + Math.sin(x * 0.017 + i * 2) * 2);
    c.fill();
  }
};

// Hiu melompat dengan mulut terbuka, mengikuti kaos pada foto referensi.
function shark(c, cx, cy, s) {
  c.save(); c.translate(cx, cy); c.scale(s, s);
  const path = (d) => new Path2D(d);
  // cipratan air
  c.fillStyle = '#3f77c4'; c.fill(path('M-30 88 Q20 60 60 84 Q92 60 118 78 Q104 108 40 112 Q-20 116 -30 88Z'));
  c.fillStyle = '#ef7b45'; c.fill(path('M74 22 L112 8 L106 40 L120 62 L92 78 L72 60Z'));
  // badan
  const body = path('M-92 70 Q-88 -10 -48 -62 Q-26 -98 4 -98 Q34 -92 42 -58 Q58 -6 62 40 Q66 78 40 96 Q-30 112 -92 70Z');
  c.lineWidth = 9; c.strokeStyle = '#e9e2cf'; c.stroke(body);
  c.fillStyle = '#34363c'; c.fill(body);
  c.fillStyle = '#7d8188'; c.fill(path('M20 -84 Q42 -60 50 0 Q58 60 40 92 Q30 40 22 4 Q14 -40 20 -84Z'));
  // mulut
  const mouth = path('M-90 66 Q-74 8 -36 -8 Q6 -14 28 30 Q36 66 18 90 Q-40 104 -90 66Z');
  c.fillStyle = '#f7f3ea'; c.fill(mouth);
  c.fillStyle = '#c91f2b'; c.fill(path('M-78 62 Q-62 18 -34 6 Q2 2 16 36 Q22 62 8 78 Q-40 90 -78 62Z'));
  c.fillStyle = '#7d0f1c'; c.fill(path('M-54 52 Q-44 24 -26 20 Q-4 20 0 42 Q-8 62 -30 64 Q-46 64 -54 52Z'));
  c.fillStyle = '#f0727a'; c.fill(path('M-62 66 Q-34 46 2 64 Q-10 84 -36 82 Q-54 78 -62 66Z'));
  c.fillStyle = '#ffffff';
  const teeth = [[-74, 44, 0.9], [-62, 24, 0.7], [-46, 8, 0.4], [-26, 2, 0], [-6, 6, -0.4], [10, 22, -0.8], [18, 42, -1.2]];
  for (const [x, y, a] of teeth) { c.save(); c.translate(x, y); c.rotate(-a); c.beginPath(); c.moveTo(-9, -5); c.lineTo(9, -5); c.lineTo(0, 17); c.fill(); c.restore(); }
  for (const [x, y] of [[-66, 74], [-46, 84], [-24, 88], [-2, 84]]) { c.beginPath(); c.moveTo(x - 9, y + 4); c.lineTo(x + 9, y + 4); c.lineTo(x, y - 15); c.fill(); }
  // mata
  c.fillStyle = '#fff'; c.beginPath(); c.arc(-6, -54, 9, 0, 7); c.fill();
  c.fillStyle = '#111'; c.beginPath(); c.arc(-8, -53, 5, 0, 7); c.fill();
  c.restore();
}
const collar = (c, w, color) => { c.fillStyle = color; c.fillRect(0, 0, w, 26); };

function batik(c, w, h, a, b, d) {
  c.fillStyle = a; c.fillRect(0, 0, w, h);
  for (let y = 0; y < h / 64 + 1; y++) for (let x = 0; x < w / 64 + 1; x++) {
    const X = x * 64 + (y % 2) * 32; const Y = y * 64;
    c.save(); c.translate(X, Y);
    for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); c.fillStyle = b; c.beginPath(); c.ellipse(0, -15, 7, 14, 0, 0, 7); c.fill(); c.fillStyle = d; c.beginPath(); c.arc(0, -17, 3, 0, 7); c.fill(); }
    c.fillStyle = d; c.beginPath(); c.arc(0, 0, 5, 0, 7); c.fill();
    c.restore();
  }
}

function galaksi(c, w, h) {
  const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#1a1440'); g.addColorStop(0.5, '#4a2a86'); g.addColorStop(1, '#161a4a'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 9; i++) { const x = (i * 197) % w; const y = (i * 131) % h; const r = c.createRadialGradient(x, y, 0, x, y, 90); r.addColorStop(0, i % 2 ? 'rgba(255,120,210,.4)' : 'rgba(90,190,255,.35)'); r.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = r; c.fillRect(x - 90, y - 90, 180, 180); }
  c.fillStyle = '#ffffff'; for (let i = 0; i < 120; i++) { c.beginPath(); c.arc((i * 173) % w, (i * 101 + i * i) % h, i % 9 ? 1.8 : 4, 0, 7); c.fill(); }
}

// Kebaya kantor ungu bermotif daun dan sulur
const UNGU = '#4d2042';
const leaf = (c, x, y, s, a) => {
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(a); c.fillStyle = '#ad95b3';
  for (const r of [-1, 0, 1, 2.5]) { c.save(); c.rotate(r); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-13, -22, 0, -50); c.quadraticCurveTo(13, -22, 0, 0); c.fill(); c.strokeStyle = UNGU; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -4); c.lineTo(0, -42); c.stroke(); c.restore(); }
  c.restore();
};
const vine = (c, x, y, s) => { c.strokeStyle = 'rgba(173,149,179,.5)'; c.lineWidth = 2.5; c.beginPath(); for (let t = 0; t < 9; t += 0.3) { const r = s * (1 - t / 10); c.lineTo(x + Math.cos(t) * r, y + Math.sin(t) * r); } c.stroke(); };

// Ranting berdaun biru bergaya goresan tinta
const sprig = (c, x, y, s, a) => {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); c.strokeStyle = '#3d4c92'; c.lineWidth = 3; c.fillStyle = 'rgba(92,110,184,.38)';
  c.beginPath(); c.moveTo(0, 50); c.quadraticCurveTo(12, 0, 0, -50); c.stroke();
  for (let i = 0; i < 7; i++) { c.save(); c.translate(5 - Math.abs(i - 3) * 1.4, 40 - i * 15); c.rotate(i === 6 ? 0 : i % 2 ? 0.95 : -0.95); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-10, -16, 0, -34); c.quadraticCurveTo(10, -16, 0, 0); c.fill(); c.stroke(); c.restore(); }
  c.restore();
};

const DEF = {
  macan: {
    shorts: '#d9781f', shirt: (c, w, h) => {
      c.fillStyle = '#f39a32'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff1d8'; c.beginPath(); c.ellipse(w / 2, h * 0.62, w * 0.12, h * 0.4, 0, 0, 7); c.fill();
      c.fillStyle = '#2a1c14'; for (let y = 0; y < 9; y++) for (const s of [-1, 1]) for (const o of [0.13, 0.36]) { const X = w / 2 + s * w * o; const Y = h * (0.08 + y * 0.115) + (o > 0.2 ? 18 : 0); c.beginPath(); c.moveTo(X, Y); c.quadraticCurveTo(X + s * w * 0.09, Y - 14, X + s * w * 0.15, Y + 9); c.quadraticCurveTo(X + s * w * 0.08, Y + 6, X, Y + 13); c.fill(); }
      collar(c, w, '#2a1c14');
    },
    sleeve: (c, w, h) => { c.fillStyle = '#f39a32'; c.fillRect(0, 0, w, h); c.fillStyle = '#2a1c14'; for (let y = 0; y < 5; y++) for (let x = 0; x < 3; x++) { const X = x * w / 3 + (y % 2) * w / 6; const Y = h * (0.1 + y * 0.19); c.beginPath(); c.moveTo(X, Y); c.quadraticCurveTo(X + w * 0.12, Y - 10, X + w * 0.24, Y + 6); c.quadraticCurveTo(X + w * 0.12, Y + 6, X, Y + 9); c.fill(); } },
  },
  galaksi: {
    shorts: '#241a52', shirt: (c, w, h) => { galaksi(c, w, h); const m = w / 2; const y = h * 0.42; c.fillStyle = '#ffc86a'; c.beginPath(); c.arc(m, y, 58, 0, 7); c.fill(); c.fillStyle = '#f0a040'; c.fillRect(m - 54, y - 14, 108, 11); c.fillRect(m - 48, y + 18, 96, 9); c.save(); c.translate(m, y); c.rotate(-0.35); c.strokeStyle = '#ffe9c0'; c.lineWidth = 10; c.beginPath(); c.ellipse(0, 0, 100, 24, 0, -0.35, Math.PI + 0.35); c.stroke(); c.restore(); collar(c, w, '#7a5ae0'); },
    sleeve: (c, w, h) => { galaksi(c, w, h); c.fillStyle = '#7a5ae0'; c.fillRect(0, h * 0.9, w, h); },
  },
  astronot: {
    shorts: '#dfe5ec', shirt: (c, w, h) => {
      const m = w / 2; c.fillStyle = '#f2f5f8'; c.fillRect(0, 0, w, h); c.strokeStyle = '#c3ccd6'; c.lineWidth = 4; for (const y of [0.3, 0.72, 0.9]) { c.beginPath(); c.moveTo(0, h * y); c.lineTo(w, h * y); c.stroke(); }
      c.fillStyle = '#ff7a2a'; c.fillRect(m - 150, 0, 26, h); c.fillRect(m + 124, 0, 26, h); c.fillStyle = '#3a4656'; c.fillRect(m - 88, h * 0.36, 176, 100); c.fillStyle = '#7fe0ff'; c.fillRect(m - 74, h * 0.36 + 14, 84, 44);
      ['#ff4a4a', '#ffd23c', '#49e06b'].forEach((k, i) => { c.fillStyle = k; c.beginPath(); c.arc(m + 32 + i * 21, h * 0.36 + 34, 9, 0, 7); c.fill(); }); c.fillStyle = '#d8322f'; c.fillRect(m - 74, h * 0.36 + 72, 54, 9); c.fillStyle = '#ffffff'; c.fillRect(m - 74, h * 0.36 + 81, 54, 9); collar(c, w, '#8d9aa8');
    },
    sleeve: (c, w, h) => { c.fillStyle = '#f2f5f8'; c.fillRect(0, 0, w, h); c.fillStyle = '#ff7a2a'; c.fillRect(0, h * 0.45, w, h * 0.1); c.fillStyle = '#8d9aa8'; c.fillRect(0, h * 0.88, w, h); },
  },
  alya: {
    shorts: '#e3d9cc', shirt: (c, w, h) => {
      const m = w / 2; const U = '#7d5c85'; const U2 = '#664870';
      c.fillStyle = U; c.fillRect(0, 0, w, h);
      c.strokeStyle = 'rgba(255,255,255,.05)'; c.lineWidth = 1; for (let i = -h; i < w; i += 7) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + h, h); c.stroke(); } // tekstur kain
      const buka = () => { c.beginPath(); c.moveTo(m - 74, 0); c.lineTo(m + 74, 0); c.lineTo(m + 92, h * 0.3); c.lineTo(m + 56, h * 0.62); c.lineTo(m + 84, h); c.lineTo(m - 84, h); c.lineTo(m - 56, h * 0.62); c.lineTo(m - 92, h * 0.3); c.closePath(); };
      c.save(); buka(); c.clip(); // kaos putih dan celana di balik blazer terbuka
      c.fillStyle = '#f7f5f8'; c.fillRect(0, 0, w, h); c.fillStyle = '#e3d9cc'; c.fillRect(0, h * 0.88, w, h); c.fillStyle = '#c9bdac'; c.fillRect(0, h * 0.88, w, 4);
      c.fillStyle = '#cf9870'; c.beginPath(); c.ellipse(m, 0, 66, h * 0.1, 0, 0, 7); c.fill();
      c.restore();
      c.strokeStyle = '#22305f'; c.lineWidth = 13; c.beginPath(); c.moveTo(m - 74, 0); c.lineTo(m, h * 0.56); c.lineTo(m + 74, 0); c.stroke(); // tali tanda pengenal
      c.strokeStyle = U2; c.lineWidth = 4; buka(); c.stroke();
      for (const s of [-1, 1]) { // kerah blazer bertakik, saku, dan kancing
        c.fillStyle = '#8a6891'; c.strokeStyle = '#6a4975'; c.lineWidth = 3; c.beginPath(); c.moveTo(m + s * 70, 0); c.lineTo(m + s * 150, 0); c.lineTo(m + s * 158, h * 0.17); c.lineTo(m + s * 126, h * 0.2); c.lineTo(m + s * 154, h * 0.27); c.lineTo(m + s * 58, h * 0.62); c.lineTo(m + s * 86, h * 0.3); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = U2; c.fillRect(m + s * 155 - 44, h * 0.74, 88, 12);
      }
      c.fillRect(m + 118, h * 0.4, 58, 9); c.fillStyle = '#5a3d64'; c.beginPath(); c.arc(m + 72, h * 0.68, 6, 0, 7); c.fill();
      c.fillStyle = U2; c.fillRect(0, h * 0.3, 2, h); c.fillRect(w - 2, h * 0.3, 2, h);
    },
    sleeve: (c, w, h) => { c.fillStyle = '#7d5c85'; c.fillRect(0, 0, w, h); c.fillStyle = '#f7f5f8'; c.fillRect(0, h * 0.95, w, h); c.fillStyle = '#5a3d64'; for (const y of [0.8, 0.88]) { c.beginPath(); c.arc(w * 0.12, h * y, 3, 0, 7); c.fill(); } },
  },
  mutia2: {
    shorts: '#737a87', shirt: (c, w, h) => {
      const m = w / 2; const P = '#f3f0f6'; const G = '#626a78';
      c.fillStyle = P; c.fillRect(0, 0, w, h);
      c.fillStyle = '#737a87'; c.fillRect(0, h * 0.84, w, h); c.fillStyle = '#5b6270'; c.fillRect(0, h * 0.84, w, 7); c.fillRect(0, h * 0.91, w, 3); // kemeja dimasukkan ke celana
      c.strokeStyle = '#d5d0dc'; c.lineWidth = 3; c.beginPath(); c.moveTo(m + 14, h * 0.15); c.lineTo(m + 14, h * 0.84); c.stroke();
      c.strokeRect(m + 74, h * 0.4, 72, 92); // saku
      c.fillStyle = '#7d1f2b'; c.strokeStyle = '#e0b23c'; c.lineWidth = 4; c.beginPath(); c.moveTo(m + 90, h * 0.43); c.lineTo(m + 130, h * 0.43); c.lineTo(m + 130, h * 0.51); c.quadraticCurveTo(m + 128, h * 0.55, m + 110, h * 0.575); c.quadraticCurveTo(m + 92, h * 0.55, m + 90, h * 0.51); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#f6d264'; c.font = '30px "Lilita One", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('M', m + 110, h * 0.497);
      c.fillStyle = G; c.strokeStyle = '#4d5462'; c.lineWidth = 3; // dasi
      c.beginPath(); c.moveTo(m - 13, h * 0.13); c.lineTo(m + 13, h * 0.13); c.lineTo(m + 29, h * 0.72); c.lineTo(m, h * 0.82); c.lineTo(m - 29, h * 0.72); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(m - 27, h * 0.03); c.lineTo(m + 27, h * 0.03); c.lineTo(m + 15, h * 0.14); c.lineTo(m - 15, h * 0.14); c.closePath(); c.fill(); c.stroke();
      for (const s of [-1, 1]) { c.fillStyle = '#fbf9fd'; c.strokeStyle = '#aca4b8'; c.lineWidth = 3; c.beginPath(); c.moveTo(m + s * 26, 0); c.lineTo(m + s * 30, h * 0.07); c.lineTo(m + s * 82, h * 0.2); c.lineTo(m + s * 150, 0); c.closePath(); c.fill(); c.stroke(); }
    },
    sleeve: (c, w, h) => { c.fillStyle = '#f3f0f6'; c.fillRect(0, 0, w, h); c.fillStyle = '#d5d0dc'; c.fillRect(0, h * 0.86, w, 3); },
  },
  muntolip: {
    shorts: '#3a3836', shirt: (c, w, h) => {
      const m = w / 2;
      c.fillStyle = '#1c1c21'; c.fillRect(0, 0, w, h);
      c.strokeStyle = '#2b2b33'; c.lineWidth = 5; // motif goresan samar
      for (let i = 0; i < 150; i++) { const x = (i * 173) % w; const y = (i * 97) % h; const a = (i % 3) * 1.05 + 0.4; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 34, y + Math.sin(a) * 26); c.stroke(); }
      collar(c, w, '#141418');
      const tali = (...q) => { for (const [col, lw] of [['#565a64', 32], ['#3a3d45', 25]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[2], q[3]); c.stroke(); } };
      tali(m + 170, 0, m - 200, h * 0.86); tali(m + 170, 0, w, h * 0.4); tali(0, h * 0.4, m - 200, h * 0.86);
      c.save(); c.translate(m - 82, h * 0.38); c.fillStyle = '#a3262f'; c.strokeStyle = '#e0b23c'; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 25, 0, 7); c.fill(); c.stroke(); // inisial nama
      c.fillStyle = '#f6d264'; c.font = '30px "Lilita One", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('M', 0, 2); c.restore();
    },
    sleeve: (c, w, h) => { c.fillStyle = '#1c1c21'; c.fillRect(0, 0, w, h); c.fillStyle = '#2b2b33'; c.fillRect(0, h * 0.86, w, 5); },
  },
  sriyanto: {
    shorts: '#cfc0a5', shirt: (c, w, h) => {
      const m = w / 2; const NAVY = '#1f2b55'; const ABU = '#8f9bb0';
      c.fillStyle = NAVY; c.fillRect(0, 0, w, h);
      c.fillStyle = '#17213f'; c.fillRect(m + 10, 0, 3, h); c.fillStyle = ABU; c.fillRect(m + 13, h * 0.2, 5, h);
      c.fillStyle = '#c9ccd3'; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(m, h * (0.36 + i * 0.16), 5, 0, 7); c.fill(); }
      c.strokeStyle = '#f2f2f0'; c.lineWidth = 14; c.beginPath(); c.moveTo(m - 100, 0); c.lineTo(m, h * 0.56); c.lineTo(m + 100, 0); c.stroke(); // tali tanda pengenal
      c.fillStyle = '#bb845a'; c.beginPath(); c.moveTo(m - 72, 0); c.lineTo(m + 72, 0); c.lineTo(m, h * 0.19); c.fill();
      for (const s of [-1, 1]) { c.fillStyle = ABU; c.strokeStyle = '#6f7b91'; c.lineWidth = 3; c.beginPath(); c.moveTo(m + s * 70, 0); c.lineTo(m + s * 10, h * 0.17); c.lineTo(m + s * 95, h * 0.21); c.lineTo(m + s * 165, 0); c.fill(); c.stroke(); }
      c.fillStyle = '#f4f4f2'; c.font = '22px "Lilita One", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SRIYANTO', m - 92, h * 0.41);
      c.save(); c.translate(m + 100, h * 0.4); c.fillStyle = '#17213f'; c.strokeStyle = '#c9ccd3'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 25, 0, 7); c.fill(); c.stroke(); // lencana bintang komandan
      c.fillStyle = '#f6c945'; c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 8 : 19; const a = (i * Math.PI) / 5; c.lineTo(Math.sin(a) * r, -Math.cos(a) * r); } c.fill(); c.restore();
      c.strokeStyle = '#17213f'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, h * 0.3); c.lineTo(m - 270, h * 0.3); c.moveTo(m + 270, h * 0.3); c.lineTo(w, h * 0.3); c.stroke();
    },
    sleeve: (c, w, h) => { c.fillStyle = '#1f2b55'; c.fillRect(0, 0, w, h); c.fillStyle = '#8f9bb0'; c.fillRect(0, h * 0.78, w, h); },
  },
  oki: {
    shorts: '#3b3c42', shirt: (c, w, h) => {
      c.fillStyle = '#1d1e24'; c.fillRect(0, 0, w, h); collar(c, w, '#15161a');
      const m = w / 2; const strap = (...q) => { for (const [col, lw] of [['#50545e', 40], ['#383b43', 33]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(q[2], q[3]); c.stroke(); } };
      for (const s of [-1, 1]) { strap(m + s * 175, 0, m + s * 34, h * 0.5); strap(m + s * 34, h * 0.56, m + s * 250, h * 0.92); strap(m + s * 250, h * 0.92, m + s * 512, h * 0.5); strap(m + s * 512, h * 0.5, m + s * 175, 0); }
      c.fillStyle = '#f4f4f2'; c.font = '42px "Lilita One", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('OKI', m + 112, h * 0.45);
    },
    sleeve: (c, w, h) => { c.fillStyle = '#1d1e24'; c.fillRect(0, 0, w, h); c.fillStyle = '#2b2c33'; c.fillRect(0, h * 0.86, w, 5); },
  },
  rara: {
    shorts: '#1f2740', shirt: (c, w, h) => {
      c.fillStyle = '#f3f1ee'; c.fillRect(0, 0, w, h);
      for (const s of [-1, 1]) for (const [x, y, k, a] of [[120, 0.24, 0.75, 0.5], [165, 0.42, 0.85, -0.4], [105, 0.6, 0.7, 0.7], [190, 0.72, 0.9, 0.2], [90, 0.87, 0.75, -0.7], [270, 0.9, 0.8, 0.9]]) sprig(c, w / 2 + s * x, h * y, k, s * a);
      for (const [x, y, a] of [[0, 0.3, 0.2], [70, 0.52, -0.6], [-60, 0.6, 0.6], [0, 0.82, 0]]) sprig(c, (x + w) % w, h * y, 0.8, a);
      c.strokeStyle = '#d3d0cd'; c.lineWidth = 3; c.beginPath(); c.moveTo(w / 2 + 12, h * 0.2); c.lineTo(w / 2 + 12, h); c.stroke();
      c.fillStyle = '#c9ccd3'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(w / 2, h * (0.27 + i * 0.16), 5, 0, 7); c.fill(); }
      c.strokeStyle = '#25305a'; c.lineWidth = 13; c.beginPath(); c.moveTo(w / 2 - 105, 0); c.lineTo(w / 2, h * 0.56); c.lineTo(w / 2 + 105, 0); c.stroke(); // tali tanda pengenal
      c.fillStyle = '#dea985'; c.beginPath(); c.moveTo(w / 2 - 80, 0); c.lineTo(w / 2 + 80, 0); c.lineTo(w / 2, h * 0.21); c.fill();
      for (const s of [-1, 1]) { c.fillStyle = '#fbfaf8'; c.strokeStyle = '#cfccc9'; c.lineWidth = 3; c.beginPath(); c.moveTo(w / 2 + s * 78, 0); c.lineTo(w / 2 + s * 12, h * 0.185); c.lineTo(w / 2 + s * 100, h * 0.2); c.lineTo(w / 2 + s * 165, 0); c.fill(); c.stroke(); }
    },
    sleeve: (c, w, h) => { c.fillStyle = '#f3f1ee'; c.fillRect(0, 0, w, h); c.save(); c.scale(1, 0.24); /* tekstur lengan memanjang */ for (let i = 0; i < 9; i++) sprig(c, (i * 131 + 40) % w, (h * (0.08 + ((i * 0.37) % 0.72))) / 0.24, 0.9, i % 2 ? 0.7 : -0.5); c.restore(); c.fillStyle = '#dcd9d6'; c.fillRect(0, h - 20, w, 3); },
  },
  mutia: {
    shorts: '#222127', shirt: (c, w, h) => {
      c.fillStyle = UNGU; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 22; i++) vine(c, (i * 197) % w, h * (0.42 + ((i * 37) % 55) / 100), 16 + (i % 4) * 7);
      for (let i = 0; i < 12; i++) leaf(c, (i + 0.4) * (w / 12), h * (0.87 + (i % 2) * 0.07), 0.95, i * 1.3);
      leaf(c, w * 0.6, h * 0.36, 0.85, 0.4); leaf(c, w * 0.42, h * 0.62, 0.7, -0.6);
      c.fillStyle = '#3a1632'; c.fillRect(w / 2 - 3, 0, 6, h);
      c.fillStyle = '#d9a47c'; c.beginPath(); c.moveTo(w / 2 - 26, 0); c.lineTo(w / 2 + 26, 0); c.lineTo(w / 2, h * 0.13); c.fill(); // belahan kerah kecil
      c.fillStyle = '#e6dfe8'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(w / 2 + 9, h * (0.2 + i * 0.15), 5, 0, 7); c.fill(); }
    },
    sleeve: (c, w, h) => { c.fillStyle = UNGU; c.fillRect(0, 0, w, h); for (let i = 0; i < 5; i++) { vine(c, i * 105 + 40, 50, 15); leaf(c, i * 105 + 80, h * 0.8, 0.5, i); } c.fillStyle = '#ad95b3'; for (let x = 0; x < w; x += 14) { c.beginPath(); c.arc(x, h - 9, 3, 0, 7); c.fill(); } },
  },
  hiu: {
    shorts: '#262f4c', shirt: (c, w, h) => { stripes('#f2cf5b', INK)(c, w, h); collar(c, w, '#f2cf5b'); shark(c, w * 0.5, h * 0.6, 1.35); },
    sleeve: stripes('#f2cf5b', INK, 4),
  },
  manto: {
    shorts: '#2b2c31', shirt: (c, w, h) => {
      c.fillStyle = '#7a1f38'; c.fillRect(0, 0, w, h); collar(c, w, '#521225');
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = '#f1ece4'; c.fillStyle = '#26262a'; c.lineWidth = 9;
      c.font = '76px "Lilita One", sans-serif';
      [...'MANTO'].forEach((ch, i) => { const a = (i - 2) * 0.17; c.save(); c.translate(w / 2 + Math.sin(a) * 270, h * 0.4 + (1 - Math.cos(a)) * 270); c.rotate(a); c.strokeText(ch, 0, 0); c.fillText(ch, 0, 0); c.restore(); });
      c.font = '112px "Lilita One", sans-serif'; c.strokeText('23', w / 2, h * 0.62); c.fillText('23', w / 2, h * 0.62);
    },
    sleeve: (c, w, h) => { c.fillStyle = '#7a1f38'; c.fillRect(0, 0, w, h); c.fillStyle = '#651a2f'; c.fillRect(0, h * 0.86, w, 5); },
  },
  tulang: {
    shorts: '#15161c', shirt: (c, w, h) => {
      c.fillStyle = '#15161c'; c.fillRect(0, 0, w, h); c.fillStyle = '#eafff0'; c.strokeStyle = '#eafff0'; c.lineCap = 'round'; c.shadowColor = '#7dff9a'; c.shadowBlur = 16;
      for (const m of [w / 2, 0, w]) { // depan dan punggung
        for (let i = 0; i < 7; i++) { c.beginPath(); c.roundRect(m - 13, h * (0.12 + i * 0.105), 26, h * 0.075, 8); c.fill(); }
        c.lineWidth = 17; for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const y = h * (0.2 + i * 0.125); const r = 104 - i * 9; c.beginPath(); c.moveTo(m + s * 24, y); c.quadraticCurveTo(m + s * r, y - 14, m + s * r, y + 34); c.stroke(); }
        for (const s of [-1, 1]) { c.beginPath(); c.ellipse(m + s * 42, h * 0.87, 36, 24, s * 0.5, 0, 7); c.fill(); }
      }
      c.shadowBlur = 0;
    },
    sleeve: (c, w, h) => { c.fillStyle = '#15161c'; c.fillRect(0, 0, w, h); c.fillStyle = '#eafff0'; for (const x of [0.25, 0.75]) { c.beginPath(); c.roundRect(w * x - 13, h * 0.12, 26, h * 0.72, 12); c.fill(); for (const y of [0.12, 0.84]) for (const s of [-1, 1]) { c.beginPath(); c.arc(w * x + s * 12, h * y, 13, 0, 7); c.fill(); } } },
  },
  koko: { // baju koko hijau dengan bordir emas dan lentera kecil
    shorts: '#f1ead8', shirt: (c, w, h) => {
      const m = w / 2; c.fillStyle = '#1f7a5a'; c.fillRect(0, 0, w, h); c.fillStyle = '#17624a'; for (let i = 0; i < 16; i++) c.fillRect(i * w / 16, 0, 3, h);
      c.fillStyle = '#f4ecd4'; c.fillRect(m - 34, 0, 68, h * 0.62); c.strokeStyle = '#ffd23c'; c.lineWidth = 6; c.strokeRect(m - 34, -10, 68, h * 0.62 + 10);
      for (let i = 0; i < 4; i++) { c.fillStyle = '#1f7a5a'; c.beginPath(); c.arc(m, h * (0.18 + i * 0.12), 8, 0, 7); c.fill(); }
      for (const s of [-1, 1]) { const x = m + s * 104; const y = h * 0.5; c.fillStyle = '#ffd23c'; c.fillRect(x - 3, y - 74, 6, 34); c.beginPath(); c.moveTo(x - 24, y - 24); c.lineTo(x, y - 46); c.lineTo(x + 24, y - 24); c.fill(); c.fillStyle = '#ff8a3c'; c.fillRect(x - 21, y - 22, 42, 44); c.fillStyle = '#ffe9a0'; c.fillRect(x - 8, y - 16, 16, 32); c.fillStyle = '#ffd23c'; c.fillRect(x - 15, y + 24, 30, 9); }
      collar(c, w, '#f4ecd4');
    },
    sleeve: (c, w, h) => { c.fillStyle = '#1f7a5a'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd23c'; c.fillRect(0, h * 0.76, w, 5); c.fillStyle = '#f4ecd4'; c.fillRect(0, h * 0.8, w, h); },
  },
  raya: { // anyaman ketupat
    shorts: '#5a3f1c', shirt: (c, w, h) => {
      c.fillStyle = '#f7f1dc'; c.fillRect(0, 0, w, h);
      for (let y = 0; y < 6; y++) for (let x = 0; x < 12; x++) { const X = x * w / 12 + (y % 2) * w / 24; const Y = y * h / 5; c.save(); c.translate(X, Y); c.rotate(Math.PI / 4); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { c.fillStyle = (i + j) % 2 ? '#7fbf3a' : '#cfe06a'; c.fillRect(i * 13 - 19, j * 13 - 19, 12, 12); } c.restore(); }
      c.fillStyle = '#2e8a3c'; c.fillRect(w / 2 - 22, 0, 44, h); c.fillStyle = '#ffd23c'; c.fillRect(w / 2 - 25, 0, 5, h); c.fillRect(w / 2 + 20, 0, 5, h); for (let i = 1; i < 6; i++) { c.beginPath(); c.arc(w / 2, i * h / 6, 8, 0, 7); c.fill(); } collar(c, w, '#2e8a3c');
    },
    sleeve: (c, w, h) => { c.fillStyle = '#f7f1dc'; c.fillRect(0, 0, w, h); c.fillStyle = '#7fbf3a'; for (let i = 0; i < 14; i++) { c.save(); c.translate(i * w / 14 + 14, h * 0.4); c.rotate(Math.PI / 4); c.fillRect(-10, -10, 20, 20); c.restore(); } c.fillStyle = '#2e8a3c'; c.fillRect(0, h * 0.8, w, h); },
  },
  pejuang: { // seragam khaki, selempang merah putih
    shorts: '#6b5a36', shirt: (c, w, h) => {
      const m = w / 2; c.fillStyle = '#b39a63'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8d7747'; c.lineWidth = 5; c.beginPath(); c.moveTo(m, 0); c.lineTo(m, h); c.stroke();
      for (const s of [-1, 1]) { c.fillStyle = '#a68c55'; c.fillRect(m + s * 82 - 40, h * 0.36, 80, 74); c.strokeRect(m + s * 82 - 40, h * 0.36, 80, 74); c.fillStyle = '#e8d08a'; c.beginPath(); c.arc(m + s * 82, h * 0.42, 7, 0, 7); c.fill(); }
      for (const o of [0, -w, w]) { c.save(); c.translate(m + o, h * 0.5); c.rotate(-0.72); c.fillStyle = '#d8322f'; c.fillRect(-460, -32, 920, 32); c.fillStyle = '#fffaf0'; c.fillRect(-460, 0, 920, 32); c.restore(); }
      c.fillStyle = '#4a3320'; c.fillRect(0, h * 0.88, w, 34); c.fillStyle = '#e8c04a'; c.fillRect(m - 24, h * 0.88 - 3, 48, 40); collar(c, w, '#8d7747');
    },
    sleeve: (c, w, h) => { c.fillStyle = '#b39a63'; c.fillRect(0, 0, w, h); c.fillStyle = '#d8322f'; c.fillRect(0, h * 0.42, w, h * 0.11); c.fillStyle = '#fffaf0'; c.fillRect(0, h * 0.53, w, h * 0.11); c.fillStyle = '#8d7747'; c.fillRect(0, h * 0.88, w, h); },
  },
  kolektor: { // jaket jin penuh tempelan stiker
    shorts: '#2b2f3a', shirt: (c, w, h) => {
      const m = w / 2; c.fillStyle = '#3f6fae'; c.fillRect(0, 0, w, h); c.fillStyle = '#4a7cbd'; for (let i = 0; i < 40; i++) c.fillRect(i * w / 40, 0, 5, h);
      c.fillStyle = '#fffaf0'; c.fillRect(m - 46, 0, 92, h); c.strokeStyle = '#f0a83c'; c.lineWidth = 5; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(m + s * 54, 0); c.lineTo(m + s * 54, h); c.stroke(); }
      const warna = ['#ff5a9a', '#ffd23c', '#49c98a', '#ff8a3c', '#8a5ad8', '#5ac8e8'];
      [[-150, 0.3], [-104, 0.52], [-160, 0.72], [108, 0.32], [156, 0.54], [104, 0.75], [-250, 0.42], [250, 0.42], [-330, 0.3], [330, 0.66], [-420, 0.55], [420, 0.36], [-500, 0.72], [-245, 0.72], [245, 0.76]].forEach(([x, y], i) => {
        c.save(); c.translate(m + x, h * y); c.rotate((i % 5 - 2) * 0.16); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(0, 0, 37, 0, 7); c.fill(); c.fillStyle = warna[i % 6]; c.beginPath(); c.arc(0, 0, 31, 0, 7); c.fill(); c.fillStyle = '#ffffff';
        if (i % 3 === 0) { c.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 9 : 21; c.lineTo(Math.sin(k * Math.PI / 5) * r, -Math.cos(k * Math.PI / 5) * r); } c.fill(); } else if (i % 3 === 1) { for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 10, -7, 5, 0, 7); c.fill(); } c.lineWidth = 5; c.strokeStyle = '#ffffff'; c.beginPath(); c.arc(0, 1, 15, 0.3, Math.PI - 0.3); c.stroke(); } else { c.beginPath(); c.moveTo(0, 18); c.bezierCurveTo(-32, -4, -14, -26, 0, -9); c.bezierCurveTo(14, -26, 32, -4, 0, 18); c.fill(); }
        c.restore();
      });
      collar(c, w, '#2f5a94');
    },
    sleeve: (c, w, h) => { c.fillStyle = '#3f6fae'; c.fillRect(0, 0, w, h); ['#ffd23c', '#ff5a9a', '#49c98a', '#ff8a3c'].forEach((k, i) => { c.fillStyle = '#ffffff'; c.beginPath(); c.arc(w * (0.13 + i * 0.25), h * 0.45, 27, 0, 7); c.fill(); c.fillStyle = k; c.beginPath(); c.arc(w * (0.13 + i * 0.25), h * 0.45, 21, 0, 7); c.fill(); }); c.fillStyle = '#2f5a94'; c.fillRect(0, h * 0.84, w, h); },
  },
  merahputih: {
    shorts: '#f4f2ee', shirt: (c, w, h) => {
      c.fillStyle = '#d3262b'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.fillRect(0, h * 0.5, w, h * 0.2); collar(c, w, '#fff');
      c.font = '150px "Lilita One", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 16; c.strokeStyle = '#8c1418'; c.strokeText('17', w / 2, h * 0.58); c.fillStyle = '#fff'; c.fillText('17', w / 2, h * 0.58);
    },
    sleeve: (c, w, h) => { c.fillStyle = '#d3262b'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.fillRect(0, h * 0.72, w, h * 0.28); },
  },
  batik: {
    shorts: '#2b2320', shirt: (c, w, h) => { batik(c, w, h, '#5b2a17', '#d99a3e', '#f8e4b4'); collar(c, w, '#2f1a10'); c.fillStyle = '#2f1a10'; c.fillRect(w / 2 - 9, 0, 18, h); c.fillStyle = '#f8e4b4'; for (let i = 1; i < 6; i++) { c.beginPath(); c.arc(w / 2, i * h / 6, 7, 0, 7); c.fill(); } },
    sleeve: (c, w, h) => batik(c, w, h, '#5b2a17', '#d99a3e', '#f8e4b4'),
  },
  juragan: {
    shorts: '#5a4632', shirt: (c, w, h) => {
      c.fillStyle = '#f4f1e8'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#c23b2e'; c.fillRect(w * 0.31, h * 0.28, w * 0.38, h); c.fillRect(w * 0.34, 0, 26, h * 0.3); c.fillRect(w * 0.66 - 26, 0, 26, h * 0.3); c.fillRect(0, h * 0.62, w, 24);
      c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '62px "Lilita One", sans-serif'; c.fillText('JURAGAN', w / 2, h * 0.52, w * 0.33);
      c.strokeStyle = '#fff'; c.lineWidth = 5; c.setLineDash([12, 8]); c.strokeRect(w * 0.4, h * 0.66, w * 0.2, h * 0.24);
    },
    sleeve: (c, w, h) => { c.fillStyle = '#f4f1e8'; c.fillRect(0, 0, w, h); },
  },
  kapten: {
    shorts: '#c5272d', cape: '#d42a30', shirt: (c, w, h) => {
      c.fillStyle = '#2459b8'; c.fillRect(0, 0, w, h); collar(c, w, '#d42a30');
      c.fillStyle = '#ffd23c'; c.beginPath(); c.arc(w / 2, h * 0.5, 104, 0, 7); c.fill(); c.lineWidth = 12; c.strokeStyle = '#d42a30'; c.stroke();
      c.fillStyle = '#d42a30'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '118px "Lilita One", sans-serif'; c.fillText('Rp', w / 2, h * 0.51);
      c.fillStyle = '#ffd23c'; c.fillRect(0, h * 0.9, w, h * 0.1);
    },
    sleeve: (c, w, h) => { c.fillStyle = '#2459b8'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd23c'; c.fillRect(0, h * 0.8, w, h); },
  },
  sultan: {
    shorts: '#3a1f4d', metal: true, shirt: (c, w, h) => { batik(c, w, h, '#e0a526', '#fbe08a', '#8a5a0c'); collar(c, w, '#3a1f4d'); c.fillStyle = '#3a1f4d'; c.fillRect(w / 2 - 24, 0, 48, h); c.fillStyle = '#ffe9a6'; for (let i = 1; i < 6; i++) { c.beginPath(); c.arc(w / 2, i * h / 6, 11, 0, 7); c.fill(); } },
    sleeve: (c, w, h) => batik(c, w, h, '#e0a526', '#fbe08a', '#8a5a0c'),
  },
};

const cache = {};
export function costume(id) {
  const d = DEF[id];
  return (cache[id] ??= {
    shirt: canvasTexture(1024, 512, d.shirt), sleeve: canvasTexture(512, 128, d.sleeve),
    shorts: d.shorts, cape: d.cape, metal: !!d.metal,
  });
}
