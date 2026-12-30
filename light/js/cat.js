// 光之貓：橢圓球融合成形，再從表面長出一根根光的毛。走路、坐下、回望、眨眼、甩尾、開口叫
import * as T from 'three';
const R=(a=1,b=0)=>b+Math.random()*(a-b),mixf=(a,b,k)=>a+(b-a)*k;
const sm=(a,b,k)=>{const h=Math.max(0,Math.min(1,.5+.5*(b-a)/k));return b*(1-h)+a*h-k*h*(1-h)};
const ell=(p,e)=>{const x=(p[0]-e[0])/e[3],y=(p[1]-e[1])/e[4],z=(p[2]-e[2])/e[5],a=Math.hypot(x,y,z),b=Math.hypot(x/e[3],y/e[4],z/e[5]);return a*(a-1)/Math.max(b,1e-5)};
const TORSO=[[0,.255,0,.20,.088,.080],[.13,.272,0,.092,.094,.080],[-.135,.255,0,.100,.097,.084],[.205,.335,0,.066,.082,.062],[-.135,.205,.050,.080,.090,.044],[-.135,.205,-.050,.080,.090,.044],[.150,.215,.045,.045,.070,.036],[.150,.215,-.045,.045,.070,.036]],
 HEAD=[[.288,.418,0,.090,.081,.094],[.306,.396,.038,.058,.047,.052],[.306,.396,-.038,.058,.047,.052],[.362,.392,.015,.028,.023,.024],[.362,.392,-.015,.028,.023,.024]];
