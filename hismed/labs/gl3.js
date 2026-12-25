/* Small WebGL 2 engine for the Neoplasia block: instanced cells, soft meshes, bloom. No outside libraries.
   NeoGL(canvas) -> engine; NeoGL.world(E) -> the tissue / vessel / liver scene shared by the spread lab and the cutscene. */
(() => {
"use strict";
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const v3 = { sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm: a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l); }, dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], mix: (a, b, t) => a.map((x, i) => mix(x, b[i], t)) };
const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; };
/* smooth path through [t, x, y, z] points */
const along = (K, t) => { if (t <= K[0][0]) return K[0].slice(1); for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const u = sm(K[i - 1][0], K[i][0], t); return K[i].slice(1).map((x, j) => mix(K[i - 1][j + 1], x, u)); } return K[K.length - 1].slice(1); };

const LIGHT = `uniform vec3 eye; uniform vec3 fogc; uniform float fogd; uniform float tm; out vec4 o;
float hs(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}
vec3 shade(vec3 col,vec3 n,vec3 w,float tr,float glow,out float ndv){ vec3 v=normalize(eye-w); ndv=clamp(abs(dot(n,v)),0.,1.); vec3 L=normalize(vec3(.35,.8,.55)), L2=normalize(vec3(-.7,-.1,-.5)); float d=clamp(dot(n,L)*.6+.4,0.,1.); float d2=clamp(dot(n,L2)*.5+.5,0.,1.); vec3 c=col*(d*.95+.10)+col*vec3(.35,.45,.9)*d2*.28; float f=pow(1.-ndv,2.6); c+=mix(vec3(.75,.8,1.),col,.55)*f*tr; float sp=pow(clamp(dot(reflect(-L,n),v),0.,1.),34.); c+=vec3(1.)*sp*.28; c+=col*glow; return c; }
vec3 fog(vec3 c,vec3 w){ return mix(fogc,c,exp(-max(0.,length(eye-w)-6.)*fogd)); }`;
const IVS = `#version 300 es
in vec3 p; in vec4 a0,a1,a2,a3; uniform mat4 vp; uniform float tm; out vec3 N,Wp,C; out float al,glw; flat out int kd; out float sd; out vec3 lp;
void main(){ vec3 q=p, n=p; float sd0=a0.w, k=a1.w; kd=int(k+.5); sd=sd0;
 if(kd==1){ float r=clamp(length(p.xz),.0001,.995), s=sqrt(1.-r*r), f=.24+.72*r*r; q.y=p.y*f; float h=-r/s*f+s*1.44*r; n=normalize(vec3(-h*p.x/r,p.y>=0.?1.:-1.,-h*p.z/r)); }
 else if(kd==0||kd==2){ float am=kd==2?.16:.055, t=tm*(kd==2?1.3:.5)+sd0*40.; float w=sin(p.x*3.1+t)*sin(p.y*2.7-t*.8)*sin(p.z*3.3+t*.6)+.5*sin(p.y*5.+p.x*4.+sd0*20.)*sin(p.z*5.-t*.5); q=p*(1.+am*w); n=normalize(p-am*1.6*vec3(cos(p.x*3.1+t)*sin(p.y*2.7-t*.8),cos(p.y*2.7-t*.8)*sin(p.z*3.3+t*.6),cos(p.z*3.3+t*.6)*sin(p.x*3.1+t))*.6); }
 vec3 Y=normalize(a3.xyz), X=normalize(cross(abs(Y.y)<.98?vec3(0.,1.,0.):vec3(1.,0.,0.),Y)), Z=cross(X,Y); mat3 R=mat3(X,Y,Z); vec3 w=a0.xyz+R*(q*a1.xyz); N=normalize(R*(n/a1.xyz)); Wp=w; C=a2.rgb; al=a2.a; glw=a3.w; lp=p; gl_Position=vp*vec4(w,1.); }`;
