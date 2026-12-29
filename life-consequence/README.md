# LIFE CONSEQUENCE V1.0 — Fase 1: Karakter

Karakter 3D **Egi Yofasadila** dengan dua busana (kasual dan adat Sunda), halaman Character Showcase, dan kontrol third-person untuk PC dan HP, ditambah tiga anggota keluarganya. Fase ini sengaja belum berisi map, NPC, pekerjaan, atau ekonomi; mode bermain memakai lantai uji polos.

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

## Busana

Ganti lewat tombol **Kasual / Adat Sunda** di Character Showcase; pilihan diingat di browser.

- **Kasual** (bawaan): kaos putih, jaket bomber hijau, celana pendek krem, sepatu kets putih, jam tangan hitam
- **Adat Sunda**: beskap hitam berbordir emas, iket dan kain batik, celana dan sepatu hitam, bros, jam tangan

Keduanya memakai rangka, wajah, dan animasi yang sama. Busana baru cukup ditambahkan ke `BUSANA` di `js/main.js` dan tombol di `index.html`.

## Keluarga Egi

Pilih tokoh di kiri atas halaman showcase; semuanya bisa dimainkan.

| Tokoh | Peran | Tinggi | Busana |
|---|---|---|---|
| Zaskia | istri | 160 cm | hijab krem, tunik merah muda bertepi batik |
| Syereyansh | anak | 106 cm | kaos dino, celana pendek, sepatu kets |
| Pak Yayan | ayah | 167 cm | peci, kacamata, kemeja batik |

**Wajah ketiganya karangan**, dibentuk dari parameter tubuh MakeHuman tanpa foto siapa pun. Rangka, nama klip, dan morph sama dengan Egi. Teruskan `{ nama, tinggi, laju, bangku }` (lihat `TOKOH` di `js/main.js`) sebagai argumen ketiga `muatKarakter`.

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
│   ├── egi_kasual.glb, egi_yofasadila.glb           versi standar (kasual, Sunda), tekstur WebP: Blender, Godot, Three.js
│   └── egi_kasual.web.glb, egi_yofasadila.web.glb   versi terkompresi (meshopt) yang dipakai website
│   └── zaskia, syereyansh, yayan (.glb dan .web.glb)               keluarga Egi
├── vendor/three/            Three.js r188 lokal, tanpa CDN
└── tools/karakter/          pipeline Python + Blender pembuat karakter
```

## Isi model

- 1,79 m, sekitar 99 ribu (Sunda) dan 126 ribu (kasual) segitiga, 58 tulang (jari lengkap, bola mata, 4 tulang bantu kain)
- 13 klip: `Idle` `Walk` `Run` `JumpStart` `JumpAir` `JumpLand` `TurnLeft` `TurnRight` `Greeting` `Talking` `SitDown` `Sitting` `StandUp`
- 6 morph wajah: `kedip` `mulutBuka` `senyum` `monyong` `mulutLebar` `alisNaik`

Memakai karakter di fase berikutnya:

```js
import { muatKarakter } from './js/karakter.js';
const egi = await muatKarakter('assets/models/egi_kasual.web.glb');
scene.add(egi.akar);
egi.gerak(dt, { arah: 0, daya: 1, lari: false });   // tiap frame; arah radian, null = diam
egi.lompat(); egi.salam(); egi.bicara(); egi.duduk();
```

Unity dan Unreal belum tentu membaca tekstur WebP. Buat versi PNG lebih dulu:

```bash
npx @gltf-transform/cli png assets/models/egi_kasual.glb Egi_Kasual.glb --formats '*'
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

Titik ubah yang paling sering: `cocok.py` (bentuk tubuh), `bangun.py` (tubuh, busana Sunda, rambut), `kasual.py` (busana kasual; warna kainnya di `ekspor.py`), `tekstur.py` (bordir, batik), `animasi.py` (gerak).

Tokoh keluarga dibuat terpisah dan tidak butuh foto (`MH_DATA` dan `FACE_TASK` seperti di atas):

```bash
export KERJA=$PWD/kerja; cd tools/karakter
python tokoh.py jahit                       # sekali saja: menjahit busana di badan acuan
python tokoh.py zaskia && python rupa.py zaskia
KERJA=$KERJA/zaskia python ekspor.py zaskia.glb zaskia.blend
```

Bentuk badan dan wajah ada di `tubuh.py`, busana dan rambut di `tokoh.py`, warna kulit dan motif kain di `rupa.py`.

## Lisensi bahan

- Anatomi, rig, dan target ekspresi dasar: aset MakeHuman, CC0
- Three.js: MIT · Font Plus Jakarta Sans dan Marcellus: SIL OFL
- Semua busana, batik, bordir, rambut, aksesori, dan animasi dibuat khusus untuk proyek ini
