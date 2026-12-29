// Gamelan degung Sunda, disintesis langsung. Lagu asli buatan sendiri.
// Laras pelog degung: da mi na ti la (tinggi ke rendah), didekati dengan nada di bawah (MIDI + sen).
const LARAS = [57, 59.05, 59.95, 63.95, 65.05]; // indeks 0..4 = la ti na mi da
export const nada = (i, okt = 0) => 440 * 2 ** ((LARAS[((i % 5) + 5) % 5] + 12 * (Math.floor(i / 5) + okt) - 69) / 12);

export const GONGAN = 32; // langkah per satu pukulan goong
const _ = null;
// Nada patokan tiap 8 langkah, untuk empat gongan
const PATOKAN = [[4, 1, 3, 0], [2, 4, 1, 0], [3, 1, 4, 2], [4, 3, 1, 0]];
// Saron/peking: melodi pokok
const SARON = [
  [9, _, 8, 9, _, 7, 6, _, 7, _, 6, 5, _, 6, 6, _, 8, _, 9, 8, _, 7, 8, _, 6, 7, 6, 5, _, 6, 5, _],
  [7, _, 7, 8, _, 9, 7, _, 9, 8, 9, _, 10, 9, 9, _, 8, _, 7, 6, _, 7, 6, _, 7, 6, 5, _, 6, 5, 5, _],
  [8, _, 9, 8, _, 7, 8, _, 6, _, 7, 6, _, 5, 6, _, 9, 8, 9, _, 10, _, 9, _, 8, 7, _, 8, 7, 6, 7, _],
  [9, _, 10, 9, _, 8, 9, _, 8, 9, 8, _, 7, 8, 8, _, 6, _, 7, 6, _, 8, 6, _, 7, 6, 5, 6, _, 5, 5, _],
];
// Suling: [langkah, nada, panjang]; diam pada gongan pertama supaya lagu bernapas
const SULING = [
  [],
  [[2, 12, 5], [8, 14, 4], [12, 13, 2], [14, 12, 3], [18, 11, 5], [24, 12, 2], [26, 11, 2], [28, 10, 5]],
  [[0, 13, 6], [7, 12, 2], [9, 11, 6], [17, 14, 3], [20, 15, 3], [23, 14, 4], [28, 13, 1], [29, 12, 4]],
  [[1, 14, 5], [7, 13, 1], [8, 14, 1], [9, 13, 6], [16, 11, 3], [19, 12, 2], [21, 11, 3], [25, 12, 1], [26, 11, 1], [27, 10, 6]],
];
// Kendang: D = dong (besar, melengkung), t = tung, p = pak, k = tepak kecil
const KENDANG_TENANG = 'D.....t.D...t...D.....t.D.t.p.D.';
const KENDANG_LARI = ['D.pkt.pkD.pktkp.D.pkt.pkDDpkt.pk', 'D.pkt.pkD.pktkp.DkpkttpkD.DDptpD'];

/** Memainkan satu langkah lagu pada waktu t. `lari` = versi ramai saat bermain. */
export function mainkan(ctx, bus, noise, step, t, dur, lari, area = 'desa') {
  if (area === 'bukit') return kacapiSuling(ctx, bus, noise, step, t, dur, lari);
  if (area === 'horor') return mencekam(ctx, bus, noise, step, t, dur, lari);
  const g = Math.floor(step / GONGAN) % 4;
  const i = step % GONGAN;
  const pat = PATOKAN[g][i >> 3];

  if (i === 0) goong(ctx, bus, t, nada(0, -2), 0.85, 5.5);
  else if (i === 16) goong(ctx, bus, t, nada(3, -2), 0.38, 2.6);
  if (i % 8 === 0) logam(ctx, bus, t, nada(pat, -1), 0.4, 2.2, 0.35); // jenglong

  // bonang: gumekan, bergantian oktaf bawah dan atas
  if (lari || i % 2 === 0) {
    const n = lari ? i : i / 2;
    const next = PATOKAN[(i >> 3) === 3 ? (g + 1) % 4 : g][((i >> 3) + 1) % 4];
    const tone = n % 4 === 3 ? next : pat;
    logam(ctx, bus, t, nada(tone, n % 2 ? 1 : 0), 0.17, 0.75, 0.6);
  }
  const s = SARON[g][i];
  if (s !== null) logam(ctx, bus, t, nada(s), 0.27, 0.9, 1);

  for (const [at, n, len] of SULING[g]) if (at === i) suling(ctx, bus, noise, t, nada(n), len * dur, at > 0);

  const k = (lari ? KENDANG_LARI[g % 2] : KENDANG_TENANG)[i];
  if (k !== '.') kendang(ctx, bus, noise, t, k, lari ? 1 : 0.6);
}

