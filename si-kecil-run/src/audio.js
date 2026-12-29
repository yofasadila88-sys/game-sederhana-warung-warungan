// Semua suara disintesis dengan WebAudio: tanpa berkas, tanpa masalah lisensi.
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const SCALE = [60, 62, 64, 67, 69, 72, 74, 76, 79, 81]; // pentatonik mayor
const TUNE = [4, -1, 5, 4, 3, -1, 2, 3, 4, -1, 6, 5, 4, 3, 2, -1, 3, -1, 4, 3, 2, -1, 1, 2, 3, 4, 5, -1, 4, 2, 0, -1];
const BASS = [48, 48, 53, 55, 45, 45, 53, 55];

export class Audio {
  constructor() { this.sfx = true; this.music = true; this.tempo = 1; this.step = 0; this.playing = false; }

  /** Harus dipanggil dari ketukan/klik pertama pemain. */
  unlock() {
    if (!this.ctx) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return;
      try { this.ctx = new C(); } catch { return; }
      this.out = this.ctx.createDynamicsCompressor(); this.out.connect(this.ctx.destination);
      this.sBus = this.ctx.createGain(); this.sBus.gain.value = 0.5; this.sBus.connect(this.out);
      this.mBus = this.ctx.createGain(); this.mBus.gain.value = 0.16; this.mBus.connect(this.out);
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

  play(name, n = 0) {
    if (!this.sfx || !this.ctx || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    const up = (list, d, o) => list.forEach((m, i) => this.tone(hz(m), t + i * d, 0.22, o));
    switch (name) {
      case 'coin': { const m = 84 + [0, 2, 4, 7, 9][n % 5]; this.tone(hz(m), t, 0.07, { type: 'triangle', vol: 0.22 }); this.tone(hz(m + 5), t + 0.05, 0.16, { type: 'triangle', vol: 0.22 }); break; }
      case 'note': this.noise(t, 0.08, 5200, 0.18); up([76, 81, 88], 0.05, { type: 'triangle', vol: 0.25 }); break;
      case 'bonus': up([72, 76, 79, 84, 88], 0.07, { type: 'triangle', vol: 0.3 }); break;
      case 'power': up([64, 71, 76, 83], 0.06, { type: 'square', vol: 0.09 }); break;
      case 'jump': this.tone(260, t, 0.2, { to: 620, vol: 0.2 }); break;
      case 'slide': this.noise(t, 0.38, 1100, 0.3); break;
      case 'lane': this.noise(t, 0.09, 2300, 0.12); break;
      case 'bump': this.tone(150, t, 0.2, { to: 60, type: 'square', vol: 0.18 }); this.noise(t, 0.12, 500, 0.4); break;
      case 'shield': this.noise(t, 0.3, 3000, 0.3); this.tone(900, t, 0.35, { to: 220, vol: 0.25 }); break;
      case 'crash': this.noise(t, 0.45, 380, 0.9, this.sBus, 'lowpass'); this.tone(170, t, 0.4, { to: 42, type: 'sawtooth', vol: 0.25 }); [67, 64, 60, 55].forEach((m, i) => this.tone(hz(m), t + 0.45 + i * 0.16, 0.26, { type: 'triangle', vol: 0.22 })); break;
      case 'fall': this.tone(850, t, 0.85, { to: 110, vol: 0.28 }); this.noise(t + 0.85, 0.25, 260, 0.8, this.sBus, 'lowpass'); break;
      case 'record': up([72, 72, 72, 76, 79, 76, 79, 84], 0.11, { type: 'triangle', vol: 0.32 }); break;
      case 'buy': up([79, 84, 91], 0.06, { type: 'triangle', vol: 0.28 }); break;
      case 'click': this.tone(620, t, 0.05, { type: 'triangle', vol: 0.18 }); break;
    }
  }

  schedule() {
    const c = this.ctx;
    if (!this.music || !this.playing || c.state !== 'running') { this.nextT = c.currentTime + 0.1; return; }
    while (this.nextT < c.currentTime + 0.2) {
      const i = this.step++; const t = this.nextT; const b = this.mBus; const k = TUNE[i % 32];
      if (k >= 0) { const f = hz(SCALE[k] + (Math.floor(i / 32) % 2 ? 12 : 0)); this.tone(f, t, 0.32, { type: 'triangle', vol: 0.5, bus: b }); this.tone(f * 3.01, t, 0.1, { vol: 0.12, bus: b }); }
      if (i % 4 === 0) { this.tone(hz(BASS[Math.floor(i / 4) % 8]), t, 0.34, { vol: 0.8, bus: b }); this.tone(110, t, 0.1, { to: 45, vol: 0.8, bus: b }); }
      if (i % 4 === 2) this.noise(t, 0.09, 1900, 0.4, b); else this.noise(t, 0.03, 7000, 0.12, b);
      this.nextT += 0.155 / Math.min(1.45, Math.max(0.9, 0.82 + this.tempo * 0.18));
    }
  }
}
