// 微光之城：全部用程式生成。樓房與地標是同一批方塊，錫球是同一批圓球；水光是把城市倒過來再畫一次
import * as T from 'three';
export const GAP=34;
const H=`float h1(float n){return fract(sin(n*91.345)*47453.5453);}float h2(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5453);}`;
const FOG=`vec3 fog(vec3 c,vec3 w){float d=distance(w.xz,cameraPosition.xz),f=1.-exp(-pow(max(d-22.,0.)*.0125,1.35));vec3 k=mix(vec3(.010,.016,.050),vec3(.016,.017,.046),exp(-abs(w.y)*.11));return mix(c,k,f);}`;
const K={si:0,gold:1,glow:2,win:3,pcb:4,wire:5,mem:6};
export function makeCity(mobile,WORKS){
 const scene=new T.Scene(),U={t:{value:0},lit:{value:0}},B=[],S=[];let seed=11;const r=()=>(seed=seed*16807%2147483647)/2147483647;
 // 方塊：中心 x,z、底 y、寬深高、材質、顏色、亮度
 const box=(x,y,z,w,h,d,k,c='#101a38',l=.5)=>B.push([x,y+h/2,z,w,h,d,K[k],new T.Color(c),l,r()]),ball=(x,y,z,s,c='#ffc46a',l=1)=>S.push([x,y,z,s,new T.Color(c),l]);
 const plinth=(X,w,d)=>{box(X,0,0,w,.55,d,'pcb','#0c2a2c',1);box(X,.55,0,w-.5,.08,d-.5,'si','#1a2444',.3)};
 const BUILD={
  asic(X){plinth(X,13,11);for(let i=0;i<8;i++)for(let j=0;j<6;j++)ball(X-4.55+i*1.3,1.13,-3.25+j*1.3,.5);box(X,1.6,0,11,.7,8.6,'pcb','#123b38',1);for(let i=0;i<11;i++)for(let j=0;j<7;j++)ball(X-3+i*.6,2.45,-1.8+j*.6,.17,'#ffdba0',1.2);box(X,2.6,0,7.4,2.5,5.2,'win','#16224a',.85);box(X,5.1,0,7.0,.12,4.8,'gold','#ffb85c',.9);box(X,5.22,0,5.6,.5,3.6,'si','#33415f',.4)},
  packaging(X){plinth(X,13,11);for(let i=0;i<9;i++)for(let j=0;j<7;j++)ball(X-4.8+i*1.2,1.02,-3.6+j*1.2,.4);box(X,1.4,0,11.4,.6,9,'pcb','#123b38',1);box(X,2.25,0,10.2,.35,7.8,'si','#2a3a66',.6);
   for(const[a,n,w,c]of[[-2.6,5,4.1,'#18285a'],[2.7,8,3.7,'#26205a']])for(let k=0;k<n;k++){const y=2.95+k*1.02;box(X+a,y,0,w,.72,w*1.25,'win',c,.95);for(let i=0;i<4;i++)for(const q of[-1,1])box(X+a-w*.36+i*w*.24,y+.72,q*w*.5,.13,.3,.13,'glow',k%2?'#ffb25a':'#7fd4ff',1.1)}},
  'ai-asic'(X){plinth(X,14.5,12);for(let i=0;i<10;i++)for(let j=0;j<8;j++)ball(X-5.4+i*1.2,1.02,-4.2+j*1.2,.4);box(X,1.4,0,13,.6,10.4,'pcb','#123b38',1);box(X,2.15,0,12,.35,9.4,'si','#2c3866',.6);box(X,2.75,0,5,2.1,7.2,'win','#3a2460',1.1);box(X,4.85,0,4.6,.1,6.8,'gold','#ffb85c',1);
   for(const q of[-1,1])for(let i=0;i<4;i++){const z=-3.3+i*2.2;for(let k=0;k<8;k++)box(X+q*4.6,2.75+k*.56,z,2.3,.4,1.7,'mem',k==0?'#1d4f6a':'#16386a',1);box(X+q*3.05,2.55,z,1.1,.1,.5,'glow','#7fe0ff',1.3)}},
  'silicon-photonics'(X){plinth(X,13,11);for(let i=0;i<8;i++)for(let j=0;j<6;j++)ball(X-4.55+i*1.3,1.08,-3.25+j*1.3,.45);box(X,1.5,0,11,.6,8.6,'pcb','#123b38',1);box(X,2.5,0,9.2,1.1,6.6,'si','#33436c',.6);box(X+1,3.7,0,5.6,1.5,4.6,'win','#1a2c5e',.7);box(X-3.4,3.62,0,1.2,.5,1.2,'glow','#ff5a48',1.5);box(X-1.9,3.62,0,1.9,.14,.3,'glow','#ffc15e',1.5);box(X-4.35,3.62,0,.9,.14,.22,'glow','#63b8ff',1.6)},
  hbm(X){plinth(X,13,11);for(let i=0;i<8;i++)for(let j=0;j<6;j++)ball(X-3.5+i,.98,-2.5+j,.34);box(X,1.3,0,8.6,.7,6.6,'si','#33436c',.6);for(let k=0;k<8;k++){const y=2.3+k*1.06;box(X,y,0,7,.66,5.2,'mem',k%2?'#16386a':'#1b2f66',1);for(let i=0;i<7;i++)for(const q of[-1,1])ball(X-3+i,y-.19,q*2.3,.15,'#ffdba0',1.1)}
   const C=['#ff5f8f','#4aa8ff','#ffa040'];for(let i=0;i<3;i++)for(const q of[-1,1])box(X-2.1+i*2.1,2,q*2.72,.16,8.5,.16,'glow',C[i],1.05);box(X,10.78,0,7,.5,5.2,'si','#26345c',.5)}};
 // 還沒有專屬造型的新作品：依 WORKS 的 kind 先給一座通用的樓。panel 面板扇出、bond 上下接合、optic 光學模組、tiles 多顆小晶片
 const SPARE={
  panel(X){plinth(X,14.5,12);for(let i=0;i<10;i++)for(let j=0;j<8;j++)ball(X-5.4+i*1.2,1.02,-4.2+j*1.2,.34);box(X,1.35,0,13,.5,10.4,'pcb','#123b38',1);for(let i=0;i<4;i++)for(let j=0;j<3;j++){const a=X-4.6+i*3.07,z=-3.2+j*3.2;box(a,1.95,z,2.3,.9+((i+j)%3)*.55,2.3,'win','#1c2c62',.9);box(a,1.87,z,2.8,.08,2.8,'gold','#ffb85c',.9)}},
  bond(X){plinth(X,13,11);box(X,.9,0,9,2.3,7,'win','#18285a',.9);for(let i=0;i<13;i++)for(let j=0;j<10;j++)box(X-4.1+i*.68,3.25,-3.1+j*.68,.24,.55,.24,'glow',(i+j)%5?'#ffb25a':'#7fd4ff',.9);box(X,3.85,0,9,2.6,7,'win','#2a205e',.9)},
  optic(X){plinth(X,13,11);box(X,1.1,0,11,.6,8.6,'pcb','#123b38',1);box(X+2.3,1.8,0,5,2.6,5.4,'win','#26205a',1);box(X-3,1.8,0,3.4,1.1,5.4,'si','#33436c',.6);for(let i=0;i<4;i++){const z=-2.1+i*1.4;box(X-4.9,2.95,z,4.4,.13,.13,'glow',i%2?'#63b8ff':'#ffc15e',1.5)}},
  tiles(X){plinth(X,14.5,12);for(let i=0;i<9;i++)for(let j=0;j<7;j++)ball(X-4.8+i*1.2,1.02,-3.6+j*1.2,.4);box(X,1.4,0,12.4,.6,10,'pcb','#123b38',1);for(const[a,z,w,h,d,c]of[[-3,-2,5,3.4,4,'#1c2c62'],[2.6,-2.3,4.4,2.2,3.4,'#3a2460'],[-3.4,2.5,4.2,1.6,3.4,'#1d4f6a'],[1.9,2.2,5.4,4.6,4,'#26205a']])box(X+a,2.1,z,w,h,d,'win',c,.95);box(X-.2,2.3,-2,1.1,.12,.6,'glow','#7fe0ff',1.4);box(X-1,2.3,2.3,.9,.12,.6,'glow','#7fe0ff',1.4)}};
 const ids=WORKS.map(w=>w.id),n=ids.length;WORKS.forEach((w,i)=>(BUILD[w.id]||SPARE[w.kind]||SPARE.tiles)(i*GAP));
 // 城市：後方越遠越高，前方低矮
 const W=(n-1)*GAP;for(let x=-70;x<W+70;x+=mobile?4.3:3.6)for(let j=0;j<(mobile?13:18);j++){const z=-13-j*(4.2+j*.18)-r()*1.6,near=Math.abs(((x+GAP/2)%GAP+GAP)%GAP-GAP/2);if(r()<.14)continue;const far=j/12,hh=(1.3+Math.pow(r(),2.4)*(7+far*17))*(near<9&&j<3?.35:1),w=2+r()*1.7,d=2.2+r()*1.9;box(x+r()*1.3,0,z,w,hh,d,'win',r()<.3?'#1f1a44':'#101c42',.25+r()*.65);if(r()<.3)box(x+r()*1.3,hh,z,w*.55,.5+r()*1.4,d*.55,'si','#26345c',.5);if(hh>13&&r()<.6)ball(x,hh+.9,z,.16,'#ff6a52',2)}
 for(let x=-60;x<W+60;x+=2.5){const near=Math.abs(((x+GAP/2)%GAP+GAP)%GAP-GAP/2);if(near<9||r()<.3)continue;box(x,0,-7+r()*9,1.2+r(),.6+Math.pow(r(),2)*5,1.2+r(),'win','#14204a',.5)}
 const bg=new T.BoxGeometry(1,1,1),bm=(flip)=>new T.ShaderMaterial({uniforms:{...U,fl:{value:flip}},side:flip<0?T.BackSide:T.FrontSide,vertexShader:`attribute vec4 ak;attribute vec3 ac;uniform float fl;varying vec3 P,N,w,S;varying vec4 k;varying vec3 c;void main(){S=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));P=(position+.5)*S;N=normal;k=ak;c=ac;vec4 q=instanceMatrix*vec4(position,1.);q.y*=fl;w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,
  fragmentShader:`uniform float t,lit,fl;varying vec3 P,N,w,S,c;varying vec4 k;${H}${FOG}
  void main(){float K=k.x,L=k.y,id=k.z;vec3 n=N;float top=step(.5,n.y),sd=1.-step(.5,abs(n.y));vec2 f=abs(n.x)>.5?P.zy:abs(n.z)>.5?P.xy:P.xz;vec2 s=abs(n.x)>.5?S.zy:abs(n.z)>.5?S.xy:S.xz;
   vec3 V=normalize(cameraPosition-vec3(w.x,abs(w.y),w.z));float fr=pow(max(0.,1.-abs(dot(V,n))),3.);float m=.10+.42*max(0.,dot(n,normalize(vec3(-.35,.75,.55))));vec3 o=c*m+vec3(.16,.28,.62)*fr*.13;
   vec2 e=min(f,s-f);float ed=1.-smoothstep(0.,.045+.0016*distance(cameraPosition,w),min(e.x,e.y));ed*=1.-smoothstep(45.,95.,distance(cameraPosition,w));float on=clamp(lit*1.6-id*.6,0.,1.);
   if(K>2.5&&K<3.5){vec2 g=vec2(.46,.56),q=f/g,a=floor(q),b=fract(q);float h=h2(a+floor(id*977.)),z=step(.22,b.x)*step(b.x,.78)*step(.26,b.y)*step(b.y,.74)*sd*step(.25,min(e.x,e.y)),tw=.75+.25*sin(t*(.3+h*1.1)+h*60.);float dd=distance(cameraPosition,w),av=smoothstep(40.,105.,dd);z=mix(z,.27*sd,av);vec3 wc=mix(vec3(1.,.55,.20),vec3(.34,.66,1.),step(.84,h2(a*1.7+id)));o+=wc*z*mix(step(h,L*.52)*(.7+1.5*h2(a+id*31.)),L*.55,av)*tw*on*1.5;
     vec2 u=P.xz;float ln=step(.93,fract(u.x*1.1+floor(fract(u.y*.5)*2.)*.5))+step(.93,fract(u.y*1.1));o+=top*vec3(.75,.50,.22)*ln*.16*on;o+=ed*vec3(.22,.34,.75)*.16;}
   else if(K<.5){o+=ed*vec3(.5,.62,.9)*.30+top*vec3(.25,.34,.58)*.07;}
   else if(K<1.5){o=c*(.12+1.25*L*on)+ed*.5*c;}
   else if(K<2.5){float p=.72+.28*sin(t*2.6+id*40.+w.x*.8);o=c*L*p*3.2*on+c*.06;}
   else if(K<4.5){float a=step(.86,fract(P.x*1.35+.3*floor(P.z*.7)))+step(.88,fract(P.z*1.35));o+=top*vec3(1.,.68,.32)*min(a,1.)*.42*on+sd*vec3(.9,.58,.25)*step(.5,fract(P.y*3.))*.05+ed*vec3(1.,.62,.28)*.75*on;}
   else if(K<5.5){o=c*(.12+L*.55*on);}
   else{float a=step(.72,fract(f.x*1.9))*sd*step(.10,e.y);o+=vec3(.35,.80,1.)*a*.75*L*on*(.7+.3*sin(t*1.7+id*50.+w.y*1.6))+ed*vec3(.45,.8,1.)*.45;}
   gl_FragColor=vec4(fog(o,w),1.);if(fl<0.)gl_FragColor.rgb*=.8;
   #include <colorspace_fragment>
  }`});
 const mb=new T.Matrix4,ak=new Float32Array(B.length*4),ac=new Float32Array(B.length*3),box1=new T.InstancedMesh(bg,bm(1),B.length);B.forEach((b,i)=>{mb.makeScale(b[3],b[4],b[5]).setPosition(b[0],b[1],b[2]);box1.setMatrixAt(i,mb);ak.set([b[6],b[8],b[9],0],i*4);b[7].toArray(ac,i*3)});
 bg.setAttribute('ak',new T.InstancedBufferAttribute(ak,4));bg.setAttribute('ac',new T.InstancedBufferAttribute(ac,3));
 const sg=new T.SphereGeometry(1,mobile?10:16,mobile?7:12),sm=flip=>new T.ShaderMaterial({uniforms:{...U,fl:{value:flip}},side:flip<0?T.BackSide:T.FrontSide,vertexShader:`attribute vec4 ak;uniform float fl;varying vec3 Nn,w;varying vec4 k;void main(){Nn=normal;k=ak;vec4 q=instanceMatrix*vec4(position,1.);q.y*=fl;w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,fragmentShader:`uniform float t,lit,fl;varying vec3 Nn,w;varying vec4 k;${FOG}void main(){vec3 N=normalize(Nn),V=normalize(cameraPosition-vec3(w.x,abs(w.y),w.z));vec3 R=reflect(-V,N);float s=pow(max(0.,dot(R,normalize(vec3(-.4,.8,.5)))),14.);vec3 o=k.rgb*(.10+.55*max(0.,N.y*.6+.4)*(.3+.7*lit))+vec3(1.,.72,.36)*s*.75+k.rgb*pow(max(0.,1.-abs(dot(V,N))),2.)*.5*lit+k.rgb*step(1.5,k.w)*(.45+.4*sin(t*2.));gl_FragColor=vec4(fog(o,w),1.);if(fl<0.)gl_FragColor.rgb*=.8;
   #include <colorspace_fragment>
  }`});
 const ba=new Float32Array(S.length*4),ball1=new T.InstancedMesh(sg,sm(1),S.length);S.forEach((b,i)=>{mb.makeScale(b[3],b[3],b[3]).setPosition(b[0],b[1],b[2]);ball1.setMatrixAt(i,mb);ba.set([b[4].r,b[4].g,b[4].b,b[5]],i*4)});sg.setAttribute('ak',new T.InstancedBufferAttribute(ba,4));
 const box2=new T.InstancedMesh(bg,bm(-1),B.length),ball2=new T.InstancedMesh(sg,sm(-1),S.length);box2.instanceMatrix=box1.instanceMatrix;ball2.instanceMatrix=ball1.instanceMatrix;
 for(const[m,o]of[[box2,-3],[ball2,-3],[box1,0],[ball1,0]]){m.frustumCulled=false;m.renderOrder=o;scene.add(m)}
 // 地面：電路板的走線就是街道，光像夜車一樣開過去
 const gr=new T.Mesh(new T.PlaneGeometry(W+340,190).rotateX(-Math.PI/2).translate(W/2,0,-55),new T.ShaderMaterial({uniforms:U,transparent:true,vertexShader:`varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,fragmentShader:`uniform float t,lit;varying vec3 w;${H}${FOG}
  float road(vec2 p,float g,float sd,out float pu){float r=floor(p.y/g),x=p.x*.06+h1(r+sd)*9.,j=floor(x),f=fract(x),a=floor(h1(j+r*7.1+sd)*3.)-1.,b=floor(h1(j+1.+r*7.1+sd)*3.)-1.,o=mix(a,b,smoothstep(.45,.55,f))*.22;float y=fract(p.y/g)-.5-o,aw=fwidth(p.y/g)*1.2,l=1.-smoothstep(.045,.045+aw+.02,abs(y));float q=fract(p.x*.022*(h1(r+sd+3.)<.5?1.:-1.)-t*(.05+h1(r*3.+sd)*.07)+h1(r+9.)*7.);pu=l*(exp(-q*26.)+.6*exp(-fract(q+.5)*40.));return l*step(.28,h1(r*1.7+sd));}
  void main(){float a,b;float l1=road(w.xz,1.15,1.,a),l2=road(w.zx,2.3,5.,b);vec3 gold=vec3(1.,.62,.26),o=vec3(.003,.007,.018);o+=gold*(l1*.13+l2*.06)*(.25+.75*lit);o+=(vec3(1.,.82,.52)*a+vec3(.45,.8,1.)*b*step(.28,h1(floor(w.x/2.3)*1.7+5.)))*3.0*lit;
   float av=smoothstep(3.2,0.,abs(w.z-10.5));float ln=1.-smoothstep(.02,.07,abs(fract(w.z*1.4)-.5));float q=fract(w.x*.018-t*.09*(mod(floor(w.z*1.4),2.)*2.-1.)+h1(floor(w.z*1.4))*5.);o+=gold*ln*av*(.16+4.2*exp(-q*22.))*lit;
   vec2 v=w.xz/2.3;vec2 c=floor(v);float d=length(fract(v)-.5)*2.3,ho=step(.82,h2(c));o+=gold*ho*(smoothstep(.26,.22,d)-smoothstep(.15,.11,d))*.32*lit;
   float fr=pow(1.-max(0.,normalize(cameraPosition-w).y),3.);float ed=smoothstep(40.,60.,distance(w.xz,cameraPosition.xz));gl_FragColor=vec4(fog(o,w),mix(mix(.62,.34,fr),1.,ed));
   #include <colorspace_fragment>
  }`}));gr.renderOrder=-1;scene.add(gr);
 // 天空與月亮：月亮是一整片晶圓
 const sky=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:{...U,asp:{value:1},hz:{value:0},px:{value:0}},depthTest:false,depthWrite:false,vertexShader:`varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,1.,1.);}`,fragmentShader:`uniform float t,asp,hz,px;varying vec2 v;${H}void main(){float y=v.y-hz;vec3 c=mix(vec3(.018,.018,.050),vec3(.008,.014,.048),smoothstep(0.,.6,y));c=mix(c,vec3(.002,.004,.016),smoothstep(.4,1.4,y));c+=vec3(.20,.085,.055)*exp(-max(y,0.)*7.)*.34;vec2 q=vec2(v.x*asp+px,v.y)*34.,i=floor(q);float h=h2(i),d=length(fract(q)-vec2(h1(h*9.),h1(h*17.))*.8-.1);c+=vec3(.8,.9,1.)*step(.86,h)*exp(-d*d*190.)*(.5+.5*sin(t*(.6+h)+h*90.))*smoothstep(.05,.4,y);gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`}));sky.frustumCulled=false;sky.renderOrder=-10;scene.add(sky);
 const moon=new T.Mesh(new T.PlaneGeometry(2.6,2.6),new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,vertexShader:`varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform float t;varying vec2 v;${H}void main(){float r=length(v),a=1.-smoothstep(.990,1.,r);a*=smoothstep(.018,.026,length(v-vec2(0.,-1.)));vec2 g=v*vec2(11.,9.),i=floor(g),f=fract(g);float in1=step(length((i+.5+sign(i+.5)*.5)/vec2(11.,9.)),.95);float ln=smoothstep(.0,.055,min(min(f.x,1.-f.x),min(f.y,1.-f.y)));
   float ang=atan(v.y,v.x);vec3 ir=.5+.5*cos(6.283*(vec3(0.,.33,.67)+ang*.32+r*.55+t*.012));vec3 c=mix(vec3(.50,.58,.80),ir*ir,.20)*(.15+.22*pow(.5+.5*sin(ang*2.+.9+t*.03),2.));vec2 u=f*4.;float cell=.84+.16*h2(floor(u)+i*7.);c*=mix(.62,1.,ln)*mix(1.,cell,in1);float lit=step(.93,h2(i+3.))*in1*ln;c+=vec3(1.,.66,.28)*lit*(.9+.5*sin(t*.8+h2(i)*40.));c=mix(c,vec3(.75,.80,1.),smoothstep(.955,.985,r)*.45);c*=.92;
   float gl=exp(-max(r-1.,0.)*9.)*(1.-a)*.26*smoothstep(1.3,1.1,r);gl_FragColor=vec4(mix(vec3(.20,.28,.62),c,a),max(a*.94,gl));
   #include <colorspace_fragment>
  }`}));moon.renderOrder=-9;moon.scale.setScalar(27);scene.add(moon);
 // 光纖：藍光從天邊落進矽光子那座樓
 const X=ids.indexOf('silicon-photonics')*GAP,cu=new T.CatmullRomCurve3([[-62,46,-95],[-34,34,-48],[-17,17,-16],[-10.5,6.2,-2],[-6.6,3.75,0],[-4.6,3.7,0]].map(p=>new T.Vector3(p[0]+X,p[1],p[2])));
 const fb=(rad,core)=>{const m=new T.Mesh(new T.TubeGeometry(cu,140,rad,8),new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:`varying float u;varying vec3 N,w;void main(){u=uv.x;N=normal;w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform float t,lit;varying float u;varying vec3 N,w;void main(){float q=fract(u*5.-t*.42),p=exp(-(1.-q)*7.),e=abs(dot(normalize(cameraPosition-w),normalize(N)));gl_FragColor=vec4(vec3(.16,.50,1.)*(${core?'.7+4.5*p':'(.10+.5*p)*e*e'})*lit,1.);}`}));scene.add(m)};fb(.07,1);fb(.42,0);
 // 光塵
 const pn=mobile?260:520,pp=new Float32Array(pn*3),pr=new Float32Array(pn);for(let i=0;i<pn;i++){pp.set([r()*(W+80)-40,r()*26,r()*34-16],i*3);pr[i]=r()}const pg=new T.BufferGeometry;pg.setAttribute('position',new T.BufferAttribute(pp,3));pg.setAttribute('a',new T.BufferAttribute(pr,1));
 const dust=new T.Points(pg,new T.ShaderMaterial({uniforms:{...U,pr:{value:1}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:`attribute float a;uniform float t,pr;varying float v;varying vec3 c;void main(){vec3 p=position;p.y=mod(p.y+t*(.25+a*.5),26.);p.x+=sin(t*.3+a*50.)*.8;v=sin(p.y/26.*3.14)*(.35+.65*sin(t*(.6+a)+a*80.)*.5+.3);c=a<.25?vec3(.5,.8,1.):vec3(1.,.76,.42);vec4 q=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=min(pr*(30.+a*60.)/-q.z,pr*9.);}`,fragmentShader:`uniform float lit;varying float v;varying vec3 c;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c*pow(max(0.,1.-d),2.)*v*lit,1.);}`}));dust.frustumCulled=false;scene.add(dust);
 return{scene,U,ids,sky,moon,dust,W}}
