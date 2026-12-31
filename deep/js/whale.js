import * as T from '../lib/three.module.min.js';
import {mat,ADD,rnd} from './common.js';
/* 字鯨：座頭鯨的體型由剖面曲線放樣而成；表面是字，裡面是一層會透光的身體 */
const K=[0,.02,.06,.12,.2,.28,.36,.45,.55,.65,.75,.84,.91,.96,1];
const WD=[.02,.30,.55,.80,1.02,1.16,1.20,1.14,.98,.76,.54,.35,.22,.14,.10],TP=[.01,.13,.24,.36,.52,.68,.76,.78,.72,.60,.46,.33,.24,.18,.10],BT=[.02,.26,.52,.84,1.14,1.26,1.20,1.02,.80,.60,.44,.32,.24,.18,.10],CY=[-.10,-.08,-.04,0,.04,.06,.06,.06,.08,.12,.17,.20,.21,.20,.20];
const LEN=13;
const at=(A,u)=>{u=Math.max(0,Math.min(1,u));let i=0;while(i<K.length-2&&K[i+1]<u)i++;const f=(u-K[i])/(K[i+1]-K[i]),a=A[Math.max(0,i-1)],b=A[i],c=A[i+1],d=A[Math.min(A.length-1,i+2)],m0=(c-a)/2,m1=(d-b)/2,f2=f*f,f3=f2*f;return(2*f3-3*f2+1)*b+(f3-2*f2+f)*m0+(-2*f3+3*f2)*c+(f3-f2)*m1};
// 鼻端朝 +x；v 繞一圈，0 在背上
function body(u,v){const a=v*Math.PI*2,s=Math.sin(a),c=Math.cos(a),w=at(WD,u),h=c>0?at(TP,u):at(BT,u);const q=.88;const sx=Math.sign(s)*Math.pow(Math.abs(s),q),cy=Math.sign(c)*Math.pow(Math.abs(c),c>0?1:q);
 let y=cy*h+at(CY,u);if(c>.0){const d=(u-.655)/.045;y+=Math.max(0,1-Math.abs(d>0?d*.55:d))**1.4*.46*Math.pow(Math.max(0,c),26)}
 // 頭部兩側的下顎線
 if(u<.24&&c<.25&&c>-.35)y-=.035;return[(.5-u)*LEN,y,sx*w]}
function pec(a,b,sd){// 胸鰭：a 由根到尖，b 由前緣到後緣
 const L=4.3,ch=(.95*(1-a)**.55+.10)*(1-a**7*.85),bump=b<.25?Math.sin(a*32)*.045*(1-a*.5):0;const x=2.55-a*1.75-a*a*1.15-(b-.12)*ch-bump*-1;const z=.82+a*L*.86,y=-.62-a*1.15-Math.sin(a*2.6)*.18;const th=.13*(1-a*.8)*Math.sin(Math.PI*Math.min(1,b*1.02+.02));return[x,y,z*sd,th]}
function fluke(a,b,sd){const ch=1.55*(1-a)**.72*(1-.22*Math.exp(-a*9))+.05,sw=a*1.05+a*a*.95;const x=-6.15-sw-b*ch*(.72+.28*a)+(b>.9?.09*Math.sin(a*24)*(1-a):0);return[x,.2+a*.10,sd*(.05+a*2.65),.10*(1-a*.8)*Math.sin(Math.PI*b)]}
export const SWIM=`uniform float t;vec3 swim(vec3 p,float part){float u=(6.5-p.x)/13.;float am=.10+u*u*.62;float ph=t*1.15-u*2.9;
 if(part>.5&&part<1.5){float s=abs(p.z)-.8;p.y+=sin(t*.62-s*.35)*s*s*.055+sin(t*.62)*s*.10;p.x+=cos(t*.62)*s*.05;}
 if(part>1.5){float d=-6.0-p.x;p.y+=cos(ph+.5)*d*.34;}
 p.y+=sin(ph)*am-sin(t*1.15)*.05;return p;}`;
