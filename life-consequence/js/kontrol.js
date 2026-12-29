// Masukan: keyboard + mouse (PC), joystick virtual + sentuh (HP). Hasilnya satu keadaan yang dibaca tiap frame.
const ARAH = { KeyW: [0, 1], ArrowUp: [0, 1], KeyS: [0, -1], ArrowDown: [0, -1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };

export class Kontrol {
  constructor(kanvas) {
    this.tekan = new Set();
    this.stik = { x: 0, y: 0 };
    this.lariSentuh = false;
    this.aktif = false;
    this.kejadian = {};                  // lompat, salam, bicara, duduk, resetKamera
    this.kamera = { dx: 0, dy: 0, zoom: 0 };
    this.jari = new Map();
    this.#papanKetik(); this.#penunjuk(kanvas); this.#stikVirtual();
    const sentuh = () => document.body.classList.add('sentuhan');
    if (matchMedia('(hover: none) and (pointer: coarse)').matches) sentuh();
    addEventListener('touchstart', sentuh, { once: true, passive: true });
    addEventListener('blur', () => { this.tekan.clear(); });
  }

  pada(nama, fn) { this.kejadian[nama] = fn; }
  #picu(n) { if (this.aktif) this.kejadian[n]?.(); }

  #papanKetik() {
    const sekali = { Space: 'lompat', KeyG: 'salam', KeyT: 'bicara', KeyC: 'duduk', KeyR: 'resetKamera' };
    addEventListener('keydown', e => {
      if (!this.aktif || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.code in ARAH || e.code === 'Space') e.preventDefault();
      if (!e.repeat && sekali[e.code]) this.#picu(sekali[e.code]);
      this.tekan.add(e.code);
    });
    addEventListener('keyup', e => this.tekan.delete(e.code));
  }

  #penunjuk(k) {
    const J = this.jari;
    k.addEventListener('pointerdown', e => { k.setPointerCapture(e.pointerId); J.set(e.pointerId, [e.clientX, e.clientY]); this.jarak = null; document.activeElement?.blur?.(); });
    k.addEventListener('pointermove', e => {
      const p = J.get(e.pointerId); if (!p) return;
      const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY;
      if (J.size === 1) { this.kamera.dx += dx; this.kamera.dy += dy; }
      else { const [a, b] = [...J.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (this.jarak) this.kamera.zoom += Math.log(this.jarak / d); this.jarak = d; }
    });
    const lepas = e => { J.delete(e.pointerId); this.jarak = null; };
    k.addEventListener('pointerup', lepas); k.addEventListener('pointercancel', lepas);
    k.addEventListener('wheel', e => { e.preventDefault(); this.kamera.zoom += Math.max(-1, Math.min(1, e.deltaY / 100)) * 0.12; }, { passive: false });
    k.addEventListener('contextmenu', e => e.preventDefault());
  }

  #stikVirtual() {
    const el = document.getElementById('stik'), t = el.firstElementChild; let id = null;
    const atur = e => {
      const r = el.getBoundingClientRect(), R = r.width / 2 - 20; let x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2; const d = Math.hypot(x, y);
      if (d > R) { x *= R / d; y *= R / d; }
      t.style.transform = `translate(${x}px,${y}px)`; this.stik.x = x / R; this.stik.y = -y / R;
    };
    const lepas = e => { if (e.pointerId !== id) return; id = null; this.stik.x = this.stik.y = 0; t.style.transform = ''; };
    el.addEventListener('pointerdown', e => { e.preventDefault(); id = e.pointerId; el.setPointerCapture(id); atur(e); });
    el.addEventListener('pointermove', e => { if (e.pointerId === id) atur(e); });
    el.addEventListener('pointerup', lepas); el.addEventListener('pointercancel', lepas);
    const lari = document.getElementById('t-lari');
    lari.addEventListener('pointerdown', e => { e.preventDefault(); this.lariSentuh = !this.lariSentuh; lari.setAttribute('aria-pressed', this.lariSentuh); });
    document.getElementById('t-lompat').addEventListener('pointerdown', e => { e.preventDefault(); this.#picu('lompat'); });
    for (const b of document.querySelectorAll('[data-aksi]')) b.addEventListener('click', () => { this.#picu(b.dataset.aksi); b.blur(); });
  }

  /** vektor gerak di ruang kamera: x kanan, y maju */
  baca() {
    let x = this.stik.x, y = this.stik.y;
    for (const k of this.tekan) if (ARAH[k]) { x += ARAH[k][0]; y += ARAH[k][1]; }
    const daya = Math.min(1, Math.hypot(x, y));
    return { x, y, daya, lari: this.lariSentuh || this.tekan.has('ShiftLeft') || this.tekan.has('ShiftRight'), putar: (this.tekan.has('KeyQ') ? 1 : 0) - (this.tekan.has('KeyE') ? 1 : 0) };
  }

  ambilKamera() { const k = { ...this.kamera }; this.kamera.dx = this.kamera.dy = this.kamera.zoom = 0; return k; }
  hentikan() { this.tekan.clear(); this.stik.x = this.stik.y = 0; }
}
