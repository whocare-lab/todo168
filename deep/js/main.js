import * as T from '../lib/three.module.min.js';
import {whale} from './whale.js';
import {NOISE,WATER,U} from './common.js';
import {surface} from './surface.js';
import {fish,jellies,column,seabed,bubbles,snow} from './life.js';

const $=q=>document.querySelector(q),mobile=matchMedia('(pointer:coarse)').matches,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const {UI,WORKS,GLYPH}=window;
// 每一站的深度（公尺）
const DEPTH=[-1.3,-10,-21,-32,-43,-54,-67.6];

/* ---------- 文字與語言 ---------- */
let lang;try{lang=localStorage.getItem('deep-lang')}catch{}
if(!lang)lang=/^zh/i.test(navigator.language)?'zh':'en';
const el=(t,o={},...c)=>{const e=Object.assign(document.createElement(t),o);e.append(...c);return e};
function write(){const u=UI[lang],m=$('#m');document.documentElement.lang=lang=='zh'?'zh-Hant':'en';document.title=u.title;
 const y=scrollY;m.replaceChildren(...WORKS.map((w,i)=>{const d=w[lang],s=el('section',{className:w.end?'last':''},el(i?'h2':'h1',{textContent:d.t}));
  if(d.m)s.append(el('div',{className:'med',textContent:d.m}));s.append(el('p',{textContent:d.p}));if(d.n)s.append(el('div',{className:'note',textContent:d.n}));
  if(w.url)s.append(el('a',{className:'go',href:w.url,target:'_blank',rel:'noopener',textContent:u.go}));
  if(w.end)s.append(el('button',{className:'go',textContent:u.up,onclick:()=>scrollTo({top:0,behavior:calm?'auto':'smooth'})}));return s}));
 scrollTo(0,y);$('#lang').textContent=u.other;$('#lang').setAttribute('aria-label',u.otherAria);$('#snd').textContent=song.on?u.mute:u.snd}

/* ---------- 音樂：越深越悶，到了光的旁邊又亮回來 ---------- */
const song={on:false};
$('#snd').onclick=async()=>{try{if(!song.a){song.a=new Audio('snd/song.mp3');song.a.loop=true;const c=song.c=new AudioContext(),f=song.f=c.createBiquadFilter(),g=song.g=c.createGain();f.type='lowpass';f.frequency.value=16000;g.gain.value=.55;c.createMediaElementSource(song.a).connect(f).connect(g).connect(c.destination)}
  song.c.resume();if(song.on)song.a.pause();else await song.a.play();song.on=!song.on}catch(e){console.warn(e)}
 $('#snd').textContent=UI[lang][song.on?'mute':'snd'];$('#snd').setAttribute('aria-pressed',song.on)};
document.addEventListener('visibilitychange',()=>{if(song.on)document.hidden?song.a.pause():song.a.play()});

/* ---------- 場景 ---------- */
const cv=$('#c');let r;
try{r=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'})}catch(e){write();$('#veil').style.opacity=.55;for(const s of document.querySelectorAll('section'))s.classList.add('on');throw e}
r.outputColorSpace=T.LinearSRGBColorSpace;r.toneMapping=T.NoToneMapping;   // 各著色器自己輸出顯示色
let pr=Math.min(devicePixelRatio||1,mobile?1.8:1.75);
const scene=new T.Scene(),cam=new T.PerspectiveCamera(50,1,.1,900);

// 字的圖集：8×8 格；換語言時整張重畫，鯨魚和光柱一起換字
const ac=document.createElement('canvas');ac.width=ac.height=1024;const atlas=new T.CanvasTexture(ac);atlas.flipY=false;atlas.generateMipmaps=true;atlas.minFilter=T.LinearMipmapLinearFilter;U.atlas.value=atlas;
function glyphs(){const g=ac.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,1024,1024);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';const s=[...GLYPH[lang]];g.font=lang=='zh'?'700 98px "Noto Serif TC","Songti TC",serif':'600 126px "Cormorant Garamond",Georgia,serif';
 for(let i=0;i<64;i++)g.fillText(s[i%s.length],(i%8)*128+64,(i>>3)*128+66);atlas.needsUpdate=true}

const sf=surface(scene),W=whale(mobile),F=fish(mobile),J=jellies(),C=column(mobile),S=seabed(),B=bubbles(WORKS,DEPTH),P=snow(mobile);
scene.add(W.g,F,J,C,S.g,B.g,P);

let wide=false;
function resize(){const w=innerWidth,h=innerHeight;wide=w>=800||w>h;r.setPixelRatio(pr);r.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?52:44;cam.updateProjectionMatrix();U.px.value=h*pr/(2*Math.tan(cam.fov*Math.PI/360));B.layout(wide,cam);sf.layout(w,h)}
let ow=0;addEventListener('resize',()=>{if(innerWidth!=ow||!mobile){ow=innerWidth;resize()}});

