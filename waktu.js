"use strict";
// ---------- Jadwal salat dihitung dari posisi matahari di kota pilihan ----------
// Sudut Subuh 20 derajat dan Isya 18 derajat, ditambah 2 menit pengaman, seperti kebiasaan di Indonesia
const KOTA={jakarta:['Jakarta',-6.2,106.85,7],bandung:['Bandung',-6.92,107.61,7],semarang:['Semarang',-6.97,110.42,7],jogja:['Yogyakarta',-7.8,110.37,7],surabaya:['Surabaya',-7.25,112.75,7],banten:['Serang',-6.12,106.15,7],medan:['Medan',3.59,98.67,7],aceh:['Banda Aceh',5.55,95.32,7],padang:['Padang',-.95,100.35,7],pekanbaru:['Pekanbaru',.53,101.45,7],palembang:['Palembang',-2.99,104.76,7],lampung:['Bandar Lampung',-5.43,105.26,7],pontianak:['Pontianak',-.03,109.34,7],banjarmasin:['Banjarmasin',-3.32,114.59,8],balikpapan:['Balikpapan',-1.27,116.83,8],denpasar:['Denpasar',-8.65,115.22,8],mataram:['Mataram',-8.58,116.12,8],kupang:['Kupang',-10.17,123.6,8],makassar:['Makassar',-5.15,119.43,8],manado:['Manado',1.47,124.84,8],ambon:['Ambon',-3.7,128.18,9],jayapura:['Jayapura',-2.53,140.72,9]};
const kotaKu=()=>KOTA[S.kota]||KOTA[{'-480':'makassar','-540':'jayapura'}[new Date().getTimezoneOffset()]||'jakarta'],ZONA={7:'WIB',8:'WITA',9:'WIT'};
const jamKota=()=>{const m=Date.now()+kotaKu()[3]*36e5;return{D:Math.floor(m/864e5),t:(m%864e5)/6e4}};
function hitungSalat(D,[,lat,lon,tz]){const r=Math.PI/180,n=D-10957.5+(12-tz)/24,g=(357.529+.98560028*n)*r,q=280.459+.98564736*n,L=(q+1.915*Math.sin(g)+.02*Math.sin(2*g))*r,e=(23.439-3.6e-7*n)*r;
 let ra=Math.atan2(Math.cos(e)*Math.sin(L),Math.cos(L))/r/15;const d=Math.asin(Math.sin(e)*Math.sin(L)),eq=((q/15-ra)%24+36)%24-12,siang=12+tz-lon/15-eq,
 H=a=>Math.acos(Math.max(-1,Math.min(1,(Math.sin(a*r)-Math.sin(lat*r)*Math.sin(d))/(Math.cos(lat*r)*Math.cos(d)))))/r/15,as=Math.atan(1/(1+Math.tan(Math.abs(lat*r-d))))/r,m=x=>Math.ceil(x*60)+2;
 return{subuh:m(siang-H(-20)),terbit:Math.floor((siang-H(-.833))*60)-2,zuhur:m(siang),asar:m(siang+H(as)),magrib:m(siang+H(-.833)),isya:m(siang+H(-18))}}
const T0=JSON.parse(JSON.stringify(T)),tutorSelesai=()=>S.tut>=TUTOR.length,nyata=()=>!!S.rt&&tutorSelesai();
function aturT(){if(!nyata()){for(const k in T0)[T[k][1],T[k][2]]=[T0[k][1],T0[k][2]];return}
 const h=hitungSalat(jamKota().D,kotaKu()),s=(k,a,b)=>{T[k][1]=a;T[k][2]=b};s('tahajud',120,h.subuh-10);s('subuh',h.subuh,h.terbit);s('duha',h.terbit+24,h.zuhur-12);s('zuhur',h.zuhur,h.asar-1);s('asar',h.asar,h.magrib-1);s('magrib',h.magrib,h.isya-1);s('isya',h.isya,1440)}
