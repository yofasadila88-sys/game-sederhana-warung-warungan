"use strict";
// ---------- Bagian dalam warung: rak, gudang, pembeli berjalan, dan kasir ----------
let rakKe=0,BRG=0;
const RX=[210,335,460],muat=()=>8+(S.up.etalase?6:0),jmlRak=()=>(S.up.rak3?3:2)*3;
const letak=k=>k=='eskrim'?[566,150]:(i=>i<0?null:[RX[Math.floor(i/3)],110+(i%3)*62])((S.tata||[]).indexOf(k));
function rapikan(){S.tata??=[];const baru=!S.rak;S.rak??={};while(S.tata.length<jmlRak())S.tata.push('');
 for(const k of S.open)if(k!='eskrim'&&!S.tata.includes(k)){const i=S.tata.indexOf('');if(i>=0)S.tata[i]=k}
 for(const k of K)S.rak[k]=!letak(k)?0:baru?Math.min(muat(),S.stock[k]||0):Math.max(0,Math.min(S.rak[k]||0,S.stock[k]||0));tua()}
// Tanggal kedaluwarsa: stok dicatat per kelompok, yang lama keluar lebih dulu
function tua(){for(const k of K){let n=S.stock[k]||0;if(R)for(const c of [...R.q,...R.w.filter(w=>w.f!='kasir'&&w.f!='pulang').map(w=>w.c)])n+=c?.tray?.[k]||0;const L=S.exp[k]??=[];let s=L.reduce((a,x)=>a+x[1],0);
 if(n>s){const h=TAHAN[k]?S.day+TAHAN[k]:9999,q=L.find(x=>x[0]==h);if(q)q[1]+=n-s;else L.push([h,n-s])}
 while(s>n&&L.length){const a=Math.min(L[0][1],s-n);L[0][1]-=a;s-=a;if(!L[0][1])L.shift()}}}
