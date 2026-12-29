import * as THREE from 'three';
import { canvasTexture } from './atlas.js';
import { buildChunks, CHUNK } from './village.js';
import { villagerParts } from './props.js';
import { mulberry32 } from '../sim/spawner.js';

const PI = Math.PI;
// Suasana berganti sepanjang perjalanan
const MOODS = [
  { top: '#3f9be0', low: '#cfeaf5', fog: '#c5e3ec', sun: '#fff1d2', si: 3.0, hemi: '#dff1ff', gnd: '#a59a6c', hi: 1.45, far: '#8fb9c4' },
  { top: '#5a8fd0', low: '#ffe0ad', fog: '#f0d9b4', sun: '#ffd592', si: 3.0, hemi: '#ffe9c9', gnd: '#a88a5c', hi: 1.3, far: '#b9a88f' },
  { top: '#4a4f9c', low: '#ff9d6b', fog: '#e8a98a', sun: '#ffab6b', si: 2.6, hemi: '#e6c6e0', gnd: '#93705f', hi: 1.25, far: '#8a6a86' },
].map((m) => Object.fromEntries(Object.entries(m).map(([k, v]) => [k, typeof v === 'string' ? new THREE.Color(v) : v])));

export class World {
  constructor(scene, mat) {
    this.scene = scene;
    this.time = { value: 0 };
    this.mat = mat;
    // daun, kain, dan padi bergoyang tertiup angin
    mat.onBeforeCompile = (s) => {
      s.uniforms.uTime = this.time;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aSway; uniform float uTime;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>
        if (aSway > 0.0) { float w = uTime * 1.7 + position.x * 0.35 + position.z * 0.3; transformed.x += sin(w) * 0.16 * aSway; transformed.y += cos(w * 1.3) * 0.05 * aSway; }`);
    };
    this.rng = mulberry32(Date.now() & 0xffff);
    this.sky(); this.ground(); this.people();
    this.geos = buildChunks();
    this.chunks = Array.from({ length: 8 }, () => {
      const m = new THREE.Mesh(this.geos[0], mat); m.castShadow = m.receiveShadow = true; scene.add(m); return m;
    });
    this.reset();
  }

  sky() {
    this.u = { top: { value: new THREE.Color() }, low: { value: new THREE.Color() }, sun: { value: new THREE.Color() }, far: { value: new THREE.Color() }, fog: { value: new THREE.Color() } };
    const dome = new THREE.Mesh(new THREE.SphereGeometry(420, 32, 20), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, uniforms: this.u,
      vertexShader: 'varying vec3 d; void main(){ d=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec3 d; uniform vec3 top,low,sun;
        void main(){ vec3 n=normalize(d); float h=smoothstep(-.08,.42,n.y); vec3 c=mix(low,top,h); float s=max(0.,dot(n,normalize(vec3(-.42,.34,-.85))));
        c+=sun*(pow(s,700.)*1.6+pow(s,24.)*.22+pow(s,5.)*.1); gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
        }`,
    }));
    dome.renderOrder = -10; dome.frustumCulled = false;
    this.scene.add(dome);
    // gunung berapi dan perbukitan berlapis
    const layer = (r, h, k, seed, peaks) => {
      const n = 160; const pos = []; const idx = []; const rng = mulberry32(seed); const ph = [rng() * 6, rng() * 6, rng() * 6];
      for (let i = 0; i <= n; i++) {
        const a = (i / n) * PI * 2; let y = h * (0.45 + 0.25 * Math.sin(a * 7 + ph[0]) + 0.16 * Math.sin(a * 17 + ph[1]) + 0.07 * Math.sin(a * 41 + ph[2]));
        for (const [pa, ph2, w] of peaks) { const da = Math.abs(a - pa); y = Math.max(y, ph2 * Math.pow(Math.max(0, 1 - da / w), 1.6) + (da < 0.025 ? -ph2 * 0.06 : 0)); }
        pos.push(Math.sin(a) * r, -70, -Math.cos(a) * r, Math.sin(a) * r, y, -Math.cos(a) * r);
        if (i < n) { const j = i * 2; idx.push(j, j + 1, j + 2, j + 1, j + 3, j + 2); }
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
      const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
        side: THREE.DoubleSide, uniforms: { far: this.u.far, fog: this.u.fog, k: { value: k } },
        vertexShader: 'varying float y; void main(){ y=position.y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
        fragmentShader: `varying float y; uniform vec3 far,fog; uniform float k; void main(){ gl_FragColor=vec4(mix(fog,far,k*smoothstep(-30.,70.,y)+k*.25),1.);
        #include <colorspace_fragment>
        }`,
      }));
      m.frustumCulled = false; this.scene.add(m);
    };
    layer(390, 14, 0.62, 3, [[0.3, 105, 0.42], [5.7, 66, 0.4], [2.9, 112, 0.5], [3.6, 70, 0.4]]);
    layer(340, 14, 0.85, 8, []);
    // awan
    const tex = canvasTexture(256, 128, (c) => {
      for (const [x, y, r] of [[60, 80, 34], [100, 62, 44], [145, 58, 46], [190, 78, 36], [125, 84, 42]]) { const g = c.createRadialGradient(x, y, 4, x, y, r); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.6, 'rgba(255,255,255,.7)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 128); }
    });
    this.clouds = Array.from({ length: 9 }, (_, i) => {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0.85, depthWrite: false, fog: false }));
      s.scale.set(110 + (i % 3) * 40, 42 + (i % 3) * 12, 1); s.position.set(-320 + i * 80, 105 + (i % 4) * 26, -330); s.renderOrder = -5; this.scene.add(s); return s;
    });
    // burung
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.25, 0, 0, 0.3, 1, 0.1, 0, 0, 0, 0.3, 0, 0, -0.25, -1, 0.1, 0], 3));
    this.birds = Array.from({ length: 7 }, (_, i) => { const m = new THREE.Mesh(bg.clone(), new THREE.MeshBasicMaterial({ color: '#33414c', side: THREE.DoubleSide })); m.userData.o = [Math.abs(i - 3) * 2.2, (i - 3) * 2.4]; this.scene.add(m); return m; });

    this.sun = new THREE.DirectionalLight('#fff', 3);
    this.sun.position.set(-9, 17, 5); this.sun.target.position.set(0, 0, -9);
    this.sun.castShadow = true;
    const c = this.sun.shadow.camera; c.left = -17; c.right = 17; c.top = 26; c.bottom = -18; c.near = 1; c.far = 60;
    this.sun.shadow.bias = -0.0006; this.sun.shadow.normalBias = 0.03;
    this.hemi = new THREE.HemisphereLight();
    this.scene.fog = new THREE.Fog('#fff', 45, 185);
    this.scene.add(this.sun, this.sun.target, this.hemi);
  }

  ground() {
    const rng = mulberry32(5);
    const speck = (c, w, h, n, cols, s) => { for (let i = 0; i < n; i++) { c.fillStyle = cols[Math.floor(rng() * cols.length)]; const r = rng() * s + 0.6; c.fillRect(rng() * w, rng() * h, r, r); } };
    const road = canvasTexture(512, 1024, (c, w, h) => {
      c.fillStyle = '#5c5d61'; c.fillRect(0, 0, w, h);
      speck(c, w, h, 9000, ['#6b6c70', '#515256', '#77787b', '#48494d'], 2.4);
      for (const [x, y, pw, ph] of [[60, 180, 90, 130], [330, 640, 110, 90]]) { c.fillStyle = 'rgba(76,77,81,.8)'; c.fillRect(x, y, pw, ph); }
      c.strokeStyle = 'rgba(38,38,42,.55)'; c.lineWidth = 2; for (let i = 0; i < 6; i++) { let x = rng() * w; let y = rng() * h; c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 7; k++) { x += (rng() - 0.5) * 50; y += rng() * 28; c.lineTo(x, y); } c.stroke(); }
      c.fillStyle = 'rgba(242,240,230,.9)';
      const lane = (2.3 / 8.4) * w;
      for (const x of [w / 2 - lane / 2, w / 2 + lane / 2]) for (let i = 0; i < 4; i++) c.fillRect(x - 5, i * 256 + 40, 10, 130);
      for (const x of [16, w - 26]) c.fillRect(x, 0, 10, h);
      const g = c.createLinearGradient(0, 0, w, 0); for (const [p, a] of [[0, 0.35], [0.05, 0], [0.95, 0], [1, 0.35]]) g.addColorStop(p, `rgba(120,95,60,${a})`); c.fillStyle = g; c.fillRect(0, 0, w, h);
    }, true);
    const grass = canvasTexture(512, 512, (c, w, h) => {
      c.fillStyle = '#7fa850'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 26; i++) { const x = rng() * w; const y = rng() * h; const r = 40 + rng() * 60; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, i % 3 ? 'rgba(98,146,62,.5)' : 'rgba(176,150,96,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { c.save(); c.translate(ox, oy); c.fillRect(x - r, y - r, 2 * r, 2 * r); c.restore(); } }
      for (let i = 0; i < 5000; i++) { c.fillStyle = ['#6c9a42', '#92bb5e', '#5f8c3b', '#a5c36c'][i % 4]; c.fillRect(rng() * w, rng() * h, 1.6, 4 + rng() * 4); }
    }, true);
    this.roadLen = 16; this.grassLen = 11;
    const strip = (w, tex, len, y, rx) => {
      const L = 380; const g = new THREE.PlaneGeometry(w, L, 1, 120); g.rotateX(-PI / 2); g.translate(0, y, -L / 2 + 165);
      tex.repeat.set(rx, L / len); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: tex })); m.receiveShadow = true; m.frustumCulled = false; this.scene.add(m); return tex;
    };
    this.roadTex = strip(8.4, road, this.roadLen, 0, 1);
    this.grassTex = strip(150, grass, this.grassLen, -0.06, 150 / this.grassLen);
    road.anisotropy = 8;
  }

  people() { // warga di pinggir jalan
    const parts = villagerParts();
    this.folk = Array.from({ length: 9 }, (_, i) => {
      const { body, arm } = parts[i % parts.length];
      const g = new THREE.Group(); const b = new THREE.Mesh(body, this.mat); b.castShadow = true;
      const arms = [1, -1].map((s) => { const m = new THREE.Mesh(arm, this.mat); m.position.set(s * 0.23, 1.25, 0); m.scale.x = s; m.castShadow = true; g.add(m); return m; });
      g.add(b); this.scene.add(g);
      return { g, arms, s: 0, walk: 0 };
    });
  }
  placeFolk(f, s) {
    const side = this.rng() < 0.5 ? -1 : 1;
    f.s = s; f.walk = this.rng() < 0.45 ? (this.rng() < 0.5 ? 1 : -1) * 1.1 : 0; f.t = this.rng() * 9;
    f.g.position.x = side * 5.25;
    f.g.rotation.y = f.walk ? (f.walk > 0 ? PI : 0) : -side * (0.75 + this.rng() * 0.4);
  }

  reset() {
    this.chunks.forEach((m, i) => this.placeChunk(m, i - 3, [3, 1, 0, 3][i]));
    this.folk.forEach((f, i) => this.placeFolk(f, i < 3 ? -9 - i * 9 : 12 + (i - 3) * 24));
  }
  placeChunk(m, index, kind) {
    let k = kind ?? Math.floor(this.rng() * this.geos.length);
    if (k === this.lastKind) k = (k + 1) % this.geos.length;
    this.lastKind = k;
    m.geometry = this.geos[k]; m.userData.i = index;
  }

  update(dt, dist, recycle = true) {
    const t = (this.time.value += dt);
    for (const m of this.chunks) {
      if (recycle && m.userData.i * CHUNK + CHUNK / 2 + 8 < dist) this.placeChunk(m, m.userData.i + this.chunks.length);
      m.position.z = -(m.userData.i * CHUNK - dist);
      m.castShadow = Math.abs(m.position.z + 10) < 45; // di luar ini bayangan tak terlihat
    }
    this.roadTex.offset.y = (dist / this.roadLen) % 1;
    this.grassTex.offset.y = (dist / this.grassLen) % 1;
    for (const f of this.folk) {
      f.s += f.walk * dt; f.t += dt;
      if (recycle && f.s < dist - 8) this.placeFolk(f, dist + 160 + this.rng() * 12);
      f.g.position.z = -(f.s - dist);
      const [a, b] = f.arms;
      if (f.walk) { const w = Math.sin(f.t * 6); a.rotation.set(w * 0.6, 0, 0); b.rotation.set(-w * 0.6, 0, 0); f.g.position.y = Math.abs(w) * 0.035; f.g.rotation.z = w * 0.03; } else { a.rotation.set(0, 0, 2.5 + Math.sin(f.t * 8) * 0.3); b.rotation.set(0, 0, 0); f.g.position.y = 0; f.g.rotation.z = Math.sin(f.t * 2) * 0.02; }
    }
    this.clouds.forEach((c, i) => { c.position.x += dt * (1.2 + (i % 3) * 0.5); if (c.position.x > 380) c.position.x = -380; });
    const bx = ((t * 9) % 260) - 130;
    this.birds.forEach((b, i) => {
      const [ox, oz] = b.userData.o; b.position.set(bx - ox * 1.2, 34 + Math.sin(t + i) * 0.8, -95 + oz); b.rotation.y = -PI / 2 + PI;
      const f = Math.sin(t * 9 + i) * 0.55; const p = b.geometry.attributes.position; p.setY(2, f); p.setY(5, f); p.needsUpdate = true;
    });
    // peralihan pagi -> siang keemasan -> senja -> kembali
    const c = (dist / 900) % MOODS.length; const i = Math.floor(c); const k = THREE.MathUtils.smoothstep(c - i, 0.55, 1);
    const a = MOODS[i]; const b = MOODS[(i + 1) % MOODS.length];
    for (const n in this.u) this.u[n].value.lerpColors(a[n], b[n], k);
    this.scene.fog.color.copy(this.u.fog.value);
    this.sun.color.copy(this.u.sun.value); this.sun.intensity = a.si + (b.si - a.si) * k;
    this.hemi.color.lerpColors(a.hemi, b.hemi, k); this.hemi.groundColor.lerpColors(a.gnd, b.gnd, k); this.hemi.intensity = a.hi + (b.hi - a.hi) * k;
  }
}
