# Si Kecil Run: Lari Cari Cuan

Endless runner 3D tiga jalur melewati enam area: desa Indonesia, perbukitan, kampung horor, pantai, kota, dan pasar malam. React + Vite + Three.js, tanpa aset luar: semua model, tekstur, dan suara dibuat lewat kode.

```bash
npm install
npm run dev      # main lokal (buka alamat "Network" di HP dalam Wi-Fi yang sama)
npm test         # tes logika
npm run build    # hasil siap hosting di dist/ (path relatif, bisa di subfolder)
```

| Aksi | HP | PC |
|---|---|---|
| Pindah jalur | geser kiri / kanan | ← → atau A D |
| Lompat | geser atas | ↑, W, atau spasi |
| Sliding (di udara: turun cepat) | geser bawah | ↓ atau S |
| Jeda | tombol jeda | P atau Esc |

Tombol layar penuh ada di menu utama (Android dan PC). Di iPhone: Bagikan → Tambahkan ke Layar Utama.

## Struktur

- `src/sim/`: logika murni (fisika, tabrakan, uang, pembuat rintangan), tanpa Three.js. Angka penyeimbang ada di `config.js`.
- `src/render/`: tampilan. `character.js` (model + animasi), `face.js` (ekspresi), `costumes.js`, `props.js` (rintangan, uang), `village.js`, `hills.js`, `spooky.js`, `coast.js`, `city.js`, `fair.js` (ruas jalan dan wujud rintangan tiap area), `world.js` (langit, cahaya, warga, pergantian area), `bend.js` (jalan melengkung dan naik-turun), `engine.js` (penghubung + kamera).
- `src/state/`: `catalog.js` (kostum, sepatu, hewan, peti, upgrade, misi, prestasi) dan `save.js` (LocalStorage).
- `src/lagu.js`: musik latar tipis tiap area; `src/audio.js`: efek suara, suara khas tiap area, dan penjadwal musik.
- `src/ui/`: antarmuka React dan input.

## Fitur berbagi dan harian

- **Kartu skor dan tantangan** (`src/ui/share.js`): link `?tantang=...` berisi benih lintasan, area, kesulitan, kemampuan yang dipinjamkan, jarak target, dan nama. Tanpa server, jadi target bisa dipalsukan orang yang paham. Naikkan `VERSI` bila `spawner.js` atau `plan.js` berubah.
- **Hadiah harian**: `DAILY` di `catalog.js`. **Pengejar di horor**: `CHASE` di `config.js`.

## Kejutan, kendaraan, bos, kemampuan

- **Jadwal** (`src/sim/plan.js`): tiap area punya dua kejutan, satu kendaraan, dan satu bos di 300 m terakhir. Semuanya hanya bergantung pada benih dan jarak, jadi sama untuk semua pemain di link tantangan.
- **Angka** (`config.js`): `SURPRISE`, `RIDES`, `BOSS`, dan `ABILITIES` (kuncinya id karakter). Kemampuan dibaca di `sim.js` dan tidak boleh mengubah lintasan; ada tes yang menjaganya.
- **Tampilan** (`src/render/specials.js`): model bos, benda lemparan, kendaraan, dan hujan.

## Hewan peliharaan dan peti kejutan

- **Hewan**: harga di `PETS` (`catalog.js`), kebiasaan di `PET_SKILLS` (`config.js`), model di `LOOK` (`src/render/pets.js`). Nilai berupa larik lima angka = level 1 sampai 5 (harga makannya `petFood` di `catalog.js`). Hanya menambah uang, tidak memengaruhi jarak atau keselamatan, supaya tantangan antar teman adil.
- **Peti** (`CHEST` di `catalog.js`, `openChest` di `save.js`): dibayar uang game saja. Peluangnya ditampilkan di layar langsung dari data yang sama; ada jaminan kostum langka dan tes bahwa rata-rata isinya di bawah harga. Kostum langka: `chest: true` di `OUTFITS`.

