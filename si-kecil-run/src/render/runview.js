import * as THREE from 'three';
import { stickerGeometry, obstacleGeometries, itemGeometries } from './props.js';
import { coastObstacles } from './coast.js';
import { cityObstacles } from './city.js';
import { fairObstacles } from './fair.js';
import { crackGeometry, obstacleVariants } from './spooky.js';
import { thrownBaru, thrownVariants, rideGeometries } from './specials.js';
import { noteTexture } from './atlas.js';
import { areaAt } from '../sim/config.js';

const m4 = new THREE.Matrix4(); const q = new THREE.Quaternion(); const e = new THREE.Euler(); const v = new THREE.Vector3(); const s1 = new THREE.Vector3(1, 1, 1); const col = new THREE.Color();
const CAP = 220;

/** Menampilkan isi RunSim: rintangan (dipakai ulang dari kolam), uang (instanced), dan partikel. */
export class RunView {
  constructor(scene, mat) {
    this.scene = scene; this.t = 0;
    this.obs = { desa: obstacleGeometries(), ...obstacleVariants(), pantai: coastObstacles(), kota: cityObstacles(), pasar: fairObstacles() }; // wujud rintangan per area; ukuran tabrakannya sama
    const thrown = { ...thrownVariants(), ...thrownBaru() }; for (const k in thrown) Object.assign(this.obs[k], thrown[k]);
    this.fly = []; // rintangan yang terpental diseruduk
    // cat kendaraan mengilap; benda lain memakai material desa
    this.gloss = new THREE.MeshStandardMaterial({ map: mat.map, vertexColors: true, roughness: 0.34, metalness: 0.15 });
    this.mat = mat; this.crack = crackGeometry();
    this.live = new Map(); this.pool = {};
    const items = itemGeometries(); const rides = rideGeometries();
    const shine = new THREE.MeshStandardMaterial({ map: mat.map, vertexColors: true, roughness: 0.28, metalness: 0.35, emissive: '#7a4a00', emissiveIntensity: 0.35 });
    const note = new THREE.PlaneGeometry(0.78, 0.4, 6, 1); const p = note.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 7) * 0.035); note.computeVertexNormals();
    const noteMat = (...a) => new THREE.MeshLambertMaterial({ map: noteTexture(...a), side: THREE.DoubleSide, emissive: '#ffffff', emissiveIntensity: 0.12 });
    const inst = (g, m, shadow = true) => { const x = new THREE.InstancedMesh(g, m, CAP); x.frustumCulled = false; x.castShadow = shadow; x.count = 0; scene.add(x); return x; };
    this.items = {
      koin: inst(items.koin, shine, false), celengan: inst(items.celengan, shine), magnet: inst(items.magnet, shine), dobel: inst(items.dobel, shine), perisai: inst(items.perisai, shine), odong: inst(rides.odong, mat), bebek: inst(rides.bebek, mat),
      uang1: inst(note, noteMat('1.000', '#9fe08f', '#23702c')), uang2: inst(note, noteMat('2.000', '#9cc9f5', '#1f4f94')), uang5: inst(note, noteMat('5.000', '#ffb870', '#a3440f')),
    };
    this.items.acara = inst(items.koin, new THREE.MeshStandardMaterial({ map: mat.map, vertexColors: true, roughness: 0.5, emissive: '#ffffff', emissiveIntensity: 0.12, emissiveMap: mat.map })); // bentuknya mengikuti event
    this.items.stiker = inst(stickerGeometry(), this.items.acara.material);
    // partikel
    this.N = 140; this.sparks = Array.from({ length: this.N }, () => ({ life: 0, p: new THREE.Vector3(), v: new THREE.Vector3(), size: 1, max: 1, g: 0 })); this.next = 0;
    this.pm = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.07), new THREE.MeshBasicMaterial({ toneMapped: false }), this.N); this.pm.frustumCulled = false; scene.add(this.pm);
    for (let i = 0; i < this.N; i++) this.pm.setColorAt(i, col.set('#fff'));
  }

  burst(x, y, z, colors, n = 8, speed = 3, size = 1, g = 7) {
    for (let i = 0; i < n; i++) {
      const k = this.next; this.next = (this.next + 1) % this.N; const s = this.sparks[k];
      s.p.set(x, y, z); s.v.set(Math.random() - 0.5, Math.random() * 0.9 + 0.1, Math.random() - 0.5).multiplyScalar(speed * (0.6 + Math.random() * 0.8)); s.life = s.max = 0.35 + Math.random() * 0.35; s.size = size * (0.6 + Math.random() * 0.7); s.g = g;
      this.pm.setColorAt(k, col.set(colors[i % colors.length]));
    }
    this.pm.instanceColor.needsUpdate = true;
  }

  /** Lepaskan rintangan dari jalan lalu lempar ke udara. */
  fling(id, dir) {
    const m = this.live.get(id); if (!m) return;
    this.live.delete(id); this.fly.push({ m, t: 0, v: [dir * (5 + Math.random() * 5), 8 + Math.random() * 3, -9], w: 5 + Math.random() * 6 });
  }

  clear() { for (const f of this.fly) this.free(f.m); this.fly = []; for (const [, m] of this.live) this.free(m); this.live.clear(); for (const k in this.items) this.items[k].count = 0; }
  free(m) { m.visible = false; this.pool[m.userData.key].push(m); }
  mesh(o, start) {
    const at = areaAt(start, o.s0); const area = this.obs[at][o.kind] ? at : 'desa';
    const list = this.obs[area][o.kind]; const i = o.id % list.length; const key = area + o.kind + i; this.pool[key] ??= [];
    let m = this.pool[key].pop();
    if (!m) { m = new THREE.Mesh(list[i], /^(motor|mobil)/.test(o.kind) ? this.gloss : this.mat); m.castShadow = m.receiveShadow = true; m.userData.key = key; this.scene.add(m); if (o.def.rise) { const c = new THREE.Mesh(this.crack, this.mat); c.receiveShadow = true; m.add(c); } }
    m.visible = true; m.rotation.set(0, 0, 0); return m;
  }

  update(dt, sim) {
    const t = (this.t += dt);
    if (sim) {
      const seen = new Set();
      for (const o of sim.obstacles) {
        if (o.dead) continue;
        seen.add(o.id);
        let m = this.live.get(o.id); if (!m) { m = this.mesh(o, sim.startArea); this.live.set(o.id, m); }
        const moving = Math.abs(o.s0 - sim.dist) < 60 && !sim.over;
        m.position.set(o.x, 0, sim.dist - o.s);
        if (o.def.drop) { // melayang dari bos ke tempat mendaratnya
          const k = o.drop ?? 0; m.visible = k > 0; o.from ??= this.bossX ?? 0; if (k === 0) o.from = this.bossX ?? 0;
          m.position.x = o.from + (o.x - o.from) * k; m.position.y = (1 - k) * 2 + Math.sin(k * Math.PI) * 1.6; m.rotation.set((1 - k) * -7, (o.id % 5) * 0.06, (1 - k) * 2);
        } else if (o.def.rise) { // menyembul dari retakan aspal, sedikit kelewatan lalu turun
          const k = o.rise ?? 0; const up = k >= 1 ? 1 : 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
          m.position.y = -(o.def.y1 + 0.3) * (1 - up); m.children[0].position.y = -m.position.y;
          if (moving && k > 0) { m.rotation.z = Math.sin(t * 13 + o.id) * 0.05; m.children[0].rotation.z = -m.rotation.z; }
        } else if (o.def.cross) { m.rotation.y = o.dir > 0 ? -Math.PI / 2 : Math.PI / 2; if (moving) { m.position.y = Math.abs(Math.sin(t * 9)) * 0.05; m.rotation.z = Math.sin(t * 9) * 0.05; } } else if (o.def.approach) { if (moving) m.position.y = Math.sin(t * 24) * 0.008; } else if (o.kind === 'npc') m.rotation.y = Math.sin(t + o.id) * 0.3; else if (o.kind === 'motor' || o.kind === 'mobil') m.rotation.y = Math.PI; // parkir searah jalan
      }
      for (const [id, m] of this.live) if (!seen.has(id)) { this.free(m); this.live.delete(id); }
      this.fly = this.fly.filter((f) => {
        f.t += dt; f.v[1] -= 22 * dt; f.m.position.x += f.v[0] * dt; f.m.position.y += f.v[1] * dt; f.m.position.z += (f.v[2] + sim.speed * 0.4) * dt; f.m.rotation.x += f.w * dt; f.m.rotation.z += f.w * 0.7 * dt;
        if (f.t < 1.1) return true; this.free(f.m); return false;
      });
      const n = {}; for (const k in this.items) n[k] = 0;
      for (const it of sim.items) {
        if (it.taken || n[it.type] >= CAP) continue;
        const spin = t * 3.2 + it.s * 0.18; const big = it.type.length > 5 || !/koin|uang/.test(it.type);
        const note = it.type.startsWith('uang'); const ride = it.type === 'odong' || it.type === 'bebek'; const fall = it.rain ? Math.max(0, it.s - sim.dist - 20) * 0.5 : 0;
        m4.compose(v.set(it.x, it.y + fall - (ride ? 0.4 : 0) + (big ? Math.sin(t * 3) * 0.1 : 0), sim.dist - it.s), q.setFromEuler(e.set(note ? -0.25 : 0, note ? Math.sin(spin) * 0.7 : spin, note ? Math.sin(spin * 1.3) * 0.12 : 0)), s1.setScalar(ride ? 0.62 : big && !note ? 1.25 : 1));
        this.items[it.type].setMatrixAt(n[it.type]++, m4);
      }
      for (const k in n) { this.items[k].count = n[k]; this.items[k].instanceMatrix.needsUpdate = true; }
    }
    this.sparks.forEach((s, i) => {
      if (s.life > 0) { s.life -= dt; s.v.y -= s.g * dt; s.p.addScaledVector(s.v, dt); }
      m4.compose(s.p, q.setFromEuler(e.set(t * 6, i, 0)), s1.setScalar(Math.max(0.0001, (s.life / s.max) * s.size))); this.pm.setMatrixAt(i, m4);
    });
    this.pm.instanceMatrix.needsUpdate = true;
  }
}
