"use strict";
// Rangka tubuh tampak samping, menghadap kanan. Urutan titik:
// kaki, lutut, pinggul, bahu, kepala, siku, tangan, kaki2, lutut2, siku2, tangan2, lalu miring kepala
const pz=(a,t=0,x={})=>{const d=(i,dx,dy)=>[a[i*2]+dx,a[i*2+1]+dy];return[...a,...(x.k||d(0,5,-1)),...(x.l||d(1,4,-1)),...(x.s||d(5,6,-2)),...(x.t||d(6,3,-4)),t]};
const POSE={
diri:pz([0,-4,1,-44,0,-84,-2,-128,4,-151,-7,-99,-2,-71],4),
takbir:pz([0,-4,1,-44,0,-84,-2,-128,4,-151,11,-106,13,-138],5,{t:[20,-140]}),
berdiri:pz([0,-4,1,-44,0,-84,-2,-128,5,-150,-8,-100,16,-107],16,{s:[4,-101],t:[17,-112]}),
rukuk:pz([0,-4,-3,-44,-14,-83,31,-91,55,-90,20,-64,3,-47],82),
itidal:pz([0,-4,1,-44,0,-84,-2,-128,4,-151,-7,-99,-2,-71],10),
turun:pz([0,-6,36,-22,4,-46,27,-86,40,-105,33,-58,42,-34],38),
sujud:pz([4,-8,47,-7,34,-50,75,-31,97,-16,82,-14,97,-4],122),
duduk:pz([6,-7,60,-11,18,-21,21,-66,28,-89,22,-39,48,-23],20),
salam:pz([6,-7,60,-11,18,-21,21,-66,27,-89,22,-39,48,-23],0),
w0:pz([-2,-4,2,-44,-6,-83,12,-124,25,-144,21,-95,43,-79],38,{t:[46,-74]}),
w1:pz([-2,-4,1,-44,-4,-84,8,-126,20,-147,28,-109,34,-136],20),
w2:pz([-2,-4,1,-44,-4,-84,8,-126,20,-147,30,-112,36,-143],14),
w3:pz([-2,-4,1,-44,-4,-84,8,-126,21,-146,31,-115,35,-147],24,{t:[36,-150]}),
w4:pz([-2,-4,1,-44,-4,-84,8,-126,19,-147,16,-98,38,-96],34,{s:[28,-106],t:[54,-88]}),
w5:pz([-2,-4,1,-44,-4,-84,4,-127,12,-149,27,-139,17,-168],22),
w6:pz([-2,-4,1,-44,-4,-84,4,-127,12,-149,18,-119,9,-148],14),
w7:pz([-8,-4,-5,-44,-14,-78,24,-103,43,-113,36,-70,32,-34],68,{k:[34,-25],l:[26,-60],t:[37,-30]}),
aduk:pz([-2,-4,1,-44,-2,-84,4,-127,14,-148,12,-97,36,-90],26,{t:[24,-86]}),
suap:pz([6,-7,58,-14,18,-20,22,-65,30,-88,34,-46,42,-76],16,{t:[52,-26]}),
piring:pz([6,-7,58,-14,18,-20,24,-64,34,-86,34,-40,56,-32],32,{t:[52,-26]}),
ngaji:pz([6,-7,58,-14,18,-20,22,-65,31,-87,28,-38,62,-30],36,{t:[66,-32]}),
tanam:pz([0,-4,-2,-42,-14,-78,28,-82,50,-76,34,-50,42,-12],95,{k:[-26,-5],l:[-20,-42],t:[30,-40]}),
tegak:pz([0,-4,1,-44,-2,-84,-2,-128,5,-150,8,-104,28,-88],10,{k:[-20,-5],l:[-9,-42],t:[24,-60]}),
sapu:pz([4,-4,6,-44,-2,-83,9,-125,20,-146,24,-100,38,-82],30,{k:[-16,-4],l:[-8,-43],s:[16,-94],t:[32,-60]}),
angkat:pz([0,-4,1,-44,0,-84,2,-128,7,-151,22,-118,34,-142],-8,{t:[38,-138]}),
motor:pz([30,-34,40,-62,2,-74,10,-117,17,-140,28,-96,52,-92],4,{t:[54,-94]}),
bonceng:pz([14,-36,24,-64,-14,-78,-8,-120,-2,-143,4,-94,20,-92],4)};
const lerpP=(a,b,f)=>a.map((v,i)=>v+(b[i]-v)*f),halus=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
const ruas=(x,y,r,X,Y,q)=>{const l=Math.hypot(X-x,Y-y)||1,n=-(Y-y)/l,m=(X-x)/l,f=v=>v.toFixed(1);return`M${f(x+n*r)} ${f(y+m*r)}L${f(X+n*q)} ${f(Y+m*q)}A${q} ${q} 0 0 0 ${f(X-n*q)} ${f(Y-m*q)}L${f(x-n*r)} ${f(y-m*r)}A${r} ${r} 0 0 0 ${f(x+n*r)} ${f(y+m*r)}Z`};
function kepalaSamping(p,o){const k=p.sk,H=p.h;
 if(o.f&&p.f||o.salat&&p.f)return`<path fill="#fbfaf5" d="M-17 22Q-22-22 2-22 18-22 17-4L19 24Q0 34-17 22z"/><path fill="url(#shL)" d="M-17 22Q-22-22 2-22 18-22 17-4L19 24Q0 34-17 22z"/><path fill="${k}" d="M4-14q11 1 11 9l3 6q0 3-3 3l0 5q-1 5-8 5-8-5-8-15 0-10 5-13z"/><path fill="none" stroke="#2a1a12" stroke-width="1.500" stroke-linecap="round" d="M8-3q3 2 5 0"/>`;
 const kain=H=='hijab'?`<path fill="${p.hc||p.co}" d="M-16 22Q-21-21 2-21 17-21 15-9 4-14 1-4 0 8 7 15L17 26Q0 32-16 22z"/><path fill="url(#shL)" d="M-16 22Q-21-21 2-21 17-21 15-9 4-14 1-4 0 8 7 15L17 26Q0 32-16 22z"/>`:'';
 const rb=H=='kakek'||H=='mbah'?'#dfe4e0':'#231815';
 const atas=o.helm?`<path fill="${o.helm}" d="M-18 4Q-20-25 2-24 20-23 18-6L4-8Q2 4-2 7z"/><path fill="#fff5" d="M-10-14q4-7 12-7-8 4-9 11z"/><path fill="#bfe8f5aa" d="M5-8 18-6l1 7q-8 3-14 1z"/>`
 :(o.salat||H=='peci')?`<path fill="${rb}" d="M-14-4q-2 9 2 12l5-3q-2-6 1-11z"/><path fill="#1d2326" d="M-15-7-13-22Q1-27 13-21L15-8Q0-13-15-7z"/><path fill="#fff2" d="M-13-22Q1-27 13-21l.4 2.500Q0-24-13.400-19z"/>`
 :H=='topi'||H=='anak'||H=='ojek'?`<path fill="${rb}" d="M-14-4q-2 9 2 12l5-3q-2-6 1-11z"/><path fill="${p.hc||p.co}" d="M-15-5Q-16-22 1-22 14-21 14-9L25-6q1 3-3 3Q4-10-15-5z"/>`
 :H=='caping'?'<path fill="#e3b869" d="M-34-6 2-32 36-6Q0 4-34-6z"/><path fill="url(#shL)" d="M-34-6 2-32 36-6Q0 4-34-6z"/>'
 :H=='hijab'?kain:`<path fill="${rb}" d="M-15 6Q-20-21 1-22 17-22 15-8 6-14 2-8q-3 2-3 7-3-2-4 1 0 5-4 8z"/>${H=='panjang'?`<path fill="${rb}" d="M-15-4q-8 20-3 36 9 3 14-3-4-14-1-24z"/>`:H=='mbah'?'<circle cx="-16" cy="-12" r="7" fill="#c9cfca"/>':''}`;
 return`<path fill="${k}" d="M-13-6Q-12-19 2-19 13-18 14-7l4 7.500q.5 3-3.500 3.500l0 4Q14 15 6 16-5 15-9 8-14 2-13-6Z"/><path fill="url(#shL)" d="M-13-6Q-12-19 2-19 13-18 14-7l4 7.500q.5 3-3.500 3.500l0 4Q14 15 6 16-5 15-9 8-14 2-13-6Z"/><path fill="${k}" stroke="#0003" stroke-width="1" d="M-4-4q5-3 5 3-1 5-4 5-3-3-1-8z"/>${o.tutup?'<path fill="none" stroke="#2a1a12" stroke-width="1.600" stroke-linecap="round" d="M7-3.500q3 2 5 0"/>':'<path fill="#fff" d="M7-5q3-3 6 0-3 3-6 0z"/><circle cx="10.800" cy="-5" r="1.700" fill="#2a1a12"/>'}<path fill="none" stroke="${rb}" stroke-width="1.800" stroke-linecap="round" d="M6-10q4-2 7 0"/><path fill="none" stroke="#7a3524" stroke-width="1.600" stroke-linecap="round" d="M9 9q3 .5 5-.8"/>${o.jenggot?'<path fill="#dfe4e0" d="M-4 9q5 5 11 4l7-4q1 12-7 15-9-3-11-15z"/>':''}${atas}`}
