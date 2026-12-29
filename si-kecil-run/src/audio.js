// Semua suara disintesis dengan WebAudio: tanpa berkas, tanpa masalah lisensi.
import { mainkan, nada } from './degung.js';

const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const MUSIC_VOL = 0.26;

export class Audio {
  constructor() { this.sfx = true; this.music = true; this.tempo = 1; this.step = 0; this.playing = true; this.mode = 'menu'; this.area = 'desa'; }

  /** Harus dipanggil dari ketukan/klik pertama pemain. */
  unlock() {
    if (!this.ctx) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return;
      try { this.ctx = new C(); } catch { return; }
      this.out = this.ctx.createDynamicsCompressor(); this.out.connect(this.ctx.destination);
      this.sBus = this.ctx.createGain(); this.sBus.gain.value = 0.5; this.sBus.connect(this.out);
      this.mBus = this.ctx.createGain(); this.mBus.gain.value = 0; this.mBus.connect(this.out);
      this.aBus = this.ctx.createGain(); this.aBus.gain.value = 0; this.aBus.connect(this.out); this.alam = {}; // suara alam
      const n = this.ctx.sampleRate; this.noiseBuf = this.ctx.createBuffer(1, n, n); const d = this.noiseBuf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      this.nextT = this.ctx.currentTime + 0.1;
      setInterval(() => this.schedule(), 60);
    }
    if (this.ctx.state === 'suspended' && !document.hidden) this.ctx.resume().catch(() => {});
  }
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

  /** Bunyi yang membesar lalu mengecil: angin, air. */
  embus(t, len, freq, vol, q = 1.5) {
    const s = this.ctx.createBufferSource(); s.buffer = this.noiseBuf; s.loop = true; const f = this.ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = q; const g = this.ctx.createGain();
    f.frequency.setValueAtTime(freq, t); f.frequency.linearRampToValueAtTime(freq * 1.6, t + len * 0.45); f.frequency.linearRampToValueAtTime(freq * 0.8, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + len * 0.45); g.gain.linearRampToValueAtTime(0.0001, t + len);
    s.connect(f).connect(g).connect(this.aBus); s.start(t); s.stop(t + len + 0.05);
  }
  tawa(t, vol, bus) { // tawa melengking yang makin turun
    for (let i = 0; i < 9; i++) this.tone(980 - i * 48 + (i % 2) * 60, t + i * 0.13 + i * i * 0.004, 0.13, { to: 700 - i * 42, type: 'triangle', vol: vol * (1 - i * 0.07), bus });
  }

  /** Suara alam tiap area; ikut tombol "Efek suara". */
  ambience(now) {
    const bus = this.aBus; const R = Math.random;
    const tiap = (id, a, b, fn) => { // jalankan fn dengan jeda acak a..b detik
      const at = this.alam[id]; if (at === undefined || at < now - 1) { this.alam[id] = now + R() * b; return; }
      if (now < at) return; this.alam[id] = now + a + R() * (b - a); fn(now + 0.03);
    };
    const burung = (t) => { const f = 2300 + R() * 1500; const n = 2 + Math.floor(R() * 4); for (let i = 0; i < n; i++) this.tone(f, t + i * 0.13, 0.09, { to: f * (i % 2 ? 0.8 : 1.25), vol: 0.09, bus }); };
    if (this.area === 'desa') {
      tiap('burung', 2, 6, burung);
      tiap('ayam', 14, 30, (t) => [[620, 0.14], [760, 0.14], [900, 0.2], [820, 0.6]].reduce((x, [f, l]) => { this.tone(f, x, l, { to: f * 0.86, type: 'sawtooth', vol: 0.05, bus }); return x + l + 0.03; }, t));
    } else if (this.area === 'bukit') {
      tiap('burung', 1.5, 4, burung);
      tiap('angin', 4, 8, (t) => this.embus(t, 5, 420, 0.4));
      tiap('elang', 13, 26, (t) => this.tone(2500, t, 0.9, { to: 1500, type: 'triangle', vol: 0.07, bus }));
    } else {
      tiap('jangkrik', 0.7, 1.3, (t) => { for (let i = 0; i < 4; i++) this.tone(4300, t + i * 0.055, 0.035, { vol: 0.045, bus }); });
      tiap('angin', 5, 8, (t) => this.embus(t, 6, 300, 0.9, 7));
      tiap('hantu', 8, 17, (t) => { for (const d of [0, 0.42]) this.tone(410, t + d, d ? 0.6 : 0.26, { to: 340, vol: 0.2, bus }); }); // burung hantu
      tiap('lolong', 18, 34, (t) => { this.tone(330, t, 0.7, { to: 560, vol: 0.09, bus }); this.tone(560, t + 0.62, 1.5, { to: 390, vol: 0.09, bus }); });
      tiap('tawa', 20, 40, (t) => this.tawa(t, 0.07, bus));
    }
  }

  play(name, n = 0) {
    if (!this.sfx || !this.ctx || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    const up = (list, d, o) => list.forEach((m, i) => this.tone(hz(m), t + i * d, 0.22, o));
    switch (name) {
      case 'coin': { const k = 10 + (n % 5); this.tone(nada(k), t, 0.07, { type: 'triangle', vol: 0.22 }); this.tone(nada(k + 2), t + 0.05, 0.16, { type: 'triangle', vol: 0.22 }); break; }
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
      case 'area': up([60, 64, 67, 72], 0.09, { type: 'triangle', vol: 0.22 }); break;
      case 'fall': this.tone(850, t, 0.85, { to: 110, vol: 0.28 }); this.noise(t + 0.85, 0.25, 260, 0.8, this.sBus, 'lowpass'); break;
      case 'record': up([69, 69, 72, 76, 77, 76, 77, 81], 0.11, { type: 'triangle', vol: 0.32 }); break;
      case 'buy': up([79, 84, 91], 0.06, { type: 'triangle', vol: 0.28 }); break;
      case 'click': this.tone(620, t, 0.05, { type: 'triangle', vol: 0.18 }); break;
    }
  }

  /** Ganti suasana: 'menu' tenang, 'run' ramai. Lagu mulai lagi dari pukulan goong. */
  setMode(mode) { this.mode = mode; this.step = 0; this.playing = true; }

  schedule() {
    const c = this.ctx;
    const alam = this.sfx && this.playing && c.state === 'running';
    if (this.wasAlam !== alam) { this.wasAlam = alam; this.aBus.gain.setTargetAtTime(alam ? 1.3 : 0, c.currentTime, 0.1); }
    if (alam) this.ambience(c.currentTime);
    const on = this.music && this.playing && c.state === 'running';
    // meredam gema goong dengan halus saat jeda atau musik dimatikan
    if (this.wasOn !== on) { this.wasOn = on; this.mBus.gain.setTargetAtTime(on ? MUSIC_VOL : 0, c.currentTime, on ? 0.03 : 0.12); }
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