// ---------- Jam nyata ----------
let guliran=false,tikW=0,kunciT='';
const geserHari=n=>{if(!n)return;S.day+=n;for(const k in S.exp||{})if(Array.isArray(S.exp[k]))S.exp[k].forEach(b=>b[0]+=n);for(const k in S.cer)if(S.cer[k]>1)S.cer[k]+=n;const b={};for(const d in S.buku)b[+d+n]=S.buku[d];S.buku=b;S.foto.forEach(f=>f.day+=n);if(S.tnh?.s)S.tnh.s+=n;if(S.bantu)S.bantu.h+=n;S.chat.forEach(c=>c.d+=n)};
// Salat wajib yang waktunya lewat saat permainan ditutup dianggap sudah dikerjakan
function isiSalat(sampai){if(!S.oto||S.off)return;for(const k in T)if(T[k][4]&&!S.pray[k]&&sampai>=T[k][2]){S.pray[k]='s';S.tot.pray++;cnt('lima')}}
const _slp=sleep;
sleep=function(al,why=''){if(nyata()&&!guliran)return istirahat(why);_slp(al,why)};
function istirahat(why){busy=true;hp=hpc=null;goal=null;tx=null;talk=null;Z=D=G=ride=null;Snd.quiet=false;Snd.play('sleep');$('fade').textContent='Beristirahat';$('fade').classList.add('on');
 setTimeout(()=>{if(R)leaveWarung();parkir();S.place='rumah';S.kmr='tidur';roomX=250;rtx=null;S.e=cl(S.e+(S.own.kasur?80:65));S.k=cl(S.k-6,12);S.slept=true;S.msg=(why?why+' ':'')+'Tenagamu pulih. Hari berganti sendiri pukul 00.00, mengikuti jam nyata.';busy=false;scrollTo(0,0);draw();save();$('fade').classList.remove('on')},calm?300:1700)}
const _adw=advance;
advance=function(m){if(!nyata()||guliran)return _adw(m);if(m<1||busy)return;
 // Kegiatan tetap menguras tenaga, tetapi jamnya mengikuti dunia nyata
 S.k=cl(S.k-m*.085);S.e=cl(S.e-m*(S.k<=0?.12:.055));S.h=cl(S.h-m*.012);if(S.e<=0){leaveWarung();sleep(270,'Kamu kelelahan. Makan dan istirahat yang cukup, ya.')}};
function sesuaikan(){aturT();if(!nyata())return;const n=jamKota();if(S.rd==null){geserHari(((n.D+4)%7-S.day%7+7)%7);S.rd=n.D;S.t=n.t;if(S.pray.isya&&n.t<T.isya[1])S.pray={};isiSalat(n.t);makeNpc();return}
 if(n.D==S.rd&&Math.abs(n.t-S.t)>6){S.t=n.t;isiSalat(n.t);makeNpc()}}
function detakNyata(){if(!nyata()||busy||D||Z||G||C||ride)return;
 const n=jamKota(),k=n.D+(S.kota||'');if(kunciT!=k){kunciT=k;aturT()}
 if(S.rd==null){sesuaikan();toast(`Jam mengikuti waktu nyata, ${kotaKu()[0]}`);draw();return}
 if(n.D>S.rd){isiSalat(1440);
  // Beberapa hari tidak bermain: barang tidak basi, sewa Senin ditagih sekali saja
  let lama=n.D-S.rd,senin=0;for(let i=1;i<=lama;i++)if((S.day+i)%7==1)senin=i;const ke=senin||lama,msg=S.rd2||'';
  geserHari(ke-1);S.rd+=ke;S.rd2='';const akhir=S.rd==n.D,k0=S.k;guliran=true;_slp(akhir?n.t:300,msg);$('fade').textContent='Hari berganti';const pesan=S;
  setTimeout(()=>{guliran=false;if(S!==pesan)return;S.k=cl(Math.max(k0-20,40));S.msg=[...new Set(S.msg.split(/(?<=[.!]) /))].join(' ');if(akhir)aturT(),isiSalat(n.t);else S.rd2=S.msg;makeNpc();draw();save()},calm?340:1760);return}
 if(n.D<S.rd){S.rd=n.D;S.t=n.t;return}
 const d=n.t-S.t;if(d<-1||d>6){S.t=n.t;isiSalat(n.t);makeNpc();draw()}else if(d>0){const a=canPray();guliran=true;try{_adw(Math.min(d,1439.9-S.t))}finally{guliran=false}if(S.padam>10)S.padam=10;if(canPray()!=a)draw()}}
