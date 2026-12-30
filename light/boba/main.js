import * as T from '../lib/three.module.min.js'
const canvas=document.querySelector('canvas'), renderer=new T.WebGLRenderer({canvas,antialias:true})
renderer.toneMapping=T.ACESFilmicToneMapping
const scene=new T.Scene(), camera=new T.PerspectiveCamera(26,1,.05,100)
const loader=new T.TextureLoader()
const [night,syrup,stone]=await Promise.all(['night','syrup','stone'].map(n=>loader.loadAsync(n+'.webp')))
night.colorSpace=T.SRGBColorSpace
scene.background=night
stone.wrapS=stone.wrapT=syrup.wrapS=T.RepeatWrapping
const uniforms={mirror:{value:0},night:{value:night},syrup:{value:syrup},stone:{value:stone},flow:{value:0},free:{value:0}}
const vertexShader=`
varying vec3 pos,N,W;
varying vec2 U;
void main(){
 pos=position; U=uv;
 mat4 m=modelMatrix;
 #ifdef USE_INSTANCING
 m=m*instanceMatrix;
 #endif
 W=(m*vec4(position,1.)).xyz;
 N=mat3(m)*normal;
 gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);
}`
function material(body,transparent=false,side=T.FrontSide){
 return new T.ShaderMaterial({uniforms,vertexShader,transparent,depthWrite:!transparent,side,
 fragmentShader:`
 varying vec3 pos,N,W;
 varying vec2 U;
 uniform sampler2D night,syrup,stone;
 uniform float free,flow,mirror;
 float sq(float x){return x*x;}
 float glow(float x,float width){return exp(-sq(x/width));}
 vec3 studio(vec3 r){
 float u=atan(r.x,r.z);
 return texture2D(night,vec2(.5+u*.15,.5+r.y*.42)).rgb*.46+
 vec3(1.,.82,.57)*(glow(u+1.73,.16)*.48+glow(u+1.88,.032)*1.8+glow(u-2.55,.08)*3.)+
 vec3(.74,.87,1.)*(glow(u-1.35,.062)*1.4+glow(u-1.23,.22)*.23)+
 vec3(1.,.93,.8)*smoothstep(.63,.94,r.y)*1.6;
 }
 void main(){
 if(mirror>.5 && W.y>0.)discard;
 vec3 n=normalize(N),v=normalize(cameraPosition-W);
 float f=1.-abs(dot(n,v)),y=pos.y;
 vec3 r=reflect(-v,n),env=studio(r);
 float key=dot(n,normalize(vec3(-.8,.54,-.38)));
 float fill=dot(n,normalize(vec3(-.65,.6,.6)));
 float grain=texture2D(stone,pos.xy*2.3+pos.z).r-.5;
 vec3 c;float a=1.;
 ${body}
 gl_FragColor=vec4(max(c,vec3(0.)),a);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`})
}
const {sin,cos,PI,sqrt}=Math, tau=PI*2
let seed=192
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const root=new T.Group()
scene.add(root)
const [straw,seal,cream,ice,tea,pearls,cup]=Array.from({length:7},(_,i)=>{
 const g=new T.Group();g.userData.layer=i;root.add(g);return g
})
function mesh(parent,geo,mat,order=0,count=0){
 const o=count?new T.InstancedMesh(geo,mat,count):new T.Mesh(geo,mat)
 parent.add(o);o.renderOrder=order;return o
}
function lathe(points,n=128){return new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),n)}
function shape(g,fn){
 const p=g.attributes.position
 for(let i=0;i<p.count;i++)p.setXYZ(i,...fn(p.getX(i),p.getY(i),p.getZ(i)))
 g.computeVertexNormals();return g
}
const glass=material(`
 float s=length(env);
 vec3 b=refract(-v,n,.69);
 env+=texture2D(night,vec2(.5+b.x*.33,.5+b.y*.36)).rgb*.34;
 c=env*.75+vec3(.075,.102,.135)+pow(f,4.)*vec3(.55,.38,.22);
 a=.029+min(.76,s*.13)+pow(f,3.)*.65;
 if(!gl_FrontFacing && y<2.91)a*=free;
 `,true,T.DoubleSide)
