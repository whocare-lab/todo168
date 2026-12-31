import * as T from '../lib/three.module.min.js';
import {mat,ADD,rnd,U} from './common.js';
/* 魚群：繞成一座旋轉的塔 */
export function fish(mobile){const N=mobile?420:760,sh=[[.5,0,0],[.28,.10,.045],[.02,.135,.055],[-.26,.05,.02],[-.52,.17,0]],p=[],ix=[];
 for(const[x,h,w]of sh){const f=x<-.5?.17:0;p.push(x,h,0,x+f,0,w,x,-h,0,x+f,0,-w)}   // 尾鰭分岔for(let i=0;i<4;i++)for(let j=0;j<4;j++){const a=i*4+j,b=i*4+(j+1)%4;ix.push(a,b,a+4,b,b+4,a+4)}
 const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();const s=[];for(let i=0;i<N;i++)s.push(rnd(),rnd(),rnd(),rnd());g.setAttribute('s',new T.InstancedBufferAttribute(new Float32Array(s),4));g.instanceCount=N;
 const m=new T.Mesh(g,mat(`attribute vec4 s;uniform float t;varying vec3 n,v;varying float S,Y;void main(){float y=(s.y-.5)*17.;float R=2.2+s.z*s.z*2.8+sin(y*.33+t*.2)*1.2+abs(y)*.10;float a=s.x*6.2832+t*(.42+.1*s.w)*(3.2/R);
   vec3 q=position*(.62+.35*s.w);q.z+=sin(t*7.+s.x*50.+q.x*5.)*.05*(.5-q.x);float yw=a+1.5708+.12*sin(t+s.w*9.);float c=cos(yw),d=sin(yw);vec3 w=vec3(q.x*c-q.z*d,q.y,q.x*d+q.z*c);vec3 nn=vec3(normal.x*c-normal.z*d,normal.y,normal.x*d+normal.z*c);
   vec3 P=vec3(cos(a)*R+4.5+sin(y*.2+t*.15)*1.2,y+sin(t*.5+s.w*6.)*.3-23.,sin(a)*R-21.)+w;vec4 e=viewMatrix*vec4(P,1.);v=-e.xyz;n=mat3(viewMatrix)*nn;S=s.w;Y=normal.y;gl_Position=projectionMatrix*e;}`,
  `varying vec3 n,v;varying float S,Y;uniform float t,cy;void main(){vec3 N=normalize(n);if(dot(N,v)<0.)N=-N;float r=length(v);float g=pow(max(dot(N,normalize(vec3(.25,.75,.6))),0.),7.);float day=exp(cy*.035);vec3 c=mix(vec3(.05,.17,.23),vec3(.32,.55,.60),smoothstep(.3,-.6,Y))*(.35+day)+vec3(1.,.96,.84)*g*(1.1*day+.35);gl_FragColor=vec4(mix(c,wc(cy),fogA(r)*.9),1.);}`,{side:T.DoubleSide}));m.frustumCulled=false;return m}