// ---------- Azan dan salat otomatis ----------
const KALIMAT=[[0,'Allahu akbar, Allahu akbar','Allah Mahabesar'],[16.4,'Allahu akbar, Allahu akbar','Allah Mahabesar'],[31.9,'Asyhadu alla ilaha illallah','Aku bersaksi tiada Tuhan selain Allah'],[43.1,'Asyhadu alla ilaha illallah','Aku bersaksi tiada Tuhan selain Allah'],[58.9,'Asyhadu anna Muhammadar rasulullah','Aku bersaksi Nabi Muhammad utusan Allah'],[73.4,'Asyhadu anna Muhammadar rasulullah','Aku bersaksi Nabi Muhammad utusan Allah'],[91.2,'Hayya ‘alash-shalah','Marilah menunaikan salat'],[106.5,'Hayya ‘alash-shalah','Marilah menunaikan salat'],[122.2,'Hayya ‘alal-falah','Marilah menuju kemenangan'],[136.2,'Hayya ‘alal-falah','Marilah menuju kemenangan'],[152.3,'Allahu akbar, Allahu akbar','Allah Mahabesar'],[163.8,'La ilaha illallah','Tiada Tuhan selain Allah']];
const BDG=4,AZ={el:null,on:false,batas:0,tunda:0};
const azEl=()=>{if(!AZ.el){AZ.el=new Audio();AZ.el.preload='auto'}const u=azan.url||'azan.mp3';if(AZ.src!=u){AZ.src=u;AZ.el.src=u}return AZ.el};
// Browser baru mengizinkan suara setelah layar disentuh
const bukaKunci=()=>{try{const a=azEl();if(!AZ.on){a.muted=true;a.play().then(()=>{if(!AZ.on){a.pause();a.currentTime=0}a.muted=false}).catch(()=>{a.muted=false})}}catch{}};
addEventListener('pointerdown',bukaKunci,{once:true});addEventListener('keydown',bukaKunci,{once:true});
function bunyiAzan(penuh){Snd.play('bedug');if(!S.adz||!Snd.sfx)return;clearTimeout(AZ.tunda);AZ.batas=penuh?999:30.2;AZ.tunda=setTimeout(()=>{try{const a=azEl();AZ.on=true;a.muted=false;a.volume=.85;a.currentTime=0;a.play().catch(()=>{AZ.on=false})}catch{AZ.on=false}},BDG*1000)}
function hentiAzan(cepat){clearTimeout(AZ.tunda);if(!AZ.on)return;AZ.on=false;const a=AZ.el,v=a.volume,t0=performance.now(),L=cepat?1:900,f=()=>{if(AZ.on)return;const q=(performance.now()-t0)/L;if(q>=1){a.pause();a.volume=v}else{a.volume=v*(1-q);setTimeout(f,40)}};f()}
const otoAktif=()=>S.oto&&tutorSelesai()&&!S.off;
ADEGAN.azan={n:'Azan',l:BDG+15,sepi:1,cap:[[0,'Bedug ditabuh']],
art:S=>`${langit}<path fill="#8db8a2" d="M0 262Q200 200 400 236t400-26v120H0z"/><path fill="#5d9f63" d="M0 286q200-26 400-8t400-10v80H0z"/>${pohon(0).replace('translate(0 336)','translate(700 346)')}<g transform="translate(470 -46) scale(1.160)">${TEMPAT.masjid.a(S)}</g><path fill="#d9c49a" d="M0 338h800v82H0z"/><path fill="#0001" d="M0 338h800v8H0z"/><g id="gema"></g><g id="ad2"></g><g id="ad"></g><path fill="#0c1a48" opacity="${(night()*.42).toFixed(2)}" d="M0 0h800v420H0z" style="mix-blend-mode:multiply"/>`,
gerak(e,f,t,S,p){const aktif=t>BDG,n=Math.sin(t*1.3)*.8,j=[...POSE.w6];for(const i of[7,9,11,13,19,21])j[i]+=n;
 e('gema').innerHTML=aktif?[0,1,2].map(i=>{const q=(t*.32+i/3)%1;return`<circle cx="470" cy="64" r="${(20+q*150).toFixed(0)}" fill="none" stroke="#fff" stroke-width="3" opacity="${((1-q)*.55).toFixed(2)}"/>`}).join(''):'';
 taruh(e('ad'),250,396,1.7,`${orangSamping(j,{sk:'#c98d5e',kk:'#fff',sr:'#1f5a40',h:'peci'},{salat:1,tutup:aktif})}<g fill="none" stroke="#39444a" stroke-width="3" stroke-linecap="round"><path d="M44-2V-128l-9-8M32-2h24"/></g><circle cx="33" cy="-138" r="5" fill="#22282b"/>`);
 e('ad2').innerHTML=[[0,'#dff3ee','#8e1f4f','#a96d42'],[1,'#f0e3c4','#2f5d8a','#dba377'],[2,'#fff','#6d3f94','#8f5a34']].map(([i,kk,sr,sk])=>{const x=820-t*24-i*95+(i>0?70:0),y=378-i*7;if(x<440)return'';return`<g transform="translate(${x.toFixed(1)} ${y}) scale(-1.150 1.150)">${orangSamping(jalanJ(t*4.4+i*1.7,10),{sk,kk,sr,h:'peci'},{salat:1})}</g>`}).join('')}};