const radius=y=>.704+.094*y
mesh(cup,lathe([[0,.064],[.48,.064],[.57,.05],[.61,.009],[.64,0],[.675,.005],[.699,.03],[.712,.085],[.976,2.89],[.99,2.935],[1.031,2.94],[1.05,2.954],[1.054,2.982],[1.04,3],[.985,3],[.968,2.982],[.965,2.94],[.697,.115],[.676,.08],[.643,.065],[.58,.086],[.5,.102],[0,.102]]),glass,6)
const drink=lathe([[0,.102],[.51,.102],[.63,.068],[.675,.08],[.697,.115],...Array.from({length:65},(_,i)=>{const h=.13+2.41*i/64;return [radius(h)-.018,h]}),[.92,2.558],[.88,2.531],[.78,2.52],[0,2.52]])
const liquid=mesh(tea,drink,material(`
 vec3 t=texture2D(syrup,vec2(U.x,y*.38)).rgb;
 float h=y+.32*(t.g-.5)+grain*.03;
 float k=smoothstep(.29,2.54,h);
 vec3 milk=mix(vec3(.112,.023,.003),vec3(1.26,.676,.298),pow(k,.64));
 float caramel=smoothstep(.01,.74,t.r+.046*sin(flow+t.b*6.));
 c=mix(milk,vec3(.069,.009,.001),caramel*.96);
 c*=.76+.51*fill+.55*key+.16*grain;
 c+=vec3(1.,.44,.11)*pow(f,1.65)*(.65+.55*key)+env*(.018+.08*caramel);
 a=mix(.19,1.,smoothstep(.63,1.22,h))+free*.87*(1.-smoothstep(.63,1.22,h));
 a*=1.-.42*glow(y-2.51,.15)*(1.-free);
 c*=1.-.28*glow(y-2.46,.205)*(1.-free);
 c+=free*(.18*env+.27*pow(f,3.));
 `,true),3)
mesh(tea,lathe([[0,.105],[.43,.107],[.45,.17],[.43,.62],[.39,1.2],[0,1.21]]),material(`c=vec3(.042,.006,.001)*(.65+fill*.3);`))
mesh(tea,drink,material(`c=vec3(.115,.019,.002)*(.72+.38*fill);`,false,T.BackSide))
const ballMat=material(`
 float edge=pow(f,2.24);
 c=vec3(.016,.003,.001)*(.84+fill*.51+grain*.41)+vec3(.72,.137,.006)*edge*(.49+.48*key)+env*(.032+.12*edge);
 c+=vec3(1.,.84,.66)*glow(length(r-vec3(-.42,.63,.65)),.19)*.92;
 `)
const dummy=new T.Object3D()
function instance(o,i,x,y,z,s,sy=s,sz=s,ry=0,rx=0){
 dummy.position.set(x,y,z);dummy.scale.set(s,sy,sz);dummy.rotation.set(rx,ry,0)
 dummy.updateMatrix();o.setMatrixAt(i,dummy.matrix)
}
// Drop each pearl onto the lowest stable support sampled inside the taper.
const balls=[],batch=mesh(pearls,shape(new T.SphereGeometry(1,28,18),(x,y,z)=>[x*(.978+.018*sin(6*z+3*y)),y*(.99+.009*sin(5*x)),z*(.981+.016*cos(5*y+3*x))]),ballMat,0,82)
batch.frustumCulled=false
for(let i=0;i<82;i++){
 const s=.112+rand()*.021
 let best
 for(let j=0;j<65;j++){
 const u=tau*rand(),d=(.682-s+.00062*i)*sqrt(rand()),x=d*sin(u),z=d*cos(u)
 let y=.104+s
 for(const b of balls){
 const h=(s+b.s)**2-(x-b.x)**2-(z-b.z)**2
 if(h>0)y=Math.max(y,b.y+sqrt(h))
 }
 if(!best||y<best.y)best={x,y,z,s}
 }
 balls.push(best)
 instance(batch,i,best.x,best.y,best.z,s,s*.96,s*.98,i)
}
const drops=mesh(cup,new T.SphereGeometry(1,10,8),material(`
 c=env*.43+vec3(.04,.021,.012)+vec3(1.,.85,.61)*pow(max(-n.y,0.),5.);
 a=.07+.38*f+min(.64,length(env)*.6)+.29*abs(n.y);
 `,true),8,1100)