/* 水母 */
export function jellies(){const p=[],a=[],ix=[],n=[];const q=(nu,nv,f,k)=>{const o=p.length/3;for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const r=f(i/nu,j/nv);p.push(r[0],r[1],r[2]);a.push(k,i/nu,j/nv)}for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const b=o+i*(nv+1)+j;ix.push(b,b+1,b+nv+1,b+1,b+nv+2,b+nv+1)}};
 q(22,40,(u,v)=>{const f=u*1.72,r=Math.sin(f)*(1+.05*Math.cos(v*Math.PI*32)*u**6),y=Math.cos(f)*.82;return[r*Math.cos(v*6.2832),y,r*Math.sin(v*6.2832)]},0);
 q(14,32,(u,v)=>{const f=u*1.5;return[Math.sin(f)*.72*Math.cos(v*6.2832),Math.cos(f)*.5+.05,Math.sin(f)*.72*Math.sin(v*6.2832)]},1);
 for(let i=0;i<18;i++){const b=i/18*6.2832,L=3.2+(i%5)*.55;q(26,1,(u,v)=>[Math.cos(b)*.95+(v-.5)*.028*Math.sin(b),-.12-u*L,Math.sin(b)*.95-(v-.5)*.028*Math.cos(b)],2)}
 for(let i=0;i<5;i++){const b=i/5*6.2832;q(30,4,(u,v)=>{const w=.24*(1-u*.7),k=(v-.5)*w+Math.sin(u*26+v*4+i)*.05*(1-u);return[Math.cos(b)*(.16+.1*u)+k*Math.sin(b),.1-u*2.5,Math.sin(b)*(.16+.1*u)-k*Math.cos(b)]},3)}
 const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('a',new T.Float32BufferAttribute(a,3));g.setIndex(ix);g.computeVertexNormals();
 const Q=[[-5.5,-39,-15,1.1],[6.5,-43,-20,1.6],[-9,-47,-24,2],[3.6,-49.5,-14,.8],[-4.2,-54,-17,1.2],[9,-56,-25,2],[-1,-36,-26,1.5],[2.5,-58.5,-22,1.1]];g.setAttribute('s',new T.InstancedBufferAttribute(new Float32Array(Q.flat()),4));g.instanceCount=Q.length;
 const m=new T.Mesh(g,mat(`attribute vec3 a;attribute vec4 s;uniform float t;varying vec3 n,v,A;varying float H;void main(){A=a;H=fract(s.x*1.37+s.z*.31);float ph=t*1.25+s.x*3.;float d=a.x<1.5?0.:-position.y;float b=sin(ph-(a.x<.5?a.y*.9:0.)-d*.9);vec3 q=position;float o=a.x<1.5?a.y:1.;q.xz*=1.-.16*b*o*(a.x<1.5?1.:exp(-d*.35));q.y+=.10*b*(1.-o)+(a.x>1.5?.08*b:0.);q.xz+=vec2(sin(d*1.3-t*.9+s.y),cos(d*1.1-t*.8+s.x))*.13*d;
   float tl=.22*sin(s.y);q.xy=mat2(cos(tl),sin(tl),-sin(tl),cos(tl))*q.xy;vec3 P=q*s.w+s.xyz+vec3(sin(t*.11+s.x)*1.2,sin(t*.17+s.y)*1.4+.25*sin(ph-1.),0.);vec4 e=viewMatrix*vec4(P,1.);v=-e.xyz;n=mat3(viewMatrix)*normal;gl_Position=projectionMatrix*e;}`,
  `varying vec3 n,v,A;varying float H;uniform float t;void main(){float r=length(v);float f=1.-abs(dot(normalize(n),normalize(v)));vec3 c=mix(vec3(.30,.70,1.),vec3(1.,.55,.72),H);float k;
   if(A.x<.5){k=pow(f,2.6)*.75+.05+.16*smoothstep(.93,1.,A.y)+.10*pow(abs(cos(A.z*50.27)),18.)*A.y;}else if(A.x<1.5){k=pow(f,1.6)*.32+.05;c=mix(c,vec3(1.,.85,.6),.5);}else if(A.x<2.5)k=.34*(1.-A.y);else{k=(.10+.28*f)*(1.-A.y);c=mix(c,vec3(1.,.8,.75),.4);}
   gl_FragColor=vec4(c*k*exp(-r*.035)*1.35,1.);}`,{...ADD,side:T.DoubleSide}));m.frustumCulled=false;return m}