function basi(m){tua();const b=[];for(const k of K){let n=0;S.exp[k]=S.exp[k].filter(x=>x[0]>=S.day||(n+=x[1],false));if(n){n=Math.min(n,S.stock[k]||0);S.stock[k]-=n;b.push(n+' '+I[k].n.toLowerCase())}}if(b.length)m.push(`Dibuang karena kedaluwarsa: ${b.join(', ')}.`)}
const sisaHari=k=>{const x=S.exp[k]?.[0];return!x||x[0]>900?'tahan lama':x[0]-S.day<=0?'habis hari ini':x[0]-S.day+' hari lagi'};
const mini=(k,x,y,s=20)=>I[k].s.replace('<svg ',`<svg x="${x}" y="${y}" width="${s}" height="${s}" `);
function tokoArt(){const n=jmlRak()/3,c=S.up.cat;return latar(`<path fill="${c?'#ffe08a':'#c89a66'}" d="M0 0h800v304H0z"/>${c?'':`<path stroke="#a87443" stroke-width="2.500" d="${[...Array(16)].map((_,i)=>`M${i*52+20} 0v304`).join('')}"/>`}<path fill="#0001" d="M0 262h800v42H0z"/><path fill="#b98a5a" d="M0 304h800v116H0z"/><path fill="none" stroke="#8d6238" stroke-width="2" opacity=".6" d="M0 336h800M0 374h800M120 304l-60 116M330 304l-30 116M540 304l30 116M730 304l70 116"/>
${kotak(28,84,104,226,'#5b3216')}<path fill="var(--sky)" d="M38 94h84v216H38z"/><path fill="#80c074" d="M38 250h84v60H38z"/>${papan(34,48,92,28,R?.buka?'#1f9d57':'#a01c1c',R?.buka?'BUKA':'TUTUP','#fff',18)}
${RX.slice(0,n).map(x=>`${kotak(x-56,96,112,212,'#7c4a22',3)}<path fill="#3a2010" d="M${x-50} 102h100v200h-100z"/>${[0,1,2].map(r=>`<path fill="#cf8743" d="M${x-54} ${156+r*62}h108v8h-108z"/>`).join('')}${S.up.etalase?`<path fill="#bfe8f5" opacity=".18" d="M${x-50} 102h100v200h-100z"/><path fill="#fff" opacity=".22" d="M${x-40} 302l34-200h16l-34 200z"/>`:''}`).join('')}
${S.up.kulkas?`${kotak(536,112,62,196,'#e9f1f3',5)}<path fill="url(#kaca)" d="M543 126h48v120h-48z"/><path fill="#d42a2a" d="M536 112h62v10h-62z"/>`:`${kotak(540,214,56,94,'#c9974e',3)}${kotak(546,176,44,38,'#d9b36a',3)}<path stroke="#a87443" stroke-width="3" d="M540 240h56M546 192h44"/>`}
<path fill="none" stroke="#e9c46a" stroke-width="2.500" d="M640 0v40M668 0v30M696 0v44"/>${['#ffc928','#e0457b','#5fae4a'].map((q,i)=>`<path fill="${q}" d="M${632+i*28} ${[40,30,44][i]}h16v30h-16z"/>`).join('')}${kotak(706,120,76,96,'#fff',3)}<text x="744" y="146" text-anchor="middle" font-family="Lilita One,sans-serif" font-size="17" fill="#d42a2a">Hari ini</text><text x="744" y="166" text-anchor="middle" font-family="Lilita One,sans-serif" font-size="17" fill="#d42a2a">tunai,</text><text x="744" y="186" text-anchor="middle" font-family="Lilita One,sans-serif" font-size="17" fill="#d42a2a">besok utang</text>
<path stroke="#46585a" stroke-width="3" d="M400 0v26"/><ellipse cx="400" cy="34" rx="16" ry="11" fill="#fff3b0"/><g id="tkr"></g>`)}
const isiRakArt=()=>[...S.tata.slice(0,jmlRak()),'eskrim'].map(k=>{const p=k&&letak(k);if(!p||(k=='eskrim'&&!S.up.kulkas))return'';const n=S.rak[k]||0,w=k=='eskrim'?14:23,q=k=='eskrim'?3:4;let h='';for(let i=0;i<Math.min(n,8);i++)h+=mini(k,p[0]-(q*w)/2+(i%q)*w,p[1]+20-Math.floor(i/q)*9,w);return h+(n?'':`<text x="${p[0]}" y="${p[1]+34}" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="800" font-size="13" fill="#ffd9b0">kosong</text>`)+(k=='eskrim'?'':`<rect x="${p[0]-22}" y="${p[1]+46}" width="44" height="12" rx="2" fill="${S.mark[k]=='o'?'#ffd034':'#fff'}"/><text x="${p[0]}" y="${p[1]+56}" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="800" font-size="10.500" fill="#13282a">${hj(k).toLocaleString('id-ID')}</text>`)}).join('');
const meja=()=>`<svg class="mej" viewBox="0 0 800 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${kotak(622,296,112,92,'#8d4a2f',3)}<path fill="#cf8743" d="M614 286h128v13H614z"/><path fill="#0002" d="M622 330h112v3H622z"/>${kotak(690,262,34,24,'#22282b',3)}<path fill="#9fe0b0" d="M694 266h26v11h-26z"/><path fill="#fff" d="M634 270h16v16h-16z" opacity=".8"/></svg>`;
const kosongSlot=()=>[0,1,2].find(i=>!R.q[i]&&!R.w.some(w=>w.i==i&&w.f!='pulang'));
const ramah=()=>S.rep>70?1.1:1;
// Kecepatan pembeli datang dipengaruhi cuaca, kabar ramai, dan harga
function laju(){const w=CUACA[cuacaPada(S.day,S.t)][1],m=S.open.reduce((a,k)=>a+(+S.mark[k]||0),0)/S.open.length;return(w==2?1.9:w?1.35:1)*(S.hari.ramai?.55:1)*(1+Math.max(-.2,m*.18))}
function spawn(){
 const used=[...R.q.map(c=>c?.p),...R.w.map(w=>w.c.p)],pool=P.map((_,j)=>j).filter(j=>!used.includes(j)).flatMap(j=>{const n=(S.fr[j]||0)>=3?2:1,jd=jadwal(j);return Array(jd&&jd!='w'+j?n:n*2).fill(j)}),p=pick(pool);
 const diri=Math.random()<.5,ada=k=>diri?S.rak[k]>0:S.stock[k]>0;let av=S.open.filter(ada);if(!av.length||Math.random()<.08)av=[...S.open];
 const jual=k=>{const i=S.tata.indexOf(k);return(i>=0&&i%3==0?2:1)*(S.mark[k]=='o'?2:1)},o={},b=butuh(p,S.day),n=1+rnd(Math.min(3,1+Math.ceil(S.day/2)));
 for(let j=0;j<n&&av.length;j++){const fv=av.indexOf(P[p].fav),W=av.flatMap(k=>Array(jual(k)).fill(k)),k=j==0&&fv>=0&&Math.random()<.55?P[p].fav:pick(W);av.splice(av.indexOf(k),1);o[k]=j==0&&b&&b.k==k?b.n:1+rnd(k=='beras'?1:S.day>2?3:2)}
 const max=Math.max(18,29-S.day*.6)+(S.up.kipas?7:0)+S.h/25,c={id:nid++,p,o,tray:{},max,w:max,stage:'order',say:'',st:0,mood:'senang',bawa:diri};
 R.w.push({c,f:diri?'rak':'antre',i:-1,x:58,y:.35+Math.random()*.4,ls:diri?Object.keys(o):[],tw:0,a:0,ph:0,v:0,d:1,lama:0});if(S.place=='warung')Snd.play('door')}
