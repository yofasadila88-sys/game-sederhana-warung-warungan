// Karakter (Egi dan keluarganya): memuat GLB, mesin keadaan animasi, gerak fisika sederhana, mimik wajah.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

export const KECEPATAN = { jalan: 1.55, lari: 4.0 };
const ACUAN = { jalan: 1.3, lari: 3.6 };              // kecepatan asli klip (m/dtk) supaya kaki tidak selip
const PUTAR = (Math.PI / 2) / 0.9;                    // klip belok = 90 derajat tiap 0,9 dtk
const GRAVITASI = 12, DORONGAN = 4.1;
const jepit = THREE.MathUtils.clamp;
export const selisihSudut = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

/** ukuran: { nama, tinggi (m), laju (pengali kecepatan), bangku (m) }, bawaan untuk Egi. */
export async function muatKarakter(url, kemajuan, ukuran) {
  const pemuat = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  // sebagian penampil melarang fetch(blob:); tekstur dimuat lewat <img> sebagai gantinya
  const u = URL.createObjectURL(new Blob(['x']));
  const bolehBlob = await fetch(u).then(() => true, () => false); URL.revokeObjectURL(u);
  if (!bolehBlob) pemuat.register(p => { p.textureLoader = new THREE.TextureLoader(p.options.manager); return { name: 'tekstur_img' }; });
  const muat = x => pemuat.loadAsync(x, e => e.total && kemajuan?.(Math.min(1, e.loaded / e.total)));
  let gltf;
  try { gltf = await muat(url); }
  catch (e) {                                          // WebAssembly diblokir: pakai GLB standar tanpa kompresi
    if (!url.includes('.web.glb')) throw e;
    gltf = await muat(url.replace('.web.glb', '.glb'));
  }
  return new Karakter(gltf, ukuran);
}

export class Karakter {
  constructor(gltf, { nama = 'Egi Yofasadila', tinggi = 1.79, laju = 1, bangku = 0.46 } = {}) {
    this.akar = new THREE.Group();
    this.akar.name = nama;
    this.skala = tinggi / 1.79; this.lj = laju;
    this.kec = { jalan: KECEPATAN.jalan * laju, lari: KECEPATAN.lari * laju };
    this.acuan = { jalan: ACUAN.jalan * laju, lari: ACUAN.lari * laju };
    this.model = gltf.scene;
    this.akar.add(this.model);
    this.wajah = [];
    const bahan = new Set();
    this.model.traverse(o => {
      if (!o.isMesh) return;
      o.castShadow = o.receiveShadow = true;
      o.frustumCulled = false;
      if (o.morphTargetDictionary) this.wajah.push(o);
      bahan.add(o.material);
    });
    for (const m of bahan) this.#poles(m);

    this.mixer = new THREE.AnimationMixer(this.model);
    this.klip = {};
    for (const c of gltf.animations) {
      const a = this.mixer.clipAction(c);
      a.enabled = true; a.setEffectiveWeight(0); a.play();
      a.paused = true;                                  // waktu tiap klip diatur sendiri
      this.klip[c.name] = { a, w: 0, t: 0, T: c.duration };
    }
    this.klip.Idle.w = 1;

    this.keadaan = 'darat';      // darat | putar | lompat | mendarat | salam | bicara | turun | duduk | berdiri
    this.umur = 0;               // lama di keadaan ini
    this.fase = 0;               // fase langkah bersama jalan & lari
    this.laju = 0;
    this.vy = 0;
    this.diTanah = true;
    this.arahPutar = 1;
    this.bangku = buatBangku(); this.skalaBangku = bangku / 0.46; this.bangku.position.z *= this.skalaBangku;
    this.akar.add(this.bangku);

    this.kedip = { t: 1.5, p: -1 };
    this.mimik = { mulutBuka: 0, monyong: 0, mulutLebar: 0, senyum: 0.12, alisNaik: 0, kedip: 0 };
    this.terapkan(0);
  }

