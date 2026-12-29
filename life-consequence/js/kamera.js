// Dua perilaku kamera: orbit studio untuk showcase, dan third-person untuk bermain.
import * as THREE from 'three';
import { selisihSudut } from './karakter.js';
const { clamp, damp } = THREE.MathUtils;

/** Sudut diukur dari depan karakter (0 = depan, PI = belakang). tinggi = rentang vertikal yang harus muat (m). */
const PANDANG = {
  depan: { yaw: 0, y: 0.93, tinggi: 2.12, pitch: 0.03 }, samping: { yaw: Math.PI / 2, y: 0.93, tinggi: 2.12, pitch: 0.03 },
  belakang: { yaw: Math.PI, y: 0.93, tinggi: 2.12, pitch: 0.03 }, wajah: { yaw: 0.16, y: 1.665, tinggi: 0.46, pitch: 0.0 }
};

export class KameraSajian {
  constructor(kamera) { this.k = kamera; this.s = { ...PANDANG.depan, yaw: -0.9 }; this.t = { ...PANDANG.depan }; this.putar = false; this.zoom = 1; this.nama = 'depan'; this.ukuran = { tinggi: 1.79 }; }
  /** sesuaikan bingkai dengan tinggi badan dan letak wajah tokoh */
  untuk(ukuran) { this.ukuran = ukuran; const { yaw, pitch } = this.t, putar = this.putar; this.pilih(this.nama); Object.assign(this.t, { yaw, pitch }); this.putar = putar; }
  pilih(n) {
    const { tinggi, mata = 1.665, muka = 0.46 } = this.ukuran, f = tinggi / 1.79, p = { ...PANDANG[n] }; this.nama = n;
    if (n === 'wajah') { p.y = mata; p.tinggi = muka; } else { p.y *= f; p.tinggi *= f; }
    this.t = { ...p, yaw: this.s.yaw + selisihSudut(p.yaw, this.s.yaw) }; this.zoom = 1; this.putar = false;
  }
  update(dt, masuk, lebar, tinggi) {
    if (masuk.dx || masuk.dy) { this.t.yaw -= masuk.dx * 0.0085; this.t.pitch = clamp(this.t.pitch + masuk.dy * 0.004, -0.12, 0.7); }
    this.zoom = clamp(this.zoom * Math.exp(masuk.zoom), 0.35, 1.5);
    if (this.putar) this.t.yaw += dt * 0.75;
    for (const n in this.s) this.s[n] = damp(this.s[n], this.t[n], this.putar && n === 'yaw' ? 12 : 5.5, dt);
    const tegak = lebar / tinggi < 0.8, s = this.s, k = this.k;
    k.fov = 26;
    // potret: sisakan ruang bawah untuk panel; lanskap: geser karakter sedikit ke kanan panel nama
    const muat = tegak ? clamp((tinggi - 356) / tinggi, 0.38, 0.62) : 0.93, d = (s.tinggi * this.zoom) / muat / 2 / Math.tan(THREE.MathUtils.degToRad(k.fov / 2));
    k.position.set(Math.sin(s.yaw) * Math.cos(s.pitch) * d, Math.max(0.12, s.y + Math.sin(s.pitch) * d), Math.cos(s.yaw) * Math.cos(s.pitch) * d);
    k.lookAt(0, s.y, 0);
    k.setViewOffset(lebar, tinggi, 0, tegak ? 118 : 0, lebar, tinggi);      // 60 px judul di atas, 296 px panel di bawah
  }
}

export class KameraIkut {
  constructor(kamera) { this.k = kamera; this.yaw = Math.PI; this.pitch = 0.2; this.jarak = 3.6; this.jT = 3.6; this.pusat = new THREE.Vector3(0, 1.4, 0); this.diam = 9; this.reset = 0; }
  mulai(karakter) { this.yaw = karakter.arah + Math.PI; this.pitch = 0.2; this.jT = 3.6; this.jarak = 2.2; this.pusat.copy(karakter.akar.position).y += 1.4; this.diam = 9; }
  keBelakang() { this.reset = 1; }
  update(dt, masuk, karakter, lebar, tinggi) {
    const k = this.k, tegak = lebar < tinggi;
    if (masuk.dx || masuk.dy) { this.yaw -= masuk.dx * 0.0062; this.pitch = clamp(this.pitch + masuk.dy * 0.0045, -0.22, 1.25); this.diam = 0; this.reset = 0; } else this.diam += dt;
    this.jT = clamp(this.jT * Math.exp(masuk.zoom), 1.3, 8);
    // perlahan kembali ke belakang karakter saat berjalan maju, kecuali baru saja digeser pemain
    const beda = selisihSudut(karakter.arah + Math.PI, this.yaw);
    if (this.reset) { this.yaw += beda * (1 - Math.exp(-7 * dt)); this.pitch = damp(this.pitch, 0.2, 7, dt); if (Math.abs(beda) < 0.02) this.reset = 0; }
    else if (this.diam > 1.4 && karakter.laju > 0.6 && Math.abs(beda) < 2.2) this.yaw += beda * (1 - Math.exp(-0.9 * dt));
    this.jarak = damp(this.jarak, this.jT, 8, dt);
    const p = karakter.akar.position, duduk = ['duduk', 'turun'].includes(karakter.keadaan) ? 0.38 : 0, f = karakter.skala;
    const dekat = clamp((this.jarak - 1.3) / 2.2, 0, 1);
    this.pusat.x = damp(this.pusat.x, p.x, 14, dt); this.pusat.z = damp(this.pusat.z, p.z, 14, dt); this.pusat.y = damp(this.pusat.y, p.y * 0.7 + (1.58 - 0.26 * dekat - duduk) * f, 7, dt);
    const c = Math.cos(this.pitch), d = this.jarak * (tegak ? 1.22 : 1);
    k.fov = damp(k.fov, 46 + clamp((karakter.laju - 1.6) / 2.4, 0, 1) * 6, 4, dt);
    k.position.set(this.pusat.x + Math.sin(this.yaw) * c * d, Math.max(0.14, this.pusat.y + Math.sin(this.pitch) * d), this.pusat.z + Math.cos(this.yaw) * c * d);
    k.lookAt(this.pusat);
    k.setViewOffset(lebar, tinggi, 0, tegak ? tinggi * 0.09 : 0, lebar, tinggi);   // potret: jangan tertutup tombol
  }
}
