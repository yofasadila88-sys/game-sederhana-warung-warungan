import { canvasTexture } from './atlas.js';

export const FACE_W = 0.56; // lebar proyeksi tekstur wajah (satuan kepala)
// Ciri wajah tiap karakter
export const LOOKS = {
  syereyansh: { skin: '#d3976b', eye: 1.16, lid: 1, browY: 0.055, brow: [1.1, 1.25], blush: 0.38, mouthY: -0.137, mouth: 1.2, lipTop: '#c9605a', lip: '#cf6660', lipLow: '#e58d84', lipLine: '#8c3835' },
  mutia: { skin: '#d9a47c', eye: 1.12, lid: 0.95, browY: 0.05, brow: [1.05, 1.7], blush: 0.2, mouthY: -0.14, mouth: 1.12, lipTop: '#b9555a', lip: '#c4646a', lipLow: '#d98486', lipLine: '#7d3238', lash: true },
  rara: { skin: '#dea985', eye: 1.08, lid: 0.86, browY: 0.056, brow: [1.12, 2.1], blush: 0.24, mouthY: -0.142, mouth: 1.16, lipTop: '#a3262f', lip: '#b32c36', lipLow: '#cd4a50', lipLine: '#641720', lash: true, mole: [0.03, -0.114] },
  oki: { skin: '#c98e64', eye: 1.05, lid: 0.8, browY: 0.044, brow: [1.16, 2.3], blush: 0.1, mouthY: -0.146, mouth: 1.16, lipTop: '#a0605a', lip: '#ae6d66', lipLow: '#c4877c', lipLine: '#6a3631', thick: true },
  sriyanto: { skin: '#bb845a', eye: 1.02, lid: 0.68, browY: 0.034, brow: [1.2, 2.5], blush: 0.12, mouthY: -0.156, mouth: 1.12, lipTop: '#94574d', lip: '#a3655b', lipLow: '#b87b6f', lipLine: '#5c2f28', adult: true },
  muntolip: { skin: '#b57a54', eye: 1.05, lid: 0.78, browY: 0.042, brow: [1.16, 2.1], blush: 0.08, mouthY: -0.148, mouth: 1.16, lipTop: '#87504b', lip: '#955c55', lipLow: '#ad746a', lipLine: '#552b27', thick: true },
  alya: { skin: '#cf9870', eye: 1.13, lid: 0.9, browY: 0.049, brow: [1.08, 1.85], blush: 0.16, mouthY: -0.142, mouth: 1.18, lipTop: '#a84a60', lip: '#b5586c', lipLow: '#cf7d8b', lipLine: '#6f2c3c', lash: true },
  manto: { skin: '#b67c53', eye: 1.06, lid: 0.76, browY: 0.04, brow: [1.2, 2.5], blush: 0.1, mouthY: -0.148, mouth: 1.22, lipTop: '#94544a', lip: '#a3625a', lipLow: '#b9786c', lipLine: '#5c2b26', adult: true },
};
const N = 1024;
const U = N / FACE_W;

// Bentuk ekspresi: open = bukaan mata, brow = [tinggi, miring], mouth = jenis mulut
const EXPR = {
  netral: { open: 1, brow: [0, 0], mouth: 'pout' },
  kedip: { open: 0, brow: [0, 0], mouth: 'pout' },
  senyum: { open: 0.95, brow: [0.006, 0], mouth: 'smile' },
  ketawa: { open: -1, brow: [0.012, 0], mouth: 'laugh' },
  kaget: { open: 1.2, brow: [0.02, 0.1], mouth: 'oh' },
  sedih: { open: 0.75, brow: [0.004, 0.42], mouth: 'sad' },
};

