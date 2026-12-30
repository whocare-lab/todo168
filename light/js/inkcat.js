// 墨墨：黑貓造型。外型與動作取自 Antigravity 的設計（PR #1），接口改成和 cat.js 相同，讓訪客可以自由更換
import * as T from 'three';
const R=(a=1,b=0)=>b+Math.random()*(a-b),wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a));
/* c：貓的狀態（x、y、h 方向、w 走路程度、s 步伐、fade 顯現、glow 亮度） */
export function inkCat(W,q,H,c,RM=false){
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
   transparent:true,depthWrite:false,uniforms:eyeU,
   vertexShader:`varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`uniform sampler2D uTex;uniform float uFade,uBlink,uHappy,uGlow;varying vec2 vU;
    void main(){
     vec2 p=vU-.5;float d=length(p);if(d>.495)discard;
     float rimSoft=smoothstep(.495,.435,d);
     float close=clamp(max(uBlink,uHappy*.85),0.,1.);
     // 乾淨的大眼 <-> 閉合／^ ^ 笑眼切換：絕不壓扁虹膜、不在眼眶疊加多餘暗色遮罩
     if(close>.45){
      float arcY=.06-p.x*p.x*1.15;
      float line=smoothstep(.085,.025,abs(p.y-arcY))*smoothstep(.42,.26,abs(p.x));
      if(line<.02)discard;
      vec3 smile=vec3(1.,.72,.26)*1.25;
      gl_FragColor=vec4(smile,line*uFade);return;
     }
     vec4 tex=texture2D(uTex,vU);
     vec3 lin=pow(max(tex.rgb,vec3(0.)),vec3(2.2));
     gl_FragColor=vec4(lin*(1.08*min(1.22,uGlow)),tex.a*uFade*rimSoft);}`
  });
  const noseMat=new T.MeshBasicMaterial({color:0x1b151c,transparent:true,opacity:1});
  const mouthInMat=new T.MeshBasicMaterial({color:0xc94f5e,transparent:true,opacity:0});
  const whiskMat=new T.MeshBasicMaterial({color:0xffdf9e,transparent:true,opacity:.48});
  const pawPadMat=new T.MeshBasicMaterial({color:0xd47d6c,transparent:true,opacity:.95});
  const fadeMats=[noseMat,pawPadMat];

  // 新版動漫黑貓骨架
  const newCatG=new T.Group();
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
  const A={nextBlink:3.2,blink:0,happy:0,mouthDur:1,mouthAmp:1,mouth:0,sit:0,idle:0},rmScale=RM?.25:1;
  newCatG.say=(d=.48,amp=1)=>{c.mouthT=A.mouthDur=Math.max(.25,d);A.mouthAmp=amp;A.happy=Math.max(A.happy,d+.45)};
  newCatG.live=(dt,t,moving)=>{
   const lookAt=[W.cam.position.x,-W.cam.position.z];
   A.idle=moving?0:A.idle+dt;A.sit=T.MathUtils.damp(A.sit,A.idle>1.4?1:0,3.2,dt);
   A.nextBlink-=dt;
   if(A.nextBlink<=0){A.nextBlink=3.4+Math.random()*3.2;A.blink=1}
   if(A.blink>0)A.blink=Math.max(0,A.blink-dt*7.2);
   A.happy=Math.max(0,A.happy-dt);
   if(c.mouthT>0){
    c.mouthT=Math.max(0,c.mouthT-dt);
    const p=1-c.mouthT/Math.max(.01,A.mouthDur);
    A.mouth=Math.sin(Math.min(1,p)*Math.PI)*(.72+.28*Math.sin(p*Math.PI*2.2))*A.mouthAmp;
   }else{A.mouth=T.MathUtils.damp(A.mouth,0,12,dt)}

   const gait=c.s*9.2;
   bodyG.position.y=.225-A.sit*.036+Math.sin(gait*2)*.008*c.w*rmScale+Math.sin(t*1.6)*.0025*rmScale;
   bodyG.rotation.z=A.sit*.34+Math.sin(gait)*.025*c.w*rmScale;
   let lookYaw=0;
   if(lookAt){lookYaw=T.MathUtils.clamp(wrapA(Math.atan2(lookAt[1]-c.y,lookAt[0]-c.x)-c.h),-.58,.58)}
   headG.rotation.y=T.MathUtils.damp(headG.rotation.y,lookYaw*.75+Math.sin(t*.45)*.05*rmScale,5,dt);
   headG.rotation.z=-A.sit*.24+A.mouth*.16+Math.sin(t*1.1)*.025*rmScale;
   headG.rotation.x=Math.sin(t*.7)*.05*A.happy*rmScale;
   for(const e of ears){e.g.rotation.z=-.06+Math.sin(t*2.1+e.s*1.8)*.04*rmScale+A.happy*.09;e.g.rotation.x=e.s*(-.24-A.mouth*.06)}
   jawG.rotation.z=-A.mouth*.48;jawG.position.y=-.034-A.mouth*.016;
   for(const l of legs){
    const sw=Math.sin(gait+l.ph)*.48*c.w*rmScale;
    if(l.front){
     l.g.rotation.z=sw-A.sit*.26;
     l.g.position.y=l.baseY+Math.max(0,Math.cos(gait+l.ph))*.024*c.w*rmScale;
    }else{
     l.g.rotation.z=sw+A.sit*.95;
     l.g.position.y=l.baseY-A.sit*.032+Math.max(0,Math.cos(gait+l.ph))*.024*c.w*rmScale;
    }
   }
   for(let i=0;i<tailSegs.length;i++){
    const phase=t*(1.7+c.w*.9+A.happy*.6)-i*.75;
    tailSegs[i].rotation.y=Math.sin(phase)*(.18+i*.06)*rmScale;
    tailSegs[i].rotation.z=(.06+A.happy*.06-A.sit*.08)+Math.cos(phase*.8)*.04*rmScale;
   }
   const hh=H()*1.55;
   furU.uFade.value=c.fade;furU.uGlow.value=c.glow;furU.uTime.value=t;
   eyeU.uFade.value=c.fade;eyeU.uGlow.value=c.glow;
   eyeU.uBlink.value=Math.sin(A.blink*Math.PI);eyeU.uHappy.value=Math.min(1,A.happy);
   spU.t.value=t;spU.h.value=hh;spU.fade.value=c.fade;spU.glow.value=c.glow;
   haloU.fade.value=c.fade;haloU.glow.value=c.glow;
   for(const fm of fadeMats)fm.opacity=c.fade;
   mouthInMat.opacity=Math.min(1,A.mouth*2.8)*c.fade;
   whiskMat.opacity=.48*c.fade;
  };
  return newCatG}