for(let i=0;i<1100;i++){
 const u=rand()*tau,y=.26+2.58*rand()**.48,s=.003+.021*rand()**5,d=radius(y)
 instance(drops,i,d*sin(u),y,d*cos(u),s,i<10?.105:s*1.18,s*.61,u)
}
const tube=mesh(straw,lathe([[.112,0],[.112,3.36],[.109,3.365],[.095,3.365],[.095,0],[.112,0]],64),material(`
 c=vec3(.032,.018,.009)+env*.21+vec3(.58,.24,.06)*pow(f,2.);
 a=.44+f*.42+length(env)*.11;
 `,true,T.DoubleSide),2)
straw.position.set(-.21,.79,0);straw.rotation.z=-.258
for(let i=0;i<3;i++)mesh(straw,new T.SphereGeometry(.09,28,18),ballMat).position.y=2.68+.202*i
const cube=new T.BoxGeometry(1,1,1,12,12,12)
shape(cube,(x,y,z)=>{
 const p=new T.Vector3(x,y,z),q=p.clone().clampScalar(-.34,.34)
 return q.add(p.sub(q).normalize().multiplyScalar(.16+.012*sin(17*x+9*z)*cos(y*12))).toArray()
})
const frost=material(`
 vec3 b=refract(-v,n,.754);
 vec3 l=texture2D(night,vec2(.5+b.x*.44,.5+b.y*.44)).rgb;
 c=vec3(.115,.102,.085)+l*1.26+env*.59+vec3(.57,.78,.86)*f*f+grain*.15;
 a=.45+f*.48+length(env)*.23;
 `,true,T.FrontSide)
const cubes=[]
for(let i=0;i<7;i++){
 const u=i*tau/7+.2244
 const o=mesh(ice,cube,frost,4)
 o.position.set(.66*sin(u),2.46+rand()*.04,.66*cos(u));o.scale.set(.41,.37,.4);o.rotation.set(rand()*.4-.2,u,rand()*.35)
 cubes.push(o)
 const bubbles=mesh(o,new T.SphereGeometry(1,6,4),new T.MeshBasicMaterial({color:0xeefaff,transparent:true,opacity:.6}),5,28)
 for(let j=0;j<28;j++)instance(bubbles,j,rand()*.72-.36,rand()*.72-.36,rand()*.72-.36,.006+.026*rand()**3)
 const pts=[]
 for(let j=0;j<14;j++)pts.push(new T.Vector3(-.32+j*.04,.3-j*.037+rand()*.056,.33+rand()*.04))
 o.add(new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.4})))
}
const surface=(x,z)=>.022*sin(x*7+z*5)+.014*cos(z*12-x*3)+.009*sin(19*x+z)
const foam=lathe([[0,2.526],[.55,2.53],[.87,2.55],[.941,2.59],[.948,2.71],[.945,2.78],[.91,2.813],...Array.from({length:40},(_,i)=>[.89*(1-i/39),2.83])])
shape(foam,(x,y,z)=>[x,y+surface(x,z)-(y<2.6?.046*(.5+.5*cos(14*Math.atan2(x,z)+3*x))**4:0),z])
mesh(cream,foam,material(`
 c=vec3(1.22,.94,.62)*(.77+.41*fill+.18*grain+.22*key);
 c*=.65+.35*smoothstep(2.51,2.73,y);c+=env*.04;
 `,false),5)