/* 從海底的書升起的字 */
export function column(mobile){const N=mobile?620:1000,p=new Float32Array(N*3),a=[];for(let i=0;i<N;i++)a.push(rnd(),rnd(),Math.floor(rnd()*64),rnd());const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('a',new T.Float32BufferAttribute(a,4));
 const m=new T.Points(g,mat(`attribute vec4 a;uniform float t,px;varying vec4 A;varying float K;void main(){A=a;float h=pow(fract(a.x+t*.010*(.7+a.w*.6)),1.35)*70.;float R=.25+h*.045+a.y*(.5+h*.055);float g=a.y*6.2832*7.+h*.42+t*.06;vec3 P=vec3(cos(g)*R+sin(h*.09)*2.4*smoothstep(4.,20.,h),-69.4+h,sin(g)*R-11.-h*.09);vec4 e=viewMatrix*vec4(P,1.);gl_Position=projectionMatrix*e;gl_PointSize=min(px/-e.z*(.13+.13*a.w),px*.05);K=smoothstep(0.,1.2,h)*(.95*exp(-h*.055)+.16)*smoothstep(1.5,5.,-e.z)*smoothstep(70.,60.,h);}`,
  'uniform sampler2D atlas;uniform float t;varying vec4 A;varying float K;void main(){float m=texture2D(atlas,(vec2(mod(A.z,8.),floor(A.z/8.))+gl_PointCoord*.94+.03)/8.).r;gl_FragColor=vec4(mix(vec3(1.,.80,.48),vec3(1.,.95,.82),A.w)*m*K*(.7+.3*sin(t+A.w*40.)),1.);}',ADD));m.frustumCulled=false;return m}
