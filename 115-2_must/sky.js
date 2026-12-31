// 頁首星空：鯨魚取自〈枕著光飛翔〉展覽（light/js/life.js），全部由程式生成
(() => {
  'use strict';
  const head = document.getElementById('sky'), cv = head.querySelector('canvas'), RM = matchMedia('(prefers-reduced-motion: reduce)');
  const R = (a, b) => a + Math.random() * (b - a);

  // 十八顆星＝十八週；勾選「已備妥」就點亮
  const box = document.getElementById('stars'), svg = box.querySelector('svg');
  const P = [[6,78],[12,68],[18,79],[24,71],[30,82], [37,86],[42,74],[48,83],[54,90], [60,78],[66,87],[71,76], [77,84],[81,73],[86,85],[91,76],[95,66],[88,58]];
  const NAME = ['辨認','提問','核對','來源','引文','問答','流程','專題','實作','分鏡','字幕','配樂','版本','發布','審閱','更新','交接','展示'];
  const phone = matchMedia('(max-width: 760px)');
  const el = P.map((p, i) => { const s = document.createElement('i'); s.dataset.n = NAME[i]; box.append(s); return s; });
  const where = (i) => phone.matches ? [5 + (P[i][0] - 7) * 1.02, 78 + (P[i][1] - 58) * .5] : P[i];
  const line = P.slice(1).map((_, i) => { const l = document.createElementNS('http://www.w3.org/2000/svg', 'line'); svg.append(l); return l; });
  const boxes = [...document.querySelectorAll('input[type=checkbox][data-station]')];
  function lay() {
    el.forEach((s, i) => { const [x, y] = where(i); s.style.left = x + '%'; s.style.top = y + '%'; });
    line.forEach((l, i) => { const a = where(i), b = where(i + 1); l.setAttribute('x1', a[0]); l.setAttribute('y1', a[1]); l.setAttribute('x2', b[0]); l.setAttribute('y2', b[1]); });
  }
  function light() {
    boxes.forEach((b, i) => el[i]?.classList.toggle('on', b.checked));
    line.forEach((l, i) => l.classList.toggle('on', !!(boxes[i]?.checked && boxes[i + 1]?.checked)));
  }
  boxes.forEach((b) => b.addEventListener('change', light));
  phone.addEventListener('change', lay); lay(); light();

  const gl = cv.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
  if (!gl) { cv.remove(); return; }
  const small = Math.min(innerWidth, innerHeight) < 600, q = small ? .62 : 1;
  const prog = (v, f) => {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, 'precision highp float;' + f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); }
    gl.linkProgram(p); return p;
  };
  const buf = (d) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); return b; };
  const bind = (p, n, b, s) => { const a = gl.getAttribLocation(p, n); if (a < 0) return; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, s, gl.FLOAT, false, 0, 0); };
  const U = (p, n) => gl.getUniformLocation(p, n);

  // 星雲
  const neb = prog('attribute vec2 p;varying vec2 u;void main(){u=p;gl_Position=vec4(p,0.,1.);}',
    `varying vec2 u;uniform float t,r;
    float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    float f(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
    void main(){vec2 p=vec2(u.x*r,u.y);vec2 d=vec2(-t*.006,0.);float a=f(p*1.3+d+3.),b=f(p*2.1+a*1.4+d*1.6);
    float band=exp(-pow((p.y-.18-p.x*.22+(a-.5)*.7)*1.9,2.));
    vec3 c=mix(vec3(.012,.026,.072),vec3(.03,.075,.16),u.y*-.5+.5);
    c+=band*b*vec3(.10,.20,.42)+band*pow(b,3.)*vec3(.62,.34,.52)*.9+pow(max(0.,a-.42),2.)*vec3(.05,.42,.46)*1.3;
    gl_FragColor=vec4(c,1.);}`);
  const quad = buf([-1, -1, 3, -1, -1, 3]);

  // 星星：往後流動，鯨魚就像在前進
  const SN = Math.round(2600 * q), sp = [], ss = [];
  for (let i = 0; i < SN; i++) { const z = Math.pow(Math.random(), .6); sp.push(Math.random(), R(-1, 1), z); ss.push(Math.random(), Math.random() < .05 ? R(2.2, 3.6) : R(.6, 1.5)); }
  const star = prog(`attribute vec3 p;attribute vec2 s;uniform float t,d;uniform vec2 m;varying vec4 c;
    void main(){float k=1.25-p.z;float x=fract(p.x+t*.0042*k)*2.3-1.15;vec2 q=vec2(x,p.y)+m*k*.05;gl_Position=vec4(q,0.,1.);
    float w=.6+.4*sin(t*(.6+s.x*2.2)+s.x*50.);gl_PointSize=d*s.y*(1.1+k*1.5);c=vec4(mix(vec3(.62,.78,1.),vec3(1.,.86,.66),step(.72,s.x)),w*(.35+k*.55));}`,
    'varying vec4 c;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(c.rgb*c.a*pow(max(0.,1.-d*2.),1.7),1.);}');
  const bp = buf(sp), bs = buf(ss);

  // 鯨魚
  const wp = [], wa = [], wn = [], WN = Math.round(17000 * q);
  const put = (x, y, z, u, k, n) => { wp.push(x, y, z); wa.push(u, k, Math.random(), Math.random()); wn.push(...n); };
  const ss1 = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  const body = (u) => Math.pow(Math.sin(Math.PI * Math.pow(Math.min(1, u * .97 + .0004), .5)), .8) * (1 - ss1(.4, 1, u) * .66) + .07 * ss1(0, .1, u);
  const drop = (u) => -ss1(.0, .22, .22 - u) * .5;
  for (let i = 0; i < WN; i++) { // 身體：背部較平，肚子較鼓，有喉褶
    const u = Math.random() < .16 ? Math.pow(Math.random(), 1.6) * .16 : Math.random(), th = R(0, Math.PI * 2), r = body(u) * 5.4, sl = Math.min(6, Math.max(-1, (body(u + .006) - body(Math.max(0, u - .006))) / .012 * 5.4 / 46)), nl = Math.hypot(1, sl), sn = Math.sin(th), belly = sn < 0 && u < .62;
    put((u - .5) * 46, sn * r * (sn < 0 ? .98 : .8) + drop(u), Math.cos(th) * r * .92, u, belly ? 1 : 0, [-sl / nl, sn / nl, Math.cos(th) / nl]);
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 1500 * q; i++) { const u = Math.random(), v = R(-1, 1); put(21.5 + u * 5.5 + Math.abs(v) * .8, u * u * 1.6, s * (u * 9.4) + v * (1 - u) * 2, 1 + u * .16, .4, [0, 0, 0]); } // 尾鰭
    for (let i = 0; i < 1700 * q; i++) { const u = Math.sqrt(Math.random()), v = R(-1, 1), w = 1.9 * (1 - u * .72); put(-8.5 + u * 8.5 + v * w, -2.6 - u * 6.6 + v * .3, s * (3.6 + u * 5.4), .3 + u * .02, .6, [0, -.2, s]); } // 長胸鰭
    for (let i = 0; i < 40; i++) { const a = R(0, 6.3), r = Math.sqrt(Math.random()) * .3; put(-13.6 + Math.cos(a) * r, -.55 + Math.sin(a) * r, s * 4.5, .2, 9, [0, 0, s]); } // 眼睛
    for (let i = 0; i < 260 * q; i++) { const u = Math.random(), x = -21.6 + u * 7.6; put(x, -.9 - Math.sin(u * 2.6) * .75, s * (body((x + 23) / 46) * 4.86 + .05), (x + 23) / 46, 7.5, [0, -.1, s]); } // 嘴線
  }
  for (let i = 0; i < 260 * q; i++) { const u = Math.random(), v = Math.random(); put(8 + u * 3.4 + v * 1.2, body(.7) * 4.1 + v * (1 - u) * 1.7, R(-.12, .12), .7, .4, [0, 0, 0]); } // 背鰭
  for (let i = 0; i < 900 * q; i++) { const u = Math.random(); put(25 + u * 34, R(-1, 1) * (1 + u * 5), R(-1, 1) * (2 + u * 6), 1.05 + u * .3, 5, [0, 0, 0]); } // 尾流星塵
  const whale = prog(`attribute vec3 p,n;attribute vec4 s;uniform mat4 M;uniform vec3 e;uniform float t,h;varying vec4 c;
    void main(){vec3 q=p;float u=s.x;q.y+=sin(t*.75-u*3.4)*(.25+u*u*3.1);if(s.y>.55&&s.y<.65)q.y+=max(0.,abs(p.z)-3.8)*sin(t*.8)*.3;
    float trail=step(4.5,s.y)*step(s.y,6.);if(trail>.5)q.x+=mod(t*(1.+s.z*2.)+s.z*20.,14.);
    float gr=(s.y>.9&&s.y<2.)?.55+.45*sin(p.z*7.):1.,sp=pow(.5+.5*sin(t*(.6+s.z*1.8)+s.z*40.),3.);
    vec3 col=mix(vec3(.12,.38,.78),vec3(.78,.94,1.),s.z*s.z);float a=(.3+.9*sp)*((s.y>.9&&s.y<2.)?1.1*gr:.85);
    if(trail>.5)a*=.5;if(s.y>7.&&s.y<8.){col=vec3(.75,.92,1.);a=.75;}if(s.y>8.){col=vec3(1.,.84,.5);a=1.2;}
    float f=dot(n,e),has=step(.1,dot(n,n));a*=mix(1.,smoothstep(-.12,.2,f)*(.62+1.5*pow(1.-clamp(f,0.,1.),2.5)),has);
    gl_Position=M*vec4(q,1.);c=vec4(col,a);gl_PointSize=clamp(h*.2*(.6+s.w)/gl_Position.w,1.,26.);}`,
    'varying vec4 c;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(c.rgb*c.a*pow(max(0.,1.-d*2.),1.6),1.);}');
  const bw = buf(wp), ba = buf(wa), bn = buf(wn);

  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; };
  const rotY = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; };
  const rotX = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; };
  const rotZ = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; };
  const move = (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1];

  let W = 0, H = 0, D = 1, mx = 0, my = 0, tx = 0, ty = 0, raf = 0, seen = true, t0 = performance.now(), slow = 0, last = 0;
  function size() { D = Math.min(devicePixelRatio || 1, small ? 2 : 1.6) * (slow ? .7 : 1); W = head.clientWidth; H = head.clientHeight; cv.width = Math.round(W * D); cv.height = Math.round(H * D); }
  function draw(t) {
    gl.viewport(0, 0, cv.width, cv.height); gl.disable(gl.BLEND);
    gl.useProgram(neb); bind(neb, 'p', quad, 2); gl.uniform1f(U(neb, 't'), t); gl.uniform1f(U(neb, 'r'), W / H); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    gl.useProgram(star); bind(star, 'p', bp, 3); bind(star, 's', bs, 2); gl.uniform1f(U(star, 't'), t); gl.uniform1f(U(star, 'd'), D); gl.uniform2f(U(star, 'm'), -mx, my); gl.drawArrays(gl.POINTS, 0, SN);
    const f = 1 / Math.tan(.36), asp = W / H, pr = [f / asp, 0, 0, 0, 0, f, 0, 0, 0, 0, -1.002, -1, 0, 0, -1, 0], ph = phone.matches;
    const z = ph ? -138 : -84, half = Math.tan(.36) * -z, x = ph ? half * asp * (.06 + Math.sin(t * .11) * .1) : half * asp * (.44 + Math.sin(t * .09) * .07), y = half * (ph ? -.2 : .34) + Math.sin(t * .23) * 1.8;
    const Q = mul(rotX(.3 + my * .1), mul(rotY(.4 + Math.sin(t * .13) * .14 + mx * .2), rotZ(Math.sin(t * .17) * .05 - .08))), M = mul(pr, mul(move(x, y, z), Q)), L = Math.hypot(x, y, z), v = [-x / L, -y / L, -z / L];
    gl.useProgram(whale); bind(whale, 'p', bw, 3); bind(whale, 's', ba, 4); bind(whale, 'n', bn, 3); gl.uniformMatrix4fv(U(whale, 'M'), false, M); gl.uniform3f(U(whale, 'e'), ...[0, 4, 8].map((k) => Q[k] * v[0] + Q[k + 1] * v[1] + Q[k + 2] * v[2])); gl.uniform1f(U(whale, 't'), t); gl.uniform1f(U(whale, 'h'), cv.height * f * .5 * (ph ? 2.3 : 1.4)); gl.drawArrays(gl.POINTS, 0, wp.length / 3);
  }
  function loop(n) {
    raf = 0; mx += (tx - mx) * .04; my += (ty - my) * .04;
    if (last && n - last > 45 && n - last < 400 && !slow && ++loop.bad > 40) { slow = 1; size(); } last = n;
    draw((n - t0) / 1000 + 20); go();
  }
  loop.bad = 0;
  function go() { if (!raf && seen && !document.hidden && !RM.matches) raf = requestAnimationFrame(loop); }
  size(); draw(20); go();
  new ResizeObserver(() => { size(); draw((performance.now() - t0) / 1000 + 20); }).observe(head);
  new IntersectionObserver((e) => { seen = e[0].isIntersecting; last = 0; go(); }).observe(head);
  document.addEventListener('visibilitychange', () => { last = 0; go(); }); RM.addEventListener('change', go);
  head.addEventListener('pointermove', (e) => { tx = e.clientX / W * 2 - 1; ty = e.clientY / H * 2 - 1; }, { passive: true });
  cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); cv.style.display = 'none'; cancelAnimationFrame(raf); });
})();
