# LIFE CONSEQUENCE V1.0 — Fase 1: Karakter Utama

Karakter 3D **Egi Yofasadila** dengan busana Sunda, halaman Character Showcase, dan kontrol third-person untuk PC dan HP. Fase ini sengaja belum berisi map, NPC, pekerjaan, atau ekonomi; mode bermain memakai lantai uji polos.

## Menjalankan

Tidak perlu instalasi atau build. Halaman harus dibuka lewat server (bukan klik dua kali `index.html`), karena browser melarang modul dan GLB dari `file://`.

```bash
cd life-consequence
python3 -m http.server 8080      # atau: npx serve -l 8080
```

- **PC:** buka `http://localhost:8080`
- **HP:** sambungkan ke Wi-Fi yang sama, buka `http://ALAMAT-IP-KOMPUTER:8080`
- **Online:** unggah folder ini ke hosting statis apa pun (GitHub Pages, Netlify, dan sejenisnya)

## Kontrol

| Aksi | PC | HP |
|---|---|---|
| Jalan | W A S D / panah | Joystick kiri |
| Lari | tahan Shift | tombol Lari (nyala/mati) |
| Lompat | Spasi | tombol Lompat |
| Putar badan di tempat | Q / E | otomatis saat berbalik arah |
| Putar kamera 360° | seret mouse | geser layar |
| Zoom | roda mouse | cubit |
| Kamera ke belakang karakter | R | otomatis saat berjalan |
| Salam / Bicara / Duduk | G / T / C | tombol kanan atas |

## Struktur folder

```
life-consequence/
├── index.html               halaman (showcase + mode bermain)
├── css/gaya.css
├── js/
│   ├── main.js              alur layar, putaran utama, mutu otomatis
│   ├── karakter.js          muat GLB, mesin keadaan animasi, lompat, mimik wajah
│   ├── kamera.js            kamera studio & kamera third-person
│   ├── kontrol.js           keyboard, mouse, joystick virtual, sentuh
│   └── panggung.js          studio gelap, cahaya, lantai uji
├── assets/models/
│   ├── egi_yofasadila.glb       versi standar, bisa dibuka di Blender/Unity/Godot
│   └── egi_yofasadila.web.glb   versi terkompresi (meshopt) yang dipakai website
├── vendor/three/            Three.js r188 lokal, tanpa CDN
└── tools/karakter/          pipeline Python + Blender pembuat karakter
```

## Isi model

- 1,79 m, sekitar 99 ribu segitiga, 63 tulang (jari lengkap, bola mata, 4 tulang bantu kain)
- 13 klip: `Idle` `Walk` `Run` `JumpStart` `JumpAir` `JumpLand` `TurnLeft` `TurnRight` `Greeting` `Talking` `SitDown` `Sitting` `StandUp`
- 6 morph wajah: `kedip` `mulutBuka` `senyum` `monyong` `mulutLebar` `alisNaik`

Memakai karakter di fase berikutnya:

```js
import { muatKarakter } from './js/karakter.js';
const egi = await muatKarakter('assets/models/egi_yofasadila.web.glb');
scene.add(egi.akar);
egi.gerak(dt, { arah: 0, daya: 1, lari: false });   // tiap frame; arah radian, null = diam
egi.lompat(); egi.salam(); egi.bicara(); egi.duduk();
```

## Membangun ulang karakter (opsional)

Hanya perlu bila ingin mengubah bentuk, busana, atau animasi. Butuh Python 3.13 dan Node.js.

```bash
git clone --depth 1 https://github.com/makehumancommunity/makehuman
curl -O https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task
pip install -r tools/karakter/requirements.txt
MH_DATA=$PWD/makehuman/makehuman/data FACE_TASK=$PWD/face_landmarker.task \
  tools/karakter/bangun_semua.sh foto_referensi.png 60 0 500 560
```

Empat angka terakhir adalah kotak wajah (x y lebar tinggi) di foto. Foto referensi tidak disimpan di repo.

Titik ubah yang paling sering: `cocok.py` (bentuk tubuh), `bangun.py` (busana, iket, rambut), `tekstur.py` (bordir, batik), `animasi.py` (gerak).

## Lisensi bahan

- Anatomi, rig, dan target ekspresi dasar: aset MakeHuman, CC0
- Three.js: MIT · Font Plus Jakarta Sans dan Marcellus: SIL OFL
- Busana, batik, bordir, rambut, aksesori, dan animasi dibuat khusus untuk proyek ini