export function whale(mobile){
 const g=new T.Group(),pos=[],nor=[],inf=[],idx=[];
 const quad=(nu,nv,f,part,wrap)=>{const o=pos.length/3;for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const p=f(i/nu,j/nv);pos.push(p[0],p[1],p[2]);inf.push(part,i/nu,j/nv);nor.push(0,0,0)}
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=o+i*(nv+1)+j;idx.push(a,a+1,a+nv+1,a+1,a+nv+2,a+nv+1)}};
 quad(90,48,(a,b)=>body(a,b),0);
 for(const sd of[1,-1]){for(const tb of[1,-1]){quad(26,10,(a,b)=>{const p=pec(a,b,sd);return[p[0],p[1]+p[3]*tb,p[2]]},1);quad(24,10,(a,b)=>{const p=fluke(a,b,sd);return[p[0],p[1]+p[3]*tb,p[2]]},2)}}
 const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(pos,3));G.setAttribute('inf',new T.Float32BufferAttribute(inf,3));G.setIndex(idx);G.computeVertexNormals();
 {const N=G.attributes.normal;for(let i=0;i<91*49;i++){const y=pos[i*3+1]-.08,z=pos[i*3+2];if(N.getY(i)*y+N.getZ(i)*z<0)N.setXYZ(i,-N.getX(i),-N.getY(i),-N.getZ(i))}}
 const skin=(o={})=>mat(`attribute vec3 inf;varying vec3 n,v,o;varying vec3 I;${SWIM}void main(){I=inf;o=position;vec4 p=modelViewMatrix*vec4(swim(position,inf.x),1.);v=-p.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*p;}`,
 `varying vec3 n,v,o,I;uniform float t,cy,pulse,star;void main(){vec3 N=normalize(n);if(dot(N,v)<0.)N=-N;float r=length(v);float f=pow(1.-max(dot(N,normalize(v)),0.),2.4);
  float bel=I.x<.5?smoothstep(.28,.42,abs(I.z-.5)<.5?.5-abs(I.z-.5):0.):0.;vec3 base=mix(vec3(.030,.085,.15),vec3(.012,.045,.09),bel);
  // 喉腹的長溝
  float gr=I.x<.5?smoothstep(.55,.40,I.y)*smoothstep(.29,.36,.5-abs(I.z-.5)):0.;float ln=smoothstep(.35,.0,abs(fract(I.z*52.)-.5));base+=vec3(.12,.30,.38)*gr*ln*.5;
  if(I.x>.5)base+=vec3(.05,.13,.17)*(.4+fb(o.xz*2.));
  float day=exp(cy*.05);base+=vec3(.10,.34,.36)*max(N.y,0.)*(.12+day*.9);
  base+=vec3(.34,.78,.95)*f*(.42+day*.25);
  // 眼睛
  vec2 e=vec2(I.y-.175,(I.z<.5?I.z:1.-I.z)-.292);if(I.x<.5){float d=length(e*vec2(13.,5.));base=mix(base,vec3(.006),smoothstep(.115,.085,d));base+=vec3(1.,.9,.7)*smoothstep(.030,.012,length((e+vec2(.0025,.004))*vec2(13.,5.)))*1.2;}
  float w=pulse*15.;base+=vec3(.5,.8,.9)*exp(-pow((I.y*13.-w)*.8,2.))*step(I.x,.5)*.35;
  vec3 c=mix(base,wc(cy),fogA(r)*.80);c=mix(c,vec3(.035,.085,.24)*(.55+.75*max(N.y,0.))+vec3(.42,.78,1.)*f*1.15+vec3(.10,.24,.50)*gr*ln+vec3(.05,.10,.24)*step(.5,I.x),star);gl_FragColor=vec4(c,1.);}`,{side:T.DoubleSide},{star:{value:0},...o});
 const M=new T.Mesh(G,skin());M.frustumCulled=false;g.add(M);
 // 表面取樣：依面積撒字與光點
 const nrm=G.attributes.normal,P=G.attributes.position,ar=[];let sum=0;const A=new T.Vector3,B=new T.Vector3,C=new T.Vector3;
 for(let i=0;i<idx.length;i+=3){A.fromBufferAttribute(P,idx[i]);B.fromBufferAttribute(P,idx[i+1]);C.fromBufferAttribute(P,idx[i+2]);sum+=B.sub(A).cross(C.sub(A)).length();ar.push(sum)}
 const cells=new Map,take=(minD)=>{for(let k=0;k<14;k++){const x=rnd()*sum;let lo=0,hi=ar.length-1;while(lo<hi){const m=lo+hi>>1;ar[m]<x?lo=m+1:hi=m}let a=rnd(),b=rnd();if(a+b>1){a=1-a;b=1-b}const i=lo*3,w=[1-a-b,a,b],q=[0,0,0],n=[0,0,0],f=[0,0,0];
   for(let j=0;j<3;j++)for(let d=0;d<3;d++){q[d]+=P.array[idx[i+j]*3+d]*w[j];n[d]+=nrm.array[idx[i+j]*3+d]*w[j];f[d]+=inf[idx[i+j]*3+d]*w[j]}
   const key=q.map(v=>Math.round(v/minD)).join();if(minD&&cells.has(key)&&k<13)continue;cells.set(key,1);return[q,n,f]}};
 const mk=(N,glyph,minD)=>{const p=[],n=[],a=[];cells.clear();for(let i=0;i<N;i++){const[q,m,f]=take(minD);const bel=f[0]<.5?.5-Math.abs(f[2]-.5):0;p.push(...q);n.push(...m);a.push(Math.round(f[0]),glyph?Math.floor(rnd()*64):f[1],rnd(),bel)}
  const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(p,3));o.setAttribute('nr',new T.Float32BufferAttribute(n,3));o.setAttribute('a',new T.Float32BufferAttribute(a,4));
  const make=(u={})=>mat(`attribute vec3 nr;attribute vec4 a;uniform float px,pulse,sz,star;varying vec4 A;varying float K,R;${SWIM}void main(){A=a;vec3 q=swim(position,a.x);float u=(6.5-position.x)/13.;float w=exp(-pow((u*13.-pulse*15.)*.55,2.));q+=normalize(nr)*(.035+w*.55*a.z);
    vec4 p=modelViewMatrix*vec4(q,1.);R=length(p.xyz);float fc=dot(normalize(normalMatrix*nr),normalize(-p.xyz));if(a.x>.5)fc=abs(fc);K=smoothstep(-.02,.35,fc)*(1.+w*2.)*mix(1.,a.x>.5?.42:1.,star);gl_Position=projectionMatrix*p;gl_PointSize=sz*px/-p.z*${glyph?'(.30+.13*a.z)':'(.035+.05*a.z)'}*(1.+w*.4);${glyph?'':'gl_PointSize=max(gl_PointSize,1.6)*mix(1.,1.+1.9*pow(a.z,26.),star);'}}`,
   `uniform sampler2D atlas;uniform float t,cy,star;varying vec4 A;varying float K,R;void main(){${glyph?'vec2 gc=gl_PointCoord*.94+.03;float m=texture2D(atlas,(vec2(mod(A.y,8.),floor(A.y/8.))+gc)/8.).r;':'float m=smoothstep(.5,.1,length(gl_PointCoord-.5));'}
    float tw=.62+.38*sin(t*(.5+A.z*1.6)+A.z*60.);vec3 c=mix(vec3(.45,.86,1.),vec3(1.,.93,.76),step(.72,A.z));c=mix(c,mix(vec3(.72,.84,1.),vec3(1.,.84,.55),step(.62,A.z)),star);float day=exp(cy*.05);gl_FragColor=vec4(c*m*K*tw*(1.+star*.9)*${glyph?'1.05':'.85'}*exp(-R*.012)*(1.+day*.35),1.);}`,ADD,{sz:{value:1},star:{value:0},...u});
  const x=new T.Points(o,make());x.frustumCulled=false;g.add(x);return u=>{const y=new T.Points(o,make(u));y.frustumCulled=false;return y}};
 mk(mobile?1050:1500,true,.34);const dots=mk(mobile?3600:6500,false,0);
 // 氣泡裡的小星鯨：同一尾鯨，縮小、換成星光
 const mini=()=>{const m=new T.Group(),sz={value:.15},u={star:{value:1},cy:{value:-40}};const b=new T.Mesh(G,skin(u));b.frustumCulled=false;const d=dots({...u,sz});d.renderOrder=5.5;m.add(b,d);m.userData.sz=sz;return m};
 // 游的路線：在鏡頭前方畫一個躺著的 8
 let a=2.4,yy=null;const q=new T.Vector3,p2=new T.Vector3,o=new T.Object3D;
 const path=(a,wide,out)=>out.set(Math.sin(a)*(wide?15:9.5),Math.sin(a*2+.6)*1.3,-(wide?25:29)+Math.cos(a)*(wide?7:6.5)*.9);
 return{g,mini,tick(t,dt,cam,s,wide){a+=dt*.115;const fr=Math.abs(s-Math.round(s))*2,dy=s<.12?-5:s>5.2?(wide?4.6:6.2):wide?5.6-fr*4.2:3.1-fr*2.6;const ty=Math.min(-3.6,cam.position.y+dy);yy=yy==null||dt===0?ty:yy+(ty-yy)*(1-Math.exp(-dt*1.6));
  path(a,wide,q);path(a+.02,wide,p2);const h=p2.sub(q);g.position.set(q.x,yy+q.y,q.z);const yaw=Math.atan2(-h.z,h.x),k=Math.max(-.35,Math.min(.35,(ty-yy)*.05));g.rotation.set(Math.cos(a)*.20,yaw,k+Math.cos(a*2+.6)*.12,'YZX');0},setA:x=>{a=x}};
}