const ANTRE=[590,538,486];
function langkahPembeli(w,dt){const c=w.c;w.lama+=dt;let tx=w.x;
 if(w.tw>0){w.tw-=dt;if(w.tw<=0){const k=w.ls.shift(),n=Math.min(c.o[k],S.rak[k]||0);
   if((S.mark[k]>=2&&Math.random()<.3)){delete c.o[k];w.kata='Kok mahal, ya?';w.kt=1.5}
   else if(n){S.rak[k]-=n;S.stock[k]-=n;c.o[k]=c.tray[k]=n;w.kata='';if(R.v=='dalam')Snd.play('tap')}
   else{delete c.o[k];w.kata='Yah, habis.';w.kt=1.5;rep(-1)}
   if(!w.ls.length){if(Object.keys(c.o).length)w.f='antre';else{w.f='pulang';S.day0.bad++}}}}
 else if(w.f=='rak'){const p=letak(w.ls[0]);tx=p?p[0]:300;if(Math.abs(tx-w.x)<6){w.tw=1.1;tx=w.x}}
 else if(w.f=='antre'){if(w.i<0){const i=kosongSlot();if(i!=null)w.i=i;else if(w.lama>45){back(c);w.f='pulang';w.kata='Antrenya panjang.';w.kt=1.6;S.day0.bad++;rep(-2)}}
  tx=w.i>=0?ANTRE[w.i]:430+(c.id%4)*-24;if(w.i>=0&&Math.abs(tx-w.x)<6){w.f='kasir';R.q[w.i]=c;if(!act())R.on=c.id;Snd.play('come');if(c.bawa)serve(c);else if(Math.random()<.6){say(c,S.t<660?'Pagi!':S.t<900?'Siang!':S.t<1080?'Sore!':'Malam!',1.1);Snd.say('Permisi',P[c.p].v)}return true}}
 else if(w.f=='kasir'){tx=ANTRE[w.i];if(R.q[w.i]!==c||c.stage=='bye'&&c.st<.7)w.f='pulang'}
 else tx=48;
 if(w.kt>0&&(w.kt-=dt)<=0)w.kata='';
 const g=Math.abs(tx-w.x)<5?0:Math.sign(tx-w.x);if(g)w.d=g;else if(w.f=='kasir')w.d=1;w.v+=(g*150-w.v)*(1-Math.exp(-dt*7));w.x+=w.v*dt;w.ph+=Math.abs(w.v)*dt*.1;w.y+=((w.f=='rak'?.05:w.f=='kasir'||w.f=='antre'?.45:.6)-w.y)*dt*1.6;return false}