const jalanJ=(ph,u)=>{const q=Math.sin(ph),c=Math.cos(ph),j=[...POSE.diri];j[0]=q*u;j[1]=-4-Math.max(0,c)*6;j[2]=q*u*.6+4;j[14]=-q*u;j[15]=-4-Math.max(0,-c)*6;j[16]=-q*u*.6+4;j[12]-=q*u*.7;j[20]+=q*u*.7;return j};
function siapkanAzan(penuh){const a=ADEGAN.azan,L=penuh?KALIMAT:KALIMAT.slice(0,1);a.l=BDG+(penuh?175:15.4);a.cap=[[0,'Bedug ditabuh, waktu salat sudah masuk'],...L.map(([s,x,y])=>[(BDG+s)/a.l,`<small>Azan ${AZ.nama}</small>${x}<em>${y}</em>`])]}
const tutupToast=()=>$('toast').classList.remove('on');
function otomatis(){if(!otoAktif()||mode||busy||D||Z||G||C||ride)return;const k=canPray();if(!k||!T[k][4]||S.hari['az'+k])return;
 S.hari['az'+k]=1;hp=hpc=null;talk=null;goal=null;tx=ty=null;paused=false;vec=[0,0];keys={};if(S.naik)parkir();
 const lanjut=()=>{if(canPray()!=k)return;const w=S.place=='warung';if(!w&&S.place!='rumah'){S.place='masjid';roomX=400;rtx=null;S.msg=''}leaveWarung();if(S.place=='rumah')S.kmr='tidur';startPray(k)};
 tutupToast();$('kec').hidden=true;AZ.nama=k=='zuhur'&&friday()?'Jumat':T[k][0];
 if(S.t<T[k][1]+12){siapkanAzan(S.azp);bunyiAzan(S.azp);adegan('azan',lanjut)}else{toast(`Waktu ${AZ.nama}, mari berwudu`);lanjut()}draw();save()}
