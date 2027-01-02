import * as T from 'three';
import{UI,WORKS}from './text.js?v=2';
import{makeCity,GAP}from './city.js?v=2';
const $=q=>document.querySelector(q),R=document.documentElement,mobile=matchMedia('(pointer:coarse)').matches,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let lang;try{lang=localStorage.getItem('deep-lang')}catch{}if(!['zh','en'].includes(lang))lang=/^zh/i.test(navigator.language)?'zh':'en';
let at=-1,inside=!/claude/.test(location.hostname);
/* ---- 文字 ---- */
function write(){const u=UI[lang];R.lang=lang=='zh'?'zh-Hant':'en';document.title=u.title;$('h1').textContent=u.title;$('#intro p').textContent=u.line;$('#enter').textContent=u.enter;$('#sta').textContent=u.sta;$('#lang').textContent=u.other;$('#lang').setAttribute('aria-label',u.otherAria);$('#snd').textContent=u[song.on?'mute':'snd'];$('#prev').setAttribute('aria-label',u.prev);$('#next').setAttribute('aria-label',u.next);if(at>=0)card()}
function card(){const w=WORKS[at],x=w[lang],u=UI[lang],o=$('#open');$('#num').textContent=u.of(at+1,WORKS.length);$('#name').textContent=lang=='zh'?`〈${x.t}〉`:x.t;$('#txt').textContent=x.d;$('#note').textContent=[x.s,x.n].filter(Boolean).join(lang=='zh'?'。':'. ');o.textContent=w.url?u.open:u.wait;o.classList.toggle('wait',!w.url);if(w.url)o.href=w.url;else o.removeAttribute('href');$('#prev').disabled=!at;$('#next').disabled=at==WORKS.length-1}
/* ---- 音樂 ---- */
const song={on:false};async function play(v){try{song.a??=Object.assign(new Audio('../home/song-lamp.mp3'),{loop:true,volume:.55});if(v)await song.a.play();else song.a.pause();song.on=v}catch{}$('#snd').textContent=UI[lang][song.on?'mute':'snd'];$('#snd').setAttribute('aria-pressed',song.on)}
$('#snd').onclick=()=>play(!song.on);document.addEventListener('visibilitychange',()=>{if(song.on)document.hidden?song.a.pause():song.a.play().catch(()=>{})});
$('#lang').onclick=()=>{lang=lang=='zh'?'en':'zh';try{localStorage.setItem('deep-lang',lang)}catch{}write()};
/* ---- 在城裡打開作品 ---- */
const box=$('#read');let frame,pushed;
function close(){if(!frame)return;frame.remove();frame=null;box.hidden=true;$('main').inert=false;if(song.was)play(true);wake();$('#open').focus({preventScroll:true})}
$('#bar button').onclick=()=>pushed?history.back():close();addEventListener('popstate',()=>{pushed=false;close()});
$('#open').onclick=e=>{const w=WORKS[at];if(!w.url||!inside||e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();const u=UI[lang];$('#bar button').textContent=u.back;$('#bar b').textContent=w[lang].t;$('#bar a').textContent=u.out;$('#bar a').href=w.url;frame=document.createElement('iframe');frame.title=w[lang].t;frame.allow='autoplay; fullscreen';frame.src=w.url;box.append(frame);box.hidden=false;$('main').inert=true;song.was=song.on;if(song.on)play(false);history.pushState({r:1},'');pushed=true};
addEventListener('keydown',e=>{if(frame){if(e.key=='Escape')$('#bar button').click();return}if(e.key=='ArrowRight')go(at+1);if(e.key=='ArrowLeft'&&at>0)go(at-1)});
/* ---- 走動 ---- */
function go(i){if(i<0||i>=WORKS.length)return;const f=at<0;at=i;$('#intro').style.opacity=0;setTimeout(()=>$('#intro').hidden=true,f?800:0);const c=$('#card');c.classList.add('off');setTimeout(()=>{card();c.classList.remove('off');c.inert=false},f?900:420);try{history.replaceState(history.state,'','#'+WORKS[i].id)}catch{}hang(i)}
$('#enter').onclick=()=>{go(0);if(!song.on)play(true)};$('#prev').onclick=()=>go(at-1);$('#next').onclick=()=>go(at+1);
write();
/* ---- 畫面 ---- */
let r,C,cam,K=Math.min(devicePixelRatio||1,mobile?1.75:1.5),W,H,cx=0,cy=0,cz=0,drag=0,px=null,sx,t=0,last=0,slow=0,run=false,wake=()=>{},hang=()=>{},scr;
function list(){$('#c').hidden=true;$('#intro').hidden=true;$('#card').hidden=true;const l=$('#list');l.hidden=false;for(const w of WORKS)if(w.url){const a=document.createElement('a');a.href=w.url;a.innerHTML=`<img src="../light/art/${w.id}.webp" alt=""><b></b><p></p>`;a.querySelector('b').textContent=w[lang].t;a.querySelector('p').textContent=w[lang].d;l.append(a)}$('#veil').style.opacity=0}
try{r=new T.WebGLRenderer({canvas:$('#c'),antialias:false,powerPreference:'high-performance'})}catch{list()}
if(r){C=makeCity(mobile,WORKS);
 /* 光暈：把亮的地方縮小、暈開，再疊回去 */
 const HF={type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false},rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:mobile?2:4}),mp=Array.from({length:5},()=>new T.WebGLRenderTarget(4,4,HF)),qs=new T.Scene,qc=new T.OrthographicCamera(-1,1,1,-1,0,1),qv='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',qm=(u,f,o)=>new T.ShaderMaterial({uniforms:u,vertexShader:qv,fragmentShader:f,depthTest:false,depthWrite:false,...o}),
  dn=qm({m:{value:null},p:{value:new T.Vector2},k:{value:0}},'uniform sampler2D m;uniform vec2 p;uniform float k;varying vec2 v;void main(){vec3 c=texture2D(m,v).rgb*4.;c+=texture2D(m,v+p).rgb+texture2D(m,v-p).rgb+texture2D(m,v+vec2(p.x,-p.y)).rgb+texture2D(m,v-vec2(p.x,-p.y)).rgb;c/=8.;if(k>.5){float l=max(c.r,max(c.g,c.b));c*=smoothstep(.45,1.5,l);c=min(c,vec3(6.));}gl_FragColor=vec4(c,1.);}'),
  up=qm({m:{value:null},p:{value:new T.Vector2}},'uniform sampler2D m;uniform vec2 p;varying vec2 v;void main(){vec3 c=vec3(0.);for(int i=0;i<8;i++){float a=float(i)*.7854;c+=texture2D(m,v+vec2(cos(a),sin(a))*p*1.6).rgb;}gl_FragColor=vec4(c/8.*.92,1.);}',{blending:T.AdditiveBlending,transparent:true}),
  fin=qm({m:{value:null},b:{value:null}},'uniform sampler2D m,b;varying vec2 v;void main(){vec3 c=texture2D(m,v).rgb+texture2D(b,v).rgb*.30;c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);vec2 q=v-.5;c*=1.-dot(q,q)*.55;gl_FragColor=vec4(clamp(c,0.,1.),1.);\n#include <colorspace_fragment>\n}'),
  qd=new T.Mesh(new T.PlaneGeometry(2,2),dn);qd.frustumCulled=false;qs.add(qd);
 const pass=(m,to)=>{qd.material=m;r.setRenderTarget(to);r.render(qs,qc)},paint=()=>{r.setRenderTarget(rt);r.render(C.scene,cam);let s=rt;mp.forEach((o,i)=>{dn.uniforms.m.value=s.texture;dn.uniforms.p.value.set(1/s.width,1/s.height);dn.uniforms.k.value=i?0:1;pass(dn,o);s=o});r.autoClear=false;for(let i=4;i>0;i--){up.uniforms.m.value=mp[i].texture;up.uniforms.p.value.set(1/mp[i].width,1/mp[i].height);pass(up,mp[i-1])}r.autoClear=true;fin.uniforms.m.value=rt.texture;fin.uniforms.b.value=mp[0].texture;pass(fin,null)};cam=new T.PerspectiveCamera(50,1,.3,420);
 const size=()=>{W=innerWidth;H=innerHeight;r.setPixelRatio(K);r.setSize(W,H,false);const w=W*K|0,h=H*K|0;rt.setSize(w,h);mp.forEach((o,i)=>o.setSize(Math.max(2,w>>i+1),Math.max(2,h>>i+1)));cam.aspect=W/H;cam.fov=W/H<.75?58:W/H<1.1?50:42;C.sky.material.uniforms.asp.value=W/H;C.dust.material.uniforms.pr.value=K*H/664};
 /* 懸在樓頂的天幕：播放作品的片段，走到才載入 */
 const vid=Object.assign(document.createElement('video'),{muted:true,loop:true,playsInline:true});vid.setAttribute('playsinline','');
 const fr=new T.Group,vm=new T.ShaderMaterial({uniforms:{m:{value:null},o:{value:0},t:C.U.t},transparent:true,side:T.DoubleSide,vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform sampler2D m;uniform float o,t;varying vec2 v;void main(){vec3 c=texture2D(m,v).rgb;float l=.62;vec2 e=min(v,1.-v);float k=smoothstep(0.,.012,min(e.x*1.5,e.y));gl_FragColor=vec4(c*l*1.12,o*k);
  #include <colorspace_fragment>
 }`});
 const pl=new T.Mesh(new T.PlaneGeometry(9,6),vm),bd=new T.Mesh(new T.PlaneGeometry(9.3,6.3),new T.MeshBasicMaterial({color:'#e9a95a',transparent:true,opacity:0}));bd.position.z=-.04;fr.add(bd,pl);fr.renderOrder=3;C.scene.add(fr);scr={i:-1,o:0};
 const tl=new T.TextureLoader;let tex;
 const YY={asic:9.6,packaging:15.2,'ai-asic':11.2,'silicon-photonics':9.9,hbm:15.4},Y=WORKS.map(w=>YY[w.id]||w.y||10.6);
 hang=i=>{scr.next=i};
 const swap=i=>{scr.i=i;const w=WORKS[i];vid.pause();if(!w.url){fr.visible=false;return}fr.visible=true;fr.position.set(i*GAP,Y[i],-2.6);tex?.dispose();tex=tl.load(`../light/art/${w.id}.webp`);tex.colorSpace=T.SRGBColorSpace;vm.uniforms.m.value=tex;if(calm)return;vid.src=`../light/vid/${w.id}.mp4`;vid.play().catch(()=>{});const ok=()=>{if(scr.i!=i)return;const q=new T.VideoTexture(vid);q.colorSpace=T.SRGBColorSpace;tex?.dispose();tex=q;vm.uniforms.m.value=q};'requestVideoFrameCallback'in vid?vid.requestVideoFrameCallback(ok):vid.addEventListener('timeupdate',ok,{once:true})};
 const A=new T.Vector3,Bv=new T.Vector3,look=new T.Vector3,pos=new T.Vector3;let mx=0,my=0,first=true,fx=0;
 addEventListener('pointermove',e=>{if(e.pointerType=='mouse'){mx=e.clientX/W-.5;my=e.clientY/H-.5}});
 const step=dt=>{t+=calm?0:dt;C.U.t.value=t+40;C.U.lit.value=Math.min(1,C.U.lit.value+dt/(calm?.01:3.4));
  const wide=W/H>1.1,tall=W/H<.75,i=Math.max(at,0);
  if(at<0){A.set(GAP*1.5+Math.sin(t*.07)*9,wide?21:27,wide?52:60);Bv.set(GAP*1.55,wide?10:5,-10)}
  else{const yy=Y[i]||9,d=wide?27:tall?31:29,hi=Y[i]>14?4:0;A.set(i*GAP+Math.sin(t*.16)*2.6+(wide?-1:0),8.6+hi*.7+Math.sin(t*.11)*.5,d+hi*(wide?1.1:1.5));Bv.set(i*GAP+(wide?-7.2:0),wide?6.3+hi*.55:tall?1.6+hi*.3:3,0)}
  const k=first||calm?1:1-Math.exp(-dt*(at<0?.8:1.9));pos.lerp(A,k);look.lerp(Bv,k);first=false;if(px==null)drag*=Math.exp(-dt*6);
  const far=at<0?0:Math.min(1,Math.abs(pos.x-A.x)/GAP);cam.position.set(pos.x-drag+mx*1.6,pos.y+far*(1-far)*9-my*.8,pos.z+far*(1-far)*16);cam.lookAt(look.x-drag*.9,look.y+far*2,look.z);cam.updateProjectionMatrix();
  // 換幕
  if(scr.next!=null&&scr.next!=scr.i){scr.o-=dt*4;if(scr.o<=0){scr.o=0;swap(scr.next)}}else if(scr.i>=0&&Math.abs(pos.x-A.x)<7)scr.o=Math.min(1,scr.o+dt*1.3);vm.uniforms.o.value=scr.o;bd.material.opacity=scr.o*.85;
  C.moon.position.set(cam.position.x+(wide?30:-16),wide?50:tall?50:54,-165);C.moon.lookAt(cam.position);C.moon.rotateZ(-t*.006);
  const hz=new T.Vector3(cam.position.x,0,-260).project(cam).y;C.sky.material.uniforms.hz.value=hz;C.sky.material.uniforms.px.value=cam.position.x*.004;paint()};
 const loop=n=>{if(document.hidden||frame){run=false;return}const ms=n-last;last=n;if(ms>40)slow++;else slow=Math.max(0,slow-.4);if(slow>24&&K>.8){K*=.82;slow=0;size()}step(Math.min(.05,ms/1000||.016));requestAnimationFrame(loop)};
 wake=()=>{if(!run&&!document.hidden&&!frame){run=true;last=performance.now();requestAnimationFrame(loop);if(scr.i>=0&&WORKS[scr.i].url&&!calm)vid.play().catch(()=>{})}};
 document.addEventListener('visibilitychange',wake);addEventListener('resize',size);
 const cv=$('#c');addEventListener('pointerdown',e=>{if(e.target.closest('a,button,#read,#list'))return;px=sx=e.clientX;drag=0});
 addEventListener('pointermove',e=>{if(px!=null&&at>=0)drag=(e.clientX-sx)*.035});
 for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(px==null)return;const d=e.clientX-sx;px=null;if(at>=0&&Math.abs(d)>46)go(at+(d<0?1:-1))});
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();location.reload()});
 size();const h=WORKS.findIndex(w=>w.id==location.hash.slice(1));if(h>=0)go(h);
 r.setRenderTarget(rt);r.compileAsync(C.scene,cam).catch(()=>{}).then(()=>{wake();requestAnimationFrame(()=>requestAnimationFrame(()=>{$('#veil').style.opacity=0}))});
 window.__c={step,go,C,cam,get at(){return at}};
}
