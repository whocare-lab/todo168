import {Book} from './book.js';import * as T from 'three';
import {ZONES as Z,L,NAV,MOVED} from './data.js';
if(MOVED.ids.includes(location.hash.slice(1)))location.replace(MOVED.to+location.hash);
import {World,V,ZONES,PROBE} from './world.js';
import {walkable,nearest,path} from './nav.js';
import {Sound} from './sound.js';
const $=s=>document.querySelector(s),cv=$('#c'),snd=new Sound,ZM=Object.fromEntries(Z.map(z=>[z.id,z])),ALL=Z.flatMap(c=>c.works.map(t=>({...t,cat:c})));
const EYE=1.6,RM=matchMedia('(prefers-reduced-motion:reduce)').matches,clamp=T.MathUtils.clamp,damp=T.MathUtils.damp;
const st={x:2.3,y:-7.6,yaw:.2,pitch:.13,vx:0,vy:0,route:null,look:null,focus:null,fov:0,ox:0,oy:0,mode:'intro',tour:false,open:0,step:0,free:true,auto:true,lastCall:0,catCallT:0,nextIdleMeow:performance.now()+25000+Math.random()*30000};
let W,ready=false,farT=0;
const base=()=>innerWidth<innerHeight?74:62;
/* ---------- 清單 ---------- */
const el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};
function list(f=''){const b=$('#list');b.replaceChildren();f=f.trim().toLowerCase();let n=0;for(const c of Z){const ts=c.works.filter(t=>!f||(t.t+t.txt+t.med+t.note+c.name+c.place).toLowerCase().includes(f));if(!ts.length)continue;const h=el('h3',{textContent:c.name}),p=el('p',{textContent:c.place}),u=el('ul');b.append(h,p,u);h.style.setProperty('--h',c.hot);for(const t of ts){n++;const q=el('button',{},el('img',{src:`art/${t.id}.webp`,alt:'',loading:'lazy'}),el('span',{},el('b',{textContent:`〈${t.t}〉`}),t.med));q.onclick=()=>{sheet(null);if(W?.dead||!ready)show(t.id);else{begin();goArt(t.id)}};u.append(el('li',{},q))}}
 if(!n)b.append(el('p',{textContent:'沒有找到。換個詞試試，例如「海」或「光」。'}))}
$('#q').oninput=e=>list(e.target.value);list();
function sheet(id){for(const s of document.querySelectorAll('.sheet')){const on=s.id==id;s.classList.toggle('on',on)}if(id){stopTour();if(id=='map')plan();$('#'+id+' [data-x]').focus({preventScroll:true})}}
document.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>sheet(null));
/* ---------- 平面圖 ---------- */
function plan(){const s=$('#plan'),N='http://www.w3.org/2000/svg',g=(t,a,p=s)=>{const e=document.createElementNS(N,t);for(const k in a)k=='text'?e.textContent=a[k]:e.setAttribute(k,a[k]);p.append(e);return e};s.replaceChildren();
 const at={street:[0,4.6],hall:[0,-7],mine:[2.6,-20.2],vein:[-14.5,-24],sea:[-30,-38],arcade:[-2,-41.6],gorge:[19.6,-31],lantern:[17.5,-10.4]},col={street:'#4a2420',hall:'#8a2a1a',mine:'#4b3626',vein:'#39404a',sea:'#1f5468',arcade:'#8c4631',gorge:'#66717c',lantern:'#8a4a1c'};
 for(const z of Z){const q=g('g',{tabindex:0,role:'button','aria-label':'走到'+z.name});g('path',{d:NAV.map[z.id],fill:col[z.id],stroke:'#e9c98a','stroke-width':.22,'stroke-linejoin':'round'},q);const[x,y]=at[z.id],v=z.id=='gorge';if(v)[...z.name].forEach((c,i)=>g('text',{x,y:y-5+i*2.9,text:c},q));else g('text',{x,y,text:z.name},q);const f=()=>{sheet(null);begin();goZone(z.id)};q.onclick=f;q.onkeydown=e=>{if(e.key=='Enter')f()}}
 for(const a of L.arts)g('circle',{cx:a.x,cy:-a.y,r:.42,fill:'#ffd98f'});
 const d=g('g',{transform:`translate(${st.x} ${-st.y}) rotate(${-st.yaw*180/Math.PI})`});g('g',{fill:'#ff8f7a',stroke:'#fff','stroke-width':.14},d);const p=d.firstChild;g('ellipse',{cx:0,cy:.5,rx:1.15,ry:.95},p);for(const[x,y]of[[-1.25,-.55],[-.45,-1.25],[.45,-1.25],[1.25,-.55]])g('ellipse',{cx:x,cy:y,rx:.42,ry:.58},p)}
