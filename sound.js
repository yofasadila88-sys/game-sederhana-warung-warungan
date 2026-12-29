"use strict";
// Semua suara dibuat langsung oleh browser, tanpa berkas audio
const Snd={sfx:true,music:true,ac:null,quiet:false,
 on(){try{this.ac??=new (window.AudioContext||window.webkitAudioContext)();if(this.ac.state=='suspended')this.ac.resume().catch(()=>{});return true}catch{return false}},
 tone(f,d=.15,o={}){if(!this.ac)return;const a=this.ac,t=a.currentTime+(o.at||0),s=a.createOscillator(),g=a.createGain();s.type=o.type||'triangle';s.frequency.setValueAtTime(f,t);if(o.to)s.frequency.exponentialRampToValueAtTime(o.to,t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(o.v||.1,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(g).connect(a.destination);s.start(t);s.stop(t+d+.02)},
 noise(d=.1,o={}){if(!this.ac)return;const a=this.ac,t=a.currentTime+(o.at||0);if(!this.nb){const b=this.nb=a.createBuffer(1,a.sampleRate,a.sampleRate),x=b.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1}
  const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=this.nb;s.loop=true;f.type=o.type||'lowpass';f.frequency.value=o.f||900;g.gain.setValueAtTime(o.v||.08,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(f).connect(g).connect(a.destination);s.start(t);s.stop(t+d)},
 play(n){if(!this.sfx||!this.ac)return;const T=(...a)=>this.tone(...a),N=(...a)=>this.noise(...a);
  ({tap(){T(520,.08)},add(){T(523,.09);T(784,.1,{at:.05})},come(){T(660,.14,{type:'sine'});T(880,.2,{at:.1,type:'sine'})},coin(){T(988,.09,{type:'square',v:.04});T(1319,.25,{at:.08,type:'square',v:.04})},
  bad(){T(210,.16,{type:'sawtooth',v:.05});T(160,.22,{at:.13,type:'sawtooth',v:.05})},win(){[523,659,784,1047].forEach((f,i)=>T(f,.25,{at:i*.11}))},step(){N(.05,{f:500,v:.06})},door(){N(.12,{f:300,v:.2});T(180,.18,{to:120,at:.08})},
  water(){N(.45,{type:'bandpass',f:1800,v:.07})},cloth(){N(.25,{type:'bandpass',f:700,v:.03})},eat(){[0,.16,.32].forEach(a=>N(.07,{f:1500,v:.08,at:a}))},sleep(){[392,330,262].forEach((f,i)=>T(f,.6,{at:i*.35,type:'sine',v:.07}))},
  rooster(){T(620,.16,{type:'sawtooth',v:.035,to:760});T(780,.14,{type:'sawtooth',v:.035,at:.2});T(840,.2,{type:'sawtooth',v:.04,at:.38,to:980});T(960,.7,{type:'sawtooth',v:.04,at:.6,to:520})},
  bird(){const f=2200+rnd(900);[0,.12,.22].forEach(a=>T(f,.08,{at:a,to:f*1.25,type:'sine',v:.022}))},cricket(){[0,.06,.12,.18].forEach(a=>T(4300,.035,{at:a,type:'sine',v:.014}))},
  gas(){T(92,.5,{type:'sawtooth',v:.012,to:104})},ting(){[0,.22,.44].forEach(a=>T(2100,.16,{at:a,type:'sine',v:.05}))},kentong(){[0,.16,.32,.64,.8,.96].forEach(a=>T(410,.07,{at:a,type:'square',v:.05,to:330}))},
  motor(){T(85,1.3,{type:'sawtooth',v:.03,to:130});N(1.3,{f:300,v:.05})},
  bedug(){let t=0;for(const g of [0,.75,.6,.45,.33,.25,.2,.17,.15,.6]){t+=g;T(98,.55,{at:t,to:44,type:'sine',v:.4});N(.06,{at:t,f:420,v:.16})}}})[n]?.()},
 say(text,v=1){if(!this.sfx)return;try{const y=window.speechSynthesis,vo=y?.getVoices().find(x=>/^(id|in)\b|^id[-_]/i.test(x.lang));if(vo){y.cancel();const u=new SpeechSynthesisUtterance(text);u.voice=vo;u.lang=vo.lang;u.pitch=v;u.rate=1.05;y.speak(u);return}}catch{}
  const n=Math.min(9,Math.ceil(text.length/4));for(let i=0;i<n;i++)this.tone(190*v*(1+Math.random()*.35),.07,{at:i*.085,type:'triangle',v:.07,to:170*v})}};
try{speechSynthesis.getVoices()}catch{}
