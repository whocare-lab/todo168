import * as T from '../lib/three.module.min.js';
// 所有著色器共用的時間、鏡頭深度、字圖集
export const U={t:{value:0},cy:{value:2},px:{value:800},end:{value:0},pulse:{value:9},atlas:{value:null}};
export const NOISE=`float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float fb(vec2 p){return ns(p)*.5+ns(p*2.03+7.)*.26+ns(p*4.1+3.)*.14+ns(p*8.3)*.1;}`;
// 海水顏色隨深度改變；far 為視線距離的霧
export const WATER=`vec3 wc(float y){float d=clamp(-y,0.,80.);vec3 a=vec3(.16,.56,.60),b=vec3(.025,.23,.37),c=vec3(.012,.062,.145),e=vec3(.006,.020,.052);
return d<14.?mix(a,b,smoothstep(0.,14.,d)):d<36.?mix(b,c,smoothstep(14.,36.,d)):mix(c,e,smoothstep(36.,62.,d));}
float fogA(float r){return 1.-exp(-r*r*.00052-r*.006);}`;
export const mat=(vs,fs,o={},u={})=>new T.ShaderMaterial({uniforms:{...U_(),...u},vertexShader:vs,fragmentShader:'precision highp float;\n'+NOISE+WATER+fs,...o});
const U_=()=>({t:U.t,cy:U.cy,px:U.px,end:U.end,pulse:U.pulse,atlas:U.atlas});
export const ADD={transparent:true,depthWrite:false,blending:T.AdditiveBlending};
export const rnd=(()=>{let s=20261231;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}})();