function jagaAzan(){if(!AZ.on)return;const a=AZ.el;if(a.currentTime>=AZ.batas||a.ended||Z?.st=='salat'||(D&&D.id!='azan')||mode)hentiAzan()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)hentiAzan(true)});
{const o=A.dLewat;A.dLewat=v=>{const z=D?.id=='azan';o(v);if(z&&AZ.batas>99)hentiAzan();else if(z&&!AZ.on){clearTimeout(AZ.tunda);if(S.adz&&Snd.sfx){try{const a=azEl();AZ.on=true;a.muted=false;a.volume=.85;a.currentTime=0;a.play().catch(()=>{AZ.on=false})}catch{AZ.on=false}}}}}
const detakW=()=>{if(!mode){const t=performance.now();if(t-tikW>250){tikW=t;if(AZ.nyata!==nyata()){AZ.nyata=nyata();aturT()}detakNyata();otomatis()}}jagaAzan();requestAnimationFrame(detakW)};
// ---------- Adegan naik dan turun ojol ----------
POSE.lompat=pz([26,-52,30,-78,-4,-86,-2,-130,6,-152,14,-108,34,-104],8,{k:[-10,-5],l:[-7,-45],s:[10,-110],t:[30,-106]});
POSE.ulur=pz([0,-4,1,-44,0,-84,0,-128,7,-151,18,-108,42,-112],6,{t:[38,-104]});
POSE.pasang=pz([0,-4,1,-44,0,-84,-2,-128,4,-151,16,-128,12,-160],6,{s:[-10,-126],t:[2,-162]});
POSE.lambai=pz([0,-4,1,-44,0,-84,-2,-128,4,-151,16,-124,28,-158],0);
const OJ={sopir:null,tumpang:null,t:'ojol',k:null,helm:'#17703a'};
const helmArt=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><path fill="#f0f0f0" stroke="#9aa5a7" stroke-width="1.500" d="M-18 6Q-20-23 2-22 20-21 18-4L4-6Q2 4-2 8z"/><path fill="#7fb6cc" d="M5-6 18-4l1 7q-8 3-14 1z"/></g>`;
const motorArt=naik=>kendaraan(OJ.t,OJ.t=='ojol'?OJ.tumpang:OJ.sopir,OJ.t=='ojol'?{sendiri:!naik}:{belakang:naik?OJ.tumpang:null,helm:OJ.helm}).replace(/^<svg[^>]*>|<\/svg>$/g,'');
const latarOjol=()=>`${langit}<path fill="#8db8a2" d="M0 262Q200 200 400 236t400-26v120H0z"/><path fill="#5d9f63" d="M0 286q200-26 400-8t400-10v80H0z"/>${pohon(0).replace('translate(0 336)','translate(80 338)')}<g transform="translate(560 -8) scale(1.020)">${OJ.k&&TEMPAT[OJ.k]?.a?TEMPAT[OJ.k].a(S):rumahnya(1)}</g><path fill="#d8cfb8" d="M0 330h800v18H0z"/><path fill="#7d888c" d="M0 348h800v72H0z"/><path stroke="#fff" stroke-width="4" stroke-dasharray="46 40" d="M0 410h800"/><g id="ad2"></g><g id="ad"></g><path fill="#0c1a48" opacity="${(night()*.36).toFixed(2)}" d="M0 0h800v420H0z" style="mix-blend-mode:multiply"/>`;
const MXO=390,SKL=1.42,YMO=398,BXO=MXO-14*SKL,putar=(g,x)=>g.querySelectorAll('.rd').forEach(r=>r.setAttribute('transform',`rotate(${x*2.2%360} ${r.dataset.c})`)),fase01=(f,a,b)=>halus((f-a)/(b-a));
const org2=(x,y,j,o={})=>`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${SKL})">${orangSamping(j,OJ.tumpang,{sepatu:'#3a2418',...o})}</g>`;
const DIRIX=MXO-88;
ADEGAN.ojolNaik={n:'Naik ojol',l:9.5,cap:[],art:latarOjol,bunyi:['motor',3.2],
gerak(e,f,t){const dtg=fase01(f,0,.24),pergi=Math.max(0,(f-.82)/.18),mx=-170+(MXO+170)*(1-(1-dtg)*(1-dtg))+pergi*pergi*640,sd=f>.72,g=e('ad2');
 g.innerHTML=`<g transform="translate(${mx.toFixed(1)} ${(YMO-(pergi||dtg<1?Math.abs(Math.sin(t*14))*1.2:Math.sin(t*22)*.5)).toFixed(1)}) scale(${SKL})">${motorArt(sd)}</g>`;putar(g,mx);
 let h='';if(f<.24){const j=bak('diri','lambai',f<.17?Math.min(1,f/.06):(.24-f)/.07);j[12]+=Math.sin(t*9)*3*(f<.17?1:0);h=org2(DIRIX,YMO+4,j)}
 else if(f<.36){const u=fase01(f,.24,.3),j=bak('diri','ulur',u),hx=MXO+30*SKL+(DIRIX+46*SKL-MXO-30*SKL)*fase01(f,.27,.34);h=helmArt(hx,YMO-(104*SKL),SKL)+org2(DIRIX,YMO+4,j)}
 else if(f<.55){const u=fase01(f,.36,.46),j=f<.48?bak('ulur','pasang',u):bak('pasang','diri',fase01(f,.48,.55)),pk=f>.46;h=org2(DIRIX,YMO+4,j,{helm:pk?'#f0f0f0':0})+(pk?'':helmArt(DIRIX+(44-39*u)*SKL,YMO+4-(112+(162-112)*u)*SKL,SKL))}
 else if(!sd){const a=fase01(f,.55,.6),b=fase01(f,.6,.67),c=fase01(f,.66,.72),x=DIRIX+(DIRIX+30-DIRIX)*a+(BXO-DIRIX-30)*c,j=c>0?bak('lompat','bonceng',c):b>0?bak('diri','lompat',b):jalanJ(a*6,9);h=org2(x,YMO+4*(1-c),j,{helm:'#f0f0f0'})}
 e('ad').innerHTML=h}};
