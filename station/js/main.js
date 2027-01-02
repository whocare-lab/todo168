'use strict';{
const $=q=>document.querySelector(q),R=document.documentElement,mobile=matchMedia('(pointer:coarse)').matches,calm=matchMedia('(prefers-reduced-motion:reduce)');
const {UI,LINES}=window;let lang;try{lang=localStorage.getItem('deep-lang')}catch{}if(!['zh','en'].includes(lang))lang=/^zh/i.test(navigator.language)?'zh':'en';
const el=(t,o={},...c)=>{const e=Object.assign(document.createElement(t),o);e.append(...c);return e};
/* ---- 票 ---- */
function write(){const u=UI[lang];R.lang=lang=='zh'?'zh-Hant':'en';document.title=u.title;$('h1').textContent=u.title;$('#home').textContent=u.home;$('#isles').textContent=u.isles;$('#line').textContent=u.line;$('#lang').textContent=u.other;$('#lang').setAttribute('aria-label',u.otherAria);$('#snd').textContent=u[song.on?'mute':'snd'];$('nav').setAttribute('aria-label',u.nav);
 const n=new Date,d=[n.getFullYear(),n.getMonth()+1,n.getDate()].map(x=>String(x).padStart(2,'0')).join('.');
 $('nav').replaceChildren(...LINES.map(l=>{const x=l[lang],a=el('a',{className:'t',href:l.url},el('span',{className:'p'},el('span',{className:'r'},el('span',{textContent:(l.dir<0?'◀ ':'')+x.to+(l.dir>0?' ▶':'')}),el('span',{textContent:u.one})),el('span',{className:'n',textContent:x.t,lang:/[\u4e00-\u9fff]/.test(x.t)?'zh-Hant':'en'}),el('span',{className:'d',textContent:x.d}),el('span',{className:'f'},el('span',{textContent:d}),el('b',{textContent:u.go}))));a.onclick=e=>board(e,a,l);return a}))}
/* ---- 音樂 ---- */
const song={on:false};$('#snd').onclick=async()=>{try{song.a??=Object.assign(new Audio('snd/song.mp3'),{loop:true,volume:.6});if(song.on)song.a.pause();else await song.a.play();song.on=!song.on}catch{}$('#snd').textContent=UI[lang][song.on?'mute':'snd'];$('#snd').setAttribute('aria-pressed',song.on)};
document.addEventListener('visibilitychange',()=>{if(song.on)document.hidden?song.a.pause():song.a.play().catch(()=>{})});
$('#lang').onclick=()=>{lang=lang=='zh'?'en':'zh';try{localStorage.setItem('deep-lang',lang)}catch{}write()};
/* ---- 畫面：天海、海側月台、列車、前景 ---- */
const IW=2800,IH=1400,TW=2458,TH=640,HZ=.54,cv=$('#sky'),sky=Sky(cv);let W,H,sc,max,k=1,K=Math.min(devicePixelRatio||1,mobile?1.5:1.25);
function size(){W=innerWidth;H=innerHeight;sc=Math.max(H/IH*1.0,W/IW*1.06);max=(IW*sc-W)/2;
 for(const i of['back','front','lit']){$('#'+i).style.width=IW*sc+'px'}$('#train').style.width=TW*sc+'px';cv.width=W*K|0;cv.height=H*K|0;$('#line').style.top=Math.max(62,oy()+IH*sc*(W<800?.142:.135))+'px'}
const oy=()=>(H-IH*sc)*.5;
let pan=calm.matches?0:-.8,to=0,intro=1,px=null,vx=0,tx=3,run=null,t=20;
const put=(i,x,y)=>$('#'+i).style.transform=`translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`;
function draw(){const x=(W-IW*sc)/2,y=oy(),p=pan*max;put('front',x-p,y);put('lit',x-p,y);put('back',x-p*.93,y);
 // 列車在第二股道，比前景慢一點點；y 由車廂正中央高度換算
 put('train',x-p*.955+(IW-TW)/2*sc+tx*IW*sc,y+(IH*(.5+.04)+.75*IW/18-TH/2)*sc+(run?Math.sin(t*31)*.35*Math.min(1,Math.abs(run.v)*2.4):0));$('#train').style.visibility=Math.abs(tx)>1.4?'hidden':'visible';
 sky?.draw(t,x-p*.86,y+HZ*IH*sc,IW*sc,pan,K)}
addEventListener('pointerdown',e=>{if(e.target.closest('a,button'))return;px=e.clientX;vx=0;intro=0});
addEventListener('pointermove',e=>{if(px==null){if(e.pointerType=='mouse'&&!run&&t>24)to=(e.clientX/W-.5)*1.5;return}const d=e.clientX-px;px=e.clientX;to-=d/Math.max(max,60);vx=d;to=Math.max(-1,Math.min(1,to))});
for(const n of['pointerup','pointercancel'])addEventListener(n,()=>{if(px!=null)to=Math.max(-1,Math.min(1,to-vx*5/Math.max(max,60)));px=null});
addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d&&!run)to=Math.max(-1,Math.min(1,to+d*.25))});
/* ---- 剪票、進站、上車 ---- */
function board(e,a,l){if(e.metaKey||e.ctrlKey||e.shiftKey||calm.matches)return;e.preventDefault();if(run){leave(l);return}
 a.classList.add('on');$('#say').textContent=l[lang].say;to=0;run={l,s:0,from:-l.dir*1.25,v:0};navigator.vibrate?.(18);setTimeout(()=>R.classList.add('in'),420)}
function leave(l){if(run.done)return;run.done=1;R.classList.add('go');setTimeout(()=>{const pre=/claude/.test(location.hostname);if(pre){reset();return}location.href=l.url},950)}
function reset(){run=null;tx=3;R.classList.remove('in','go');write()}
addEventListener('pageshow',e=>{if(e.persisted)reset()});
addEventListener('pointerdown',()=>{if(run&&run.s>1)leave(run.l)});
let last=0,slow=0;
function step(dt){t+=calm.matches?0:dt;pan+=(to-pan)*(1-Math.exp(-dt*(intro?1.1:5)));
 if(run){run.s+=dt;const D=3.1,u=Math.min(1,Math.max(0,(run.s-.35)/D)),q=1-(1-u)**3,o=tx;tx=run.from*(1-q);run.v=(tx-o)/Math.max(dt,.001);if(run.s>D+1.25)leave(run.l)}
 draw()}
function loop(n){if(document.hidden)return;const ms=n-last;last=n;if(ms>42)slow++;else slow=Math.max(0,slow-.5);if(slow>30&&K>.6){K*=.8;slow=0;size()}step(Math.min(.05,ms/1000||.016));requestAnimationFrame(loop)}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)requestAnimationFrame(n=>{last=n;loop(n)})});
addEventListener('resize',()=>{if(innerWidth!=W||!mobile||Math.abs(innerHeight-H)>1)size()});
write();size();
const pics=['back','front'].map(i=>{$('#'+i).src=`img/${i}.webp`;return $('#'+i).decode().catch(()=>{})});
Promise.race([Promise.all(pics),new Promise(f=>setTimeout(f,9000))]).then(()=>{$('#veil').style.opacity=0;$('#train').src='img/train.webp';$('#lit').src='img/lit.webp'});
requestAnimationFrame(n=>{last=n;loop(n)});
window.__s={set:o=>{if(o.pan!=null)pan=to=o.pan;if(o.tx!=null)tx=o.tx},step,run:()=>run};
}
