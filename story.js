"use strict";
// Warga tambahan. Urutan P jangan diubah: simpanan pemain memakai nomor urutnya.
['Penjahit|kerupuk','Pensiunan guru|kopi','Murid SD|eskrim','Buruh pabrik|kopi','Penjual jamu|teh','Tukang ojek|kopi','Mahasiswi|mie'].forEach((x,i)=>{[P[i].j,P[i].fav]=x.split('|')});
P.push(
{n:'Pak Slamet',j:'Petani',fav:'kopi',sk:'#8f5a34',co:'#6f8a3a',h:'caping',v:.65,q:['Alhamdulillah, panen tahun ini lumayan.','Hujan telat, sawah jadi kering.']},
{n:'Bu Yanti',j:'Guru SD',fav:'teh',sk:'#dba377',co:'#0b7a75',hc:'#f4e3c0',h:'hijab',f:1,v:1.2,q:['Anak-anak sekarang pintar, tapi harus sabar.','Besok ada rapat wali murid.']},
{n:'Mbah Karto',j:'Pensiunan tentara',fav:'gorengan',sk:'#b87b4c',co:'#7a6a4a',h:'kakek',v:.6,q:['Zaman saya muda, ke kota jalan kaki.','Kerja keras boleh, badan jangan dilupakan.']},
{n:'Fajar',j:'Kurir paket',fav:'teh',sk:'#a96d42',co:'#d42a2a',hc:'#d42a2a',h:'topi',v:1,q:['Paket hari ini empat puluh lebih.','Alamat di sini gampang dicari, enak.']},
{n:'Bu Endang',j:'Tukang cuci',fav:'sabun',sk:'#a96d42',co:'#e0457b',h:'panjang',f:1,v:1.1,q:['Kalau mendung begini cucian susah kering.','Sabun di warungmu paling pas harganya.']},
{n:'Pak Hendra',j:'Satpam',fav:'kopi',sk:'#8f5a34',co:'#39444a',hc:'#1d2326',h:'topi',v:.75,q:['Semalam aman, cuma kucing yang ribut.','Shift malam itu temannya kopi.']},
{n:'Nisa',j:'Murid SMP',fav:'eskrim',sk:'#dba377',co:'#fff1f5',hc:'#2468b0',h:'hijab',f:1,v:1.45,q:['Besok ulangan matematika, doakan ya.','Aku ikut lomba pidato lho!']},
{n:'Mas Bayu',j:'Montir bengkel',fav:'mie',sk:'#b87b4c',co:'#ff8a2c',h:'muda',v:.85,q:['Motor tua kalau dirawat awet, Mas.','Bengkel lagi ramai, belum sempat makan.']},
{n:'Bu Tini',j:'Penjual nasi uduk',fav:'beras',sk:'#c98d5e',co:'#a5602c',hc:'#ffb21f',h:'hijab',f:1,v:1.15,q:['Beras naik, porsi tidak tega dikurangi.','Kalau capek, istirahat. Rezeki tidak tertukar.']},
{n:'Pak Agus',j:'Sopir angkot',fav:'gorengan',sk:'#a96d42',co:'#7fc7dc',hc:'#e9eeee',h:'topi',v:.7,q:['Penumpang sepi, untung ada anak sekolah.','Setoran hari ini akhirnya tertutup.']},
{n:'Rizki',j:'Anak kos',fav:'mie',sk:'#dba377',co:'#8fe3b8',h:'muda',v:1.05,q:['Akhir bulan, Mas. Mi instan lagi.','Skripsi saya tinggal bab terakhir.']},
{n:'Bu Lastri',j:'Kader posyandu',fav:'telur',sk:'#c98d5e',co:'#ffabc9',hc:'#7b3fa0',h:'hijab',f:1,v:1.3,q:['Hari Kamis posyandu, telurnya disiapkan ya.','Balita di sini sehat semua, alhamdulillah.']},
{n:'Pak Ustaz Hasan',j:'Imam masjid',fav:'teh',sk:'#c98d5e',co:'#fbfaf5',h:'peci',v:.8,q:['Jual beli yang jujur itu ibadah juga.','Rezeki dicari, berkahnya dijaga.']},
{n:'Dewi',j:'Bidan desa',fav:'sabun',sk:'#f0c9a0',co:'#fbfaf5',h:'panjang',f:1,v:1.3,q:['Semalam ada bayi lahir, sehat ibunya.','Jangan telat makan ya, Mas.']},
{n:'Udin',j:'Kuli bangunan',fav:'kerupuk',sk:'#7d4c2c',co:'#ffd034',h:'muda',v:.8,q:['Proyek di jalan depan baru mulai.','Sehari kerja, dua gelas es teh habis.']},
{n:'Mbah Sum',j:'Penjual kue',fav:'telur',sk:'#a96d42',co:'#7b3fa0',h:'mbah',f:1,v:1.05,q:['Cucu saya di kota, jarang pulang.','Kamu mengingatkan saya pada anak saya.']});
const IBU={n:'Ibu',sk:'#b87b4c',co:'#8e1f4f',hc:'#e8c9a0',h:'hijab',f:1,v:1.1},RT={n:'Pak RT',sk:'#a96d42',co:'#a5602c',h:'peci',v:.7},BAPAK={n:'Petugas toko',sk:'#f0c9a0',co:'#2468b0',h:'muda',v:.9};
// Kisah: w syarat muncul, g petunjuk, d dialog [siapa, teks], c pilihan [label, jawab(S)]
const KISAH=[
{id:'awal',t:'Modal terakhir',w:()=>true,d:[
 ['','Tiga minggu lalu, pabrik tempat Yofasadila bekerja tutup. Pesangonnya habis untuk melunasi utang almarhum Bapak.'],
 [RT,'Ini kuncinya, Mas Yofasadila. Kontrakannya kecil, atapnya agak bocor. Untuk lapak warung, temui Pak Bandi. Sewanya lima puluh ribu seminggu, nanti bisa dicicil.'],
 ['y','Terima kasih, Pak. Uang saya tinggal segini, tapi saya mau mulai dari warung.'],
 [RT,'Pelan-pelan saja. Di sini orangnya baik. Sapa dulu, nanti mereka datang sendiri. Sewanya tiap Senin, ya.'],
 ['','Malam itu ia sulit tidur. Sebelum subuh ia sudah bangun, menatap stok barang yang cuma beberapa bungkus.']],c:[['Bismillah, mulai',()=>'']]},
{id:'telepon',t:'Telepon dari Ibu',g:'Bertahan sampai hari kedua',w:S=>S.day>=2,d:[
 ['tel','Le, kamu sudah makan? Suaramu kok serak.'],['y','Sudah, Bu. Warungnya sudah buka.'],
 ['tel','Ibu dengar dari tetangga, pabrikmu tutup. Kenapa tidak cerita?']],c:[
 ['Jujur soal keadaan',S=>{S.h=Math.min(100,S.h+15);return 'Ibu diam sebentar, lalu berkata, "Tidak apa-apa jatuh, Le. Bapakmu dulu juga mulai dari nol." Dadanya terasa lebih ringan.'}],
 ['Bilang semua baik-baik saja',S=>{S.h=Math.max(0,S.h-6);return '"Ya sudah, Ibu percaya," katanya. Telepon ditutup. Yofasadila lama memandangi layar yang sudah gelap.'}]]},
{id:'joko',t:'Pak Joko tidak datang',g:'Bertahan sampai hari keempat',w:S=>S.day>=4,d:[
 ['','Sudah dua hari Pak Joko tidak mampir. Biasanya ia selalu minum kopi pagi-pagi.'],
 [P[0],'Mas, Pak Joko sakit. Anaknya jauh semua. Warga lagi kumpul uang buat beli obat.'],
 ['y','Uang sewa minggu ini saja belum tentu cukup...']],c:[
 ['Ikut menyumbang Rp20.000',S=>{if(S.money<20000)return 'Uangmu tidak cukup, jadi kamu menjenguknya sambil membawa teh hangat. Pak Joko tersenyum. "Ditemani saja saya sudah senang."';S.money-=20000;S.rep=Math.min(100,S.rep+8);S.h=Math.min(100,S.h+10);S.fr[1]=(S.fr[1]||0)+2;return 'Dua hari kemudian Pak Joko datang lagi, masih pucat. "Saya tidak lupa kebaikanmu, Nak." Sejak itu ia semakin akrab denganmu.'}],
 ['Belum bisa membantu',S=>{S.h=Math.max(0,S.h-5);return 'Bu Siti mengangguk. "Tidak apa-apa, Mas. Kita semua pernah susah." Kata-katanya justru terus terngiang.'}]]},
{id:'sewa',t:'Senin pertama',g:'Melewati tagihan sewa pertama',w:S=>S.day>=8,d:[
 ['','Senin pagi. Uang di kaleng biskuit dihitung sampai tiga kali.'],[RT,'Sewanya sudah saya catat, Mas. Jujur, dulu saya kira kamu cuma tahan tiga hari.'],
 ['y','Saya juga mengira begitu, Pak.'],[RT,'Kalau nanti mau punya rumah sendiri, bilang saya. Ada rumah sederhana yang pemiliknya mau pindah.']],c:[['Simpan harapan itu',S=>{S.h=Math.min(100,S.h+8);return 'Malamnya ia menulis satu kalimat di balik nota: "Rumah untuk Ibu."'}]]},
{id:'toko',t:'Toko besar di ujung jalan',g:'Total penjualan Rp500.000',w:S=>S.tot.sale>=500000,d:[
 ['','Supermarket di ujung jalan mengadakan diskon besar. Dua hari warung Yofasadila sepi.'],
 [BAPAK,'Mas yang punya warung itu, ya? Kami cari karyawan. Gajinya tetap, dapat seragam.'],['y','Gaji tetap... sudah lama tidak dengar kata itu.']],c:[
 ['Tetap di warung',S=>{S.rep=Math.min(100,S.rep+10);return 'Besoknya Mbah Darmi datang membawa pisang rebus. "Di toko besar tidak ada yang tanya kabar Mbah." Warung kecil itu ternyata punya sesuatu yang tidak dijual di sana.'}],
 ['Kerja sampingan semalam',S=>{S.money+=60000;S.e=Math.max(15,S.e-30);return 'Semalaman ia menata kardus dan mendapat Rp60.000. Badannya remuk. Ia jadi yakin, ia lebih suka lelah di warung sendiri.'}]]},
{id:'ibusakit',t:'Kabar dari kampung halaman',g:'Total penjualan Rp1.200.000',w:S=>S.tot.sale>=1200000,d:[
 ['tel','Ibu cuma batuk biasa, Le. Jangan dipikirkan.'],['','Tapi malamnya sepupunya mengirim pesan: Ibu sudah seminggu susah tidur dan menolak ke dokter karena takut mahal.']],c:[
 ['Kirim Rp150.000 untuk berobat',S=>{if(S.money<150000){const m=S.money;S.money=0;S.h=Math.min(100,S.h+12);return 'Ia mengirim semua yang ada, Rp'+m.toLocaleString('id-ID')+'. Kurangnya ditutup warga lewat Bu Lastri. "Ibumu, ibu kita juga," katanya.'}S.money-=150000;S.h=Math.min(100,S.h+18);return 'Seminggu kemudian Ibu menelepon, suaranya sudah jernih. "Obatnya manjur. Tapi yang paling manjur itu dengar kamu sehat."'}],
 ['Tutup sehari dan pulang menjenguk',S=>{S.money=Math.max(0,S.money-60000);S.h=100;S.e=Math.max(20,S.e-20);return 'Empat jam naik bus demi satu malam di rumah. Ibu memasak sayur lodeh meski masih batuk. Pagi buta ia kembali, membawa rantang yang masih hangat.'}]]},
{id:'rumah',t:'Rumah untuk Ibu',g:'Membeli rumah pertama lewat Pak RT',w:S=>S.house>=1,d:[
 ['','Kuncinya cuma satu, bergantungan pada tali rafia. Yofasadila memegangnya lama sekali.'],[IBU,'Ini... rumahmu, Le?'],['y','Rumah kita, Bu.'],
 [IBU,'Bapakmu pasti senang. Dulu ia selalu bilang, orang jujur rezekinya jalan kaki, pelan tapi sampai.']],c:[['Ajak Ibu masuk',S=>{S.h=100;S.food+=3;return 'Malam itu rumah berbau tumis bawang. Untuk pertama kalinya sejak lama, ia makan tanpa menghitung sisa uang.'}]]},
{id:'akhir',t:'Yang dulu dititipkan',g:'Memiliki rumah besar dan lapak sendiri',w:S=>S.house>=2&&S.lapak,d:[
 ['','Seorang pemuda berdiri ragu di depan warung. Tasnya satu, sepatunya jebol.'],[{n:'Pemuda',sk:'#a96d42',co:'#7a8a8c',h:'muda',v:1},'Maaf, Mas. Saya baru kena PHK. Ada kerjaan apa saja?'],
 ['','Yofasadila melihat dirinya sendiri, di pagi gelap dengan beberapa bungkus mi.']],c:[['"Sudah makan? Duduk dulu."',S=>{S.rep=100;S.h=100;return 'Ia menyodorkan teh hangat, lalu selembar celemek. Warung kecil itu kini menghidupi lebih dari satu orang. Kisah ini selesai, tetapi besok pagi warung tetap buka.'}]]}];
