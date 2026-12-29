"use strict";
// ---------- Adegan berdoa ----------
Object.assign(POSE,{
zikir:pz([6,-7,60,-11,18,-21,21,-66,29,-88,24,-38,50,-28],26,{t:[54,-26]}),
doa:pz([6,-7,60,-11,18,-21,19,-67,26,-90,33,-44,47,-72],10,{t:[54,-70]}),
doa2:pz([6,-7,60,-11,18,-21,20,-67,29,-89,34,-45,48,-75],24,{t:[55,-73]}),
usap:pz([6,-7,60,-11,18,-21,20,-67,29,-89,34,-52,43,-86],16,{t:[47,-84]}),
usap2:pz([6,-7,60,-11,18,-21,20,-67,29,-89,34,-48,40,-70],16,{t:[44,-68]})});
const DOA={jam:false,masjid:false};
const tasbih=j=>`<g fill="#7c431b">${[...Array(12)].map((_,i)=>{const a=i/12*Math.PI*2;return`<circle cx="${(j[12]+3+Math.cos(a)*5).toFixed(1)}" cy="${(j[13]+12+Math.sin(a)*10).toFixed(1)}" r="1.900"/>`}).join('')}</g>`;
ADEGAN.doa={n:'Berdoa',l:19,sepi:1,cap:[
[0,'<small>Zikir</small>Istigfar, tasbih, tahmid, dan takbir<em>Subhanallah, alhamdulillah, Allahu akbar</em>'],
[.24,'<small>Doa untuk orang tua</small><em>Rabbighfir li wa liwalidayya warhamhuma kama rabbayani shaghira</em>'],
[.47,'<small>Doa kebaikan dunia dan akhirat</small><em>Rabbana atina fid-dunya hasanah, wa fil-akhirati hasanah, wa qina ‘adzaban nar</em>'],
[.7,'<small>Doa dari hati</small>Ya Allah, lapangkan rezeki kami, sehatkan Ibu, dan jaga kampung ini'],
[.89,'Aamiin<em>Mengusap wajah dengan kedua tangan</em>']],
art:S=>`${DOA.masjid?masjidArt():roomArt(DOA.warung?{house:0,own:{sajadah:S.own.sajadah}}:S,true)}<g id="sinar"><path fill="#fff3b8" d="M250 0h210l120 390H230z" opacity=".16"/></g><path fill="${S.own.sajadah||DOA.masjid?'#8e1f4f':'#3f7a58'}" stroke="#ffd034" stroke-width="3" d="M262 372h268l24 24H240z"/><path fill="none" stroke="#ffd034" stroke-width="2" d="M280 377h232l12 14H266z"/><g id="ad2"></g><g id="ad"></g><g id="debu"></g>`,
gerak(e,f,t,S,p){
 const pose=l=>{const x=f-l;let j;if(x<.22)j=[...POSE.zikir];else if(x<.27)j=bak('zikir','doa',(x-.22)/.05);else if(x<.68)j=[...POSE.doa];else if(x<.73)j=bak('doa','doa2',(x-.68)/.05);else if(x<.88)j=[...POSE.doa2];else if(x<.92)j=bak('doa2','usap',(x-.88)/.04);else if(x<.96)j=bak('usap','usap2',(x-.92)/.04);else j=bak('usap2','duduk',(x-.96)/.04);
  const n=Math.sin((t+l*40)*1.5)*.8;for(const i of[7,9,11,13,19,21])j[i]+=n;if(x>.68&&x<.88)j[8]+=Math.sin(t*.9)*1.2;return j};
 const o=x=>({salat:1,tutup:x>.1&&x<.24||x>.66,...{}}),j=pose(0);
 e('ad2').innerHTML=DOA.jam?[[150,364,1.32,'#a96d42','#f0e3c4','#7c431b',.012],[218,372,1.42,'#c98d5e','#cfe3f5','#6d3f94',.02],[560,370,1.4,'#b87b4c','#dff3ee','#1f5a40',.007]].map(q=>`<g transform="translate(${q[0]} ${q[1]}) scale(${q[2]})">${orangSamping(pose(q[6]),{sk:q[3],kk:q[4],sr:q[5],h:'peci'},o(f))}</g>`).join(''):'';
 taruh(e('ad'),322,388,1.75,orangSamping(j,{...p,kk:'#fbfaf5'},{...o(f),pd:f<.22?tasbih(j):''}));
 e('sinar').style.opacity=.6+Math.sin(t*.7)*.3;
 e('debu').innerHTML=[...Array(9)].map((_,i)=>{const y=(t*9+i*43)%330;return`<circle cx="${270+(i*67)%250+Math.sin(t*.6+i)*9}" cy="${370-y}" r="${1.6+i%3*.7}" fill="#fff3b8" opacity="${(.75*Math.sin(y/330*Math.PI)).toFixed(2)}"/>`}).join('')}};

