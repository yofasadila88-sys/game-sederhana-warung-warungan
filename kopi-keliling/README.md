# KOPI KELILING SIMULATOR V1.00

**YOFASADILA STUDIO** · *Dari Sepeda Kecil Menuju Kesuksesan.*

Gim 3D simulasi kehidupan dan usaha kopi keliling di satu kampung kecil. Berjalan di peramban HP dan PC.

## Menjalankan

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # hasil di dist/, unggah isinya ke hosting statis mana pun
npm run preview   # mencoba hasil build
npm run build:halaman  # varian untuk hosting yang menolak berkas .glb (hasil di dist-halaman/)
npm test          # uji otomatis hasil build (butuh Playwright)
```

`dist/` harus dibuka lewat server (bukan klik dua kali `index.html`), karena model 3D dimuat dengan `fetch`.

## Kontrol

| Aksi | PC | HP |
|---|---|---|
| Bergerak | W A S D | Joystick kiri |
| Berlari / lompat | Shift / Spasi | Tombol kanan |
| Kamera | Seret tetikus, roda untuk jarak | Geser layar |
| Interaksi | E | Tombol emas |
| HP dalam gim | P | Tombol ungu |
| Jeda | Esc | Tombol ☰ |
| Lewati adegan | X | LEWATI |

## Struktur

| Folder | Isi |
|---|---|
| `src/engine` | Render, kamera, input, audio, animasi, tabrakan, pencarian jalan, langit |
| `src/world` | Kampung, kendaraan jualan, dan motor pribadi Egi (`Moto`; modelnya dari `blender/build_crf.py`) |
| `src/systems` | Pemain, NPC, dialog, interaksi, bisnis, ekonomi, pesanan, waktu, ibadah, misi, cerita, chat |
| `src/scenes` | Sinematik pembuka, latar menu, adegan tamat |
| `src/ui` | HUD, menu, dialog, panel, dan 23 aplikasi HP (`ui/phone`) |
| `src/data` | Teks tiga bahasa, barang, resep, upgrade, NPC. Ubah harga dan dialog di sini |
| `src/state` | Data permainan dan simpanan (localStorage, 3 slot) |
| `blender` | Skrip pembuat semua model, lihat `blender/README.md` |
| `assets-src` | Karakter asli `Egi_Kasual.glb`, tidak diubah |

## Mengganti aset

Model yang dipakai gim ada di `public/models/*.glb`. Ganti berkas dengan nama yang sama, dan pertahankan nama objek di dalamnya karena gim mencari objek lewat nama.

## Kredit

Konsep, arahan, dan karakter Egi: YOFASADILA STUDIO. Musik dan efek suara dibangkitkan lewat WebAudio.
Suara azan dari proyek Minbar (GNU GPL v2+), lihat `public/audio/azan-lisensi.txt`. Huruf Baloo 2 dan Plus Jakarta Sans (SIL OFL).

## Anto, warga yang bisa direkrut
- Model: `assets-src/Anto.blend` -> `python -I blender/build_anto.py` -> `node scripts/pack.mjs --hanya=anto`. Skrip itu merampingkan mesh, memanggang tekstur, mengubah rambut helai menjadi mesh, dan memasang bobot tulang ke rangka bersama.
- Sistem: `src/systems/staff.ts` (syarat rekrut, tugas, upah, jaga lapak). Upah dan jam kerja per sif ada di `SHIFT`; absensi di `staffLog`, nilai di `evaluate()`.

## Sistem usaha dan kehidupan

| Berkas (`src/systems`) | Isi |
| --- | --- |
| `reputation.ts` | Tingkat reputasi (`TIERS`), ulasan bintang, pelanggan tetap, izin titik jualan |
| `stock.ts` | Tas Egi, gerobak, gudang rumah, kapasitas (`cap`), kedaluwarsa (`LIFE`), stok menipis |
| `wear.ts` | Keausan kendaraan, kerusakan, biaya servis, info parkir |
| `catering.ts` | Pesanan kopi untuk acara warga |
| `memory.ts` | Ingatan warga dan tanggapan terhadap keadaan |
| `hours.ts` | Jam buka toko dan bengkel |
| `tutorial.ts` | Panduan pemain baru (`GROUPS`) |
| `stats.ts` | Statistik dan pencapaian (`ACH`) |

Permainan Baru punya dua mode (`mode` di `SaveData`). Mode Cerita menjalankan delapan bab dan membuka fitur bertahap. Mode Bebas (`newBebas()` di `src/state/store.ts`) mulai dengan sepeda, bahan, dan Rp2.000.000; syarat level, bab, dan reputasi dilewati lewat `bebas()`, `lvOk()`, dan `repOk()`. Simpanan lama dibaca sebagai Mode Cerita.

Cuaca berganti pukul 11.00 dan 16.00 (`SEG` di `time.ts`). Simpanan lama dipindahkan otomatis oleh `migrate()` di `src/state/store.ts`.

## Ekonomi dan pengembangan usaha

Setiap sistem punya satu berkas di `src/systems/`:

- `shops.ts`: toko Koh Liem, Bu Erna, Juragan Mas Adie, dan bibit; harga, stok, dan diskon borongan.
- `orders.ts`: belanja lewat HP dan kurir yang berjalan mengantar paket.
- `crew.ts`: karyawan cabang (Dewi, Rizal) dengan gerobak, stok, jadwal, laporan, dan setoran.
- `farm.ts`: lahan, tanam, rawat, panen, dan jual buah.
- `requests.ts`: permintaan bantuan warga tiap hari.
- `economy.ts`: menu, laporan per produk, dan pinjaman (paling tinggi Rp2.000.000).
- `unlock.ts`: daftar fitur terkunci beserta syaratnya.

## Bank, pinjaman, dan harga

| Berkas | Isi |
| --- | --- |
| `src/data/bank.ts` | Lima bank: produk, bunga, tenor, dan batas pinjaman |
| `src/data/letakbank.ts` | Letak cabang dan ATM di tiap wilayah |
| `src/data/pegawaibank.ts` | Teller, petugas layanan, dan satpam |
| `src/systems/bank.ts` | Rekening, transfer, penilaian kredit, cicilan, denda, dan penarikan jaminan |
| `src/systems/aset.ts` | Nilai harta, jual kembali, dan jaminan |
| `src/systems/pasar.ts` | Indeks harga harian, kabar pasar, dan pesaing |
| `src/ui/BankP.tsx`, `src/ui/phone/bank.tsx` | Layar ATM, loket, dan aplikasi HP |
| `blender/kit_bank.py` | Gedung bank dan bilik ATM (`build_kit.py kit4` dan `atm`) |

`d.money` adalah uang tunai; `dana(d)` menjumlahkan tunai dan rekening. Pembelian besar memakai `bukaTawar()` supaya bisa tunai atau kredit.

## Kendaraan, transportasi, dan wisata

| Berkas | Isi |
| --- | --- |
| `src/data/armada.ts` | Katalog mobil, motor, dan armada: harga, laju, tangki, konsumsi |
| `src/systems/dealer.ts`, `garasi.ts` | Dealer, test drive, servis, modifikasi, garasi, dan parkir otomatis |
| `src/systems/trans.ts`, `narik.ts` | Usaha transportasi dan menjadi sopir |
| `src/systems/penumpang.ts` | Mengajak, mengantar, dan menjemput warga dan keluarga |
| `src/systems/renang.ts` | Berenang, seluncuran, dan wahana |
| `src/systems/wisata.ts` | Tiket, kamar, tenda, melaut, dan ziarah |
| `src/systems/kelola.ts`, `src/data/kelolaan.ts` | Usaha wisata: sewa, beli, tiket, pegawai, dan pembangunan |
| `src/world/wilayah.ts`, `alam.ts` | Wilayah otomotif, wisata, pantai, dan makam |

Harga mobil dan motor mengikuti daftar harga publik 2026. Tarif wahana, vila, harga kelola tempat wisata, bus, dan upah kru adalah perkiraan.

## Versi PC, Android, tablet, dan website

Satu kode gim, tiga kemasan. Hasilnya masuk ke folder `rilis/` (tidak ikut di-commit).

| Versi | Perintah | Hasil |
|---|---|---|
| Website | `npm run build:situs` | `rilis/KopiKeliling-Website.zip`, siap diunggah ke hosting statis; bisa dipasang sebagai aplikasi dan dimainkan tanpa internet (perlu HTTPS) |
| PC Windows | `npm i --no-save electron@45 @electron/packager@20`, lalu `npm run build:pc` | `rilis/KopiKeliling-PC-Windows.zip`, ekstrak lalu buka `KopiKeliling.exe` |
| Android HP dan tablet | `npm run build:android` (alat Ubuntu ada di kepala `scripts/android.sh`) | `rilis/KopiKeliling-Android.apk`, Android 7 ke atas |

Jalankan `npm run build:situs` lebih dulu karena PC dan Android memakai isi `dist/`. APK ditandatangani dengan `rilis/kopikeliling.keystore`; simpan berkas itu, karena pembaruan harus memakai kunci yang sama. Simpanan tiap versi terpisah. Ikon dibuat ulang dengan `npm run ikon`.

## Peta dan memori HP

- Aplikasi **Peta** (`src/ui/phone/peta.tsx`, data di `src/systems/peta.ts`) dibuka dari HP, tombol peta di kanan atas, atau tombol M. Tab "Di sekitar" memasang penunjuk arah, tab "Semua wilayah" untuk bepergian.
- `src/engine/hemat.ts` mengatur mode hemat di HP: tekstur besar memakai salinan 1024 piksel di `public/textures/hp` (buat ulang dengan `python scripts/tekstur_hp.py`), dan wilayah yang ditinggalkan dilepas dari kartu grafis.
- Permainan disimpan sebelum berangkat. Kalau halaman termuat ulang sendiri, layar awal menampilkan **Lanjutkan Permainan**.
