"use strict";
const boot=d=>{let s=null;if(d?.S){s=migrate(d.S);if(d.S.v==2){R=d.R;nid=d.nid||1e6}}
 if(!s)try{const x=JSON.parse(localStorage.getItem('warung2'));if(x){s=migrate(x.S);R=x.R;nid=x.nid||1e6}else s=migrate(JSON.parse(localStorage.getItem('warung1')))}catch{}
 if(s)S=s;ada=!!s;aturRumah();sesuaikan();if(R){R.w??=[];R.v??='kasir';R.buka??=true;for(const w of R.w){const c=R.q.find(c=>c&&c.id==w.c.id);if(c)w.c=c}}if(S.place=='warung')rapikan();Snd.vol=S.vol||2;Snd.sfx=S.sfx;Snd.music=S.music;if(S.place=='warung'&&!R)openWarung();if(S.place!='warung')R=null;paused=S.look&&['warung','desa'].includes(S.place);
 if(S.place=='rt')roomX=200;if(['masjid','pasar'].includes(S.place))roomX=250;makeNpc();size();const terus=!!d?.S;if(terus&&S.place=='rumah')cerita();draw();buka(terus?'':'studio');if(!terus&&Snd.on()&&Snd.ac.state=='running')Snd.pembuka();requestAnimationFrame(t=>{last=t;loop(t)});requestAnimationFrame(detak);requestAnimationFrame(detakW)};
const hot=window.claude?.hot;hot?.snapshot?.(()=>({S,R,nid}));hot?.ready?hot.ready(boot):boot(hot?.data??{});
