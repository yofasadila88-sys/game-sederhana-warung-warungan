"use strict";
// Musik latar asli untuk tiap suasana, dimainkan langsung oleh browser.
// mel: satu huruf = setengah ketuk. 1-7 nada tangga mayor, a-g oktaf atasnya, - diam.
// ak: akor tiap birama (8 huruf). irama: pola kendang, d = dung, t = tak, k = ketipung
const LAGU={
menu:{bpm:104,dasar:262,ak:'14651451',mel:'5-3-5-6-a-6-5---5-a-b-a-6-5-6---3-5-6-a-b-a-6-4-5-6-5-3-2---1---',gaya:'petik',irama:'d-tkd-t-',v:1},
kampung:{bpm:92,dasar:262,ak:'16451645',mel:'3-5-6-5-3---1-2-3-5-6---5---4-6-5-3-2---3-5-6-5-3-2-1-2-1-------',gaya:'petik',irama:'d--kd-t-',v:.8},
warung:{bpm:112,dasar:294,ak:'11441551',mel:'5-6-5-3-1-3-5---6-6-a-6-5-4-6---5-a-b-a-6-5-3---2-3-5-3-2-1-1---',gaya:'suling',irama:'d-ktd-kt',v:.75},
rumah:{bpm:72,dasar:262,ak:'1645',mel:'3---5---3-2-1---6---5-4-3-2-----',gaya:'petik',irama:'',v:.75},
malam:{bpm:60,dasar:220,ak:'6451',mel:'6-----a-5-----3-2---5---3-------',gaya:'suling',irama:'',v:.65}};
const TANGGA=[0,2,4,5,7,9,11];
Object.assign(Snd,{vol:2,lagu:'menu',bus:null,i:0,nx:0,kini:'',
 nada(d,dasar){const o=Math.floor(d/7);return dasar*2**(o+TANGGA[((d%7)+7)%7]/12)},
 suaraMusik(f,t,d,jenis,v){const a=this.ac,g=a.createGain(),o=a.createOscillator();o.frequency.value=f;g.gain.setValueAtTime(.0001,t);
  if(jenis=='suling'){o.type='sine';const l=a.createOscillator(),m=a.createGain();l.frequency.value=5;m.gain.setValueAtTime(0,t);m.gain.linearRampToValueAtTime(f*.008,t+d*.6);l.connect(m).connect(o.frequency);l.start(t);l.stop(t+d+.1);g.gain.linearRampToValueAtTime(v,t+.06);g.gain.setValueAtTime(v,t+d*.7);g.gain.linearRampToValueAtTime(.0001,t+d)}
  else if(jenis=='lapis'){o.type='sine';g.gain.linearRampToValueAtTime(v,t+d*.3);g.gain.linearRampToValueAtTime(.0001,t+d)}
  else{o.type='triangle';g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+d)}
  o.connect(g).connect(this.bus);o.start(t);o.stop(t+d+.05)},
 kendang(k,t,v){const a=this.ac,o=a.createOscillator(),g=a.createGain(),[f,b,d]={d:[130,62,.26],t:[420,300,.07],k:[240,170,.11]}[k];o.type='sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(b,t+d);g.gain.setValueAtTime(v*(k=='d'?.5:.22),t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(this.bus);o.start(t);o.stop(t+d+.02)},
 siapBus(){const a=this.ac,b=this.bus=a.createGain(),f=a.createBiquadFilter(),e=a.createDelay(1),r=a.createGain();f.type='lowpass';f.frequency.value=3200;e.delayTime.value=.27;r.gain.value=.22;b.gain.value=0;b.connect(f).connect(a.destination);f.connect(e).connect(r).connect(e);r.connect(a.destination)},
 ketuk(L,i,t){const q=30/L.bpm,n=L.mel.length,h=L.mel[i%n],B=Math.floor(i/8),akor=+L.ak[B%L.ak.length]-1,v=L.v,D=x=>this.nada(x,L.dasar);
  const s=i%8,bait=Math.floor(i/n)%4;if(h!='-'&&!(bait==3&&s<8&&L.irama)){let p=1;while(L.mel[(i+p)%n]=='-'&&p<4)p++;const d='1234567abcdefg'.indexOf(h);this.suaraMusik(D(d),t,L.gaya=='suling'?q*p*.95:Math.max(.5,q*p*1.3),L.gaya,.17*v);if(L.gaya=='petik')this.suaraMusik(D(d)*2,t,.22,'petik',.035*v)}
  if(L.irama){if(s%2)this.suaraMusik(D(akor+[2,4][(s>>1)%2]),t,.35,'petik',.055*v);if(s==0||s==4)this.suaraMusik(D(akor+(s?4:0))/4,t,q*3.2,'petik',.26*v);const k=L.irama[s];if(k!='-')this.kendang(k,t,v)}
  else{if(s==0)[0,2,4].forEach(x=>this.suaraMusik(D(akor+x)/2,t,q*8.5,'lapis',.045*v));if(s%2==0)this.suaraMusik(D(akor+[0,2,4,2][s/2])/(s?1:2),t,.9,'petik',.06*v)}},
 // Dipanggil berkala: menyiapkan nada untuk setengah detik ke depan
 run(){const a=this.ac;if(!a)return;if(!this.bus)this.siapBus();const main=this.music&&!this.quiet&&!document.hidden&&this.lagu&&a.state=='running',g=this.bus.gain,ganti=this.kini!=this.lagu,T=main&&!ganti?[0,.4,.7,1.05][this.vol]||.75:0;
  if(this.tuju!==T){this.tuju=T;g.cancelScheduledValues(a.currentTime);g.setTargetAtTime(T,a.currentTime,T?.4:.18)}
  if(!main)return;if(ganti){this.tunda=(this.tunda||0)+1;if(this.kini&&this.tunda<6)return;this.tunda=0;this.kini=this.lagu;this.i=0;this.nx=a.currentTime+.15;return}
  const L=LAGU[this.kini],q=30/L.bpm;if(this.nx<a.currentTime)this.nx=a.currentTime+.08;while(this.nx<a.currentTime+.5){this.ketuk(L,this.i++,this.nx);this.nx+=q}},
 // Nada pembuka Studio88, mulai dari detik ke-s
 pembuka(s=0){if(!this.music||!this.ac)return;if(!this.bus)this.siapBus();const x=[[.4,196,1.6],[1,294,1.6],[1.6,392,1.6],[2.2,440,1.6],[3,587,2.6],[3,784,3],[3,392,3.4],[3,196,3.6],[4.4,880,1.8],[4.8,1175,2]];for(const[a,f,d]of x)if(a>=s)this.tone(f,d,{at:a-s,type:'triangle',v:.09})}});
setInterval(()=>Snd.run(),110);