  #poles(m) {
    const aniso = 8;
    for (const k of ['map', 'normalMap']) if (m[k]) m[k].anisotropy = aniso;
    if (m.name === 'bordir') Object.assign(m, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    if (m.name === 'rambut') m.alphaToCoverage = true;
    if (m.name === 'mata') Object.assign(m, { roughness: 0.16, envMapIntensity: 0.6 });
    if (m.name === 'kulit') m.envMapIntensity = 0.75;
  }

  get sibuk() { return !['darat', 'putar', 'bicara'].includes(this.keadaan); }
  get arah() { return this.akar.rotation.y; }

  ganti(k) {
    if (this.keadaan === k) return;
    this.keadaan = k; this.umur = 0;
    const satu = { salam: 'Greeting', turun: 'SitDown', berdiri: 'StandUp', lompat: 'JumpStart', mendarat: 'JumpLand' }[k];
    if (satu) this.klip[satu].t = 0;
  }

  // ---- perintah ----
  lompat() { if (this.diTanah && ['darat', 'putar', 'bicara', 'mendarat'].includes(this.keadaan)) { this.ganti('lompat'); this.lepas = this.laju > 0.5 ? 0.1 : 0.24; if (this.laju > 0.5) this.klip.JumpStart.t = 0.14; } }
  salam() { if (this.diTanah && ['darat', 'putar', 'bicara'].includes(this.keadaan)) this.ganti('salam'); }
  bicara() { if (this.keadaan === 'bicara') this.ganti('darat'); else if (this.diTanah && ['darat', 'putar'].includes(this.keadaan)) this.ganti('bicara'); }
  duduk() {
    if (this.keadaan === 'duduk') this.ganti('berdiri');
    else if (this.diTanah && ['darat', 'putar', 'bicara'].includes(this.keadaan)) this.ganti('turun');
  }
  diam() { if (this.keadaan === 'duduk' || this.keadaan === 'turun') this.ganti('berdiri'); else if (!this.sibuk) this.ganti('darat'); }

  /**
   * Gerak satu frame. masukan: { arah: radian|null, daya: 0..1, lari: bool, putar: -1|0|1 }
   */
  gerak(dt, masukan) {
    this.umur += dt;
    const { arah = null, daya = 0, lari = false, putar = 0 } = masukan;
    const mau = arah !== null && daya > 0.08;
    const bebas = ['darat', 'putar', 'bicara', 'lompat', 'mendarat'].includes(this.keadaan);
    if (mau && this.keadaan === 'duduk') this.ganti('berdiri');
    if (mau && this.keadaan === 'bicara') this.ganti('darat');
    if (mau && this.keadaan === 'salam' && this.umur > 0.4) this.ganti('darat');

    let target = 0;
    if (mau && bebas) {
      const beda = selisihSudut(arah, this.arah);
      // dari diam ke arah berlawanan: putar badan dulu memakai klip belok
      if (this.keadaan === 'darat' && this.laju < 0.35 && Math.abs(beda) > 1.2) { this.arahPutar = Math.sign(beda); this.ganti('putar'); }
      if (this.keadaan === 'putar') {
        this.akar.rotation.y += Math.sign(beda) * Math.min(Math.abs(beda), PUTAR * 2.4 * dt);
        this.arahPutar = Math.sign(beda) || this.arahPutar;
        if (Math.abs(beda) < 0.6) this.ganti('darat');
      } else {
        target = lari ? this.kec.lari : this.kec.jalan * jepit(daya * 1.1, 0.45, 1);
        if (this.keadaan === 'mendarat') target *= 0.75;
        this.akar.rotation.y += beda * (1 - Math.exp(-dt * (this.diTanah ? 9 : 3)));
        target *= jepit(Math.cos(beda) * 0.75 + 0.35, 0.15, 1);
      }
    } else if (putar && !mau && (this.keadaan === 'darat' || this.keadaan === 'putar') && this.laju < 0.4) {
      this.arahPutar = putar; this.ganti('putar');
      this.akar.rotation.y += putar * PUTAR * dt;
    } else if (this.keadaan === 'putar') this.ganti('darat');

    const percepatan = this.diTanah ? (target > this.laju ? 7 : 10) : 1.5;
    this.laju += jepit(target - this.laju, -percepatan * dt, percepatan * dt);
    this.akar.position.x += Math.sin(this.arah) * this.laju * dt;
    this.akar.position.z += Math.cos(this.arah) * this.laju * dt;

    this.fisikaLompat(dt);
    this.terapkan(dt);
  }