let s=0,look=0,lookT=0,px=null,pulse=9;
const depthAt=x=>{const i=Math.min(DEPTH.length-2,Math.floor(x)),f=Math.min(1,x-i);return DEPTH[i]+(DEPTH[i+1]-DEPTH[i])*(f*f*(3-2*f)*.6+f*.4)};
addEventListener('pointermove',e=>{if(e.pointerType=='mouse')lookT=(e.clientX/innerWidth-.5)*-.16;else if(px!=null){lookT=Math.max(-.5,Math.min(.5,lookT+(e.clientX-px)*.0022));px=e.clientX}});
addEventListener('pointerdown',e=>{px=e.clientX;if(!e.target.closest('a,button'))pulse=0});for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{px=null;if(e.pointerType!='mouse')lookT*=.35});
addEventListener('keydown',e=>{const d={ArrowDown:1,PageDown:1,' ':1,ArrowUp:-1,PageUp:-1}[e.key];if(d&&!e.target.closest?.('a,button')){e.preventDefault();scrollTo({top:Math.round(s+d)*innerHeight,behavior:calm?'auto':'smooth'})}});

let last=0,slow=0,secH=1;
function step(dt,realDt=dt){const t=U.t.value+=dt*(calm?.25:1);
 const want=Math.max(0,Math.min(WORKS.length-1,scrollY/secH));s+=(want-s)*(1-Math.exp(-realDt*4.2));if(Math.abs(want-s)<.002)s=want;look+=(lookT-look)*(1-Math.exp(-realDt*4));pulse+=dt;U.pulse.value=pulse;
 const y=depthAt(s),end=Math.max(0,Math.min(1,s-5));
 cam.position.set(Math.sin(t*.21)*.12,y+Math.sin(t*.5)*.07,0);cam.rotation.set(-.02-end*(wide?.13:.34)+Math.sin(t*.33)*.006-Math.max(0,1-Math.abs(s-.45)*3)*.22,look+(wide?end*.19:0),Math.sin(t*.27)*.006,'YXZ');
 U.cy.value=cam.position.y;U.end.value=end;
 const above=sf.tick(cam,s,look);W.tick(t,dt,cam,s,wide);W.g.visible=P.visible=!above;F.visible=s>.3&&s<4.6;J.visible=s>2.6;S.g.visible=s>4.2;C.visible=s>.1;B.tick(t,s,cam);P.position.set(0,0,0);
 const secs=$('#m').children;for(let i=0;i<secs.length;i++)secs[i].classList.toggle('on',Math.abs(s-i)<.42);
 $('#bar i').style.top=s/(WORKS.length-1)*100+'%';$('#dep').textContent=s<.4?(s<.2?UI[lang][mobile?'hint':'hintD']:UI[lang].sea):`${Math.round(-y)} m`;
 if(song.f)song.f.frequency.value=16000*Math.pow(.22,Math.min(1,s/4))*(1+end*3.5);
 r.render(scene,cam)}
function loop(now){const rawMs=now-last;const dt=Math.min(.05,rawMs/1000||.016);const realDt=Math.min(.4,rawMs/1000||.016);
 // 跑不動時自動降低解析度
 if(rawMs>34)slow+=Math.min(6,1+Math.floor((rawMs-34)/30));else slow=Math.max(0,slow-.5);if(slow>18&&pr>.55){pr=Math.max(.55,pr*.82);slow=0;resize()}
 last=now;step(dt,realDt);requestAnimationFrame(loop)}

$('#lang').onclick=()=>{lang=lang=='zh'?'en':'zh';try{localStorage.setItem('deep-lang',lang)}catch{}write();pulse=0;const f=()=>glyphs();(document.fonts?.load(lang=='zh'?'700 98px "Noto Serif TC"':'600 126px "Cormorant Garamond"',GLYPH[lang])||Promise.resolve()).then(f,f)};
write();ow=innerWidth;resize();
const meas=()=>secH=$('#m').firstElementChild.getBoundingClientRect().height||innerHeight;meas();addEventListener('resize',meas);
glyphs();document.fonts?.load(lang=='zh'?'700 98px "Noto Serif TC"':'600 126px "Cormorant Garamond"',GLYPH[lang]).then(glyphs,()=>{});
r.compile(scene,cam);step(.016);Promise.race([sf.ready,new Promise(f=>setTimeout(f,5000))]).then(()=>$('#veil').style.opacity=0);requestAnimationFrame(n=>{last=n;loop(n)});
window.__d={step,U,W,B,cam,scene,set:x=>{s=x},r};