ADEGAN.ojolTurun={n:'Turun dari ojol',l:9,cap:[],art:latarOjol,bunyi:['motor',3.4],
gerak(e,f,t){const dtg=fase01(f,0,.24),pergi=Math.max(0,(f-.8)/.2),mx=-170+(MXO+170)*(1-(1-dtg)*(1-dtg))+pergi*pergi*640,sd=f<.28,g=e('ad2');
 g.innerHTML=`<g transform="translate(${mx.toFixed(1)} ${(YMO-(pergi||dtg<1?Math.abs(Math.sin(t*14))*1.2:Math.sin(t*22)*.5)).toFixed(1)}) scale(${SKL})">${motorArt(sd)}</g>`;putar(g,mx);
 let h='';if(!sd){if(f<.42){const c=fase01(f,.28,.34),b=fase01(f,.34,.4),x=BXO+(DIRIX+30-BXO)*c-30*b;h=org2(x,YMO+4*c,b>0?bak('lompat','diri',b):bak('bonceng','lompat',c),{helm:'#f0f0f0'})}
 else if(f<.56){const u=fase01(f,.42,.48),v=fase01(f,.49,.56),lp=f>.49;h=org2(DIRIX,YMO+4,lp?bak('pasang','ulur',v):bak('diri','pasang',u),{helm:lp?0:'#f0f0f0'})+(lp?helmArt(DIRIX+(5+39*v)*SKL,YMO+4-(162-50*v)*SKL,SKL):'')}
 else if(f<.64){const u=fase01(f,.56,.62),a=DIRIX+44*SKL;h=org2(DIRIX,YMO+4,bak('ulur','diri',fase01(f,.59,.64)))+(u<1?helmArt(a+(MXO+30*SKL-a)*u,YMO-106*SKL,SKL):'')}
 else{const j=bak('diri','lambai',Math.min(fase01(f,.66,.7),1-fase01(f,.94,1)));j[12]+=Math.sin(t*9)*3*(f>.7&&f<.94?1:0);h=org2(DIRIX,YMO+4,j)}}
 e('ad').innerHTML=h}};
function pasangOjol(id,sopir,tumpang,k,t,aku){tutupToast();$('kec').hidden=true;OJ.sopir=sopir;OJ.tumpang=tumpang;OJ.k=k;OJ.t=t;const s=aku?'Kamu':'Bang Ucup',q=aku?tumpang.n:'Kamu',a=ADEGAN[id];
 a.cap=id=='ojolNaik'?[[0,`${s} datang menjemput${aku?' '+q:''}`],[.24,`${s} memberikan helm`],[.36,`${q} memakai helm`],[.55,`${q} naik ke jok belakang`],[.82,'“Pegangan, ya. Bismillah.”']]:[[0,'Motor berhenti pelan di tepi jalan'],[.28,`${q} turun dari motor`],[.42,'Melepas helm'],[.55,'Helm dikembalikan'],[.66,aku?`“Terima kasih, Mas.”`:'“Terima kasih, Bang Ucup!”']];OJ.aku=aku}
{const o=A.ojol;A.ojol=k=>{const asal=S.place=='desa'?nearest():S.place;o(k);if(!ride)return;const q=ride,x=tx,y=ty;ride=null;tx=ty=null;OJ.helm='#17703a';pasangOjol('ojolNaik',P[5],me(),asal,'ojol');adegan('ojolNaik',()=>{ride=q;tx=x;ty=y})};
 const j=A.jemput,t=A.turunkan,mtr=()=>kendaraanku()=='motor2'?'motor2':'motor';
 A.jemput=v=>{const q=S.job;if(!q||q.st)return;OJ.helm=S.own.helm?'#c62828':0;pasangOjol('ojolNaik',me(),P[q.p],q.from,mtr(),1);adegan('ojolNaik',()=>j(v))};
 A.turunkan=v=>{const q=S.job;if(!q?.st)return;OJ.helm=S.own.helm?'#c62828':0;pasangOjol('ojolTurun',me(),P[q.p],q.to,mtr(),1);adegan('ojolTurun',()=>{buku();aksi='turunkan';t(v);buku()})}}