  fisikaLompat(dt) {
    if (this.keadaan !== 'lompat') return;
    if (this.diTanah && this.umur >= this.lepas) { this.diTanah = false; this.vy = DORONGAN; }
    if (this.diTanah) return;
    this.vy -= GRAVITASI * dt; this.akar.position.y += this.vy * dt;
    if (this.akar.position.y <= 0) { this.akar.position.y = 0; this.vy = 0; this.diTanah = true; this.ganti('mendarat'); }
  }

  // ---- pencampuran animasi ----
  terapkan(dt) {
    const K = this.klip, k = this.keadaan, sasaran = {};
    const selesai = n => K[n].t >= K[n].T - 1e-3;
    let pudar = 9;                                       // makin besar makin cepat berpindah
    const langkah = () => {
      const v = this.laju, l = jepit((v - this.kec.jalan) / (this.kec.lari - this.kec.jalan), 0, 1), d = jepit(v / (0.9 * this.lj), 0, 1);
      sasaran.Idle = 1 - d; sasaran.Walk = d * (1 - l); sasaran.Run = d * l;
    };
    switch (k) {
      case 'darat': langkah(); break;
      case 'putar': sasaran[this.arahPutar > 0 ? 'TurnLeft' : 'TurnRight'] = 1; break;
      case 'lompat': if (!this.diTanah && this.umur > this.lepas + 0.24) sasaran.JumpAir = 1; else sasaran.JumpStart = 1; pudar = 16; break;
      case 'mendarat': {
        if (this.laju > 0.8) { langkah(); const s = Math.max(0, 0.6 - this.umur * 3); for (const n in sasaran) sasaran[n] *= 1 - s; sasaran.JumpLand = s; if (this.umur > 0.22) this.ganti('darat'); }
        else { sasaran.JumpLand = 1; if (selesai('JumpLand')) this.ganti('darat'); }
        pudar = 18; break;
      }
      case 'salam': sasaran.Greeting = 1; if (this.umur > K.Greeting.T - 0.12) this.ganti('darat'); break;
      case 'bicara': sasaran.Talking = 1; pudar = 5; break;
      case 'turun': sasaran.SitDown = 1; if (selesai('SitDown')) this.ganti('duduk'); break;
      case 'duduk': sasaran.Sitting = 1; break;
      case 'berdiri': sasaran.StandUp = 1; if (selesai('StandUp')) this.ganti('darat'); break;
    }

    // fase jalan & lari disatukan supaya tapak kiri/kanan selalu cocok saat berpindah
    const wj = K.Walk.w, wl = K.Run.w, s = wj + wl > 1e-3 ? wl / (wj + wl) : 0;
    const panjang = (1 - s) * this.acuan.jalan * K.Walk.T + s * this.acuan.lari * K.Run.T;
    this.fase = (this.fase + this.laju * dt / panjang) % 1;
    const tarik = 1 - Math.exp(-pudar * dt); let jumlah = 0;
    for (const n in K) { const c = K[n]; c.w += ((sasaran[n] || 0) - c.w) * tarik; if (c.w < 0.002 && !sasaran[n]) c.w = 0; jumlah += c.w; }
    for (const n in K) {
      const c = K[n];
      if (n === 'Walk' || n === 'Run') c.t = this.fase * c.T;
      else if (n === 'Idle' || n === 'Talking' || n === 'Sitting' || n === 'JumpAir') c.t = (c.t + dt) % c.T;
      else if (n.startsWith('Turn')) c.t = (c.t + dt * (this.cepatPutar || 1)) % c.T;
      else c.t = Math.min(c.t + (sasaran[n] ? dt : 0), c.T - 1e-4);
      c.a.enabled = true; c.a.time = c.t; c.a.setEffectiveWeight(c.w / jumlah);
    }
    this.mixer.update(0);

    const b = this.bangku, mau = ['turun', 'duduk', 'berdiri'].includes(k) && !(k === 'berdiri' && this.umur > 0.8) ? 1 : 0;
    b.userData.s = (b.userData.s ?? 0) + (mau - (b.userData.s ?? 0)) * (1 - Math.exp(-14 * dt));
    b.visible = b.userData.s > 0.02; b.scale.setScalar(Math.max(0.001, b.userData.s * this.skalaBangku));
    this.#gerakWajah(dt);
  }