function gambarPembeli(){const cam=document.querySelector('#room .cam');if(!cam||R.v!='dalam'||S.place!='warung')return;
 const ada=new Set;for(const w of R.w){const id='pb'+w.c.id;ada.add(id);let e=$(id);if(!e){e=document.createElement('div');e.className='who pbl';e.id=id;e.innerHTML=`<div class="say"></div><div class="nm">${P[w.c.p].n}</div><div class="fig">${full(P[w.c.p])}</div><div class="bw"></div>`;cam.append(e)}
  const c=w.c,kt=w.kata||(w.f=='kasir'?(c.stage=='bye'?c.say:c.stage=='debt'?'Ngutang dulu ya?':'Permisi!'):''),s=e.firstChild;if(s.textContent!=kt)s.textContent=kt;
  e._s={x:w.x};e.dataset.y=w.y.toFixed(2);const br=Object.keys(c.tray).filter(k=>c.tray[k]>0),bh=(w.f=='pulang'&&c.mood!='marah'&&c.beli)||br;put(e.lastChild,(Array.isArray(bh)?bh:br).slice(0,3).map(k=>I[k].s).join(''));
  langkah(e,w.ph,Math.min(1,Math.abs(w.v)/90),{t:waktu,s:c.id,w:w.tw>0});e.classList.toggle('l',w.d<0)}
 cam.querySelectorAll('.pbl').forEach(e=>ada.has(e.id)||e.remove());
 const g=$('tkr'),h=isiRakArt();if(g&&g._h!==h)put(g,h)}
const _tick=tickWarung;
tickWarung=function(dt){R.w??=[];let ch=false;for(const w of R.w)ch=langkahPembeli(w,dt)||ch;R.w=R.w.filter(w=>!(w.f=='pulang'&&w.x<64));
 for(const c of R.q)if(c&&!c.beli&&c.stage=='bye'&&c.mood!='marah')c.beli=Object.keys(c.o);
 if(R.v=='dalam'){tickRoom(dt);const r=roomX<540?RX.findIndex((x,i)=>i<jmlRak()/3&&Math.abs(x-roomX)<62):-1,q=r>=0?r:S.up.kulkas&&Math.abs(roomX-566)<34?3:rakKe;if(q!=rakKe){rakKe=q;ch=true}}
 ch=_tick(dt)||ch;if(!R)return ch;if(R.v=='dalam'){gambarPembeli();const z=R.q.filter(Boolean).length+'/'+R.w.length;if(R.z!=z){R.z=z;ch=true}}return ch};
// Benda atau uang melayang dari satu tempat ke tempat lain
function terbang(isi,a,b,ms=520){if(calm||!a||!b)return;const p=a.getBoundingClientRect(),q=b.getBoundingClientRect(),e=document.createElement('div');e.className='trb';e.setAttribute('aria-hidden','true');e.innerHTML=isi;document.body.append(e);const x=p.left+p.width/2-24,y=p.top+p.height/2-24,X=q.left+q.width/2-24,Y=q.top+q.height/2-24;
 e.animate([{transform:`translate(${x}px,${y}px) scale(1)`},{transform:`translate(${(x+X)/2}px,${Math.min(y,Y)-46}px) scale(1.15)`,offset:.5},{transform:`translate(${X}px,${Y}px) scale(.7)`,opacity:.6}],{duration:ms,easing:'ease-in-out'}).onfinish=()=>e.remove()}
const uangArt=n=>`<b class="uang" style="background:${NOTE[n]||'#2f6fb0'}">${(n/1000)}rb</b>`;
function ctxToko(L){if(!R)return;const x=roomX;if(x<140){L.push(['Keluar','tutup','']);L.push(R.buka?['Tutup warung','bukaToko','']:['Buka warung','bukaToko',''])}
 else if(x>600)L.push(['Jaga kasir','kasir','']);
 else{const kk=rakKe==3?['eskrim']:S.tata.slice(rakKe*3,rakKe*3+3).filter(Boolean);if(kk.some(k=>S.rak[k]<Math.min(muat(),S.stock[k]||0)))L.push(['Isi rak','isiRak',rakKe]);if(!R.buka)L.push(['Buka warung','bukaToko',''])}}