/* ---------- 移動 ---------- */
function go(x,y,look,done){clearTimeout(farT);farT=0;st.warp=0;const p=path([st.x,st.y],[x,y]);if(!p)return false;st.route=p;st.look=look;st.done=done;st.auto=true;return true}
const yawTo=(x,y)=>Math.atan2(-(x-st.x),(y-st.y));       // 平面圖方向 -> yaw（0 = 面向屋內）
const ENT={street:[2.3,-7.2,0,2.6],hall:[0,2.2,0,9],mine:[0,16.6,-2.4,20.4],vein:[-9.4,23.4,-15,25],sea:[-24.4,33.2,-31,39],arcade:[-13.2,42,0,42],gorge:[12.8,41.8,18.6,37.4],lantern:[17.5,17.2,17.5,9]};
// 太遠就讓畫面暗一下，直接走到附近
function far(x,y,look,done){clearTimeout(farT);farT=0;const p=path([st.x,st.y],[x,y]);if(!p)return false;let q=[st.x,st.y],l=0;for(const a of p){l+=Math.hypot(a[0]-q[0],a[1]-q[1]);q=a}
 if(l<30)return go(x,y,look,done);st.route=null;st.warp=1;const f=$('#fade');f.style.transition='opacity .55s';f.style.opacity=1;farT=setTimeout(()=>{farT=0;let need=6.5;const r=[[st.x,st.y],...p];let i=r.length-1,b=r[i];while(i>0){const a=r[i-1],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d>=need){b=[b[0]+(a[0]-b[0])*need/d,b[1]+(a[1]-b[1])*need/d];break}need-=d;b=a;i--}
  const s0=nearest(...b);st.x=s0[0];st.y=s0[1];st.vx=st.vy=0;st.yaw=yawTo(x,y);st.pitch=0;st.warp=0;if(st.want||!done)go(x,y,look,done);f.style.transition='opacity 1s';f.style.opacity=0},620);return true}
function goZone(k){leave();const[a,b,c,d]=ENT[k];far(a,b,[c,d])}
function goArt(id,direct=false){const a=W.arts[id];snd.paw();hideCard();st.focus=null;const port=innerWidth<innerHeight,h=2*Math.atan(Math.tan(base()*Math.PI/360)*(port?innerWidth/innerHeight:(innerWidth-cardW())/innerHeight));let d=clamp(a.w/2/Math.tan(h/2)/.9,1.7,3.0);if(port&&a.h>a.w)d=3.5;if(!port)d=Math.max(d,a.h/2/Math.tan(base()*Math.PI/360)/.72);
 const p=nearest(a.x+a.nx*d,a.y+a.ny*d,1.6);
 if(!p){focus(id);return}
 if(direct){
  [st.x,st.y]=p;
  st.yaw=yawTo(a.x,a.y);st.pitch=.02;
  st.route=null;st.vx=st.vy=0;
  focus(id);return;
 }
 st.want=id;if(!far(p[0],p[1],[a.x,a.y],()=>focus(id)))focus(id)}
const cardW=()=>innerWidth>=760?400:innerHeight<=480&&innerWidth>=560?innerWidth*.44:0;
function focus(id){st.focus=id;st.want=null;show(id);play(id);
 if(st.tour)st.next=performance.now()+9500}