const dust=mesh(cream,new T.IcosahedronGeometry(1),new T.MeshBasicMaterial({color:0x71320e}),0,260)
for(let i=0;i<260;i++){
 const u=rand()*tau,d=.87*sqrt(rand()),x=d*sin(u),z=d*cos(u)
 instance(dust,i,x,2.834+surface(x,z),z,.003+rand()*.007)
}
const film=new T.CircleGeometry(1.043,128)
film.rotateX(-PI/2)
seal.position.y=3.003
mesh(seal,film,material(`
 vec2 p=pos.xz;float d=length(p);
 float w=.055*sin(13.*p.x)+.026*cos(31.*p.x);
 float line=p.y-(p.y<.04?-.04-.33*abs(sin(p.x*5.+.3))-.085*abs(sin(12.*p.x)):w+.13);
 float ink=min(abs(line)*5.,abs(d-.9)*6.);
 if(p.y>.18)ink=min(ink,abs(line-.22)*6.);
 if(d>.91)ink=1.;
 if(length(p-vec2(-.34,-.52))<.083)ink=0.;
 c=mix(vec3(.025,.071,.088),vec3(1.,.57,.17),1.-smoothstep(.055,.135,ink));
 c+=.25*glow(p.x+.45+.014*cos(p.y*36.),.085)+env*.033+.17*glow(sin(62.*d+sin(p.x*19.)),.19)*pow(d,6.);
 a=.94;
 `,true,T.DoubleSide),5.5)
const floor=mesh(scene,new T.CircleGeometry(21,128),material(`
 vec2 p=W.xz;
 float d=length(p),g=texture2D(stone,p*.63).r;
 float ring=glow(d-.83-.09*g,.018);
 c=vec3(.021,.035,.057)*(.35+g)*(.3+smoothstep(.65,1.3,d));
 c+=vec3(.28,.077,.029)*glow(p.x+2.,.68)*pow(g,3.)+vec3(.14,.21,.32)*glow(p.x-1.6,.56)*pow(g,4.);
 c+=ring*vec3(.09,.10,.11)*g;
 a=(.76+.23*g)*(1.-smoothstep(1.,6.,d));
 `,true,T.DoubleSide),-1)