// o.salat pakaian salat, o.muka menoleh ke penonton, o.balik menoleh ke arah lain, o.pg benda di tangan
function orangSamping(j,p,o={}){const w=o.salat&&p.f,b=w?'#fbfaf5':o.salat?(p.kk||'#f7f4ea'):p.co,s=w?'#f1eee4':o.salat?(p.sr||'#2f5d8a'):p.f?p.co:(o.pc||'#33465a'),P=(a,b)=>[j[a*2],j[a*2+1],j[b*2],j[b*2+1]],
 R=(a,c,r,q,f,plaid)=>{const[x,y,X,Y]=P(a,c),d=ruas(x,y,r,X,Y,q);return`<path fill="${f}" d="${d}"/>${plaid?`<path fill="url(#plaid)" d="${d}"/>`:''}<path fill="url(#shL)" d="${d}"/>`},sr=o.salat&&!w,t1=o.salat?15:p.f?14:11,t2=o.salat?14:p.f?14:8.5,
 kaki=(i,k)=>{const x=j[i*2],y=j[i*2+1],kx=j[k*2],ky=j[k*2+1],jongkok=Math.abs(kx-x)>30&&ky>-30;return jongkok?`<ellipse cx="${x-9}" cy="${y+2}" rx="8" ry="5" fill="${p.sk}"/>`:`<path fill="${o.sepatu||p.sk}" d="M${x-7} ${y-6}h11q13 3 15 10h-26z"/>`},
 tangan=(a,c,d)=>`${R(a,c,8,6.5,b)}${R(c,d,6.3,4.6,o.gulung?p.sk:b)}<ellipse cx="${j[d*2]}" cy="${j[d*2+1]}" rx="5.600" ry="5" fill="${p.sk}"/>`,x=j[8],y=j[9];
 const hd=o.muka?(()=>{const a=head({...p,h:o.salat&&!p.f?'peci':p.h},'biasa');return`<g transform="translate(${x} ${y}) scale(.5) translate(-60 -52)">${a.back}${a.front}</g>`})():o.balik?`<circle cx="${x}" cy="${y}" r="15.500" fill="${w?'#fbfaf5':'#231815'}"/>${w?'':`<path fill="#1d2326" d="M${x-15} ${y-6}l2-16q13-5 26 0l2 16q-15-5-30 0z"/><ellipse cx="${x+14}" cy="${y+1}" rx="3" ry="5" fill="${p.sk}"/>`}`:`<g transform="translate(${x} ${y}) rotate(${j[22]})">${kepalaSamping(p,o)}</g>`;
 return`${tangan(3,9,10)}${kaki(7,8)}${R(2,8,t1-1,t2,s,sr)}${R(8,7,t2,t2-1.500,s,sr)}<path fill="#0002" d="${ruas(j[4],j[5],t1-1,j[16],j[17],t2)}"/>${kaki(0,1)}${R(2,1,t1,t2,s,sr)}${R(1,0,t2,o.salat?t2-1:t2-2,s,sr)}${w?'':R(3,4,6.500,6,p.sk)}<path fill="${b}" d="${ruas(j[4],j[5],o.salat?17:14.5,j[6],j[7],15)}"/><path fill="url(#shL)" d="${ruas(j[4],j[5],o.salat?17:14.5,j[6],j[7],15)}"/>${hd}${o.pg||''}${tangan(3,5,6)}${o.pd||''}`}