function leave(){if(st.focus||st.want){stopVid();st.focus=st.want=null;hideCard()}}
function show(id){$('#room').style.opacity=0;$('#hint').hidden=true;const t=ALL.find(q=>q.id==id),c=$('#card'),q=s=>c.querySelector(s);q('small').textContent=`${t.cat.name}・第 ${t.n} 件`;q('h2').textContent=`〈${t.t}〉`;q('.med').textContent=t.med+'，'+(t.y||2026);q('.txt').textContent=t.txt;q('.nt').textContent=t.note;q('.nt').hidden=!t.note;$('#open').dataset.id=id;$('#post').hidden=!t.post;if(t.post)$('#post').href=t.post;c.scrollTop=0;c.classList.add('on');$('#hud').classList.add('off');$('#joy').hidden=$('#swap').hidden=true}
function hideCard(){$('#card').classList.remove('on');$('#hud').classList.remove('off');$('#joy').hidden=$('#swap').hidden=st.mode!='walk'}
const sib=d=>{const i=ALL.findIndex(t=>t.id==(st.focus||st.want||st.last||ALL[ALL.length-1].id));return ALL[(i+d+ALL.length)%ALL.length].id};
const nav=(d)=>{const id=sib(d);st.last=id;if(W?.dead)show(id);else goArt(id)};
/* 開啟鑑賞：在原地翻開立體書，不離開展場 */
const book=new Book(ALL,RM,{read(on){if(!snd.c)return;if(on){snd.el.pause();snd.c.suspend().catch(()=>{})}else{snd.c.resume().catch(()=>{});snd.play()}},open(){stopTour();stopVid();snd.paw()},turn(){snd.paw()},close(id,from){snd.paw();if(id!=from){st.last=id;if(W?.dead)show(id);else goArt(id)}else if(!W?.dead&&st.focus==id)play(id)}});
$('#open').onclick=()=>book.open($('#open').dataset.id);
$('#pv').onclick=()=>{stopTour();nav(-1)};$('#nx').onclick=()=>{stopTour();nav(1)};$('#cx').onclick=()=>{stopTour();st.last=st.focus;leave();hideCard();cv.focus()};
/* 欣賞作品時的三條路：回到展場自己走、讓貓帶著一件件看、打開地圖換地方 */
$('#wb').onclick=()=>{$('#cx').click();if(!W?.dead)hint(tip())};
$('#wt').onclick=()=>{if(st.tour)stopTour();else $('#bt').click()};
$('#wm').onclick=()=>{stopTour();$('#bm').click()};
/* ---------- 走近時，畫會動 ---------- */
let vid=null;function stopVid(){if(!vid)return;const{a,v,t}=vid;vid=null;v.pause();a.mesh.material.map=a.tex;v.removeAttribute('src');v.load();t.dispose()}
function play(id){stopVid();const a=W.arts[id],t=ALL.find(q=>q.id==id);if(!t.vid||RM)return;const v=document.createElement('video');Object.assign(v,{muted:true,loop:true,playsInline:true,preload:'auto',src:`vid/${id}.mp4`});v.setAttribute('playsinline','');const x=new T.VideoTexture(v);x.colorSpace=T.SRGBColorSpace;const me=vid={a,v,t:x};v.addEventListener('playing',()=>{if(vid==me)setTimeout(()=>{if(vid==me)a.mesh.material.map=x},60)},{once:true});v.play().catch(()=>{})}
/* ---------- 導覽 ---------- */
function stopTour(){if(!st.tour)return;st.tour=false;$('#bt').setAttribute('aria-pressed','false');$('#wt').textContent='自動漫遊'}
$('#bt').onclick=()=>{if(st.tour)return stopTour();begin();st.tour=true;$('#bt').setAttribute('aria-pressed','true');$('#wt').textContent='停止漫遊';hint('跟著貓走，碰一下畫面就停');nav(st.last||st.focus?1:1)};
function callCat(src='btn'){
 const now=performance.now();if(now-st.lastCall<700)return false;st.lastCall=now;
 snd.start();
 const ok=snd.meow({soft:false,onPlay:(dur,kind)=>W?.catMeow?.(dur,kind,1)});
 if(!ok)W?.catMeow?.(.44,0,.85);
 st.pet=Math.max(st.pet||0,1.0);
 const c=W?.cat?.userData;
 if(c&&st.mode=='walk'&&!st.route&&!st.focus){
  st.look=[c.x,c.y];st.auto=true;st.lookT=1.1;
  if(src==='btn'){
   const f=nearest(st.x-Math.sin(st.yaw)*2.1,st.y+Math.cos(st.yaw)*2.1,1.8);
   if(f){st.cat=f;st.catCallT=4.0}
  }
 }
 return true;
}
/* 換貓：記住訪客選的那一隻 */
const CATS={light:['小光','用光點織成的琥珀貓'],ink:['墨墨','大眼睛的黑貓']};
$('#swap').onclick=()=>{const id=W?.nextCat?.();if(!id)return;try{localStorage.setItem('cat',id)}catch{}snd.start();callCat('tap');hint(`換成${CATS[id][0]}，${CATS[id][1]}`)};
$('#bs').onclick=()=>{$('#bs span').textContent=snd.next()};$('#bc').onclick=()=>callCat('btn');
$('#bm').onclick=()=>sheet('map');$('#bl').onclick=()=>sheet('lst');$('#aslist').onclick=()=>sheet('lst');
let ht;function hint(t,ms=5200){const h=$('#hint');h.textContent=t;h.hidden=false;h.style.opacity=1;clearTimeout(ht);ht=setTimeout(()=>{h.style.opacity=0;ht=setTimeout(()=>h.hidden=true,700)},ms)}
function begin(){if(st.mode=='walk')return;st.mode='walk';const i=$('#intro');i.style.opacity=0;i.style.pointerEvents='none';setTimeout(()=>i.hidden=true,600);$('#hud').hidden=false;$('#joy').hidden=$('#swap').hidden=!!st.focus;snd.start();cv.focus({preventScroll:true})}
const tip=()=>matchMedia('(pointer:coarse)').matches?'拖曳看四周，點地板跟著貓走，點作品細看':'拖曳看四周，WASD 或點地板走，點作品細看';
$('#enter').onclick=()=>{begin();go(0,2.0,[0,9],()=>hint(tip()))};$('#stroll').onclick=()=>{begin();hint(tip())};
/* ---------- 輸入 ---------- */
const keys={},ptr=new Map;let drag=null;
addEventListener('keydown',e=>{if(e.target.tagName=='INPUT')return;if(book.on){if(e.key=='Escape')book.close();else if(e.key=='ArrowRight'||e.key=='ArrowLeft'){e.preventDefault();book.turn(e.key=='ArrowRight'?1:-1)}return}if(e.key=='Escape'){if(document.querySelector('.sheet.on'))sheet(null);else $('#cx').click();return}if(st.mode!='walk'||document.querySelector('.sheet.on')||e.metaKey||e.ctrlKey)return;const k=e.key.toLowerCase();
 if(st.focus&&(k=='arrowright'||k=='arrowleft')){stopTour();nav(k=='arrowright'?1:-1);e.preventDefault();return}
 if('wasdqe'.includes(k)&&k.length==1||k.startsWith('arrow')){keys[k]=1;e.preventDefault()}});
