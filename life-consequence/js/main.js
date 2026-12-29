// LIFE CONSEQUENCE V1.0 — Fase 1: karakter utama. Menyambungkan showcase, kamera, kontrol, dan karakter.
import * as THREE from 'three';
import { muatKarakter } from './karakter.js';
import { Panggung } from './panggung.js';
import { KameraSajian, KameraIkut } from './kamera.js';
import { Kontrol } from './kontrol.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const kanvas = $('#kanvas');
const hemat = matchMedia('(pointer: coarse)').matches || (navigator.deviceMemory || 8) <= 4;
const gagal = pesan => { $('#muat-teks').textContent = pesan; $('.batang').hidden = true; };

let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: kanvas, antialias: true, powerPreference: 'high-performance' }); }
catch (e) { gagal('Browser ini tidak dapat menjalankan WebGL. Aktifkan akselerasi perangkat keras atau gunakan Chrome, Edge, atau Safari terbaru.'); throw e; }
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.92;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
let rasio = Math.min(devicePixelRatio || 1, hemat ? 1.75 : 2);

const panggung = new Panggung(renderer, hemat); panggung.pilih('studio');
const kamera = new THREE.PerspectiveCamera(26, 1, 0.05, 120);
const kSajian = new KameraSajian(kamera), kIkut = new KameraIkut(kamera), kontrol = new Kontrol(kanvas);
const BUSANA = { kasual: 'assets/models/egi_kasual.web.glb', sunda: 'assets/models/egi_yofasadila.web.glb' };
// Tokoh. laju, bangku, dan tinggi harus sama dengan resep di tools/karakter/tokoh.py; mata & muka mengatur kamera wajah.
const TOKOH = {
  egi: { nama: 'Egi Yofasadila', peran: 'Karakter utama', usia: '28 tahun', tinggi: 1.79 },
  zaskia: { nama: 'Zaskia', peran: 'Istri Egi', usia: '27 tahun', busana: 'Tunik & hijab', tinggi: 1.60, mata: 1.475, muka: 0.44, berkas: 'assets/models/zaskia.web.glb' },
  syereyansh: { nama: 'Syereyansh', peran: 'Anak Egi', usia: '4 tahun', busana: 'Kaos dino', tinggi: 1.06, laju: 0.62, bangku: 0.27, mata: 0.93, muka: 0.40, berkas: 'assets/models/syereyansh.web.glb' },
  yayan: { nama: 'Pak Yayan', peran: 'Ayah Egi', usia: '58 tahun', busana: 'Batik & peci', tinggi: 1.67, laju: 0.85, mata: 1.535, muka: 0.48, berkas: 'assets/models/yayan.web.glb' }
};
const lemari = {};                                     // model yang sudah dimuat
let karakter, layar = 'muat', L = 1, T = 1, gerakSajian = 'diam', jedaLompat = 0;

function ukur() { L = innerWidth; T = innerHeight; renderer.setPixelRatio(rasio); renderer.setSize(L, T, false); kamera.aspect = L / T; kamera.updateProjectionMatrix(); }
addEventListener('resize', ukur); ukur();

const tandai = (daftar, pilih) => daftar.forEach(b => b.setAttribute('aria-pressed', b === pilih));
function pindah(l) {
  layar = l; document.body.dataset.layar = l; kontrol.aktif = l === 'main'; kontrol.hentikan(); kontrol.ambilKamera();
  karakter.kembaliKeAwal(); panggung.pilih(l === 'main' ? 'arena' : 'studio');
  if (l === 'main') kIkut.mulai(karakter); else { pilihGerak('diam'); kSajian.pilih('depan'); tandai(tombolSudut, tombolSudut[0]); $('#putar').setAttribute('aria-pressed', false); }
}

// ---- Character Showcase ----
const tombolSudut = $$('[data-sudut]'), tombolGerak = $$('[data-gerak]');
tombolSudut.forEach(b => b.addEventListener('click', () => { kSajian.pilih(b.dataset.sudut); tandai(tombolSudut, b); $('#putar').setAttribute('aria-pressed', false); }));
$('#putar').addEventListener('click', e => {
  kSajian.putar = !kSajian.putar; e.currentTarget.setAttribute('aria-pressed', kSajian.putar);
  if (kSajian.putar) tandai(tombolSudut, null);
});
function pilihGerak(n) {
  gerakSajian = n; jedaLompat = 0; tandai(tombolGerak, tombolGerak.find(b => b.dataset.gerak === n));
  const k = karakter.keadaan;
  if (k === 'duduk' || k === 'turun') { if (n !== 'duduk') karakter.ganti('berdiri'); }
  else if (k !== 'berdiri' && karakter.diTanah) karakter.ganti('darat');      // di udara: tunggu mendarat dulu
}
tombolGerak.forEach(b => b.addEventListener('click', () => pilihGerak(b.dataset.gerak)));

