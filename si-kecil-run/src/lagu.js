// Musik latar tipis yang berbeda untuk tiap area. Sengaja pelan: suara alam di audio.js yang utama.
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
export const PUTARAN = 64; // langkah sebelum lagu berulang

/** Memainkan satu langkah lagu pada waktu t. `lari` = versi ramai saat bermain. */
export function mainkan(ctx, bus, noise, step, t, dur, lari, area = 'desa') {
  LAGU[area](ctx, bus, noise, step % PUTARAN, t, dur, lari);
}

const LAGU = {
  // Desa: gitar akustik riang dan ketukan kentongan bambu
  desa(ctx, bus, noise, i, t, dur, lari) {
    const [akar, ...nada] = [[48, 60, 64, 67], [53, 60, 65, 69], [55, 59, 62, 67], [48, 60, 64, 67]][(i >> 4) % 4];
    const k = i % 16;
    if (k % 8 === 0) petik(ctx, bus, t, hz(k ? akar + 7 : akar), 0.42, 0.7);
    if (lari ? [2, 3, 6, 10, 11, 14].includes(k) : k % 4 === 2) nada.forEach((n, j) => petik(ctx, bus, t + j * 0.012, hz(n), 0.15, 0.35));
    const m = { 0: 76, 3: 79, 6: 76, 8: 72, 11: 74, 14: 72, 32: 79, 35: 81, 38: 79, 40: 74, 43: 76, 46: 74, 48: 72 }[i];
    if (m) petik(ctx, bus, t, hz(m), 0.24, 0.6);
    if (lari && [0, 3, 6, 10, 12].includes(k)) kayu(ctx, bus, t, k % 6 ? 720 : 540);
  },
  // Bukit: hamparan nada lapang dan denting jernih
  bukit(ctx, bus, noise, i, t, dur, lari) {
    const [akar, ...nada] = [[50, 57, 62, 66], [47, 54, 62, 66], [43, 55, 59, 62], [45, 57, 61, 64]][(i >> 4) % 4];
    const k = i % 16;
    if (k === 0) for (const n of [akar, ...nada]) suara(ctx, bus, t, hz(n), 0.1, dur * 19, 'sine', dur * 5);
    if (lari ? k % 2 === 0 : k % 4 === 0) petik(ctx, bus, t, hz(nada[[0, 1, 2, 1][(k >> 1) % 4]] + 12), 0.13, 1.3);
  },
  // Horor: dengung sumbang, detak jantung, dan kotak musik yang fals
  horor(ctx, bus, noise, i, t, dur, lari) {
    if (i % 32 === 0) for (const f of [55, 58.4, 110.7, 156]) suara(ctx, bus, t, f, f < 100 ? 0.3 : 0.08, dur * 36, 'sine', dur * 12);
    if (i % 8 === 0 || i % 8 === 2) detak(ctx, bus, t, i % 8 ? 0.5 : 0.85);
    const m = { 4: 88, 7: 87, 10: 83, 20: 84, 23: 82, 26: 76, 44: 87, 50: 82, 53: 81 }[i];
    if (m) { suara(ctx, bus, t, hz(m) * (1 + 0.009 * Math.sin(i * 3)), 0.09, 1.5); suara(ctx, bus, t, hz(m) * 3.01, 0.025, 0.5); }
  },
};

export function suara(ctx, bus, t, f, vol, len, type = 'sine', attack = 0.004) {
  const o = ctx.createOscillator(); const g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(bus); o.start(t); o.stop(t + len + 0.03);
  return o;
}
function petik(ctx, bus, t, f, vol, len) { // senar
  suara(ctx, bus, t, f, vol, len, 'triangle', 0.003);
  suara(ctx, bus, t, f * 2.003, vol * 0.4, len * 0.5, 'triangle', 0.003);
  suara(ctx, bus, t, f * 3.01, vol * 0.18, len * 0.22, 'sine', 0.002);
}
export function kayu(ctx, bus, t, f, vol = 0.22) { suara(ctx, bus, t, f, vol, 0.09, 'sine', 0.002); suara(ctx, bus, t, f * 2.4, vol * 0.4, 0.04, 'sine', 0.002); }
function detak(ctx, bus, t, vol) { for (const [f, to, v] of [[72, 44, vol], [140, 80, vol * 0.35]]) suara(ctx, bus, t, f, v, 0.22).frequency.exponentialRampToValueAtTime(to, t + 0.18); }
