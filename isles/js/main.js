import * as T from 'three';
import{UI,ISLES}from './text.js?v=5';
import{makeWorld}from './world.js?v=6';
import{glow}from './glow.js?v=1';
const $=q=>document.querySelector(q),R=document.documentElement,mobile=matchMedia('(pointer:coarse)').matches,calm=matchMedia('(prefers-reduced-motion:reduce)').matches,port=innerWidth/innerHeight<.9;
let lang;try{lang=localStorage.getItem('deep-lang')}catch{}if(!['zh','en'].includes(lang))lang=/^zh/i.test(navigator.language)?'zh':'en';
/* 到訪紀錄：只存在讀者自己的手機裡 */
const KEY='isles-lit',been=()=>{try{const a=JSON.parse(localStorage.getItem(KEY));return Array.isArray(a)?ISLES.filter(q=>a.includes(q.id)).map(q=>q.id):[]}catch{return[]}};let lit=been();
function light(id){if(!lit.includes(id)){lit=[...been(),id];try{localStorage.setItem(KEY,JSON.stringify(lit))}catch{}}}
let sel=null,ride=null,inside=!/claude/.test(location.hostname);const el=(t,o={},...c)=>{const e=Object.assign(document.createElement(t),o);e.append(...c);return e};
/* ---- 文字與標籤 ---- */
const tags=ISLES.map((q,i)=>{const b=el('button',{className:'tag'+(q.url?'':' soon')});b.onclick=()=>pick(i);$('#tags').append(b);return b}),hub=el('a',{className:'tag hub',href:'/station/'});$('#tags').append(hub);
function write(){const u=UI[lang];R.lang=lang=='zh'?'zh-Hant':'en';document.title=u.title;$('h1').textContent=u.title;$('#head p').textContent=u.line;$('#home').textContent=u.home;$('#lang').textContent=u.other;$('#lang').setAttribute('aria-label',u.otherAria);$('#snd').textContent=u[song.on?'mute':'snd'];$('#map').textContent=u.map;hub.textContent=u.sta;ISLES.forEach((q,i)=>{tags[i].replaceChildren(el('small',{textContent:q[lang].p}),el('b',{textContent:q[lang].t}));tags[i].w=null;const on=lit.includes(q.id);tags[i].classList.toggle('lit',on);tags[i].setAttribute('aria-label',[q[lang].t,q[lang].p,on&&u.been].filter(Boolean).join(lang=='zh'?'，':', '))});hub.w=null;{const m=ISLES.filter(q=>q.url).length;$('#guide').textContent=lit.length?u.lit(lit.length,m):u.guide}if(sel!=null)card()}
function card(){const q=ISLES[sel],x=q[lang],u=UI[lang],g=$('#go');$('#by').textContent=q.url?`${x.p}・${u.by[q.by]}`:x.p;if(lang=='en'&&q.url)$('#by').textContent=`${x.p}, ${u.by[q.by].toLowerCase()}`;$('#name').textContent=x.t;$('#txt').textContent=x.d;g.textContent=q.url?u.go[q.by]:u.wait;g.disabled=!q.url}
/* ---- 音樂 ---- */
const song={on:false};async function play(v){try{song.a??=Object.assign(new Audio('../home/song-fly.mp3'),{loop:true,volume:.5});if(v)await song.a.play();else song.a.pause();song.on=v}catch{}$('#snd').textContent=UI[lang][song.on?'mute':'snd'];$('#snd').setAttribute('aria-pressed',song.on)}
$('#snd').onclick=()=>play(!song.on);document.addEventListener('visibilitychange',()=>{if(song.on)document.hidden?song.a.pause():song.a.play().catch(()=>{})});
$('#lang').onclick=()=>{lang=lang=='zh'?'en':'zh';try{localStorage.setItem('deep-lang',lang)}catch{}write()};
/* ---- 選島、出發、抵達 ---- */
function pick(i){if(ride)return;sel=i;card();$('#card').classList.remove('off');$('#card').inert=false;R.classList.add('near');try{history.replaceState(history.state,'','#'+ISLES[i].id)}catch{}}
function whole(){sel=null;$('#card').classList.add('off');$('#card').inert=true;R.classList.remove('near');try{history.replaceState(history.state,'',location.pathname)}catch{}}
$('#map').onclick=whole;
$('#go').onclick=()=>{const q=ISLES[sel];if(!q.url)return;if(calm||!C)return arrive(q);ride={q,s:0};$('#card').classList.add('off');R.classList.add('ride');navigator.vibrate?.(18)};
let frame,pushed;
function arrive(q){light(q.id);if(!q.inside){if(!inside){back();return}location.href=q.url;return}if(!inside){window.open(q.url,'_blank');back();return}
 const u=UI[lang];$('#bar button').textContent=u.back;$('#bar b').textContent=q[lang].t;$('#bar a').textContent=u.out;$('#bar a').href=q.url;frame=el('iframe',{title:q[lang].t,allow:'autoplay; fullscreen',src:q.url});$('#read').append(frame);$('#read').hidden=false;$('main').inert=true;song.was=song.on;if(song.on)play(false);history.pushState({r:1},'');pushed=true}
