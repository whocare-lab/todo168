// 坎托嶼：一整片用著色器畫的海與天，十二根光弦從海面升到天上。歌在唱，弦就跟著震；手指也能撥
import{UI,SONGS}from './text.js?v=2';
import{FPS,BEAT}from './beat.js?v=1';
const $=q=>document.querySelector(q),R=document.documentElement,mobile=matchMedia('(pointer:coarse)').matches,calm=matchMedia('(prefers-reduced-motion:reduce)').matches,N=12;
let lang;try{lang=localStorage.getItem('deep-lang')}catch{}if(!['zh','en'].includes(lang))lang=/^zh/i.test(navigator.language)?'zh':'en';
let at=Math.max(0,SONGS.findIndex(s=>s.id==location.hash.slice(1))),open=false;
const beat=SONGS.map(s=>{const b=atob(BEAT[s.id]||'');return Uint8Array.from(b,c=>c.charCodeAt(0))}),a=new Audio;a.preload='none';
function write(){const u=UI[lang],s=SONGS[at],x=s[lang];R.lang=lang=='zh'?'zh-Hant':'en';document.title=open?`${x.t}｜${u.title}`:u.title;$('h1').textContent=u.title;$('#intro p').textContent=u.line;$('#enter').textContent=u.enter;$('#isles').textContent=u.isles;$('#lang').textContent=u.other;$('#lang').setAttribute('aria-label',u.otherAria);$('#c').setAttribute('aria-label',u.strings);$('#prev').setAttribute('aria-label',u.prev);$('#next').setAttribute('aria-label',u.next);$('#num').textContent=`${u.of(at+1,SONGS.length)}${lang=='zh'?'。':'. '}${u.by}`;$('h2').textContent=x.t;$('#txt').textContent=x.d;btn()}
const btn=()=>{const b=$('#play'),u=UI[lang];b.setAttribute('aria-label',u[a.paused?'play':'pause']);b.classList.toggle('on',!a.paused)};
function go(i,play=true){at=(i+SONGS.length)%SONGS.length;const s=SONGS[at];a.src=`../home/song-${s.id}.mp3`;if(play)a.play().catch(()=>{});try{history.replaceState(null,'','#'+s.id)}catch{}const c=$('#card');c.classList.add('off');setTimeout(()=>{write();c.classList.remove('off');c.inert=false},open?380:900);scene(at)}
$('#enter').onclick=()=>{ac();open=true;$('#intro').style.opacity=0;setTimeout(()=>$('#intro').hidden=true,1000);$('#intro').inert=true;$('#enter').style.pointerEvents='none';go(at);sweep()};
$('#play').onclick=()=>a.paused?a.play().catch(()=>{}):a.pause();$('#prev').onclick=()=>go(at-1);$('#next').onclick=()=>go(at+1);a.onplay=a.onpause=btn;a.onended=()=>go(at+1);
$('#lang').onclick=()=>{lang=lang=='zh'?'en':'zh';try{localStorage.setItem('deep-lang',lang)}catch{}write()};
addEventListener('keydown',e=>{if(!open||e.target.closest('button,a')&&e.key==' ')return;if(e.key=='ArrowRight')go(at+1);if(e.key=='ArrowLeft')go(at-1);if(e.key==' '){e.preventDefault();$('#play').click()}const k='1234567890-='.indexOf(e.key);if(k>=0)pluck(k,.6)});
if('mediaSession'in navigator){navigator.mediaSession.setActionHandler('nexttrack',()=>go(at+1));navigator.mediaSession.setActionHandler('previoustrack',()=>go(at-1))}
/* ---- 撥弦的聲音：五聲音階，弦的物理模型（一小段雜訊在迴圈裡慢慢變暗） ---- */
let X,note=[],last=new Float32Array(N);const HZ=[0,2,4,7,9,12,14,16,19,21,24,26].map(n=>174.61*2**(n/12));
function ac(){if(X){X.resume?.();return}try{X=new(window.AudioContext||webkitAudioContext);const o=X.createGain(),d=X.createDelay(1),g=X.createGain(),l=X.createBiquadFilter();o.gain.value=.34;d.delayTime.value=.29;g.gain.value=.32;l.type='lowpass';l.frequency.value=2200;o.connect(X.destination);o.connect(d);d.connect(l);l.connect(g);g.connect(d);g.connect(X.destination);X.o=o;const sr=X.sampleRate;note=HZ.map(f=>{const L=Math.round(sr/f),n=sr*2.6|0,b=X.createBuffer(1,n,sr),q=b.getChannelData(0);let p=0;for(let i=0;i<L;i++){p=p*.55+(Math.random()*2-1)*.45;q[i]=p}for(let i=L;i<n;i++)q[i]=(q[i-L]*.5+q[Math.max(0,i-L-1)]*.5)*.9975;for(let i=0;i<n;i++)q[i]*=1-(i/n)**3;return b})}catch{}}
function pluck(i,v=.8,quiet){amp[i]=Math.min(1.25,amp[i]+v);ring(i,v);if(quiet||!X)return;const n=performance.now();if(n-last[i]<90)return;last[i]=n;const s=X.createBufferSource(),g=X.createGain();s.buffer=note[i];g.gain.value=(.35+.65*v)*(a.paused?1:.5);s.connect(g);g.connect(X.o);s.start()}
function sweep(){for(let i=0;i<N;i++)setTimeout(()=>pluck(i,.7),120+i*85)}
/* ---- 畫面 ---- */
const amp=new Float32Array(N),rings=new Float32Array(4*6);let rk=0;const ring=(i,v)=>{rings.set([i,0,v,1],rk*4);rk=(rk+1)%6};
const hex=h=>[1,3,5].map(i=>(parseInt(h.slice(i,i+2),16)/255)**2.2),gl=$('#c').getContext('webgl',{antialias:false,powerPreference:'high-performance'});
const S=SONGS.map(s=>({sky:s.sky.flatMap(hex),sun:s.sun,glow:hex(s.glow),str:s.str.flatMap(hex)})),cur={sky:[...S[at].sky],sun:[...S[at].sun],glow:[...S[at].glow],str:[...S[at].str]};
let to=at,mixA=0,mixB=0,ta=null,tb=null;
function scene(i){to=i;const s=SONGS[i];ta=tb;mixA=mixB;tb=null;mixB=0;const tall=innerWidth/innerHeight<1,load=u=>new Promise((y,n)=>{const m=new Image;m.onload=()=>y(m);m.onerror=n;m.src=u}),f=`art/${s.id}-${tall?'tall':'wide'}`;port=tall;if(s.pic&&gl)Promise.all([load(f+'.webp'),s.land?load(f+'-mask.webp'):null]).then(([m,k])=>{if(to!=i)return;const tex=m=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,m);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);return t};if(tb)drop(tb);tb={t:tex(m),k:k&&tex(k),r:m.width/m.height,ph:tall?s.ph:.4196,ex:s.ex}}).catch(()=>{});const nx=SONGS[(i+1)%SONGS.length];if(open&&nx.pic)setTimeout(()=>{new Image().src=`art/${nx.id}-${tall?'tall':'wide'}.webp`},4000)}
const drop=p=>{gl.deleteTexture(p.t);p.k&&gl.deleteTexture(p.k)};let port=innerWidth<innerHeight;const goal=()=>port&&SONGS[to].pic?SONGS[to].hz:.42;
const FS=`precision highp float;uniform vec2 res;uniform float t,hz,prog,pm,pr,lo,ph,ex;uniform sampler2D msk;uniform vec3 s0,s1,s2,gl,c0,c1,sun;uniform float am[${N}];uniform vec4 rg[6];uniform sampler2D pic;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+vec2(7.1,3.7);a*=.5;}return s;}
float A;
// 天空：y 是離地平線的高度（以畫面高度計）
vec3 sky(vec2 p,float soft){float y=max(p.y,0.);vec3 c=mix(s2,s1,smoothstep(0.,.20,y));c=mix(c,s0,smoothstep(.12,.58,y));vec2 d=vec2((p.x-sun.x)*A,y-sun.y);float r=length(d);
 c+=gl*(.20*exp(-r*7.)+.055*exp(-r*2.2));float day=smoothstep(.012,.05,dot(s0,vec3(.3,.5,.2)));
 vec2 q=vec2(p.x*A*1.5+t*.006,y*4.6);float k=fb(q+fb(q*1.3+t*.01)*.9),b=fb(q*vec2(1.,1.6)+vec2(.10,.22)+fb(q*1.3+t*.01)*.9);float m=smoothstep(.44,.78,k)*smoothstep(.0,.07,y)*(1.-.35*smoothstep(.3,.6,y));vec3 cl=mix(mix(s0,s1,.75)*.95,mix(s2,gl,.35)*.95,clamp((k-b)*3.4+.10+.55*exp(-r*3.),0.,1.));c=mix(c,cl,m*.72);
 vec2 sg=p*vec2(A,1.)*150.;float st=step(.988,h(floor(sg)))*smoothstep(.30,.05,length(fract(sg)-.5))*smoothstep(.12,.4,y)*(1.-m)*(1.-day)*(.5+.5*sin(t*1.4+h(floor(sg)+3.)*40.));c+=vec3(.8,.88,1.)*st*(1.-soft);
 float e=1.5/res.y+soft*.012;c+=gl*(1.-smoothstep(sun.z-e,sun.z+e,r))*(1.5-.25*fb(d*24.))*(1.-m*.55);
 // 遠方的島影
 float hl=.034*exp(-pow((p.x-.13)*8.,2.))+.022*exp(-pow((p.x-.25)*10.,2.))+.015*exp(-pow((p.x-.95)*9.,2.))+.005*fb(vec2(p.x*22.,1.));hl-=.004;c=mix(c,mix(s1,s2,.4)*.30,(1.-smoothstep(hl-e,hl+e,p.y))*step(0.,hl));return c;}
vec3 back(vec2 p,float soft){vec3 c=sky(p,soft);if(pm>.001){float R=res.x/res.y;vec2 u=vec2((p.x-.5)*min(1.,R/pr)+.5,0.);float vis=min(1.,pr/R);u.y=min(ph+p.y*vis,.998);vec3 i=texture2D(pic,u).rgb;c=mix(c,i*i*ex,pm);}return c;}
// 弦：底端排在海面，往上張開
float bx(float i){return mix(.10,.90,i/${(N-1).toFixed(1)});}
vec3 strings(vec2 p,float w){vec3 o=vec3(0.);float top=1.-hz;for(int j=0;j<${N};j++){float i=float(j),x0=bx(i),len=top*(1.05-.030*i),v=p.y/len;if(v<-.02||v>1.)continue;float lean=(x0-.5)*.22*v,x=(p.x-x0-lean)*A,a=am[j],sh=sin(3.14159*clamp(v,0.,1.)),en=a*sh*min(.020,.030*A)*(1.+.3*sin(i*2.3)),d=abs(x+en*.35*sin(t*(9.+i*1.7)));
  float line=exp(-pow(max(0.,d-en)/w,2.)),fill=step(d,en)*.085/(1.+en*60.),ed=exp(-pow((d-en)/w,2.));vec3 c=mix(c0,c1,i/11.);float f=smoothstep(1.,.72,v)*(.20+.80*smoothstep(-.02,.10,v));
  float ps=exp(-pow((v-fract(t*.11+i*.37))*9.,2.))*.35;o+=c*f*(line*(.50+ps+a*.5)+(fill+ed*.34)*min(1.,a*2.)+a*.0042/(.006+max(0.,d-en)*1.4));}return o;}
void main(){vec2 p=gl_FragCoord.xy/res;A=res.x/res.y;vec2 s=vec2(p.x,p.y-hz);float px=1.15/res.y;vec3 o;
 if(s.y>=0.){o=back(s,0.)+strings(s,px);}
 else{float z=.11/(-s.y+.004);vec2 w=vec2((p.x-.5)*A*z*1.6,z*2.2);float e=.05;float far=exp(-z*.10);vec2 W=w*vec2(1.5,2.6);float a=n(W+vec2(t*.3,-t*.5))*.6+n(W*2.3+vec2(-t*.5,t*.35))*.3+n(W*5.+t*.7)*.12,b=n(W+vec2(e*3.,0.)+vec2(t*.3,-t*.5))*.6+n(W*2.3+vec2(e*6.,0.)+vec2(-t*.5,t*.35))*.3+n(W*5.+vec2(e*12.,0.)+t*.7)*.12;
  float dx=(b-a)*.30,dy=(a-.5);float rr=0.;for(int j=0;j<6;j++){vec4 g=rg[j];float ag=g.y;vec2 cc=vec2((bx(g.x)-.5)*A*1.6*${'5.2'},${'5.2'}*2.2);vec2 q=(w-cc)*vec2(1.,.8);float l=length(q)-ag*3.2;rr+=sin(l*6.)*exp(-l*l*1.3)*g.z*exp(-ag*1.1)*g.w;}dy+=rr*.9;dx+=rr*.05;
  float m=-s.y;vec2 q=vec2(s.x+dx*(.10+m*.5)+rr*.012,m*(1.+.15*dy)+dy*(.016+m*.16)*mix(.35,1.,far));q.y=max(q.y,.0015);vec3 rf=back(q,1.);float fr=mix(.50,.92,exp(-m*5.));vec3 deep=mix(s0,s1,.35)*.34;o=mix(deep,rf,fr);
  o+=strings(vec2(q.x+dx*.02,q.y),px*(2.2+m*16.))*.62*exp(-m*1.6);
  float gx=(p.x-sun.x)*A,gt=exp(-pow(gx/(.05+m*.50),2.))*smoothstep(.50,.78,a+.10*n(W*9.+t))*exp(-m*1.7);o+=gl*gt*.95;o+=gl*max(0.,rr)*.45;
  if(pm>.001){float vx=min(1.,A/pr),vy=min(1.,pr/A);vec2 u0=vec2((p.x-.5)*vx+.5,ph+s.y*vy),u=vec2((p.x+dx*(.05+m*.28)-.5)*vx+.5,min(ph-.0015,ph+(s.y+dy*.010*(1.+m*7.))*vy));float sea=texture2D(msk,clamp(u0,.002,.998)).r,sw=texture2D(msk,clamp(u,.002,.998)).r;u=mix(u0,u,sea*smoothstep(.55,.95,sw));vec3 i=texture2D(pic,clamp(u,.002,.998)).rgb;i*=i*ex;
   i+=(strings(vec2(q.x,q.y),px*(2.2+m*16.))*.2*exp(-m*2.2)+gl*max(0.,rr)*.3)*sea;i=mix(vec3(.004,.006,.022),i,smoothstep(-.005,.055,u0.y));o=mix(o,i,pm);}}
 // 地平線就是進度
 float ln=exp(-abs(s.y)*res.y/2.2/lo);o+=gl*ln*(.16+.95*step(p.x,prog)*step(.0001,prog))*.7;o+=gl*.9*exp(-length(vec2((p.x-prog)*A,s.y))*130.)*step(.0001,prog)*2.;
 for(int j=0;j<${N};j++){float x=(p.x-bx(float(j)))*A;o+=mix(c0,c1,float(j)/11.)*exp(-length(vec2(x,s.y*1.8))*85.)*(.35+am[j]*1.1);}
 o*=.72;o=o*(2.51*o+.03)/(o*(2.43*o+.59)+.14);vec2 vg=p-.5;o*=1.-dot(vg,vg)*.5;o=pow(clamp(o,0.,1.),vec3(.4545));o+=(h(gl_FragCoord.xy+fract(t))-.5)/170.;gl_FragColor=vec4(o,1.);}`;