/* 海底與會發光的書 */
export function seabed(){const g=new T.Group(),O=new T.Vector3(0,-70.55,-11);
 const G=new T.PlaneGeometry(130,90,130,110);G.rotateX(-Math.PI/2);const P=G.attributes.position;const hs=(x,z)=>{const d=Math.hypot(x,z);return Math.sin(x*.21+z*.1)*.35+Math.sin(z*.33-x*.13+2)*.3+Math.max(0,d-9)*.085+Math.max(0,d-20)*.12+Math.sin(x*.9+z*.7)*.05};const h0=hs(0,0);
 for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i),k=Math.min(1,Math.hypot(x,z)/5);P.setY(i,(hs(x,z)-h0)*k*k)}G.computeVertexNormals();
 const L=`vec3 lit(vec3 w,vec3 n){vec3 l=vec3(0.,-69.2,-11.)-w;float d=length(l);return vec3(1.,.70,.36)*max(dot(n,l/d)*.8+.2,0.)*5.2/(1.2+d*d*.42)*(.94+.06*sin(t*1.3));}`;
 const fl=new T.Mesh(G,mat('varying vec3 w,n;void main(){n=normal;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
 'varying vec3 w,n;uniform float t,cy,end;'+L+`void main(){vec2 p=w.xz;float a=fb(p*.35)*3.;float rp=sin(p.y*7.+p.x*1.6+a*3.);float e=.02;vec3 N=normalize(normalize(n)+vec3((fb(p*5.+e)-fb(p*5.))*2.,0.,cos(p.y*7.+p.x*1.6+a*3.)*.34));float gr=.75+.5*h1(floor(p*90.));
  vec3 al=mix(vec3(.30,.27,.25),vec3(.52,.46,.38),fb(p*1.3))*gr*(.86+.14*rp);vec3 c=al*(lit(w,N)+vec3(.022,.05,.10)*(.4+N.y));float r=length(w-cameraPosition);c=mix(c,wc(cy),fogA(r*1.25));gl_FragColor=vec4(c,1.);}`));fl.position.copy(O);g.add(fl);
 // 書：兩疊有厚度的紙，書頁自然拱起，書背落在中間
 const bk=new T.Group();bk.position.set(0,-70.5,-11);bk.rotation.set(.30,.22,0);bk.scale.setScalar(1.12);g.add(bk);
 const crv=(u,l)=>{// u 0 書背→1 書口；l 0 底→1 最上面一頁
  const H=.10+l*.34;return[u*1.62-.02*l*u,H*Math.pow(Math.sin(Math.min(1,u*3.2)*1.5708),.8)*(1-u*.42)+Math.sin(u*Math.PI)*.10*l+.02]};
 const pm=(em)=>mat('varying vec3 w,n,q;varying vec2 u;void main(){u=uv;q=position;n=normalize(mat3(modelMatrix)*normal);vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
  'varying vec3 w,n,q;varying vec2 u;uniform float t,cy;'+(em==1?`void main(){vec2 k=vec2(u.x,1.-u.y);float in_=smoothstep(.09,.10,k.x)*smoothstep(.93,.92,k.x)*smoothstep(.07,.08,k.y)*smoothstep(.93,.92,k.y);
    float ln=k.y*17.;float row=floor(ln);float bar=smoothstep(.30,.36,fract(ln))*smoothstep(.72,.66,fract(ln));float wd=step(.16,ns(vec2(k.x*34.+row*7.3,row*3.1)));float en=step(k.x,.70+.23*step(.24,h1(vec2(row,4.))));float ink=in_*bar*wd*en;
    float gl=.72+.38*exp(-u.x*1.9)+.05*sin(t*1.3);vec3 c=vec3(1.05,.86,.58)*gl;c=mix(c,vec3(.42,.21,.07),ink*.62);float rd=exp(-pow((ln-mod(t*.8,20.)),2.)*.5)*in_;c+=vec3(.35,.26,.12)*rd;gl_FragColor=vec4(c,1.);}`
  :em==2?`void main(){float s=.55+.45*sin(q.y*330.);vec3 c=vec3(.86,.62,.36)*(.42+.30*s)*(.6+q.y*1.5);gl_FragColor=vec4(c,1.);}`:`void main(){gl_FragColor=vec4(vec3(.16,.055,.03)*(.7+.6*fb(q.xz*9.)),1.);}`),{side:T.DoubleSide});
 const D=2.35;for(const sd of[1,-1]){const top=new T.PlaneGeometry(1,1,40,1);const tp=top.attributes.position,uv=top.attributes.uv;for(let i=0;i<tp.count;i++){const u=uv.getX(i),z=(.5-uv.getY(i))*D,[x,y]=crv(u,1);tp.setXYZ(i,x*sd,y,z)}if(sd<0){for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i))}top.computeVertexNormals();bk.add(new T.Mesh(top,pm(1)));
  for(const e of[-1,1]){const s=new T.PlaneGeometry(1,1,40,4),a=s.attributes.position,b=s.attributes.uv;for(let i=0;i<a.count;i++){const u=b.getX(i),l=b.getY(i),[x,y]=crv(u,1);a.setXYZ(i,x*sd,.02+(y-.02)*l,e*D/2)}s.computeVertexNormals();bk.add(new T.Mesh(s,pm(2)))}
  const s=new T.PlaneGeometry(1,1,4,4),a=s.attributes.position,b=s.attributes.uv,[x1,y1]=crv(1,1);for(let i=0;i<a.count;i++)a.setXYZ(i,x1*sd,.02+(y1-.02)*b.getY(i),(b.getX(i)-.5)*D);bk.add(new T.Mesh(s,pm(2)));
  const cv=new T.Mesh(new T.BoxGeometry(1.74,.045,D+.18),pm(3));cv.position.set(.86*sd,-.005,0);bk.add(cv);
  // 幾頁正在翻起來
  for(let k=0;k<3;k++){const f=new T.PlaneGeometry(1,1,24,1),fp=f.attributes.position,fu=f.attributes.uv,an=(sd>0?[.55,.95,1.32]:[.42,.8,1.2])[k];for(let i=0;i<fp.count;i++){const u=fu.getX(i),z=(.5-fu.getY(i))*D*.995,th=an+(1-u)*.42-u*.36;let x=0,y=.36;const n=12;for(let j=0;j<n;j++){const s=u*(j+.5)/n,g=an+.55*(1-s)-.62*s;x+=Math.cos(g)*u/n*1.55;y+=Math.sin(g)*u/n*1.55}fp.setXYZ(i,x*sd,y,z)}f.computeVertexNormals();bk.add(new T.Mesh(f,pm(1)))}}
 // 光暈與往上的光
 const glow=new T.Mesh(new T.PlaneGeometry(26,26),mat('varying vec2 u;void main(){u=uv-.5;vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);p.xy+=position.xy;gl_Position=projectionMatrix*p;}','varying vec2 u;uniform float t;void main(){float d=length(u)*2.;float up=exp(-pow(u.x*(7.-u.y*7.),2.))*smoothstep(-.02,.1,u.y)*smoothstep(.5,.05,u.y);gl_FragColor=vec4(vec3(1.,.66,.32)*(exp(-d*8.)*.40+up*.13*(.8+.2*ns(vec2(u.x*22.,t*.3)))),1.);}',{...ADD,depthTest:false}));glow.position.set(0,-69.7,-10.6);glow.frustumCulled=false;g.add(glow);
 return{g}}
