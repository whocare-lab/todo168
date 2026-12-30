// 走路：預先算好的行走範圍、A* 找路、拉直
import {NAV} from './data.js';
const {x0:X0,y0:Y0,s:S,nx:NX,ny:NY}=NAV.nav,g=new Uint8Array(NX*NY),b0=atob(NAV.nav.b);for(let i=0;i<NX*NY;i++)g[i]=b0.charCodeAt(i>>3)>>(7-(i&7))&1;
const cell=(x,y)=>[Math.round((x-X0)/S),Math.round((y-Y0)/S)];
const free=(x,y)=>{const[i,j]=cell(x,y);return i>=0&&j>=0&&i<NX&&j<NY&&g[j*NX+i]==1};export const walkable=free;
export function nearest(x,y,max=3){if(free(x,y))return[x,y];const[a,b]=cell(x,y);let best=null,bd=max*max;const n=Math.ceil(max/S);for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++){const p=a+i,q=b+j;if(p<0||q<0||p>=NX||q>=NY||!g[q*NX+p])continue;const X=X0+p*S,Y=Y0+q*S,d=(X-x)**2+(Y-y)**2;if(d<bd){bd=d;best=[X,Y]}}return best}
export function los(a,b){const d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(d/.08);for(let i=1;i<n;i++)if(!free(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n))return false;return true}
export function path(from,to){const a=nearest(...from),b=nearest(...to);if(!a||!b)return null;if(los(a,b))return[b];
 const[si,sj]=cell(...a),[ti,tj]=cell(...b),s=sj*NX+si,t=tj*NX+ti,G=new Float32Array(NX*NY).fill(1e9),F=new Int32Array(NX*NY).fill(-1),H=[];
 const h=k=>Math.hypot(k%NX-ti,(k/NX|0)-tj),push=(f,k)=>{let i=H.length;H.push([f,k]);while(i){const p=i-1>>1;if(H[p][0]<=H[i][0])break;[H[p],H[i]]=[H[i],H[p]];i=p}},pop=()=>{const r=H[0],e=H.pop();if(H.length){H[0]=e;let i=0;for(;;){let c=2*i+1;if(c>=H.length)break;if(c+1<H.length&&H[c+1][0]<H[c][0])c++;if(H[i][0]<=H[c][0])break;[H[c],H[i]]=[H[i],H[c]];i=c}}return r};
 G[s]=0;push(h(s),s);let ok=false;while(H.length){const[f,k]=pop();if(k==t){ok=true;break}if(f>G[k]+h(k)+.01)continue;const i=k%NX,j=k/NX|0;for(let q=-1;q<=1;q++)for(let p=-1;p<=1;p++){if(!p&&!q)continue;const x=i+p,y=j+q;if(x<0||y<0||x>=NX||y>=NY)continue;const n=y*NX+x;if(!g[n]||(p&&q&&(!g[j*NX+x]||!g[y*NX+i])))continue;const c=G[k]+Math.hypot(p,q);if(c<G[n]-1e-4){G[n]=c;F[n]=k;push(c+h(n),n)}}}
 if(!ok)return null;let r=[b];for(let k=F[t];k>=0&&k!=s;k=F[k])r.push([X0+(k%NX)*S,Y0+(k/NX|0)*S]);r.push(a);r.reverse();const o=[];let i=0;while(i<r.length-1){let j=Math.min(r.length-1,i+90);while(j>i+1&&!los(r[i],r[j]))j--;o.push(r[j]);i=j}return o}
