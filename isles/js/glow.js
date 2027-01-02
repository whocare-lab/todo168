// 共用的光暈：先畫到高動態畫布，把亮處縮小、暈開，再疊回去，最後做色調
import * as T from 'three';
export function glow(r,mobile,{th=.5,amt=.3,vig=.5}={}){
 const HF={type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false},rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:mobile?2:4}),mp=Array.from({length:5},()=>new T.WebGLRenderTarget(4,4,HF)),qs=new T.Scene,qc=new T.OrthographicCamera(-1,1,1,-1,0,1),qv='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',M=(u,f,o)=>new T.ShaderMaterial({uniforms:u,vertexShader:qv,fragmentShader:f,depthTest:false,depthWrite:false,...o}),
 dn=M({m:{value:null},p:{value:new T.Vector2},k:{value:0}},`uniform sampler2D m;uniform vec2 p;uniform float k;varying vec2 v;void main(){vec3 c=texture2D(m,v).rgb*4.;c+=texture2D(m,v+p).rgb+texture2D(m,v-p).rgb+texture2D(m,v+vec2(p.x,-p.y)).rgb+texture2D(m,v-vec2(p.x,-p.y)).rgb;c/=8.;if(k>.5){float l=max(c.r,max(c.g,c.b));c*=smoothstep(${th.toFixed(2)},${(th*3).toFixed(2)},l);c=min(c,vec3(6.));}gl_FragColor=vec4(c,1.);}`),
 up=M({m:{value:null},p:{value:new T.Vector2}},'uniform sampler2D m;uniform vec2 p;varying vec2 v;void main(){vec3 c=vec3(0.);for(int i=0;i<8;i++){float a=float(i)*.7854;c+=texture2D(m,v+vec2(cos(a),sin(a))*p*1.6).rgb;}gl_FragColor=vec4(c/8.*.92,1.);}',{blending:T.AdditiveBlending,transparent:true}),
 fin=M({m:{value:null},b:{value:null}},`uniform sampler2D m,b;varying vec2 v;void main(){vec3 c=texture2D(m,v).rgb+texture2D(b,v).rgb*${amt.toFixed(2)};c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);vec2 q=v-.5;c*=1.-dot(q,q)*${vig.toFixed(2)};gl_FragColor=vec4(clamp(c,0.,1.),1.);
  #include <colorspace_fragment>
 }`),qd=new T.Mesh(new T.PlaneGeometry(2,2),dn);qd.frustumCulled=false;qs.add(qd);
 const pass=(m,to)=>{qd.material=m;r.setRenderTarget(to);r.render(qs,qc)};
 return{rt,size(w,h){rt.setSize(w,h);mp.forEach((o,i)=>o.setSize(Math.max(2,w>>i+1),Math.max(2,h>>i+1)))},
  paint(scene,cam){r.setRenderTarget(rt);r.render(scene,cam);let s=rt;mp.forEach((o,i)=>{dn.uniforms.m.value=s.texture;dn.uniforms.p.value.set(1/s.width,1/s.height);dn.uniforms.k.value=i?0:1;pass(dn,o);s=o});r.autoClear=false;for(let i=4;i>0;i--){up.uniforms.m.value=mp[i].texture;up.uniforms.p.value.set(1/mp[i].width,1/mp[i].height);pass(up,mp[i-1])}r.autoClear=true;fin.uniforms.m.value=rt.texture;fin.uniforms.b.value=mp[0].texture;pass(fin,null)}}}