/** Perbukitan: petikan kacapi mengalir, suling di depan, kendang ringan. */
function kacapiSuling(ctx, bus, noise, step, t, dur, lari) {
  const g = Math.floor(step / GONGAN) % 4; const i = step % GONGAN; const pat = PATOKAN[g][i >> 3];
  if (i === 0) goong(ctx, bus, t, nada(0, -2), 0.6, 5);
  if (i % 8 === 0) petik(ctx, bus, t, nada(pat, -1), 0.42, 1.6);
  if (lari || i % 2 === 0) petik(ctx, bus, t, nada(pat + [0, 2, 5, 3, 7, 5, 3, 2][(lari ? i : i / 2) % 8]), 0.24, 0.9);
  if (i % 16 === 14) petik(ctx, bus, t + dur / 2, nada(pat + 8), 0.16, 0.7);
  for (const [at, n, len] of SULING[g || 1]) if (at === i) suling(ctx, bus, noise, t, nada(n), len * dur, at > 0);
  const k = KENDANG_TENANG[i];
  if (lari && k !== '.') kendang(ctx, bus, noise, t, k, 0.65);
}
/** Horor: goong berat, dengung sumbang, bonang jarang yang fals, dan detak jantung. */
function mencekam(ctx, bus, noise, step, t, dur, lari) {
  const g = Math.floor(step / GONGAN) % 4; const i = step % GONGAN;
  if (i === 0) { goong(ctx, bus, t, nada(0, -2) * 0.84, 0.8, 6); suara(ctx, bus, t, 233, 0.05, dur * 30, 'sine', dur * 12); suara(ctx, bus, t, 247.5, 0.05, dur * 30, 'sine', dur * 14); }
  if (i === 16) goong(ctx, bus, t, nada(0, -2) * 1.19, 0.4, 3.5); // sumbang terhadap goong pertama
  const n = [_, _, _, 9, _, _, 8, _, _, _, _, 6, _, _, _, _, _, _, 8, _, _, 6, _, _, 5, _, _, _, _, _, _, _][i];
  if (n !== null) logam(ctx, bus, t, nada(n + (g % 2)) * (1 + 0.012 * Math.sin(step)), 0.17, 1.8, 0.5);
  if (g % 2 && i === 8) suling(ctx, bus, noise, t, nada(6), dur * 7, true);
  if (g % 2 && i === 20) suling(ctx, bus, noise, t, nada(5) * 0.985, dur * 8, true);
  if (lari ? i % 4 < 2 : i % 8 < 2) { const o = suara(ctx, bus, t, 66, i % 2 ? 0.34 : 0.55, 0.2); o.frequency.exponentialRampToValueAtTime(44, t + 0.16); }
}
function petik(ctx, bus, t, f, vol, len) { // senar kacapi
  suara(ctx, bus, t, f, vol, len, 'triangle', 0.003);
  suara(ctx, bus, t, f * 2.003, vol * 0.45, len * 0.5, 'triangle', 0.003);
  suara(ctx, bus, t, f * 3.01, vol * 0.2, len * 0.22, 'sine', 0.002);
}