// ---- ganti busana: rangka & animasi sama, hanya model yang ditukar ----
const tombolBusana = $$('[data-busana]'); let busana = null, diminta = null;
const tombolTokoh = $$('[data-tokoh]'); let tokoh = 'egi', busanaEgi = 'kasual';
/** id = kunci BUSANA (Egi) atau kunci TOKOH (tokoh lain) */
async function pakaiBusana(id, kemajuan) {
  const siapa = id in BUSANA ? 'egi' : id, info = TOKOH[siapa], tt = tombolTokoh.find(t => t.dataset.tokoh === siapa);
  diminta = id; const b = siapa === 'egi' && tokoh === 'egi' ? tombolBusana.find(t => t.dataset.busana === id) : tt; b.setAttribute('aria-busy', 'true');
  try {
    const baru = await (lemari[id] ??= muatKarakter(BUSANA[id] ?? info.berkas, kemajuan, info).catch(e => { lemari[id] = null; throw e; }));
    if (diminta !== id || busana === id) return;       // pilihan sudah berubah selama memuat
    const lama = karakter; karakter = baru; busana = id; karakter.kembaliKeAwal();
    if (lama) { panggung.adegan.remove(lama.akar); karakter.akar.position.copy(lama.akar.position); karakter.akar.rotation.copy(lama.akar.rotation); }
    panggung.adegan.add(karakter.akar); tandai(tombolTokoh, tt); if (tokoh !== siapa) { tokoh = siapa; kSajian.untuk(info); }
    $('h1').textContent = info.nama; $('.peran').textContent = info.peran; $('#usia').textContent = info.usia; $('#tinggi').textContent = `${Math.round(info.tinggi * 100)} cm`;
    $('.busana').hidden = siapa !== 'egi'; $('#busana-teks').hidden = siapa === 'egi'; $('#busana-teks').textContent = info.busana ?? '';
    if (siapa !== 'egi') return;
    tandai(tombolBusana, tombolBusana.find(t => t.dataset.busana === id)); busanaEgi = id;
    try { localStorage.setItem('lc-busana', id); } catch { /* penyimpanan diblokir */ }
  } finally { b.removeAttribute('aria-busy'); }
}
tombolBusana.forEach(b => b.addEventListener('click', () => pakaiBusana(b.dataset.busana).catch(console.error)));
tombolTokoh.forEach(b => b.addEventListener('click', () => pakaiBusana(b.dataset.tokoh === 'egi' ? busanaEgi : b.dataset.tokoh).catch(console.error)));
$('#mulai').addEventListener('click', () => pindah('main'));
$('#kembali').addEventListener('click', () => pindah('sajian'));

/** Showcase memakai mesin animasi yang sama, tetapi karakter ditahan di tempat. */
function gerakkanSajian(dt) {
  const k = karakter, g = gerakSajian, a = k.akar; k.umur += dt;
  const laju = k.lj * (g === 'jalan' ? 1.3 : g === 'lari' ? 3.6 : 0); k.laju += (laju - k.laju) * (1 - Math.exp(-5 * dt));
  const siap = k.keadaan === 'darat';
  if (g === 'belokKiri' || g === 'belokKanan') { const s = g === 'belokKiri' ? 1 : -1; k.arahPutar = s; if (siap) k.ganti('putar'); if (k.keadaan === 'putar') a.rotation.y += s * Math.PI / 1.8 * dt; }
  else a.rotation.y -= Math.atan2(Math.sin(a.rotation.y), Math.cos(a.rotation.y)) * (1 - Math.exp(-6 * dt));
  if (g === 'bicara' && siap) k.ganti('bicara');
  if (g === 'duduk' && siap) k.ganti('turun');
  if ((g === 'salam' || g === 'lompat') && siap) { jedaLompat -= dt; if (jedaLompat <= 0) { k[g](); jedaLompat = 1; } }
  k.fisikaLompat(dt); k.terapkan(dt);
}

// ---- Mode bermain ----
for (const n of ['lompat', 'salam', 'bicara', 'duduk']) kontrol.pada(n, () => karakter[n]());
kontrol.pada('resetKamera', () => kIkut.keBelakang());
function mainkan(dt) {
  const m = kontrol.baca();
  // arah dunia = arah kamera + arah tombol
  const arah = m.daya > 0.08 ? kIkut.yaw + Math.PI + Math.atan2(-m.x, m.y) : null;
  karakter.gerak(dt, { arah, daya: m.daya, lari: m.lari, putar: m.putar });
  const p = karakter.akar.position, r = Math.hypot(p.x, p.z); if (r > 100) { p.x *= 100 / r; p.z *= 100 / r; }
  panggung.ikuti(p);
}

// ---- Putaran utama + penyesuaian mutu otomatis ----
const jam = new THREE.Timer(); let hitung = 0, lama = 0;
function mutu(dt) {
  hitung++; lama += dt; if (lama < 2.5) return;
  const fps = hitung / lama; hitung = lama = 0;
  if (fps < 38 && rasio > 0.8) { rasio = Math.max(0.8, rasio * 0.82); ukur(); }
}
function putaran(t) {
  jam.update(t); const asli = jam.getDelta(), dt = Math.min(asli, 0.05); if (!karakter) return;
  if (asli < 0.5) mutu(asli);                          // sebelum render: mengubah ukuran mengosongkan kanvas
  const masuk = kontrol.ambilKamera();
  if (layar === 'main') { mainkan(dt); kIkut.update(dt, masuk, karakter, L, T); }
  else { if (masuk.dx && kSajian.putar) $('#putar').click(); gerakkanSajian(dt); kSajian.update(dt, masuk, L, T); }
  kamera.updateProjectionMatrix(); renderer.render(panggung.adegan, kamera);
}

try {
  let awal = 'kasual'; try { if (localStorage.getItem('lc-busana') in BUSANA) awal = localStorage.getItem('lc-busana'); } catch { /* penyimpanan diblokir */ }
  await pakaiBusana(awal, p => { $('#muat-isi').style.transform = `scaleX(${p})`; });
  await renderer.compileAsync(panggung.adegan, kamera);
  pindah('sajian'); renderer.setAnimationLoop(putaran);
  window.LC = { get karakter() { return karakter; }, get busana() { return busana; }, get tokoh() { return tokoh; }, kontrol, kamera, kIkut, kSajian, renderer };   // untuk uji & konsol
} catch (e) {
  console.error(e);
  gagal(location.protocol === 'file:' ? 'Halaman ini harus dibuka lewat server lokal, bukan klik dua kali. Lihat README untuk caranya.' : 'Model karakter gagal dimuat. Periksa koneksi lalu muat ulang halaman.');
}
