import * as T from '../lib/three.module.min.js';
import {whale} from './whale.js';
import {U} from './common.js';
import {surface} from './surface.js';
import {fish,jellies,column,seabed,bubbles,snow} from './life.js';
import {music} from './music.js';
import {reader} from './reader.js';

const $=q=>document.querySelector(q),mobile=matchMedia('(pointer:coarse)').matches;
const motion=matchMedia('(prefers-reduced-motion:reduce)');
const {UI,WORKS,GLYPH}=window;
// 每一站的深度（公尺）
const DEPTH=[-1.3,-10,-21,-32,-43,-54,-67.6];

/* ---------- 文字與語言 ---------- */
let lang;try{lang=localStorage.getItem('deep-lang')}catch{}
if(!['zh','en'].includes(lang))lang=/^zh/i.test(navigator.language)?'zh':'en';
const song=music($('#snd'),()=>UI[lang]);
const el=(t,o={},...c)=>{const e=Object.assign(document.createElement(t),o);e.append(...c);return e};
function write(){const u=UI[lang],m=$('#m');document.documentElement.lang=lang=='zh'?'zh-Hant':'en';document.title=u.title;
 const y=scrollY;m.replaceChildren(...WORKS.map((w,i)=>{const d=w[lang],s=el('section',{className:w.end?'last':''},el(i?'h2':'h1',{textContent:d.t}));
  if(d.m)s.append(el('div',{className:'med',textContent:d.m}));s.append(el('p',{textContent:d.p}));if(d.n)s.append(el('div',{className:'note',textContent:d.n}));
  if(w.url){
   const link=el('a',{className:'go',href:w.url,target:'_blank',rel:'noopener',textContent:u.go});
   link.setAttribute('aria-label',u.go+' — '+d.t);
   link.onclick=e=>read.open(e,w.url,d.t);
   s.append(link);
  }
  if(w.end)s.append(el('button',{className:'go',textContent:u.up,onclick:()=>{
   const title=m.querySelector('h1');
   title.tabIndex=-1;
   title.focus({preventScroll:true});
   scrollTo({top:0,behavior:motion.matches?'auto':'smooth'});
  }}));
  return s
 }));
 scrollTo(0,y);
 $('#sta').textContent=u.sta;$('#sta').setAttribute('aria-label',u.staAria);
 $('#lang').textContent=u.other;
 $('#lang').lang=lang==='zh'?'en':'zh-Hant';
 $('#lang').setAttribute('aria-label',u.otherAria);
 song.update();
}

let refresh;
// 作品在展覽裡打開，左上角可回到深海
const read=reader($('#read'),()=>UI[lang],on=>{song.hold(on);paused=on;if(!on)wake?.()});
let paused=false,wake;
$('#lang').onclick=()=>{
 lang=lang==='zh'?'en':'zh';
 try{localStorage.setItem('deep-lang',lang)}catch{}
 write();
 refresh?.();
};
write();

/* ---------- 場景 ---------- */
const cv=$('#c');
let stopped=false;
function fallback(){
 stopped=true;
 refresh=null;
 document.documentElement.classList.add('static');
}
let revive;
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()});
// 手機從背景回來時，瀏覽器常會把繪圖環境還回來，這時恢復 3D
cv.addEventListener('webglcontextrestored',()=>revive?.());
try{start()}catch(error){fallback();console.warn(error)}

