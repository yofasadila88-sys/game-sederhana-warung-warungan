import * as THREE from 'three';
import { canvasTexture } from './atlas.js';
import { buildChunks, CHUNK } from './village.js';
import { buildHills } from './hills.js';
import { buildHaunted, ghostParts } from './spooky.js';
import { buildCoast } from './coast.js';
import { buildCity } from './city.js';
import { buildFair, ferrisParts } from './fair.js';
import { Hias } from './hias.js';
import { hill, hillY, HILL_K } from './bend.js';
import { areaAt, AREA_LEN } from '../sim/config.js';
import { villagerParts } from './props.js';
import { mulberry32 } from '../sim/spawner.js';

const PI = Math.PI;
// awal: ruas di sekitar garis mulai (terlihat di menu); gerbang: ruas pembuka area
const LAND = {
  desa: { build: buildChunks, awal: [3, 1, 0, 3], gerbang: 5 },
  bukit: { build: buildHills, awal: [0, 1, 0, 3], gerbang: 5 },
  horor: { build: buildHaunted, awal: [0, 2, 0, 1], gerbang: 5 },
  pantai: { build: buildCoast, awal: [0, 1, 0, 3], gerbang: 5 },
  kota: { build: buildCity, awal: [2, 0, 1, 3], gerbang: 5 },
  pasar: { build: buildFair, awal: [1, 2, 0, 3], gerbang: 5 },
};
// Suasana berganti di dalam tiap area, lalu melebur ke area berikutnya.
// malam: bintang, bulan, dan makhluk halus; bukit/belok: bentuk jalan; dekat/jauh: kabut
const mood = (m) => ({ grass: '#ffffff', road: '#ffffff', malam: 0, bukit: 0, belok: 0, dekat: 45, jauh: 185, kabut: 0, ...m });
const MOODS = Object.fromEntries(Object.entries({
  desa: [
    { top: '#3f9be0', low: '#cfeaf5', fog: '#c5e3ec', sun: '#fff1d2', si: 3.0, hemi: '#dff1ff', gnd: '#a59a6c', hi: 1.45, far: '#8fb9c4' },
    { top: '#5a8fd0', low: '#ffe0ad', fog: '#f0d9b4', sun: '#ffd592', si: 3.0, hemi: '#ffe9c9', gnd: '#a88a5c', hi: 1.3, far: '#b9a88f' },
  ],
  bukit: [
    { top: '#4aa6dc', low: '#e4f4ee', fog: '#d3e9e4', sun: '#fff3d6', si: 2.9, hemi: '#e2f5ff', gnd: '#8fa56c', hi: 1.5, far: '#6fa695', grass: '#dcffc4', bukit: 1.8, belok: 7, dekat: 32, jauh: 175, kabut: 0.3 },
    { top: '#4a4f9c', low: '#ff9d6b', fog: '#e8a98a', sun: '#ffab6b', si: 2.6, hemi: '#e6c6e0', gnd: '#93705f', hi: 1.25, far: '#8a6a86', grass: '#dcffc4', bukit: 1.8, belok: 7, dekat: 32, jauh: 175, kabut: 0.15 },
  ],
  horor: [
    { top: '#080b22', low: '#3a4272', fog: '#2b3158', sun: '#aebcff', si: 2.3, hemi: '#a3aee6', gnd: '#3c3a52', hi: 1.9, far: '#151936', grass: '#8d9a86', road: '#d9dbf0', malam: 1, bukit: 0.7, belok: 3, dekat: 26, jauh: 140, kabut: 0.32 },
    { top: '#0a0f1a', low: '#3f5f4a', fog: '#2c4438', sun: '#bfe8c4', si: 2.2, hemi: '#a2cbb0', gnd: '#3a4438', hi: 1.9, far: '#121f1a', grass: '#8d9a86', road: '#dbe8de', malam: 1, bukit: 0.7, belok: 3, dekat: 26, jauh: 140, kabut: 0.4 },
  ],
  pantai: [
    { top: '#2f9fe0', low: '#d8f4fa', fog: '#cdeef4', sun: '#fff6dc', si: 3.1, hemi: '#e6f8ff', gnd: '#d8c08a', hi: 1.5, far: '#7fc0cc', road: '#fff8ea' },
    { top: '#5a5fb0', low: '#ffb27a', fog: '#f4bf98', sun: '#ffb46b', si: 2.8, hemi: '#ffe0d0', gnd: '#b8906a', hi: 1.3, far: '#b08aa0', road: '#fff0e0' },
  ],
  kota: [
    { top: '#5aa0d8', low: '#dfeaf0', fog: '#cfdce4', sun: '#fff4e0', si: 2.9, hemi: '#e8f1fa', gnd: '#96938c', hi: 1.45, far: '#9fb0be', jauh: 165 },
    { top: '#34407c', low: '#ffa56b', fog: '#d9a08c', sun: '#ffb070', si: 2.3, hemi: '#e0cce0', gnd: '#7d7280', hi: 1.45, far: '#7a7296', jauh: 160 },
  ],
  pasar: [
    { top: '#130f38', low: '#5a3a7c', fog: '#45306a', sun: '#ffc9a0', si: 2.0, hemi: '#d8b8f0', gnd: '#6a4a50', hi: 2.1, far: '#251c4a', grass: '#a89aa8', road: '#f0e0f0', malam: 1, dekat: 34, jauh: 160 },
    { top: '#0c1434', low: '#7a3a68', fog: '#4c2c58', sun: '#ffb890', si: 2.0, hemi: '#f0b8d0', gnd: '#6a4a40', hi: 2.1, far: '#241a40', grass: '#a89aa8', road: '#f4e0e8', malam: 1, dekat: 34, jauh: 160 },
  ],
}).map(([id, list]) => [id, list.map((m) => Object.fromEntries(Object.entries(mood(m)).map(([k, v]) => [k, typeof v === 'string' ? new THREE.Color(v) : v])))]));
const blend = (out, a, b, k) => { for (const n in a) { if (typeof a[n] === 'number') out[n] = a[n] + (b[n] - a[n]) * k; else (out[n] ??= new THREE.Color()).lerpColors(a[n], b[n], k); } return out; };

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
    this.sky(); this.ground(); this.people(); this.hias = new Hias(scene, mat); // hiasan event musiman
    this.hujan = 0; this.gelap = 0; // 0..1, diatur kejutan
    this.start = 'desa'; this.geos = {}; this.m = {}; this.n = {};
    for (const id in LAND) if (id !== 'desa') setTimeout(() => this.land(id), 400); // disiapkan saat menu supaya lari tidak tersendat
    this.chunks = Array.from({ length: 8 }, () => {
      const m = new THREE.Mesh(this.land('desa')[0], mat); m.castShadow = m.receiveShadow = true; scene.add(m); return m;
    });
    this.reset();
  }

  /** Bianglala berputar di kejauhan, hanya di pasar malam. */
  ferris(dist, t) {
    const s = Math.ceil((dist - 6) / 125) * 125 - 40; const on = areaAt(this.start, Math.max(0, s)) === 'pasar' && s > dist - 25;
    if (!on) { if (this.fw) this.fw.visible = false; return; }
    if (!this.fw) {
      const p = ferrisParts(); const m = (g) => new THREE.Mesh(g, this.mat); this.fw = new THREE.Group(); this.fw.add(m(p.rangka), (this.fr = m(p.roda)));
      this.kabin = Array.from({ length: 12 }, () => { const k = m(p.kabin); this.fw.add(k); return k; }); this.scene.add(this.fw);
    }
    this.fw.visible = true; this.fw.position.set(25, 10.4, dist - s); this.fw.rotation.y = -0.5; this.fr.rotation.z = t * 0.22;
    this.kabin.forEach((k, i) => { const a = t * 0.22 + i * PI / 6; k.position.set(Math.cos(a) * 8.6, Math.sin(a) * 8.6, 0); });
  }

  land(id) { return (this.geos[id] ??= LAND[id].build()); }

  sky() {
    this.u = { top: { value: new THREE.Color() }, low: { value: new THREE.Color() }, sun: { value: new THREE.Color() }, far: { value: new THREE.Color() }, fog: { value: new THREE.Color() } }; this.malam = { value: 0 };
    const dome = new THREE.Mesh(new THREE.SphereGeometry(420, 32, 20), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, uniforms: { ...this.u, malam: this.malam },
      vertexShader: 'varying vec3 d; void main(){ d=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec3 d; uniform vec3 top,low,sun; uniform float malam;
        float acak(vec3 p){ return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5); }
        void main(){ vec3 n=normalize(d); float h=smoothstep(-.08,.42,n.y); vec3 c=mix(low,top,h); float s=max(0.,dot(n,normalize(vec3(-.42,.34,-.85))));
        c+=sun*(pow(s,700.)*1.6+pow(s,24.)*.22+pow(s,5.)*.1)*(1.-malam*.75);
        c+=malam*(vec3(.95,.93,.8)*smoothstep(.9984,.9988,dot(n,normalize(vec3(-.3,.2,-.93))))*(.88+.12*sin(n.x*110.)*sin(n.y*90.))+step(.9985,acak(floor(n*330.)))*smoothstep(.05,.35,n.y)*.8); gl_FragColor=vec4(c,1.);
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
    // kabut rendah di pinggir jalan
    this.mist = Array.from({ length: 12 }, (_, i) => {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, fog: false }));
      s.scale.set(17, 4.2, 1); s.userData = { x: (i % 2 ? 1 : -1) * (9 + (i % 4) * 1.8), s: i * 6 }; this.scene.add(s); return s;
    });
    // kunang-kunang gaib di area horor
    const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(150), 3));
    this.fly = new THREE.Points(fg, new THREE.PointsMaterial({ color: '#c6ff9a', size: 0.13, transparent: true, depthWrite: false, fog: false, toneMapped: false }));
    this.fly.frustumCulled = false; this.scene.add(this.fly);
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
      tex.repeat.set(rx, L / len); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: tex })); m.receiveShadow = true; m.frustumCulled = false; this.scene.add(m); return m.material;
    };
    this.roadMat = strip(8.4, road, this.roadLen, 0, 1);
    this.grassMat = strip(150, grass, this.grassLen, -0.06, 150 / this.grassLen);
    road.anisotropy = 8;
  }

  people() { // warga di pinggir jalan
    this.looks = { warga: villagerParts(), hantu: ghostParts() };
    this.folk = Array.from({ length: 9 }, (_, i) => {
      const { body, arm } = this.looks.warga[i % 5];
      const g = new THREE.Group(); const b = new THREE.Mesh(body, this.mat); b.castShadow = true;
      const arms = [1, -1].map((s) => { const m = new THREE.Mesh(arm, this.mat); m.position.set(s * 0.23, 1.25, 0); m.scale.x = s; m.castShadow = true; g.add(m); return m; });
      g.add(b); this.scene.add(g);
      return { g, b, arms, i, s: 0, walk: 0 };
    });
  }
  placeFolk(f, s) {
    const side = this.rng() < 0.5 ? -1 : 1;
    f.s = s; f.walk = this.rng() < 0.45 ? (this.rng() < 0.5 ? 1 : -1) * 1.1 : 0; f.t = this.rng() * 9;
    f.hantu = areaAt(this.start, s) === 'horor';
    const list = f.hantu ? this.looks.hantu : this.looks.warga; const { body, arm } = list[f.i % list.length];
    f.b.geometry = body; for (const a of f.arms) { a.visible = !!arm; if (arm) a.geometry = arm; }
    f.g.position.x = side * 5.25;
    f.g.rotation.y = f.walk ? (f.walk > 0 ? PI : 0) : -side * (0.75 + this.rng() * 0.4);
  }

  reset() {
    this.chunks.forEach((m, i) => this.placeChunk(m, i - 3, LAND[this.start].awal[i]));
    this.folk.forEach((f, i) => this.placeFolk(f, i < 3 ? -9 - i * 9 : 12 + (i - 3) * 24));
  }
  placeChunk(m, index, kind) {
    const area = areaAt(this.start, index * CHUNK); const geos = this.land(area);
    let k = kind ?? Math.floor(this.rng() * geos.length);
    if (kind === undefined && k === this.lastKind) k = (k + 1) % geos.length;
    if (kind === undefined && area !== 'desa' && k === LAND[area].gerbang) k = 0;
    if (index > 3 && index * CHUNK % AREA_LEN === 0) k = LAND[area].gerbang;
    this.lastKind = k;
    m.geometry = geos[k]; m.userData.i = index;
  }

  /** Hujan mendung; gelap = kabut tebal di bukit, mati lampu di area horor dan pasar malam. */
  weather(m) {
    const h = this.hujan; const g = this.gelap; const { lerp } = THREE.MathUtils;
    if (h > 0.01) {
      const grey = (this.grey ??= new THREE.Color()).set(m.malam > 0.5 ? '#1c2338' : '#8b9aa8');
      for (const k of ['top', 'low', 'fog', 'far']) m[k].lerp(grey, h * 0.8);
      m.si *= 1 - h * 0.45; m.hi *= 1 - h * 0.12; m.jauh = lerp(m.jauh, 110, h); m.road.multiplyScalar(1 - h * 0.28);
    }
    if (g > 0.01) {
      if (m.malam > 0.5) { m.fog.multiplyScalar(1 - g * 0.8); m.si *= 1 - g * 0.5; m.hi *= 1 - g * 0.35; }
      for (const k of ['top', 'low', 'far']) m[k].lerp(m.fog, g * 0.92);
      m.sun.lerp(m.fog, g * 0.4); m.dekat = lerp(m.dekat, 10, g); m.jauh = lerp(m.jauh, 58, g);
    }
  }

  update(dt, dist, recycle = true) {
    const t = (this.time.value += dt);
    for (const m of this.chunks) {
      if (recycle && m.userData.i * CHUNK + CHUNK / 2 + 8 < dist) this.placeChunk(m, m.userData.i + this.chunks.length);
      m.position.z = -(m.userData.i * CHUNK - dist);
      m.castShadow = Math.abs(m.position.z + 10) < 45; // di luar ini bayangan tak terlihat
    }
    this.roadMat.map.offset.y = (dist / this.roadLen) % 1;
    this.grassMat.map.offset.y = (dist / this.grassLen) % 1;
    for (const f of this.folk) {
      f.s += f.walk * dt; f.t += dt;
      if (recycle && f.s < dist - 8) this.placeFolk(f, dist + 160 + this.rng() * 12);
      f.g.position.z = -(f.s - dist);
      const [a, b] = f.arms;
      if (f.hantu) { // melayang dan melompat pelan
        a.rotation.set(-1.35 + Math.sin(f.t * 2) * 0.1, 0, 0); b.rotation.set(-1.35 + Math.cos(f.t * 2) * 0.1, 0, 0);
        f.g.position.y = f.walk ? Math.abs(Math.sin(f.t * 5)) * 0.22 : 0.12 + Math.sin(f.t * 1.6) * 0.1; f.g.rotation.z = Math.sin(f.t * 1.6) * 0.06;
      } else if (f.walk) { const w = Math.sin(f.t * 6); a.rotation.set(w * 0.6, 0, 0); b.rotation.set(-w * 0.6, 0, 0); f.g.position.y = Math.abs(w) * 0.035; f.g.rotation.z = w * 0.03; } else { a.rotation.set(0, 0, 2.5 + Math.sin(f.t * 8) * 0.3); b.rotation.set(0, 0, 0); f.g.position.y = 0; f.g.rotation.z = Math.sin(f.t * 2) * 0.02; }
    }
    this.clouds.forEach((c, i) => { c.position.x += dt * (1.2 + (i % 3) * 0.5); if (c.position.x > 380) c.position.x = -380; });
    const bx = ((t * 9) % 260) - 130;
    this.birds.forEach((b, i) => {
      const [ox, oz] = b.userData.o; b.position.set(bx - ox * 1.2, 34 + Math.sin(t + i) * 0.8, -95 + oz); b.rotation.y = -PI / 2 + PI;
      const f = Math.sin(t * 9 + i) * 0.55; const p = b.geometry.attributes.position; p.setY(2, f); p.setY(5, f); p.needsUpdate = true;
    });
    // suasana: berubah di dalam area, lalu melebur ke area berikutnya di 100 m terakhir
    const at = dist % AREA_LEN; const [a, b] = MOODS[areaAt(this.start, dist)];
    const next = MOODS[areaAt(this.start, dist + AREA_LEN)][0]; const { smoothstep } = THREE.MathUtils;
    const m = blend(this.n, blend(this.m, a, b, smoothstep(at, 450, 800)), next, smoothstep(at, 900, AREA_LEN));
    this.weather(m);
    for (const n in this.u) this.u[n].value.copy(m[n]);
    this.malam.value = m.malam;
    hill.x = m.bukit; hill.y = Math.sin(dist / 150) * m.belok; hill.z = (dist * HILL_K) % (PI * 2);
    const { fog } = this.scene; fog.color.copy(m.fog); fog.near = m.dekat; fog.far = m.jauh;
    this.roadMat.color.copy(m.road); this.grassMat.color.copy(m.grass);
    this.sun.color.copy(m.sun); this.sun.intensity = m.si;
    this.hemi.color.copy(m.hemi); this.hemi.groundColor.copy(m.gnd); this.hemi.intensity = m.hi;
    for (const c of this.clouds) { c.material.color.set('#ffffff').lerp(m.fog, m.malam); c.material.opacity = 0.85 - 0.45 * m.malam; }
    for (const s of this.mist) {
      const { x, s: o } = s.userData; const z = 5 - ((((o - dist) % 72) + 72) % 72);
      s.position.set(x + Math.sin(t * 0.2 + o) * 1.5, 1 + hillY(z), z); s.visible = m.kabut > 0.01;
      s.material.color.copy(m.fog).lerp(m.sun, 0.25); s.material.opacity = m.kabut * smoothstep(5 - z, 0, 8) * (1 - smoothstep(5 - z, 55, 72));
    }
    this.hias.update(dist); this.ferris(dist, t); this.fly.material.color.set(areaAt(this.start, dist) === 'horor' ? '#c6ff9a' : '#ffd98a');
    this.fly.visible = m.malam > 0.05; this.fly.material.opacity = m.malam * (0.65 + 0.3 * Math.sin(t * 3));
    if (this.fly.visible) {
      const p = this.fly.geometry.attributes.position;
      for (let i = 0; i < p.count; i++) p.setXYZ(i, (i % 2 ? 1 : -1) * (5 + (i * 7.3) % 9 + Math.sin(t * 0.7 + i) * 0.8), 0.7 + (i * 1.7) % 2.6 + Math.sin(t + i * 2) * 0.35, 3 - ((((i * 3.1 - dist) % 55) + 55) % 55));
      p.needsUpdate = true;
    }
  }
}