/* 作品：每一件都在一顆氣泡裡 */
export function bubbles(WORKS,DEPTH,mini,calm){const g=new T.Group(),L=new T.TextureLoader(),all=[];let wide=false,night=null;const R=1.5;
 WORKS.forEach((w,i)=>{if(!w.art)return;const b=new T.Group(),tx=L.load(`art/${w.art}.webp`,()=>m.uniforms.on.value=1);tx.generateMipmaps=true;tx.minFilter=T.LinearMipmapLinearFilter;tx.anisotropy=4;
  const m=mat('varying vec2 u;varying vec3 vp,vc;varying float vr;void main(){u=uv;vec4 p=modelViewMatrix*vec4(position,1.);vp=p.xyz;vc=(modelViewMatrix*vec4(0.,0.,1.05/1.16,1.)).xyz;vr=1.5/1.16*length(modelViewMatrix[0].xyz);gl_Position=projectionMatrix*p;}',`varying vec2 u;varying vec3 vp,vc;varying float vr;uniform sampler2D im;uniform float t,on,neb;void main(){vec2 q=u*2.-1.;float r=length(q);if(r>1.)discard;float e=smoothstep(1.,.90,r);
   // 星空在球心後方，偏離畫面中央時沿著球緣裁掉
   if(neb>.5){r=length(cross(vc,normalize(vp)))/vr;if(r>.985)discard;e=smoothstep(.985,.88,r);}
   if(neb>.5){vec2 p=q*1.25;float b=dot(p,vec2(.42,.91));float m=fb(p*2.2+vec2(t*.012,1.)),m2=fb(p*4.6-vec2(t*.016,3.));vec3 c=mix(vec3(.018,.026,.085),vec3(.055,.040,.150),m);float band=exp(-pow((b+(m-.5)*.7)*2.1,2.));c+=band*(vec3(.13,.17,.42)*m2+vec3(.38,.20,.34)*pow(m2,3.)*1.5);
    for(int k=0;k<3;k++){float s=11.+float(k)*13.;vec2 g=p*s+float(k)*7.3;vec2 i=floor(g),f=fract(g)-.5;float h=h1(i);vec2 o=(vec2(h1(i+3.),h1(i+9.))-.5)*.6;c+=mix(vec3(.8,.9,1.),vec3(1.,.86,.62),h1(i+5.))*step(.74-band*.22,h)*smoothstep(.15-.02*float(k),0.,length(f-o))*(.45+.55*sin(t*(.6+h*2.)+h*50.));}
    c*=1.1-.55*r*r*r;gl_FragColor=vec4(c,e);return;}
   vec2 d=q*(1.-.16*(1.-r*r))*1.02;vec2 k=vec2(d.x*.667,d.y)*.5+.5;vec3 c=texture2D(im,k).rgb*on;c*=1.06-.42*r*r*r;gl_FragColor=vec4(c,e);}`,{transparent:true,depthWrite:false},{im:{value:tx},on:{value:0},neb:{value:w.art=='night'?1:0}});
  const d=new T.Mesh(new T.CircleGeometry(R*.955,72),m);d.renderOrder=5;
  const sh=new T.Mesh(new T.SphereGeometry(R,64,40),mat('uniform float t;varying vec3 n,v,o;void main(){o=position;vec3 q=position+normal*(sin(position.y*2.6+t*1.1)*.014+sin(position.x*3.1-t*.9)*.012);vec4 p=modelViewMatrix*vec4(q,1.);v=-p.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*p;}',
   `varying vec3 n,v,o;uniform float t,cy;void main(){vec3 N=normalize(n),V=normalize(v);float f=1.-max(dot(N,V),0.);float th=f*5.+fb(o.xy*1.1+t*.06)*4.;vec3 ir=.5+.5*cos(th+vec3(0.,2.1,4.2));vec3 c=(ir*.55+vec3(.5,.75,.85)*.6)*pow(f,3.4)*1.0+ir*.035;
    float a=pow(max(dot(N,normalize(vec3(-.45,.72,.52))),0.),70.)*.9+pow(max(dot(N,normalize(vec3(.55,-.62,.5))),0.),36.)*.18;float ar=smoothstep(.05,.0,abs(length(N.xy-vec2(-.05,.0))-.86))*smoothstep(.35,.85,dot(normalize(N.xy+1e-4),normalize(vec2(-.6,.8))));gl_FragColor=vec4(c+vec3(1.,.98,.92)*(a+ar*.30),1.);}`,ADD));sh.renderOrder=6;
  b.add(d,sh);b.userData={i,m,id:w.art};if(w.art=='night'){night=moonlit(mini());b.add(night.g);d.position.z=-1.05;d.scale.setScalar(1.16)}g.add(b);all.push(b)});
 return{g,layout(w,cam,h,tops){wide=w;const th=Math.tan(cam.fov*Math.PI/360),z=6.6,H=th*z,W=H*cam.aspect,u=2*H/h;for(const b of all){b.position.z=-z;
   if(w){b.scale.setScalar(Math.min(1.25,H*.62/R,W*.40/R));b.userData.x=W*.46;b.userData.y=0;continue}
   const top=16,free=Math.max(90,tops[b.userData.i]-top-22),d=Math.min(free,W*.74*2/u);b.scale.setScalar(d*u/2/R);b.userData.x=0;b.userData.y=H-(top+free/2)*u-.13}
   night?.size(all.find(b=>b.userData.id=='night').scale.x)},
  tick(t,s,cam){for(const b of all){const{i,x,y}=b.userData;b.visible=Math.abs(s-i)<1.15;b.position.x=x+Math.sin(t*.4+i*2)*.06;b.position.y=DEPTH[i]+y+Math.sin(t*.55+i)*.07+(s-i)*1.5;b.rotation.y=Math.atan2(-b.position.x,6.6)*.35;if(b.visible)play(b.userData,Math.abs(s-i))}night?.tick(t)}}
 // 走近時才載入動態畫面，離開就停。省電模式擋下播放時，仍顯示原圖
 function play(d,far){if(d.id=='night'||calm())return;if(!d.v){if(far>.7)return;const v=d.v=document.createElement('video');v.muted=v.loop=v.playsInline=true;v.setAttribute('playsinline','');v.src=`vid/${d.id}.mp4`;v.addEventListener('playing',()=>{const x=new T.VideoTexture(v);x.colorSpace=T.NoColorSpace;d.m.uniforms.im.value=x;d.m.uniforms.on.value=1},{once:true})}
  const go=far<.6&&!document.hidden;if(go&&v_(d)){d.p=1;d.v.play().catch(()=>{})}else if(!go&&d.p){d.p=0;d.v.pause()}}
 function v_(d){return!d.p}}