const field=(L,k)=>p=>L.reduce((d,e)=>d==null?ell(p,e):sm(d,ell(p,e),k),null),fT=field(TORSO,.035),fH=field(HEAD,.022);
const nr=(f,p)=>{const e=.002,g=[0,1,2].map(i=>{const q=[...p],r=[...p];q[i]+=e;r[i]-=e;return f(q)-f(r)}),l=Math.hypot(...g)||1;return g.map(v=>v/l)};
const put=(f,p,n=5)=>{for(let i=0;i<n;i++){const d=f(p),g=nr(f,p);p=p.map((v,j)=>v-g[j]*d*.92)}return p};
/* c：貓的狀態（x、y、h 方向、w 走路程度、s 步伐、fade 顯現、glow 亮度） */
export function lightCat(W,q,H,c,RM=false){
 const P=[],N=[],S=[],C=[];const add=(p,n,part,u,seed,b,col)=>{P.push(...p);N.push(...n);S.push(part,u,seed,b);C.push(...col)};
 const GOLD=[1,.50,.13],HONEY=[1,.68,.28],CREAM=[1,.80,.52],PINK=[1,.42,.40];
 const hair=(p,n,fl,part,len,b,col)=>{const d=fl[0]*n[0]+fl[1]*n[1]+fl[2]*n[2];fl=fl.map((v,i)=>v-n[i]*d);const l=Math.hypot(...fl)||1,s=Math.random();for(let j=0;j<5;j++){const k=j/4;add(p.map((v,i)=>v+fl[i]/l*len*k+n[i]*(.0015+.0065*k*k)),n,part,0,s,b*(1.15-.75*k),col)}};
 const area=L=>L.map(e=>Math.pow((Math.pow(e[3]*e[4],1.6)+Math.pow(e[3]*e[5],1.6)+Math.pow(e[4]*e[5],1.6))/3,1/1.6)),pick=w=>{let r=Math.random()*w.reduce((a,b)=>a+b);for(let i=0;i<w.length;i++)if((r-=w[i])<=0)return i;return 0};
 const surf=(L,f,n,cb)=>{const w=area(L);let k=0,g=0;while(k<n&&g++<n*6){const e=L[pick(w)],u=R(1,-1),t=R(6.2832),r=Math.sqrt(1-u*u);let p=[e[0]+e[3]*u,e[1]+e[4]*r*Math.sin(t),e[2]+e[5]*r*Math.cos(t)];if(f(p)<-.006)continue;p=put(f,p,3);cb(p,nr(f,p));k++}};
 /* 身體：背上虎斑，胸腹奶油色 */
 surf(TORSO,fT,3900*q,(p,n)=>{const st=Math.sin(p[0]*62+Math.sin(p[2]*38)*.7+Math.abs(p[1]-.3)*14),top=n[1]>-.15&&p[0]<.19,dk=top&&st>.45,ch=p[0]>.17&&n[0]>.25||n[1]<-.55;hair(p,n,ch?[-.1,-1,p[2]*3]:[-1,-.42,p[2]*2],0,R(.030,.016),ch?.90:dk?.30:.85,ch?CREAM:dk?GOLD:Math.random()<.35?HONEY:GOLD)});
 /* 頭：毛從鼻尖往外梳，額頭三道紋 */
 const EY=.424,EZ=.041,ER=.0205,front=(y,z)=>{let x=.46;for(let i=0;i<40;i++)x-=Math.min(.02,fH([x,y,z])*.9);return x};
 surf(HEAD,fH,2500*q,(p,n)=>{const e=Math.hypot(Math.abs(p[2])-EZ,p[1]-EY);if(p[0]>.31&&e<ER*1.28)return;const mz=p[0]>.335&&p[1]<.412||p[0]>.29&&p[1]<.372,az=Math.abs(p[2]),fs=p[1]>.450&&p[0]>.25&&(az<.0050||Math.abs(az-.021)<.0046||Math.abs(az-.038)<.0038);hair(p,n,[p[0]-.385,p[1]-.404,p[2]],4,mz?R(.010,.005):R(.022,.010),mz?.86:fs?.12:.85,mz?CREAM:Math.random()<.4?HONEY:GOLD)});
 /* 耳朵：外緣亮，耳窩粉 */
 for(const s of[-1,1])for(let i=0;i<950*q;i++){const u=Math.pow(Math.random(),1.35),v=R(1,-1),w=.046*(1-Math.pow(u,1.5)),in_=Math.random()<.42,z=s*(.050+u*.020)+v*w*s,y=.458+u*.084-Math.abs(v)*.006,x=.272+(in_?-.004:.010*(1-v*v)*-1.6)+(1-u)*.006;const ed=Math.abs(v)>.80||u>.86;add([x,y,z],in_?[.92,.1,v*.35*s]:[-.75,.2,v*.6*s],5,s*(.02+u),Math.random(),ed?1.15:in_?.42:.55,ed?HONEY:in_?PINK:GOLD)}
 /* 腿與腳掌 */
 for(const[x,z]of[[.150,.043],[.150,-.043],[-.150,.045],[-.150,-.045]])for(let i=0;i<1150*q;i++){const u=Math.random(),t=R(6.2832),paw=u>.86,k=paw?Math.sqrt(Math.max(0,1-Math.pow((u-.935)/.075,2))):0,r=paw?.0215*k+.004:mixf(.030,.0165,Math.pow(u/.86,.7)),cx=paw?.010*k:0,n=[Math.cos(t),paw?(.93-u)*6:0,Math.sin(t)];add([x+cx+Math.cos(t)*r*(paw?1.28:1),.215-u*.21,z+Math.sin(t)*r],n,2,u,Math.random(),paw?1.35:.80-(Math.sin(u*34)>.55?.5:0),u>.72?CREAM:Math.random()<.4?HONEY:GOLD)}
 /* 尾巴 */
 for(let i=0;i<2400*q;i++){const u=Math.random(),t=R(6.2832),fz=R(.007),r=(.019-.004*u)*Math.sqrt(Math.max(0,1-Math.pow(Math.max(0,(u-.9)/.1),2)))+fz,n=[Math.cos(t)*.6,Math.sin(t),Math.cos(t)*.8];add([Math.cos(t)*r*.6,Math.sin(t)*r,Math.cos(t+.6)*r],n,3,u,Math.random(),u>.84?1.35:Math.sin(u*40)>.35?.32:.9,u>.84?CREAM:Math.random()<.4?HONEY:GOLD)}
 /* 臉：大而圓的黑瞳、暖琥珀色下緣 */
 for(const s of[-1,1]){const x0=front(EY,s*EZ);for(let r=1;r<=10;r++)for(let j=0;j<r*8;j++){const a=j/(r*8)*6.2832+r,rr=r/10,dz=Math.cos(a)*rr,dy=Math.sin(a)*rr,pu=Math.hypot(dz/.78,(dy-.14)/.86)<1,lo=pu?0:.10+.95*Math.pow(Math.max(0,-dy*.6+.4),1.6);add([x0+.004-rr*rr*.004,EY+dy*ER,s*EZ+dz*ER],[.95,.05,s*.3],6,EY,Math.random(),lo*.80*(rr>.93?.55:1),[1,.66,.22])}
  for(let j=0;j<34;j++){const a=R(6.2832),r=Math.sqrt(Math.random())*.0050;add([x0+.006,EY+.0085+Math.sin(a)*r,s*EZ+.0065+Math.cos(a)*r],[1,0,0],6,EY,0,1.0,[1,.95,.84])}
  for(let k=0;k<3;k++)for(let j=0;j<30;j++){const u=j/29,b=front(.392-k*.006,s*.030);add([b+.012*u-.045*u*u,.396-k*.0075+(1-k)*.026*u-.020*u*u,s*(.030+.115*u)],[.6,.2,s*.4],8,u,Math.random(),.75*(1-u*.75),CREAM)}
  for(let j=0;j<22;j++){const t=j/21,z=s*.0165*t,y=.3850-Math.sin(t*3.14)*.0052+t*.0025;add([front(y,z)+.002,y,z],[1,0,0],7,0,0,.85,[1,.52,.34])}}
 for(let j=0;j<60;j++){const u=Math.sqrt(Math.random()),v=R(1,-1),y=.3985+u*.0095,z=v*u*.0115;add([front(y,z)+.003,y,z],[1,0,0],7,0,0,1.0,PINK)}
 for(let j=0;j<130;j++){const a=R(3.1416),r=Math.sqrt(Math.random()),z=Math.cos(a)*r*.0075,y=.3795-Math.sin(a)*r*.003;add([front(y,z)+.002,y,z],[1,0,0],7,.15+Math.sin(a)*r,0,.9,PINK)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('aS',new T.Float32BufferAttribute(S,4));g.setAttribute('aC',new T.Float32BufferAttribute(C,3));
 const U={t:{value:0},h:{value:800},k:{value:1},fade:{value:1},w:{value:0},s:{value:0},q:{value:0},hd:{value:new T.Vector3},bl:{value:0},mo:{value:0},er:{value:new T.Vector2},tl:{value:0},st:{value:0},E:{value:new T.Vector3(3,1,0)}};
 const VS=`attribute vec4 aS;attribute vec3 aC;uniform float t,h,k,fade,w,s,q,bl,mo,tl,st;uniform vec3 hd,E;uniform vec2 er;varying vec3 c;varying float a;
 vec2 rt(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(p.x*c-p.y*s,p.x*s+p.y*c);}
 vec2 hip(vec2 p){return vec2(.15,.25)+rt(p-vec2(.15,.25),q*.66-st*.16);}
 vec3 tail(float u){vec2 b=hip(vec2(-.215,.292));float d=t*1.7-u*2.6;vec3 r=vec3(b.x-u*.15-u*u*.03,b.y+u*u*.34-u*.03,sin(d)*u*.075+sin(d*1.9+1.)*u*u*.03+tl*u*u*.10);r.x+=cos(t*1.2-u*2.)*u*.025;
  float a=u*2.55;vec3 g=vec3(-.085-.175*cos(a),mix(b.y,.030,smoothstep(0.,.22,u)),.175*sin(a)*.95);g.y+=smoothstep(.72,1.,u)*(.018+.030*max(0.,sin(t*1.6))+.05*abs(tl));return mix(r,g,q);}
 float hit(vec3 o,vec3 d,vec3 c,vec3 r){vec3 p=(o-c)/r,e=d/r;float b=dot(p,e),n=dot(e,e),x=b*b-n*(dot(p,p)-1.);if(x<0.)return 0.;return step(.02,(-b+sqrt(x))/n)*smoothstep(0.,.35*n,x);}
 vec3 look(vec3 p){vec3 v=p-vec3(.215,.365,0.);v.xy=rt(v.xy,hd.y);v.yz=rt(v.yz,hd.z);float c=cos(hd.x),s=sin(hd.x);v=vec3(v.x*c+v.z*s,v.y,-v.x*s+v.z*c);return v;}
 void main(){vec3 p=position,n=normal;float pt=aS.x,u=aS.y,br=aS.w;float ph=(p.x*p.z>0.?0.:3.1416);
  if(pt>3.5){if(pt>5.5&&pt<6.5)p.y=mix(p.y,u-.004+abs(p.y-u)*.12,bl);if(pt>6.5&&pt<7.5)p.y-=u*mo*.015;if(pt>4.5&&pt<5.5){float e=abs(u);p.x-=(u>0.?er.x:er.y)*e*.030;p.z+=(u>0.?er.x:er.y)*e*.020*sign(u);}
   n=look(n+vec3(.215,.365,0.));p=look(p)+vec3(.215,.365,0.);p.y+=sin(s*9.)*.006*w+sin(t*1.5)*.0022+q*.030-st*.05;p.x-=q*.040;p.y-=q*.016;}
  else if(pt>2.5){vec3 o=tail(u);p=o+p;}
  else if(pt>1.5){float x0=p.x>0.?.15:-.15,z0=p.z>0.?.044:-.044;vec3 o=p-vec3(x0,.215-u*.21,z0);float sw=sin(s*9.+ph),lf=max(0.,cos(s*9.+ph));vec3 b=vec3(x0+sw*u*.088*w-sin(u*3.14)*lf*.030*w,.215-u*.21+lf*u*u*.055*w,z0);
   if(x0<0.){vec2 H1=hip(vec2(-.15,.20));vec3 f=vec3(mix(H1.x,.035,smoothstep(.0,1.,u)),mix(H1.y,.017,smoothstep(0.,.5,u)),z0*(1.+u*1.15));b=mix(b,f,q);}else{b.x+=(st*.10)*u+q*.030;b.y-=st*.045*(1.-u);}p=b+o;}
  else{p+=n*sin(t*1.5+p.x*3.)*.0022;p.xy=hip(p.xy);n.xy=rt(n.xy,q*.66-st*.16);p.y-=st*.05*smoothstep(-.1,.2,position.x);p.y+=sin(s*18.)*.006*w;}
  p+=vec3(sin(t*2.+aS.z*50.),cos(t*1.7+aS.z*70.),sin(t*2.3+aS.z*30.))*.0009;
  /* 化光：遠距離移動時散開再聚攏 */
  p+=vec3(sin(aS.z*43.)*.10,.05+aS.z*.16,cos(aS.z*61.)*.10)*(1.-fade);
  n=normalize(n);
  #ifdef DARK
  if(pt<4.5)p-=n*.011;
  #endif
  vec3 vd=E-p;float L=length(vd);vd/=L;float nd=dot(n,vd),rim=pow(1.-clamp(abs(nd),0.,1.),2.2);float vis=smoothstep(-.30,.12,nd);if(pt>5.5)vis=smoothstep(-.1,.25,nd);
  vec4 v=modelViewMatrix*vec4(p,1.);float z=h*.0056*(.75+.6*aS.z)/-v.z;
  #ifdef DARK
  /* 暗底：深琥珀色的身體，亮地磚上也有清楚輪廓；瞳孔是真的黑 */
  bool eye=pt>5.5&&pt<6.5;c=eye?vec3(.006,.004,.003):vec3(.050,.019,.006);
  a=vis*fade*(eye?.9*(1.-bl):pt>5.5?0.:pt>4.5?.55:.62);gl_PointSize=clamp(z*(eye?1.6:pt>4.5?4.6:8.),2.,72.);
  if(a<.01||!eye&&aS.z>(pt>3.5&&pt<4.5?.36:pt>1.5?.42:.50)){gl_Position=vec4(2.,2.,2.,1.);return;}
  #else
  vec2 bc=hip(vec2(-.02,.257));vec3 hc=look(vec3(.288,.41,0.))+vec3(.215-q*.040,.365+q*.014-st*.05,0.);vec3 o=p+n*.006+vd*.012;float oc=0.;
  oc=max(oc,hit(o,vd,hc,vec3(.074,.066,.076)));oc=max(oc,hit(o,vd,vec3(bc.x,bc.y,0.),mix(vec3(.19,.072,.066),vec3(.135,.125,.066),q)));if(pt>5.5||pt>3.5&&pt<4.5)oc*=step(nd,.05);vis*=1.-.90*oc;
  float lt=.45+.55*max(0.,dot(n,normalize(vec3(.35,.8,.45))));float sp=pow(.5+.5*sin(t*(.8+aS.z*2.)+aS.z*60.),6.);float sweep=pow(.5+.5*sin(p.x*7.-p.y*4.-t*1.3),14.);
  c=aC+vec3(.08,.12,.20)*rim*.3;if(pt>5.5&&pt<6.5)c=mix(c,vec3(1.,.70,.34),bl);
  float body=pt<3.5?1.:0.;
  a=br*(lt*.74+rim*(.42+.55*body)+sp*.40+sweep*.35)*vis*mix(1.,k,.7)*mix(mix(.34,.62,body),1.12,smoothstep(0.,.75,abs(nd)))*(1.+.75*body);
  if(pt>5.5&&pt<6.5)a=br*1.5*vis;if(pt>6.5&&pt<7.5)a=br*1.15*vis;if(pt>6.5&&u>0.)a*=pt<7.5?clamp(mo*1.6,0.,1.):1.;
  z*=1.+.22*body;if(pt>5.5&&pt<7.5)z*=1.05;a*=min(1.,z*z/2.2)*.92*fade;gl_PointSize=clamp(z*1.35,1.5,26.);
  #endif
  gl_Position=projectionMatrix*v;}`;
 const base={transparent:true,depthWrite:false,uniforms:U,vertexShader:VS};
 const m=new T.ShaderMaterial({...base,blending:T.AdditiveBlending,fragmentShader:'varying vec3 c;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(c*a*pow(max(0.,1.-d*2.),1.25),1.);}'});
 const dm=new T.ShaderMaterial({...base,defines:{DARK:1},fragmentShader:'varying vec3 c;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(c,a*smoothstep(.5,.18,d));}'});
 const cat=new T.Points(g,m),dk=new T.Points(g,dm);cat.frustumCulled=dk.frustumCulled=false;dk.renderOrder=1;cat.renderOrder=2;cat.add(dk);
 const M=new T.Matrix4;dk.onBeforeRender=cat.onBeforeRender=(r,s,cam)=>{M.copy(cat.matrixWorld).invert();U.E.value.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(M);m.uniformsNeedUpdate=dm.uniformsNeedUpdate=true};
 /* 腳下一圈暖光 */
 const gw=new T.Mesh(new T.PlaneGeometry(1.1,.9).rotateX(-Math.PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{fade:U.fade},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float fade;varying vec2 u;void main(){float d=length(u-.5)*2.;gl_FragColor=vec4(vec3(1.,.48,.14)*pow(max(0.,1.-d),2.2)*.16*fade,1.);}'}));gw.position.y=.004;cat.add(gw);
 /* 神態：閒下來就坐，偶爾眨眼、抖耳、歪頭、甩尾；訪客靠近時抬頭看 */
 const A={idle:0,bl:2,er:4,tl:3,lk:0,hx:0,hy:0,hz:0,ty:0,dur:1,amp:1},D=T.MathUtils.damp,cl=T.MathUtils.clamp;
 cat.say=(d=.6,amp=1)=>{c.mouthT=A.dur=Math.max(.25,d);A.amp=amp;A.lk=2.5;A.glance=0};
 cat.live=(dt,t,moving)=>{const still=RM?.15:1;U.t.value=t*still;A.idle=moving?0:A.idle+dt;U.q.value=D(U.q.value,A.idle>.9?1:0,A.idle?2.6:7,dt);
  A.bl-=dt;if(A.bl<-.2)A.bl=R(5,1.6);const sl=A.slow>0?(A.slow-=dt,Math.sin(Math.min(1,Math.max(0,A.slow)/1.6)*Math.PI)):0;U.bl.value=Math.max(sl,A.bl<0?1-Math.abs(A.bl+.1)*10:0,c.mouthT>0?.08:0);
  A.er-=dt;if(A.er<-.35){A.er=R(6,2);A.es=Math.random()<.5}const e=A.er<0?Math.sin((-A.er/.35)*Math.PI*3)*.8*still:0;U.er.value.set(A.es?e:0,A.es?0:e);
  A.tl-=dt;if(A.tl<-.8)A.tl=R(7,3);U.tl.value=A.tl<0?Math.sin(-A.tl/.8*Math.PI*2)*still:0;
  A.lk-=dt;if(A.lk<0){A.lk=R(5,2.2);A.glance=!RM&&Math.random()<.32?R(.9,-.9):0;A.ty=!RM&&Math.random()<.3?R(.32,-.32):0;if(Math.random()<.25)A.slow=1.6}
  const f=W.cam.position,dx=f.x-c.x,dy=-f.z-c.y,ds=Math.hypot(dx,dy);let yw=Math.atan2(dy,dx)-c.h;yw=Math.atan2(Math.sin(yw),Math.cos(yw));const see=!moving&&ds<9;let hx=see&&!A.glance?cl(yw,-1.15,1.15):A.glance||0,hy=see?cl(Math.atan2(f.y-.8,ds)*.75,-.1,.42):.02;if(moving)hx=Math.sin(c.s*2)*.06*still;
  /* 訪客繞到背後時，慢慢把身體轉過來 */
  if(!moving&&A.idle>.9&&see&&Math.abs(yw)>1.0)c.h+=Math.sign(yw)*Math.min(Math.abs(yw)-.55,1.5*dt);
  let mo=0;if(c.mouthT>0){c.mouthT=Math.max(0,c.mouthT-dt);mo=Math.sin(Math.min(1,c.mouthT/A.dur)*Math.PI)*A.amp;hy+=.16*mo}U.mo.value=mo;
  A.hx=D(A.hx,hx,5,dt);A.hy=D(A.hy,hy,5,dt);A.hz=D(A.hz,moving?0:A.ty,4,dt);U.hd.value.set(A.hx,A.hy,A.hz);U.w.value=c.w*(RM?.5:1);U.s.value=c.s;U.k.value=c.glow;U.fade.value=c.fade;U.h.value=H()*1.55};
 cat.U=U;return cat}