function turunOjol(k){OJ.helm='#17703a';pasangOjol('ojolTurun',P[5],me(),k,'ojol');adegan('ojolTurun',()=>toast(`Sampai di ${TEMPAT[k].n}. Terima kasih, Bang Ucup!`))}
// ---------- Pengaturan dan layar terkait waktu ----------
const pilihKota=()=>`<label class="lk">Kota untuk jam dan jadwal salat<select id="kota" data-kota>${Object.entries(KOTA).map(([k,q])=>`<option value="${k}" ${q==kotaKu()?'selected':''}>${q[0]} (${ZONA[q[3]]})</option>`).join('')}</select></label>`;
{const a=HPA.atur,s=HPA.salat,k=HPA.kalender,r=PN.rumah,tg=tanggalan;
 HPA.atur=()=>a().replace('<h3>Kualitas gambar</h3>',`<h3>Waktu dan salat</h3><ul class="list">${sw2('rt','rt','Jam mengikuti dunia nyata',!!S.rt)}${sw2('oto','oto','Salat otomatis saat azan',S.oto)}${sw2('adz','adz','Suara azan',S.adz)}${sw2('azp','azp','Azan sampai selesai',S.azp)}</ul>${S.rt?pilihKota():''}<p>${S.rt?(tutorSelesai()?'':'Selama tutorial, waktu masih berjalan cepat. ')+'Hari berganti pukul 00.00 sungguhan, dan sewa ditagih hari Senin sungguhan. Matikan kalau mau bermain dengan waktu cepat.':'Waktu cepat: satu hari berlalu dalam beberapa menit.'}</p><h3>Kualitas gambar</h3>`);
 HPA.salat=()=>s()+`<p>${nyata()?`${kotaKu()[0]}, ${tg(S.day)}. Hasil hitungan astronomi, bisa berbeda sedikit dari jadwal resmi.`:'Jadwal waktu cepat, bukan jadwal sungguhan.'}</p>`;
 HPA.kalender=()=>{const h=k();if(!nyata())return h;return h.replace(/(<span class="(?:now)?">)(\d+)/g,(m,x,d)=>x+tglDari(+d).getUTCDate()).replace(/hari (\d+)<\/small>/g,(m,d)=>tg(+d,1)+'</small>').replace('Angka adalah hari ke berapa di kampung.',`Hari ini ${tg(S.day)}.`)};
 PN.rumah=()=>{const h=r();return nyata()?h.replace(/<h3>Tidur<\/h3>(<div class="acts">[\s\S]*?<\/div>|<p>[\s\S]*?<\/p>)/,`<h3>Tidur</h3><div class="acts">${D2('t1','tidur',270,'Tidur','Memulihkan tenaga')}</div><p>Hari berganti sendiri pukul 00.00.</p>`):h}}
function tglDari(d){return new Date((S.rd+d-S.day)*864e5)}
function tanggalan(d,pendek){const x=tglDari(d),B1=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'][x.getUTCMonth()];return pendek?`${x.getUTCDate()} ${B1.slice(0,3)}`:`${DAYS[x.getUTCDay()]}, ${x.getUTCDate()} ${B1} ${x.getUTCFullYear()}`}
tambahA({rt(){S.rt=S.rt?0:1;S.rd=null;if(S.rt)sesuaikan();else aturT()},oto(){S.oto=!S.oto},adz(){S.adz=!S.adz;if(!S.adz)hentiAzan(true)},azp(){S.azp=!S.azp}});
const azanTeks=()=>azan.url?'Memakai rekaman pilihanmu.':'Memakai rekaman azan dari aplikasi Minbar (Djihed Afifi dan kontributor, lisensi GPL 2). Kamu bisa menggantinya dengan rekaman sendiri.';
document.addEventListener('change',e=>{if(!e.target.matches?.('[data-kota]'))return;S.kota=e.target.value;S.rd=null;sesuaikan();draw();save()});
{const t='Kampung sedang tidur, sesuai jam nyata. Warga keluar lagi pukul 05.00.',p=PN.desa;PN.desa=()=>{const h=p();return nyata()&&talk==null&&(S.t<300||S.t>1290)?h.replace('<h3>Pergi ke</h3>',`<div class="tip">${t}</div><div class="row">${B('rtc','rt','','Pakai waktu cepat')}</div><h3>Pergi ke</h3>`):h}}
