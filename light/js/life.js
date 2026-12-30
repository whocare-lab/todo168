// 奇幻生物：光之貓、星光巨鯨、飛魚、紫斑蝶、天燈、螢火。全部由程式生成
import * as T from 'three';
import {walkable,nearest,path,los} from './nav.js';
const V=(x,y,z=0)=>new T.Vector3(x,z,-y),R=(a=1,b=0)=>b+Math.random()*(a-b);
const PV='attribute vec4 aS;uniform float t,h,k;varying vec3 c;varying float a;';
function points(pos,aS,vs,size,col){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('aS',new T.Float32BufferAttribute(aS,4));
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:{value:0},h:{value:800},k:{value:1},w:{value:0},s:{value:0}},vertexShader:PV+'uniform float w,s;void main(){vec3 p=position;float z=1.;'+vs+`vec4 v=modelViewMatrix*vec4(p,1.);gl_PointSize=clamp(h*${size}*z*(.6+aS.w)/-v.z,1.,46.);gl_Position=projectionMatrix*v;}`,fragmentShader:'varying vec3 c;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(c*a*pow(max(0.,1.-d*2.),1.6),1.);}'});
 const p=new T.Points(g,m);p.frustumCulled=false;return p}
export function creatures(W,mobile){
 const upd=[],hid=[],q=mobile?.6:1,H=()=>W.H*(1/(2*Math.tan(W.cam.fov*Math.PI/360)));
 const RM=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion:reduce)').matches;
 /* 巨鯨：身長約 60 公尺，繞著海面夜空慢慢游 */
 for(const wi of[0,1]){const p=[],a=[];const N=(wi?5200:9000)*q|0;const body=u=>{const w=Math.pow(Math.sin(Math.PI*Math.pow(Math.min(1,u*.97+.015),.62)),.8);return u>.8?w*(1-(u-.8)*2.6)+.05:w};
  for(let i=0;i<N;i++){const u=Math.random(),th=R(Math.PI*2),r=body(u)*5.4,belly=Math.sin(th)<0;p.push((u-.5)*46,Math.sin(th)*r*(belly?.82:.95),Math.cos(th)*r);a.push(u,belly?1:0,Math.random(),Math.random())}
  for(let i=0;i<1500*q;i++){const s=Math.random()<.5?-1:1,u=Math.random(),v=R(1,-1);p.push(22+u*7+Math.abs(v)*.6,0,s*(u*9.5)+v*(1-u)*2.6);a.push(1.1+u*.2,.4,Math.random(),Math.random())}
  for(let i=0;i<1300*q;i++){const s=Math.random()<.5?-1:1,u=Math.random(),v=R(1,-1);p.push(-9+u*7+v*(1-u*.7)*2.2,-2.6-u*3.4,s*(4.2+u*8.5));a.push(.32,.6,Math.random(),Math.random()+u*.2)}
  const w=points(p,a,'float u=aS.x;float wv=sin(t*.55-u*3.4)*(.4+u*u*5.2);p.y+=wv;p.y+=(abs(p.z)>4.?sin(t*.8)*(abs(p.z)-4.)*.22*(1.-step(1.,u)):0.);float gr=aS.y>.5?.55+.45*sin(position.z*7.):1.;float sp=pow(.5+.5*sin(t*(.6+aS.z*1.8)+aS.z*40.),3.);c=mix(vec3(.16,.42,.75),vec3(.75,.92,1.),aS.z*aS.z)*(aS.y>.5?1.15*gr:.75);a=(.34+.95*sp)*k;',.20);w.name='whale';w.scale.setScalar(wi?.62:1.25);W.skyG.add(w);hid.push(w);
  upd.push((dt,t)=>{const a=t*.021-1.72+wi*3.0,rx=115,ry=125;const x=-62+Math.cos(a)*rx,y=-52+Math.sin(a)*ry;w.position.copy(V(x,y,(wi?30:44)+Math.sin(t*.09+wi)*7));const dx=-Math.sin(a)*rx,dy=Math.cos(a)*ry;w.rotation.set(0,Math.atan2(-(-dy),dx)+Math.PI,Math.sin(t*.13)*.06);w.material.uniforms.h.value=H()*2.6})}
 /* 光之貓（新版：隱形骨架＋順毛流金色／琥珀光點；保留 ?cat=legacy 對照） */
 {const catRoot=new T.Group();catRoot.name='cat';catRoot.scale.setScalar(1.85);
  const rig=new T.Group();catRoot.add(rig);
  const startP=nearest(1.2,-5.2,2.5)||[1.2,-5.2];
  const state={x:startP[0],y:startP[1],h:0,d:0,w:0,s:0,sd:1,route:null,goal:null,repathT:0,fade:1,warp:null,idleT:0,sit:0,blink:0,nextBlink:3.2,happy:0,mouth:0,mouthT:0,mouthDur:0,mouthAmp:1,glow:1,rm:RM};
  catRoot.userData=state;
  const maxPx=mobile?8.8:10.5;
  const furUniforms={t:{value:0},h:{value:800},k:{value:1},fade:{value:1},rm:{value:RM?1:0}};
  const eyeUniforms={t:{value:0},h:{value:800},k:{value:1},fade:{value:1},blink:{value:0},happy:{value:0}};
  const furMat=new T.ShaderMaterial({
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:furUniforms,
   vertexShader:`attribute vec4 aS;uniform float t,h,k,fade,rm;varying vec3 c;varying float a;
    void main(){vec3 p=position;
     float flow=sin(t*2.2-aS.x*6.5+aS.z*12.)*.0018*(1.-rm*.8);
     p.y+=flow+(1.-fade)*(.06+aS.z*.12);
     p.xz+=vec2(sin(aS.z*43.),cos(aS.z*61.))*(1.-fade)*.07;
     vec4 v=modelViewMatrix*vec4(p,1.);
     float dist=max(.35,-v.z);
     gl_PointSize=clamp(h*.0076*(.60+.48*aS.w)/dist,1.25,${maxPx.toFixed(1)});
     vec3 amber=vec3(1.,.46,.08),gold=vec3(1.,.76,.24),cream=vec3(1.,.94,.68);
     c=aS.y<.5?mix(amber,gold,aS.y*2.):mix(gold,cream,(aS.y-.5)*2.);
     float tw=.78+.22*sin(t*(1.4+aS.z*2.2)+aS.z*50.)*(1.-rm*.7);
     a=(.38+.30*aS.w)*tw*k*fade;
     gl_Position=projectionMatrix*v;}`,
   fragmentShader:`varying vec3 c;varying float a;
    void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;
     float core=exp(-d*d*20.);float halo=pow(max(0.,1.-d*2.),2.6)*.38;
     gl_FragColor=vec4(c*a*(core+halo),1.);}`
  });
  const eyeMat=new T.ShaderMaterial({
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:eyeUniforms,
   vertexShader:`attribute vec4 aS;uniform float t,h,k,fade,blink,happy;varying vec3 c;varying float a;
    void main(){vec3 p=position;
     // aS.x: 眼內相對 y（>0 上眼瞼，<0 下眼瞼）, aS.y: 水平弧度 (-1..1), aS.z: 側邊符號
     float close=clamp(max(blink,happy*.82),0.,1.);
     float arch=cos(aS.y*1.45)*.008;
     p.y=mix(p.y,aS.w+arch*close,close);
     vec4 v=modelViewMatrix*vec4(p,1.);
     float dist=max(.35,-v.z);
     gl_PointSize=clamp(h*.0062/dist,1.2,${(maxPx*.82).toFixed(1)});
     c=mix(vec3(1.,.80,.38),vec3(1.,.96,.80),.62+.28*happy);
     a=(.72+.16*sin(t*1.6+aS.y*4.))*min(1.2,k)*fade;
     gl_Position=projectionMatrix*v;}`,
   fragmentShader:`varying vec3 c;varying float a;
    void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;
     float core=exp(-d*d*24.);float halo=pow(max(0.,1.-d*2.),2.8)*.28;
     gl_FragColor=vec4(c*a*(core+halo),1.);}`
  });
  const mkPts=(pos,aS,mat)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('aS',new T.Float32BufferAttribute(aS,4));const pts=new T.Points(g,mat);pts.frustumCulled=true;return pts};
  // 順著毛流排列的橢圓球堆疊產生器（經線流線＋微隨機自然毛層）
  const furEllipsoid=(pos,aS,cx,cy,cz,rx,ry,rz,streams,steps,colBase=.38,colTip=.68,shell=.92)=>{
   const sn=Math.max(6,Math.round(streams*Math.sqrt(q))),st=Math.max(6,Math.round(steps*Math.sqrt(q)));
   for(let s=0;s<sn;s++){
    const th=(s/sn)*Math.PI*2+(s%2)*.14;
    for(let i=0;i<st;i++){
     const u=(i+.5)/st,phi=u*Math.PI;
     const sp=Math.sin(phi),cp=Math.cos(phi);
     const coat=shell+(1-shell)*Math.random();
     const jx=R(.0022,-.0022),jy=R(.0022,-.0022),jz=R(.0022,-.0022);
     const x=cx+rx*cp*coat+jx;
     const y=cy+ry*sp*Math.sin(th)*coat+jy;
     const z=cz+rz*sp*Math.cos(th)*coat+jz;
     const belly=Math.sin(th)<-.25?.16:0;
     const col=Math.min(1,colBase+(colTip-colBase)*u+belly+R(.06,-.06));
     pos.push(x,y,z);aS.push(u,col,Math.random(),.55+.45*sp);
    }
   }
  };
  // 新版貓咪骨架
  const newCatG=new T.Group();rig.add(newCatG);
  const bodyG=new T.Group();bodyG.position.set(0,.225,0);newCatG.add(bodyG);
  {const p=[],a=[];
   // 主軀幹＋蓬鬆胸毛＋圓潤臀部＋脖頸過渡（保留橢圓球堆疊造型，略帶可愛 Q 版比例）
   furEllipsoid(p,a,0,.015,0,.172,.092,.090,34,26,.22,.56,.88);
   furEllipsoid(p,a,.108,.026,0,.098,.094,.090,26,20,.46,.86,.90);
   furEllipsoid(p,a,-.112,.012,0,.106,.096,.095,26,20,.18,.50,.88);
   furEllipsoid(p,a,.152,.088,0,.066,.060,.062,18,14,.36,.72,.90);
   // 背後淡淡暖金脊線點綴
   for(let i=0;i<Math.round(90*q);i++){const u=i/Math.max(1,Math.round(90*q)-1);p.push(.12-u*.28,.102+Math.sin(u*Math.PI)*.012,R(.016,-.016));a.push(u,.82,Math.random(),.85)}
   bodyG.add(mkPts(p,a,furMat));
  }
  // 頭部骨架（可轉頭看人、點頭、喵叫仰頭）
  const headG=new T.Group();headG.position.set(.202,.138,0);bodyG.add(headG);
  {const p=[],a=[];
   // 圓潤 Q 版頭型＋蓬鬆雙頰＋立體小口鼻
   furEllipsoid(p,a,0,.008,0,.095,.088,.102,32,24,.32,.72,.90);
   for(const s of[-1,1])furEllipsoid(p,a,.022,-.018,s*.054,.054,.044,.052,16,12,.52,.88,.92);
   furEllipsoid(p,a,.074,-.014,0,.034,.024,.042,14,10,.62,.92,.92);
   // 小巧暖金鼻頭
   for(let i=0;i<18;i++){const th=R(6.283),r=Math.sqrt(Math.random());p.push(.104+R(.002,-.002),-.007+Math.sin(th)*r*.007,Math.cos(th)*r*.010);a.push(.2,.95,Math.random(),.7)}
   // 上嘴唇微笑 w 弧線
   for(const s of[-1,1])for(let i=0;i<12;i++){const u=i/11;p.push(.098-u*.010,-.024-Math.sin(u*Math.PI)*.006,s*(u*.022));a.push(u,.88,Math.random(),.55)}
   // 細緻微光鬍鬚（每側 3 根）
   for(const s of[-1,1])for(const[dy,ang]of[[.004,.16],[-.006,0],[-.016,-.15]])for(let i=1;i<=10;i++){const u=i/10;p.push(.076-u*.016,-.014+dy+u*ang*.035,s*(.048+u*.078));a.push(u,.86,Math.random(),.45*(1-u*.35))}
   headG.add(mkPts(p,a,furMat));
  }
  // 雙耳骨架（可獨立微動）
  const ears=[];
  for(const s of[-1,1]){
   const earG=new T.Group();earG.position.set(.006,.068,s*.058);earG.rotation.x=s*-.18;headG.add(earG);ears.push({g:earG,s});
   const p=[],a=[];const rows=Math.round(14*Math.sqrt(q)),cols=Math.round(14*Math.sqrt(q));
   for(let i=0;i<rows;i++){
    const u=i/(rows-1),w=(1-u*.82)*.038,thk=(1-u*.75)*.016;
    for(let j=0;j<cols;j++){
     const v=(j/(cols-1))*2-1,z=v*w,x=-(v*v)*.014+Math.cos(v*1.5)*thk;
     p.push(x+R(.0015,-.0015),u*.078+R(.0015,-.0015),z*s+R(.0015,-.0015));
     const inner=Math.abs(v)<.48&&u>.15&&u<.82;
     a.push(u,inner?.94:.38+u*.30,Math.random(),inner?.65:.75*(1-u*.25));
    }
   }
   earG.add(mkPts(p,a,furMat));
  }
  // 溫柔眼睛（暖蜜金色杏眼弧線，會自然眨眼與笑眼彎彎，不再死瞪）
  {const p=[],a=[];const eyeY=.016;
   for(const s of[-1,1]){
    for(let i=0;i<22;i++){
     const yNorm=(i/21)*2-1,arch=Math.cos(yNorm*1.45);
     const x=.083-yNorm*yNorm*.014,z=s*(.041+yNorm*.018);
     // 上眼瞼柔弧
     p.push(x,eyeY+.011*arch-.002*yNorm,z);a.push(1,yNorm,s,eyeY);
     // 下眼瞼柔弧
     if(i>2&&i<19){p.push(x+.001,eyeY-.0085*arch-.001*yNorm,z);a.push(-1,yNorm,s,eyeY)}
    }
    // 柔光瞳仁（溫潤不刺眼）
    for(let i=0;i<14;i++){
     const th=(i/14)*Math.PI*2,r=.0045;
     p.push(.085,eyeY+Math.sin(th)*r,s*(.041+Math.cos(th)*r*1.1));
     a.push(0,Math.cos(th)*.4,s,eyeY);
    }
   }
   headG.add(mkPts(p,a,eyeMat));
  }
  // 下顎與張口骨架（隨貓叫聲同步開合）
  const jawG=new T.Group();jawG.position.set(.056,-.030,0);headG.add(jawG);
  {const p=[],a=[];
   furEllipsoid(p,a,.022,-.008,0,.028,.016,.028,12,8,.56,.88,.92);
   for(let i=0;i<18;i++){const u=(i/17)*2-1;p.push(.038-u*u*.010,.002-Math.cos(u*1.3)*.005,u*.020);a.push(.5,.96,Math.random(),.7)}
   jawG.add(mkPts(p,a,furMat));
  }
  // 四肢骨架（從肩／髖關節自然擺動，坐下時後腿收攏）
  const legs=[];
  for(const[name,lx,ly,lz,ph,front]of[['FL',.125,-.030,.048,0,1],['FR',.125,-.030,-.048,Math.PI,1],['BL',-.120,-.028,.050,Math.PI,0],['BR',-.120,-.028,-.050,0,0]]){
   const lg=new T.Group();lg.position.set(lx,ly,lz);bodyG.add(lg);
   const p=[],a=[];
   // 大腿／上臂＋小腿＋可愛圓肉球爪
   furEllipsoid(p,a,0,-.045,0,.034,.060,.032,14,12,.26,.55,.90);
   furEllipsoid(p,a,.004,-.125,0,.024,.068,.024,14,12,.34,.70,.90);
   furEllipsoid(p,a,.018,-.182,0,.032,.020,.028,12,10,.65,.95,.92);
   lg.add(mkPts(p,a,furMat));
   legs.push({g:lg,ph,front,baseY:ly});
  }
  // 蓬鬆四段關節尾巴（無縫銜接重疊橢圓球，鏈式 S 型微翹搖擺）
  const tailSegs=[];let tailParent=bodyG;
  const tailSpecs=[[-.175,.046,0,-.054,.034,.028,.26,.52],[-.058,.036,0,-.050,.042,.026,.40,.68],[-.052,.044,0,-.044,.046,.024,.56,.84],[-.044,.048,0,-.034,.042,.023,.74,.96]];
  for(let i=0;i<tailSpecs.length;i++){
   const[tx,ty,tz,dx,dy,rr,c0,c1]=tailSpecs[i];
   const tg=new T.Group();tg.position.set(tx,ty,tz);tailParent.add(tg);
   const p=[],a=[];
   // 沿著段方向連續堆疊 2 顆重疊橢圓球，完全消除分段空隙
   for(const f of[.28,.74])furEllipsoid(p,a,dx*f,dy*f,0,Math.hypot(dx,dy)*.42,rr,rr,14,10,c0+(c1-c0)*f*.5,c1,.88);
   tg.add(mkPts(p,a,furMat));tailSegs.push(tg);tailParent=tg;
  }
  // 隱形點擊碰撞盒（防止點貓咪時穿透到地板，並完全不影響視覺）
  const hitbox=new T.Mesh(new T.SphereGeometry(.28,12,10),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,colorWrite:false}));
  hitbox.position.set(.04,.24,0);hitbox.scale.set(1.25,1.0,.85);hitbox.userData={cat:true};
  catRoot.add(hitbox);W.catHitbox=hitbox;

  // 原版點雲貓（透過 ?cat=legacy 或 W.setCatStyle('legacy') 切換對照）
  let legacyCat=null;
  const ensureLegacy=()=>{
   if(legacyCat)return legacyCat;
   const p=[],a=[];const add=(x,y,z,leg,ph,b=1)=>{p.push(x,y,z);a.push(leg,ph,Math.random(),b*Math.random()*.7)};
   const blob=(n,cx,cy,cz,rx,ry,rz,leg=0,ph=0)=>{for(let i=0;i<n*q;i++){const u=R(1,-1),th=R(6.283),r=Math.sqrt(1-u*u);add(cx+rx*u,cy+ry*r*Math.sin(th),cz+rz*r*Math.cos(th),leg,ph)}};
   blob(1000,0,.255,0,.20,.088,.082);blob(340,.13,.27,0,.09,.09,.08);blob(400,-.13,.255,0,.10,.095,.085);blob(700,.285,.40,0,.078,.070,.077);blob(170,.345,.376,0,.032,.026,.038);
   for(const s of[-1,1])for(let i=0;i<120*q;i++){const u=Math.random(),v=R(1,-1);add(.27+v*(1-u)*.012,.455+u*.068,s*(.042+(1-u)*v*.024),0,0,1.4)}
   for(const[x,z,ph]of[[.15,.045,0],[.15,-.045,3.14],[-.15,.045,3.14],[-.15,-.045,0]])for(let i=0;i<170*q;i++){const u=Math.random(),th=R(6.283),r=.026*(1-u*.35);add(x+Math.cos(th)*r+(u>.9?.018:0),.215-u*.21,z+Math.sin(th)*r,1+u,ph)}
   for(let i=0;i<420*q;i++){const u=Math.random(),th=R(6.283),r=.017*(1-u*.4);add(-.22-u*.17+Math.cos(th)*r*.6,.295+u*u*.30+Math.sin(th)*r,Math.cos(th)*r,-u-.001,0,1.2)}
   for(const s of[-1,1])for(let i=0;i<26;i++)add(.356+R(.004,-.004),.415+R(.008,-.008),s*(.032+R(.007,-.007)),-9,0,3);
   legacyCat=points(p,a,`float lg=aS.x;if(lg>=1.){float u=lg-1.;float sw=sin(s*9.+aS.y);p.x+=sw*u*.085*w;p.y+=max(0.,cos(s*9.+aS.y))*u*.05*w;}
    else if(lg<0.&&lg>-2.){float u=-lg;p.z+=sin(t*1.9-u*2.4)*u*.10;p.x+=cos(t*1.3-u*2.)*u*.03;}else if(p.x>.2){p.y+=sin(s*9.)*.006*w+sin(t*.9)*.004;p.z+=sin(t*.37)*.012;}
    p.y+=sin(s*18.)*.006*w;p+=vec3(sin(t*2.+aS.z*50.),cos(t*1.7+aS.z*70.),sin(t*2.3+aS.z*30.))*.0035;bool eye=lg<-8.;c=eye?vec3(.35,1.5,1.1):mix(vec3(1.,.50,.12),vec3(1.,.86,.52),aS.z);a=(eye?1.6:.50+.5*pow(.5+.5*sin(t*(1.+aS.z*3.)+aS.z*60.),2.))*k;`,.0165);
   legacyCat.visible=false;rig.add(legacyCat);return legacyCat;
  };
  let catStyle=(typeof location!=='undefined'&&new URLSearchParams(location.search).get('cat')==='legacy')?'legacy':'new';
  W.setCatStyle=style=>{catStyle=style==='legacy'?'legacy':'new';if(catStyle==='legacy')ensureLegacy();newCatG.visible=catStyle!=='legacy';if(legacyCat)legacyCat.visible=catStyle==='legacy';return catStyle};
  if(catStyle==='legacy')W.setCatStyle('legacy');
  W.scene.add(catRoot);W.cat=catRoot;hid.push(catRoot);
  // 供外部觸發嘴巴同步動畫與開心表情
  W.catMeow=(dur=.48,kind=0,amp=1)=>{state.mouthDur=Math.max(.25,dur);state.mouthT=state.mouthDur;state.mouthAmp=amp;state.happy=Math.max(state.happy,dur+.45)};
  W.catSetGlow=v=>{state.glow=v};

  // 發光腳印（僅在有活躍腳印時才上傳 GPU 緩衝）
  const cv=document.createElement('canvas');cv.width=cv.height=96;const g=cv.getContext('2d');g.fillStyle='#fff';const el=(x,y,a,b,r)=>{g.beginPath();g.ellipse(x,y,a,b,r,0,7);g.fill()};el(48,62,20,16,0);el(20,42,8,11,-.5);el(38,24,8,12,-.15);el(58,24,8,12,.15);el(76,42,8,11,.5);
  const NP=46,pg=new T.PlaneGeometry(.15,.15);pg.rotateX(-Math.PI/2);const al=new Float32Array(NP);pg.setAttribute('aA',new T.InstancedBufferAttribute(al,1));const pt=new T.CanvasTexture(cv);
  const pm=new T.InstancedMesh(pg,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{m:{value:pt}},vertexShader:'attribute float aA;varying float a;varying vec2 u;void main(){u=uv;a=aA;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D m;varying float a;varying vec2 u;void main(){gl_FragColor=vec4(vec3(1.,.64,.22)*texture2D(m,u).r*a*1.05,1.);}'}),NP);pm.frustumCulled=false;W.scene.add(pm);hid.push(pm);let pi=0,pawDirty=false;const M=new T.Matrix4,Q=new T.Quaternion,Y=new T.Vector3(0,1,0),S1=new T.Vector3(1,1,1);for(let i=0;i<NP;i++)pm.setMatrixAt(i,M.makeScale(0,0,0));

  // 不穿牆路徑規劃＋化光重現（取代 14 公尺硬瞬移）
  const wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a));
  W.catTo=(x,y,dt,lookAt=null)=>{
   const c=state;c.repathT=Math.max(0,c.repathT-dt);
   const target=nearest(x,y,2.5)||[c.x,c.y];
   const dTarget=Math.hypot(target[0]-c.x,target[1]-c.y);
   let mv=0;
   // 距離過遠（>14m）或無路可達時：化光消散 → 在合法點凝聚重現
   if(c.warp){
    if(c.warp.phase==='out'){
     c.fade=Math.max(0,c.fade-dt*3.2);
     if(c.fade<=.02){c.x=c.warp.x;c.y=c.warp.y;c.route=null;c.goal=null;if(lookAt)c.h=Math.atan2(lookAt[1]-c.y,lookAt[0]-c.x);c.warp.phase='in'}
    }else{
     c.fade=Math.min(1,c.fade+dt*2.7);
     if(c.fade>=.99){c.fade=1;c.warp=null}
    }
   }else if(dTarget>14){
    c.warp={x:target[0],y:target[1],phase:'out'};c.route=null;
   }else{
    c.fade=Math.min(1,c.fade+dt*3);
    // 節流重算路徑：目標移動 >0.55m 且冷卻結束，或尚未有路徑時才計算
    const goalMoved=!c.goal||Math.hypot(target[0]-c.goal[0],target[1]-c.goal[1])>.55;
    const needRepath=(!c.route&&dTarget>.16)||(goalMoved&&c.repathT<=0);
    if(needRepath){
     c.repathT=.28;c.goal=target;
     if(los([c.x,c.y],target)){c.route=[target]}
     else{
      const r=path([c.x,c.y],target);
      if(r&&r.length)c.route=r;
      else if(dTarget>3)c.warp={x:target[0],y:target[1],phase:'out'};
      else c.route=null;
     }
    }
    if(c.route&&c.route.length){
     const wp=c.route[0],dx=wp[0]-c.x,dy=wp[1]-c.y,d=Math.hypot(dx,dy);
     const stopDist=c.route.length>1?.22:.10;
     if(d<=stopDist){
      c.route.shift();if(!c.route.length)c.route=null;
     }else{
      const v=Math.min(5.6,Math.max(.85,dTarget*2.2));
      mv=Math.min(d,v*dt);
      const nx=c.x+dx/d*mv,ny=c.y+dy/d*mv;
      if(walkable(nx,ny)&&los([c.x,c.y],[nx,ny])){c.x=nx;c.y=ny}
      else if(walkable(nx,c.y)){c.x=nx;c.route=null;c.repathT=0}
      else if(walkable(c.x,ny)){c.y=ny;c.route=null;c.repathT=0}
      else{const fix=nearest(c.x,c.y,2.5);if(fix){c.x=T.MathUtils.damp(c.x,fix[0],8,dt);c.y=T.MathUtils.damp(c.y,fix[1],8,dt)}c.route=null;c.repathT=0;mv=0}
      const a=wrapA(Math.atan2(dy,dx)-c.h);c.h+=a*Math.min(1,dt*8);
     }
    }else if(lookAt){
     const a=wrapA(Math.atan2(lookAt[1]-c.y,lookAt[0]-c.x)-c.h);c.h+=a*Math.min(1,dt*2.8);
    }
   }
   const sp=mv/Math.max(dt,.001);
   c.w=T.MathUtils.damp(c.w,Math.min(1,sp/.85),7,dt);
   c.s+=mv*.68;
   // 停下超過 2.2 秒自動優雅坐下
   if(c.w<.08&&!c.warp)c.idleT+=dt;else c.idleT=0;
   c.sit=T.MathUtils.damp(c.sit,c.idleT>2.2?1:0,3.2,dt);
   // 腳印放置與按需 GPU 更新
   c.d+=mv;
   if(c.d>.28&&c.fade>.7){
    c.d=0;c.sd=-c.sd;
    const px=c.x-Math.sin(c.h)*.065*c.sd,py=c.y+Math.cos(c.h)*.065*c.sd;
    Q.setFromAxisAngle(Y,c.h-Math.PI/2);
    pm.setMatrixAt(pi,M.compose(V(px,py,.014),Q,S1));pm.instanceMatrix.needsUpdate=true;
    al[pi]=1;pi=(pi+1)%NP;pawDirty=true;
   }
   let anyPaw=false;
   for(let i=0;i<NP;i++)if(al[i]>0){al[i]=Math.max(0,al[i]-dt*.14);anyPaw=true}
   if(anyPaw||pawDirty){pg.attributes.aA.needsUpdate=true;pawDirty=anyPaw}

   // 眨眼、開心、與貓叫同步嘴巴開合
   c.nextBlink-=dt;
   if(c.nextBlink<=0){c.nextBlink=3.4+Math.random()*3.2;c.blink=1}
   if(c.blink>0)c.blink=Math.max(0,c.blink-dt*5.5);
   c.happy=Math.max(0,c.happy-dt);
   if(c.mouthT>0){
    c.mouthT=Math.max(0,c.mouthT-dt);
    const p=1-c.mouthT/Math.max(.01,c.mouthDur);
    // 雙峰自然「喵嗚」口型包絡
    c.mouth=Math.sin(Math.min(1,p)*Math.PI)*(.72+.28*Math.sin(p*Math.PI*2.2))*c.mouthAmp;
   }else{c.mouth=T.MathUtils.damp(c.mouth,0,12,dt)}

   // 更新骨架姿勢（隱形骨架驅動純光點身體）
   const t=W.time?.value||0,rmScale=RM?.25:1;
   catRoot.position.copy(V(c.x,c.y,.01));catRoot.rotation.y=c.h;
   const gait=c.s*9.2;
   bodyG.position.y=.225-c.sit*.036+Math.sin(gait*2)*.008*c.w*rmScale+Math.sin(t*1.6)*.0025*rmScale;
   bodyG.rotation.z=c.sit*.34+Math.sin(gait)*.025*c.w*rmScale;
   // 頭部溫柔抬頭、看人、喵叫仰首
   let lookYaw=0;
   if(lookAt){lookYaw=T.MathUtils.clamp(wrapA(Math.atan2(lookAt[1]-c.y,lookAt[0]-c.x)-c.h),-.58,.58)}
   headG.rotation.y=T.MathUtils.damp(headG.rotation.y,lookYaw*.75+Math.sin(t*.45)*.05*rmScale,5,dt);
   headG.rotation.z=-c.sit*.24+c.mouth*.16+Math.sin(t*1.1)*.025*rmScale;
   headG.rotation.x=Math.sin(t*.7)*.04*c.happy*rmScale;
   // 雙耳輕微生動抽動
   for(const e of ears){e.g.rotation.z=Math.sin(t*2.1+e.s*1.8)*.04*rmScale+c.happy*.09;e.g.rotation.x=e.s*(-.18-c.mouth*.06)}
   // 嘴巴隨貓叫聲張合
   jawG.rotation.z=-c.mouth*.46;jawG.position.y=-.030-c.mouth*.014;
   // 四肢對角步態與坐姿收腿
   for(const l of legs){
    const sw=Math.sin(gait+l.ph)*.48*c.w*rmScale;
    if(l.front){
     l.g.rotation.z=sw-c.sit*.26;
     l.g.position.y=l.baseY+Math.max(0,Math.cos(gait+l.ph))*.024*c.w*rmScale;
    }else{
     l.g.rotation.z=sw+c.sit*.95;
     l.g.position.y=l.baseY-c.sit*.032+Math.max(0,Math.cos(gait+l.ph))*.024*c.w*rmScale;
    }
   }
   // 尾巴鏈式自然搖擺
   for(let i=0;i<tailSegs.length;i++){
    const phase=t*(1.7+c.w*.9+c.happy*.6)-i*.75;
    tailSegs[i].rotation.y=Math.sin(phase)*(.16+i*.06)*rmScale;
    tailSegs[i].rotation.z=(.06+c.happy*.05-c.sit*.08)+Math.cos(phase*.8)*.04*rmScale;
   }
   // 更新著色器 uniforms
   const hh=H()*1.55;
   furUniforms.t.value=t;furUniforms.h.value=hh;furUniforms.k.value=c.glow;furUniforms.fade.value=c.fade;
   eyeUniforms.t.value=t;eyeUniforms.h.value=hh;eyeUniforms.k.value=c.glow;eyeUniforms.fade.value=c.fade;
   eyeUniforms.blink.value=Math.sin(c.blink*Math.PI);eyeUniforms.happy.value=Math.min(1,c.happy);
   if(legacyCat&&legacyCat.visible){
    const u=legacyCat.material.uniforms;u.t.value=t;u.w.value=c.w;u.s.value=c.s;u.h.value=hh;u.k.value=c.glow*c.fade;
   }
  };
 }
 /* 成群：飛魚、蝴蝶 */
 const flock=(zone,n,geo,vs,fs)=>{const g=new T.InstancedBufferGeometry();g.index=geo.index;g.setAttribute('position',geo.attributes.position);g.setAttribute('uv',geo.attributes.uv);const s=new Float32Array(n*4);for(let i=0;i<n*4;i++)s[i]=Math.random();g.setAttribute('sd',new T.InstancedBufferAttribute(s,4));g.instanceCount=n;
  const m=new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:{value:0}},vertexShader:'attribute vec4 sd;uniform float t;varying vec2 u;varying vec4 s;varying float f;mat2 r2(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}void main(){u=uv;s=sd;f=1.;vec3 p=position;'+vs+'gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',fragmentShader:'uniform float t;varying vec2 u;varying vec4 s;varying float f;void main(){'+fs+'}'}));m.frustumCulled=false;m.userData.glass=1;W.zone[zone].add(m);hid.push(m);return m};
 const wing=(n,m=1)=>{const g=new T.PlaneGeometry(1,1,n,m);return g};
 flock('sea',44*q|0,wing(10,6),`float a=t*(.16+sd.x*.10)+sd.y*6.283+sd.z*.6;float rx=3.6+sd.z*3.6,ry=2.8+sd.w*2.8;vec3 c=vec3(-29.+cos(a)*rx,2.7+sd.w*1.9+sin(t*.7+sd.x*20.)*.35,-38.-sin(a)*ry);vec2 d=normalize(vec2(-sin(a)*rx,-cos(a)*ry));float sc=.30+sd.x*.26;
  sc*=2.1;float w=abs(p.y)*2.;vec3 q=vec3(p.x*sc,0.,p.y*sc*1.15);q.y+=pow(w,1.4)*sc*.30*(.55+.75*sin(t*6.5+sd.y*30.));q.z+=sin(p.x*5.-t*6.+sd.y*20.)*sc*.05*(1.-w);p=c+vec3(d.x*q.x-d.y*q.z,q.y,d.y*q.x+d.x*q.z);`,
  `vec2 q=vec2(u.x-.5,u.y-.5);float y=abs(q.y);float bw=.055*sqrt(max(0.,1.-pow(abs(q.x-.04)/.42,2.2)));float body=smoothstep(bw+.004,bw*.45,y)*step(abs(q.x-.04),.42);float lead=.20-y*.55,trail=.02-y*.95+y*y*.7;float wing=smoothstep(.0,.03,lead-q.x)*smoothstep(.0,.03,q.x-trail)*smoothstep(.49,.40,y);float ray=.35+.65*pow(.5+.5*cos(atan(q.x-.24,y+.02)*46.),3.);float hw=smoothstep(.0,.02,-.16-y*.5-q.x)*smoothstep(.0,.03,q.x+.27+y*.6)*smoothstep(.16,.10,y);float tl=smoothstep(.0,.02,-.36-q.x+y*.1)*smoothstep(.02,.05,q.x+.38+y*1.1)*smoothstep(.14,.08,y);
  vec3 c=vec3(.35,.85,1.)*body*1.1+mix(vec3(.05,.42,.85),vec3(.35,1.,.95),y*2.)*wing*ray*.95+vec3(.2,.7,1.)*(hw+tl)*.7;gl_FragColor=vec4(c*(.75+.25*s.x),1.);`);
 flock('gorge',70*q|0,wing(2),`float k=fract(sd.x+t*.006);float yy=mix(20.,41.,k);float cx=yy>32.?mix(20.4,15.,(yy-32.)/9.6):mix(17.8,20.4,(yy-20.)/12.);vec3 c=vec3(cx+(sd.y-.5)*3.6+sin(t*.6+sd.z*30.)*.6,1.1+sd.z*4.6+sin(t*1.1+sd.w*40.)*.35,-yy+cos(t*.5+sd.y*20.)*.5);float h=sin(t*.35+sd.w*9.)*2.+sd.y*6.;float sc=.10+sd.w*.07;float fl=sin(t*(9.+sd.x*5.)+sd.y*20.)*.95+.25;float sx=p.x*2.*sc;vec3 q=vec3(cos(fl)*sx,abs(sin(fl)*sx)*sign(fl),p.y*sc*1.5);q.xz=r2(h)*q.xz;p=c+q;`,
  'vec2 q=vec2(abs(u.x-.5)*2.,u.y-.5);float up=smoothstep(.5,.4,length((q-vec2(.48,.17))*vec2(1.05,1.6)));float lo=smoothstep(.38,.3,length((q-vec2(.38,-.22))*vec2(1.1,1.4)));float m=max(up,lo);if(m<.05)discard;float ed=smoothstep(.25,.5,length((q-vec2(.45,.1))*vec2(1.,1.3)));float dt=step(.8,sin(q.x*38.)*sin(q.y*38.+2.))*ed;vec3 c=mix(vec3(.16,.10,.62),vec3(.62,.22,1.),s.x)*(.55+.6*(1.-ed));gl_FragColor=vec4((c+dt*vec3(.9,.95,1.))*m*.85,1.);');
 /* 天燈 */
 {const g=new T.CylinderGeometry(.36,.26,.82,14,5,true);const pos=g.attributes.position;for(let i=0;i<pos.count;i++){const y=pos.getY(i)/.82+.5;const b=1+.22*Math.sin(Math.PI*Math.min(1,y*1.05))-(y>.9?.55:0);pos.setX(i,pos.getX(i)*b);pos.setZ(i,pos.getZ(i)*b)}
  const cv=document.createElement('canvas');cv.width=512;cv.height=128;const x=cv.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,512,128);x.fillStyle='#fff';x.font='900 92px "Noto Serif TC",serif';x.textAlign='center';x.textBaseline='middle';'光願安家'.split('').forEach((c,i)=>x.fillText(c,64+i*128,68));const tx=new T.CanvasTexture(cv);
  const lan=(zone,n,vs)=>{const m=flock(zone,n,g,vs,'float y=u.y;float gl=exp(-y*2.1);vec3 c=mix(vec3(1.,.20,.035),vec3(1.5,.74,.22),gl)*(.5+gl*1.15);float fr=.93+.07*sin(t*6.+s.x*50.);float k=floor(s.w*4.);vec2 q=vec2(fract(u.x*2.),clamp((y-.28)/.44,0.,1.));float ink=texture2D(tx,vec2((k+q.x)/4.,q.y)).r*step(.28,y)*step(y,.72)*step(.45,s.z);c*=1.-ink*.5;float rib=.88+.12*smoothstep(.0,.06,abs(fract(u.x*4.)-.5));gl_FragColor=vec4(c*fr*rib*f,1.);');m.material.uniforms.tx={value:tx};m.material.fragmentShader='uniform sampler2D tx;'+m.material.fragmentShader;m.material.blending=T.NormalBlending;m.material.transparent=false;m.material.depthWrite=true;return m};
  lan('lantern',190*q|0,`float k=fract(sd.x+t*(.0075+sd.y*.004));float a=sd.y*6.283+t*.03*(sd.z-.5)+k*1.2;float z=mix(3.0,64.,pow(k,1.25));float inr=mix(3.4,.8,smoothstep(3.,8.5,z));float r=z<16.?mix(.6,inr*1.15,sqrt(sd.w)):mix(.9,1.+(z-16.)*.55,sd.w);r=min(r,z<8.6?5.4*sqrt(max(.05,1.-pow(z/9.2,2.))):99.);vec3 c=vec3(17.5+cos(a)*r+sin(t*.3+sd.z*20.)*.18,z,-10.5+sin(a)*r);float h=sd.z*6.+t*.08;p.xz=r2(h)*p.xz;p.xy=r2(sin(t*.7+sd.x*30.)*.06)*p.xy;p=p*(.62+sd.z*.42)*smoothstep(0.,.04,k)*smoothstep(1.,.9,k)+c;`);
  const far=lan('street',60*q|0,`float k=fract(sd.x+t*.0028);vec3 c=vec3(40.+sd.y*150.+k*30.,-26.+k*130.,130.+sd.z*110.);p=p*(1.9+sd.w*1.2)*smoothstep(0.,.05,k)*smoothstep(1.,.8,k)+c;`)}
 /* 螢火 */
 for(const[z,n,cx,cy,rx,ry,h]of[['mine',70,-2.6,18.6,4,6,2.8],['vein',150,-14.5,24.5,7,6,4.6],['sea',90,-29,38,8,6.5,3.6],['lantern',90,17.5,10.5,7,6.4,4],['hall',60,0,7,5,5.6,4.4]]){const p=[],a=[];for(let i=0;i<n*q;i++){const v=V(cx+R(rx,-rx),cy+R(ry,-ry),R(h,.2));p.push(v.x,v.y,v.z);a.push(Math.random(),Math.random(),Math.random(),Math.random())}
  const f=points(p,a,`p+=vec3(sin(t*.3+aS.x*40.),sin(t*.23+aS.y*50.)*.6,cos(t*.27+aS.z*30.))*.7;c=${z=='sea'?'vec3(.25,.85,1.)':'mix(vec3(1.,.62,.18),vec3(.85,1.,.35),aS.x)'};a=pow(.5+.5*sin(t*(.5+aS.y)+aS.x*60.),4.)*1.1*k;`,.021);W.zone[z].add(f);hid.push(f);upd.push(()=>f.material.uniforms.h.value=H())}
 const all=hid.filter(o=>o.material?.uniforms?.t);
 return{hide(v){for(const o of hid)o.visible=!v},tick(dt,t){for(const o of all)o.material.uniforms.t.value=t;for(const u of upd)u(dt,t)}}
}
