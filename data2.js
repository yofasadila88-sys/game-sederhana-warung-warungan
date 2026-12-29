"use strict";
// ---------- Angka acak yang tetap untuk hari dan orang yang sama ----------
const acak=(a,b=0)=>{let h=(a*374761393+b*668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
// ---------- Data simpanan baru. Simpanan lama mendapat nilai bawaan ini ----------
const FRESH2=()=>({sh:80,bank:0,ewal:0,buku:{},m0:null,kd:{},kend:null,gas:1,rak:null,tata:null,mark:{},exp:{},auto:false,gfx:1,tag:0,mati:false,ut:0,bantu:null,foto:[],wr:null,reno:{},tnh:null,kmr:'tidur',pos:{},call:null,padam:0,basah:0,qris:false,obat:0,paket:null,tamat:0,adz:true,rt:1,rd:null,kota:null,oto:true,azp:false});
// ---------- Tempat baru ----------
const rangkaRumah=n=>`<path fill="#b08d57" d="M-150 326h300v8h-300z"/>${n>0?'<path fill="#9aa3a4" d="M-130 312h260v20h-260z"/><path stroke="#7d8a8c" stroke-width="2" d="M-130 322h260M-90 312v20M-40 312v20M10 312v20M60 312v20"/>':'<path stroke="#7c5a3a" stroke-width="5" d="M-140 334v-40M140 334v-40"/><path stroke="#d42a2a" stroke-width="2" stroke-dasharray="6 5" d="M-140 300h280"/>'}${n>1?`${kotak(-128,206,256,106,'#c9714a')}<path fill="none" stroke="#a85636" stroke-width="2" d="M-128 224h256M-128 242h256M-128 260h256M-128 278h256M-128 296h256"/><path fill="#3a2418" d="M-24 240h48v72h-48zM-98 238h44v40h-44zM54 238h44v40H54z"/>`:''}${n>2?atapnya(-128,210,256,50,18,'#2468b0'):''}${n>0&&n<4?'<path fill="none" stroke="#c9974e" stroke-width="5" d="M150 334V190M190 334V190M146 290h48M146 240h48"/>':''}`;
Object.assign(TEMPAT,{
bengkel:{x:6400,w:440,n:'Bengkel',d:'Bensin dan servis',y:132,a:()=>{LAMPU.push([-90,226,150,104]);return`${kotak(-170,186,280,146,'#dfe5e6')}${kotak(-180,156,300,42,'#22282b',3)}<text x="-30" y="186" text-anchor="middle" font-family="Lilita One,sans-serif" font-size="25" fill="#ffd034">BENGKEL BAYU</text><path fill="#46585a" d="M-150 214h150v118h-150z"/><path stroke="#5c686b" stroke-width="3" d="M-150 226h150M-150 238h150M-150 250h150"/>${jendela(26,224,60,46)}${[0,1,2].map(i=>`<circle cx="${-130+i*8}" cy="${318-i*18}" r="15" fill="#22282b"/><circle cx="${-130+i*8}" cy="${318-i*18}" r="6" fill="#aab4b6"/>`).join('')}<path fill="#d42a2a" d="M140 236h46v98h-46z"/><path fill="url(#shR)" d="M140 236h46v98h-46z"/><path fill="#fff" d="M147 246h32v22h-32z"/><path fill="none" stroke="#22282b" stroke-width="4" d="M186 270q18 0 16 24t-12 22"/>`}},
tanah:{x:6930,w:420,n:'Tanah kavling',d:'Beli tanah, bangun rumah',y:176,a:S=>S.tnh?.jadi?rumahnya(0):`<path fill="#a98a55" d="M-180 318q180-22 360 0l14 18h-388z"/>${rangkaRumah(S.tnh?S.tnh.n:-1)}${S.tnh?'':papan(-66,232,132,44,'#fff','TANAH DIJUAL','#a01c1c',17)+'<path stroke="#7c5a3a" stroke-width="6" d="M0 276v56"/>'}`}});
for(const k of['bengkel','tanah'])X[k]=TEMPAT[k].x;
const PUSAT=6050,GANG=7420;
// Tiap warga punya rumah sendiri di Gang Melati. Dua rumah dalam satu bangunan kopel.
const WRN=['#f7d6b0','#cfe6dc','#f3c9cf','#d5dcf2','#f2e6b0','#e2d3ee'],ATP=['#b5482c','#2f6f8f','#7a4a2a','#4a6b3a'];
const rumahW=i=>{const n=P[i].n,c=WRN[(i*5)%6];return`${kotak(-72,218,144,114,c)}<path fill="#0002" d="M-72 316h144v16h-144z"/>${pintu(-58,250,36,82,['#7c431b','#0b7a75','#2468b0','#5b3216'][i%4])}${jendela(4,244,46,40)}${papan(-14,298,80,17,'#fff',n,'#13282a',n.length>12?9.5:11.5)}${i%3?pot(60,331,CO2[i%4]):''}`};
const CO2=['#e0457b','#ffd034','#d42a2a','#fff'];
const KOPEL=[];
for(let i=0;i<23;i++){const x=GANG+Math.floor(i/2)*330+(i%2?74:-74),k='w'+i;Object.defineProperty(TEMPAT,k,{enumerable:false,value:{x,n:'Rumah '+P[i].n,d:P[i].j}});Object.defineProperty(X,k,{enumerable:false,value:x});if(!(i%2))KOPEL.push([GANG+i/2*330,330,()=>`<g transform="translate(-74 0)">${rumahW(i)}</g>${P[i+1]&&i+1<23?`<g transform="translate(74 0)">${rumahW(i+1)}</g>`:''}${atapnya(-148,222,i+1<23?296:148,50,10,ATP[(i/2)%4])}`])}
Object.defineProperty(X,'w23',{enumerable:false,value:X.bandi});Object.defineProperty(TEMPAT,'w23',{enumerable:false,value:TEMPAT.bandi});
for(let i=0;i<12;i++){HIAS.push([GANG+165+i*330,i%2?()=>semak(-30,60):()=>pohon(0,.62)]);if(i%2)TIANG.push(GANG+185+i*330)}
HIAS.push([6660,()=>pohon(0,.9)],[7180,()=>pohon(0,.95,'#ffb21f')+semak(20,50)]);PALEM.push([6120,1],[7200,1.05]);TIANG.push(6640,7120);
// ---------- Barang, peralatan, kendaraan ----------
const TAHAN={teh:4,kerupuk:20,mie:60,telur:12,kopi:60,gorengan:2,sabun:0,beras:45,eskrim:25};
const U2={rak3:{n:'Rak tambahan',c:85000,d:'Rak ketiga, 3 jenis barang lagi terpajang'},etalase:{n:'Etalase kaca',c:120000,d:'Tiap rak muat 6 barang lebih banyak'},luas:{n:'Perluas warung',c:300000,d:'Muat 4 pembeli lagi di dalam, jarak datang lebih rapat'},papan:{n:'Papan nama besar',c:60000,d:'Nama warung menyala, pembeli lebih sering'},atap:{n:'Atap warung baru',c:70000,d:'Barang aman saat hujan deras'}};
const O2={payung:{n:'Payung',c:20000,d:'Tidak kehujanan saat jalan kaki'},helm:{n:'Helm SNI',c:55000,d:'Aman dari cedera dan razia'},kompor:{n:'Kompor gas',c:110000,d:'Masakan lebih mengenyangkan',k:'super'},sofa:{n:'Sofa ruang tamu',c:180000,d:'Istirahat lebih segar',k:'super'},mobil:{k:'show',n:'Mobil keluarga',c:6500000,d:'Paling cepat, tidak kehujanan'}};
const KEND={sepeda:{n:'sepeda',v:430,km:.03,sv:150},motor:{n:'motor bekas',v:640,km:.09,l:12000,sv:500},motor2:{n:'motor baru',v:760,km:.09,l:12000,sv:500},mobil:{n:'mobil',v:880,km:.08,l:45000,sv:1500}};
CICIL.mobil={n:'Mobil keluarga',c:6500000,dp:1500000,w:300000};WISH.mobil=['Mobil keluarga',6500000,'showroom'];WISHIK.mobil='<path d="M8 38v-9l8-3 7-10h18l8 11 5 3v8z"/><circle cx="19" cy="39" r="6"/><circle cx="43" cy="39" r="6"/>';
const _knd=kendaraan;
kendaraan=function(t,p,o={}){if(t!='mobil')return _knd(t,p,o);const W=x=>`<circle cx="${x}" cy="-17" r="17" fill="#22282b"/><circle cx="${x}" cy="-17" r="9" fill="#c9cfca"/><g class="rd" data-c="${x} -17"><path stroke="#5c686b" stroke-width="2.500" d="M${x-9} -17h18M${x}-26v18"/></g>`;
 return svg(`<ellipse cx="8" cy="1" rx="125" ry="7" fill="#0003"/><path fill="url(#kaca)" d="M-74-64l20-34q4-6 12-6h62q8 0 13 6l24 34z"/><g transform="translate(14 -6) scale(.62)">${o.kosong?'':orangSamping(POSE.duduk.map((v,i)=>i%2?v-52:v-6),p,{sepatu:'#22282b'})}</g><path fill="#e9eef0" d="M-112-20v-26q2-18 34-20l22-36q5-8 15-8h64q9 0 15 8l26 36 36 7q14 4 14 19v20z M-60-66h44v-34h-22q-6 0-9 5zM-8-66h58l-20-29q-3-5-9-5H-8z" fill-rule="evenodd"/><path fill="url(#shL)" d="M-112-20v-26q2-18 34-20h130l36 7q14 4 14 19v20z"/><path fill="#2468b0" d="M-112-40h214v7h-214z"/><path stroke="#0003" stroke-width="2.500" d="M-12-64v44M-58-62v42"/><circle cx="102" cy="-46" r="6" fill="#ffe9a8"/><path fill="#d42a2a" d="M-113-50h7v10h-7z"/>${W(-66)}${W(64)}`,'-80 -176 170 182')};
// ---------- Cuaca ----------
const CUACA={cerah:['Cerah',0],mendung:['Mendung',0],hujan:['Hujan',1],deras:['Hujan deras',2],petir:['Hujan petir',2]};
const BLK=[0,360,600,840,1020,1200];
const cuacaPada=(d,t)=>{if(d<3)return'cerah';const b=BLK.findLastIndex(x=>t>=x),r=acak(d*7+b,91);return r<.5?'cerah':r<.72?'mendung':r<.87?'hujan':r<.95?'deras':'petir'};
// ---------- Acara kampung ----------
// f(hari) menentukan harinya; tempat bisa berupa rumah warga
const rmh=(d,s)=>'w'+Math.floor(acak(d,s)*23);
const ACARA={
bakti:{n:'Kerja bakti',a:420,b:545,f:d=>d%7==0,di:()=>'ronda',j:'Membersihkan selokan bersama warga'},
voli:{n:'Voli kampung',a:960,b:1060,f:d=>d%7==5,di:()=>'sd',j:'Olahraga sore di lapangan SD'},
rapat:{n:'Rapat RT',a:1170,b:1265,f:d=>d%14==3,di:()=>'rt',j:'Musyawarah warga di rumah Pak RT'},
malam:{n:'Pasar malam',a:1110,b:1295,f:d=>d%7==6,di:()=>'pasar',j:'Lempar gelang, bianglala, dan jajanan'},
kondangan:{n:'Kondangan',a:600,b:785,f:d=>d%14==13,di:d=>rmh(d,5),j:'Undangan pernikahan'},
takziah:{n:'Takziah',a:480,b:620,f:d=>d%21==10,di:d=>rmh(d,9),j:'Melayat dan mendoakan keluarga'}};
const acaraHari=d=>Object.entries(ACARA).filter(([,x])=>x.f(d)).map(([k,x])=>({k,...x,p:x.di(d)}));
const acaraDi=(p,d,t)=>acaraHari(d).find(x=>x.p==p&&t>=x.a&&t<x.b);
// Teman dekat tiap warga
const TEMAN=i=>(i*7+5)%23==i?(i+1)%23:(i*7+5)%23;
const butuh=(i,d)=>acak(d,i+300)<.32?{k:P[i].fav,n:1+Math.floor(acak(d,i+400)*3)}:null;
// ---------- Ikon aplikasi baru ----------
APP.pesan[0]='WhatsApp';
const APP_=(k,n,c,b)=>APP[k]=[n,ik(c,b)];
APP_('bank','Mobile Banking','#1f4f9d','<path d="M30 9 52 21v5H8v-5zM12 30h6v14h-6zM27 30h6v14h-6zM42 30h6v14h-6zM8 47h44v5H8z"/>');
APP_('mart','Marketplace','#e0541c','<path d="M12 20h36l4 32H8z"/><path fill="none" stroke="#fff" stroke-width="4" d="M21 24v-6q0-9 9-9t9 9v6"/><path fill="none" stroke="#e0541c" stroke-width="3.500" stroke-linecap="round" d="M21 33q9 10 18 0"/>');
APP_('peta','Maps','#2f8a4c','<path d="M8 14l14-5 16 5 14-5v37l-14 5-16-5-14 5z"/><path fill="none" stroke="#2f8a4c" stroke-width="3" d="M22 10v36M38 14v36"/><path fill="#d42a2a" d="M30 16a8 8 0 0 1 8 8q0 6-8 14-8-8-8-14a8 8 0 0 1 8-8z"/>');
APP_('kamera','Kamera','#3b3f46','<path d="M9 18h10l4-6h14l4 6h10q3 0 3 3v25q0 3-3 3H9q-3 0-3-3V21q0-3 3-3z"/><circle cx="30" cy="33" r="11" fill="#3b3f46"/><circle cx="30" cy="33" r="6"/>');
APP_('kalender','Kalender','#c23a5e','<path d="M9 13h42v38H9z"/><path fill="#c23a5e" d="M9 13h42v10H9zM16 29h6v6h-6zM27 29h6v6h-6zM38 29h6v6h-6zM16 40h6v6h-6zM27 40h6v6h-6z"/><path d="M17 8h4v9h-4zM39 8h4v9h-4z"/>');
APP_('catatan','Catatan','#c98a10','<path d="M13 8h26l9 9v35H13z"/><path fill="none" stroke="#c98a10" stroke-width="3.500" stroke-linecap="round" d="M20 24h20M20 32h20M20 40h13"/>');
APP.dompet[0]='Dompet digital';
{const o=['pesan','telepon','bank','dompet','mart','grosir','peta','kamera','kalender','catatan','misi','salat','ojol','wish','kisah','atur'],s={...APP};for(const k in APP)delete APP[k];for(const k of o)APP[k]=s[k]}
// ---------- Cerita: delapan bab ----------
{const g=id=>KISAH.findIndex(x=>x.id==id),sis=(id,...a)=>KISAH.splice(g(id)+1,0,...a),KOP=P[18];
sis('ibusakit',
{id:'utang',t:'Pinjaman koperasi',g:'Lanjutan kabar Ibu',w:S=>S.cer.ibusakit&&S.day>(S.cer.ibusakit===1?0:S.cer.ibusakit),d:[
 ['tel','Le, kata dokter Ibu harus dirawat dua malam. Biayanya dua ratus ribu.'],['y','Ibu tenang saja. Yang penting Ibu dirawat dulu.'],
 [KOP,'Koperasi kampung bisa menalangi, Mas. Tanpa bunga. Bayar semampunya, saya yang catat.']],c:[['Terima, dan berjanji melunasi',S=>{S.ut=200000;return 'Ia menandatangani buku koperasi. Rp200.000 atas nama Yofasadila. Cicil kapan saja lewat Mobile Banking atau di rumah Pak RT.'}]]},
{id:'lunas',t:'Buku yang dicoret',g:'Lunasi pinjaman koperasi Rp200.000',w:S=>S.cer.utang&&S.ut<=0,d:[
 [KOP,'Sudah genap, Mas. Lihat, saya coret di depanmu, ya.'],['','Garis merah itu cuma sepanjang jari, tetapi rasanya seperti menurunkan sekarung beras dari pundak.'],['tel','Ibu sudah bisa ke pasar lagi, Le. Kamu jangan lupa makan.']],c:[['Pulang dengan langkah ringan',S=>{S.h=100;return 'Malam itu ia tidur tanpa menghitung angka.'}]]},
{id:'motor',t:'Suara mesin pagi hari',g:'Memiliki motor',w:S=>S.own.motor||S.own.motor2,d:[
 ['','Motor itu diparkir persis di depan jendela, supaya bisa dilihat dari tempat tidur.'],[P[14],'Mesinnya sehat, Mas. Olinya jangan telat. Motor itu seperti badan, minta diperhatikan.'],['y','Bapak dulu mengantar saya sekolah dengan motor pinjaman.']],c:[
 ['Antar barang ke warga yang jauh',S=>{S.rep=Math.min(100,S.rep+6);return 'Mbah Sum menangis kecil saat berasnya sampai di depan pintu. Sejak itu warung Yofasadila dikenal sampai ujung gang.'}],
 ['Keliling kampung dulu sebentar',S=>{S.h=Math.min(100,S.h+15);return 'Angin sawah, langit jingga, dan tidak ada yang mengejar. Lima belas menit itu miliknya sendiri.'}]]},
{id:'lapak',t:'Nama di atas pintu',g:'Memiliki lapak sendiri lewat Pak Bandi',w:S=>S.lapak,d:[
 [P[23],'Lapak itu dulu warung istri saya. Dia pasti senang yang meneruskan orang seperti kamu.'],['y','Saya rawat, Pak. Rak kayunya tidak akan saya ganti.'],[P[23],'Ganti saja kalau rusak. Yang jangan diganti itu jujurnya.']],c:[['Pasang papan nama',S=>{S.up.papan=1;return 'Pak Bandi sendiri yang memegangi tangganya. Papan nama besar kini terpasang di atas warung.'}]]});
sis('rumah',{id:'ibu',t:'Rumah untuk Ibu',g:'Memiliki rumah besar dan lapak sendiri',w:S=>S.house>=2&&S.lapak,d:[
 ['','Bus dari kampung halaman berhenti pukul empat sore. Ibu turun membawa satu tas dan rantang yang sama.'],['y','Bu, ini kamarnya. Jendelanya menghadap timur, seperti yang Ibu suka.'],
 [IBU,'Ibu cuma minta kamu sehat, Le. Kok malah dikasih rumah.'],['y','Di balik nota pertama saya, saya menulis satu kalimat, Bu. Baru sekarang bisa saya coret.'],[IBU,'Bapakmu lihat ini. Ibu yakin, Bapakmu lihat.']],c:[['Ajak Ibu pulang',S=>{S.h=100;S.rep=100;S.tamat=S.day;return 'Lampu teras dinyalakan. Untuk pertama kalinya, rumah itu punya dua piring di meja.'}]]});
Object.assign(KISAH[g('rumah')],{t:'Rumah pertama'});const ak=KISAH[g('akhir')];ak.t='Epilog: yang dulu dititipkan';ak.g='Sehari setelah Ibu pindah';ak.w=S=>S.tamat&&S.day>S.tamat;}
const BAB=[
['Modal Terakhir Rp50.000',['awal'],S=>[1,1,'Buka warung pertamamu']],
['Bertahan Hidup',['telepon','joko','sewa'],S=>[S.day,8,'Bertahan sampai Senin pertama terlewati']],
['Warung Mulai Ramai',['toko'],S=>[S.tot.sale,500000,'Total penjualan Rp500.000']],
['Melunasi Utang',['ibusakit','utang','lunas'],S=>S.cer.utang?[200000-S.ut,200000,'Lunasi pinjaman koperasi']:[S.tot.sale,1200000,'Total penjualan Rp1.200.000']],
['Membeli Motor',['motor'],S=>[S.own.motor||S.own.motor2?1:Math.min(.99,(S.money+S.bank)/900000),1,'Beli atau cicil motor di Showroom']],
['Memiliki Lapak Sendiri',['lapak'],S=>[S.lapak?1:Math.min(.99,(S.money+S.bank)/400000),1,'Beli atau cicil lapak dari Pak Bandi']],
['Membangun Rumah',['rumah'],S=>[S.house?1:S.tnh?(S.tnh.n+1)/5:Math.min(.99,(S.money+S.bank)/750000),1,'Beli rumah lewat Pak RT, atau beli tanah dan bangun sendiri']],
['Rumah untuk Ibu',['ibu','akhir'],S=>[(S.house>=2?1:0)+(S.lapak?1:0),2,'Miliki rumah besar dan lapak sendiri']]];
const HADIAH={awal:['2 bahan masak',S=>S.food+=2],sewa:['Rp20.000 dari iuran warga',S=>S.money+=20000],toko:['Rak tambahan untuk warung',S=>S.up.rak3=1],lunas:['Rp50.000 sisa hasil usaha koperasi',S=>S.money+=50000],motor:['Helm SNI dari Mas Bayu',S=>S.own.helm=1],lapak:['Papan nama besar',S=>S.up.papan=1],rumah:['Tanaman hias dari Ibu',S=>S.own.tanaman=1],ibu:['Sofa untuk Ibu',S=>S.own.sofa=1]};
// Petunjuk tutorial mengikuti warung yang baru
TUTOR[5]=['Pilih Warung untuk pergi ke lapakmu, lalu masuk.','#k-warung'];TUTOR[6]=['Buka warung, ke kasir, lalu layani satu pembeli.','#tk-buka,#tk-kasir,.it:enabled'];
