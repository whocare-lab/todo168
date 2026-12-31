// 黎明前的天與海。左邊是有燈火的山城，右邊是龜山島
window.Sky=cv=>{const g=cv.getContext('webgl',{antialias:false,alpha:false});if(!g)return null;
const F=`precision highp float;uniform vec2 rs;uniform vec4 vw;uniform float t,pan,px;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float fb(vec2 p){return ns(p)*.5+ns(p*2.03+7.)*.26+ns(p*4.1+3.)*.14+ns(p*8.3)*.1;}
vec3 sky(vec2 p){float y=max(p.y,0.);vec3 c=mix(vec3(1.0,.66,.42),vec3(.86,.50,.48),smoothstep(0.,.07,y));c=mix(c,vec3(.47,.40,.62),smoothstep(.05,.17,y));c=mix(c,vec3(.17,.21,.44),smoothstep(.14,.34,y));c=mix(c,vec3(.07,.10,.25),smoothstep(.3,.6,y));
 vec2 s=vec2(.42,.0);float d=length((p-s)*vec2(.55,1.));c+=vec3(1.,.55,.24)*exp(-d*7.)*.55+vec3(1.,.8,.5)*exp(-d*26.)*.5;
 float cl=smoothstep(.48,.78,fb(vec2(p.x*2.1+t*.004,p.y*13.+1.5)));float ed=smoothstep(.48,.78,fb(vec2(p.x*2.1+t*.004,p.y*13.+1.85)));vec3 cc=mix(vec3(.36,.29,.46),vec3(1.05,.60,.42),clamp(.25+(cl-ed)*1.6+exp(-d*3.)*.6,0.,1.));c=mix(c,cc,cl*.7*smoothstep(.02,.07,y)*(1.-smoothstep(.22,.42,y)));
 vec2 q=p*150.;float r=h1(floor(q));c+=step(.988,r)*smoothstep(.42,.05,length(fract(q)-.5))*smoothstep(.16,.34,y)*(1.-cl)*(.5+.5*sin(t*(1.+r*70.-68.)+r*900.))*vec3(.9,.95,1.);return c;}
float mt(float x,float k){return k<1.?.205*smoothstep(-.10,-.80,x)*(.82+.30*fb(vec2(x*4.,3.)))+.028*fb(vec2(x*17.,1.))*smoothstep(-.05,-.25,x):.33*smoothstep(-.34,-1.15,x)*(.78+.36*fb(vec2(x*3.3+5.,8.)))+.02*fb(vec2(x*24.,5.))*smoothstep(-.3,-.5,x);}
float isl(float x){x=(x-.70)*2.6;float l=.088*exp(-pow(max(-(x+.02),0.)/.36,1.55))*exp(-pow(max(x+.02,0.)/.25,2.1)),b=.058*exp(-pow(abs((x-.335)/.105),2.6)),n=.034*smoothstep(-.60,-.1,x)*smoothstep(.45,.36,x);float h=max(max(l*smoothstep(-.80,-.55,x),b),n);return h+.007*(fb(vec2(x*17.,2.))-.5)*smoothstep(-.62,-.35,x)*smoothstep(.46,.36,x);}
vec3 land(vec2 p,vec3 c){float e=px*1.2;float i=isl(p.x);if(i>.003){float a=smoothstep(i+e,i-e,p.y);c=mix(c,mix(vec3(.23,.20,.33),vec3(.52,.35,.36),exp(-p.y*22.)),a);}
 for(int k=0;k<2;k++){float f=float(k),h=mt(p.x-pan*(.02+f*.05),f);float x=p.x-pan*(.02+f*.05);float a=smoothstep(h+e,h-e,p.y)*step(.002,h);vec3 m=f<.5?mix(vec3(.17,.16,.31),vec3(.36,.26,.36),exp(-p.y*14.)):mix(vec3(.055,.065,.14),vec3(.13,.11,.19),exp(-p.y*9.));m*=.86+.3*fb(vec2(x*30.,p.y*44.));
  // 山城燈火：沿著山腰的路一排排亮
  if(f>.5||x<-.45){float sc=f<.5?95.:62.;vec2 u=vec2(x*sc,(p.y+.05*sin(x*9.+f)+.03*sin(x*21.))*sc*1.5);vec2 id=floor(u);float r=h1(id+f*31.);float road=smoothstep(.55,.0,abs(fract(u.y*.16+f*.4)-.5)*2.-.12);float on=step(.60,r)*road*smoothstep(h*.98,h*.80,p.y)*smoothstep(.0,.02,p.y);vec2 q=fract(u)-.5-vec2(h1(id+2.)-.5,h1(id+5.)-.5)*.5;float d=length(q*vec2(1.,.8));m+=mix(vec3(1.,.62,.26),vec3(1.,.84,.56),h1(id+9.))*on*(smoothstep(.20,.06,d)*1.1+exp(-d*7.)*.35)*(.88+.12*sin(t*2.*r+r*90.));m+=vec3(1.,.5,.2)*road*.055*smoothstep(h,h*.6,p.y);}
  c=mix(c,m,a);}
 return c;}
void main(){vec2 s=vec2(gl_FragCoord.x,rs.y-gl_FragCoord.y);vec2 p=vec2((s.x-vw.x)/vw.z*2.-1.+pan*.10,(vw.y-s.y)/vw.z*2.);vec3 c;
 if(p.y>=0.)c=land(p,sky(p));
 else{float w=-p.y;float z=1./(w+.012);vec2 u=vec2(p.x*z*2.6,z*2.2);float a=fb(u*vec2(1.,1.9)+vec2(t*.10,t*.32))-.5,b=ns(u*vec2(3.2,6.)-vec2(t*.2,-t*.7))-.5;vec2 q=vec2(p.x+(a*.05+b*.02)*(.3+w*2.),w*(1.15+a*.9)+.004+abs(b)*.02);vec3 r=land(q,sky(q));c=mix(vec3(.035,.07,.15),r,.30+.52*exp(-w*7.));
  float gl=exp(-pow((p.x-.42)*(5.5-w*8.),2.))*pow(max(b+a*.5+.5,0.),6.);c+=vec3(1.,.70,.40)*gl*1.5;c+=vec3(1.,.6,.4)*.10*exp(-w*30.);}
 c+=(h1(gl_FragCoord.xy+fract(t))-.5)*.014;gl_FragColor=vec4(c,1.);}`;
const sh=(k,s)=>{const x=g.createShader(k);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))console.error(g.getShaderInfoLog(x));return x};
let P,U;const init=()=>{P=g.createProgram();g.attachShader(P,sh(g.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));g.attachShader(P,sh(g.FRAGMENT_SHADER,F));g.linkProgram(P);g.useProgram(P);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.bindAttribLocation(P,0,'a');g.vertexAttribPointer(g.getAttribLocation(P,'a'),2,g.FLOAT,false,0,0);U=Object.fromEntries(['rs','vw','t','pan','px'].map(n=>[n,g.getUniformLocation(P,n)]))};
init();cv.addEventListener('webglcontextlost',e=>e.preventDefault());cv.addEventListener('webglcontextrestored',init);
return{draw(t,x0,hz,w,pan,k){if(g.isContextLost())return;g.viewport(0,0,cv.width,cv.height);g.uniform2f(U.rs,cv.width,cv.height);g.uniform4f(U.vw,x0*k,hz*k,w*k,0);g.uniform1f(U.t,t);g.uniform1f(U.pan,pan);g.uniform1f(U.px,2/(w*k));g.drawArrays(g.TRIANGLES,0,3)}}};
