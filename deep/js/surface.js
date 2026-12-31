import * as T from '../lib/three.module.min.js';
import {mat} from './common.js';
/* 海面、日出、龜山島，以及水下的背景光束 */
export function surface(scene){
 const dome=new T.Mesh(new T.SphereGeometry(600,48,32),mat('varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 `varying vec3 d;uniform float t,cy,end;void main(){vec3 v=normalize(d);
  float k=exp(cy*.045);vec3 c=wc(cy+v.y*26.);c+=vec3(.20,.42,.40)*pow(max(v.y,0.),1.6)*k*1.5;
  vec2 p=v.xy/max(.25,abs(v.z));vec2 o=vec2(-.35,1.9);vec2 q=p-o;float a=atan(q.x,-q.y),R=length(q);
  float ry=ns(vec2(a*13.+t*.05,t*.07))*ns(vec2(a*29.-t*.08,3.+t*.05));ry+=.45*pow(ns(vec2(a*52.+t*.1,9.)),2.);c+=vec3(.62,.86,.76)*ry*exp(-R*.75)*k*1.15*step(v.z,0.);
  c+=(h1(gl_FragCoord.xy+t)-.5)*.012;gl_FragColor=vec4(c,1.);}`,{side:T.BackSide,depthWrite:false}));dome.renderOrder=-10;dome.frustumCulled=false;scene.add(dome);

 // 從水下看的海面：晃動的天光
 const sea=new T.Mesh(new T.PlaneGeometry(1200,1200),mat('varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
 `varying vec3 w;uniform float t,cy;float hw(vec2 p){return fb(p*.17+vec2(t*.10,-t*.07))*1.5+fb(p*.55-vec2(t*.22,t*.12))*.42+ns(p*2.3+t*.7)*.07;}
  void main(){vec3 v=normalize(w-cameraPosition);float r=length(w-cameraPosition);vec2 p=w.xz;float e=.05+r*.004;float h0=hw(p);vec2 g=vec2(hw(p+vec2(e,0))-h0,hw(p+vec2(0,e))-h0)/e;
   {float ca=1.-abs(ns(p*.7+g*.6+t*.25)-.5)*2.;ca=pow(ca,7.)+.5*pow(1.-abs(ns(p*1.7-t*.3)-.5)*2.,9.);float k=exp(cy*.05);vec3 c=vec3(.24,.66,.66)*(.55+.45*h0)+vec3(1.,.92,.70)*ca*.8*exp(-length(p-vec2(-6.,-20.))*.03);
    float f=1.-exp(-r*.045);c=mix(c,wc(cy*.5)+.05*k,f);gl_FragColor=vec4(c*mix(1.,.6,1.-k),1.-smoothstep(60.,150.,r));}}`,{side:T.DoubleSide,transparent:true}));
 sea.rotation.x=-Math.PI/2;sea.renderOrder=-5;scene.add(sea);
 // 開場：Gemini 依龜山島照片繪製的日出。海面會動，下潛時水線由下往上淹過畫面
 const L=new T.TextureLoader(),tx={};let kind='',ok;const ready=new Promise(r=>ok=r);
 const M=mat('varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',`varying vec2 u;uniform sampler2D im;uniform vec2 cov;uniform vec2 foc;uniform float t,k,lk,on;const float HZ=.4995;
  float wave(float x){return sin(x*7.+t*1.3)*.011+sin(x*17.-t*1.9)*.005+sin(x*3.1-t*.7)*.014;}
  void main(){float L=mix(-.10,1.12,k)+wave(u.x)*(1.+k);float d=u.y-L;float al=smoothstep(-.0015,.0015,d);if(al<.004)discard;
   vec2 q=(u-.5)*cov/(1.045+k*.10)+foc;q.x-=lk*.045;q.y-=k*.13;
   q.y+=exp(-d*34.)*.022;q.x+=exp(-d*34.)*wave(u.x*2.)*.6;
   float w=max(HZ-q.y,0.);vec2 p=vec2((q.x-.5)/(w+.035),1./(w+.035));float a1=fb(p*vec2(3.2,1.7)+vec2(t*.10,t*.42))-.5,a2=ns(p*vec2(9.,4.3)-vec2(t*.3,-t*.8))-.5;float am=smoothstep(0.,.05,w);
   vec2 s=q+vec2(a1*.022+a2*.006,a1*.012+a2*.005)*am*(.25+w*2.2);s.y=mix(q.y,min(s.y,HZ-.002),step(.0001,w));vec3 c=texture2D(im,clamp(s,.001,.999)).rgb;
   float lu=dot(c,vec3(.3,.5,.2));c+=vec3(1.,.72,.38)*smoothstep(.60,.95,lu)*pow(max(a2+.5,0.),4.)*am*.75;
   float m=exp(-d*150.);c=mix(c,vec3(.62,.93,.90),m*.75);gl_FragColor=vec4(c*on,al);}`,{transparent:true,depthTest:false,depthWrite:false},{im:{value:null},cov:{value:new T.Vector2(1,1)},foc:{value:new T.Vector2(.5,.5)},k:{value:0},lk:{value:0},on:{value:0}});
 const pl=new T.Mesh(new T.PlaneGeometry(2,2),M);pl.frustumCulled=false;pl.renderOrder=100;scene.add(pl);
 const V=M.uniforms;
 return{ready,layout(w,h){const n=w/h<1?'tall':'wide',A=n=='tall'?1080/1920:16/9,a=w/h;V.cov.value.set(Math.min(1,a/A),Math.min(1,A/a));V.foc.value.set(.5,.5);if(n==kind)return;kind=n;const use=x=>{if(kind==n){V.im.value=x;V.on.value=1;ok()}};if(!tx[n]){
   // 橫直切換時共用尚未完成的請求。
   tx[n]=L.loadAsync(`art/sea-${n}.webp`).then(x=>{x.anisotropy=4;return x},()=>{
    delete tx[n];ok();return null
   })
  }
  tx[n].then(x=>{if(x)use(x)})},
  tick(cam,s,look){dome.position.copy(cam.position);sea.visible=cam.position.y>-34;const k=Math.max(0,Math.min(1,(s-.02)/.36));V.k.value=k*k*(3-2*k);V.lk.value=look;pl.visible=k<1;return k<=0}};
}
