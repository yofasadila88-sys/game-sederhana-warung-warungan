import './bend.js';
import * as THREE from 'three';
import { Character } from './character.js';
import * as model3d from './model3d.js';
import { World } from './world.js';
import { RunView } from './runview.js';
import { chaserGeometry } from './spooky.js';
import { BossView, Rain, RIDE_LOOK, rideGeometries } from './specials.js';
import { PetView } from './pets.js';
import { Pembuka } from './pembuka.js';
import { makeAtlas } from './atlas.js';
import { stickerOf } from '../state/stiker.js';
import { EVENTS } from '../state/musim.js';
import { RunSim, autopilot } from '../sim/sim.js';
import { AREAS, BOSS, RIDES, SURPRISE, ABILITIES, RULES, PET_LEVELS, reviveCost, REVIVE } from '../sim/config.js';

const V = THREE.Vector3;
const damp = THREE.MathUtils.damp;

/**
 * Penghubung simulasi <-> tampilan. Fase: menu | run | paused | ending | over.
 * React membaca keadaan lewat `on(event)`; engine tidak tahu apa pun tentang React.
 */
export class Engine {
  constructor(canvas, audio, on) {
    this.audio = audio; this.on = on;
    const r = (this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }));
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 0.92;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
    this.scene = new THREE.Scene();
    this.cam = new THREE.PerspectiveCamera(55, 1, 0.1, 900);
    this.mat = new THREE.MeshLambertMaterial({ map: makeAtlas(), vertexColors: true, side: THREE.DoubleSide });
    this.world = new World(this.scene, this.mat);
    this.world.update(0, 0);
    this.fill = new THREE.DirectionalLight('#ffe9cf', 2.1); // lampu wajah untuk menu dan layar hasil
    this.fill.position.set(3, 4, -7); this.scene.add(this.fill);
    this.view = new RunView(this.scene, this.mat);
    this.envLight();
    this.cast = {}; this.setCharacter('syereyansh');
    const bt = new THREE.Mesh(new THREE.CircleGeometry(0.34, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.32, depthWrite: false }));
    bt.position.y = 0.02; this.blob = bt; this.scene.add(bt);
    this.bubble = new THREE.Mesh(new THREE.SphereGeometry(1.0, 28, 20), new THREE.MeshStandardMaterial({ color: '#8fdcff', transparent: true, opacity: 0.24, roughness: 0.1, emissive: '#2aa5e8', emissiveIntensity: 0.5, depthWrite: false }));
    this.scene.add(this.bubble); this.bubble.visible = false;

    this.ghost = new THREE.Mesh(chaserGeometry(), this.mat); this.ghost.castShadow = true; this.ghost.visible = false; this.ghost.rotation.order = 'YXZ'; this.scene.add(this.ghost);

    this.pet = new PetView(this.scene, this.mat);
    this.boss = new BossView(this.scene, this.mat); this.rain = new Rain(this.scene);
    const rg = rideGeometries(); this.rides = Object.fromEntries(Object.keys(rg).map((k) => { const m = new THREE.Mesh(rg[k], this.mat); m.castShadow = true; m.visible = false; this.scene.add(m); return [k, m]; }));

    this.phase = 'menu'; this.sim = null; this.t = 0; this.shake = 0; this.focus = 'menu'; this.hudT = 0;
    this.camPos = new V(1.6, 1.4, -5); this.look = new V(0, 0.9, 0); this.fov = 40;
    this.quality = 'auto'; this.dpr = 1; this.slow = 0; this.fast = 0;
    this.last = performance.now();
    this.resize = this.resize.bind(this); this.frame = this.frame.bind(this);
    addEventListener('resize', this.resize);
    canvas.addEventListener('webglcontextlost', (ev) => { ev.preventDefault(); this.on('lost'); });
    this.setQuality('auto');
    this.raf = requestAnimationFrame(this.frame);
  }

  envLight() { // pantulan langit untuk material mengilap
    const s = new THREE.Scene(); const add = (c, y, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(18, 0.2, 18), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i) })); m.position.y = y; s.add(m); };
    s.background = new THREE.Color('#a9cfe6'); add('#ffffff', 9, 1.3); add('#7d7a62', -6, 0.6);
    const pm = new THREE.PMREMGenerator(this.r); this.scene.environment = pm.fromScene(s, 0.04).texture; this.scene.environmentIntensity = 0.4; pm.dispose();
  }

  dispose() { this.gone = true; cancelAnimationFrame(this.raf); removeEventListener('resize', this.resize); this.r.dispose(); }

  setQuality(q) {
    this.quality = q;
    const cap = Math.min(devicePixelRatio || 1, 2);
    this.dpr = q === 'rendah' ? Math.min(1, cap) : q === 'tinggi' ? cap : Math.min(cap, 1.6);
    const sh = q !== 'rendah';
    const size = q === 'tinggi' ? 2048 : 1024;
    const L = this.world.sun;
    L.castShadow = sh; this.blob.visible = !sh;
    if (L.shadow.mapSize.x !== size) { L.shadow.mapSize.set(size, size); L.shadow.map?.dispose(); L.shadow.map = null; }
    this.resize();
  }
  resize() {
    const w = innerWidth; const h = innerHeight;
    this.r.setPixelRatio(this.dpr); this.r.setSize(w, h, false);
    this.cam.aspect = w / h; this.cam.updateProjectionMatrix();
  }
  adapt(dt) { // mode auto: turunkan resolusi, lalu bayangan, bila HP kewalahan
    if (this.quality !== 'auto' || document.hidden || this.phase !== 'run') return;
    if (dt > 1 / 42) this.slow += dt; else this.slow = Math.max(0, this.slow - dt * 0.6);
    if (this.slow > 1.6) {
      this.slow = 0;
      if (this.dpr > 0.8) { this.dpr = Math.max(0.75, this.dpr * 0.8); this.resize(); } else if (this.world.sun.castShadow) { this.world.sun.castShadow = false; this.blob.visible = true; }
    }
  }

  /** Model dibuat saat pertama dibutuhkan lalu disimpan. */
  character(id) { return (this.cast[id] ??= model3d.isModel(id) ? new model3d.ModelCharacter(id) : new Character(id)); }
  /** Model yang berat diunduh saat dibutuhkan. */
  prepare(id) { return model3d.isModel(id) && !model3d.ready(id) ? model3d.load(id) : null; }
  setCharacter(id) {
    const old = this.ch;
    if (old?.id === id) return;
    const c = (this.ch = this.character(id));
    const stage = old?.root.parent ?? this.scene; // bisa sedang di panggung film pembuka
    if (old) { stage.remove(old.root); c.root.position.copy(old.root.position); c.root.rotation.copy(old.root.rotation); c.play(old.anim); }
    stage.add(c.root);
  }
  setPet(id, level = 1) { if (id) this.pet.crown(id, level >= PET_LEVELS); this.pet.set(id || null); }
  /** Hiasan event di jalan; barang yang dikumpulkan ikut berganti bentuk. */
  setEvent(id) { const h = this.world.hias; h.use(id); if (h.now) this.view.items.acara.geometry = h.now.barang; }
  dress(char, outfit, shoe) {
    this.want = char; const wait = this.prepare(char);
    if (wait) { wait.then(() => { if (this.want === char && !this.gone) this.dress(char, outfit, shoe); }, () => {}); return; } // sementara itu karakter sebelumnya tetap tampil
    this.wear = outfit; this.setCharacter(char); this.ch.setOutfit(outfit); this.ch.setShoes(shoe);
  }

  /** Foto karakter dengan baju khasnya untuk kartu toko. */
  portrait(id, S = 256) {
    const { r } = this; const c = this.character(id); const live = c === this.ch;
    const s = new THREE.Scene(); s.background = new THREE.Color('#f6c945'); s.environment = this.scene.environment; s.environmentIntensity = 0.5;
    const sun = new THREE.DirectionalLight('#fff0dc', 2.6); sun.position.set(1.5, 2.5, 4); s.add(sun, new THREE.HemisphereLight('#ffffff', '#a88a5c', 1.2));
    const keep = { p: c.root.position.clone(), q: c.root.rotation.clone() }; const parent = c.root.parent;
    c.root.position.set(0, 0, 0); c.root.rotation.set(0, 0.25, 0); s.add(c.root);
    c.setOutfit('hiu');
    const was = { anim: c.anim, t: c.t, pose: { ...c.pose } }; const over = c.override; c.override = null; c.play('idle'); for (let i = 0; i < 30; i++) c.update(1 / 30);
    c.root.updateMatrixWorld(true);
    const y = c.j.head.getWorldPosition(new V()).y + (c.b.photo?.[1] ?? 0.13);
    const cam = new THREE.PerspectiveCamera(24, 1, 0.1, 20); cam.position.set(0, y + 0.05, c.b.photo?.[0] ?? 2.1 * c.b.tall); cam.lookAt(0, y, 0);
    const size = r.getSize(new THREE.Vector2()); const dpr = r.getPixelRatio();
    r.setPixelRatio(1); r.setSize(S, S, false); r.render(s, cam);
    const cv = document.createElement('canvas'); cv.width = cv.height = S; cv.getContext('2d').drawImage(r.domElement, 0, 0);
    r.setPixelRatio(dpr); r.setSize(size.x, size.y, false);
    c.root.position.copy(keep.p); c.root.rotation.copy(keep.q); s.remove(c.root); if (parent) parent.add(c.root);
    if (live) { c.setOutfit(this.wear); c.anim = was.anim; c.t = was.t; Object.assign(c.pose, was.pose); c.override = over; c.update(0); }
    r.render(this.scene, this.cam); // cegah satu frame kosong
    return cv.toDataURL('image/jpeg', 0.9);
  }

  /** Foto hewan untuk kartu toko. */
  petPortrait(id, S = 224) {
    const { r } = this; const g = this.pet.model(id); const s = new THREE.Scene(); s.background = new THREE.Color('#bfe3d0');
    const sun = new THREE.DirectionalLight('#fff0dc', 2.6); sun.position.set(1.5, 2.5, 4); s.add(sun, new THREE.HemisphereLight('#ffffff', '#a88a5c', 1.6));
    const keep = [g.position.clone(), g.rotation.clone(), g.visible]; g.position.set(0, 0, 0); g.rotation.set(0, 0.5, 0); g.visible = true; s.add(g);
    const box = new THREE.Box3().setFromObject(g); const c = box.getCenter(new V()); const h = box.getSize(new V()).length();
    const cam = new THREE.PerspectiveCamera(26, 1, 0.1, 20); cam.position.set(c.x, c.y + h * 0.35, c.z + h * 2.15); cam.lookAt(c);
    const size = r.getSize(new THREE.Vector2()); const dpr = r.getPixelRatio();
    r.setPixelRatio(1); r.setSize(S, S, false); r.render(s, cam);
    const cv = document.createElement('canvas'); cv.width = cv.height = S; cv.getContext('2d').drawImage(r.domElement, 0, 0);
    r.setPixelRatio(dpr); r.setSize(size.x, size.y, false);
    g.position.copy(keep[0]); g.rotation.copy(keep[1]); g.visible = keep[2]; this.scene.add(g); r.render(this.scene, this.cam);
    return cv.toDataURL('image/jpeg', 0.9);
  }

  /** Gambar stiker: foto benda aslinya, atau siluetnya bila belum didapat. */
  stickerPortrait(id, got, S = 200) {
    const { r } = this; const { area, src: [kind, i], rare } = stickerOf(id); const boss = kind === 'bos';
    const g = boss ? this.boss.model(area) : new THREE.Mesh((this.view.obs[area][kind] ?? this.view.obs.desa[kind])[i], this.mat);
    const s = new THREE.Scene(); s.background = new THREE.Color(!got ? '#cfc8b5' : rare ? '#ffd23c' : { desa: '#a8dcb8', bukit: '#c8e6a0', horor: '#9aa4e0', pantai: '#9fdcf0', kota: '#c5d3e0', pasar: '#e3b4ea' }[area]);
    if (!got) s.overrideMaterial = new THREE.MeshBasicMaterial({ color: '#8f8772', side: THREE.DoubleSide });
    const sun = new THREE.DirectionalLight('#fff0dc', 2.6); sun.position.set(2, 3, 4); s.add(sun, new THREE.HemisphereLight('#ffffff', '#a88a5c', 1.9));
    const keep = [g.position.clone(), g.rotation.clone(), g.visible]; g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.visible = true; s.add(g);
    const box = new THREE.Box3().setFromObject(g); const c = box.getCenter(new V()); const h = box.getSize(new V()).length();
    const cam = new THREE.PerspectiveCamera(26, 1, 0.1, 200); cam.position.set(c.x + h * 0.8, c.y + h * 0.4, c.z + h * 1.8); cam.lookAt(c);
    const size = r.getSize(new THREE.Vector2()); const dpr = r.getPixelRatio();
    r.setPixelRatio(1); r.setSize(S, S, false); r.render(s, cam);
    const cv = document.createElement('canvas'); cv.width = cv.height = S; cv.getContext('2d').drawImage(r.domElement, 0, 0);
    r.setPixelRatio(dpr); r.setSize(size.x, size.y, false); s.overrideMaterial?.dispose();
    g.position.copy(keep[0]); g.rotation.copy(keep[1]); g.visible = boss ? false : keep[2]; if (boss) this.scene.add(g); r.render(this.scene, this.cam);
    return cv.toDataURL('image/jpeg', 0.9);
  }

  /** Film pembuka: menunggu sentuhan (`film.begin()`), lalu kembali ke menu lewat endFilm(). */
  openFilm(opt) {
    if (this.film) return; this.menu(); this.audio.playing = false; this.phase = 'film';
    this.r.compile(this.scene, this.cam); this.film = new Pembuka(this, opt); // menu disiapkan dulu supaya perpindahannya mulus
  }
  endFilm() {
    if (!this.film) return; this.film.dispose(); this.film = null; this.menu(); this.audio.setMode('menu');
    this.camPos.set(2.5, 7, -17); this.look.set(0, 2.5, 0); this.on('film', null);
  }

  start(setup) {
    this.asked = this.waiting = false;
    this.setup = { seed: (Math.random() * 2 ** 31) | 0, area: 'desa', ...setup };
    this.sim = new RunSim(this.setup);
    this.view.clear(); this.world.start = this.audio.area = setup.area ?? 'desa'; this.world.reset();
    this.phase = 'run'; this.t = 0; this.celebrate = 0; this.shake = 0;
    this.ch.pose.y = 0; this.ch.play('run'); this.sendHud();
    const rule = RULES[this.setup.rule]; if (rule) this.on('pop', { text: `${rule.name}!`, big: true });
    const skill = ABILITIES[this.setup.ability]; if (skill) this.on('pop', { text: `${this.setup.borrowed ? 'Kemampuan pinjaman' : 'Kemampuan'}: ${skill.name}` });
  }
  pause() { if (this.phase === 'run') { this.phase = 'paused'; return true; } return false; }
  /** Pemain memilih bangkit: jeda dulu, lalu `resume()` setelah hitung mundur. */
  revive() {
    if (!this.waiting || !this.sim.revive()) return false;
    this.waiting = false; this.phase = 'paused'; this.shake = 0; this.t = 1; this.ghost.visible = false;
    this.ch.pose.y = 0; this.ch.root.position.set(this.sim.p.x, 0, 0); this.ch.play('run'); for (let i = 0; i < 12; i++) this.ch.update(1 / 30, this.sim.speed);
    this.sendHud(); return true;
  }
  /** Pemain memilih selesai. */
  finish() { this.waiting = false; }
  resume() { if (this.phase === 'paused') this.phase = 'run'; }
  menu() { this.sim = null; this.view.clear(); this.world.reset(); this.audio.area = this.world.start; this.phase = 'menu'; this.ch.play('sapa'); this.t = 0; }
  input(a) {
    if (this.phase !== 'run') return;
    if (this.sim.rule.mirror) a = { left: 'right', right: 'left' }[a] ?? a;
    if (a === 'left') this.sim.move(-1); else if (a === 'right') this.sim.move(1); else if (a === 'up') this.sim.jump(); else this.sim.slide();
  }
  showcase(focus) { this.focus = focus; if (focus === 'toko') { this.ch.play('happy'); this.t = 0; } }
  setArea(id) { if (this.phase !== 'menu') return; this.audio.area = id; this.world.start = id; this.world.reset(); }
  outcome(record) { this.record = record; }

  /** Kosongkan ruang antara kamera hasil dan karakter supaya tidak terhalang mobil atau koin. */
  clearStage() {
    const near = (s) => s - this.sim.dist < 9;
    for (const o of this.sim.obstacles) if (near(o.s)) o.dead = true;
    for (const i of this.sim.items) if (near(i.s)) i.taken = true;
  }

  sendHud() {
    const s = this.sim;
    this.on('hud', { money: s.money, dist: Math.floor(s.dist), score: Math.floor(s.score), mult: s.mult, comboK: s.comboMult >= 5 ? 1 : (s.combo % 15) / 15, chase: s.chase, active: { ...s.active }, max: s.power, lives: s.lives, ride: s.ride && { name: RIDES[s.ride.type].name, k: s.ride.t / s.ride.max }, boss: s.boss && { name: BOSS[s.boss.area].name, k: Math.max(0, Math.min(1, (s.dist - s.boss.s0 + s.boss.lead) / (s.boss.s1 - s.boss.s0 + s.boss.lead))) }, danger: s.p.stumbleT > 0 });
  }

  /** Kejutan, bos, kendaraan, dan kemampuan. Mengembalikan true bila kejadiannya sudah ditangani. */
  special(ev) {
    const { sim, view, audio } = this; const uang = (v) => `Rp${v.toLocaleString('id-ID')}`;
    if (ev.type === 'sticker') { audio.play(ev.fresh ? 'naiklevel' : 'acara'); view.burst(ev.x, ev.y, 0, ['#ff5a9a', '#ffffff', '#ffe14d'], 24, 5, 1.3); this.on('pop', ev.fresh ? { text: `Stiker ${ev.rare ? 'LANGKA' : 'baru'}: ${ev.name}!`, big: true } : { text: `${ev.name} dobel, +${uang(ev.value)}` }); } else if (ev.type === 'token') { const e = EVENTS[this.setup.acara]; audio.play('acara'); view.burst(ev.x, ev.y, 0, ['#ffd23c', '#ffffff', '#ff8a3c', '#49e06b'], 16, 4, 1.2); this.on('pop', { text: `${e.token}! +${uang(ev.value)}` }); } else if (ev.type === 'fetch') this.pet.dash(ev.x, ev.ahead);
    else if (ev.type === 'egg') { audio.play('telur'); this.pet.hop(); view.burst(this.pet.x, 0.5, 0.2, ['#ffd23c', '#fff3b0', '#ffffff'], 16, 3.5, 1.2); this.on('pop', { text: `Telur emas! +${uang(ev.value)}` }); } else if (ev.type === 'zone') {
      audio.hujan = ev.zone === 'licin';
      if (!ev.zone) return true;
      const z = SURPRISE[ev.zone]; audio.play(ev.zone === 'licin' ? 'petir' : ev.zone === 'gelap' ? 'padam' : ev.zone === 'ayam' ? 'petok' : 'bonus');
      this.on('pop', { text: z.pops?.[ev.area] ?? z.pop, big: !z.bad, bad: z.bad });
    } else if (ev.type === 'boss') { audio.play(`bos-${ev.area}`); this.shake = 0.5; this.on('buzz', 90); this.on('pop', { text: `Awas, ${BOSS[ev.area].name}!`, bad: true }); this.on('pop', { text: 'Hindari semua lemparannya' }); } else if (ev.type === 'bossWin') { audio.play('record'); this.celebrate = 1.4; view.burst(sim.p.x, 1.6, -1, ['#ffd23c', '#ff5a8a', '#49e06b', '#3ab6ff'], 50, 7, 1.7); this.on('pop', { text: `${BOSS[ev.area].name} kabur! +${uang(ev.value)}`, big: true }); } else if (ev.type === 'ride') { audio.play('naik'); view.burst(sim.p.x, 0.8, 0, ['#ffd23c', '#ffffff', '#ff5a8a'], 26, 5, 1.4); this.on('pop', { text: `Naik ${RIDES[ev.ride].name}!`, big: true }); } else if (ev.type === 'rideEnd') { audio.play('slide'); view.burst(sim.p.x, 0.5, 0, ['#d8cbb0', '#ffffff'], 18, 4, 1.4); } else if (ev.type === 'ram') {
      audio.play('seruduk'); this.shake = Math.max(this.shake, 0.3); view.fling(ev.id, ev.x < sim.p.x - 0.2 ? -1 : ev.x > sim.p.x + 0.2 ? 1 : Math.random() < 0.5 ? -1 : 1);
      view.burst(ev.x, 0.9, -1.4, ['#ffd23c', '#ffffff', '#ff8a1f'], 18, 6, 1.4); this.on('pop', { text: `Seruduk! +${uang(ev.value)}` }); this.on('buzz', 30);
    } else if (ev.type === 'survive') { audio.play('shield'); this.shake = 0.5; view.burst(ev.x, 1, -0.4, ['#ff8a80', '#ffffff', '#ffd23c'], 36, 6, 1.6); this.on('pop', { text: 'Tahan Banting! Masih kuat!', big: true }); this.on('buzz', 120); } else return false;
    return true;
  }

  events() {
    const { sim, view, audio, ch } = this;
    for (const ev of sim.drain()) {
      if (this.special(ev)) continue;
      const pz = 0;
      if (ev.type === 'money') {
        audio.play(ev.item === 'koin' ? 'coin' : ev.item === 'celengan' ? 'bonus' : 'note', sim.combo);
        view.burst(ev.x, ev.y, pz, ev.item === 'koin' ? ['#ffd23c', '#fff3b0'] : ['#b8ffb0', '#ffe07a', '#ffffff'], ev.item === 'koin' ? 5 : 14, 3);
        if (ev.item !== 'koin') { ch.collect(); this.on('pop', { text: `+Rp${ev.value.toLocaleString('id-ID')}`, big: ev.item === 'celengan' }); }
      } else if (ev.type === 'chase') { audio.play('hantu'); this.lunge = 1; this.on('pop', { text: 'Kuntilanak mengejarmu!', bad: true }); this.on('pop', { text: 'Ambil uang supaya dia menjauh' }); } else if (ev.type === 'escape') { audio.play('bonus'); this.celebrate = 0.9; this.on('pop', { text: `Lolos dari hantu! +Rp${ev.value.toLocaleString('id-ID')}`, big: true }); } else if (ev.type === 'rise') { audio.play('muncul'); this.shake = Math.max(this.shake, 0.22); view.burst(ev.x, 0.15, -ev.ahead, ['#6b5a4e', '#4a3f3a', '#a6ff7a'], 16, 5, 1.8); } else if (ev.type === 'area') { audio.area = ev.area; audio.play('area'); this.on('pop', { text: `${AREAS[ev.area].pop} · uang ×${AREAS[ev.area].reward.toLocaleString('id-ID')}`, big: true }); } else if (ev.type === 'power') { audio.play('power'); ch.collect(); view.burst(ev.x, ev.y, pz, ['#8fdcff', '#ffffff', '#ffd23c'], 20, 4, 1.2); this.on('pop', { text: { magnet: 'Magnet Uang!', dobel: 'Dobel Cuan!', perisai: 'Payung Pelindung!' }[ev.power], big: true }); } else if (ev.type === 'milestone') { audio.play('bonus'); this.celebrate = 0.9; this.on('pop', { text: `${ev.dist.toLocaleString('id-ID')} m! +Rp${ev.value.toLocaleString('id-ID')}`, big: true }); } else if (ev.type === 'jump') { audio.play('jump'); if (ev.double) { ch.t = 0; view.burst(sim.p.x, sim.p.y, 0, ['#ffffff', '#c9a6ff'], 14, 3, 1.3, 3); } else view.burst(sim.p.x, 0.1, 0, ['#d8cbb0'], 5, 1.6, 1.2, 3); } else if (ev.type === 'slide') { audio.play('slide'); view.burst(sim.p.x, 0.1, -0.4, ['#d8cbb0', '#bfb297'], 10, 2, 1.3, 3); } else if (ev.type === 'land') view.burst(sim.p.x, sim.p.y + 0.08, 0, ['#d8cbb0'], 6, 1.6, 1.1, 3); else if (ev.type === 'lane') audio.play('lane'); else if (ev.type === 'stumble') { audio.play('bump'); this.shake = 0.35; this.on('pop', { text: 'Awas!', bad: true }); this.on('buzz', 60); } else if (ev.type === 'shield') { audio.play('shield'); this.shake = 0.3; view.burst(ev.x, 0.9, -0.6, ['#8fdcff', '#ffffff', '#2aa5e8'], 34, 6, 1.6); this.on('pop', { text: 'Payung menahan tabrakan!', big: true }); } else if (ev.type === 'over') {
        this.phase = 'ending'; this.t = 0; this.shake = ev.cause === 'fall' ? 0.15 : 0.6;
        audio.play(ev.cause === 'fall' ? 'fall' : 'crash'); ch.play(ev.cause === 'fall' ? 'hole' : 'crash'); if (ev.cause === 'caught' || sim.area === 'horor' && /^(npc|tangan|bangkit)/.test(ev.kind)) audio.play('hantu'); this.on('buzz', 180);
        if (ev.cause !== 'fall') view.burst(sim.p.x, 1, -0.3, ['#ffffff', '#ffd23c'], 22, 4.5, 1.3);
      }
    }
  }

  frame(now) {
    this.raf = requestAnimationFrame(this.frame);
    const raw = (now - this.last) / 1000; this.last = now;
    const dt = Math.min(0.1, Math.max(0.0001, raw));
    if (raw < 0.5) this.adapt(raw);
    this.tick(dt);
    if (this.film) this.r.render(this.film.scene, this.film.cam); else this.r.render(this.scene, this.cam);
  }

  tick(dt) {
    if (this.film) { this.film.update(dt); return; }
    const { ch, sim } = this;
    const paused = this.phase === 'paused';
    const sdt = paused ? 0 : dt;
    this.t += sdt;
    const root = ch.root;
    ch.override = null;

    if (this.phase === 'run') {
      if (this.auto) autopilot(sim); // hanya dipakai pengujian
      sim.step(dt);
      this.events();
      if ((this.hudT -= dt) <= 0) { this.hudT = 0.07; this.sendHud(); }
    }
    const p = sim?.p;
    if (this.phase === 'run') {
      const st = p.stumbleT > 4.45;
      ch.play(sim.ride ? 'naik' : st ? 'stumble' : p.slideT > 0 ? 'slide' : !p.grounded ? (p.vy > -3.5 ? 'jump' : 'fall') : 'run');
      if ((this.celebrate -= dt) > 0) ch.override = 'ketawa'; else if (p.stumbleT > 0) ch.override = 'kaget';
    } else if (this.phase === 'ending') {
      if (this.t > (sim.cause === 'fall' ? 1.05 : 1.5)) {
        if (this.setup.lanjut && !this.asked && sim.dist >= REVIVE.min) { this.asked = this.waiting = true; this.on('tawar', { dist: Math.floor(sim.dist), money: sim.money, price: reviveCost(sim.dist) }); }
        if (!this.waiting) { this.phase = 'over'; this.t = 0; this.clearStage(); this.on('over', { ...sim.result(), rule: this.setup.rule ?? null, weekly: this.setup.weekly ?? null, seed: this.setup.seed, area: this.setup.area, difficulty: this.setup.difficulty, ability: this.setup.ability }); ch.play(this.record ? 'happy' : 'sad'); }
      }
    } else if (this.phase === 'menu' && ch.anim !== 'idle' && this.t > 2.6) ch.play('idle');
    else if (this.phase === 'menu' && ch.anim === 'idle' && ch.t > 7) { ch.play('sapa'); this.t = 0; }

    // posisi dan arah karakter
    const behind = this.phase === 'run' || paused || this.phase === 'ending';
    const ride = this.phase !== 'over' && sim?.ride; const look = ride && RIDE_LOOK[ride.type];
    let y = p ? p.y : 0; let z = 0;
    if (sim?.cause === 'fall') {
      if (this.phase === 'ending') y = this.t < 0.18 ? 0 : -9 * (this.t - 0.18) ** 2;
      else z = 2.6; // muncul lagi di belakang lubang
    } else if (this.phase === 'ending') z = Math.min(0.9, this.t * 3.4); else if (this.phase === 'over') z = 0.9;
    root.position.set(p ? p.x : 0, y + (look ? look.seat : 0), z);
    const lean = this.phase === 'run' ? THREE.MathUtils.clamp(((p.lane - 1) * 2.3 - p.x) * 0.28, -0.4, 0.4) : 0;
    const yaw = behind ? Math.PI - lean * 1.1 : Math.PI + (this.phase === 'over' ? -0.25 : 0);
    root.rotation.y = damp(root.rotation.y, yaw, 14, dt);
    root.rotation.z = damp(root.rotation.z, lean * 0.45, 14, dt);
    if (this.phase === 'over' && this.t > 0.7 && this.record) ch.play('happy');
    if (!paused) ch.update(dt, this.phase === 'run' ? sim.speed : 0);

    this.blob.position.x = root.position.x; this.blob.position.z = z;
    this.blob.scale.setScalar(Math.max(0.4, 1 - y * 0.25));
    for (const k in this.rides) { const m = this.rides[k]; m.visible = ride?.type === k; if (m.visible) { m.position.set(p.x, y + Math.abs(Math.sin(this.t * 16)) * 0.03, z + look.z); m.rotation.set(0, root.rotation.y, root.rotation.z * 1.4); m.scale.setScalar(ride.t < 1.6 && Math.sin(this.t * 26) > 0.4 ? 1.06 : 1); } }
    const sh = sim && sim.active.perisai > 0; this.bubble.visible = !!sh;
    if (sh) { this.bubble.position.set(root.position.x, y + 0.8, z); this.bubble.scale.setScalar(1 + Math.sin(this.t * 6) * 0.03); this.bubble.material.opacity = sim.active.perisai < 2 ? 0.12 + 0.14 * Math.abs(Math.sin(this.t * 9)) : 0.24; }

    this.haunt(sdt, root.position);
    this.boss.update(sdt, sim, this.t); this.view.bossX = this.boss.x;
    const live = this.phase === 'run' || paused || this.phase === 'ending'; const w = this.world;
    w.hujan = damp(w.hujan, live && sim.zone === 'licin' ? 1 : 0, live ? 2.2 : 6, dt); w.gelap = damp(w.gelap, live && sim.zone === 'gelap' ? 1 : 0, live ? 2.2 : 6, dt);
    this.rain.update(sdt, w.hujan, this.phase === 'run' ? sim.speed : 0); if (this.phase !== 'run' && !paused) this.audio.hujan = false;
    this.world.update(sdt, sim ? sim.dist : 0, this.phase === 'run');
    this.fill.intensity = damp(this.fill.intensity, behind ? 0 : 2.1, 4, dt);
    this.view.update(sdt, sim); this.pet.update(sdt, { phase: this.phase, root, sim, tall: this.cam.aspect < 0.8 });
    this.camera(dt, root.position);
    this.audio.tempo = this.phase === 'run' ? sim.speed / 12 : 1;
  }

  /** Kuntilanak: melayang di belakang pemain, makin dekat makin terlihat; menampakkan diri dulu saat mulai mengejar. */
  haunt(dt, p) {
    const g = this.ghost; const s = this.sim; const caught = s?.cause === 'caught';
    if (!s || this.phase === 'menu' || (s.chase === null && !caught) || (s.over && !caught)) { g.visible = false; return; }
    if (!g.visible) { g.visible = true; g.position.set(p.x, 0.3, 7); }
    this.lunge = Math.max(0, (this.lunge ?? 0) - dt / 2.6);
    const c = Math.max(s.chase ?? 0, this.lunge > 0 ? 0.62 : 0);
    const over = this.phase === 'over'; const side = 1; // selalu di satu sisi, supaya tidak melintas menutupi pemain
    const z = caught ? p.z + (over ? 0.75 : 0.5) : 5.2 - 4.9 * c;
    g.position.x = damp(g.position.x, p.x + side * (over ? 0.62 : caught ? 0.15 : 0.85), over ? 5 : 14, dt);
    g.position.z = damp(g.position.z, z, caught ? 9 : 4, dt);
    g.position.y = 0.3 + Math.sin(this.t * 2.6) * 0.12;
    g.rotation.set(caught ? 0.12 : 0.28, Math.PI, Math.sin(this.t * 3.1) * 0.08);
  }

  /** Foto adegan untuk kartu skor. */
  photo(w, h) {
    const { r, ch } = this; const c = ch.root.position; const t = ch.b.tall; const was = ch.anim;
    ch.play('happy'); ch.override = this.sim?.cause === 'caught' ? 'kaget' : 'ketawa'; for (let i = 0; i < 24; i++) ch.update(1 / 30, 0);
    const cam = new THREE.PerspectiveCamera(33, w / h, 0.1, 900);
    cam.position.set(c.x + 0.45, 1.3 * t, c.z - 4.7 * t); cam.lookAt(c.x + 0.1, 0.72 * t, c.z);
    const size = r.getSize(new THREE.Vector2()); const dpr = r.getPixelRatio();
    r.setPixelRatio(1); r.setSize(w, h, false); r.render(this.scene, cam);
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; cv.getContext('2d').drawImage(r.domElement, 0, 0);
    r.setPixelRatio(dpr); r.setSize(size.x, size.y, false);
    ch.override = null; ch.play(was); r.render(this.scene, this.cam);
    return cv;
  }

  camera(dt, c) {
    const a = this.cam.aspect; const tall = a < 0.8;
    const pos = new V(); const look = new V(); let fov; let k = 4;
    if (this.phase === 'run' || this.phase === 'paused' || this.phase === 'ending') {
      const v = this.sim.speed;
      pos.set(c.x * 0.72, 3.25 + Math.max(0, this.sim.p.y) * 0.35, tall ? 5.6 : 4.7);
      look.set(c.x * 0.82, tall ? 1.15 : 0.95 + Math.max(0, this.sim.p.y) * 0.3, -5.5);
      fov = (tall ? 62 : 56) + (v - 12) * 0.35; k = this.t < 1 && this.sim.dist < 20 ? 4.5 : 11;
    } else {
      // karakter menghadap -z; kamera di depannya
      const over = this.phase === 'over'; const shop = this.focus === 'toko';
      const wide = a > 1.05;
      const h = this.ch.b.tall; // karakter lebih tinggi -> kamera mundur
      const d = (over ? 4.6 : shop ? 4.1 : 3.9) * h; const cy = (over ? (this.record ? 0.95 : 0.55) : 0.86) * h;
      const s = Math.sin(this.t * 0.35) * 0.12;
      pos.set(c.x + (over ? 0.9 : 0.5) + s, over ? 1.35 : 1.12, c.z - d);
      look.set(c.x, cy, c.z);
      // geser bingkai: layar lebar -> karakter di kiri panel, layar tegak -> karakter di atas panel
      const off = over || this.focus !== 'menu';
      if (wide) look.x += off ? -0.95 : 0; else look.y -= (off ? 0.78 : a > 0.54 ? 0.13 : 0.06) * h;
      if (wide && off) pos.x -= 0.95;
      fov = tall ? (off ? 46 : 40) : off ? 38 : 31;
    }
    const f = 1 - Math.exp(-k * dt);
    this.camPos.lerp(pos, f); this.look.lerp(look, f); this.fov += (fov - this.fov) * f;
    // saat berpindah depan <-> belakang, memutar lewat samping agar tidak menembus karakter
    const near = Math.max(0, 1 - Math.abs(this.camPos.z - c.z) / 3.2);
    this.cam.position.copy(this.camPos); this.cam.position.x += near * 3.2;
    if (this.shake > 0) { this.shake = Math.max(0, this.shake - dt * 1.4); const m = this.shake * 0.35; this.cam.position.x += (Math.random() - 0.5) * m; this.cam.position.y += (Math.random() - 0.5) * m; }
    this.cam.lookAt(this.look);
    if (Math.abs(this.cam.fov - this.fov) > 0.01) { this.cam.fov = this.fov; this.cam.updateProjectionMatrix(); }
  }
}