/* 十八夜航：小星鯨與十八顆月亮，月相由新月到滿月再回到新月 */
function moonlit(w){const g=new T.Group(),K=.176,sz={value:1};w.scale.setScalar(K);g.add(w);const N=18,p=[],a=[];for(let i=0;i<N;i++){const h=i/N*6.2832;p.push(Math.cos(h)*1.22,0,Math.sin(h)*1.02);a.push(i)}
 const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(p,3));o.setAttribute('a',new T.Float32BufferAttribute(a,1));
 const m=new T.Points(o,mat(`attribute float a;uniform float t,px,sz;varying float I,L;void main(){I=a;float c=mod(t*.9,18.);float d=abs(a-c);d=min(d,18.-d);L=exp(-d*d*1.2);vec4 e=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*e;gl_PointSize=sz*px/-e.z*(.23+.10*L);}`,
  `varying float I,L;void main(){vec2 q=(gl_PointCoord*2.-1.)*vec2(1.,-1.)*2.1;float r=length(q);float h=I/18.*6.2832;float gl=exp(-r*1.7)*(.12+.6*L);vec3 c=vec3(1.,.84,.56)*gl*smoothstep(2.1,1.4,r);if(r<1.){vec3 n=vec3(q,sqrt(1.-r*r));float l=smoothstep(-.05,.35,dot(n,vec3(sin(h),0.,-cos(h))));c+=mix(vec3(.05,.07,.13),vec3(1.,.88,.66)*(.42+.55*fb(q*2.2+I*3.)),l)*smoothstep(1.,.9,r)*(.75+.35*L);}gl_FragColor=vec4(c,1.);}`,ADD,{sz}));m.renderOrder=5.6;m.frustumCulled=false;
 const lo=new T.BufferGeometry(),lp=[];for(let i=0;i<=120;i++){const h=i/120*6.2832;lp.push(Math.cos(h)*1.22,0,Math.sin(h)*1.02)}lo.setAttribute('position',new T.Float32BufferAttribute(lp,3));const l=new T.Line(lo,mat('void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}','void main(){gl_FragColor=vec4(vec3(1.,.82,.52)*.22,1.);}',ADD));l.renderOrder=5.4;l.frustumCulled=false;
 const ring=new T.Group();ring.add(l,m);ring.rotation.set(.74,0,-.16,'ZXY');g.add(ring);
 return{g,size:s=>{sz.value=s;w.userData.sz.value=K*s*1.35},tick:t=>{ring.children.forEach(c=>c.rotation.y=t*.07);w.rotation.set(-.30+.10*Math.sin(t*.5),-.62+Math.sin(t*.23)*.20,.15+.05*Math.sin(t*.6),'YZX');w.position.set(.13,.0+Math.sin(t*.7)*.035,-.05)}}}