function draw(c, ex, L) {
  const { brow, mouth } = EXPR[ex];
  const open = EXPR[ex].open * (EXPR[ex].open > 0 ? L.lid : 1);
  const SKIN = L.skin;
  c.fillStyle = SKIN; c.fillRect(0, 0, N, N);
  c.translate(N / 2, N / 2); c.scale(U, -U); // koordinat kepala, y ke atas
  c.lineCap = c.lineJoin = 'round';
  const blob = (x, y, r, rgb, a, sy = 1) => {
    c.save(); c.translate(x, y); c.scale(1, sy);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`);
    c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r); c.restore();
  };
  // rona dan bayangan halus kulit
  blob(0, 0.1, 0.17, '255,226,190', 0.4, 0.6);
  for (const s of [-1, 1]) {
    blob(s * 0.125, -0.095, 0.085, '225,95,75', L.blush);
    blob(s * 0.085, 0.012, 0.075, '165,95,65', 0.22, 0.7);
  }
  blob(0, -0.092, 0.035, '170,85,60', 0.3, 0.5);
  blob(0, -0.05, 0.022, '255,236,214', 0.5, 1);
  blob(0, -0.183, 0.05, '175,95,68', 0.26, 0.35);

  for (const s of [-1, 1]) {
    c.save(); c.translate(s * 0.083, -0.018); c.scale(s * L.eye, L.eye);
    // s=1: sudut luar mata ada di +x
    const w = 0.041; const h = 0.029 * Math.abs(open);
    if (open <= 0) {
      c.strokeStyle = '#33211b'; c.lineWidth = 0.0065; c.beginPath();
      if (open < 0) { c.moveTo(-w, -0.006); c.quadraticCurveTo(0, 0.03, w, -0.006); }
      else { c.moveTo(-w, -0.002); c.quadraticCurveTo(0, -0.02, w, 0); }
      c.stroke();
    } else {
      const eye = new Path2D();
      eye.moveTo(-w, -0.006);
      eye.bezierCurveTo(-w * 0.55, h * 1.15, w * 0.6, h * 1.2, w, 0.003);
      eye.bezierCurveTo(w * 0.6, -h * 0.95, -w * 0.5, -h * 0.95, -w, -0.006);
      c.save(); c.clip(eye);
      c.fillStyle = '#fbf7f2'; c.fillRect(-0.1, -0.1, 0.2, 0.2);
      const r = ex === 'kaget' ? 0.021 : 0.0255; // iris besar dan gelap
      const g = c.createRadialGradient(-s * 0.002, -0.006, 0.002, -s * 0.002, 0, r);
      g.addColorStop(0, '#5d3a26'); g.addColorStop(0.55, '#2d1a12'); g.addColorStop(1, '#120a08');
      c.fillStyle = g; c.beginPath(); c.arc(-s * 0.002, 0, r, 0, 7); c.fill();
      c.fillStyle = '#080505'; c.beginPath(); c.arc(-s * 0.002, 0, r * 0.52, 0, 7); c.fill();
      c.fillStyle = 'rgba(40,18,10,.35)'; c.fillRect(-0.1, h * 0.55, 0.2, 0.05);
      c.fillStyle = '#fff'; c.beginPath(); c.ellipse(-s * 0.002 + s * 0.009, 0.009, 0.0062, 0.0072, 0, 0, 7); c.fill();
      c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(-s * 0.002 - s * 0.009, -0.01, 0.0032, 0, 7); c.fill();
      c.restore();
      // garis bulu mata atas + lipatan kelopak
      c.strokeStyle = '#2a1712'; c.lineWidth = 0.0062; c.beginPath(); c.moveTo(-w, -0.006);
      c.bezierCurveTo(-w * 0.55, h * 1.15, w * 0.6, h * 1.2, w + 0.004, 0.004); c.stroke();
      if (L.lash) { c.lineWidth = 0.0055; c.beginPath(); c.moveTo(w * 0.7, h * 0.55); c.quadraticCurveTo(w, h * 0.35, w + 0.011, h * 0.42); c.stroke(); }
      c.strokeStyle = 'rgba(120,62,42,.5)'; c.lineWidth = 0.0026; c.beginPath(); c.moveTo(-w * 0.8, 0.013);
      c.bezierCurveTo(-w * 0.4, h * 1.5, w * 0.6, h * 1.55, w * 1.05, 0.012); c.stroke();
      c.strokeStyle = 'rgba(140,75,52,.45)'; c.beginPath(); c.moveTo(-w * 0.7, -0.017 * open); c.quadraticCurveTo(0, -h * 0.98, w * 0.85, -0.01); c.stroke();
    }
    c.restore();
    // alis tipis dan lembut
    c.save(); c.translate(s * 0.086, L.browY + brow[0]); c.scale(s * L.brow[0], L.brow[1]); c.rotate(-brow[1]);
    const g = c.createLinearGradient(-0.045, 0, 0.05, 0); g.addColorStop(0, 'rgba(58,36,27,.35)'); g.addColorStop(0.4, 'rgba(48,30,24,.8)'); g.addColorStop(1, 'rgba(58,36,27,.25)');
    if (L.adult || L.lash || L.thick) { c.fillStyle = 'rgba(30,20,17,.5)'; c.beginPath(); c.moveTo(-0.04, -0.005); c.quadraticCurveTo(0.005, 0.014, 0.047, -0.005); c.quadraticCurveTo(0.005, 0.005, -0.04, -0.009); c.fill(); }
    c.fillStyle = g; c.beginPath(); c.moveTo(-0.043, -0.004); c.quadraticCurveTo(0.005, 0.017, 0.05, -0.005); c.quadraticCurveTo(0.005, 0.006, -0.043, -0.01); c.fill();
    c.restore();
    // lubang hidung
    c.fillStyle = 'rgba(105,48,34,.75)'; c.beginPath(); c.ellipse(s * 0.0125, -0.0835, 0.0058, 0.0034, s * 0.35, 0, 7); c.fill();
    c.strokeStyle = 'rgba(160,85,60,.45)'; c.lineWidth = 0.003; c.beginPath(); c.arc(s * 0.024, -0.075, 0.011, s > 0 ? -1.3 : 1.8, s > 0 ? 1.3 : 4.4); c.stroke();
  }

  if (L.adult) { // kumis dan jenggot tipis, kerut dahi, kantung mata
    blob(0, -0.118, 0.055, '40,26,22', 0.16, 0.25); blob(0, -0.212, 0.075, '40,26,22', 0.16, 0.5);
    c.lineWidth = 0.003; c.strokeStyle = 'rgba(95,52,34,.24)';
    for (const y of [0.098, 0.118]) { c.beginPath(); c.moveTo(-0.07, y); c.quadraticCurveTo(0, y + 0.012, 0.07, y); c.stroke(); }
    for (const s of [-1, 1]) {
      c.beginPath(); c.moveTo(s * 0.05, -0.052); c.quadraticCurveTo(s * 0.085, -0.066, s * 0.118, -0.048); c.stroke();
    }
  }
  if (L.thick) { blob(0, -0.118, 0.05, '45,30,26', 0.1, 0.22); blob(0, -0.212, 0.06, '45,30,26', 0.13, 0.45); } // bayangan kumis tipis
  if (L.mole) { c.fillStyle = '#3a211b'; c.beginPath(); c.arc(...L.mole, 0.0034, 0, 7); c.fill(); }
  c.translate(0, L.mouthY); c.scale(L.mouth, L.mouth);
  const p = (d) => new Path2D(d);
  if (mouth === 'pout' || mouth === 'sad') {
    const k = mouth === 'sad' ? 1 : 0;
    c.fillStyle = L.lipTop; // bibir atas
    c.fill(p(`M-0.036 ${-0.003 - k * 0.008} C-0.024 0.008 -0.012 0.018 -0.006 0.0165 Q0 0.013 0.006 0.0165 C0.012 0.018 0.024 0.008 0.036 ${-0.003 - k * 0.008} Q0 ${0.004 + k * 0.006} -0.036 ${-0.003 - k * 0.008}Z`));
    const g = c.createLinearGradient(0, 0, 0, -0.024); g.addColorStop(0, L.lip); g.addColorStop(1, L.lipLow);
    c.fillStyle = g; // bibir bawah penuh
    c.fill(p(`M-0.034 ${-0.003 - k * 0.008} Q0 ${0.003 + k * 0.006} 0.034 ${-0.003 - k * 0.008} C0.022 -0.026 -0.022 -0.026 -0.034 ${-0.003 - k * 0.008}Z`));
    c.strokeStyle = L.lipLine; c.lineWidth = 0.003; c.stroke(p(`M-0.036 ${-0.003 - k * 0.008} Q-0.012 ${0.003 + k * 0.005} 0 ${k * 0.005} Q0.012 ${0.003 + k * 0.005} 0.036 ${-0.003 - k * 0.008}`));
    c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(-0.004, -0.0115, 0.011, 0.0028, 0, 0, 7); c.fill();
  } else if (mouth === 'smile' || mouth === 'laugh') {
    const b = mouth === 'laugh' ? 1.7 : 1;
    const m = p(`M-0.046 0.008 Q0 -0.004 0.046 0.008 C0.036 ${-0.03 * b} -0.036 ${-0.03 * b} -0.046 0.008Z`);
    c.lineWidth = 0.009; c.strokeStyle = L.lip; c.stroke(m);
    c.fillStyle = '#6d1c22'; c.fill(m);
    c.save(); c.clip(m);
    c.fillStyle = '#e8737a'; c.beginPath(); c.ellipse(0, -0.028 * b, 0.024, 0.014 * b, 0, 0, 7); c.fill();
    c.fillStyle = '#fffaf2'; c.beginPath(); c.roundRect(-0.03, -0.006, 0.06, 0.02, 0.004); c.fill();
    c.restore();
  } else {
    c.lineWidth = 0.009; c.strokeStyle = L.lip; c.fillStyle = '#5d161c';
    c.beginPath(); c.ellipse(0, -0.006, 0.019, 0.025, 0, 0, 7); c.stroke(); c.fill();
    c.fillStyle = '#e8737a'; c.beginPath(); c.ellipse(0, -0.02, 0.012, 0.008, 0, 0, 7); c.fill();
  }
}

export const EXPRESSIONS = Object.keys(EXPR);
export const faceTexture = (ex, look) => canvasTexture(N, N, (c) => draw(c, ex, LOOKS[look]));
