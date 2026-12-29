// Film pembuka Yofasadila Studio 88. Panggung sendiri, terpisah dari dunia game; dibuang setelah selesai.
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { BEND } from './bend.js';

const { clamp, lerp, smoothstep, damp } = THREE.MathUtils; const PI = Math.PI; const V = THREE.Vector3;
const N = 420; const DIGIT = 1.18; // jumlah koin; jarak pusat tiap angka dari tengah
/** Waktu tiap adegan (detik). */
export const BABAK = { muka: 1.15, lompat: 2.45, putar: 3.55, hentak: 4.7, nama: 5.05, studio: 5.95, pecah: 8.1, tamat: 8.95 };
const out3 = (k) => 1 - (1 - k) ** 3;
const rnd = (i, n = 0) => { const x = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return x - Math.floor(x); };

// angka 8: dua bulatan yang menyatu, dengan dua lubang
const LOW = [0, 1.06, 1.06, 1.06]; const TOP = [0, 2.6, 0.9, 0.86]; // x, y, rx, ry
const inside = (x, y, [cx, cy, rx, ry], k = 1) => ((x - cx) / (rx * k)) ** 2 + ((y - cy) / (ry * k)) ** 2 < 1;
const HOLE = [[0, 1.02, 0.4, 0.4], [0, 2.6, 0.32, 0.3]];
function eight() {
  const s = new THREE.Shape(); const pts = [];
  // tepi luar: untuk tiap tinggi ambil bulatan yang lebih lebar, dengan pinggang dihaluskan
  const wide = (y) => { const w = ([, cy, rx, ry]) => { const d = 1 - ((y - cy) / ry) ** 2; return d > 0 ? rx * Math.sqrt(d) : 0; }; return Math.max(w(LOW), w(TOP), Math.abs(y - 1.9) < 0.3 ? 0.66 : 0); };
  const n = 56; for (let i = 0; i <= n; i++) { const y = 1.73 - 1.73 * Math.cos((i / n) * PI); pts.push([wide(y), y]); }
  pts.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y)); [...pts].reverse().forEach(([x, y]) => { if (x > 0.001) s.lineTo(-x, y); });
  for (const [x, y, rx, ry] of HOLE) { const h = new THREE.Path(); h.absellipse(x, y, rx, ry, 0, PI * 2, true); s.holes.push(h); }
  return new THREE.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.09, bevelSegments: 4, curveSegments: 30 }).translate(0, 0.07, -0.25);
}
function glow(inner, S = 128) {
  const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'); const r = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  r.addColorStop(0, inner); r.addColorStop(0.35, inner.replace(/[\d.]+\)$/, '0.32)')); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, S, S); return new THREE.CanvasTexture(c);
}
const FLOOR = {
  name: 'LantaiPembuka',
  uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, uGo: { value: 0 }, uLane: { value: 1 }, uHot: { value: 0 }, uMirror: { value: 1 } },
  vertexShader: `uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vW;
    void main() { vUv = textureMatrix * vec4(position, 1.0); vW = (modelMatrix * vec4(position, 1.0)).xyz; vec4 mv = modelViewMatrix * vec4(position, 1.0); mv.y -= ${BEND} * mv.z * mv.z; gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uGo, uLane, uHot, uMirror; varying vec4 vUv; varying vec3 vW;
    void main() {
      float r = length(vW.xz * vec2(1.0, 0.75)); vec2 uv = vUv.xy / vUv.w; vec3 m = vec3(0.0);
      for (int i = -2; i <= 2; i++) m += texture2D(tDiffuse, uv + vec2(float(i) * 0.0016, float(i * i) * 0.0009)).rgb * 0.2;
      vec3 c = vec3(0.006, 0.009, 0.022) + m * 0.42 * uMirror;
      float d = step(0.42, fract((vW.z - uGo) / 3.2)); float w = fwidth(vW.x) + 0.004;
      for (int s = -1; s <= 1; s += 2) { float x = abs(vW.x - float(s) * 1.15); c += vec3(1.0, 0.62, 0.12) * uLane * d * (smoothstep(0.05 + w, 0.05, x) * 0.85 + exp(-x * 7.0) * 0.12); }
      c += vec3(1.0, 0.55, 0.12) * uHot * exp(-r * 0.42) * 0.55;
      c = mix(c, vec3(0.0035, 0.005, 0.014), smoothstep(5.0, 24.0, r));
      gl_FragColor = vec4(c, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

export class Pembuka {
  constructor(engine, { calm = false } = {}) {
    this.e = engine; this.calm = calm; this.t = -1; this.wait = 0; this.go = 0; this.cue = 0; this.trash = [];
    const s = (this.scene = new THREE.Scene()); s.background = new THREE.Color('#04060f'); s.fog = new THREE.Fog('#04060f', 14, 46);
    this.cam = new THREE.PerspectiveCamera(40, 1, 0.05, 120); this.look = new V();
    const own = (x) => { this.trash.push(x); return x; };

    // studio foto: lampu panjang di ruang gelap, supaya emasnya berkilau
    const st = new THREE.Scene(); st.background = new THREE.Color('#1a130c');
    const lamp = (c, k, w, h, x, y, z) => { const m = new THREE.Mesh(own(new THREE.PlaneGeometry(w, h)), own(new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide }))); m.position.set(x, y, z); m.lookAt(0, 0, 0); st.add(m); };
    lamp('#fff2d8', 9, 9, 1.4, 0, 7, 5); lamp('#ffd9a0', 7, 1.2, 8, -8, 2, 4); lamp('#ffcf8a', 5, 1.2, 8, 8, 2, 3); lamp('#c98a3a', 0.75, 16, 5, 0, 0.5, 11); lamp('#fff3d6', 7, 0.8, 7, 3.2, 1, 9); lamp('#ffb648', 5, 10, 1, 0, 1, -9); 
    const pm = new THREE.PMREMGenerator(engine.r); this.env = own(pm.fromScene(st, 0.02)); pm.dispose(); s.environment = this.env.texture;

    const L = (c, i, x, y, z) => { const l = new THREE.DirectionalLight(c, i); l.position.set(x, y, z); s.add(l); return l; };
    this.key = L('#ffe6c4', 1, 2, 3, 5); L('#ffb03a', 5, -3, 3, -4); L('#6f9dff', 3.4, 4, 2.4, -3); s.add(new THREE.HemisphereLight('#8ea4e0', '#2a1c0c', 0.7));

    const halo = own(glow('rgba(255,176,66,1)'));
    const spr = (tex, x, y, z, w, h, o) => { const m = new THREE.Mesh(own(new THREE.PlaneGeometry(w, h)), own(new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }))); m.position.set(x, y, z); s.add(m); return m; };
    this.halo = spr(halo, 0, 2.2, -6, 22, 15, 0);
    // berkas cahaya dari belakang angka
    const bc = document.createElement('canvas'); bc.width = 64; bc.height = 256; const g = bc.getContext('2d');
    for (let y = 0; y < 256; y++) { const w = 3 + (1 - y / 256) * 29; const r = g.createLinearGradient(32 - w, 0, 32 + w, 0); const a = (y / 256) ** 1.6 * 0.8; r.addColorStop(0, 'rgba(255,200,110,0)'); r.addColorStop(0.5, `rgba(255,200,110,${a})`); r.addColorStop(1, 'rgba(255,200,110,0)'); g.fillStyle = r; g.fillRect(0, y, 64, 1); }
    const beam = own(new THREE.CanvasTexture(bc)); this.beams = Array.from({ length: 9 }, (_, i) => { const m = spr(beam, 0, 0.4, -3.4, 2.2, 15, 0); m.geometry.translate(0, 7.5, 0); m.userData.a = (i - 4) * 0.3; return m; });

    this.gold = own(new THREE.MeshStandardMaterial({ color: '#ffb52e', metalness: 1, roughness: 0.2, envMapIntensity: 1.35, emissive: '#ff9a1a', emissiveIntensity: 0 }));
    const eg = own(eight()); this.digits = [-1, 1].map((k) => { const m = new THREE.Mesh(eg, this.gold); m.position.x = k * DIGIT; m.visible = false; s.add(m); return m; });

    const cm = own(new THREE.MeshStandardMaterial({ color: '#ffffff', map: engine.mat.map, vertexColors: true, metalness: 0.85, roughness: 0.25, emissive: '#8a5200', emissiveIntensity: 0.3 }));
    this.coins = new THREE.InstancedMesh(engine.view.items.koin.geometry, cm, N); this.coins.frustumCulled = false; s.add(this.coins);
    this.home = Array.from({ length: N }, (_, i) => { // titik tujuan di permukaan angka
      for (let k = 0; ; k++) { const x = (rnd(i, k * 2 + 1) - 0.5) * 2.12; const y = rnd(i, k * 2 + 2) * 3.46; if ((inside(x, y, LOW, 0.92) || inside(x, y, TOP, 0.92)) && !HOLE.some((h) => inside(x, y, h, 1.25))) return new V(x + (i % 2 ? DIGIT : -DIGIT), y + 0.07, (rnd(i, 99) - 0.5) * 0.6); }
    });
    const dp = new Float32Array(170 * 3).map((_, i) => (i % 3 === 1 ? rnd(i, 5) * 6 : (rnd(i, 5) - 0.5) * 14));
    const dg = own(new THREE.BufferGeometry()); dg.setAttribute('position', new THREE.BufferAttribute(dp, 3)); this.dustBase = dp.slice();
    this.dust = new THREE.Points(dg, own(new THREE.PointsMaterial({ map: own(glow('rgba(255,214,140,1)', 32)), size: 0.085, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false }))); this.dust.frustumCulled = false; s.add(this.dust);
    this.ring = new THREE.Mesh(own(new THREE.RingGeometry(0.82, 1, 64)), own(new THREE.MeshBasicMaterial({ color: '#ffd27a', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }))); this.ring.rotation.x = -PI / 2; this.ring.position.y = 0.03; s.add(this.ring);

    const low = engine.quality === 'rendah'; const px = low ? 16 : Math.min(1024, Math.round(Math.max(innerWidth, innerHeight) * 0.75));
    this.floor = new Reflector(own(new THREE.PlaneGeometry(70, 70, 48, 48)), { shader: FLOOR, textureWidth: px, textureHeight: px, multisample: 0 }); this.floor.rotation.x = -PI / 2; this.floor.material.uniforms.uMirror.value = low ? 0 : 1;
    if (low) this.floor.onBeforeRender = () => {}; // mode Ringan: tanpa pantulan
    s.add(this.floor); this.u = this.floor.material.uniforms;

    this.o = new THREE.Object3D(); this.p = new V();
    engine.pet.g && (engine.pet.g.visible = false); s.add(engine.ch.root); engine.ch.play('run');
    this.update(0);
  }

  begin() { if (this.t < 0) { this.t = 0; this.cue = 0; this.e.audio.play('film-awal'); } }

  /** Titik akhir kamera adegan 88: cukup jauh supaya kedua angka muat di layar tegak maupun lebar. */
  wide() { const a = this.cam.aspect; const half = Math.tan((20 * PI) / 180); const d = Math.max(10.4, 2.75 / (half * a)); return { d, y: 1.5, ly: a < 0.8 ? 2.35 : 2.36 }; }

  sounds(t0, t) {
    const a = this.e.audio; const hit = (x) => t0 < x && t >= x;
    if (t < BABAK.lompat && Math.floor(t / 0.27) !== Math.floor(t0 / 0.27)) a.play('film-langkah');
    if (hit(BABAK.muka)) a.play('film-desing'); if (hit(BABAK.lompat)) a.play('film-lompat');
    if (t > BABAK.lompat && t < BABAK.hentak - 0.1 && Math.floor(t / 0.085) !== Math.floor(t0 / 0.085)) a.play('film-koin', (t - BABAK.lompat) / (BABAK.hentak - BABAK.lompat));
    if (hit(BABAK.putar - 0.35)) a.play('film-naik'); if (hit(BABAK.hentak)) { a.play('film-hentak'); this.e.on('buzz', 60); }
    if (hit(BABAK.nama)) a.play('film-nama'); if (hit(BABAK.studio)) a.play('film-studio'); if (hit(BABAK.pecah)) a.play('film-pecah');
  }
  steps(t0, t) {
    for (const k of ['muka', 'lompat', 'putar', 'hentak', 'nama', 'studio', 'pecah']) if (t0 < BABAK[k] && t >= BABAK[k]) {
      const d = { step: k };
      if (k === 'nama') { const c = this.cam.clone(); const w = this.wide(); c.position.set(0, w.y, w.d - 0.4); c.lookAt(0, w.ly, 0); c.updateMatrixWorld(); d.top = (1 - new V(0, 3.75, 0).project(c).y) / 2; } // nama berdiri tepat di atas angka
      this.e.on('film', d);
    }
  }

  update(dt) {
    const { e } = this; const { ch } = e; const h = ch.b.tall; const B = BABAK; const asp = innerWidth / innerHeight; const tall = asp < 0.8;
    if (this.cam.aspect !== asp) { this.cam.aspect = asp; this.cam.updateProjectionMatrix(); }
    this.wait += dt; const t0 = this.t; const on = t0 >= 0; if (on) this.t += dt; const t = this.t;
    if (on) { this.sounds(t0, t); this.steps(t0, t); }
    if (t >= B.tamat) { e.endFilm(); return; }
    const w = this.wide(); const kz = w.d * (tall ? 0.3 : 0.17); // karakter berdiri di antara kamera dan angka
    const slow = t >= B.lompat && t < B.putar ? 0.38 : t < B.muka && on ? 0.55 : 1; const running = t < B.lompat;
    if (running) this.go += dt * 9 * slow;

    // karakter
    const r = ch.root; let y = 0; ch.override = null; r.rotation.set(0, 0, 0);
    if (running) { ch.play('run'); r.position.set(0, 0, 0); if (t > B.muka + 0.35) ch.override = 'ketawa'; } else if (t < B.putar) {
      const k = (t - B.lompat) / (B.putar - B.lompat); y = 1.55 * Math.sin(k * PI * 0.62) / Math.sin(PI * 0.5); ch.play('jump'); ch.override = 'ketawa'; r.position.set(0, y, k * 0.5); r.rotation.y = k * 0.5;
    } else if (t < B.hentak) { const k = clamp((t - B.hentak + 0.42) / 0.42, 0, 1); y = 7 * (1 - k * k); ch.play('fall'); r.position.set(0, y, kz); } else {
      ch.play(t < B.hentak + 0.22 ? 'slide' : 'happy'); if (t < B.hentak + 0.22) ch.play('idle'); ch.override = 'ketawa'; r.position.set(0, 0, kz); const q = t - B.hentak; r.scale.set(1 + 0.16 * Math.exp(-q * 9) , 1 - 0.24 * Math.exp(-q * 9), 1 + 0.16 * Math.exp(-q * 9));
    }
    if (t < B.hentak) r.scale.setScalar(1);
    ch.update(dt * slow, running ? 9 : 0);

    // koin
    const { o, p } = this; const T = this.wait; const gather = B.putar; const burst = t - B.pecah;
    for (let i = 0; i < N; i++) {
      const a = rnd(i, 1); const b = rnd(i, 2); const c = rnd(i, 3); let sc = 1; const hm = this.home[i];
      if (running) { // menggelinding menemani lari
        if (i > 70) sc = 0; else { p.set((i % 2 ? 1 : -1) * (1.7 + a * 2.6), 0.26 + b * b * 1.6 + Math.sin(T * 3 + i) * 0.06, ((c * 22 + this.go * 0.8) % 22) - 17); sc = 0.8; }
      } else {
        const q = t - B.lompat; const an = i * 2.39996 + T * (1.6 + a * 1.4); const R = (0.7 + b * 2.4) * (0.35 + 0.65 * out3(clamp(q / 0.7, 0, 1))) + Math.max(0, t - gather) * 1.4; const up = (c + q * (0.3 + a * 0.3)) % 1;
        p.set(Math.cos(an) * R, 0.2 + up * 4.4 * out3(clamp(q / 0.8, 0, 1)), Math.sin(an) * R); sc = clamp(q * 5 - a, 0, 1) * 0.8;
        if (t < gather) { if (p.z > 0.1 && Math.abs(p.x) < 1.15 || p.z > 1.9) sc = 0; } // jangan menutupi wajah
        if (t > gather) { const k = clamp((t - gather - a * 0.35) / (B.hentak - gather - 0.38), 0, 1); const s = k * k * (3 - 2 * k); p.lerp(hm, s); sc = lerp(0.8, 0.62, s); }
        if (t >= B.hentak) { // sebagian terpental dari angka, sisanya menyatu
          const f = t - B.hentak; if (i % 5) sc = 0; else { const vx = (a - 0.5) * 9; const vz = 1.5 + b * 5; const vy = 2 + c * 5; const land = (vy + Math.sqrt(vy * vy + 19.6 * hm.y)) / 9.8; const m = Math.min(f, land); p.set(hm.x + vx * m * 0.7, Math.max(0.05, hm.y + vy * m - 4.9 * m * m), hm.z + vz * m * 0.7); sc = 0.7; if (Math.abs(p.x) < 0.55 && Math.abs(p.z - kz) < 0.6) sc = 0; if (f >= land) { o.position.copy(p); o.rotation.set(PI / 2, 0, i); o.scale.setScalar(sc); if (burst < 0) { o.updateMatrix(); this.coins.setMatrixAt(i, o.matrix); continue; } } }
        }
        if (burst > 0) { const k = burst / (B.tamat - B.pecah); p.copy(hm); p.x += (a - 0.5) * 7 * k; p.y += (b - 0.42) * 6 * k; p.z += (0.25 + c) * w.d * 1.15 * k * k + k; sc = 0.85; }
      }
      o.position.copy(p); o.rotation.set(0, T * (3 + a * 4) + i, a * 0.5); if (t > gather && t < B.hentak) o.rotation.y *= 1 - smoothstep(t, gather + 0.5, B.hentak); o.scale.setScalar(sc); o.updateMatrix(); this.coins.setMatrixAt(i, o.matrix);
    }
    this.coins.instanceMatrix.needsUpdate = true;

    // angka 88, cahaya, gelombang kejut
    const q = t - B.hentak; const seen = q >= 0 && burst < 0; const flash = q >= 0 ? Math.exp(-q * 3.2) : 0;
    this.digits.forEach((m, i) => { m.visible = seen; if (seen) { m.scale.setScalar(1 + 0.22 * Math.exp(-q * 8) * Math.cos(q * 22)); m.rotation.y = (i ? -1 : 1) * 0.1 + Math.sin(T * 0.9) * 0.1; } });
    this.gold.emissiveIntensity = flash * 1.6; this.scene.environmentRotation.y = Math.sin(q * 1.5 + 0.4) * 0.6; // kilau menyapu angka bolak-balik
    const lit = q >= 0 ? 1 : smoothstep(t, B.putar, B.hentak) * 0.45;
    this.halo.material.opacity = (on ? 0.16 : 0.12) + lit * 0.3 + flash * 0.5; this.halo.position.z = -6; this.key.intensity = damp(this.key.intensity, !on ? 0.7 : t < B.muka ? 0.9 : 2.3, 5, dt);
    this.beams.forEach((m, i) => { m.material.opacity = lit * (0.16 + 0.1 * Math.sin(T * 1.3 + i * 2)) + flash * 0.25; m.rotation.z = m.userData.a + Math.sin(T * 0.4 + i) * 0.07; });
    this.ring.scale.setScalar(1 + Math.max(0, q) * 15); this.ring.position.z = kz; this.ring.material.opacity = q >= 0 ? Math.max(0, 0.9 - q * 1.3) : 0;
    this.u.uGo.value = this.go; this.u.uLane.value = damp(this.u.uLane.value, running ? 1 : 0, 6, dt); this.u.uHot.value = 0.12 + lit * 0.45 + flash;
    const d = this.dust.geometry.attributes.position; for (let i = 0; i < d.count; i++) { const z = this.dustBase[i * 3 + 2]; d.setXYZ(i, this.dustBase[i * 3] + Math.sin(T * 0.6 + i) * 0.3, (this.dustBase[i * 3 + 1] + T * 0.18) % 6, running ? ((z + 7 + this.go * 0.6) % 14) - 9 : z); } d.needsUpdate = true;

    // kamera: potongan tiap adegan
    const c = this.cam; const l = this.look; let fov = 40; let roll = 0;
    if (!on) { c.position.set(Math.sin(this.wait * 0.4) * 1.1, 0.5, (tall ? 4.3 : 3.7) * h); l.set(0, (tall ? 0.72 : 0.7) * h, 0); fov = 34; } else if (t < B.muka) { const k = t / B.muka; c.position.set(lerp(1.7, 0.95, k), 0.17, lerp(0.35, 1.05, k)); l.set(0, 0.17, 0); fov = tall ? 48 : 36; roll = -0.07; } else if (t < B.lompat) { const k = (t - B.muka) / (B.lompat - B.muka); c.position.set(lerp(-0.55, -0.15, k), lerp(0.38, 0.62, k) * h, lerp(4.2, 2.35, k) * h); l.set(0, 0.76 * h, 0); fov = 38; roll = lerp(0.06, 0, k); } else if (t < B.putar) { const k = (t - B.lompat) / (B.putar - B.lompat); c.position.set(lerp(0.9, 0.35, k), 0.14, lerp(2.7, 3.3, k)); l.set(0, y + 0.55 * h, 0); fov = tall ? 60 : 50; roll = lerp(-0.12, 0.05, k); } else {
      const k = out3(clamp((t - B.putar) / 1.5, 0, 1)); const push = smoothstep(t, B.hentak, B.pecah) * 0.5; c.position.set(lerp(3.5, 0, k), lerp(0.4, w.y, k), w.d + (1 - k) * 1.5 - push); l.set(0, w.ly, 0);
      if (burst > 0) c.position.z -= burst * burst * 2;
    }
    if (flash > 0.02 && !this.calm) { const m = flash * 0.16; c.position.x += Math.sin(T * 91) * m; c.position.y += Math.sin(T * 77 + 1) * m; }
    c.lookAt(l); c.rotateZ(roll); if (c.fov !== fov) { c.fov = fov; c.updateProjectionMatrix(); }
  }

  dispose() {
    const r = this.e.ch.root; r.scale.setScalar(1); r.position.set(0, 0, 0); r.rotation.set(0, PI, 0); this.e.ch.override = null; this.e.scene.add(r);
    this.floor.dispose(); this.coins.material.map = null; this.coins.dispose(); for (const x of this.trash) x.dispose();
  }
}