addEventListener('keyup',e=>delete keys[e.key.toLowerCase()]);addEventListener('blur',()=>{for(const k in keys)delete keys[k]});
cv.addEventListener('pointerdown',e=>{if(st.mode!='walk')return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:performance.now()};cv.setPointerCapture(e.pointerId);if(st.tour)stopTour();cv.focus({preventScroll:true})});
cv.addEventListener('pointermove',e=>{if(!drag||e.pointerId!=drag.id)return;const k=.0026*W.cam.fov/62*(e.pointerType=='touch'?1.9:1.35);st.vYaw=(e.clientX-drag.x)*k;st.vPitch=(e.clientY-drag.y)*k;if(Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0)>8){drag.m=1;st.auto=false}if(drag.m){st.yaw+=st.vYaw;st.pitch=clamp(st.pitch+st.vPitch,-1.1,1.15)}drag.x=e.clientX;drag.y=e.clientY});
const up=e=>{if(!drag||e.pointerId!=drag.id)return;const d=drag;drag=null;if(!d.m&&performance.now()-d.t<500&&e.type=='pointerup')tap(e.clientX,e.clientY)};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
const joy=$('#joy'),jk=joy.firstElementChild,J={x:0,y:0};joy.addEventListener('pointerdown',e=>{joy.setPointerCapture(e.pointerId);J.on=1;jm(e);stopTour()});joy.addEventListener('pointermove',e=>J.on&&jm(e));const jm=e=>{const r=joy.getBoundingClientRect();let x=(e.clientX-r.left-52)/40,y=(e.clientY-r.top-52)/40;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}J.x=x;J.y=y;jk.style.transform=`translate(${x*34}px,${y*34}px)`};for(const n of['pointerup','pointercancel'])joy.addEventListener(n,()=>{J.on=J.x=J.y=0;jk.style.transform=''});
const rc=new T.Raycaster;
function tap(x,y){const c=W.cam;rc.setFromCamera(new T.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),c);rc.camera=c;const hs=[];
 if(W.cat?.visible&&W.catHitbox&&W.cat.userData.fade>.4)hs.push(W.catHitbox);
 for(const z of ZONES)if(W.zone[z].visible)W.zone[z].traverse(o=>{if(o.isMesh&&!o.userData.glass&&o.geometry&&!o.material.isShaderMaterial)hs.push(o)});
 const h=rc.intersectObjects(hs,false).find(q=>q.distance>.1);if(!h)return;const u=h.object.userData;
 if(u.cat){callCat('tap');return}
 if(u.art)return u.art==st.focus?0:(st.last=u.art,goArt(u.art));
 const p=nearest(h.point.x,-h.point.z,2.5);if(p){leave();go(p[0],p[1]);W.mark.position.set(p[0],.012,-p[1]);W.mark.material.opacity=1}}