/* 海雪與小氣泡 */
export function snow(mobile){const N=mobile?900:1600,p=new Float32Array(N*3),a=[];for(let i=0;i<N;i++){a.push(rnd(),rnd(),rnd(),rnd())}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('a',new T.Float32BufferAttribute(a,4));
 const m=new T.Points(g,mat(`attribute vec4 a;uniform float t,px,cy;varying float K,W;void main(){vec3 P=vec3((a.x-.5)*30.+sin(t*.2+a.w*40.)*.5,0.,-1.5-a.z*24.);float sp=(a.w>.93?.55:-.10-.12*a.w);P.y=mod(a.y*24.+t*sp-cy,24.)-12.+cy;W=step(.93,a.w);vec4 e=viewMatrix*vec4(P,1.);gl_Position=projectionMatrix*e;gl_PointSize=max(1.3,px/-e.z*(W>.5?.05:.016+.02*a.w));K=(.12+.5*a.w*a.w)*smoothstep(1.,3.,-e.z)*step(P.y,-.05)*exp(e.z*.03);}`,
  'varying float K,W;void main(){float d=length(gl_PointCoord-.5)*2.;float m=W>.5?smoothstep(1.,.85,d)*(.18+smoothstep(.55,.9,d)):smoothstep(1.,.1,d);gl_FragColor=vec4(vec3(.72,.92,.95)*m*K,1.);}',ADD));m.frustumCulled=false;return m}