// Bacaan tiap gerakan (tulisan latin)
const BACA={takbir:'Allahu akbar',rukuk:'Subhana rabbiyal ‘azhimi wa bihamdih',itidal:'Sami‘allahu liman hamidah',sujud:'Subhana rabbiyal a‘la wa bihamdih',duduk:'Rabbighfirli warhamni',salam:'Assalamu‘alaikum warahmatullah',salam2:'Assalamu‘alaikum warahmatullah'};
// Kendaraan dengan penumpangnya. t: motor, motor2, sepeda, ojol
function kendaraan(t,p,o={}){const W=(x,r)=>`<g><circle cx="${x}" cy="${-r-2}" r="${r}" fill="#22282b"/><circle cx="${x}" cy="${-r-2}" r="${r-5}" fill="#aab4b6"/><g class="rd" data-c="${x} ${-r-2}"><path stroke="#5c686b" stroke-width="2" d="M${x-r+5} ${-r-2}h${2*r-10}M${x} ${-2*r+3}v${2*r-10}"/></g><circle cx="${x}" cy="${-r-2}" r="4" fill="#5c686b"/></g>`;
 const c={motor:'#c62828',motor2:'#1f5fae',ojol:'#1f9d57',warga:'#7b3fa0'}[t],sep=t=='sepeda';
 const body=sep?`${W(-34,24)}${W(50,24)}<g fill="none" stroke="#2468b0" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M-34-26-10-66h42L6-26h-40M6-26-12-72M32-66l18 40M32-66l-3-18 14-6"/></g><path fill="#22282b" d="M-28-78h28q3 5-3 7h-20z"/>`
 :`${W(-36,19)}${W(58,19)}<path fill="none" stroke="#7d8a8c" stroke-width="6" d="M58-21 46-74"/><path fill="${c}" d="M-58-52q18-22 50-18l28 2q6 18-2 34h-44q-10-10-32-18z"/><path fill="url(#shL)" d="M-58-52q18-22 50-18l28 2q6 18-2 34h-44q-10-10-32-18z"/><path fill="${c}" d="M34-32q8-24 6-58l16-4q14 28 10 44l-14 6-6 14z"/><path fill="#fff4" d="M44-86q10 16 10 34l5-2q2-14-7-34z"/><path fill="#5c686b" d="M-14-34h48l4 10h-54z"/><path fill="#22282b" d="M-48-72q26-10 60-2l-2 8h-54z"/><circle cx="60" cy="-76" r="6" fill="#ffe9a8"/><path fill="none" stroke="#22282b" stroke-width="5" stroke-linecap="round" d="m42-92 12-2"/>`;
 const sup=t=='ojol'?{...P[5],co:'#1f9d57'}:p,he=t=='ojol'?'#17703a':o.helm===0?0:o.helm||'#c62828';
 return svg(`<ellipse cx="10" cy="1" rx="80" ry="6" fill="#0003"/>${o.belakang||t=='ojol'&&!o.sendiri?`<g transform="translate(-14 0)">${orangSamping(POSE.bonceng,t=='ojol'?p:o.belakang,{helm:'#f0f0f0',sepatu:'#3a2418'})}</g>`:''}${sep?'':body}<g transform="translate(${sep?-8:0} ${sep?-4:0})">${o.kosong?'':orangSamping(POSE.motor,sup,{helm:sep?0:he,sepatu:'#3a2418'})}</g>${sep?body:''}`,'-80 -176 170 182')}
