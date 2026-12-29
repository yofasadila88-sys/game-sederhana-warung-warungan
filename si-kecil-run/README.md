# Si Kecil Run: Lari Cari Cuan

Endless runner 3D tiga jalur di desa Indonesia. React + Vite + Three.js, tanpa aset luar: semua model, tekstur, dan suara dibuat lewat kode.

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

## Struktur

- `src/sim/`: logika murni (fisika, tabrakan, uang, pembuat rintangan), tanpa Three.js. Angka penyeimbang ada di `config.js`.
- `src/render/`: tampilan. `character.js` (model + animasi), `face.js` (ekspresi), `costumes.js`, `props.js` (rintangan, uang), `village.js` (ruas desa), `world.js` (langit, cahaya, warga), `engine.js` (penghubung + kamera).
- `src/state/`: `catalog.js` (kostum, sepatu, upgrade, misi, prestasi) dan `save.js` (LocalStorage).
- `src/degung.js`: lagu dan instrumen degung Sunda; `src/audio.js`: efek suara dan penjadwal musik.
- `src/ui/`: antarmuka React dan input.

## Menambah konten

- **Karakter**: satu baris di `CHARACTERS` (`catalog.js`), ciri wajah di `LOOKS` (`face.js`), bentuk badan di `BODIES` (`character.js`), dan baju khas di `DEF` (`costumes.js`).
- **Kostum**: satu baris di `OUTFITS` (`catalog.js`), satu gambar di `DEF` (`costumes.js`), satu warna di `SWATCH` (`Panels.jsx`). Skin khusus satu karakter: tambahkan `only: '<id karakter>'`, dan bila rambut atau badannya berubah, isi `skins` di `BODIES` (`character.js`).
- **Rintangan**: ukuran di `OBSTACLES` (`config.js`), model di `obstacleGeometries` (`props.js`), lalu masukkan ke daftar di `spawner.js`. Tes akan memastikan lintasan tetap bisa dilewati.
- **Map baru**: buat `buildChunks` lain seperti di `village.js`.

Alamat `?debug` membuka `window.__game` untuk pengujian.