let W,H,K=Math.min(devicePixelRatio||1,mobile?1.5:1.25),hz,t=12,lt=0,slow=0,run=false,U={};
if(!gl)$('#veil').style.opacity=.35;else{
 const sh=(k,s)=>{const q=gl.createShader(k);gl.shaderSource(q,s);gl.compileShader(q);if(!gl.getShaderParameter(q,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(q));return q},P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P);gl.useProgram(P);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(P,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
 const u=k=>U[k]??=gl.getUniformLocation(P,k),blank=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,blank);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,1,1,0,gl.RGB,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0]));gl.uniform1i(u('pic'),0);gl.uniform1i(u('msk'),2);const white=gl.createTexture();gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,white);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,1,1,0,gl.RGB,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255]));
 const size=()=>{W=innerWidth;H=innerHeight;const c=$('#c');c.width=W*K|0;c.height=H*K|0;gl.viewport(0,0,c.width,c.height);hz??=goal();const q=W<H;if(q!=port)scene(to)};
 const mv=(c,d,k)=>{for(let i=0;i<c.length;i++)c[i]+=(d[i]-c[i])*k};
 const step=dt=>{t+=calm?dt*.15:dt;const s=S[to],k=1-Math.exp(-dt*1.5);for(const n of['sky','sun','glow','str'])mv(cur[n],s[n],k);
  if(ta&&!(mixA>.001)){drop(ta);ta=null}hz+=(goal()-hz)*(1-Math.exp(-dt*2.2));if(ta)mixA=Math.max(0,mixA-dt*1.4);else if(tb)mixB=Math.min(1,mixB+dt*.9);
  const b=beat[to],f=a.currentTime*FPS,i=f|0,fr=f-i,on=!a.paused&&!calm;for(let n=0;n<N;n++){const v=on&&b.length?((b[i*N+n]||0)*(1-fr)+(b[(i+1)*N+n]||0)*fr)/255:0;if(v*.95>amp[n])amp[n]+=(v*.95-amp[n])*Math.min(1,dt*22);amp[n]*=Math.exp(-dt*1.9);if(v>.72&&Math.random()<dt*2.2)ring(n,v*.5)}
  for(let j=0;j<6;j++)rings[j*4+1]+=dt;const pc=ta||tb;gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,pc?pc.t:blank);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,pc&&pc.k||white);
  gl.uniform2f(u('res'),W*K|0,H*K|0);for(const[n,v]of[['t',t],['hz',hz],['lo',K],['prog',open&&a.duration?a.currentTime/a.duration:0],['pm',calm?(pc?1:0):ta?mixA:mixB],['pr',pc?pc.r:1],['ph',pc?pc.ph:.42],['ex',pc?pc.ex:1]])gl.uniform1f(u(n),v);for(let j=0;j<3;j++)gl.uniform3fv(u('s'+j),cur.sky.slice(j*3,j*3+3));gl.uniform3fv(u('gl'),cur.glow);gl.uniform3fv(u('sun'),cur.sun);gl.uniform3fv(u('c0'),cur.str.slice(0,3));gl.uniform3fv(u('c1'),cur.str.slice(3));gl.uniform1fv(u('am'),amp);gl.uniform4fv(u('rg'),rings);gl.drawArrays(gl.TRIANGLES,0,3)};
 const loop=n=>{if(document.hidden){run=false;return}const ms=n-lt;lt=n;if(ms>38)slow++;else slow=Math.max(0,slow-.5);if(slow>22&&K>.6){K*=.82;slow=0;size()}step(Math.min(.05,ms/1000||.016));requestAnimationFrame(loop)},wake=()=>{if(!run&&!document.hidden){run=true;lt=performance.now();requestAnimationFrame(loop)}};
 document.addEventListener('visibilitychange',wake);addEventListener('resize',size);$('#c').addEventListener('webglcontextlost',e=>{e.preventDefault();location.reload()});
 // 手指：碰到弦就撥，橫掃就是一串
 const ptr=new Map,hit=(x0,y0,x1,y1)=>{const near=x0==x1&&y0==y1;for(let i=0;i<N;i++){const f=(x,y)=>{const v=Math.max(0,Math.min(1,((1-y/H)-hz)/((1-hz)*(1.05-.03*i)))),b=.10+.80*i/(N-1);return x/W-b-(b-.5)*.22*v},a=f(x0,y0),c=f(x1,y1);if(near?Math.abs(c)<.5*.8/(N-1):a*c<=0)pluck(i,Math.min(1,.45+Math.abs(x1-x0)/W*6))}};
 const cv=$('#c');cv.addEventListener('pointerdown',e=>{ac();ptr.set(e.pointerId,[e.clientX,e.clientY]);hit(e.clientX,e.clientY,e.clientX,e.clientY)});addEventListener('pointermove',e=>{const q=ptr.get(e.pointerId);if(!q)return;if(Math.abs(e.clientX-q[0])>.5)hit(...q,e.clientX,e.clientY);ptr.set(e.pointerId,[e.clientX,e.clientY])});for(const n of['pointerup','pointercancel'])addEventListener(n,e=>ptr.delete(e.pointerId));
 scene(at);size();wake();let d=0;const idle=setInterval(()=>{if(open||calm){clearInterval(idle);return}pluck([2,7,4,9,6,1,10,5][d++%8],.5,true)},1100);window.__k={step,amp,pluck,go,a,get to(){return to}}}
write();requestAnimationFrame(()=>requestAnimationFrame(()=>{$('#veil').style.opacity=0}));