function suara(ctx, bus, t, f, vol, len, type = 'sine', attack = 0.004) {
  const o = ctx.createOscillator(); const g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(bus); o.start(t); o.stop(t + len + 0.03);
  return o;
}
/** Bilah/pencon perunggu: parsial tidak harmonis yang cepat padam membuat bunyi "ting". */
function logam(ctx, bus, t, f, vol, len, terang) {
  suara(ctx, bus, t, f, vol, len);
  suara(ctx, bus, t, f * 1.004, vol * 0.4, len * 0.8); // ombak halus
  suara(ctx, bus, t, f * 2.74, vol * 0.3 * terang, len * 0.32);
  if (f * 5.3 < 9000) suara(ctx, bus, t, f * 5.3, vol * 0.13 * terang, len * 0.12);
}
function goong(ctx, bus, t, f, vol, len) {
  const o = suara(ctx, bus, t, f, vol, len, 'sine', 0.03);
  o.frequency.linearRampToValueAtTime(f * 0.985, t + len);
  suara(ctx, bus, t, f * 1.018, vol * 0.55, len * 0.9, 'sine', 0.05); // dua nada berdekatan -> gelombang goong
  suara(ctx, bus, t, f * 2.01, vol * 0.42, len * 0.55, 'sine', 0.02);
  suara(ctx, bus, t, f * 2.97, vol * 0.16, len * 0.3);
}
function suling(ctx, bus, noise, t, f, len, lengkung) {
  const o = ctx.createOscillator(); const h = ctx.createOscillator(); const hg = ctx.createGain(); const g = ctx.createGain();
  const vib = ctx.createOscillator(); const vg = ctx.createGain();
  h.type = 'triangle'; hg.gain.value = 0.22;
  for (const [x, m] of [[o, 1], [h, 2]]) {
    x.frequency.setValueAtTime(f * m * (lengkung ? 0.945 : 1), t); // meluncur dari nada bawah
    x.frequency.exponentialRampToValueAtTime(f * m, t + 0.07);
  }
  vib.frequency.value = 5.6; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * 0.013, t + Math.min(0.5, len * 0.7));
  vib.connect(vg); vg.connect(o.frequency); vg.connect(h.frequency);
  const v = 0.2; const end = t + len;
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.05); g.gain.setValueAtTime(v, Math.max(t + 0.06, end - 0.09)); g.gain.linearRampToValueAtTime(0.0001, end + 0.03);
  o.connect(g); h.connect(hg).connect(g); g.connect(bus);
  const b = ctx.createBufferSource(); b.buffer = noise; b.loop = true; const bf = ctx.createBiquadFilter(); bf.type = 'bandpass'; bf.frequency.value = f * 2; bf.Q.value = 2; const bg = ctx.createGain(); bg.gain.value = 0.13;
  b.connect(bf).connect(bg).connect(g);
  for (const x of [o, h, vib, b]) { x.start(t); x.stop(end + 0.06); }
}
function kendang(ctx, bus, noise, t, k, vol) {
  const kulit = (len, freq, v) => {
    const s = ctx.createBufferSource(); s.buffer = noise; const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 1.2; const g = ctx.createGain();
    g.gain.setValueAtTime(v * vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(f).connect(g).connect(bus); s.start(t, (t * 7.3) % 0.8); s.stop(t + len);
  };
  if (k === 'D') { // "dong" khas Sunda: tekanan tumit menaikkan nada
    const o = suara(ctx, bus, t, 78, 0.75 * vol, 0.42); o.frequency.exponentialRampToValueAtTime(68, t + 0.07); o.frequency.exponentialRampToValueAtTime(112, t + 0.3); kulit(0.03, 500, 0.3);
  } else if (k === 't') { const o = suara(ctx, bus, t, 215, 0.4 * vol, 0.2); o.frequency.exponentialRampToValueAtTime(182, t + 0.15); } else if (k === 'p') { kulit(0.09, 1300, 0.75); suara(ctx, bus, t, 330, 0.2 * vol, 0.06); } else kulit(0.045, 2300, 0.4);
}