## Film pembuka

`src/render/pembuka.js` (gambar dan waktu tiap adegan di `BABAK`), `src/ui/Pembuka.jsx` (teks), bunyi `film-*` di `audio.js`. Diputar setiap halaman dibuka setelah layar disentuh, bisa dilewati, dan bisa diputar ulang dari Pengaturan. Dengan `?debug` film dilewati; `?debug&film` memutarnya.

## Album stiker

`STICKERS` di `src/state/stiker.js`: empat per area, yang keempat langka. Gambarnya difoto dari benda 3D yang sudah ada (`src`), jadi menambah stiker tidak butuh berkas gambar. Satu stiker muncul di tiap area; letaknya dari `Plan` sehingga sama untuk penantang.

## Event musiman, tantangan mingguan, level, dan bangkit

- **Event** (`EVENTS` di `src/state/musim.js`): aktif otomatis dari tanggal perangkat. Ramadan dan Lebaran dihitung dengan kalender Hijriah bawaan browser (bisa selisih sehari dari sidang isbat), 17 Agustus berlangsung sepanjang Agustus. Hiasan dan barangnya di `HIAS` (`src/render/hias.js`), kostumnya `event: '...'` di `OUTFITS`.
- **Tantangan mingguan** (`weekly()` di `musim.js`): aturan, area, dan benih lintasan dihitung dari nomor pekan, berganti tiap Senin. Aturannya di `RULES` (`src/sim/config.js`); tes membuktikan tiap aturan selalu bisa dilewati. Link-nya berbentuk `?tantang=m.<pekan>.<jarak>.<nama>`.
- **Level** (`xpOf`, `TITLES` di `musim.js`): 1 XP tiap 10 m, 25 XP tiap bos.
- **Bangkit** (`REVIVE`, `reviveCost` di `config.js`, `RunSim.revive`): sekali tiap lari, mulai 200 m, tidak ada di tantangan teman dan mingguan.

## Menambah konten

- **Karakter**: satu baris di `CHARACTERS` (`catalog.js`), ciri wajah di `LOOKS` (`face.js`), bentuk badan di `BODIES` (`character.js`), baju khas di `DEF` (`costumes.js`), dan kemampuan di `ABILITIES` (`config.js`, urutannya sama; tambahkan di akhir).
- **Karakter dari model 3D jadi** (contoh: Yofasadila): `render/yofasadila.js` menyalin pose animasi game ke tulang model, dan `assets/yofasadila/` berisi model yang sudah diringankan (dari 126 ribu ke 35 ribu segitiga). Asetnya potongan terpisah yang baru diunduh saat karakter dipakai atau Toko dibuka.
- **Kostum**: satu baris di `OUTFITS` (`catalog.js`), satu gambar di `DEF` (`costumes.js`), satu warna di `SWATCH` (`Panels.jsx`). Skin khusus satu karakter: tambahkan `only: '<id karakter>'`, dan bila rambut atau badannya berubah, isi `skins` di `BODIES` (`character.js`).
- **Rintangan**: ukuran di `OBSTACLES` (`config.js`), model di `obstacleGeometries` (`props.js`), lalu masukkan ke daftar di `spawner.js`. Tes akan memastikan lintasan tetap bisa dilewati.
- **Area baru**: satu baris di `AREAS` (`config.js`), pembuat ruas di `LAND` dan suasana di `MOODS` (`world.js`), lagu di `LAGU` (`lagu.js`), suara alam di `ambience` (`audio.js`). Bos di `BOSS` (`config.js`) dan `BOS` (`specials.js`), benda lemparannya di `thrownBaru`. Wujud rintangan khusus: lihat `coastObstacles` (`coast.js`).

Alamat `?debug` membuka `window.__game` untuk pengujian.

**Versi:** ubah `version` di `package.json`; tulisan di layar pembuka, menu, dan Pengaturan ikut berubah.