Object.assign(A,{
kasir(){if(R){R.v='kasir';roomX=700}},dalam(){if(R){R.v='dalam';roomX=640;rtx=null}},
bukaToko(){if(!R)return;if(R.buka){R.buka=false;toast('Papan dibalik: TUTUP. Pembeli yang sudah masuk tetap dilayani');return}if(S.t>1320){toast('Sudah lewat pukul 22.00, pembeli tidak ada');return}
 const b=()=>{if(!R)return;R.buka=true;R.next=.6;toast('Warung buka. Jalan ke kasir untuk melayani')};if(S.buka!=S.day){S.buka=S.day;adegan('buka',()=>{advance(8);b()})}else b()},
isiRak(r){const kk=+r==3?['eskrim']:S.tata.slice(r*3,r*3+3).filter(Boolean);let n=0;for(const k of kk){const a=Math.min(muat(),S.stock[k]||0)-(S.rak[k]||0);if(a>0){n+=a;S.rak[k]+=a;const e=$('tkr');terbang(I[k].s,$('rm'),e,700)}}
 if(n){rtx=+r==3?566:RX[r];advance(4);Snd.play('add');toast(n+' barang dipindah dari gudang ke rak')}},
ambil(k){if(S.rak[k]>0){terbang(I[k].s,$('tkr'),$('rm'));S.rak[k]=0;Snd.play('tap');toast(I[k].n+' disimpan ke gudang')}},
geser(k){const i=S.tata.indexOf(k),n=jmlRak(),j=(i+1)%n;if(i<0)return;[S.tata[i],S.tata[j]]=[S.tata[j],S.tata[i]];Snd.play('cloth')},
harga(v){const[k,d]=v.split(':');const a=(S.mark[k]=='o'?0:+S.mark[k]||0)+ +d;S.mark[k]=Math.max(-1,Math.min(3,a));Snd.play('tap')},
obral(k){S.mark[k]=S.mark[k]=='o'?0:'o';Snd.play('tap')},
raK(v){rakKe=+v;rtx=+v==3?566:RX[v]},
angka(v){const c=act();if(c?.stage!='hitung')return;const s=(c.ketik||'')+v;c.ketik=s.replace(/^0+/,'').slice(0,7);Snd.play('tap')},hapusAngka(){const c=act();if(c)c.ketik=(c.ketik||'').slice(0,-1)},
kalku(){const c=act();if(c?.stage=='hitung'&&S.up.kalku){c.ketik=String(total(c.o));Snd.play('add')}},
minta(){const c=act();if(c?.stage!='hitung'||!c.ketik)return;const n=+c.ketik,t=total(c.o);
 if(n>t){c.w-=c.max*.15;rep(-1);say(c,'Kok mahal? Hitung lagi!');Snd.play('bad');c.ketik='';return}
 if(n<t*.6){c.w-=c.max*.05;say(c,'Kurang itu, Mas. Coba cek.');Snd.play('bad');c.ketik='';return}
 if(n<t)toast('Hitunganmu kurang '+rp(t-n)+'. Itu jadi kerugianmu');c.total=n;serve(c);const s=slots[R.q.indexOf(c)];if(c.stage=='pay')terbang(uangArt(c.paid),s,$('ctr'))}});
{const a0=A.add;A.add=k=>{const c=act(),n=c?.tray[k]||0;a0(k);if(c&&(c.tray[k]||0)>n){S.rak[k]=Math.min(S.rak[k]||0,S.stock[k]);terbang(I[k].s,$('i'+k),$('ctr'),420)}};
 const g0=A.give;A.give=()=>{const c=act(),i=R?.q.indexOf(c);g0();if(c?.stage=='bye'&&i>=0)c.given.slice(0,3).forEach((n,j)=>setTimeout(()=>terbang(uangArt(n),$('ctr'),slots[i],420),j*90))}}