const IFS = `#version 300 es
precision highp float; in vec3 N,Wp,C,lp; in float al,glw; flat in int kd; in float sd; ${LIGHT}
void main(){ if(al<.995&&hs(gl_FragCoord.xy+floor(tm*20.))>al) discard; if(kd==4){ o=vec4(C*(1.+glw),1.); return; } vec3 n=normalize(N); float nv; vec3 c=shade(C,n,Wp,kd==3?.25:.62,glw,nv);
 if(kd==0||kd==2){ float g=.5+.5*sin(lp.x*12.+sd*50.)*sin(lp.y*14.+sd*31.)*sin(lp.z*13.)+.35*sin(lp.x*23.+lp.y*9.)*sin(lp.z*27.+sd*9.); float u=smoothstep(kd==2?.60:.76,kd==2?.80:.92,nv); vec3 nc=mix(C*.32+vec3(.05,.03,.16),C*.18+vec3(.03,.01,.08),g*.7); c=mix(c,nc+C*glw*.6,u*.86); }
 o=vec4(fog(c,Wp),1.); }`;
const MVS = `#version 300 es
in vec3 p,n,c; uniform mat4 vp; uniform float tm,wob; out vec3 N,Wp,C; void main(){ vec3 q=p+n*wob*(sin(p.x*1.3+tm*.8)*sin(p.z*1.7+p.y+tm*.6)); N=n; Wp=q; C=c; gl_Position=vp*vec4(q,1.); }`;
const MFS = `#version 300 es
precision highp float; in vec3 N,Wp,C; uniform float alpha; uniform vec4 hole; uniform float rim,grain; ${LIGHT}
void main(){ float e=0.; if(hole.w>0.){ float d=length((Wp-hole.xyz)*vec3(1.,.4,1.))+.35*sin(atan(Wp.z-hole.z,Wp.x-hole.x)*7.)*.5; if(d<hole.w) discard; e=1.-smoothstep(hole.w,hole.w+.7,d); } vec3 n=normalize(N); if(dot(n,eye-Wp)<0.) n=-n; float nv; float g=hs(floor(Wp.xy*6.)+floor(Wp.z*6.)*3.); vec3 c=shade(C*(1.-grain*g),n,Wp,rim,0.,nv); c+=vec3(1.,.55,.25)*e*1.3; float a=clamp(alpha+pow(1.-nv,2.)*rim*.6*(1.-alpha)+e*.6,0.,1.); o=vec4(fog(c,Wp)*a,a); }`;
const QVS = `#version 300 es
out vec2 u; void main(){ vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2)); u=p; gl_Position=vec4(p*2.-1.,0.,1.); }`;
const BLUR = `#version 300 es
precision highp float; in vec2 u; uniform sampler2D tx; uniform vec2 dir; uniform float thr; out vec4 o; void main(){ vec3 s=vec3(0.); float w=0.; for(int i=-6;i<=6;i++){ float k=exp(-float(i*i)/14.); vec3 c=texture(tx,u+dir*float(i)).rgb; if(thr>0.) c*=smoothstep(thr,thr+.35,max(c.r,max(c.g,c.b))); s+=c*k; w+=k; } o=vec4(s/w,1.); }`;
const POST = `#version 300 es
precision highp float; in vec2 u; uniform sampler2D tx,bl; uniform float bloom,ab,vig,fade,flash,tm,streak; out vec4 o; float h(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}
void main(){ vec2 d=u-.5; vec3 c; if(streak>0.){ c=vec3(0.); for(int i=0;i<10;i++){ float k=1.-streak*float(i)/10.; c+=texture(tx,.5+d*k).rgb; } c/=10.; } else c=vec3(texture(tx,u+d*ab*dot(d,d)).r,texture(tx,u).g,texture(tx,u-d*ab*dot(d,d)).b); c+=texture(bl,u).rgb*bloom; c*=1.-vig*smoothstep(.18,.85,length(d*vec2(1.,.85))*1.15); c=c/(1.+max(vec3(0.),c-.85)*.55); c+=(h(gl_FragCoord.xy+tm)-.5)*.022; o=vec4(mix(c*fade,vec3(1.),flash),1.); }`;

function ico(n) {
  const t = (1 + Math.sqrt(5)) / 2; let V = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(v3.norm), F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  while (n--) { const m = {}, mid = (a, b) => { const k = a < b ? a + "_" + b : b + "_" + a; if (m[k] === undefined) { m[k] = V.length; V.push(v3.norm([V[a][0] + V[b][0], V[a][1] + V[b][1], V[a][2] + V[b][2]])); } return m[k]; }; F = F.flatMap(([a, b, c]) => { const x = mid(a, b), y = mid(b, c), z = mid(c, a); return [[a, x, z], [b, y, x], [c, z, y], [x, y, z]]; }); }
  return { v: new Float32Array(V.flat()), i: new Uint16Array(F.flat()) };
}

