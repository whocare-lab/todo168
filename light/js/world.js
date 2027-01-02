// 場景：讀模型、材質、預先算好的光線、反射探針、地板倒影、傳送門式剔除、後製
import * as T from 'three';
import {unzlibSync} from '../lib/fflate.module.js';
import {L,MODEL,LM,ZONES as Z,MOVED} from './data.js';
import {creatures} from './life.js';import * as SIGN from './sign.js';
export const V=(x,y,z=0)=>new T.Vector3(x,z,-y);            // 平面圖座標 -> three 座標
export const ZONES=Z.map(z=>z.id);
// 每一區看得到哪些鄰區（洞穴彎曲，視線自然被擋住）
const SEE={street:['hall','mine'],hall:['street','mine','lantern'],mine:['hall','vein'],vein:['mine','sea'],sea:['vein','arcade','gorge'],arcade:['sea','gorge'],gorge:['arcade','lantern'],lantern:['gorge','hall']},SKY=new Set(['street','sea','gorge','lantern']);
export const PROBE={street:[0,-4,2.4],hall:[1.8,4,2.4],mine:[-1.2,18.6,1.8],vein:[-13,28,2.4],sea:[-31,36.6,2.4],arcade:[-2,42,2.2],gorge:[19.6,31,2.6],lantern:[17.5,14,2.6]};
const mobile=matchMedia('(pointer:coarse)').matches,LITE=mobile?'m/':'';   // 手機用較小的材質，進場快很多
export class World{
 constructor(canvas,onProgress){
  this.r=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',stencil:false});
  this.r.toneMapping=T.NoToneMapping;this.r.info.autoReset=false;this.r.setClearColor(0x05080f);
  this.scene=new T.Scene();this.scene.fog=new T.FogExp2(0x101a30,.0021);
  this.cam=new T.PerspectiveCamera(70,1,.06,900);this.cam.rotation.order='YXZ';
  this.zone={};for(const z of ZONES){const g=this.zone[z]=new T.Group();this.scene.add(g)}
  this.arts={};this.floors=[];this.envMats={};this.time={value:0};this.pr=Math.min(devicePixelRatio||1,mobile?2:1.75);
  this.onP=onProgress;this.tx={};this.grade=new T.Vector3(1,1,1);
 }
 /* 進度：下載占 62%，其餘留給組裝；手機每忙約 45 毫秒就喘一口氣，畫面才不會凍住 */
 tick(n){this.done=(this.done||0)+n;this.prog(Math.min(1,this.done/this.total)*.62)}
 prog(p){this.pmax=Math.max(this.pmax||0,p);this.onP(this.pmax)}
 async breathe(force){const n=performance.now();if(!force&&n-(this.bt||0)<45)return;await new Promise(r=>{let d=0;const f=()=>{if(!d){d=1;r()}};requestAnimationFrame(()=>setTimeout(f));setTimeout(f,80)});this.bt=performance.now()}
 img(url,srgb,rep=true){
  const t=new T.Texture();t.flipY=false;t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;
  t.anisotropy=Math.min(8,this.r.capabilities.getMaxAnisotropy());
  const im=new Image();im.decoding='async';im.src=url;this.total+=1;
  this.jobs.push(new Promise((ok)=>{im.onload=async()=>{try{await im.decode()}catch{}t.image=im;t.needsUpdate=true;this.tick(1);ok()};im.onerror=()=>{this.tick(1);ok()}}));return t}
 /* 作品圖：先進場，圖在背後依走到的順序補上 */
 later(url,room){const t=new T.Texture();t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(8,this.r.capabilities.getMaxAnisotropy());(this.queue??=[]).push({url,room,t});return t}
 async hang(){const q=this.queue||[],one=j=>new Promise(ok=>{const im=new Image();im.decoding='async';im.onload=()=>{j.t.image=im;j.t.needsUpdate=true;ok()};im.onerror=()=>{if(j.re)return ok();j.re=1;setTimeout(()=>im.src=j.url+'?r=1',1500)};im.src=j.url});
  const next=()=>{if(!q.length)return null;const v=this.vis,k=v?q.findIndex(j=>j.room==this.cur):-1,n=k<0&&v?q.findIndex(j=>v.has(j.room)):k;return q.splice(n<0?0:n,1)[0]};
  await Promise.all([0,1,2,3].map(async()=>{for(let j;j=next();)await one(j)}))}
 async load(){
  this.total=6;this.jobs=[];const tx=this.tx;
  for(const n of ['walnut','marble','concrete','brick','setts','linen','plaster','rock','hex','cement','majolica']){tx[n]={c:this.img(`tex/${LITE}${n}_c.webp`,1),n:this.img(`tex/${LITE}${n}_n.webp`)};if(n!='linen'&&n!='plaster')tx[n].r=this.img(`tex/${LITE}${n}_r.webp`)}
  const lm={};for(const k in LM){lm[k]=this.img(`lm/${LITE}${k}.webp`,1,false);lm[k].channel=1;lm[k].generateMipmaps=false;lm[k].minFilter=T.LinearFilter}
  this.labels=this.img(`tex/${LITE}labels.webp`,1,false);
  this.reflU={tRefl:{value:null},uRes:{value:new T.Vector2(1,1)},uT:this.time};
  const bin=import('./model.js').then(m=>{const a=atob(m.default),u=new Uint8Array(a.length);for(let i=0;i<a.length;i++)u[i]=a.charCodeAt(i);const d=unzlibSync(u);this.tick(6);return d});
  this.pieces={};this.doors={};const mats={},cl={};
  const rep=(t,k)=>{const id=k;if(cl[t.uuid+id])return cl[t.uuid+id];const c=t.clone();c.repeat.set(1/k,1/k);this.clones.push([c,t]);return cl[t.uuid+id]=c};
  const mat=(m,obj,z)=>{const lk=obj.startsWith('floor')?'floor':obj,k=m+'|'+lk+'|'+z;if(mats[k])return mats[k];const d=L.materials[m];const col=new T.Color(d.c);let M;
   if(m=='e_lantern')return mats[k]=this.lanM??=lanternMat(this.time);
   if(d.e||d.far){M=new T.MeshBasicMaterial({color:d.e?col.multiplyScalar(d.e):col})}
   else{M=new T.MeshStandardMaterial({color:col,roughness:d.r??1,metalness:d.m||0});if(d.boost)M.color.multiplyScalar(d.boost);
    if(d.t){const t=tx[d.t];M.map=rep(t.c,d.s);M.normalMap=rep(t.n,d.s);if(t.r){M.roughnessMap=rep(t.r,d.s);M.roughness=1}
     const ns={linen:.55,plaster:.35,concrete:.6,brick:1.1,setts:1,walnut:.6,marble:.5,rock:1,hex:.8,cement:.5,majolica:1.1}[d.t];M.normalScale.set(ns,ns)}
    if(lm[lk]){M.lightMap=lm[lk];M.lightMapIntensity=LM[lk]*Math.PI*this.expo(z)}
    if(obj=='door_sign'){M.emissive=new T.Color('#e8a94e');M.emissiveIntensity=.42}
    if(m=='goldp'||m=='gilt'&&z!='street'&&obj!='door_sign'){M.emissive=new T.Color('#c98a34');M.emissiveIntensity=z=='tb'?.05:z=='hall'?.30:.14}
    if(d.floor)this.floorMat(M,m);else(this.envMats[z]??=[]).push(M);
    if(m.startsWith('leaf')||m=='paperw')M.side=T.DoubleSide}
   return mats[k]=M};
  {let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(SIGN.P.map(v=>v/2000),3));g.setIndex(SIGN.I);g=g.toNonIndexed();g.computeVertexNormals();
   /* 正面亮金、側面暗銅，筆畫才分得開 */{const n=g.attributes.normal,c=new Float32Array(n.count*3);for(let i=0;i<n.count;i++){const f=n.getZ(i)>.7;c.set(f?[1,.70,.30]:[.10,.045,.015],i*3)}g.setAttribute('color',new T.BufferAttribute(c,3))}const M=new T.MeshBasicMaterial({vertexColors:true});const me=new T.Mesh(g,M);me.name='door_sign';this.zone.street.add(me)}
  this.clones=[];
  const D=await bin;const rd=(p,n,s)=>{const o=s==1?new Uint8Array(n):s==2?new Uint16Array(n):new Uint32Array(n),b=new Uint8Array(o.buffer);for(let k=0;k<s;k++)for(let i=0;i<n;i++)b[i*s+k]=D[p+k*n+i];return o};
  const un=(a,sg)=>{const o=sg?new Int8Array(a.length):a;let v=0;for(let i=0;i<a.length;i++){v+=a[i];o[i]=v}return o};
  for(const m of MODEL){await this.breathe();
   let p=m.at;const n=m.v,rk=m.m=='rock',ch=[];const u16=()=>{ch.push(un(rd(p,n,2)));p+=n*2},u8=s=>{ch.push(un(rd(p,n,1),s));p+=n};
   for(let k=0;k<3;k++)u16();for(let k=0;k<3;k++)u8(1);if(rk)for(let k=0;k<5;k++)u8();else for(let k=0;k<2+m.l*2;k++)u16();
   const is=n>65535?4:2,id=rd(p,m.i,is);let hi=0;for(let i=0;i<m.i;i++){const c=id[i];id[i]=hi-c;if(c==0)hi++}
   const g=new T.BufferGeometry(),pos=new Float32Array(n*3),nor=new Int8Array(n*4);
   for(let i=0;i<n;i++)for(let k=0;k<3;k++){pos[i*3+k]=m.mn[k]+ch[k][i]/65535*m.s[k];nor[i*4+k]=ch[3+k][i]}
   g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(nor,4,true));g.setIndex(new T.BufferAttribute(id,1));
   if(rk){const l=new Uint8Array(n*4),w=new Uint8Array(n*4);for(let i=0;i<n;i++){for(let k=0;k<3;k++)l[i*4+k]=ch[6+k][i];w[i*4]=ch[9][i];w[i*4+1]=ch[10][i]}g.setAttribute('aL',new T.BufferAttribute(l,4,true));g.setAttribute('aW',new T.BufferAttribute(w,4,true));const z=m.o.slice(5);const me=new T.Mesh(g,this.rockMat(m.r,z));me.matrixAutoUpdate=false;this.zone[z].add(me);continue}
   const uv=new Float32Array(n*2);for(let i=0;i<n;i++)for(let k=0;k<2;k++)uv[i*2+k]=m.um[k]+ch[6+k][i]/65535*m.us[k];g.setAttribute('uv',new T.BufferAttribute(uv,2));
   if(m.l){const u=new Uint16Array(n*2);for(let i=0;i<n;i++){u[i*2]=ch[8][i];u[i*2+1]=ch[9][i]}g.setAttribute('uv1',new T.BufferAttribute(u,2,true))}
   const tb=m.o.startsWith('tb_'),z=tb?'hall':m.o.startsWith('door')||m.o=='far'?'street':m.o.split('_')[1];
   const me=new T.Mesh(g,mat(m.m,tb?'tb':m.o,tb?'tb':z));me.matrixAutoUpdate=false;me.userData.m=m.m;
   if(L.materials[m.m].floor){this.floors.push(me);me.userData.floor=1}
   if(tb){const k=m.o.slice(3);if(!this.pieces[k]){this.pieces[k]=new T.Group();this.pieces[k].name=k}this.pieces[k].add(me)}
   else if(m.o=='door_sign'){g.dispose()}
   else if(m.o.startsWith('door')){const k=m.o;if(!this.doors[k]){const q=this.doors[k]=new T.Group();q.position.set(...m.t);this.zone.street.add(q)}this.doors[k].add(me)}
   else this.zone[z].add(me)}
  this.tb=new T.Group();this.tb.position.copy(V(...L.tb0));for(const k in this.pieces)this.tb.add(this.pieces[k]);this.zone.hall.add(this.tb);
  // 作品
  for(const q of MOVED.stands)this.clearStand(q);
  let i=0;
  for(const c of Z)for(const t of c.works){const a=L.arts.find(q=>q.id==t.id),n=V(a.nx,a.ny);const tex=this.later(`art/${t.id}.webp`,a.room);tex.flipY=true;
   const me=new T.Mesh(new T.PlaneGeometry(a.w,a.h),new T.MeshBasicMaterial({map:tex}));me.position.copy(V(a.x,a.y,a.z)).addScaledVector(n,a.off+.012);me.rotation.y=Math.atan2(n.x,n.z);me.userData.art=t.id;
   me.material.onBeforeCompile=s=>{s.uniforms.uHot=me.userData.hot={value:0};s.fragmentShader='uniform float uHot;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n vec2 q=vMapUv-vec2(.5,.62);diffuseColor.rgb*=mix(1.13-dot(q,q)*.62,1.04,uHot)*vec3(1.02,.99,.95);')};
   this.zone[a.room].add(me);this.arts[t.id]={...a,t,c,mesh:me,tex,n};
   if(a.like)this.copyStand(a,L.arts.find(q=>q.id==a.like));
   const k=t.plate?0:t.lb??i++,g=new T.PlaneGeometry(.335,.251),u=g.attributes.uv;for(let j=0;j<4;j++)t.plate?u.setXY(j,u.getX(j),1-u.getY(j)):u.setXY(j,(k%8+u.getX(j))/8,(Math.floor(k/8)*192+(1-u.getY(j))*192)/1024);
   const lb=new T.Mesh(g,t.plate?new T.MeshBasicMaterial({map:this.img(`tex/plate-${t.id}.webp`,1,false),color:0xe6d8c0}):this.lbM??=new T.MeshBasicMaterial({map:this.labels,color:0xe6d8c0})),X=new T.Vector3(0,1,0).cross(n),N=n.clone().multiplyScalar(.825).add(new T.Vector3(0,.565,0)).normalize();lb.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(X,N.clone().cross(X),N));lb.position.copy(V(a.lx,a.ly,a.lz)).addScaledVector(N,.0125);lb.userData.art=t.id;this.zone[a.room].add(lb)}
  this.extras();this.life=creatures(this,mobile);
  await Promise.all(this.jobs);
  for(const[c,t]of this.clones){c.image=t.image;c.needsUpdate=true}
  this.resize();await this.warm();
 }
 /* 進場前的準備，一小段一小段做：貼圖逐張送進顯示晶片，再編譯光影。
    先掛上同尺寸的空白反射、對著實際的畫布編譯，之後就不必重編一次 */
 async warm(){const r=this.r,set=new Set;
  const tx=[...this.clones.map(c=>c[0]),...Object.values(this.tx).flatMap(t=>Object.values(t))];this.scene.traverse(o=>{for(const m of [o.material].flat())if(m)for(const k of ['map','normalMap','roughnessMap','lightMap'])if(m[k]?.image)tx.push(m[k])});
  for(const t of tx)if(t.image)set.add(t);let i=0;for(const t of set){r.initTexture(t);this.prog(.62+.13*++i/set.size);await this.breathe()}
  this.pm=new T.PMREMGenerator(r);this.crt=new T.WebGLCubeRenderTarget(mobile?128:192,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
  this.envTb=this.pm.fromScene(this.studio(),.02).texture;const e0=this.pm.fromCubemap(this.crt.texture).texture;for(const z in this.envMats)for(const m of this.envMats[z])m.envMap=z=='tb'?this.envTb:e0;
  await this.breathe(1);r.setRenderTarget(this.rt);for(const z of ZONES){r.compile(this.zone[z],this.cam,this.scene);await this.breathe()}r.compile(this.scene,this.cam);const P0=this.post;for(const m of [P0.dn,P0.up]){P0.q.material=m;r.compile(P0.s,P0.c)}r.setRenderTarget(null);P0.q.material=P0.fin;r.compile(P0.s,P0.c);
  const t0=performance.now();for(;;){const P=r.info.programs,k=P.filter(p=>p.isReady()).length;this.prog(.75+.09*k/P.length);if(k==P.length||performance.now()-t0>15e3)break;await this.breathe(1)}}
 studio(){const st=new T.Scene();const bx=(w,h,x,y,z,c,i)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);st.add(m)};
  st.add(new T.Mesh(new T.SphereGeometry(20),new T.MeshBasicMaterial({color:new T.Color('#a07850').multiplyScalar(.30),side:T.BackSide})));bx(7,9,0,9,-1,'#ffdca8',4.0);bx(4,6,-8,3,6,'#ffd09a',6.5);bx(3,7,8,2,3,'#fff0dc',4);bx(9,1.2,0,1,9,'#ffffff',2.6);bx(14,14,0,-6,0,'#8d4a35',.5);return st}
 /* 新展品沿用舊展品的屏風、金框與說明牌架：從同一展區的模型取出那幾塊，轉到新位置 */
 /* 作品搬走後，把原本的屏風、金框與說明牌架從模型裡拿掉 */
 clearStand(s){const n=V(s.nx,s.ny),x=new T.Vector3(0,1,0).cross(n),I=(px,py)=>new T.Matrix4().makeBasis(x,new T.Vector3(0,1,0),n).setPosition(V(px,py,0)).invert(),A=I(s.x,s.y),B=I(s.lx,s.ly),c=new T.Vector3,v=new T.Vector3;
  for(const o of this.zone[s.room].children){if(!o.isMesh||!['silkblk','goldp','brass','timber'].includes(o.userData.m))continue;const g=o.geometry,p=g.attributes.position,ix=g.index.array,K=[];
   for(let i=0;i<ix.length;i+=3){c.set(0,0,0);for(let k=0;k<3;k++)c.add(v.fromBufferAttribute(p,ix[i+k]));c.divideScalar(3);v.copy(c).applyMatrix4(A);if(Math.abs(v.x)<(o.userData.m=='timber'?1.6:1.42)&&Math.abs(v.z)<.9)continue;v.copy(c).applyMatrix4(B);if(Math.hypot(v.x,v.z)<.3)continue;K.push(ix[i],ix[i+1],ix[i+2])}
   if(K.length<ix.length)g.setIndex(K)}}
 copyStand(a,s){const M=(q,l)=>{const n=V(q.nx,q.ny),x=new T.Vector3(0,1,0).cross(n);return new T.Matrix4().makeBasis(x,new T.Vector3(0,1,0),n).setPosition(l?V(q.lx,q.ly,0):V(q.x,q.y,0))};
  const S=M(s),P=M(s,1),iS=S.clone().invert(),iP=P.clone().invert(),tS=M(a).multiply(iS),tP=M(a,1).multiply(iP),v=new T.Vector3,c=new T.Vector3;
  for(const o of [...this.zone[s.room].children]){if(!o.isMesh||o.userData.art||!['silkblk','goldp','brass'].includes(o.userData.m))continue;const g=o.geometry,p=g.attributes.position,ix=g.index.array,A=[],B=[];
   for(let i=0;i<ix.length;i+=3){c.set(0,0,0);for(let k=0;k<3;k++)c.add(v.fromBufferAttribute(p,ix[i+k]));c.divideScalar(3);v.copy(c).applyMatrix4(iS);if(Math.abs(v.x)<1.42&&Math.abs(v.z)<.9)A.push(ix[i],ix[i+1],ix[i+2]);else{v.copy(c).applyMatrix4(iP);if(Math.hypot(v.x,v.z)<.3)B.push(ix[i],ix[i+1],ix[i+2])}}
   for(const[I,m]of[[A,tS],[B,tP]])if(I.length){const h=g.clone();h.setIndex(I);const k=h.toNonIndexed();h.dispose();k.applyMatrix4(m);const q=new T.Mesh(k,o.material);q.matrixAutoUpdate=false;this.zone[a.room].add(q)}}}
 rockMat(R,z){const M=new T.MeshStandardMaterial({color:0xffffff,roughness:.7,metalness:0});(this.envMats[z]??=[]).push(M);const t=this.tx.rock,U={tC:{value:t.c},tN:{value:t.n},uT:this.time,uK:{value:R*Math.PI*this.expo(z)}};
  M.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader='attribute vec4 aL,aW;varying vec3 vL,vP,vG;varying vec2 vW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vL=aL.rgb*aL.rgb;vW=aW.xy;vP=position;vG=normalize(normal);');
   s.fragmentShader=`uniform sampler2D tC,tN;uniform float uT,uK;varying vec3 vL,vP,vG;varying vec2 vW;vec3 gE;float gM;
   float h3(vec3 p){p=fract(p*.3183+vec3(.1,.2,.3));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
   float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
   vec3 tb(vec3 n){vec3 b=pow(abs(n),vec3(4.));return b/(b.x+b.y+b.z);}
   `+s.fragmentShader.replace('#include <map_fragment>',`vec3 bw=tb(vG);vec3 q=vP*.42,q2=vP*1.35;vec3 tex=texture2D(tC,q.zy).rgb*bw.x+texture2D(tC,q.xz).rgb*bw.y+texture2D(tC,q.xy).rgb*bw.z;float fine=dot(texture2D(tC,q2.zy).rgb*bw.x+texture2D(tC,q2.xz).rgb*bw.y+texture2D(tC,q2.xy).rgb*bw.z,vec3(.333));
    float lum=dot(tex,vec3(.333))/.135*(.55+fine/.135*.45);float wV=clamp(1.-vW.x-vW.y,0.,1.);
    float a1=n3(vP*.55),a2=n3(vP*1.6+3.),a3=n3(vP*4.1);
    vec3 cv=mix(vec3(.062,.058,.066),vec3(.15,.105,.08),smoothstep(.35,.75,a1));cv=mix(cv,vec3(.05,.085,.09),smoothstep(.55,.8,a2)*.6);
    float bd=sin(vP.y*7.5+a1*7.+a2*1.6);vec3 cs=mix(vec3(.34,.205,.115),vec3(.50,.375,.245),smoothstep(-.5,.7,bd));cs=mix(cs,vec3(.27,.12,.07),smoothstep(.6,.8,a2)*.5);
    float fd=sin((vP.y*1.1-vP.z*.55+vP.x*.4)*3.4+a1*9.+a2*2.2);vec3 cg=mix(vec3(.44,.455,.475),vec3(.80,.80,.785),smoothstep(-.35,.55,fd));cg=mix(cg,vec3(.13,.145,.17),smoothstep(.80,1.,sin(fd*2.6+a3*2.4+vP.y*5.))*.42);
    diffuseColor.rgb=(cv*wV+cs*vW.x+cg*vW.y)*mix(vec3(lum),vec3(1.),vW.y*.55);
    float ve=abs(n3(vP*.62+vec3(7.,1.,3.))+n3(vP*1.45)*.42+a3*.10-.77);float vm=smoothstep(.38,.62,n3(vP*.21+11.))*wV;float vn=(smoothstep(.030,.004,ve)+smoothstep(.10,.0,ve)*.10)*vm;
    float pu=pow(.5+.5*sin((vP.x+vP.z)*.55+vP.y*.8+a1*3.-uT*.85),5.);gE=vec3(1.,.55,.13)*vn*(.32+pu*2.6);gM=smoothstep(.03,.008,ve)*vm;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.75,.46,.14),gM*.8);
    float ca=n3(vec3(vP.xz*1.9+vec2(uT*.22,-uT*.15),uT*.3+vP.y*1.5));ca=pow(1.-abs(ca-.5)*2.,9.);gE+=vec3(.10,.34,.46)*ca*vW.x*smoothstep(4.2,.0,vP.y)*.42;`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(.62+(1.-lum)*.16-vW.y*.24-gM*.3,.18,1.);')
    .replace('#include <normal_fragment_maps>',`{vec3 sg=sign(vG);vec3 nx=texture2D(tN,q.zy).xyz*2.-1.,ny=texture2D(tN,q.xz).xyz*2.-1.,nz=texture2D(tN,q.xy).xyz*2.-1.;vec3 mx=texture2D(tN,q2.zy).xyz*2.-1.,my=texture2D(tN,q2.xz).xyz*2.-1.,mz=texture2D(tN,q2.xy).xyz*2.-1.;float ks=1.5-vW.y*.95;nx.xy=(nx.xy+mx.xy*.6)*ks;ny.xy=(ny.xy+my.xy*.6)*ks;nz.xy=(nz.xy+mz.xy*.6)*ks;
     vec3 wn=normalize(vec3(0.,nx.y,nx.x)*bw.x+vec3(ny.x,0.,ny.y)*bw.y+vec3(nz.x,nz.y,0.)*bw.z+vG);normal=normalize((viewMatrix*vec4(wn,0.)).xyz);
     float sl=.62+.38*clamp(dot(wn,normalize(vG+vec3(0.,.8,0.)))*1.25,0.,1.3);gE+=vec3(0.);diffuseColor.rgb*=sl*(.55+.45*clamp(dot(wn,vG),0.,1.));}`)
    .replace('#include <lights_fragment_end>','{vec3 li=vL;li/=1.+.42*max(li.r,max(li.g,li.b))*(1.+vW.x*.5);irradiance+=li*uK*1.12;}\n#include <lights_fragment_end>')
    .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=gE;')};
  return M}
 expo(z){return ({street:1.9,hall:2.1,mine:2.2,vein:2.3,sea:1.7,arcade:1.5,gorge:1.45,lantern:1.9})[z]||1}
 floorMat(M,m){const k={fl_street:[.09,1.6,.05,0],fl_hall:[.07,1,.02,0],fl_cement:[.06,1.1,.015,0],fl_rock:[.09,1,.05,1],fl_sand:[.10,.9,.05,1.25],fl_marble:[.08,.8,.04,1.3]}[m]||[.055,1.7,.02,0];M.color.multiplyScalar(m=='fl_street'?1.6:1.25);
  M.onBeforeCompile=s=>{Object.assign(s.uniforms,this.reflU);s.fragmentShader=`uniform sampler2D tRefl;uniform vec2 uRes;uniform float uT;float pud=0.;float fh(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}float fn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(fh(i),fh(i+vec2(1,0)),f.x),mix(fh(i+vec2(0,1)),fh(i+1.),f.x),f.y);}
  `+s.fragmentShader.replace('#include <roughnessmap_fragment>',k[3]?`#include <roughnessmap_fragment>
  {vec2 w=vMapUv*2.2;float f=fn(w*.33)*.6+fn(w*.9)*.28+fn(w*2.6)*.12;pud=smoothstep(${(0.60-k[3]*.14).toFixed(3)},${(0.68-k[3]*.12).toFixed(3)},f);roughnessFactor=mix(roughnessFactor,.03,pud);diffuseColor.rgb*=1.-pud*.6;}`:'#include <roughnessmap_fragment>')
  .replace('#include <normal_fragment_maps>',k[3]?`#include <normal_fragment_maps>
  {vec2 w=vMapUv*2.2*2.4;vec2 g=vec2(fn(w+uT*.35)-fn(w.yx*1.2-uT*.3),fn(w*1.3-uT*.28)-.5)*.022;normal=normalize(mix(normal,normalize((viewMatrix*vec4(g.x,1.,g.y,0.)).xyz),pud));}`:'#include <normal_fragment_maps>')
  .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
  {vec3 vv=normalize(vViewPosition);float nv=saturate(dot(normal,vv));vec3 nw=inverseTransformDirection(normal,viewMatrix);float rr=roughnessFactor;
  vec2 sc=gl_FragCoord.xy/uRes;vec2 u=vec2(sc.x,1.-sc.y)+vec2(nw.x,nw.z)*mix(${k[2].toFixed(3)},.55,pud);float ld=mix(1.,0.,pud)+rr*2.76*${k[1].toFixed(2)};float st=rr*.055*${k[1].toFixed(2)};
  vec3 rf=vec3(0.);float ws=0.;for(int i=-2;i<=2;i++){float w=1.-abs(float(i))*.28;vec2 o=vec2(sin(float(i)*2.4)*st*.35,float(i)*st*.6);rf+=min(textureLod(tRefl,clamp(u+o,.002,.998),ld).rgb,vec3(6.))*w;ws+=w;}rf/=ws;
  float F0=mix(${k[0].toFixed(3)},.24,pud);float F=F0+(max(1.-rr,.3)-F0)*pow(1.-nv,mix(5.,3.2,pud));reflectedLight.indirectSpecular+=rf*F*1.15;}`)}}
 extras(){
  // 夜空、海面
  const sky=new T.Mesh(new T.SphereGeometry(800,48,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{t:this.time},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec3 d;uniform float t;float h(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(vec3(i,0)),h(vec3(i+vec2(1,0),0)),f.x),mix(h(vec3(i+vec2(0,1),0)),h(vec3(i+1.,0)),f.x),f.y);}
   void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(vec3(.030,.052,.105),vec3(.0045,.009,.026),pow(y,.45));c+=vec3(.10,.055,.03)*exp(-y*11.)*(.35+.65*smoothstep(-.2,.9,v.z));
   vec3 q=floor(v*210.);float s=h(q);vec3 f=fract(v*210.)-.5;c+=vec3(.9,.95,1.)*step(.9972,s)*smoothstep(.36,0.,length(f))*(.35+.5*h(q+3.))*smoothstep(.05,.4,y);
   vec3 m=normalize(vec3(-.80,.33,.50));float a=acos(clamp(dot(v,m),-1.,1.));float disc=smoothstep(.0235,.0215,a);c+=vec3(1.5,1.42,1.2)*disc*(.75+.25*n(v.xy*60.));c+=vec3(.16,.17,.19)*exp(-a*13.);
   vec2 u=v.xz/(y+.18)*2.2+t*.004;float cl=n(u)*.5+n(u*2.1)*.27+n(u*4.3)*.14+n(u*8.7)*.07;cl=smoothstep(.5,.86,cl);c=mix(c,vec3(.034,.046,.078)+vec3(.12,.12,.13)*exp(-a*4.),cl*.72);gl_FragColor=vec4(c,1.);}`}));sky.renderOrder=-5;sky.frustumCulled=false;this.sky=sky;this.skyG=new T.Group();this.scene.add(this.skyG);this.skyG.add(sky);
  const sea=new T.Mesh(new T.PlaneGeometry(2400,2400),new T.ShaderMaterial({uniforms:{t:this.time},vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
   fragmentShader:`varying vec3 w;uniform float t;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
   void main(){vec3 v=normalize(w-cameraPosition);float r=length(w-cameraPosition);vec2 p=w.xz*vec2(.16,.4);vec2 g=vec2(n(p+t*.5)-n(p.yx*1.3-t*.4),n(p*2.3-t*.6)-.5)*.16*(60./(60.+r*.25));vec3 N=normalize(vec3(g.x,1.,g.y));vec3 R=reflect(v,N);
   vec3 m=normalize(vec3(-.80,.33,.50));vec3 c=mix(vec3(.0035,.007,.017),vec3(.026,.043,.085),pow(1.-max(dot(-v,N),0.),4.));c+=vec3(1.3,1.2,1.)*pow(max(dot(R,m),0.),190.)*1.4;
   float b=exp(-abs(r-300.)*.018);c+=vec3(.55,.3,.12)*b*.35*n(vec2(w.x*.22,w.z*.02+t*.2));c=mix(c,vec3(.036,.05,.09),1.-exp(-r*.0014));gl_FragColor=vec4(c,1.);}`}));sea.rotation.x=-Math.PI/2;sea.position.set(0,-33,430);this.skyG.add(sea);
  // 玻璃
  const gl=new T.MeshStandardMaterial({color:0x0a0d10,roughness:.03,metalness:0,transparent:true,opacity:.16,depthWrite:false,side:T.DoubleSide});(this.envMats.street??=[]).push(gl);this.glass=gl;
  const pane=(w,h,x,y,z,p)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),gl);m.position.set(x,z,-y);m.userData.glass=1;(p||this.zone.street).add(m);return m};
  pane(2.7,2.8,-3.35,.04,1.9);pane(2.7,2.8,3.35,.04,1.9);pane(2.3,.7,0,.1,2.86);
  for(const k in this.doors){const s=k=='door_l'?1:-1;const m=new T.Mesh(new T.PlaneGeometry(.96,1.7),gl);m.position.set(s*.57,1.45,0);m.userData.glass=1;this.doors[k].add(m)}
  // 中庭光塵
  const N=mobile?160:320,p=new Float32Array(N*3);for(let i=0;i<N;i++){p[i*3]=(Math.random()-.5)*7;p[i*3+1]=Math.random()*6;p[i*3+2]=-3-Math.random()*10}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));this.dust=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:this.time,h:{value:800}},vertexShader:'uniform float t,h;varying float a;void main(){vec3 q=position;q.x+=sin(t*.11+q.z*3.)*.35;q.y=mod(q.y-t*.035+sin(t*.2+q.x*5.)*.05,6.);q.z+=cos(t*.09+q.x*2.)*.3;vec4 v=modelViewMatrix*vec4(q,1.);a=smoothstep(.4,1.4,-v.z)*(.35+.65*fract(q.x*31.7));gl_PointSize=h*.011/-v.z;gl_Position=projectionMatrix*v;}',fragmentShader:'varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.93,.8)*smoothstep(.5,.0,d)*a*.22,1.);}'}));this.dust.frustumCulled=false;this.zone.hall.add(this.dust);
  // 一線天的光束
  const bm=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{t:this.time},vertexShader:'varying vec2 u;varying vec3 n,v;void main(){u=uv;n=normalMatrix*normal;vec4 p=modelViewMatrix*vec4(position,1.);v=-p.xyz;gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec2 u;varying vec3 n,v;uniform float t;void main(){float f=pow(abs(dot(normalize(n),normalize(v))),1.8);float k=.75+.25*sin(t*.5+u.x*25.);gl_FragColor=vec4(vec3(.55,.72,1.)*f*pow(u.y,1.4)*.16*k,1.);}'});
  for(const[x,y,z,r,h]of[[16.6,39.8,'gorge',.9,13],[19.9,33.4,'gorge',.7,13],[19.3,27,'gorge',.8,13],[17.5,10.5,'lantern',2.2,14]]){const c=new T.Mesh(new T.CylinderGeometry(r*.75,r*1.25,h,40,1,true),bm);c.position.copy(V(x,y,h/2));c.userData.glass=1;this.zone[z].add(c)}
  // 地面標記
  this.mark=new T.Mesh(new T.RingGeometry(.2,.25,48),new T.MeshBasicMaterial({color:0xffd9a0,transparent:true,opacity:0,depthWrite:false}));this.mark.rotation.x=-Math.PI/2;this.scene.add(this.mark);
 }
 resize(){const w=innerWidth,h=innerHeight,p=this.pr;this.r.setPixelRatio(1);const W=this.W=Math.max(2,Math.round(w*p)),H=this.H=Math.max(2,Math.round(h*p));this.r.setSize(W,H,false);this.cam.aspect=w/h;this.cam.updateProjectionMatrix();
  this.rt?.dispose();this.rr?.dispose();this.bl?.forEach(b=>b.dispose());const o={type:T.HalfFloatType,depthBuffer:true};
  this.rt=new T.WebGLRenderTarget(W,H,{...o,samples:4});const k=mobile?.45:.5;this.rr=new T.WebGLRenderTarget(W*k|0,H*k|0,{...o,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});this.reflU.tRefl.value=this.rr.texture;this.reflU.uRes.value.set(W,H);
  this.bl=[];let a=W,b=H;for(let i=0;i<5;i++){a=Math.max(2,a>>1);b=Math.max(2,b>>1);this.bl.push(new T.WebGLRenderTarget(a,b,{type:T.HalfFloatType,depthBuffer:false}))}
  if(this.dust)this.dust.material.uniforms.h.value=H;this.post??=this.mkPost()}
 mkPost(){const vs='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';const q=new T.Mesh(new T.PlaneGeometry(2,2));q.frustumCulled=false;const s=new T.Scene();s.add(q);const c=new T.Camera();
  const M=(f,u,b)=>new T.ShaderMaterial({vertexShader:vs,fragmentShader:'varying vec2 u;'+f,uniforms:u,depthTest:false,depthWrite:false,blending:b||T.NoBlending,transparent:!!b});
  const dn=M(`uniform sampler2D a;uniform vec2 px;uniform float th;vec3 s(vec2 o){vec3 c=min(texture2D(a,u+o*px).rgb,vec3(12.));return c;}void main(){vec3 c=s(vec2(0.))*.25+(s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.)))*.125+(s(vec2(-2.,0.))+s(vec2(2.,0.))+s(vec2(0.,2.))+s(vec2(0.,-2.)))*.0625;if(th>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(th*.6,th*1.8,l);}gl_FragColor=vec4(c,1.);}`,{a:{value:null},px:{value:new T.Vector2},th:{value:0}});
  const up=M('uniform sampler2D a;uniform vec2 px;void main(){vec3 c=texture2D(a,u).rgb*.25;for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,i==0||i==2?-1.:1.);c+=texture2D(a,u+o*px).rgb*.125;}c+=(texture2D(a,u+vec2(px.x,0.)*1.4).rgb+texture2D(a,u-vec2(px.x,0.)*1.4).rgb+texture2D(a,u+vec2(0.,px.y)*1.4).rgb+texture2D(a,u-vec2(0.,px.y)*1.4).rgb)*.0625;gl_FragColor=vec4(c*.9,1.);}',{a:{value:null},px:{value:new T.Vector2}},T.CustomBlending);up.blendSrc=T.OneFactor;up.blendDst=T.OneFactor;
  const fin=M(`uniform sampler2D a,b;uniform float t,ex;uniform vec3 g;uniform vec2 rs;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+t)*43758.5453);}
   vec3 tm(vec3 c){float x=min(c.r,min(c.g,c.b));float o=x<.08?x-6.25*x*x:.04;c-=o;float p=max(c.r,max(c.g,c.b));const float s=.74;if(p<s)return c;float d=1.-s;float n=1.-d*d/(p+d-s);c*=n/p;float k=1.-1./(.12*(p-n)+1.);return mix(c,vec3(n),k);}
   void main(){vec3 c=texture2D(a,u).rgb+texture2D(b,u).rgb*.11;c*=g*ex;c=tm(c);vec2 q=(u-.5)*vec2(min(rs.x/rs.y,1.),min(rs.y/rs.x,1.)+.15);c*=1.-smoothstep(.12,.72,dot(q,q)*1.9)*.55;
   c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));c=mix(c,c*c*(3.-2.*c),.16);c+=(h(gl_FragCoord.xy)-.5)*.018;gl_FragColor=vec4(c,1.);}`,{a:{value:null},b:{value:null},t:{value:0},ex:{value:1},g:{value:this.grade},rs:{value:new T.Vector2(1,1)}});
  return{q,s,c,dn,up,fin}}
 pass(m,to){this.post.q.material=m;this.r.setRenderTarget(to);this.r.render(this.post.s,this.post.c)}
 // 反射探針：開場時在每一區拍一次環境
 /* 等顯示晶片把手上的工作做完，再交下一批 */
 async drain(){const g=this.r.getContext(),f=g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE,0);g.flush();for(let i=0;i<150;i++){await this.breathe(1);const s=g.clientWaitSync(f,0,0);if(s!=g.TIMEOUT_EXPIRED)break}g.deleteSync(f)}
 async probes(){const r=this.r,pm=this.pm,rt=this.crt;this.tb.visible=false;this.life.hide(true);
  const cc=new T.CubeCamera(.1,900,rt);cc.coordinateSystem=r.coordinateSystem;cc.updateCoordinateSystem();this.scene.add(cc);let n=0;
  for(const z of ZONES){cc.position.copy(V(...PROBE[z]));cc.updateMatrixWorld(true);this.show(z);this.glass.visible=z!='street';
   for(let f=0;f<6;f++){rt.texture.generateMipmaps=f==5;r.setRenderTarget(rt,f);r.render(this.scene,cc.children[f]);this.prog(.84+.14*++n/48);await this.breathe()}
   r.setRenderTarget(null);const e=pm.fromCubemap(rt.texture).texture;for(const m of this.envMats[z]||[]){m.envMap=e;m.envMapIntensity=m.metalness>.6?2.3:m.metalness>.1?1.5:.55}await this.drain()}
  for(const m of this.envMats.tb||[])m.envMapIntensity=1;
  this.glass.visible=true;this.tb.visible=true;this.life.hide(false);this.scene.remove(cc);rt.dispose();pm.dispose()}
 show(z){const v=new Set([z,...SEE[z]]);for(const k of ZONES)this.zone[k].visible=v.has(k);this.skyG.visible=[...v].some(k=>SKY.has(k));this.vis=v}
 zoneAt(x,y){if(y<.22)return'street';if(Math.abs(x)<6.3&&y<14)return'hall';if(x>=-15.4&&x<11.4&&y>38.8)return'arcade';if(x>=11.4&&y>18)return'gorge';if(x>6.3&&y<=18)return'lantern';if(x<-15.4&&y>38||x<-19.3&&y>28)return'sea';if(Math.hypot((x+14.5)/8.6,(y-24.5)/7.6)<1.1||x<-14)return'vein';return'mine'}
 cull(){this.show(this.cur)}
 reflect(){const c=this.cam,m=this.mc??=new T.PerspectiveCamera;m.fov=c.fov;c.updateMatrixWorld();
  const E=c.matrixWorld.elements;const S=new T.Matrix4().makeScale(1,-1,1);m.matrixAutoUpdate=false;m.matrixWorldAutoUpdate=false;m.matrixWorld.multiplyMatrices(S,c.matrixWorld).multiply(new T.Matrix4().makeScale(1,-1,1));m.matrixWorldInverse.copy(m.matrixWorld).invert();m.projectionMatrix.copy(c.projectionMatrix);
  // 上下翻轉補償：畫面 y 鏡射後正好對上螢幕座標
  const pl=new T.Plane(new T.Vector3(0,1,0),-.005).applyMatrix4(m.matrixWorldInverse),cp=new T.Vector4(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant),p=m.projectionMatrix,e=p.elements;e[9]*=-1;const q=new T.Vector4((Math.sign(cp.x)+e[8])/e[0],(Math.sign(cp.y)+e[9])/e[5],-1,(1+e[10])/e[14]);cp.multiplyScalar(2/cp.dot(q));e[2]=cp.x;e[6]=cp.y;e[10]=cp.z+1;e[14]=cp.w;m.projectionMatrixInverse.copy(p).invert()
 }
 render(dt){const r=this.r,c=this.cam;r.info.reset();this.time.value+=dt;c.updateMatrixWorld();this.cull();
  this.sky.position.copy(c.position);this.life.tick(dt,this.time.value,this);
  if(!this.noRefl){this.reflect();for(const f of this.floors)f.visible=false;this.mark.visible=false;r.setRenderTarget(this.rr);r.clear();r.render(this.scene,this.mc);for(const f of this.floors)f.visible=true;this.mark.visible=true}
  r.setRenderTarget(this.rt);r.clear();r.render(this.scene,c);
  const P=this.post;let src=this.rt;this.bl.forEach((b,i)=>{P.dn.uniforms.a.value=src.texture;P.dn.uniforms.px.value.set(1/src.width,1/src.height);P.dn.uniforms.th.value=i?0:1.15;this.pass(P.dn,b);src=b});
  const ac=r.autoClear;r.autoClear=false;for(let i=4;i>0;i--){P.up.uniforms.a.value=this.bl[i].texture;P.up.uniforms.px.value.set(1/this.bl[i].width,1/this.bl[i].height);this.pass(P.up,this.bl[i-1])}r.autoClear=ac;
  P.fin.uniforms.a.value=this.rt.texture;P.fin.uniforms.b.value=this.bl[0].texture;P.fin.uniforms.t.value=this.time.value%10;P.fin.uniforms.rs.value.set(this.W,this.H);this.pass(P.fin,null)}
}

function lanternMat(time){return new T.ShaderMaterial({uniforms:{t:time},vertexShader:'varying vec3 n,v,w;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*p;}',
 fragmentShader:'varying vec3 n,v,w;uniform float t;void main(){float f=abs(dot(normalize(n),normalize(v)));float k=.94+.06*sin(t*1.7+floor(w.x*1.2)*2.1);vec3 c=mix(vec3(.42,.012,.004),vec3(1.0,.105,.018),smoothstep(.0,.75,f));c=mix(c,vec3(1.35,.42,.08),pow(f,5.)*.75);gl_FragColor=vec4(c*1.12*k,1.);}'})}
