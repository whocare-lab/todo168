// 展覽音樂：原創輕音樂；另一種模式播放山城歌聲（音量調低）。環境聲即時合成
const SONGS=['fly','sunset','water','cape'];
export class Sound{constructor(){this.mode=1;this.i=Math.random()*4|0;this._lastMeow=0;this._meowUntil=0;this._lastKind=-1;this._meowNodes=[]}
 start(){if(this.c){if(this.c.state==='suspended')this.c.resume?.().catch(()=>{});return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;const c=this.c=new A(),comp=this.comp=c.createDynamicsCompressor();comp.threshold.value=-14;comp.knee.value=18;comp.ratio.value=4;comp.attack.value=.005;comp.release.value=.15;comp.connect(c.destination);const m=this.m=c.createGain();m.gain.value=.8;m.connect(comp);
  const n=c.sampleRate,nb=(s,f)=>{const b=c.createBuffer(1,n*s,n),d=b.getChannelData(0);let v=0;for(let i=0;i<d.length;i++){v+=(Math.random()*2-1-v)*f;d[i]=v}return b};this.nb=nb(1,1);
  const ir=c.createBuffer(2,n*2.8,n);for(let k=0;k<2;k++){const d=ir.getChannelData(k);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3)}this.rv=c.createConvolver();this.rv.buffer=ir;const rg=c.createGain();rg.gain.value=.55;this.rv.connect(rg).connect(m);
  const bed=(f,cut)=>{const s=c.createBufferSource();s.buffer=nb(6,f);s.loop=true;const l=c.createBiquadFilter();l.type='lowpass';l.frequency.value=cut;const g=c.createGain();g.gain.value=0;s.connect(l).connect(g).connect(m);s.start();return g};this.sea=bed(.05,480);this.air=bed(.02,170);
  const lf=c.createOscillator(),lg=c.createGain();lf.frequency.value=.11;this.wv=lg;lg.gain.value=0;lf.connect(lg).connect(this.sea.gain);lf.start();
  this.el=new Audio();this.el.preload='auto';this.el.onended=()=>{this.i+=1+(Math.random()*3|0);this.play()};this.mg=c.createGain();this.mg.gain.value=0;c.createMediaElementSource(this.el).connect(this.mg).connect(comp);
  this.zone(this.z||'street');this.play();this.tick()}
 play(){if(!this.c)return;const t=this.c.currentTime;if(this.mode==2){this.mg.gain.setTargetAtTime(0,t,.25);this.m.gain.setTargetAtTime(0,t,.25);setTimeout(()=>this.mode==2&&this.el.pause(),900);return}
  const f=this.mode?`snd/${SONGS[this.i%4]}.mp3`:'snd/vein.mp3';this.el.loop=!this.mode;if(!this.el.src.endsWith(f)){this.mg.gain.cancelScheduledValues(t);this.mg.gain.setValueAtTime(0,t);this.el.src=f}
  this.el.play().catch(()=>{});this.m.gain.setTargetAtTime(.8,t,.4);this.mg.gain.setTargetAtTime(this.mode?.42:.75,t+.1,1.4)}
 next(){this.mode=[2,0,1][this.mode];this.start();this.play();return['輕音樂','歌聲','靜音'][this.mode]}
 zone(z){this.z=z;if(!this.c)return;const t=this.c.currentTime,s={street:.12,sea:.42,arcade:.05,vein:.03}[z]||.01;this.sea.gain.setTargetAtTime(s,t,1);this.wv.gain.setTargetAtTime(s*.55,t,1);this.air.gain.setTargetAtTime(z=='street'?.05:.32,t,1)}
 tone(f,g,a,d,ty='sine',f2){if(!this.c||this.mode==2)return;const c=this.c,o=c.createOscillator(),q=c.createGain(),t=c.currentTime;o.type=ty;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+a+d*.5);q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(g,t+a);q.gain.exponentialRampToValueAtTime(1e-4,t+a+d);o.connect(q);q.connect(this.rv);q.connect(this.m);o.start(t);o.stop(t+a+d+.1)}
 tick(){clearTimeout(this.tm);if(!document.hidden){if(this.z=='street'){if(Math.random()<.6)for(let i=0;i<5;i++)setTimeout(()=>this.tone(4300+Math.random()*260,.004,.012,.05),i*62)}else if(['mine','vein','sea','gorge','lantern'].includes(this.z)&&Math.random()<.7){const f=900+Math.random()*900;this.tone(f,.018,.004,.16,'sine',f*1.7)}}this.tm=setTimeout(()=>this.tick(),1400+Math.random()*2600)}
 step(){if(!this.c||this.mode==2)return;const c=this.c,t=c.currentTime,s=c.createBufferSource();s.buffer=this.nb;const f=c.createBiquadFilter(),g=c.createGain();const w={hall:[1300,.05],arcade:[1400,.05],street:[1100,.045]}[this.z]||[700,.055];f.type='bandpass';f.frequency.value=w[0]*(.85+Math.random()*.3);g.gain.setValueAtTime(w[1],t);g.gain.exponentialRampToValueAtTime(1e-4,t+.09);s.connect(f).connect(g);g.connect(this.m);g.connect(this.rv);s.start(t,Math.random()*.8,.12)}
 open(){[294,370,440,587,740].forEach((f,i)=>setTimeout(()=>this.tone(f,.03,.02,2.4,'triangle'),i*130))}
 paw(){this.tone(420,.03,.01,.10,'sine',620)}
 meow(opts={}){
  const{soft=false,kind=null,onPlay=null,force=false}=opts;
  const now=performance.now();
  if(!force&&(now-this._lastMeow<650||now<this._meowUntil))return false;
  // 4 種溫柔貓叫輪替（0: 可愛短喵, 1: 撒嬌捲舌咪嚕, 2: 溫暖長喵嗚, 3: 輕柔小聲嗯喵）
  let k=kind;
  if(k==null){
   const pool=soft?[0,1,3]:[0,1,2];
   do{k=pool[Math.random()*pool.length|0]}while(pool.length>1&&k===this._lastKind);
  }
  this._lastKind=k;
  const PRESETS=[
   {dur:.46,gain:.115,vib:5.5,vibD:12,pitch:[[0,520],[.08,740],[.24,780],[.44,560]],f1:[[0,780],[.14,1550],[.44,920]],f2:[[0,1850],[.16,2550],[.44,1700]]},
   {dur:.38,gain:.105,vib:24,vibD:28,pitch:[[0,460],[.09,620],[.22,820],[.36,740]],f1:[[0,680],[.18,1680],[.36,1280]],f2:[[0,1750],[.20,2680],[.36,2100]]},
   {dur:.66,gain:.110,vib:5.0,vibD:10,pitch:[[0,430],[.12,640],[.34,695],[.52,540],[.64,415]],f1:[[0,720],[.20,1480],[.45,1120],[.64,760]],f2:[[0,1650],[.22,2350],[.64,1520]]},
   {dur:.34,gain:.072,vib:14,vibD:15,pitch:[[0,490],[.10,660],[.24,620],[.33,500]],f1:[[0,660],[.14,1280],[.33,820]],f2:[[0,1600],[.16,2150],[.33,1450]]}
  ];
  const P=PRESETS[k%PRESETS.length];
  this._lastMeow=now;this._meowUntil=now+P.dur*1000+140;
  // 靜音或頁面隱藏時絕不出聲，但仍回呼嘴巴動畫（僅互動觸發）
  if(this.mode==2||document.hidden){if(!soft)onPlay?.(P.dur,k);return!soft}
  if(!this.c){if(soft)return false;this.start()}
  const c=this.c;if(!c)return false;
  const playNow=()=>{
   if(this.mode==2||document.hidden)return;
   const t=c.currentTime+.015,p=.95+Math.random()*.10;
   // 單聲道保護：若尚有前一次叫聲殘留，平順淡出
   for(const n of this._meowNodes){try{n.gain.cancelScheduledValues(t);n.gain.setTargetAtTime(0,t,.02)}catch{}}
   this._meowNodes=[];
   const o1=c.createOscillator(),o2=c.createOscillator(),lfo=c.createOscillator(),lfoG=c.createGain();
   const b1=c.createBiquadFilter(),b2=c.createBiquadFilter(),lp=c.createBiquadFilter();
   const g1=c.createGain(),g2=c.createGain(),env=c.createGain();
   o1.type='triangle';o2.type='sawtooth';g1.gain.value=.72;g2.gain.value=.24;
   lfo.frequency.value=P.vib;lfoG.gain.value=P.vibD;lfo.connect(lfoG);lfoG.connect(o1.frequency);lfoG.connect(o2.frequency);
   for(const[a,b]of P.pitch){
    if(!a){o1.frequency.setValueAtTime(b*p,t);o2.frequency.setValueAtTime(b*p,t)}
    else{o1.frequency.linearRampToValueAtTime(b*p,t+a);o2.frequency.linearRampToValueAtTime(b*p,t+a)}
   }
   b1.type='bandpass';b1.Q.value=2.6;b2.type='bandpass';b2.Q.value=3.2;
   for(const[a,b]of P.f1)a?b1.frequency.linearRampToValueAtTime(b,t+a):b1.frequency.setValueAtTime(b,t);
   for(const[a,b]of P.f2)a?b2.frequency.linearRampToValueAtTime(b,t+a):b2.frequency.setValueAtTime(b,t);
   lp.type='lowpass';lp.frequency.value=soft?2200:3400;
   const peak=P.gain*(soft?.52:1);
   env.gain.setValueAtTime(.0001,t);
   env.gain.linearRampToValueAtTime(peak,t+P.dur*.18);
   env.gain.setValueAtTime(peak*.92,t+P.dur*.58);
   env.gain.exponentialRampToValueAtTime(.0001,t+P.dur);
   o1.connect(g1);o2.connect(g2);g1.connect(b1);g1.connect(b2);g2.connect(b1);g2.connect(b2);
   b1.connect(lp);b2.connect(lp);lp.connect(env);env.connect(this.m);env.connect(this.rv);
   this._meowNodes.push(env);
   o1.start(t);o2.start(t);lfo.start(t);
   const stopT=t+P.dur+.06;o1.stop(stopT);o2.stop(stopT);lfo.stop(stopT);
   onPlay?.(P.dur,k);
  };
  if(c.state==='suspended'){
   if(soft)return false; // 環境偶爾輕叫不強制解鎖
   c.resume().then(playNow).catch(()=>{});
  }else playNow();
  return true;
 }
}