/* ---------- 斗栱：靠近時一層層散開 ---------- */
const ez=t=>t<0?0:t>1?1:t*t*t*(t*(6*t-15)+10);const pcs=L.toolbox.map((p,i)=>({...p,i}));
function toolbox(dt,t){const near=st.y>.4&&st.y<14&&Math.abs(st.x)<6.4;const want=near&&!st.focus?1:0;if(want&&!st.wo)snd.open();st.wo=want;st.open=clamp(st.open+(want?dt/4.2:-dt/2.6),0,1);if(!W.vis?.has('hall'))return;
 for(const p of pcs){const g=W.pieces[p.id],bolt=p.id.startsWith('bolt'),d=bolt?.30:.42-p.b[2]*.13,k=ez((st.open-Math.max(0,d))/.56),f=RM?0:k*Math.sin(t*.55+p.i*.9)*.03;g.position.set(p.a[0]+(p.b[0]-p.a[0])*k,L.ph+p.a[2]+(p.b[2]-p.a[2])*k+f,-(p.a[1]+(p.b[1]-p.a[1])*k));const w=RM?0:k*t*(bolt?.25:0);g.rotation.set(p.r[0]*k+w,(p.r[2]+w)*k,-p.r[1]*k);g.visible=!(bolt&&k<.02)}
 W.tb.rotation.y=RM?0:t*.10}