function start(){
const r=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
r.outputColorSpace=T.LinearSRGBColorSpace;r.toneMapping=T.NoToneMapping;   // 各著色器自己輸出顯示色
let pr=Math.min(devicePixelRatio||1,mobile?1.8:1.75);
const scene=new T.Scene(),cam=new T.PerspectiveCamera(50,1,.1,900);

// 字的圖集：8×8 格；換語言時整張重畫，鯨魚和光柱一起換字
const ac=document.createElement('canvas');ac.width=ac.height=1024;const atlas=new T.CanvasTexture(ac);atlas.flipY=false;atlas.generateMipmaps=true;atlas.minFilter=T.LinearMipmapLinearFilter;U.atlas.value=atlas;
function glyphs(){const g=ac.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,1024,1024);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';const s=[...GLYPH[lang]];g.font=lang=='zh'?'700 98px "Noto Serif TC","Songti TC",serif':'600 126px "Cormorant Garamond",Georgia,serif';
 for(let i=0;i<64;i++)g.fillText(s[i%s.length],(i%8)*128+64,(i>>3)*128+66);atlas.needsUpdate=true}

const sf=surface(scene),W=whale(mobile),F=fish(mobile),J=jellies(),C=column(mobile),S=seabed(),B=bubbles(WORKS,DEPTH,W.mini,()=>motion.matches),P=snow(mobile);
scene.add(W.g,F,J,C,S.g,B.g,P);

let wide=false;
let width,height;
function resize(){
 const w=cv.clientWidth,h=cv.clientHeight;
 if(!w||!h)return;
 width=w;height=h;
 wide=w>=800||w>h;
 r.setPixelRatio(pr);
 r.setSize(w,h,false);
 cam.aspect=w/h;
 cam.fov=w<h?52:44;
 cam.updateProjectionMatrix();
 U.px.value=h*pr/(2*Math.tan(cam.fov*Math.PI/360));
 fit();
 sf.layout(w,h);
}
// 直式時，每顆氣泡依該站文字上緣的實際位置決定大小，任何語言都不壓字
function fit(){
 const k=innerHeight/height||1;
 B.layout(wide,cam,height,[...$('#m').children].map(x=>(x.firstElementChild.offsetTop-x.offsetTop)*Math.min(1,k)));
}
function checkSize(){
 if(!stopped && (width!==cv.clientWidth||height!==cv.clientHeight))resize();
}
addEventListener('resize',checkSize);
window.visualViewport?.addEventListener('resize',checkSize);

// Safari 工具列伸縮時，畫布高度和每站的 svh 不一定相等。
function station(){
 const sections=$('#m').children;
 const y=Math.max(0,scrollY);
 if(y>=document.documentElement.scrollHeight-innerHeight-1)return sections.length-1;
 for(let i=1;i<sections.length;i++){
  const next=sections[i].offsetTop;
  if(y<next){
   const prev=sections[i-1].offsetTop;
   // 放大文字後，一站可能超過一個視窗，讀完之前保持該站。
   const span=Math.min(next-prev,innerHeight);
   return i-1+Math.max(0,1-(next-y)/span);
  }
 }
 return sections.length-1;
}
let s=0,look=0,lookT=0,px=null,pulse=9;
const depthAt=x=>{const i=Math.min(DEPTH.length-2,Math.floor(x)),f=Math.min(1,x-i);return DEPTH[i]+(DEPTH[i+1]-DEPTH[i])*(f*f*(3-2*f)*.6+f*.4)};
addEventListener('pointermove',e=>{if(e.pointerType=='mouse')lookT=(e.clientX/innerWidth-.5)*-.16;else if(px!=null){lookT=Math.max(-.5,Math.min(.5,lookT+(e.clientX-px)*.0022));px=e.clientX}});
addEventListener('pointerdown',e=>{px=e.clientX;if(!e.target.closest('a,button'))pulse=0});for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{px=null;if(e.pointerType!='mouse')lookT*=.35});
addEventListener('keydown',e=>{
 if(stopped||paused||e.altKey||e.ctrlKey||e.metaKey||e.target.closest?.('a,button'))return;
 const d={ArrowDown:1,PageDown:1,' ':e.shiftKey?-1:1,ArrowUp:-1,PageUp:-1}[e.key];
 if(!d)return;
 const sections=$('#m').children,index=Math.round(station());
 if(sections[index].offsetHeight>innerHeight+1)return;
 const target=sections[index+d];
 if(!target||target.offsetHeight>innerHeight+1)return;
 e.preventDefault();
 target.scrollIntoView({behavior:motion.matches?'auto':'smooth'});
});