function NeoGL(cv, opt = {}) {
  const gl = cv.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance" }); if (!gl) return null;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; };
  const prog = (v, f) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const k = gl.getActiveUniform(p, i).name; u[k] = gl.getUniformLocation(p, k); } return { p, u, a: k => gl.getAttribLocation(p, k) }; };
  const PI_ = prog(IVS, IFS), PM = prog(MVS, MFS), PB = prog(QVS, BLUR), PP = prog(QVS, POST), dummy = gl.createVertexArray();
  const buf = (d, t = gl.ARRAY_BUFFER, u = gl.STATIC_DRAW) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, u); return b; };
  const balls = [ico(1), ico(2), ico(3)].map(b => ({ vb: buf(b.v), ib: buf(b.i, gl.ELEMENT_ARRAY_BUFFER), n: b.i.length }));
  const E = { gl, cv, w: 1, h: 1, fog: [.03, .025, .07], fogd: .022, eye: [0, 0, 10], vp: null, t: 0 };
  let ms = null, res = null, half = [], css = null, Q = 1, last = 0, avg = 10, nf = 0;
  /* a slower device gets fewer pixels, not fewer frames */
  const pace = () => { const n = performance.now(), dt = n - last; last = n; if (dt > 200) return; avg += (dt - avg) * .06; if (++nf > 45 && avg > 24 && Q > .5 && css) { Q *= .78; nf = 0; avg = 10; E.resize(css[0], css[1]); } }; E.dbgPace = v => { if (v) Q = v; return Q; };
  const tex = (w, h) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h }; };
  E.resize = (cssW, cssH) => {
    const mx = opt.maxPx || 2.2e6; let d = Math.min(2, devicePixelRatio || 1); d = Math.min(d, Math.sqrt(mx / Math.max(1, cssW * cssH))) * Q; css = [cssW, cssH]; const w = Math.max(2, Math.round(cssW * d)), h = Math.max(2, Math.round(cssH * d)); if (w === E.w && h === E.h) return; E.w = cv.width = w; E.h = cv.height = h;
    for (const x of [res, ...half]) if (x) { gl.deleteTexture(x.t); gl.deleteFramebuffer(x.f); } if (ms) { gl.deleteRenderbuffer(ms.c); gl.deleteRenderbuffer(ms.d); gl.deleteFramebuffer(ms.f); }
    const S = Math.min(4, gl.getParameter(gl.MAX_SAMPLES)); ms = { c: gl.createRenderbuffer(), d: gl.createRenderbuffer(), f: gl.createFramebuffer() };
    gl.bindRenderbuffer(gl.RENDERBUFFER, ms.c); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, S, gl.RGBA8, w, h); gl.bindRenderbuffer(gl.RENDERBUFFER, ms.d); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, S, gl.DEPTH_COMPONENT24, w, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, ms.f); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, ms.c); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, ms.d);
    res = tex(w, h); half = [tex(w >> 2 || 1, h >> 2 || 1), tex(w >> 2 || 1, h >> 2 || 1)];
  };
  E.batch = (max, lod = 1) => {
    const B = balls[lod], data = new Float32Array(max * 16), ib = buf(data.byteLength, gl.ARRAY_BUFFER, gl.DYNAMIC_DRAW), va = gl.createVertexArray(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, B.vb); const p = PI_.a("p"); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 3, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, ib);
    ["a0", "a1", "a2", "a3"].forEach((k, i) => { const a = PI_.a(k); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 4, gl.FLOAT, false, 64, i * 16); gl.vertexAttribDivisor(a, 1); }); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, B.ib); gl.bindVertexArray(null);
    const b = { n: 0, clear() { b.n = 0; }, add(x, y, z, s, c, k = 0, seed = 0, al = 1, glow = 0, ax = 0, ay = 1, az = 0, sy = s, sz = s) { if (b.n >= max || al <= .01) return; const j = b.n++ * 16; data[j] = x; data[j + 1] = y; data[j + 2] = z; data[j + 3] = seed; data[j + 4] = s; data[j + 5] = sy; data[j + 6] = sz; data[j + 7] = k; data[j + 8] = c[0]; data[j + 9] = c[1]; data[j + 10] = c[2]; data[j + 11] = al; data[j + 12] = ax; data[j + 13] = ay; data[j + 14] = az; data[j + 15] = glow; },
      draw(up = true) { if (!b.n) return; gl.useProgram(PI_.p); common(PI_); gl.disable(gl.BLEND); gl.depthMask(true); gl.enable(gl.CULL_FACE); gl.bindBuffer(gl.ARRAY_BUFFER, ib); if (up) gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, b.n * 16); gl.bindVertexArray(va); gl.drawElementsInstanced(gl.TRIANGLES, B.n, gl.UNSIGNED_SHORT, 0, b.n); gl.bindVertexArray(null); } };
    return b;
  };
  E.mesh = (v, i) => { const va = gl.createVertexArray(); gl.bindVertexArray(va); buf(new Float32Array(v)); ["p", "n", "c"].forEach((k, j) => { const a = PM.a(k); if (a >= 0) { gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 3, gl.FLOAT, false, 36, j * 12); } }); buf(new Uint32Array(i), gl.ELEMENT_ARRAY_BUFFER); gl.bindVertexArray(null); return { va, n: i.length }; };
  const common = P => { gl.uniformMatrix4fv(P.u.vp, false, E.vp); gl.uniform3fv(P.u.eye, E.eye); gl.uniform3fv(P.u.fogc, E.fog); gl.uniform1f(P.u.fogd, E.fogd); gl.uniform1f(P.u.tm, E.t); };
  E.draw = (m, o = {}) => { gl.useProgram(PM.p); common(PM); gl.uniform1f(PM.u.alpha, o.a === undefined ? 1 : o.a); gl.uniform4fv(PM.u.hole, o.hole || [0, 0, 0, 0]); gl.uniform1f(PM.u.rim, o.rim === undefined ? .4 : o.rim); gl.uniform1f(PM.u.grain, o.grain || 0); gl.uniform1f(PM.u.wob, o.wob || 0); gl.disable(gl.CULL_FACE); if ((o.a === undefined ? 1 : o.a) < 1) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); } else { gl.disable(gl.BLEND); gl.depthMask(true); } gl.bindVertexArray(m.va); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_INT, 0); gl.bindVertexArray(null); gl.depthMask(true); };
  E.cam = (eye, at, fov = 42, roll = 0) => { E.eye = eye; const z = v3.norm(v3.sub(eye, at)), up = [Math.sin(roll), Math.cos(roll), 0], x = v3.norm(v3.cross(up, z)), y = v3.cross(z, x), V = new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -v3.dot(x, eye), -v3.dot(y, eye), -v3.dot(z, eye), 1]), f = 1 / Math.tan(fov * Math.PI / 360), as = E.w / E.h, n = .15, r = 220, P = new Float32Array([f / as, 0, 0, 0, 0, f, 0, 0, 0, 0, (r + n) / (n - r), -1, 0, 0, 2 * r * n / (n - r), 0]); E.vp = mul(P, V); };
  /* world point -> css pixels */
  E.proj = (p, cw, ch) => { const m = E.vp, w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; return [(.5 + .5 * (m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w) * cw, (.5 - .5 * (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w) * ch, w]; };
  E.begin = () => { pace(); gl.bindFramebuffer(gl.FRAMEBUFFER, ms.f); gl.viewport(0, 0, E.w, E.h); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clearColor(...E.fog, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); };
  E.end = (o = {}) => {
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, ms.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, res.f); gl.blitFramebuffer(0, 0, E.w, E.h, 0, 0, E.w, E.h, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.bindVertexArray(dummy); gl.activeTexture(gl.TEXTURE0);
    gl.useProgram(PB.p); gl.uniform1i(PB.u.tx, 0); const [a, b] = half; gl.viewport(0, 0, a.w, a.h);
    const pass = (src, dst, dx, dy, th) => { gl.bindFramebuffer(gl.FRAMEBUFFER, dst.f); gl.bindTexture(gl.TEXTURE_2D, src.t); gl.uniform2f(PB.u.dir, dx, dy); gl.uniform1f(PB.u.thr, th); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    pass(res, a, 1.2 / a.w, 0, o.thr || .62); pass(a, b, 0, 1.2 / a.h, 0); pass(b, a, 2.6 / a.w, 0, 0); pass(a, b, 0, 2.6 / a.h, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, E.w, E.h); gl.useProgram(PP.p); gl.uniform1i(PP.u.tx, 0); gl.uniform1i(PP.u.bl, 1); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, b.t); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, res.t);
    const f = (k, v) => gl.uniform1f(PP.u[k], v); f("bloom", o.bloom === undefined ? .7 : o.bloom); f("ab", o.ab === undefined ? .02 : o.ab); f("vig", o.vig === undefined ? .7 : o.vig); f("fade", o.fade === undefined ? 1 : o.fade); f("flash", o.flash || 0); f("tm", E.t % 10); f("streak", o.streak || 0); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null);
  };
  E.free = () => { const x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); };
  return E;
}
/* tube around the x axis, open where the arc is not covered */
NeoGL.tube = (x0, x1, cy, cz, R, a0, a1, sx, sa, col, amp = 0) => { const v = [], ix = []; for (let i = 0; i <= sx; i++) for (let j = 0; j <= sa; j++) { const x = mix(x0, x1, i / sx), a = mix(a0, a1, j / sa), r = R + amp * Math.sin(x * 2.1 + j) * Math.sin(a * 5 + x * .7), c = typeof col === "function" ? col(x, a) : col; v.push(x, cy + Math.sin(a) * r, cz + Math.cos(a) * r, 0, -Math.sin(a), -Math.cos(a), ...c); if (i < sx && j < sa) { const k = i * (sa + 1) + j; ix.push(k, k + 1, k + sa + 1, k + 1, k + sa + 2, k + sa + 1); } } return [v, ix]; };
NeoGL.sheet = (x0, x1, z0, z1, nx, nz, y, col) => { const v = [], ix = []; for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) { const x = mix(x0, x1, i / nx), z = mix(z0, z1, j / nz), e = .02, n = v3.norm([-(y(x + e, z) - y(x, z)) / e, 1, -(y(x, z + e) - y(x, z)) / e]); v.push(x, y(x, z), z, ...n, ...col); if (i < nx && j < nz) { const k = i * (nz + 1) + j; ix.push(k, k + 1, k + nz + 1, k + 1, k + nz + 2, k + nz + 1); } } return [v, ix]; };