/* ---------- 帶路的貓 ---------- */
function cat(dt){if(!W.catTo)return;const c=W.cat.userData;let tx,ty;
 if(st.route){st.catCallT=0;let need=3.6,q=[st.x,st.y];tx=q[0];ty=q[1];for(const p of st.route){const d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(d>=need){tx=q[0]+(p[0]-q[0])*need/d;ty=q[1]+(p[1]-q[1])*need/d;need=0;break}need-=d;tx=p[0];ty=p[1];q=p}if(st.want&&need>0){const a=W.arts[st.want];tx+=-a.ny*1.25;ty+=a.nx*1.25;const n=nearest(tx,ty,1.5);if(n)[tx,ty]=n}st.cat=[tx,ty]}
 else if(st.mode=='intro'){tx=.15;ty=-1.75}
 else if(st.catCallT>0){st.catCallT=Math.max(0,st.catCallT-dt);[tx,ty]=st.cat||[st.x,st.y]}
 else{const d=Math.hypot(c.x-st.x,c.y-st.y);if(!st.cat||d>5.4||d<1.2){const s=st.yaw+(st.focus?0:.42),n=nearest(st.x-Math.sin(s)*3.5,st.y+Math.cos(s)*3.5,1.5);st.cat=n||[st.x,st.y]}[tx,ty]=st.cat}
 W.catTo(tx,ty,dt,[st.x,st.y]);
 st.pet=Math.max(0,(st.pet||0)-dt);
 if(st.pet&&!RM)W.cat.position.y+=Math.sin(st.pet*Math.PI)*.14*Math.min(1,st.pet*2);
 W.catSetGlow?.(1+st.pet*.45);
 // 平常每 25–55 秒偶爾輕叫一聲（靜音或頁面隱藏時絕不出聲）
 const now=performance.now();
 if(st.mode=='walk'&&!document.hidden&&now>=st.nextIdleMeow){
  st.nextIdleMeow=now+25000+Math.random()*30000;
  if(snd.mode!=2&&snd.c&&snd.c.state==='running'&&c.fade>.8&&c.mouthT<=0){
   snd.meow({soft:true,onPlay:(dur,kind)=>W.catMeow?.(dur,kind,.72)});
  }
 }
}
/* ---------- 迴圈 ---------- */
const lerpA=(a,b,k)=>{let d=(b-a)%(2*Math.PI);if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;return a+d*k};
let last=0,fps=60,slow=0,bob=0,T0=0;
export function update(dt,t){
 let fx=(keys.d?1:0)-(keys.a?1:0)+J.x,fy=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0)-J.y;const tr=(keys.arrowleft||keys.q?1:0)-(keys.arrowright||keys.e?1:0);if(tr){st.yaw+=tr*dt*1.7;st.auto=false}
 if(fx||fy){st.route=null;if(st.focus||st.want){st.last=st.focus;leave()}stopTour()}
 let sp=0,tx=0,ty=0;const c=Math.cos(st.yaw),s=Math.sin(st.yaw);
 if(st.route){const p=st.route[0],dx=p[0]-st.x,dy=p[1]-st.y,d=Math.hypot(dx,dy);let rem=d;for(let i=1;i<st.route.length;i++)rem+=Math.hypot(st.route[i][0]-st.route[i-1][0],st.route[i][1]-st.route[i-1][1]);const fast=clamp(1.5+rem*.42,1.5,4.6);sp=Math.min(fast,.35+rem*2.1);tx=dx/(d||1)*sp;ty=dy/(d||1)*sp;
  if(d<(st.route.length>1?.3:.05)){st.route.shift();if(!st.route.length){st.route=null;const f=st.done;st.done=null;f?.()}}
  if(st.auto){const L2=st.look,near=L2&&rem<2.2;const y=near?yawTo(...L2):d>.25||st.route?.length>1?Math.atan2(-dx,dy):st.yaw;st.yaw=lerpA(st.yaw,y,1-Math.exp(-dt*(near?3.2:2.6)));st.pitch=damp(st.pitch,W.cur=='hall'&&!st.want?.10:.02,2,dt)}}
 else{const l=Math.max(1,Math.hypot(fx,fy)),v=2.7;tx=(fx*c-fy*s)/l*v;ty=(fx*s+fy*c)/l*v;if(st.lookT>0&&(st.lookT-=dt)<=0)st.look=null;if(st.look&&st.auto&&!fx&&!fy&&!drag){const y=yawTo(...st.look);st.yaw=lerpA(st.yaw,y,1-Math.exp(-dt*3.4))}else if(!st.focus)st.look=null}
 const k=st.route?9:8;st.vx=damp(st.vx,tx,k,dt);st.vy=damp(st.vy,ty,k,dt);let nx=st.x+st.vx*dt,ny=st.y+st.vy*dt;if(st.route){st.x=nx;st.y=ny}else if(walkable(nx,ny)){st.x=nx;st.y=ny}else if(walkable(nx,st.y)){st.x=nx}else if(walkable(st.x,ny)){st.y=ny}else if(!walkable(st.x,st.y)){const p=nearest(st.x,st.y);if(p){st.x=damp(st.x,p[0],6,dt);st.y=damp(st.y,p[1],6,dt)}}
 const v=Math.hypot(st.vx,st.vy);bob+=v*dt;if(Math.floor(bob/.78)!=st.step){st.step=Math.floor(bob/.78);if(v>.5)snd.step()}
 if(!drag&&st.vYaw&&!st.focus){st.yaw+=st.vYaw*.6;st.vYaw*=Math.exp(-dt*7);if(Math.abs(st.vYaw)<1e-4)st.vYaw=0}
 const cam=W.cam,cw=cardW(),port=!cw;let fov=base(),ox=0,oy=0;
 if(st.focus){const a=W.arts[st.focus],d=Math.max(.8,Math.hypot(a.x-st.x,a.y-st.y));if(st.auto)st.pitch=damp(st.pitch,Math.atan2(a.z-EYE,d),3,dt);const aw=innerWidth-cw,ch=port?$('#card').offsetHeight:0,ah=innerHeight-ch-(port?30:0);const need=Math.max(a.w*.5*1.1/d/(aw/innerWidth)*innerHeight/innerWidth,a.h*.5*1.16/d/(ah/innerHeight));fov=clamp(2*Math.atan(need)*180/Math.PI,24,100);ox=cw/2;oy=port?(innerHeight/2-(30+ah/2)):0}
 else if(st.mode=='intro'){fov=innerWidth<innerHeight?84:66;oy=innerWidth<innerHeight?innerHeight*.13:0;if(!RM){st.yaw=.2+Math.sin(t*.13)*.09;st.x=2.0+Math.sin(t*.1)*.6}}
 st.fov=st.fov?damp(st.fov,fov,3.4,dt):fov;st.ox=damp(st.ox,ox,3.6,dt);st.oy=damp(st.oy,oy,3.6,dt);cam.fov=st.fov;cam.setViewOffset(innerWidth,innerHeight,st.ox,st.oy,innerWidth,innerHeight);
 cam.position.set(st.x,EYE+(RM?0:Math.sin(bob/.78*Math.PI*2)*.011*Math.min(1,v/2)+Math.sin(t*.9)*.003),-st.y);cam.rotation.set(st.pitch,st.yaw,0);
 const z=W.zoneAt(st.x,st.y);if(z!=W.cur){W.cur=z;snd.zone(z);$('#bm b').textContent=ZM[z].name;if(st.mode=='walk'&&!st.want&&!st.tour){const r=$('#room'),q=ZM[z];r.firstElementChild.textContent=q.name;r.lastElementChild.textContent=q.line;r.style.opacity=1;clearTimeout(r.t);r.t=setTimeout(()=>r.style.opacity=0,6500)}}
 const dn=ez(clamp(1-(Math.hypot(st.x,st.y)-1.6)/2.2,0,1));W.dr=damp(W.dr||0,st.mode=='intro'?0:dn,4,dt);W.doors.door_l.rotation.y=W.dr*1.5;W.doors.door_r.rotation.y=-W.dr*1.5;
 for(const id in W.arts){const h=W.arts[id].mesh.userData.hot;if(h)h.value=damp(h.value,id==st.focus?1:0,4,dt)}
 const m=W.mark.material;if(m.opacity>0){m.opacity=Math.max(0,m.opacity-dt*.8);W.mark.scale.setScalar(1.5-m.opacity*.5)}
 toolbox(dt,t);cat(dt);if(st.tour&&st.focus&&performance.now()>st.next)nav(1)}