const LALU={
gerobak:svg('<circle cx="34" cy="122" r="17" fill="#22282b"/><circle cx="34" cy="122" r="11" fill="#c9cfca"/><path fill="#2468b0" d="M6 62h92v46H6z"/><path fill="url(#shR)" d="M6 62h92v46H6z"/><path fill="#fff" d="M12 70h80v22H12z"/><text x="52" y="87" text-anchor="middle" font-family="Lilita One,sans-serif" font-size="17" fill="#d42a2a">BAKSO</text><path stroke="#7c5a3a" stroke-width="5" d="M10 62V24M94 62V24"/><path fill="#d42a2a" d="M0 26 12 8h80l12 18z"/><path fill="#bfe8f5" opacity=".7" d="M16 34h72v28H16z"/><circle cx="34" cy="54" r="7" fill="#b9a18a"/><circle cx="50" cy="54" r="7" fill="#b9a18a"/><circle cx="66" cy="54" r="7" fill="#b9a18a"/><path stroke="#7c5a3a" stroke-width="5" d="M98 92h26"/>','0 0 126 142'),
angkot:svg('<ellipse cx="110" cy="122" rx="104" ry="6" fill="#0003"/><path fill="#2a9fc4" d="M8 116V38q2-20 22-20h118q14 0 24 24l30 14q10 4 10 20v40z"/><path fill="url(#shD)" d="M8 116V38q2-20 22-20h118q14 0 24 24l30 14q10 4 10 20v40z"/><path fill="#e9f7fb" d="M22 32h34v28H22zM62 32h34v28H62zM102 32h34v28h-34zM144 32q10 2 18 28h-18z"/><path fill="#ffd034" d="M8 74h204v9H8z"/><circle cx="50" cy="116" r="16" fill="#22282b"/><circle cx="50" cy="116" r="8" fill="#c9cfca"/><circle cx="168" cy="116" r="16" fill="#22282b"/><circle cx="168" cy="116" r="8" fill="#c9cfca"/><circle cx="207" cy="84" r="6" fill="#ffe9a8"/>','0 0 220 134')};
