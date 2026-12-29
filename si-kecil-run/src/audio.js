// Semua suara disintesis dengan WebAudio: tanpa berkas, tanpa masalah lisensi.
import { mainkan, kayu } from './lagu.js';

const hz = (m) => 440 * 2 ** ((m - 69) / 12);
// Volume tiap pilihan di Pengaturan: mati, pelan, sedang, keras. Musik tetap di bawah suara area.
const VOL = { sfx: [0, 0.25, 0.5, 0.85], music: [0, 0.04, 0.075, 0.14], alam: [0, 0.2, 0.45, 0.8] };
const TERUS = new Set(['hujan', 'daun', 'air', 'angin', 'ombak', 'jalan', 'ramai']); // latar menyambung; bunyi lain dijarangkan
const JARANG = 2.2;

export class Audio {
  constructor() { this.sfx = this.alamOn = this.music = 2; this.tempo = 1; this.step = 0; this.playing = true; this.mode = 'menu'; this.area = 'desa'; }

  /** Harus dipanggil dari ketukan/klik pertama pemain. */
  unlock() {
    if (!this.ctx) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return;
      try { this.ctx = new C(); } catch { return; }
      this.out = this.ctx.createDynamicsCompressor(); this.out.connect(this.ctx.destination);
      this.sBus = this.ctx.createGain(); this.sBus.gain.value = VOL.sfx[this.sfx]; this.sBus.connect(this.out);
      this.mBus = this.ctx.createGain(); this.mBus.gain.value = 0; this.mBus.connect(this.halus(2600));
      this.aBus = this.ctx.createGain(); this.aBus.gain.value = 0; this.aBus.connect(this.halus(2600)); this.alam = {}; // suara alam
      const n = this.ctx.sampleRate; this.noiseBuf = this.ctx.createBuffer(1, n, n); const d = this.noiseBuf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      this.nextT = this.ctx.currentTime + 0.1;
      setInterval(() => this.schedule(), 60);
    }
    // iPhone memakai keadaan 'interrupted' setelah telepon masuk atau layar terkunci
    if (!['running', 'closed'].includes(this.ctx.state) && !document.hidden) this.ctx.resume().catch(() => {});
  }
  setVolume({ sfx, music, alam }) {
    this.sfx = sfx; this.music = music; this.alamOn = alam;
    this.sBus?.gain.setTargetAtTime(VOL.sfx[sfx], this.ctx.currentTime, 0.02);
  }
  /** Meredam nada tinggi supaya suara latar lembut di telinga. */
  halus(freq) { const f = this.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq; f.Q.value = 0.3; f.connect(this.out); return f; }
  suspend() { this.ctx?.suspend().catch(() => {}); }

  tone(f, t, len, { type = 'sine', vol = 0.3, to, bus = this.sBus } = {}) {
    const o = this.ctx.createOscillator(); const g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(bus); o.start(t); o.stop(t + len + 0.02);
  }
  noise(t, len, freq, vol, bus = this.sBus, type = 'bandpass') {
    const s = this.ctx.createBufferSource(); s.buffer = this.noiseBuf; const f = this.ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(f).connect(g).connect(bus); s.start(t, Math.random() * 0.5); s.stop(t + len);
  }

  /** Desing yang menyapu dari `a` ke `b` Hz; `naik`: makin keras sampai akhir. */
  sapu(t, len, a, b, vol, naik) {
    const s = this.ctx.createBufferSource(); s.buffer = this.noiseBuf; s.loop = true; const f = this.ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.1; const g = this.ctx.createGain();
    f.frequency.setValueAtTime(a, t); f.frequency.exponentialRampToValueAtTime(b, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + len * (naik ? 0.95 : 0.35)); g.gain.exponentialRampToValueAtTime(0.0001, t + len + 0.04);
    s.connect(f).connect(g).connect(this.sBus); s.start(t); s.stop(t + len + 0.06);
  }
  /** Paduan alat tiup: gergaji berlapis yang terbuka lalu meredup. */
  paduan(t, notes, len, vol) {
    const f = this.ctx.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 0.6; f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(2600, t + 0.12); f.frequency.exponentialRampToValueAtTime(500, t + len);
    const g = this.ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.05); g.gain.setTargetAtTime(vol * 0.7, t + 0.1, 0.3); g.gain.setTargetAtTime(0.0001, t + len * 0.6, len * 0.14);
    f.connect(g).connect(this.sBus);
    for (const m of notes) for (const d of [-6, 6]) { const o = this.ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(m); o.detune.value = d; o.connect(f); o.start(t); o.stop(t + len + 0.1); }
  }

  /** Bunyi yang membesar lalu mengecil: angin, air. */
  embus(t, len, freq, vol, q = 1.5) {
    const s = this.ctx.createBufferSource(); s.buffer = this.noiseBuf; s.loop = true; const f = this.ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = q; const g = this.ctx.createGain();
    f.frequency.setValueAtTime(freq, t); f.frequency.linearRampToValueAtTime(freq * 1.6, t + len * 0.45); f.frequency.linearRampToValueAtTime(freq * 0.8, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol * 0.6, t + len * 0.45); g.gain.linearRampToValueAtTime(0.0001, t + len);
    s.connect(f).connect(g).connect(this.aBus); s.start(t); s.stop(t + len + 0.05);
  }
  tawa(t, vol, bus) { // tawa melengking yang makin turun
    for (let i = 0; i < 9; i++) this.tone(980 - i * 48 + (i % 2) * 60, t + i * 0.13 + i * i * 0.004, 0.13, { to: 700 - i * 42, type: 'triangle', vol: vol * (1 - i * 0.07), bus });
  }

  /** Suara khas tiap area, lebih menonjol daripada musik; punya tombol sendiri di Pengaturan. */
  ambience(now) {
    const bus = this.aBus; const R = Math.random;
    if (this.alamArea !== this.area) { this.alamArea = this.area; this.alam = {}; } // area baru langsung terdengar
    const tiap = (id, a, b, fn) => { // jalankan fn dengan jeda acak a..b detik
      const at = this.alam[id]; if (at === undefined || at < now - 1) { this.alam[id] = now + (a < 4 ? 0 : 1 + R() * Math.min(7, b)); return; }
      if (now < at) return; this.alam[id] = now + (a + R() * (b - a)) * (TERUS.has(id) ? 1 : JARANG); fn(now + 0.03);
    };
    const T = (f, t, len, to, vol, type) => this.tone(f, t, len, { to, vol, type, bus });
    const kicau = (t, vol) => { const f = 2300 + R() * 1500; const n = 2 + Math.floor(R() * 4); for (let i = 0; i < n; i++) T(f, t + i * 0.13, 0.1, f * (i % 2 ? 0.8 : 1.25), vol); };
    if (this.hujan) tiap('hujan', 0.9, 1, (t) => { this.embus(t, 2.2, 3200, 0.3, 0.4); this.embus(t, 2.2, 900, 0.22, 0.5); });
    if (this.area === 'desa') { // pagi di kampung
      tiap('daun', 2.5, 3, (t) => this.embus(t, 5, 900, 0.16, 0.8));
      tiap('burung', 1, 2.6, (t) => kicau(t, 0.2));
      tiap('kokok', 9, 17, (t) => [[620, 0.14], [760, 0.14], [900, 0.2], [820, 0.65]].reduce((x, [f, l]) => { T(f, x, l, f * 0.86, 0.17, 'sawtooth'); T(f * 2, x, l, f * 1.72, 0.05); return x + l + 0.03; }, t));
      tiap('petok', 4, 9, (t) => { for (let i = 0; i < 4; i++) T(i === 3 ? 640 : 470, t + i * 0.19, i === 3 ? 0.2 : 0.07, i === 3 ? 420 : 380, 0.12, 'square'); });
      tiap('motor', 11, 22, (t) => { T(82, t, 3.4, 64, 0.2, 'sawtooth'); T(123, t, 3.4, 96, 0.1, 'square'); this.embus(t, 3.4, 240, 0.5, 1); });
      tiap('kentongan', 14, 26, (t) => [0, 0.2, 0.4, 0.75, 0.95, 1.15].forEach((d) => kayu(this.ctx, bus, t + d, 610, 0.4)));
    } else if (this.area === 'bukit') { // angin lereng dan gemericik air
      tiap('air', 2, 2.4, (t) => this.embus(t, 4.6, 1900, 0.2, 0.5));
      tiap('tetes', 0.25, 0.7, (t) => { const f = 700 + R() * 900; T(f, t, 0.07, f * 1.7, 0.07); });
      tiap('angin', 3, 5, (t) => this.embus(t, 6, 380, 0.75, 2));
      tiap('burung', 2.5, 5.5, (t) => { const f = 1700 + R() * 700; for (const [d, v] of [[0, 0.2], [0.42, 0.08], [0.84, 0.035]]) { T(f, t + d, 0.16, f * 1.3, v); T(f * 1.3, t + d + 0.17, 0.2, f * 0.95, v); } }); // bergema di lembah
      tiap('elang', 9, 17, (t) => { T(2500, t, 0.9, 1500, 0.17, 'triangle'); T(2500, t + 0.7, 0.9, 1500, 0.06, 'triangle'); });
      tiap('kambing', 12, 24, (t) => { for (let i = 0; i < 7; i++) T(i % 2 ? 470 : 530, t + i * 0.085, 0.1, i % 2 ? 440 : 500, 0.12, 'sawtooth'); });
    } else if (this.area === 'pantai') { // ombak dan camar
      tiap('ombak', 3.4, 4.6, (t) => { this.embus(t, 5.4, 520, 0.52, 0.5); this.embus(t + 1.7, 3.6, 2600, 0.17, 0.4); });
      tiap('camar', 3, 7, (t) => { const n = 2 + Math.floor(R() * 3); for (let i = 0; i < n; i++) { T(1250, t + i * 0.34, 0.12, 1750, 0.13, 'triangle'); T(1750, t + i * 0.34 + 0.11, 0.2, 1050, 0.13, 'triangle'); } });
      tiap('angin', 4, 6, (t) => this.embus(t, 6, 700, 0.3, 1));
      tiap('lonceng', 12, 22, (t) => { for (const d of [0, 0.55]) for (const [f, v] of [[880, 0.17], [2210, 0.07]]) T(f, t + d, 1.3, undefined, v); }); // lonceng perahu
      tiap('perahu', 13, 24, (t) => { for (let i = 0; i < 26; i++) T(95, t + i * 0.12, 0.07, 60, 0.2 * Math.sin(((i + 1) / 27) * Math.PI), 'square'); });
    } else if (this.area === 'kota') { // lalu lintas
      tiap('jalan', 2.6, 3.2, (t) => { this.embus(t, 5.4, 210, 0.95, 0.7); this.embus(t, 5.4, 800, 0.16, 0.6); });
      tiap('lewat', 5, 9, (t) => { T(150, t, 2.4, 95, 0.17, 'sawtooth'); this.embus(t, 2.4, 480, 0.5, 1); });
      tiap('klakson', 5, 11, (t) => { const f = 340 + R() * 120; for (const d of R() < 0.5 ? [0, 0.24] : [0]) for (const k of [1, 1.26]) T(f * k, t + d, 0.17, undefined, 0.09, 'square'); });
      tiap('kereta', 17, 30, (t) => { for (const f of [311, 370, 466]) T(f, t, 1.1, undefined, 0.075, 'sawtooth'); for (let i = 0; i < 10; i++) this.noise(t + 0.9 + i * 0.19 + (i % 2) * 0.05, 0.07, 900, 0.3, bus); });
      tiap('kring', 9, 18, (t) => { for (let i = 0; i < 6; i++) T(2600, t + i * 0.055, 0.12, undefined, 0.09, 'triangle'); }); // bel sepeda
      tiap('rem', 15, 28, (t) => this.embus(t, 0.9, 3800, 0.22, 3));
    } else if (this.area === 'pasar') { // keramaian
      tiap('ramai', 1.7, 2.1, (t) => { this.embus(t, 3.6, 430 + R() * 120, 0.8, 1.6); this.embus(t + 0.4, 3, 1000 + R() * 300, 0.26, 2); });
      tiap('sorak', 7, 13, (t) => { for (const f of [700, 830, 960]) T(f, t + R() * 0.15, 1.1, f * 1.35, 0.06, 'triangle'); this.embus(t, 1.5, 1500, 0.3, 1.2); }); // wahana berputar
      tiap('hadiah', 8, 15, (t) => [84, 88, 91, 96, 91, 96].forEach((m, i) => T(hz(m), t + i * 0.08, 0.2, undefined, 0.11, 'triangle')));
      tiap('balon', 9, 18, (t) => this.noise(t, 0.09, 1500, 0.8, bus));
      tiap('kembangapi', 14, 26, (t) => { T(500, t, 0.8, 1900, 0.09); this.noise(t + 0.9, 0.5, 600, 0.9, bus); for (let i = 0; i < 9; i++) this.noise(t + 1.15 + R() * 0.7, 0.05, 4500, 0.28, bus); });
    } else { // malam angker
      tiap('jangkrik', 0.55, 1, (t) => { for (let i = 0; i < 4; i++) T(4300, t + i * 0.055, 0.035, undefined, 0.09); });
      tiap('angin', 3, 4.5, (t) => this.embus(t, 6.5, 300, 2, 7));
      tiap('hantu', 6, 12, (t) => { for (const d of [0, 0.42]) { T(410, t + d, d ? 0.6 : 0.26, 340, 0.34); T(820, t + d, d ? 0.5 : 0.2, 680, 0.06); } }); // burung hantu
      tiap('lolong', 13, 24, (t) => { T(330, t, 0.7, 560, 0.22, 'triangle'); T(560, t + 0.62, 1.6, 390, 0.22, 'triangle'); });
      tiap('derit', 10, 20, (t) => { for (let i = 0; i < 9; i++) T(300 + i * 26, t + i * 0.09 + R() * 0.03, 0.08, 340 + i * 30, 0.09, 'sawtooth'); }); // pintu tua
      tiap('tawa', 13, 26, (t) => this.tawa(t, 0.2, bus));
    }
  }

  play(name, n = 0) {
    if (!this.sfx || !this.ctx || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    const up = (list, d, o) => list.forEach((m, i) => this.tone(hz(m), t + i * d, 0.22, o));
    switch (name) {
      case 'coin': { const f = hz([84, 86, 88, 91, 93][n % 5]); this.tone(f, t, 0.07, { type: 'triangle', vol: 0.22 }); this.tone(f * 1.335, t + 0.05, 0.16, { type: 'triangle', vol: 0.22 }); break; }
      case 'note': this.noise(t, 0.08, 5200, 0.18); up([76, 77, 81], 0.05, { type: 'triangle', vol: 0.25 }); break;
      case 'bonus': up([69, 72, 76, 77, 81], 0.07, { type: 'triangle', vol: 0.3 }); break;
      case 'power': up([64, 71, 76, 83], 0.06, { type: 'square', vol: 0.09 }); break;
      case 'jump': this.tone(260, t, 0.2, { to: 620, vol: 0.2 }); break;
      case 'slide': this.noise(t, 0.38, 1100, 0.3); break;
      case 'lane': this.noise(t, 0.09, 2300, 0.12); break;
      case 'bump': this.tone(150, t, 0.2, { to: 60, type: 'square', vol: 0.18 }); this.noise(t, 0.12, 500, 0.4); break;
      case 'shield': this.noise(t, 0.3, 3000, 0.3); this.tone(900, t, 0.35, { to: 220, vol: 0.25 }); break;
      case 'crash': this.noise(t, 0.45, 380, 0.9, this.sBus, 'lowpass'); this.tone(170, t, 0.4, { to: 42, type: 'sawtooth', vol: 0.25 }); [67, 64, 60, 55].forEach((m, i) => this.tone(hz(m), t + 0.45 + i * 0.16, 0.26, { type: 'triangle', vol: 0.22 })); break;
      case 'hantu': this.tawa(t + 0.35, 0.2, this.sBus); break;
      case 'muncul': // tanah pecah lalu jeritan dawai sumbang
        this.tone(95, t, 0.5, { to: 32, vol: 0.6 }); this.noise(t, 0.3, 420, 0.7, this.sBus, 'lowpass');
        for (const f of [622, 659, 932, 988]) this.tone(f, t + 0.03, 0.55, { to: f * 1.12, type: 'sawtooth', vol: 0.055 });
        break;
      // film pembuka
      case 'film-awal': this.tone(41, t, 2.6, { to: 62, vol: 0.28 }); this.tone(82, t, 2.6, { to: 110, type: 'triangle', vol: 0.16 }); this.noise(t, 0.5, 260, 0.6, this.sBus, 'lowpass'); break;
      case 'film-langkah': this.tone(110, t, 0.13, { to: 48, vol: 0.42 }); this.noise(t, 0.06, 1500, 0.14); break;
      case 'film-desing': this.sapu(t, 0.55, 500, 3200, 0.3); break;
      case 'film-lompat': this.sapu(t, 0.9, 400, 5200, 0.36); up([62, 69, 74, 78, 81, 86], 0.075, { type: 'triangle', vol: 0.17 }); break;
      case 'film-koin': { const f = hz([74, 76, 78, 81, 83, 86, 88, 90, 93, 95, 98][Math.min(10, Math.floor(n * 9 + Math.random() * 2))]); this.tone(f, t, 0.16, { type: 'triangle', vol: 0.07 + n * 0.05 }); this.tone(f * 2.76, t, 0.05, { vol: 0.025 }); break; }
      case 'film-naik': this.sapu(t, 1.45, 180, 4200, 0.42, true); for (const m of [38, 45, 50]) this.tone(hz(m), t, 1.45, { to: hz(m + 12), type: 'triangle', vol: 0.12 }); break;
      case 'film-hentak': // dentuman lalu paduan terompet D mayor
        this.tone(98, t, 1.5, { to: 27, vol: 0.5 }); this.noise(t, 0.35, 700, 0.45, this.sBus, 'lowpass'); this.noise(t, 1.8, 5200, 0.16, this.sBus, 'highpass'); this.paduan(t, [38, 50, 57, 62, 66, 69], 2.1, 0.09); break;
      case 'film-nama': up([74, 76, 78, 81, 83, 86, 88, 90, 93, 98], 0.055, { type: 'triangle', vol: 0.13 }); break;
      case 'film-studio': this.tone(73, t, 1.1, { to: 36, vol: 0.32 }); this.paduan(t, [43, 55, 59, 62, 67, 71], 0.95, 0.085); this.paduan(t + 0.95, [38, 50, 57, 62, 66, 74], 1.7, 0.1); up([86, 90, 93], 0.12, { type: 'triangle', vol: 0.14 }); break;
      case 'film-pecah': this.sapu(t, 0.8, 600, 6000, 0.4, true); for (let i = 0; i < 12; i++) this.tone(hz([86, 88, 90, 93, 95, 98][i % 6]), t + i * 0.045, 0.2, { type: 'triangle', vol: 0.08 }); this.tone(80, t + 0.75, 0.7, { to: 34, vol: 0.28 }); break;
      case 'petir': this.noise(t, 0.12, 2600, 0.7); this.noise(t + 0.08, 1.7, 190, 1, this.sBus, 'lowpass'); this.tone(70, t + 0.05, 1.2, { to: 30, vol: 0.4 }); break;
      case 'padam': this.tone(420, t, 0.7, { to: 38, type: 'sawtooth', vol: 0.2 }); this.noise(t, 0.08, 3800, 0.4); break;
      case 'petok': for (let i = 0; i < 9; i++) this.tone(i % 3 === 2 ? 660 : 480, t + i * 0.1, i % 3 === 2 ? 0.16 : 0.07, { to: 400, type: 'square', vol: 0.11 }); break;
      case 'naik': for (const d of [0, 0.17]) { this.tone(523, t + d, 0.13, { type: 'square', vol: 0.1 }); this.tone(659, t + d, 0.13, { type: 'square', vol: 0.1 }); } this.tone(90, t + 0.3, 0.6, { to: 230, type: 'sawtooth', vol: 0.16 }); break;
      case 'seruduk': this.noise(t, 0.2, 700, 0.8); this.tone(210, t, 0.22, { to: 70, type: 'square', vol: 0.2 }); this.tone(1250, t + 0.03, 0.12, { to: 1900, type: 'triangle', vol: 0.12 }); break;
      case 'bos-desa': // klakson telolet
        [67, 71, 74, 79, 74, 71, 74].forEach((m, i) => { for (const o of [0, 4]) this.tone(hz(m + o), t + i * 0.13, 0.15, { type: 'square', vol: 0.1 }); }); this.tone(60, t, 1.2, { to: 85, type: 'sawtooth', vol: 0.25 }); break;
      case 'bos-bukit': this.noise(t, 1.8, 160, 1, this.sBus, 'lowpass'); for (let i = 0; i < 6; i++) this.tone(75, t + i * 0.24, 0.22, { to: 36, vol: 0.5 }); break;
      case 'bos-horor': // geraman berat
        for (const f of [58, 62, 87]) this.tone(f, t, 1.5, { to: f * 0.7, type: 'sawtooth', vol: 0.22 }); this.noise(t, 1.3, 330, 0.6); this.tone(180, t + 0.1, 0.9, { to: 95, type: 'square', vol: 0.12 }); break;
      case 'bos-pantai': for (let i = 0; i < 4; i++) { this.noise(t + i * 0.2, 0.06, 1700, 0.8); this.tone(320, t + i * 0.2, 0.07, { to: 140, type: 'square', vol: 0.16 }); } this.tone(95, t, 1.2, { to: 48, type: 'sawtooth', vol: 0.3 }); this.noise(t + 0.2, 1.2, 700, 0.5); break;
      case 'bos-kota': for (let i = 0; i < 3; i++) { this.tone(440, t + i * 0.36, 0.17, { type: 'square', vol: 0.12 }); this.tone(330, t + i * 0.36 + 0.18, 0.17, { type: 'square', vol: 0.12 }); } this.tone(50, t, 1.3, { to: 120, type: 'sawtooth', vol: 0.28 }); break;
      case 'bos-pasar': [0, 0.2, 0.4, 0.5, 0.6, 0.8].forEach((d) => { this.tone(130, t + d, 0.2, { to: 58, vol: 0.55 }); this.noise(t + d, 0.05, 1900, 0.35); }); [76, 74, 72, 69, 72, 74].forEach((m, i) => this.tone(hz(m), t + i * 0.16, 0.2, { type: 'sawtooth', vol: 0.09 })); break;
      case 'telur': for (let i = 0; i < 3; i++) this.tone(480, t + i * 0.08, 0.06, { to: 400, type: 'square', vol: 0.09 }); this.tone(660, t + 0.24, 0.16, { to: 480, type: 'square', vol: 0.1 }); up([88, 93], 0.09, { type: 'triangle', vol: 0.2 }); break;
      case 'pet-kucing': this.tone(560, t, 0.16, { to: 900, type: 'sawtooth', vol: 0.09 }); this.tone(900, t + 0.15, 0.32, { to: 470, type: 'sawtooth', vol: 0.09 }); break;
      case 'pet-ayam': [[620, 0.12], [760, 0.12], [900, 0.17], [820, 0.5]].reduce((x, [f, l]) => { this.tone(f, x, l, { to: f * 0.86, type: 'sawtooth', vol: 0.11 }); return x + l + 0.02; }, t); break;
      case 'pet-monyet': for (let i = 0; i < 5; i++) this.tone(520 + i * 70, t + i * 0.12, 0.1, { to: 820 + i * 70, type: 'triangle', vol: 0.2 }); break;
      case 'pet-tuyul': for (let i = 0; i < 5; i++) this.tone(1050 - i * 40, t + i * 0.1, 0.09, { to: 820 - i * 30, type: 'triangle', vol: 0.18 }); break;
      case 'peti': this.noise(t, 0.12, 500, 0.6); this.tone(180, t, 0.4, { to: 340, type: 'sawtooth', vol: 0.1 }); up([72, 76, 79, 84], 0.07, { type: 'triangle', vol: 0.24 }); break;
      case 'langka': up([72, 76, 79, 84, 88, 91, 96], 0.09, { type: 'triangle', vol: 0.3 }); for (const m of [60, 64, 67]) this.tone(hz(m), t + 0.6, 1.1, { type: 'triangle', vol: 0.13 }); break;
      case 'acara': up([79, 84, 86, 91], 0.05, { type: 'triangle', vol: 0.24 }); break;
      case 'naiklevel': up([67, 72, 76, 79, 84, 88], 0.09, { type: 'triangle', vol: 0.3 }); break;
      case 'area': up([60, 64, 67, 72], 0.09, { type: 'triangle', vol: 0.22 }); break;
      case 'fall': this.tone(850, t, 0.85, { to: 110, vol: 0.28 }); this.noise(t + 0.85, 0.25, 260, 0.8, this.sBus, 'lowpass'); break;
      case 'record': up([69, 69, 72, 76, 77, 76, 77, 81], 0.11, { type: 'triangle', vol: 0.32 }); break;
      case 'buy': up([79, 84, 91], 0.06, { type: 'triangle', vol: 0.28 }); break;
      case 'click': this.tone(620, t, 0.05, { type: 'triangle', vol: 0.18 }); break;
    }
  }

  /** Ganti suasana: 'menu' tenang, 'run' ramai. Lagu mulai lagi dari awal. */
  setMode(mode) { this.mode = mode; this.step = 0; this.playing = true; }

  schedule() {
    const c = this.ctx;
    const alam = this.playing && c.state === 'running' ? this.alamOn : 0;
    if (this.wasAlam !== alam) { this.wasAlam = alam; this.aBus.gain.setTargetAtTime(VOL.alam[alam], c.currentTime, 0.1); }
    if (alam) this.ambience(c.currentTime);
    const on = this.playing && c.state === 'running' ? this.music : 0;
    // meredam nada panjang dengan halus saat jeda atau musik dimatikan
    if (this.wasOn !== on) { this.wasOn = on; this.mBus.gain.setTargetAtTime(VOL.music[on], c.currentTime, on ? 0.03 : 0.12); }
    if (!on) { this.nextT = c.currentTime + 0.1; return; }
    if (this.nextT < c.currentTime) this.nextT = c.currentTime + 0.05; // tab sempat tertahan
    const run = this.mode === 'run';
    while (this.nextT < c.currentTime + 0.25) {
      const dur = run ? 0.185 / Math.min(1.35, Math.max(0.95, 0.8 + this.tempo * 0.2)) * (this.area === 'horor' ? 1.25 : 1) : 0.31;
      mainkan(c, this.mBus, this.noiseBuf, this.step++, this.nextT, dur, run, this.area);
      this.nextT += dur;
    }
  }
}