floor.rotation.x=-PI/2
function draw(){
 renderer.autoClear=true
 uniforms.mirror.value=1;floor.visible=false;root.scale.y=-1
 renderer.render(scene,camera)
 renderer.autoClear=false;renderer.clearDepth()
 uniforms.mirror.value=0;root.scale.y=1;floor.visible=true;scene.background=null
 renderer.render(scene,camera);scene.background=night
}
function size(){
 const aspect=innerWidth/innerHeight
 camera.aspect=aspect;camera.updateProjectionMatrix()
 night.repeat.set(Math.min(1,aspect/2),Math.min(1,2/aspect));night.offset.set((1-night.repeat.x)/2,(1-night.repeat.y)/2)
 renderer.setSize(innerWidth,innerHeight,false)
}
// Relax the wall into a bulging free surface once the liquid clears the rim.
const base=drink.attributes.position.clone()
function relax(k,t){
 const p=drink.attributes.position
 for(let i=0;i<p.count;i++){
 const x=base.getX(i),y=base.getY(i),z=base.getZ(i),u=Math.atan2(x,z)
 const edge=Math.hypot(x,z),h=y/2.55
 const wave=sin(4*u+y*3+t)*.043+cos(7*u-y*4-t)*.028
 const bulge=1+k*(wave+.118*sin(h*PI)-.24*Math.exp(-y*6)-.12*Math.exp((y-2.56)*12))
 p.setXYZ(i,x*bulge,y+k*(edge*wave*1.7+.18*Math.cos(h*PI)*edge**5-.13*h),z*bulge)
 }
 p.needsUpdate=true;drink.computeVertexNormals()
}
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v))
function smooth(x,a=0,b=1){const u=clamp((x-a)/(b-a));return u*u*(3-2*u)}
const notes=['吸管｜一口的距離','封膜｜揭開之前，先聽見那一聲','奶蓋｜鹹與甜，在這裡和解','冰塊｜把夏天切成小塊','奶茶｜茶的骨，奶的膚','珍珠｜沉在最底下的，往往最值得等','杯子｜盛住這座山城的夜','黑糖｜沿著杯壁，慢慢寫下的虎紋']
const range=document.querySelector('input'),aside=document.querySelector('aside')
let macro=false
let angle=0,pitch=.263,zoom=1,open=0,focus=-1,closeup=0,targetY=2,clock=0,push=0
let lastFree=0
function compose(){
 const e=open,t=clock*.58
 const lid=smooth(e,.095,.95),cap=smooth(e,.155,.96),cold=smooth(e,.21,.97)
 const pour=smooth(e,.26,.98),lift=smooth(e,.34,1),spread=smooth(e,.64,.98)
 const pull=smooth(e,0,.37),tilt=smooth(e,.39,.94)
 straw.rotation.z=-.258-.99*tilt
 straw.position.set(-.21+.687*pull-1.93*tilt,.79+2.6*pull+7.03*lid,0)
 seal.position.y=3.003+6.91*lid;seal.rotation.x=.21*lid
 cream.position.y=6.41*cap;cream.rotation.z=-.06*cap
 ice.position.y=5.88*cold
 cubes.forEach((o,i)=>{
 const u=i*tau/7+.2244
 o.position.set((.655+.25*cold)*sin(u),2.477+.019*sin(i*4)+cold*.145*sin(3*i+t),(.655+.25*cold)*cos(u))
 o.rotation.set(.16*cos(i)+cold*.5*sin(i+t),u+cold*.48,.15*sin(i)+cold*.43*cos(i+t))
 })
 tea.position.y=5.05*pour
 uniforms.free.value=spread;uniforms.flow.value=t
 if(spread||lastFree)relax(spread,t)
 lastFree=spread
 pearls.position.y=3.34*lift
 balls.forEach(({x,y,z,s},i)=>{
 const d=1+smooth(e,.74,1)*.54
 instance(batch,i,x*d,y+spread*((y-.17)*.48+.014*sin(i+t)),z*d,s,s*.961,s*.982,i+t*spread,i*.7+t*spread)
 })
 batch.instanceMatrix.needsUpdate=true;batch.boundingSphere=null
 // Move adjacent layers out of a macro view without changing the stack order.
 if(macro && open>.8){
 const gap=closeup*smooth(open,.8,1)
 for(const g of [straw,seal,cream,ice,tea])g.position.y+=2.6*gap
 cup.position.y=-2.5*gap
 }else cup.position.y=0
 const high=straw.position.y+3.365*cos(straw.rotation.z)-(macro?2.6*closeup*smooth(open,.8,1):0)
 const centers=[(high+straw.position.y)/2,seal.position.y,cream.position.y+2.69,ice.position.y+2.49,tea.position.y+1.3,pearls.position.y+.68,1.5,tea.position.y+1.3]
 if(focus>=0)targetY=centers[focus]
 const ratio=camera.aspect,portrait=ratio<.84
 const fit=Math.max((high+.39)*(portrait?1.43:1.245)-push*.21,2.65/ratio)
 const close=Math.max(macro?2.59:3.45,2.37/ratio)
 const span=(fit+(close-fit)*closeup)/zoom
 const mid=(high*.5-.085)+(targetY-(high*.5-.085))*closeup
 const distance=span/(2*Math.tan(13*PI/180))
 camera.position.set(0,mid+distance*sin(pitch),distance*cos(pitch))
 camera.lookAt(0,mid,0)
 camera.setViewOffset(innerWidth,innerHeight,0,-innerHeight*(portrait?.05:0),innerWidth,innerHeight)
 root.rotation.y=angle
 range.value=Math.round(open*1000)
 draw()
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let pauseUntil=0,elapsed=0,previous=0,slow=0,ratio=1,dirty=true
const pointers=new Map()
function select(i){
 if(i>=0)macro=i===5
 focus=i;aside.textContent=notes[i]||''
 if(reduced.matches)closeup=+(i>=0)
 dirty=true
}
function stop(){
 pauseUntil=performance.now()+6000;dirty=true
}
function pick(x,y){
 const ray=new T.Raycaster()
 ray.params.Line.threshold=.015
 ray.setFromCamera({x:2*x/innerWidth-1,y:1-2*y/innerHeight},camera)
 const hits=ray.intersectObject(root)
 const hit=hits.find(h=>h.object.parent!==cup)||hits[0]
 if(focus>=0)return select(-1)
 // Small touch targets get a little padding in screen space.
 if(!hit){
 if(open>.64){
 const center=new T.Vector3(0,pearls.position.y+.64,0).project(camera)
 const scale=innerHeight*camera.projectionMatrix.elements[5]/(2*camera.position.distanceTo(new T.Vector3(0,pearls.position.y+.64,0)))
 if(Math.abs(x-innerWidth*.5)<scale*1.08+5 && Math.abs(y-(1-center.y)*innerHeight*.5)<scale*.88+5)return select(5)
 }
 return
 }
 let g=hit.object
 while(g.parent!==root)g=g.parent
 let id=g.userData.layer
 if(g===tea){
 const uv=hit.uv
 const local=tea.worldToLocal(hit.point.clone())
 const ctx=sample.getContext('2d')
 if(local.y<.83 && hits.some(h=>h.object===batch))id=5
 else if(ctx.getImageData(Math.floor(uv.x*511),clamp(Math.floor((1-local.y*.38)*256),0,255),1,1).data[0]>92)id=7
 }
 select(id)
}
const sample=document.createElement('canvas')
sample.width=512;sample.height=256
sample.getContext('2d').drawImage(syrup.image,0,0,512,256)
let moved=false,start
function gap(){const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
window.addEventListener('pointerdown',stop)
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e)
 moved=pointers.size>1;start=e
}
canvas.onpointermove=e=>{
 const prev=pointers.get(e.pointerId)
 if(!prev)return
 stop()
 const before=pointers.size===2?gap():0
 pointers.set(e.pointerId,e)
 if(before)zoom=clamp(zoom*gap()/before,.7,2.55)
 else{
 angle+=(e.x-prev.x)*.009;pitch=clamp(pitch+(e.y-prev.y)*.004,.09,.83)
 if(Math.hypot(start.x-e.x,start.y-e.y)>5)moved=true
 }
}
canvas.onpointerup=e=>{
 stop();pointers.delete(e.pointerId)
 if(!moved)pick(e.x,e.y)
}
canvas.onpointercancel=e=>pointers.delete(e.pointerId)
canvas.onwheel=e=>{stop();zoom=clamp(zoom*Math.exp(-e.deltaY*.001),.7,2.55)}
range.oninput=()=>{stop();select(-1);open=range.value/1000;zoom=1}
function resize(){
 ratio=Math.min(devicePixelRatio,2,Math.sqrt(2100000/(innerWidth*innerHeight)))
 renderer.setPixelRatio(ratio);size();dirty=true
}
window.onresize=resize
resize()
function tick(now){
 const dt=Math.min(.18,(now-previous)/1000);previous=now
 const auto=!reduced.matches&&!pointers.size&&!range.matches(':active')&&now>pauseUntil
 if(auto){
 if(focus>=0)select(-1)
 elapsed+=dt
 const phase=elapsed%14
 const goal=smooth(phase,3,7)*(1-smooth(phase,9,13))
 open+=(goal-open)*(1-Math.exp(-dt*5))
 push=smooth(phase,0,3)*(1-smooth(phase,9,14))
 angle+=dt*.043;pitch+=(.263-pitch)*dt*2;zoom+=(1-zoom)*dt*2
 }
 const delta=+(focus>=0)-closeup
 if(auto)clock+=dt
 if(auto||dirty||Math.abs(delta)>.001){
 closeup+=delta*(1-Math.exp(-dt*6))
 if(dt>.022)slow++;else slow=Math.max(0,slow-1)
 if(slow>18&&ratio>.72){
 ratio=Math.max(.72,ratio*.81);renderer.setPixelRatio(ratio);slow=0
 }
 compose();dirty=false
 }
 requestAnimationFrame(tick)
}
compose()
document.body.className=''
canvas.addEventListener('webglcontextlost',()=>document.body.className='fail')
requestAnimationFrame(tick)