function loop(now){requestAnimationFrame(loop);if(document.hidden||W.dead||book.on){last=now;return}const raw=(now-last)/1000;last=now;const dt=Math.min(.05,Math.max(.001,raw));T0+=dt;update(dt,T0);W.render(dt);
 if(raw<.25){fps+=(1/Math.max(raw,.004)-fps)*.04;if(fps<33&&T0>4){if((slow+=raw)>2.5&&!window.__lock){slow=0;fps=50;if(W.pr>1){W.pr=Math.max(1,W.pr*.8);W.resize()}else W.noRefl=W.lite=true}}else slow=0}}
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>W&&!W.dead&&ready&&W.resize(),120)});
function dead(msg){W=W||{};W.dead=true;$('#ld').textContent=msg;$('#enter').hidden=$('#stroll').hidden=true;$('#fade').style.opacity=0;document.body.style.background='#0a0f1c url(tex/poster.jpg) center 20%/cover'}
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();dead('手機暫時沒有足夠的記憶體顯示 3D。重新整理可以再試一次，作品目錄也能看。');const i=$('#intro');i.hidden=false;i.style.opacity=1;i.style.pointerEvents='';$('#hud').hidden=true;hideCard();$('#hud').hidden=true});
(async()=>{try{W=new World(cv,p=>{$('#ld').textContent=`山城點燈中 ${Math.round(p*100)}%`})}catch(e){console.error(e);return dead('這台裝置無法顯示 3D，三十八件作品都收在目錄裡。')}
 try{await W.load();W.cur='street';update(.016,0);W.cam.updateMatrixWorld();await W.probes();W.cam.updateMatrixWorld();W.render(.016);W.prog(1);await W.breathe(1);}catch(e){console.error(e);return dead('畫廊沒有載入完成。檢查網路後重新整理，或先看作品目錄。')}
 {let id;try{id=localStorage.getItem('cat')}catch{}if(id=='ink')W.setCat(id)}ready=true;W.hang();window.__g={W,st,snd,goArt,goZone,begin,update,go,callCat};$('#ld').hidden=true;$('#enter').disabled=$('#stroll').disabled=false;$('#fade').style.opacity=0;last=performance.now();const h=location.hash.slice(1);requestAnimationFrame(loop);if(W.arts[h]){begin();st.x=0;st.y=2;goArt(h,h==='hbm')}else if(ZM[h]&&h!='street'){begin();goZone(h)}})();

addEventListener('message',e=>{if(e.origin==location.origin&&e.data=='back-to-light')book.unread()});