addEventListener('keydown',e=>{if(S.place!='warung'||R?.v!='kasir'||mode||hp||act()?.stage!='hitung')return;if(/^\d$/.test(e.key)){A.angka(e.key);draw()}else if(e.key=='Backspace'){A.hapusAngka();draw()}});
const _pw=PN.warung;
PN.warung=()=>{if(paused)return _pw();const c=act();
 if(R.v=='kasir'){
  if(c?.stage=='hitung')return`<div class="top"><h2 class="t">Hitung belanja ${P[c.p].n}</h2></div><ul class="list nota">${Object.entries(c.o).map(([k,n])=>`<li>${I[k].s}<div class="t"><b>${I[k].n}</b><small>${n} × ${rp(hj(k))}</small></div></li>`).join('')}</ul><div class="ktk" aria-live="polite">Total <b>${c.ketik?rp(+c.ketik):'Rp…'}</b></div><div class="num9">${[1,2,3,4,5,6,7,8,9].map(n=>B('ak'+n,'angka',n,n)).join('')}${B('ak000','angka','000','000')}${B('ak0','angka','0','0')}${B('akh','hapusAngka','','Hapus')}</div><div class="row">${B('akm','minta','','Minta bayar',{c:'go',off:!c.ketik})}${S.up.kalku?B('akk','kalku','','Pakai kalkulator'):''}${B('oos','habis','','Batalkan')}</div>`;
  const n=R.w.filter(w=>w.f!='kasir'&&w.f!='pulang').length;return _pw()+`<div class="row">${B('tk-dalam','dalam','',n?`Lihat isi warung (${n} memilih)`:'Jalan di dalam warung')}</div>${R.buka?'':'<div class="tip">Papan masih TUTUP. Masuk ke dalam, lalu buka warung.</div>'}`}
 const rk=rakKe>=jmlRak()/3&&rakKe!=3?0:rakKe,kk=rk==3?['eskrim']:S.tata.slice(rk*3,rk*3+3),nq=R.q.filter(Boolean).length,pray=prayBtns('Tutup sebentar, ');
 return`<div class="top"><h2 class="t">Dalam warung</h2>${B('tt','tutup','','Keluar')}</div><div class="tip">${nq?`${nq} pembeli menunggu di kasir.`:R.buka?'Warung buka. Pembeli memilih barang dari rak.':'Papan masih TUTUP. Rapikan rak, lalu buka warung.'}</div><div class="row">${B('tk-buka','bukaToko','',R.buka?'Tutup warung':'Buka warung',{c:R.buka?'alt':'go'})}${B('tk-kasir','kasir','',nq?`Ke kasir (${nq})`:'Ke kasir',{c:nq?'go':'alt'})}${pray}</div>
 <h3>Rak barang</h3><div class="tabs">${[...Array(jmlRak()/3).keys()].map(i=>`<button id="rk${i}" data-a="raK" data-v="${i}" class="${rk==i?'sel':''}" aria-pressed="${rk==i}">Rak ${i+1}</button>`).join('')}${S.up.kulkas?`<button id="rk3" data-a="raK" data-v="3" class="${rk==3?'sel':''}" aria-pressed="${rk==3}">Kulkas</button>`:''}</div>${B('ir','isiRak',rk,'Isi rak dari gudang',{off:!kk.some(k=>k&&(S.rak[k]||0)<Math.min(muat(),S.stock[k]||0))})}
 <ul class="list rakl">${kk.map((k,i)=>k?`<li>${I[k].s}<div class="t"><b>${I[k].n}</b><small>${i==0&&rk!=3?'Baris atas, paling sering dilihat. ':''}Rak ${S.rak[k]||0} dari ${muat()}, gudang ${(S.stock[k]||0)-(S.rak[k]||0)}</small><small>Modal ${rp(I[k].c)}, jual <b>${rp(hj(k))}</b>${S.mark[k]=='o'?' (obral)':''}. ${TAHAN[k]?'Kedaluwarsa '+sisaHari(k):'Tahan lama'}</small><div class="mini">${B('hm'+k,'harga',k+':-1','Harga −')}${B('hp'+k,'harga',k+':1','Harga +')}${B('ob'+k,'obral',k,S.mark[k]=='o'?'Batal obral':'Obral')}${rk==3?'':B('gs'+k,'geser',k,'Geser')}${B('am'+k,'ambil',k,'Simpan',{off:!S.rak[k]})}</div></div></li>`:`<li><div class="t"><small>Baris ${i+1} kosong. Mulai jual barang baru di Pasar.</small></div></li>`).join('')}</ul>${S.open.filter(k=>!letak(k)&&k!='eskrim').length?'<p>Sebagian barang belum kebagian rak. Tambah rak di Pasar, bagian Warung.</p>':''}`};
const fig=()=>`<div class="who" id="rm" data-y="0.55"><div class="say"></div><div class="nm"></div><div class="fig">${full(me())}</div></div>`;