// ---------- Pembuka Studio88 ----------
const angka8='M0-4C-30-20-36-74 0-74S30-20 0-4-42 74 0 74 40 14 0-4Z';
const logo88=svg(`<defs><linearGradient id="lg88" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#ffd034"/><stop offset="1" stop-color="#ff5a36"/></linearGradient></defs><g fill="none" stroke-linecap="round" stroke-linejoin="round">${[-43,43].map((x,i)=>`<g transform="translate(${x} 0)"><path class="g8" style="animation-delay:${.5+i*.9}s" pathLength="1" stroke="url(#lg88)" stroke-width="17" d="${angka8}"/></g>`).join('')}</g>${[[-43,-42,9],[-43,38,12],[43,-42,9],[43,38,12]].map(([x,y,r],i)=>`<circle class="l8" style="animation-delay:${2.7+i*.13}s" cx="${x}" cy="${y}" r="${r}" fill="#fff3b8"/>`).join('')}`,'-105 -92 210 184');
const htmlPembuka=()=>`<div class="pemb"><div class="lg88">${logo88}</div><div class="nm88" role="img" aria-label="Studio88">${[...'STUDIO88'].map((c,i)=>`<span style="animation-delay:${3+i*.08}s">${c}</span>`).join('')}</div><div class="sj88">mempersembahkan</div><button class="lw88" data-m="lewati">Lewati</button></div>`;
// ---------- Menu utama ----------
const latarMenu=(S,p)=>`<div class="mlang"><i class="ms"></i><svg class="mcl" viewBox="0 0 130 50"><path fill="#fff" d="M4 46q8-26 36-20 16-26 44-6 34-4 38 26z"/></svg><svg class="mcl b" viewBox="0 0 130 50"><path fill="#fff" d="M4 46q8-26 36-20 16-26 44-6 34-4 38 26z"/></svg></div>`;
const seniMenu=(S,p)=>`<div class="mseni"><svg viewBox="0 70 480 350" aria-hidden="true"><path fill="#a9d3d8" d="M-900 330Q-300 250-190 180q30 16 60 0Q40 240 200 330z"/><path fill="#8dbfca" d="M220 330Q420 230 520 150q26 16 52 0 160 130 700 180z"/><path fill="#93c9a5" d="M-2000 300q200-50 400 0t400 0 400 0 400 0 400 0 400 0 400 0 400 0v60h-3200z"/><path fill="#6bb06a" d="M-2000 322q300-24 600 0t600 0 600 0 600 0 600 0 600 0v40h-3600z"/><path fill="#d8d2c2" d="M-2000 334h4400v16h-4400z"/><path fill="#737f84" d="M-2000 350h4400v3000h-4400z"/><path fill="#7f8b90" d="M-2000 350h4400v8h-4400z"/><path fill="none" stroke="#f1f3ee" stroke-width="5" stroke-dasharray="80 60" d="M-1990 410h4400"/>${pohon(0).replace('translate(0 336)','translate(-20 336)')}${pohon(0,.9,'#ffb21f').replace('translate(0 336)','translate(490 336)')}<g transform="translate(270 0)">${TEMPAT.warung.a({name:'Yofasadila',up:{cat:1,spanduk:1,kulkas:1,...S.up}})}</g></svg><div class="mor" id="mme">${full(p)}</div><div class="mor k2" id="mw1">${full(P[3])}</div><div class="mor k3" id="mw2">${full(P[13])}</div></div>`;
