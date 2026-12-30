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
 /* 導覽黑貓（日式動漫繪本風：參考使用者黑貓設計，絲絨黑毛＋暖金邊緣光＋大琥珀星眼＋同步張嘴；保留 ?cat=legacy 對照） */
 {const catRoot=new T.Group();catRoot.name='cat';catRoot.scale.setScalar(1.85);
  const rig=new T.Group();catRoot.add(rig);
  const startP=nearest(1.2,-5.2,2.5)||[1.2,-5.2];
  const state={x:startP[0],y:startP[1],h:0,d:0,w:0,s:0,sd:1,route:null,goal:null,repathT:0,fade:1,warp:null,idleT:0,sit:0,blink:0,nextBlink:3.2,happy:0,mouth:0,mouthT:0,mouthDur:0,mouthAmp:1,glow:1,rm:RM};
  catRoot.userData=state;

  // 日式動漫絲絨黑毛材質（注意：world.js 後處理會做線性→sRGB 轉換，線性深黑為 0.005~0.018，搭配柔暖邊緣光）
  const furU={uFade:{value:1},uGlow:{value:1},uTime:{value:0}};
  const furMat=new T.ShaderMaterial({
   transparent:true,depthWrite:true,uniforms:furU,
   vertexShader:`varying vec3 vN,vV;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
   fragmentShader:`uniform float uFade,uGlow,uTime;varying vec3 vN,vV;
    void main(){vec3 N=normalize(vN),V=normalize(vV);
     vec3 L=normalize(vec3(.45,.85,.35));
     float ndl=dot(N,L)*.5+.5;
     float toon=smoothstep(.35,.72,ndl);
     vec3 darkFur=vec3(.0045,.0042,.0072),litFur=vec3(.017,.015,.024);
     vec3 col=mix(darkFur,litFur,toon);
     // 暖金琥珀細緻邊緣光（Fresnel Rim Light），保留純黑絨毛同時在暗景中輪廓立體
     float rim=pow(1.-max(dot(N,V),0.),2.85);
     float topRim=smoothstep(-.15,.9,N.y)*.45+.55;
     vec3 rimCol=mix(vec3(.88,.50,.18),vec3(1.,.82,.42),rim);
     col+=rimCol*rim*topRim*(.42*uGlow);
     gl_FragColor=vec4(col,uFade);}`
  });
  // 耳朵專用柔邊黑毛材質（邊緣光內縮＋最外緣柔化，避免在花磚與礦脈背景顯得過硬）
  const earFurMat=new T.ShaderMaterial({
   transparent:true,depthWrite:true,uniforms:furU,
   vertexShader:`varying vec3 vN,vV;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
   fragmentShader:`uniform float uFade,uGlow;varying vec3 vN,vV;
    void main(){vec3 N=normalize(vN),V=normalize(vV);
     float ndv=max(dot(N,V),0.);
     vec3 L=normalize(vec3(.45,.85,.35));
     float toon=smoothstep(.35,.72,dot(N,L)*.5+.5);
     vec3 col=mix(vec3(.005,.0048,.0075),vec3(.017,.015,.023),toon);
     // 邊緣光在極邊處收斂為深炭黑柔邊，不產生硬亮框線
     float softRim=pow(1.-ndv,2.2)*smoothstep(.05,.36,ndv);
     vec3 rimCol=vec3(.78,.48,.22);
     col+=rimCol*softRim*(.26*uGlow);
     float edgeAlpha=smoothstep(0.,.14,ndv);
     gl_FragColor=vec4(col,uFade*edgeAlpha);}`
  });
  // 低飽和暖陶橘／焦糖棕內耳材質（與眼緣過渡色系收斂一致）
  const earInnerMat=new T.ShaderMaterial({
   transparent:true,depthWrite:true,uniforms:furU,
   vertexShader:`varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`uniform float uFade,uGlow;varying vec2 vU;
    void main(){vec3 col=mix(vec3(.13,.055,.028),vec3(.34,.155,.078),vU.y)*(.90*uGlow);gl_FragColor=vec4(col,uFade);}`
  });
  // 繪製高解析度日式動漫大琥珀焦糖眼貼圖（移除紅圈，改為深炭黑柔邊＋低飽和焦糖暖金虹膜）
  const mkEyeTex=()=>{
   const cv=document.createElement('canvas');cv.width=cv.height=256;const g=cv.getContext('2d');
   g.clearRect(0,0,256,256);
   // 深炭黑柔邊外框（低對比、不搶戲）
   g.beginPath();g.arc(128,128,124,0,Math.PI*2);g.fillStyle='#131114';g.fill();
   // 暖金琥珀 → 焦糖棕過渡虹膜（與內耳暖陶橘／焦糖棕收斂一致，無紅光／血絲感）
   const ig=g.createRadialGradient(128,138,18,128,128,112);
   ig.addColorStop(0,'#fff0a8');ig.addColorStop(.45,'#ebb044');ig.addColorStop(.76,'#ad682c');ig.addColorStop(.92,'#4d2e1b');ig.addColorStop(1,'#161316');
   g.beginPath();g.arc(128,128,112,0,Math.PI*2);g.fillStyle=ig;g.fill();
   // 虹膜下方柔光月牙（動漫水潤感）
   const cg=g.createRadialGradient(128,178,8,128,178,72);
   cg.addColorStop(0,'rgba(255,244,190,0.82)');cg.addColorStop(1,'rgba(235,180,85,0)');
   g.beginPath();g.arc(128,128,104,0,Math.PI*2);g.fillStyle=cg;g.fill();
   // 圓潤大黑瞳孔
   g.beginPath();g.arc(128,126,64,0,Math.PI*2);g.fillStyle='#09080b';g.fill();
   // 動漫雙高光（主大亮點＋副小星點）
   g.fillStyle='#ffffff';
   g.beginPath();g.ellipse(90,86,27,22,-.35,0,Math.PI*2);g.fill();
   g.beginPath();g.arc(166,160,11.5,0,Math.PI*2);g.fill();
   g.fillStyle='rgba(255,252,232,0.72)';
   g.beginPath();g.arc(154,94,7.5,0,Math.PI*2);g.fill();
   const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;return tx;
  };
  const eyeTex=mkEyeTex();
  const eyeU={uTex:{value:eyeTex},uFade:{value:1},uBlink:{value:0},uHappy:{value:0},uGlow:{value:1}};
  const eyeMat=new T.ShaderMaterial({
   transparent:true,depthWrite:true,uniforms:eyeU,
   vertexShader:`varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`uniform sampler2D uTex;uniform float uFade,uBlink,uHappy,uGlow;varying vec2 vU;
    void main(){
     vec2 p=vU-.5;float d=length(p);if(d>.495)discard;
     float rimSoft=smoothstep(.495,.435,d);
     float close=clamp(max(uBlink,uHappy*.85),0.,1.);
     if(close>.55){
      float arcY=.06-p.x*p.x*1.15;
      float line=smoothstep(.085,.025,abs(p.y-arcY))*smoothstep(.42,.26,abs(p.x));
      vec3 bg=vec3(.007,.0065,.010);
      vec3 smile=vec3(1.,.72,.26)*1.25;
      gl_FragColor=vec4(mix(bg,smile,line),uFade*rimSoft);return;
     }
     float openY=max(.14,1.-close*1.45);
     vec2 uv2=vec2(vU.x,(vU.y-.5)/openY+.5);
     if(uv2.y<0.||uv2.y>1.){gl_FragColor=vec4(vec3(.007,.0065,.010),uFade*rimSoft);return;}
     vec4 tex=texture2D(uTex,uv2);
     vec3 lin=pow(max(tex.rgb,vec3(0.)),vec3(2.2));
     gl_FragColor=vec4(lin*(1.08*min(1.22,uGlow)),tex.a*uFade*rimSoft);}`
  });
  const noseMat=new T.MeshBasicMaterial({color:0x1b151c,transparent:true,opacity:1});
  const mouthInMat=new T.MeshBasicMaterial({color:0xc94f5e,transparent:true,opacity:0});
  const whiskMat=new T.MeshBasicMaterial({color:0xffdf9e,transparent:true,opacity:.48});
  const pawPadMat=new T.MeshBasicMaterial({color:0xd47d6c,transparent:true,opacity:.95});
  const fadeMats=[noseMat,pawPadMat];

  // 新版動漫黑貓骨架
  const newCatG=new T.Group();rig.add(newCatG);
  const bodyG=new T.Group();bodyG.position.set(0,.225,0);newCatG.add(bodyG);
  {
   const torso=new T.Mesh(new T.SphereGeometry(1,22,16),furMat);torso.scale.set(.165,.088,.082);torso.position.set(-.01,.012,0);bodyG.add(torso);
   const chest=new T.Mesh(new T.SphereGeometry(1,20,14),furMat);chest.scale.set(.092,.088,.082);chest.position.set(.092,.026,0);bodyG.add(chest);
   const rump=new T.Mesh(new T.SphereGeometry(1,20,14),furMat);rump.scale.set(.102,.094,.090);rump.position.set(-.108,.010,0);bodyG.add(rump);
   const neck=new T.Mesh(new T.CylinderGeometry(.044,.058,.11,16),furMat);neck.position.set(.138,.084,0);neck.rotation.z=-.38;bodyG.add(neck);
  }
  // 頭部骨架（圓潤大頭＋蓬鬆雙頰＋頭頂呆毛＋水靈大橘眼＋可愛口鼻）
  const headG=new T.Group();headG.position.set(.188,.150,0);bodyG.add(headG);
  {
   const skull=new T.Mesh(new T.SphereGeometry(1,26,20),furMat);skull.scale.set(.104,.096,.116);skull.position.set(0,.010,0);headG.add(skull);
   for(const s of[-1,1]){
    const cheek=new T.Mesh(new T.SphereGeometry(1,16,12),furMat);cheek.scale.set(.058,.046,.062);cheek.position.set(.016,-.022,s*.060);headG.add(cheek);
   }
   const muzzle=new T.Mesh(new T.SphereGeometry(1,16,12),furMat);muzzle.scale.set(.038,.024,.044);muzzle.position.set(.076,-.022,0);headG.add(muzzle);
   // 頭頂 3 撮可愛呆毛（還原 ref1 畫風）
   for(const[tx,tz,rz,rx,h]of[[.008,0,.12,0,.042],[-.006,.024,-.16,.24,.036],[-.004,-.022,-.10,-.22,.034]]){
    const tuft=new T.Mesh(new T.ConeGeometry(.011,h,8),furMat);tuft.position.set(tx,.102,tz);tuft.rotation.set(rx,0,rz);headG.add(tuft);
   }
   // 精緻小黑鼻頭
   const nose=new T.Mesh(new T.SphereGeometry(.011,12,10),noseMat);nose.scale.set(.9,.75,1.25);nose.position.set(.114,-.014,0);headG.add(nose);
   // 動漫雙大琥珀眼（微凸出於臉部曲面之前，確保 100% 完整不被臉頰遮擋！）
   const eyeGeo=new T.CircleGeometry(.040,28);
   for(const s of[-1,1]){
    const eye=new T.Mesh(eyeGeo,eyeMat);
    eye.position.set(.101,.022,s*.046);
    eye.rotation.y=Math.PI/2-s*.36;
    eye.rotation.x=s*.04;
    headG.add(eye);
   }
   // 細緻微光鬍鬚（每側 3 根）
   const wGeo=new T.CylinderGeometry(.0009,.0004,.098,5);wGeo.rotateX(Math.PI/2);
   for(const s of[-1,1]){
    for(const[dy,ang]of[[.004,.16],[-.006,0],[-.016,-.16]]){
     const w=new T.Mesh(wGeo,whiskMat);
     w.position.set(.080,-.020+dy,s*.090);
     w.rotation.x=s*ang;w.rotation.y=-s*.22;
     headG.add(w);
    }
   }
  }
  // 大尖耳骨架（外柔邊深炭黑＋低飽和暖陶橘內耳，獨立微動）
  const ears=[];
  for(const s of[-1,1]){
   const earG=new T.Group();earG.position.set(.004,.076,s*.064);earG.rotation.x=s*-.24;earG.rotation.z=-.06;headG.add(earG);ears.push({g:earG,s});
   const outer=new T.Mesh(new T.ConeGeometry(.046,.110,16),earFurMat);outer.scale.set(.68,1,1.05);outer.position.set(0,.049,0);earG.add(outer);
   const inner=new T.Mesh(new T.ConeGeometry(.028,.076,12),earInnerMat);inner.scale.set(.42,1,.88);inner.position.set(.018,.044,0);earG.add(inner);
  }
  // 下顎與粉紅張口骨架（平常閉合不外露，隨貓叫聲同步張開）
  const jawG=new T.Group();jawG.position.set(.064,-.034,0);headG.add(jawG);
  {
   const chin=new T.Mesh(new T.SphereGeometry(1,14,10),furMat);chin.scale.set(.030,.016,.030);chin.position.set(.018,-.008,0);jawG.add(chin);
   const mIn=new T.Mesh(new T.SphereGeometry(.015,12,10),mouthInMat);mIn.scale.set(1.1,.75,1.05);mIn.position.set(.028,.002,0);jawG.add(mIn);
  }
  // 四肢骨架（纖細優雅四腿＋小圓肉球爪）
  const legs=[];
  for(const[name,lx,ly,lz,ph,front]of[['FL',.112,-.030,.044,0,1],['FR',.112,-.030,-.044,Math.PI,1],['BL',-.112,-.028,.046,Math.PI,0],['BR',-.112,-.028,-.046,0,0]]){
   const lg=new T.Group();lg.position.set(lx,ly,lz);bodyG.add(lg);
   const upper=new T.Mesh(new T.SphereGeometry(1,14,10),furMat);upper.scale.set(.034,.062,.030);upper.position.set(0,-.042,0);lg.add(upper);
   const lower=new T.Mesh(new T.CylinderGeometry(.022,.018,.135,12),furMat);lower.position.set(.004,-.116,0);lg.add(lower);
   const paw=new T.Mesh(new T.SphereGeometry(1,14,10),furMat);paw.scale.set(.032,.020,.026);paw.position.set(.018,-.182,0);lg.add(paw);
   const pad=new T.Mesh(new T.SphereGeometry(.011,10,8),pawPadMat);pad.scale.set(1.2,.45,1.1);pad.position.set(.022,-.194,0);lg.add(pad);
   legs.push({g:lg,ph,front,baseY:ly});
  }
  // 優雅四段關節彎尾（流暢 S 型微翹搖擺）
  const tailSegs=[];let tailParent=bodyG;
  const tailSpecs=[[-.182,.042,0,-.058,.034,.020],[-.056,.034,0,-.054,.044,.018],[-.052,.042,0,-.046,.048,.016],[-.044,.046,0,-.034,.042,.014]];
  for(let i=0;i<tailSpecs.length;i++){
   const[tx,ty,tz,dx,dy,rr]=tailSpecs[i];
   const tg=new T.Group();tg.position.set(tx,ty,tz);tailParent.add(tg);
   const len=Math.hypot(dx,dy);
   const seg=new T.Mesh(new T.CapsuleGeometry(rr,len*.72,6,12),furMat);
   seg.position.set(dx*.5,dy*.5,0);
   seg.rotation.z=Math.atan2(dy,dx)-Math.PI/2;
   tg.add(seg);tailSegs.push(tg);tailParent=tg;
  }
  // 細緻金色星光微粒（呼應 ref1 左下角金粉與「光的礦脈」意象）
  const spU={t:{value:0},h:{value:800},fade:{value:1},glow:{value:1},rm:{value:RM?1:0}};
  {const p=[],a=[],N=Math.round(72*q);
   for(let i=0;i<N;i++){
    const th=R(6.283),r=.14+Math.random()*.20;
    p.push(Math.cos(th)*r*.95+.04,.06+Math.random()*.42,Math.sin(th)*r*.75);
    a.push(Math.random(),Math.random(),Math.random(),.5+Math.random()*.5);
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('aS',new T.Float32BufferAttribute(a,4));
   const spMat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:spU,
    vertexShader:`attribute vec4 aS;uniform float t,h,fade,glow,rm;varying float a;varying vec3 c;
     void main(){vec3 p=position;float m=1.-rm*.75;
      p.y+=sin(t*(1.1+aS.x)+aS.z*20.)*.03*m+(1.-fade)*.15;
      p.xz+=vec2(cos(t*.8+aS.y*12.),sin(t*.7+aS.z*12.))*.02*m;
      vec4 v=modelViewMatrix*vec4(p,1.);gl_PointSize=clamp(h*.0052*aS.w/max(.35,-v.z),1.2,7.5);
      c=mix(vec3(1.,.72,.22),vec3(1.,.95,.72),aS.y);
      a=(.25+.65*pow(.5+.5*sin(t*(1.6+aS.x*2.)+aS.z*40.),3.))*fade*glow;
      gl_Position=projectionMatrix*v;}`,
    fragmentShader:`varying float a;varying vec3 c;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(c*a*exp(-d*d*20.),1.);}`
   });
   const spPts=new T.Points(g,spMat);spPts.frustumCulled=true;newCatG.add(spPts);
  }
  // 腳底柔和暖金光暈（讓黑貓在深色地面也清晰立體、有奇幻陪伴感）
  const haloU={fade:{value:1},glow:{value:1}};
  {const hg=new T.PlaneGeometry(.58,.58);hg.rotateX(-Math.PI/2);
   const hm=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:haloU,
    vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform float fade,glow;varying vec2 u;void main(){float d=length(u-.5)*2.;float g=pow(max(0.,1.-d),2.4)*.28;gl_FragColor=vec4(vec3(1.,.68,.24)*g*fade*glow,1.);}'
   });
   const halo=new T.Mesh(hg,hm);halo.position.set(.02,.004,0);newCatG.add(halo);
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
   if(c.w<.08&&!c.warp)c.idleT+=dt;else c.idleT=0;
   c.sit=T.MathUtils.damp(c.sit,c.idleT>2.2?1:0,3.2,dt);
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

   c.nextBlink-=dt;
   if(c.nextBlink<=0){c.nextBlink=3.4+Math.random()*3.2;c.blink=1}
   if(c.blink>0)c.blink=Math.max(0,c.blink-dt*5.5);
   c.happy=Math.max(0,c.happy-dt);
   if(c.mouthT>0){
    c.mouthT=Math.max(0,c.mouthT-dt);
    const p=1-c.mouthT/Math.max(.01,c.mouthDur);
    c.mouth=Math.sin(Math.min(1,p)*Math.PI)*(.72+.28*Math.sin(p*Math.PI*2.2))*c.mouthAmp;
   }else{c.mouth=T.MathUtils.damp(c.mouth,0,12,dt)}

   const t=W.time?.value||0,rmScale=RM?.25:1;
   catRoot.position.copy(V(c.x,c.y,.01));catRoot.rotation.y=c.h;
   const gait=c.s*9.2;
   bodyG.position.y=.225-c.sit*.036+Math.sin(gait*2)*.008*c.w*rmScale+Math.sin(t*1.6)*.0025*rmScale;
   bodyG.rotation.z=c.sit*.34+Math.sin(gait)*.025*c.w*rmScale;
   let lookYaw=0;
   if(lookAt){lookYaw=T.MathUtils.clamp(wrapA(Math.atan2(lookAt[1]-c.y,lookAt[0]-c.x)-c.h),-.58,.58)}
   headG.rotation.y=T.MathUtils.damp(headG.rotation.y,lookYaw*.75+Math.sin(t*.45)*.05*rmScale,5,dt);
   headG.rotation.z=-c.sit*.24+c.mouth*.16+Math.sin(t*1.1)*.025*rmScale;
   headG.rotation.x=Math.sin(t*.7)*.05*c.happy*rmScale;
   for(const e of ears){e.g.rotation.z=-.06+Math.sin(t*2.1+e.s*1.8)*.04*rmScale+c.happy*.09;e.g.rotation.x=e.s*(-.24-c.mouth*.06)}
   jawG.rotation.z=-c.mouth*.48;jawG.position.y=-.034-c.mouth*.016;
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
   for(let i=0;i<tailSegs.length;i++){
    const phase=t*(1.7+c.w*.9+c.happy*.6)-i*.75;
    tailSegs[i].rotation.y=Math.sin(phase)*(.18+i*.06)*rmScale;
    tailSegs[i].rotation.z=(.06+c.happy*.06-c.sit*.08)+Math.cos(phase*.8)*.04*rmScale;
   }
   const hh=H()*1.55;
   furU.uFade.value=c.fade;furU.uGlow.value=c.glow;furU.uTime.value=t;
   eyeU.uFade.value=c.fade;eyeU.uGlow.value=c.glow;
   eyeU.uBlink.value=Math.sin(c.blink*Math.PI);eyeU.uHappy.value=Math.min(1,c.happy);
   spU.t.value=t;spU.h.value=hh;spU.fade.value=c.fade;spU.glow.value=c.glow;
   haloU.fade.value=c.fade;haloU.glow.value=c.glow;
   for(const fm of fadeMats)fm.opacity=c.fade;
   mouthInMat.opacity=Math.min(1,c.mouth*2.8)*c.fade;
   whiskMat.opacity=.48*c.fade;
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