function back(){ride=null;R.classList.remove('ride','gone');$('#card').classList.remove('off');jump=true}
function close(){if(!frame)return;frame.remove();frame=null;$('#read').hidden=true;$('main').inert=false;back();write();if(song.was)play(true);wake()}
$('#bar button').onclick=()=>pushed?history.back():close();addEventListener('popstate',()=>{pushed=false;close()});
addEventListener('pageshow',e=>{if(e.persisted){lit=been();write();if(ride)back();wake()}});
addEventListener('keydown',e=>{if(frame){if(e.key=='Escape')$('#bar button').click();return}if(ride)return;const n=ISLES.length;if(e.key=='ArrowRight')pick(sel==null?0:(sel+1)%n);if(e.key=='ArrowLeft')pick(sel==null?n-1:(sel+n-1)%n);if(e.key=='Escape')whole()});
write();document.fonts?.ready.then(()=>{for(const e of[...tags,hub])e.w=null});
/* ---- 畫面 ---- */
let r,C,cam,g,K=Math.min(devicePixelRatio||1,mobile?1.6:1.5),W,H,t=0,last=0,slow=0,run=false,jump=true,wake=()=>{},px=null,ox=0,oz=0,vx=0,moved=0,mx=0;
try{r=new T.WebGLRenderer({canvas:$('#c'),antialias:false,powerPreference:'high-performance'})}catch{R.classList.add('flat');$('#veil').style.opacity=0}
if(r){C=makeWorld(mobile,port);g=glow(r,mobile,{th:.62,amt:.26,vig:.42});cam=new T.PerspectiveCamera(port?46:36,1,.5,1200);
 const size=()=>{W=innerWidth;H=innerHeight;r.setPixelRatio(K);r.setSize(W,H,false);g.size(W*K|0,H*K|0);cam.aspect=W/H;cam.updateProjectionMatrix();for(const k in C.lines)C.lines[k].material.uniforms.px.value=K};
 const A=new T.Vector3,B=new T.Vector3,pos=new T.Vector3,look=new T.Vector3,q=new T.Vector3,idle={jiufen:0,guishan:.3,penghu:.5};
 const step=dt=>{t+=calm?0:dt;C.U.t.value=t+30;C.U.on.value=Math.min(1,C.U.on.value+dt/(calm?.01:2.6));C.tick(t);let rate=1.6;
  // 平常各自往返；出發時換成選到的那一條
  const pp=s=>{const u=s%2;const k=u<1?u:2-u;return .02+.96*(k*k*(3-2*k))};if(!ride||ride.q.by!='train')C.pos('hsinchu',pp(t*.022+.1),C.veh.train);if(!ride||ride.q.by!='ship')C.pos('guishan',pp(t*.026+.35),C.veh.ship);if(!ride||ride.q.by!='plane')C.pos('penghu',.05+.9*((t*.035+.5)%1),C.veh.plane);
  if(!ride||ride.q.by!='balloon')C.pos('canto',.10+.8*pp(t*.014+.55),C.veh.balloon);
  if(ride){ride.s+=dt;const air=ride.q.by=='balloon',D=ride.q.by=='plane'?7:air?8.5:6.4,k=Math.min(1,ride.s/D),u=.01+.985*(k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2),m=C.veh[ride.q.by],{p,d}=C.pos(ride.q.id,u,m);if(air){d.y*=.25;d.normalize()}const up=air?5.2:ride.q.by=='plane'?3.4:4.2;A.copy(p).addScaledVector(d,port?(air?-17:-13):air?-15:-11).add(q.set(d.z*3.6,up+2*Math.sin(k*3.14),-d.x*3.6));A.y=Math.max(A.y,2.6);B.copy(p).addScaledVector(d,port?7:6);B.y+=.8;rate=ride.s<1?2.4:4.5;if(k>.86)R.classList.add('gone');if(k>=1&&!ride.done){ride.done=1;setTimeout(()=>{const z=ride?.q;if(z)arrive(z)},420)}}
  else if(sel!=null){const z=ISLES[sel],c=C.P[z.id],s=C.sc,n=z.r*s;const a=Math.sin(t*.10)*.20+ox*.02;A.set(c.x+Math.sin(a)*n*3.1,n*(port?1.25:1.0),c.z+Math.cos(a)*n*(port?3.9:3.1));B.set(c.x-(W/H>1.1?n*.72:0),port?-n*.30:n*.16,c.z)}
  else{if(port){A.set(1+ox*.6+Math.sin(t*.05)*3,80,92+oz);B.set(1+ox*.6,0,-20+oz)}else{A.set(ox*.7+Math.sin(t*.05)*5+mx*6,53,98+oz);B.set(2+ox*.7,0,-21+oz)}}
  const k=jump||calm?1:1-Math.exp(-dt*rate);pos.lerp(A,k);look.lerp(B,k);jump=false;if(px==null){vx*=Math.exp(-dt*4);ox+=vx*dt;if(sel!=null)ox*=Math.exp(-dt*.8)}ox=Math.max(-26,Math.min(26,ox));
  cam.position.copy(pos);cam.lookAt(look);cam.updateMatrixWorld();
  for(const id in C.lines){if(id=='lamp')continue;const f=C.lines[id].material.uniforms.k,w=sel!=null&&ISLES[sel].id==id?1:0;f.value+=(w-f.value)*Math.min(1,dt*4)}
  for(let i=0;i<ISLES.length;i++){const w=lit.includes(ISLES[i].id)?1:0,a=C.U.lit.value;if(C.U.on.value>.75||calm)a[i]+=(w-a[i])*Math.min(1,dt*(calm?60:1.1))}
  // 到訪過的島，用自己的方式一盞一盞亮起來
  if(C.U.on.value>.75)for(let i=0;i<ISLES.length;i++)if(lit.includes(ISLES[i].id)){const a=C.U.pg.value;a[i]=Math.min(1,a[i]+(calm?1:dt/6.5));if(ISLES[i].id=='hsinchu')C.U.prism.value=a[i]}
  // 標籤跟著島走
  const put=(e,v,h)=>{q.copy(v).setY(h).project(cam);const hw=(e.w??=e.offsetWidth)/2+2,X=Math.abs(q.x)<1.02?Math.max(hw,Math.min(W-hw,(q.x+1)/2*W)):(q.x+1)/2*W;e.style.transform=`translate(-50%,-100%) translate(${X.toFixed(1)}px,${((1-q.y)/2*H).toFixed(1)}px)`;e.style.visibility=q.z<1&&Math.abs(q.x)<1.15?'visible':'hidden'};const top={jiufen:13,guishan:8,hsinchu:12.5,penghu:9,books:8.5,next:10.5,canto:10.8};ISLES.forEach((z,i)=>put(tags[i],C.P[z.id],top[z.id]*C.sc));put(hub,C.HUB,7.6*C.sc);
  g.paint(C.scene,cam)};
 const loop=n=>{if(document.hidden||frame){run=false;return}const ms=n-last;last=n;if(ms>42)slow++;else slow=Math.max(0,slow-.4);if(slow>24&&K>.75){K*=.82;slow=0;size()}step(Math.min(.05,ms/1000||.016));requestAnimationFrame(loop)};
 wake=()=>{if(!run&&!document.hidden&&!frame){run=true;last=performance.now();requestAnimationFrame(loop)}};document.addEventListener('visibilitychange',wake);addEventListener('resize',size);
 const c=$('#c');c.addEventListener('pointerdown',e=>{px=[e.clientX,e.clientY];vx=0;moved=0});addEventListener('pointermove',e=>{if(e.pointerType=='mouse')mx=e.clientX/W-.5;if(px==null||ride)return;const dx=e.clientX-px[0],dy=e.clientY-px[1];moved+=Math.abs(dx)+Math.abs(dy);ox-=dx*(sel!=null?.25:.16);if(sel==null)oz=Math.max(-22,Math.min(14,oz-dy*.16));vx=-dx*4;px=[e.clientX,e.clientY]});
 for(const n of['pointerup','pointercancel'])addEventListener(n,()=>{px=null});
 // 點到島本身也算選
 c.addEventListener('click',e=>{if(moved>9||ride)return;const v=new T.Vector3(e.clientX/W*2-1,1-e.clientY/H*2,.5).unproject(cam).sub(cam.position).normalize();let best=-1,bd=1e9;ISLES.forEach((z,i)=>{const p=C.P[z.id],k=(2.5-cam.position.y)/v.y,x=cam.position.x+v.x*k,y=cam.position.z+v.z*k,d=Math.hypot(x-p.x,y-p.z);if(k>0&&d<z.r*C.sc*1.25&&d<bd){bd=d;best=i}});if(best>=0)pick(best)});
 c.addEventListener('webglcontextlost',e=>{e.preventDefault();location.reload()});
 size();const h=ISLES.findIndex(z=>z.id==location.hash.slice(1));if(h>=0)pick(h);
 r.setRenderTarget(g.rt);r.compileAsync(C.scene,cam).catch(()=>{}).then(()=>{wake();requestAnimationFrame(()=>requestAnimationFrame(()=>{$('#veil').style.opacity=0}))});
 window.__i={C,cam,pick,whole,step,get ride(){return ride}};
}