let last=0,slow=0;const floor=mobile?1.1:.7;
// real 為實際經過時間：畫面跑得慢時，捲動仍跟得上手指（Antigravity）
function step(dt,real=dt){
 const calm=motion.matches;
 const want=station();
 if(calm){dt=real=0;s=want;look=lookT=0;pulse=9}
 const t=U.t.value+=dt;
 s+=(want-s)*(1-Math.exp(-real*3.8));if(Math.abs(want-s)<.002)s=want;look+=(lookT-look)*(1-Math.exp(-real*4));pulse+=dt;U.pulse.value=pulse;
 const y=depthAt(s),end=Math.max(0,Math.min(1,s-5));
 cam.position.set(Math.sin(t*.21)*.12,y+Math.sin(t*.5)*.07,0);cam.rotation.set(-.02-end*(wide?.13:.34)+Math.sin(t*.33)*.006-Math.max(0,1-Math.abs(s-.45)*3)*.22,look+(wide?end*.19:0),Math.sin(t*.27)*.006,'YXZ');
 U.cy.value=cam.position.y;U.end.value=end;
 const above=sf.tick(cam,s,look);W.tick(t,dt,cam,s,wide);W.g.visible=P.visible=!above;F.visible=s>.3&&s<4.6;J.visible=s>2.6;S.g.visible=s>4.2;C.visible=s>.1;B.tick(t,s,cam);P.position.set(0,0,0);
 const secs=$('#m').children;for(let i=0;i<secs.length;i++)secs[i].classList.toggle('on',Math.abs(s-i)<.42);
 $('#bar i').style.top=s/(WORKS.length-1)*100+'%';
 const label=s<.4?(s<.2?UI[lang][mobile?'hint':'hintD']:UI[lang].sea):`${Math.round(-y)} m`;
 if($('#dep').textContent!==label){$('#dep').textContent=label;$('#dep').classList.toggle('hint',s<.2)}
 song.depth(s,end);
 r.render(scene,cam)
}
function loop(now){
 if(stopped||paused||document.hidden)return;
 const ms=now-last,dt=Math.min(.05,ms/1000||.016),real=Math.min(.4,ms/1000||.016);
 // 跑不動時自動降低解析度。門檻 42 毫秒，避開 iPhone 省電模式的每秒 30 張；手機最低 1.1，避免變糊
 if(ms>42)slow+=Math.min(4,1+Math.floor((ms-42)/40));else slow=Math.max(0,slow-.5);
 if(slow>30&&pr>floor){pr=Math.max(floor,pr*.84);slow=0;resize()}
 last=now;step(dt,real);frame=requestAnimationFrame(loop)
}
let frame;
function resume(){
 cancelAnimationFrame(frame);
 if(stopped||paused||document.hidden)return;
 checkSize();
 frame=requestAnimationFrame(n=>{last=n;loop(n)});
}
wake=resume;
document.addEventListener('visibilitychange',resume);
addEventListener('pageshow',resume);
refresh=()=>{
 pulse=0;
 fit();
 document.fonts?.ready.then(fit);
 glyphs();
 document.fonts?.load(lang==='zh'?'700 98px "Noto Serif TC"':'600 126px "Cormorant Garamond"',GLYPH[lang]).then(glyphs,()=>{});
};
const redo=refresh;
revive=()=>{stopped=false;refresh=redo;document.documentElement.classList.remove('static');width=0;resize();redo();resume()};
resize();
refresh();
pulse=9;
r.compile(scene,cam);
step(.016);
Promise.race([sf.ready,new Promise(f=>setTimeout(f,5000))]).then(()=>$('#veil').style.opacity=0);
resume();
window.__d={step,U,W,B,cam,scene,set:x=>{s=x},r};
}