/* ---------- shared world: epithelium over a basement membrane, a vessel below it, the liver downstream ---------- */
const C = { epi: [.36, .55, .78], epi2: [.44, .50, .82], tum: [1, .42, .22], tum2: [1, .28, .36], rbc: [.82, .09, .11], liv: [.72, .42, .22], fib: [.50, .44, .62], plt: [.95, .86, .55], dead: [.34, .32, .38], bm: [.25, .85, .95], wall: [.80, .36, .46] };
NeoGL.world = E => {
  const r = rng(42), bmY = (x, z) => -.25 + .35 * Math.sin(x * .35) + .2 * Math.sin(z * .6 + x * .2);
  const epi = []; for (let L = 0; L < 3; L++) for (let x = -19; x <= 19; x += 2.02) for (let z = -10; z <= 1.2; z += 1.86) { const X = x + (L % 2) + (r() - .5) * .35, Z = z + (r() - .5) * .3; epi.push([X, bmY(X, Z) + 1.1 + L * 1.68, Z, .98 + r() * .1, r(), L]); }
  const tum = []; for (let i = 0; i < 150; i++) { const a = r() * 6.28, d = Math.pow(r(), .6) * 5, x = Math.cos(a) * d, z = -3.4 + Math.sin(a) * d * .85; if (z > 1.4) continue; const h = 1 + r() * (6.6 - d * .75); tum.push([x, bmY(x, z) + h, z, .82 + r() * .42, r(), d]); }
  const fib = []; for (let i = 0; i < 150; i++) { const a = (r() - .5) * .7; fib.push([-20 + r() * 40, -1.4 - r() * 5, -10 + r() * 11, 1.6 + r() * 2.6, Math.cos(a), Math.sin(a), (r() - .5) * .6, r()]); }
  const rbc = []; for (let i = 0; i < 210; i++) { const q = Math.sqrt(r()) * 2.5, a = r() * 6.28; rbc.push([r() * 100, Math.sin(a) * q, Math.cos(a) * q, r() * 6.28, r() - .5, r() - .5, r() - .5, .8 + r() * .5]); }
  const liv = []; for (let x = 42; x < 79; x += 2.3) for (let y = -30; y < -14.6; y += 2.1) for (let z = -11; z < 1.4; z += 2.2) { const j = Math.round((y + 30) / 2.1) % 2; liv.push([x + j * 1.1 + (r() - .5) * .3, y + (r() - .5) * .3, z + (r() - .5) * .3, 1.17, r()]); }
  const colony = Array.from({ length: 90 }, (_, i) => { const d = Math.cbrt(i) * 1.02, a = i * 2.4, u = 1 - 2 * ((i * .7549) % 1), q = Math.sqrt(1 - u * u); return [60 + Math.cos(a) * q * d, -19.4 + u * d, -2.4 + Math.sin(a) * q * d * .9, .8 + r() * .35, r()]; });
  const bm = E.mesh(...NeoGL.sheet(-21, 21, -11, 2.2, 90, 40, bmY, C.bm)), wallCol = (x, a) => { const k = .82 + .18 * Math.sin(x * 2.4 + Math.round(a * 3) * 2); return C.wall.map(c => c * k); };
  const half = E.mesh(...NeoGL.tube(-26, 84, -10, -3, 3.3, .9, 5.2, 220, 30, wallCol, .12)), full = E.mesh(...NeoGL.tube(-26, 84, -10, -3, 3.3, 0, 6.2832, 220, 36, wallCol, .12));
  const B = E.batch(2600, 1), H = E.batch(320, 2);
  const PATH = [[0, .2, 1, -1.6], [.35, .2, .7, -1.6], [1, .9, -4, -2], [1.55, 2.3, -6.3, -2.6], [2, 4, -9.6, -2.6], [3, 32, -10, -2.8], [3.55, 57.5, -10.6, -2.8], [4, 60, -15.3, -2.5], [5, 60, -19, -2.4]];
  const lead = t => along(PATH, t);
  /* t: 0 in situ, 1 invading, 2 in the vessel, 3 travelling, 4 out again, 5 colony */
  const W = { lead, C, B, H, bmY, PATH, draw(t, tm, o = {}) {
    B.clear(); H.clear(); const pulse = .5 + .5 * Math.sin(tm * 2.2), near = x => Math.abs(x - E.eye[0]) < 46;
    const nT = o.tumour === undefined ? 1 : o.tumour;
    if (near(0)) {
      for (const c of epi) { const d = Math.hypot(c[0], c[2] + 3.4), inT = d < 5.2 * nT; if (inT && nT > .05) continue; const b = Math.sin(tm * .9 + c[4] * 9) * .03; B.add(c[0], c[1] + b, c[2], c[3], c[5] % 2 ? C.epi2 : C.epi, 0, c[4], 1, .04); }
      if (nT > .05) for (const c of tum) { const g = sm(c[5] / 5 - .16, c[5] / 5 + .1, nT); if (g > .02) H.add(c[0], c[1], c[2], c[3] * g, c[4] > .5 ? C.tum : C.tum2, 2, c[4], 1, .1 + .1 * pulse); }
      for (const f of fib) B.add(f[0], f[1], f[2], .05, C.fib, 3, f[7], 1, .02, f[4], f[5], f[6], f[3], .05);
    }
    for (const c of rbc) { let x = (c[0] + tm * 7.5 * c[7]) % 100 - 22; if (Math.abs(x - E.eye[0]) > 44) continue; const ws = o.full ? (1.55 + Math.hypot(c[1], c[2]) * .42) / Math.max(.05, Math.hypot(c[1], c[2])) : 1; const s = tm * c[7] * 1.6 + c[3]; B.add(x, -10 + c[1] * ws, -3 + c[2] * ws, .82, C.rbc, 1, c[3], 1, .1, c[4] + Math.sin(s) * .5, c[5] + Math.cos(s * .8) * .5, c[6] + .2, .82, .82); }
    const R = 4.4 * sm(4.05, 5, t);
    if (near(60)) for (const c of liv) { const d = Math.hypot(c[0] - 60, c[1] + 19.4, c[2] + 2.4), gone = R > 0 ? sm(R + 1.2, R + .2, d) : 0, ch = Math.hypot(c[0] - 60, c[2] + 2.5) < 1.5 && c[1] > -20 ? .001 : 1; if (gone < .98 && ch === 1) B.add(c[0], c[1], c[2], c[3] * (1 - gone), C.liv, 0, c[4], 1, .05); }
    /* the travelling cells */
    for (let i = 0; i < 9; i++) {
      const lag = i * .055, tt = clamp(t - lag * sm(0, .4, t) * (1 - sm(3.2, 3.6, t)), 0, 5), p = lead(tt), k = sm(1.8, 2.1, t) * (1 - sm(3.5, 3.9, t)), keep = i < 2; let al = 1, col = i % 2 ? C.tum : C.tum2, sc = 1 + (i % 3) * .08;
      if (!keep) { const die = sm(2.35 + i * .06, 2.75 + i * .06, t); col = v3.mix(col, C.dead, die); sc *= 1 - die * .55; al = 1 - sm(2.7 + i * .06, 3.05 + i * .06, t); }
      const off = [Math.sin(i * 2.4) * (.9 + k * .5), Math.cos(i * 1.9) * (.55 + k * .5), Math.sin(i * 4.1) * .7]; if (i === 0) off.fill(0);
      const q = lead(clamp(tt + .03, 0, 5)), dv = v3.sub(q, p), L = Math.hypot(...dv), tight = Math.max(1 - Math.abs(tt - .52) / .2, 1 - Math.abs(tt - 1.62) / .2, 1 - Math.abs(tt - 3.72) / .14, 0), st = 1 + .75 * tight, ax = L > .001 ? v3.norm(dv) : [0, 1, 0];
      if (t > .02) H.add(p[0] + off[0], p[1] + off[1] + Math.sin(tm * 1.7 + i) * .08, p[2] + off[2], sc / Math.sqrt(st), col, 2, i / 9, al, .28 + .14 * pulse, ...ax, sc * st, sc / Math.sqrt(st));
      if (i === 0 && t > 2.05 && t < 3.7) for (let j = 0; j < 16; j++) { const a = j * 2.4 + tm * .3, u = 1 - 2 * ((j * .7549) % 1), w = Math.sqrt(1 - u * u), al2 = sm(2.05 + j * .03, 2.25 + j * .03, t) * (1 - sm(3.45, 3.7, t)); B.add(p[0] + Math.cos(a) * w * 1.25, p[1] + u * 1.25, p[2] + Math.sin(a) * w * 1.25, .3 * al2, C.plt, 3, j, 1, .12, Math.cos(a) * w, u, Math.sin(a) * w, .13 * al2, .3 * al2); }
    }
    if (t > 4) { const n = 2 + 88 * Math.pow(sm(4.05, 5, t), 1.4); for (let i = 0; i < n; i++) { const c = colony[i], g = clamp(n - i, 0, 1); H.add(c[0], c[1], c[2], c[3] * g, c[4] > .5 ? C.tum : C.tum2, 2, c[4], 1, .12 + .1 * pulse); }
      const v = sm(4.55, 5, t); if (v > 0) for (let b = 0; b < 4; b++) for (let i = 0; i < 26 * v; i++) { const u = i / 26, a = b * 1.55 + .5, x = 60 + Math.cos(a) * mix(8, 3.4, u) + Math.sin(u * 9 + b) * .5, y = mix(-13.4, -19, Math.pow(u, .8)) + Math.sin(u * 7 + b * 2) * .4; B.add(x, y, -1 + Math.sin(a) * mix(3, 3.2, u), .3 - u * .1, C.rbc, 0, u, 1, .25); } }
    B.draw(); H.draw();
    if (o.full) E.draw(full, { a: o.fullA || 1, rim: .5, grain: .16, wob: .05 }); else E.draw(half, { a: .5, rim: .55, grain: .12, wob: .04 });
    if (near(0)) E.draw(bm, { a: .34, rim: 1, hole: [.4, 0, -1.6, 2.3 * sm(.12, .5, t)] });
  } };
  return W;
};
Object.assign(NeoGL, { rng, clamp, mix, sm, v3, along });
window.NeoGL = NeoGL;
})();