  #gerakWajah(dt) {
    const m = this.mimik, kd = this.kedip;
    kd.t -= dt;
    if (kd.t < 0) { kd.p = 0; kd.t = 2.2 + Math.random() * 3.4; }
    if (kd.p >= 0) { kd.p += dt / 0.2; m.kedip = kd.p >= 1 ? 0 : Math.sin(Math.PI * kd.p); if (kd.p >= 1) kd.p = -1; }
    const bicara = this.keadaan === 'bicara', salam = this.keadaan === 'salam', t = this.umur;
    const jeda = bicara && Math.sin(t * 1.1) + Math.sin(t * 0.53 + 1) > -0.75 ? 1 : 0;
    const suku = Math.abs(Math.sin(t * 9.2 + Math.sin(t * 2.3) * 1.6));
    const tuju = {
      mulutBuka: jeda * (0.12 + 0.62 * suku * (0.6 + 0.4 * Math.sin(t * 3.7))),
      monyong: jeda * Math.max(0, Math.sin(t * 5.1 + 0.8)) * 0.55,
      mulutLebar: jeda * Math.max(0, Math.sin(t * 6.3 + 3)) * 0.45,
      senyum: salam ? 0.75 : bicara ? 0.22 : 0.12,
      alisNaik: salam ? 0.35 : bicara ? Math.max(0, Math.sin(t * 1.7)) * 0.5 : 0
    };
    const f = 1 - Math.exp(-dt * 22);
    for (const n in tuju) m[n] += (tuju[n] - m[n]) * (n === 'senyum' || n === 'alisNaik' ? f * 0.35 : f);
    for (const o of this.wajah) for (const n in m) { const i = o.morphTargetDictionary[n]; if (i !== undefined) o.morphTargetInfluences[i] = m[n]; }
  }

  kembaliKeAwal() {
    this.akar.position.set(0, 0, 0); this.akar.rotation.set(0, 0, 0);
    this.laju = this.vy = 0; this.diTanah = true; this.ganti('darat');
    for (const n in this.klip) this.klip[n].w = n === 'Idle' ? 1 : 0;
  }
}

// Bangku kayu kecil yang hanya muncul saat duduk
function buatBangku() {
  const g = new THREE.Group(), kayu = new THREE.MeshStandardMaterial({ color: 0x4a2c17, roughness: 0.55 });
  const tambah = (geo, x, y, z) => { const m = new THREE.Mesh(geo, kayu); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); };
  tambah(new THREE.CylinderGeometry(0.21, 0.2, 0.05, 36), 0, 0.435, 0);
  tambah(new THREE.TorusGeometry(0.15, 0.012, 8, 36).rotateX(Math.PI / 2), 0, 0.17, 0);
  for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2; const k = new THREE.CylinderGeometry(0.024, 0.017, 0.42, 12); tambah(k, Math.sin(a) * 0.15, 0.21, Math.cos(a) * 0.15); }
  g.position.z = -0.36; g.visible = false;
  return g;
}
