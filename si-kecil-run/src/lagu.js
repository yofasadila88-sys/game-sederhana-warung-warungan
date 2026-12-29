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
    const [m, p] = { 4: [81, 6], 10: [78, 5], 20: [78, 4], 24: [76, 3], 27: [74, 5], 36: [74, 4], 40: [79, 7], 52: [76, 4], 56: [73, 6] }[i] ?? []; // siulan lapang
    if (m) { suara(ctx, bus, t, hz(m), 0.13, dur * p, 'sine', 0.09); suara(ctx, bus, t + 0.35, hz(m), 0.04, dur * p, 'sine', 0.09); }
  },
  // Horor: dentum berat, dawai sumbang yang merayap naik, bisikan, detak jantung, dan kotak musik fals
  horor(ctx, bus, noise, i, t, dur, lari) {
    if (i % 32 === 0) { suara(ctx, bus, t, 62, 0.95, 2.4, 'sine', 0.01).frequency.exponentialRampToValueAtTime(27, t + 1.4); for (const f of [55, 58.3, 82.4]) gesek(ctx, bus, t, f, f, 0.16, dur * 33, 420, 5); }
    if (i % 32 === 14) for (const f of [233, 247, 262]) gesek(ctx, bus, t, f, f * 0.97, 0.06, dur * 12, 1100, 8.5);
    if (i === 44) for (const f of [311, 330, 352]) gesek(ctx, bus, t, f, f * 2.05, 0.085, dur * 19, 2600, 11); // merayap naik sampai putus di awal putaran
    if (i % 8 === 0 || i % 8 === 2) detak(ctx, bus, t, i % 8 ? 0.55 : 0.95);
    if (lari && i % 2 === 0) gesek(ctx, bus, t, ...Array(2).fill(hz([40, 41, 40, 46, 40, 41, 47, 46][(i >> 1) % 8])), i % 16 ? 0.22 : 0.32, dur * 1.1, 700, 0);
    const m = { 4: 88, 7: 87, 10: 83, 20: 84, 23: 82, 26: 76, 36: 88, 39: 82, 42: 81 }[i];
    if (m) { suara(ctx, bus, t, hz(m) * (1 + 0.012 * Math.sin(i * 3)), 0.13, 1.6); suara(ctx, bus, t, hz(m) * 3.01, 0.035, 0.5); }
    if ([18, 19, 21, 22, 52, 53, 55].includes(i)) bisik(ctx, bus, noise, t, dur * 1.5, 1900 + (i % 4) * 500);
  },
};
/** Dawai gesek: gergaji yang diredam, dengan getar `tremolo` Hz (0 = pendek menghentak). */
function gesek(ctx, bus, t, f0, f1, vol, len, terang, tremolo) {
  const o = ctx.createOscillator(); const f = ctx.createBiquadFilter(); const g = ctx.createGain();
  o.type = 'sawtooth'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len);
  f.type = 'lowpass'; f.frequency.value = terang; const naik = tremolo ? len * 0.4 : 0.015;
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + naik); g.gain.linearRampToValueAtTime(0.0001, t + len);
  o.connect(f).connect(g); o.start(t); o.stop(t + len + 0.03);
  if (!tremolo) { g.connect(bus); return; }
  const a = ctx.createGain(); a.gain.value = 0.7; const l = ctx.createOscillator(); const d = ctx.createGain(); l.frequency.value = tremolo; d.gain.value = 0.3;
  l.connect(d).connect(a.gain); g.connect(a).connect(bus); l.start(t); l.stop(t + len + 0.03);
}
function bisik(ctx, bus, noise, t, len, freq) {
  const s = ctx.createBufferSource(); s.buffer = noise; s.loop = true; const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 5; f.frequency.setValueAtTime(freq, t); f.frequency.linearRampToValueAtTime(freq * 0.7, t + len);
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.4, t + len * 0.3); g.gain.linearRampToValueAtTime(0.0001, t + len);
  s.connect(f).connect(g).connect(bus); s.start(t); s.stop(t + len + 0.03);
}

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
