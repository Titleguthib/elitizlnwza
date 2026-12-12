/* เนโกะเซนเซ 3D: a plush neko built from simple shapes in plain WebGL (no library).
   Look comes from the dressing room (fur, coat pattern, collar, bell). Tap = squish, hold = squeeze, drag = turn around. */
(function () {
  "use strict";
  const hex = h => { h = (h || "#ffffff").replace("#", ""); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16) / 255); };

  /* ---------- small matrix kit (column-major, like WebGL) ---------- */
  const M = {
    id: () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
    mul(a, b) { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; },
    tr: (x, y, z) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1],
    sc: (x, y, z) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1],
    rx: a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; },
    ry: a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; },
    rz: a => { const c = Math.cos(a), s = Math.sin(a); return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; },
    persp(f, asp, n, fa) { const t = 1 / Math.tan(f / 2); return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (fa + n) / (n - fa), -1, 0, 0, 2 * fa * n / (n - fa), 0]; },
    look(e, c, u) {
      const z = norm(sub(e, c)), x = norm(cross(u, z)), y = cross(z, x);
      return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1];
    },
    pt(m, p) { return [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]]; }
  };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const chain = (...ms) => ms.reduce((a, b) => M.mul(a, b));

  /* ---------- geometry: every shape is a deformed sphere or a tube; normals rebuilt and welded ---------- */
  function sphere(lat, lon, f) {
    const P = [], I = [];
    for (let i = 0; i <= lat; i++) { const th = i / lat * Math.PI; for (let j = 0; j <= lon; j++) { const ph = j / lon * Math.PI * 2; P.push(f([Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)])); } }
    for (let i = 0; i < lat; i++) for (let j = 0; j < lon; j++) { const a = i * (lon + 1) + j, b = a + lon + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
    return { P, I };
  }
  const ell = (rx, ry, rz, seg = 1) => sphere(Math.round(22 * seg), Math.round(34 * seg), p => [p[0] * rx, p[1] * ry, p[2] * rz]);
  const ear = (w, h, d) => sphere(16, 24, p => { const k = 0.12 + 0.88 * Math.pow((1 - p[1]) / 2, 0.9); return [p[0] * w * k, p[1] * h, p[2] * d * k]; });
  function tube(pts, r0, r1, sides = 14) {
    const P = [], I = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const t = norm(sub(pts[Math.min(i + 1, n - 1)], pts[Math.max(i - 1, 0)]));
      let a = Math.abs(t[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]; const u = norm(cross(t, a)), v = cross(t, u);
      const r = r0 + (r1 - r0) * i / (n - 1);
      for (let j = 0; j <= sides; j++) { const g = j / sides * Math.PI * 2, c = Math.cos(g) * r, s = Math.sin(g) * r; P.push([pts[i][0] + u[0] * c + v[0] * s, pts[i][1] + u[1] * c + v[1] * s, pts[i][2] + u[2] * c + v[2] * s]); }
    }
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < sides; j++) { const a = i * (sides + 1) + j, b = a + sides + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
    return { P, I };
  }
  function torus(R, r, a = 40, b = 12) {
    const P = [], I = [];
    for (let i = 0; i <= a; i++) { const u = i / a * Math.PI * 2; for (let j = 0; j <= b; j++) { const v = j / b * Math.PI * 2; P.push([(R + r * Math.cos(v)) * Math.cos(u), r * Math.sin(v), (R + r * Math.cos(v)) * Math.sin(u)]); } }
    for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) { const p = i * (b + 1) + j, q = p + b + 1; I.push(p, q, p + 1, q, q + 1, p + 1); }
    return { P, I };
  }
  function normals(g) {
    const N = g.P.map(() => [0, 0, 0]);
    for (let i = 0; i < g.I.length; i += 3) {
      const [a, b, c] = [g.I[i], g.I[i + 1], g.I[i + 2]], n = cross(sub(g.P[b], g.P[a]), sub(g.P[c], g.P[a]));
      for (const k of [a, b, c]) { N[k][0] += n[0]; N[k][1] += n[1]; N[k][2] += n[2]; }
    }
    const W = {}; g.P.forEach((p, i) => { const k = p.map(x => Math.round(x * 1e4)).join(","); (W[k] = W[k] || []).push(i); });
    for (const k in W) { const s = [0, 0, 0]; W[k].forEach(i => { s[0] += N[i][0]; s[1] += N[i][1]; s[2] += N[i][2]; }); const u = norm(s); W[k].forEach(i => (N[i] = u)); }
    return N;
  }
  const bezier = (a, b, c, d, n) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1), u = 1 - t; return [0, 1, 2].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]); });

  /* ---------- shaders ---------- */
  const VS = `precision highp float;
attribute vec3 aPos, aNor, aPat;
uniform mat4 uProj, uView, uModel;
uniform vec4 uDent[4];
uniform vec3 uSquash;
uniform vec4 uRad;
uniform float uShell, uDentK, uLayer, uTime, uFaceK;
varying vec3 vN, vW, vPat;
void main() {
  // short fur on the face so the eyes, nose and cheeks stay clear
  float face = uFaceK * smoothstep(0.2, 0.4, aPat.z) * smoothstep(0.95, 1.08, aPat.y) * smoothstep(1.66, 1.5, aPat.y);
  float len = uShell * (1.0 - face * 0.72);
  vec4 w = uModel * vec4(aPos + aNor * len, 1.0);
  vec3 n = normalize(mat3(uModel) * aNor);
  if (uLayer > 0.0) {
    // comb: strands bend with gravity, more toward the tips, and sway a little
    vec3 down = vec3(0.0, -1.0, 0.0), tang = down - n * dot(down, n);
    float h = uLayer * uLayer;
    w.xyz += tang * len * 0.95 * h;
    w.xyz += vec3(sin(uTime * 1.7 + aPat.y * 7.0 + aPat.x * 3.0), 0.0, cos(uTime * 1.3 + aPat.x * 6.0)) * 0.005 * h;
  }
  vec3 dn = uRad.w > 0.5 ? normalize(w.xyz - uRad.xyz) : n;
  for (int i = 0; i < 4; i++) { vec3 d = w.xyz - uDent[i].xyz; w.xyz -= dn * uDent[i].w * exp(-dot(d, d) / 0.09) * 0.2 * uDentK; }
  w.xyz *= uSquash;
  vW = w.xyz; vN = n; vPat = aPat;
  gl_Position = uProj * uView * w;
}`;
  const FS = `precision highp float;
uniform vec3 uColor, uP1, uP2, uCam;
uniform float uCoat, uLayer, uFur, uGloss, uMode, uPatOn, uA2C, uDark;
varying vec3 vN, vW, vPat;
float h3(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float n3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fbm(vec3 p) { return n3(p) * 0.6 + n3(p * 2.1 + 7.0) * 0.3 + n3(p * 4.3 + 3.0) * 0.1; }
void main() {
  if (uMode > 0.5) { float r = length(vPat.xz); gl_FragColor = vec4(0.17, 0.2, 0.16, (1.0 - smoothstep(0.2, 1.0, r)) * 0.32); return; }
  float alpha = 1.0;
  if (uLayer > 0.0) {
    float d = n3(vPat * 210.0) * 0.55 + n3(vPat * 62.0 + 3.1) * 0.3 + n3(vPat * 17.0 + 9.7) * 0.15;
    float th = 0.1 + uLayer * 0.78;
    alpha = smoothstep(th - 0.07, th + 0.05, d);
    if (uA2C < 0.5) alpha = step(0.5, alpha);
    if (alpha < 0.03) discard;
  }
  vec3 col = uColor;
  if (uPatOn > 0.5) {
    vec3 p = vPat;
    float clean = smoothstep(0.24, 0.4, p.z) * smoothstep(1.5, 1.36, p.y) * step(0.95, p.y) + smoothstep(0.12, 0.3, p.z) * step(p.y, 0.98) * step(0.12, p.y);
    clean = clamp(clean, 0.0, 1.0);
    if (uCoat < 1.5) { // calico
      float a = smoothstep(0.58, 0.63, fbm(p * 2.3 + 1.7)), b = smoothstep(0.6, 0.65, fbm(p * 2.3 + 23.0));
      a *= 1.0 - clean; b *= 1.0 - clean; col = mix(col, uP1, a); col = mix(col, uP2, b * (1.0 - a));
    } else if (uCoat < 2.5) { // one-colour patches over the back and head
      float back = smoothstep(-0.1, 0.5, -p.z + p.y * 0.35);
      col = mix(col, uP1, smoothstep(0.55, 0.6, fbm(p * 2.0 + 5.0) * 0.75 + back * 0.4) * (1.0 - clean));
    } else if (uCoat < 3.5) { // tuxedo: dark coat, light bib, muzzle and paws
      float bib = smoothstep(0.18, 0.32, p.z) * smoothstep(1.25, 1.05, p.y) * step(0.2, p.y);
      float muz = smoothstep(0.3, 0.42, p.z) * smoothstep(1.34, 1.24, p.y) * step(0.98, p.y);
      float paws = smoothstep(0.16, 0.08, p.y) + (p.z > 0.25 && p.y < 0.24 ? 1.0 : 0.0);
      col = mix(uP1, col, clamp(bib + muz + paws, 0.0, 1.0));
    } else if (uCoat < 4.5) { // tabby stripes on the back, head and tail
      float s = sin(p.y * 24.0 + fbm(p * 3.0) * 4.0 + abs(p.x) * 7.0);
      float fh = step(1.42, p.y) * smoothstep(0.35, 0.5, sin(p.x * 34.0)) * step(abs(p.x), 0.2);
      col = mix(col, uP1, clamp(smoothstep(0.25, 0.6, s) + fh, 0.0, 1.0) * (1.0 - clean * 0.85) * 0.8);
    }
  }
  vec3 n = normalize(vN); vec3 v = normalize(uCam - vW); if (dot(n, v) < -0.2) n = -n;
  vec3 L = normalize(vec3(0.45, 1.0, 0.75));
  float wrap = max((dot(n, L) + 0.45) / 1.45, 0.0);
  vec3 hemi = mix(vec3(0.78, 0.74, 0.7), vec3(1.0, 0.98, 0.95), n.y * 0.5 + 0.5);
  float ao = uFur > 0.5 ? (uDark > 0.5 ? mix(0.88, 1.02, uLayer) : mix(0.7, 1.06, sqrt(uLayer))) : 1.0;
  if (uFur > 0.5 && uDark < 0.5) col = mix(col, min(col * 1.12 + 0.012, vec3(1.0)), uLayer * 0.6);
  vec3 c = col * (hemi * 0.5 + wrap * 0.6) * ao;
  float rim = pow(1.0 - max(dot(n, v), 0.0), 2.2);
  if (uDark > 0.5 && uFur > 0.5) {
    // black fur: deep colour with a cool, silky sheen that shows the shape instead of turning grey
    vec3 hv = normalize(L + v);
    c += pow(max(dot(n, hv), 0.0), 5.0) * (0.035 + 0.035 * uLayer) * vec3(0.72, 0.76, 0.86);
    c += rim * (0.04 + 0.04 * uLayer) * vec3(0.66, 0.7, 0.82);
  } else c += rim * (uFur > 0.5 ? (0.05 + 0.1 * uLayer) * (0.35 + col) : vec3(0.07));
  c += pow(max(dot(reflect(-L, n), v), 0.0), 60.0) * uGloss;
  gl_FragColor = vec4(c, alpha);
}`;

  function mount(host, look, api) {
    const cv = document.createElement("canvas"); cv.className = "cat3d-cv"; cv.setAttribute("aria-label", "เนโกะเซนเซ 3 มิติ แตะเพื่อจิ้ม กดค้างเพื่อบีบ ลากเพื่อหมุน");
    host.appendChild(cv);
    const gl = cv.getContext("webgl", { antialias: true, alpha: true, premultipliedAlpha: false });
    if (!gl) { cv.remove(); return null; }
    const mob = Math.min(window.innerWidth, window.innerHeight) < 700;
    /* quality steps: if the device can't keep ~45 fps, step down (fewer fur layers, fewer pixels) and remember it */
    const QL = mob ? [[14, 1.75], [10, 1.5], [7, 1.25], [5, 1]] : [[22, 2], [15, 1.5], [10, 1.25], [6, 1]];
    let qi = 0; try { qi = Math.min(QL.length - 1, Math.max(0, +localStorage.getItem("gen388:c3q") || 0)); } catch (e) {}
    let SHELLS = QL[qi][0];
    const perf = { n: 0, sum: 0, skip: 30 };
    function perfTick(ms) {
      if (ms > 250) { perf.skip = 10; return; } // tab switch or a pause, not a slow device
      if (perf.skip > 0) { perf.skip--; return; }
      perf.n++; perf.sum += ms;
      if (perf.n < 60) return;
      const avg = perf.sum / perf.n; perf.n = 0; perf.sum = 0;
      if (avg > 22 && qi < QL.length - 1) {
        qi++; SHELLS = QL[qi][0]; perf.skip = 30;
        try { localStorage.setItem("gen388:c3q", String(qi)); } catch (e) {}
        host.dispatchEvent(new CustomEvent("catquality", { detail: { level: qi, avg: Math.round(avg) } }));
      }
    }
    const A2C = !!(gl.getContextAttributes().antialias && gl.getParameter(gl.SAMPLES) > 1);
    const FURLEN = 0.06, furK = { body: 1, head: 0.85, haunch: 0.85, paw: 0.6, ear: 0.35, tail: 1.1, tailtip: 1.15 };
    const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    const A = { pos: gl.getAttribLocation(pr, "aPos"), nor: gl.getAttribLocation(pr, "aNor"), pat: gl.getAttribLocation(pr, "aPat") };
    const U = {}; ["uProj", "uView", "uModel", "uDent", "uSquash", "uRad", "uShell", "uDentK", "uTime", "uFaceK", "uA2C", "uDark", "uColor", "uP1", "uP2", "uCam", "uCoat", "uLayer", "uFur", "uGloss", "uMode", "uPatOn"].forEach(k => (U[k] = gl.getUniformLocation(pr, k)));

    /* ---------- the look ---------- */
    let L;
    function setLook(lk) {
      const fur = hex(lk.fur), coatId = lk.coat[0], dark = lk.dark;
      const coat = { calico: 1, ginger: 2, gray: 2, tux: 3, tabby: 4, plain: 0 }[coatId] || 0;
      let p1 = hex(lk.coat[1] || lk.fur), p2 = hex(lk.coat[2] || lk.coat[1] || lk.fur);
      if (coatId === "tabby" && dark) p1 = hex("#1E1916");
      if (coatId === "tabby" && !dark) p1 = hex(lk.coat[1]).map(c => c * 0.95);
      L = { fur: dark ? hex("#2A2422") : fur, dark, coat, p1, p2, collar: hex(lk.collar), bell: hex(lk.bell), ink: dark ? hex("#E9E1D6") : hex("#2B2622"), whisk: dark ? hex("#E9E1D6") : hex("#2B2622"), eye: dark ? hex("#E3B04B") : hex("#2B2622"), pupil: hex("#1E1916"), hat: lk.hat || "none", face: lk.face || "none", scope: lk.scope && lk.scope[0] ? [hex(lk.scope[0]), hex(lk.scope[1])] : null };
    }
    setLook(look);

    /* ---------- parts (rest transforms in cat space; y up, cat faces +z) ---------- */
    const parts = [];
    function part(name, g, o) {
      const N = normals(g), rest = o.rest || M.id(), pat = g.P.map(p => M.pt(o.patM || rest, p));
      const f = new Float32Array(g.P.length * 9);
      g.P.forEach((p, i) => { f.set(p, i * 9); f.set(N[i], i * 9 + 3); f.set(pat[i], i * 9 + 6); });
      const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, f, gl.STATIC_DRAW);
      const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(g.I), gl.STATIC_DRAW);
      const P = Object.assign({ name, vb, ib, n: g.I.length, rest, fur: false, pat: false, gloss: 0, col: () => L.fur }, o); parts.push(P); return P;
    }
    const HEAD = [0, 1.28, 0.06];
    // body & legs
    part("body", ell(0.6, 0.56, 0.56), { rest: M.tr(0, 0.56, -0.05), fur: true, pat: true, pick: [0.6, 0.56, 0.56] });
    [-1, 1].forEach(s => {
      part("haunch", ell(0.24, 0.22, 0.32), { rest: M.tr(s * 0.42, 0.22, -0.12), fur: true, pat: true });
      part("paw", ell(0.15, 0.12, 0.2), { rest: M.tr(s * 0.22, 0.1, 0.42), fur: true, pat: true, pick: [0.17, 0.14, 0.22], side: s });
    });
    const tailPts = bezier([0.05, 0.2, -0.55], [0.45, 0.05, -0.85], [0.75, 0.3, -0.55], [0.66, 0.78, -0.3], 22);
    const tail = part("tail", tube(tailPts, 0.1, 0.075), { rest: M.id(), fur: true, pat: true, pivot: [0.05, 0.2, -0.55], fluffy: true });
    part("tailtip", ell(0.075, 0.075, 0.075, 0.5), { rest: M.tr(...tailPts[21]), fur: true, pat: true, pivot: tail.pivot, fluffy: true });
    // head and its children
    const head = part("head", ell(0.56, 0.5, 0.5), { rest: M.tr(...HEAD), fur: true, pat: true, pick: [0.56, 0.5, 0.5] });
    const hk = (x, y, z, r = M.id()) => { const local = M.mul(M.tr(x, y, z), r); return { local, parent: head, patM: M.mul(M.tr(...HEAD), local) }; };
    [-1, 1].forEach(s => {
      const r = M.mul(M.rz(-s * 0.32), M.rx(-0.08));
      part("ear", ear(0.2, 0.24, 0.12), Object.assign(hk(s * 0.3, 0.42, -0.02, r), { fur: true, pat: true, side: s }));
      part("earin", ear(0.12, 0.16, 0.05), Object.assign(hk(s * 0.29, 0.39, 0.05, r), { col: () => hex("#F4A7B1"), side: s }));
      part("eye", ell(0.08, 0.098, 0.045, 0.5), Object.assign(hk(s * 0.2, 0.04, 0.462, M.ry(s * 0.35)), { col: () => L.eye, gloss: 0.9, eye: 1, side: s }));
      part("pupil", ell(0.045, 0.076, 0.026, 0.4), Object.assign(hk(s * 0.2, 0.03, 0.487, M.ry(s * 0.35)), { col: () => L.pupil, gloss: 0.6, eye: 2, side: s }));
      part("shine", ell(0.025, 0.025, 0.012, 0.3), Object.assign(hk(s * 0.2 + 0.028, 0.085, 0.516, M.ry(s * 0.35)), { col: () => [1, 1, 1], eye: 2, side: s }));
      part("blush", ell(0.085, 0.045, 0.02, 0.4), Object.assign(hk(s * 0.31, -0.11, 0.395, M.ry(s * 0.6)), { col: () => hex("#F4A7B1") }));
      for (const k of [0, 1]) part("whisker", ell(0.2, 0.008, 0.008, 0.4), Object.assign(hk(s * 0.52, -0.06 - k * 0.06, 0.24, M.mul(M.ry(s * 0.5), M.rz(s * (k ? -0.12 : 0.06)))), { col: () => L.whisk }));
      part("mouth", ell(0.045, 0.01, 0.01, 0.3), Object.assign(hk(s * 0.04, -0.14, 0.488, M.rz(s * -0.5)), { col: () => L.ink }));
    });
    part("omouth", ell(0.06, 0.055, 0.025, 0.4), Object.assign(hk(0, -0.175, 0.465), { col: () => hex("#9A3B4A") }));
    part("nose", ell(0.045, 0.03, 0.03, 0.4), Object.assign(hk(0, -0.08, 0.5), { col: () => hex("#E07A86"), gloss: 0.3 }));
    /* ---------- dress-up items: hats, face items, stethoscope; each part shows only when the look has it ---------- */
    const dome = (rx, ry, rz) => sphere(16, 30, p => [p[0] * rx, Math.max(p[1], 0) * ry, p[2] * rz]);
    const box = (x, y, z) => sphere(14, 24, p => p.map((v, i) => Math.sign(v) * Math.pow(Math.abs(v), 0.3) * [x, y, z][i]));
    function ring(rx, rz, r, a = 48, b = 10) {
      const P = [], I = [];
      for (let i = 0; i <= a; i++) { const u = i / a * Math.PI * 2; for (let j = 0; j <= b; j++) { const v = j / b * Math.PI * 2; P.push([(rx + r * Math.cos(v)) * Math.cos(u), r * Math.sin(v), (rz + r * Math.cos(v)) * Math.sin(u)]); } }
      for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) { const q = i * (b + 1) + j, w = q + b + 1; I.push(q, w, q + 1, w, w + 1, q + 1); }
      return { P, I };
    }
    const C = h => () => hex(h);
    const acc = (tag, g, at, o) => part("acc", g, Object.assign(at, { acc: tag }, o));
    const UP = M.rx(Math.PI / 2); // turns a ring from lying flat to facing forward
    // crown
    acc("hat:crown", ring(0.29, 0.29, 0.04), hk(0, 0.47, 0), { col: C("#D9A520"), gloss: 0.8 });
    for (let k = 0; k < 5; k++) {
      const a = k / 5 * Math.PI * 2, x = Math.sin(a) * 0.29, z = Math.cos(a) * 0.29;
      acc("hat:crown", ear(0.075, 0.11, 0.075), hk(x, 0.58, z), { col: C("#F0C24A"), gloss: 0.8 });
      acc("hat:crown", ell(0.03, 0.03, 0.03, 0.4), hk(x, 0.69, z), { col: C(k ? "#FFFDF8" : "#C8402F"), gloss: 0.6 });
    }
    [[-0.11, "#2C6E7A"], [0, "#C8402F"], [0.11, "#2C6E7A"]].forEach(([x, c]) => acc("hat:crown", ell(0.026, 0.026, 0.015, 0.4), hk(x, 0.47, Math.sqrt(0.29 * 0.29 - x * x) + 0.04), { col: C(c), gloss: 0.9 }));
    // knitted beanie in the collar colour (ears poke out), white pompom
    acc("hat:beanie", dome(0.58, 0.44, 0.56), hk(0, 0.2, 0.01), { col: () => L.collar });
    acc("hat:beanie", ring(0.585, 0.565, 0.06), hk(0, 0.21, 0.01), { col: () => L.collar.map(c => c * 0.82) });
    acc("hat:beanie", ell(0.085, 0.085, 0.085, 0.5), hk(0, 0.67, 0), { col: C("#FFFDF8"), fur: true });
    // Christmas hat
    const santa = bezier([0, 0.2, 0], [0, 0.62, -0.02], [0.12, 0.86, -0.12], [0.42, 0.78, -0.28], 18);
    acc("hat:santa", tube(santa, 0.55, 0.035, 22), hk(0, 0, 0.01), { col: C("#C8402F") });
    acc("hat:santa", ring(0.6, 0.58, 0.075), hk(0, 0.21, 0.01), { col: C("#FFFDF8"), fur: true });
    acc("hat:santa", ell(0.08, 0.08, 0.08, 0.5), hk(...santa[17]), { col: C("#FFFDF8"), fur: true });
    // graduation cap
    acc("hat:cap", dome(0.47, 0.22, 0.45), hk(0, 0.36, 0), { col: C("#2B2622") });
    acc("hat:cap", box(0.37, 0.022, 0.37), hk(0, 0.58, 0, M.ry(Math.PI / 4)), { col: C("#2B2622"), gloss: 0.15 });
    acc("hat:cap", ell(0.03, 0.02, 0.03, 0.4), hk(0, 0.61, 0), { col: C("#E9B949"), gloss: 0.6 });
    acc("hat:cap", tube([[0, 0.61, 0], [0.17, 0.615, 0.15], [0.33, 0.6, 0.27], [0.35, 0.5, 0.29], [0.35, 0.42, 0.29]], 0.012, 0.012, 8), hk(0, 0, 0), { col: C("#E9B949") });
    acc("hat:cap", ell(0.032, 0.07, 0.032, 0.4), hk(0.35, 0.38, 0.29), { col: C("#E9B949") });
    // bow in the collar colour
    acc("hat:bow", ear(0.13, 0.15, 0.07), hk(0.15, 0.45, 0.2, M.mul(M.rz(-0.35), M.rz(-Math.PI / 2))), { col: () => L.collar, gloss: 0.3 });
    acc("hat:bow", ear(0.13, 0.15, 0.07), hk(0.43, 0.35, 0.2, M.mul(M.rz(-0.35), M.rz(Math.PI / 2))), { col: () => L.collar, gloss: 0.3 });
    acc("hat:bow", ell(0.055, 0.055, 0.05, 0.4), hk(0.29, 0.4, 0.22), { col: () => L.collar.map(c => c * 0.85), gloss: 0.3 });
    // sakura flower
    for (let k = 0; k < 5; k++) acc("hat:sakura", ell(0.05, 0.08, 0.014, 0.4), hk(-0.27, 0.43, 0.27, chain(M.ry(-0.45), M.rx(-0.55), M.rz(k / 5 * Math.PI * 2), M.tr(0, 0.07, 0))), { col: C("#F5B9C6") });
    acc("hat:sakura", ell(0.032, 0.032, 0.02, 0.4), hk(-0.27, 0.43, 0.27, M.mul(M.ry(-0.45), M.rx(-0.55))), { col: C("#E9B949") });
    // leaf on the head
    acc("hat:leaf", ell(0.22, 0.018, 0.1, 0.5), hk(0.1, 0.57, 0.02, chain(M.ry(0.6), M.rz(-0.3))), { col: C("#7FB069") });
    acc("hat:leaf", tube([[-0.14, 0.52, -0.04], [-0.12, 0.56, -0.03], [-0.08, 0.58, -0.02]], 0.014, 0.011, 6), hk(0, 0, 0), { col: C("#5E8A4C") });
    // doctor's head mirror
    acc("hat:mirror", ring(0.585, 0.555, 0.025), hk(0, 0.2, 0), { col: C("#5A504A") });
    acc("hat:mirror", ell(0.12, 0.12, 0.022, 0.5), hk(0, 0.31, 0.53, M.rx(-0.35)), { col: C("#DDE7EE"), gloss: 1.1 });
    acc("hat:mirror", ring(0.12, 0.12, 0.016), hk(0, 0.31, 0.53, M.mul(M.rx(-0.35), UP)), { col: C("#5A504A"), gloss: 0.4 });
    acc("hat:mirror", ell(0.025, 0.025, 0.01, 0.3), hk(0, 0.31, 0.553, M.rx(-0.35)), { col: C("#5A504A") });
    // hachimaki headband (必勝)
    acc("hat:hachi", ring(0.59, 0.56, 0.045), hk(0, 0.16, 0), { col: C("#FFFDF8") });
    acc("hat:hachi", ell(0.055, 0.055, 0.014, 0.4), hk(0, 0.17, 0.605), { col: C("#C8402F") });
    [-1, 1].forEach(s => acc("hat:hachi", ell(0.1, 0.03, 0.02, 0.4), hk(s * 0.1, 0.1, -0.6, M.rz(s * 0.7)), { col: C("#C8402F") }));
    // face items
    const temples = (tag, col) => [-1, 1].forEach(s => acc(tag, tube([[s * 0.3, 0.06, 0.52], [s * 0.45, 0.08, 0.38], [s * 0.53, 0.1, 0.12]], 0.012, 0.012, 6), hk(0, 0, 0), { col }));
    [-1, 1].forEach(s => acc("face:glasses", ring(0.1, 0.1, 0.014, 36, 8), hk(s * 0.2, 0.04, 0.555, M.mul(M.ry(s * 0.3), UP)), { col: C("#7A5230"), gloss: 0.3 }));
    acc("face:glasses", tube([[-0.11, 0.07, 0.6], [0, 0.095, 0.625], [0.11, 0.07, 0.6]], 0.012, 0.012, 6), hk(0, 0, 0), { col: C("#7A5230") });
    temples("face:glasses", C("#7A5230"));
    [-1, 1].forEach(s => acc("face:sun", box(0.11, 0.075, 0.018), hk(s * 0.2, 0.04, 0.565, M.ry(s * 0.3)), { col: C("#1E1916"), gloss: 1.1 }));
    acc("face:sun", tube([[-0.1, 0.07, 0.6], [0, 0.085, 0.62], [0.1, 0.07, 0.6]], 0.014, 0.014, 6), hk(0, 0, 0), { col: C("#2B2622") });
    temples("face:sun", C("#2B2622"));
    acc("face:mask", box(0.25, 0.13, 0.1), hk(0, -0.16, 0.42), { col: C("#DDEFF1") });
    [0.02, -0.04].forEach(y => acc("face:mask", tube([[-0.2, -0.16 + y, 0.515], [0, -0.165 + y, 0.535], [0.2, -0.16 + y, 0.515]], 0.007, 0.007, 6), hk(0, 0, 0), { col: C("#9FC9CF") }));
    [-1, 1].forEach(s => acc("face:mask", tube([[s * 0.27, -0.12, 0.42], [s * 0.45, -0.02, 0.3], [s * 0.52, 0.12, 0.08]], 0.01, 0.01, 6), hk(0, 0, 0), { col: C("#9FC9CF") }));
    [0.5, -0.5].forEach(r => acc("face:plaster", box(0.12, 0.035, 0.012), hk(-0.27, -0.06, 0.475, chain(M.ry(-0.5), M.rz(r))), { col: C("#F2C9A0") }));
    // stethoscope hanging around the neck
    [-1, 1].forEach(s => part("acc", tube(bezier([s * 0.46, 0.96, 0.1], [s * 0.58, 0.74, 0.52], [s * 0.3, 0.58, 0.72], [s * 0.05, 0.48, 0.71], 16), 0.03, 0.03, 10), { acc: "scope", col: () => L.scope ? L.scope[0] : [0, 0, 0], gloss: 0.35 }));
    part("acc", ell(0.085, 0.085, 0.035, 0.5), { rest: M.mul(M.tr(0, 0.46, 0.73), M.rx(-0.25)), acc: "scope", col: () => L.scope ? L.scope[1] : [0, 0, 0], gloss: 0.6 });
    part("acc", ring(0.085, 0.085, 0.018, 30, 8), { rest: chain(M.tr(0, 0.46, 0.73), M.rx(-0.25), UP), acc: "scope", col: C("#C9CDD3"), gloss: 1 });
    const accOn = t => { const [k, v] = t.split(":"); return k === "scope" ? !!L.scope : L[k] === v; };

    // collar + bell
    part("collar", torus(0.47, 0.055), { rest: M.mul(M.tr(0, 0.9, 0.0), M.rx(-0.16)), col: () => L.collar, gloss: 0.25, radC: [0, 0.9, 0] });
    part("bell", ell(0.075, 0.075, 0.075, 0.5), { rest: M.tr(0, 0.86, 0.42), col: () => L.bell, gloss: 1.2, swing: true });
    // soft shadow disc
    const sg = { P: [], I: [] }; for (let i = 0; i <= 32; i++) { const a = i / 32 * Math.PI * 2; sg.P.push([Math.cos(a), 0, Math.sin(a)]); } sg.P.push([0, 0, 0]); for (let i = 0; i < 32; i++) sg.I.push(33, i + 1, i);
    const shadow = part("shadow", sg, { rest: M.mul(M.tr(0, 0.003, -0.05), M.sc(1.05, 1, 0.95)), patM: M.id(), shadow: true });

    /* ---------- state ---------- */
    const S = {
      yaw: 0.5, pitch: 0.16, dist: 4.6, t: 0, blink: 0, nextBlink: 2, tilt: 0, tiltV: 0, earT: [0, 0], sq: 1, sqx: 1, sqV: 0, hold: null, mood: 0, bob: 0, bobV: 0,
      face: "open", faceT: 0, mouth: 0, mouthT: 0, blush: 1, earBack: 0, pawA: [0, 0], lift: 0, liftV: 0, turn: 0, turnT: 0,
      grumpy: 0, pokes: [], idle: 0, sleeping: false, zzz: 0, fluff: 1
    };
    const dents = [0, 1, 2, 3].map(() => ({ p: [0, -9, 0], s: 0, v: 0, hold: false }));
    let di = 0;
    const wrapA = a => Math.atan2(Math.sin(a), Math.cos(a));

    function camPos() { const c = Math.cos(S.pitch); return [Math.sin(S.yaw) * c * S.dist, 0.78 + Math.sin(S.pitch) * S.dist, Math.cos(S.yaw) * c * S.dist]; }
    let ROOT = M.id();
    function matOf(P, T) {
      if (P.parent) return M.mul(matOf(P.parent, T), P.local);
      let m;
      if (P.name === "head") m = chain(M.tr(...HEAD), M.tr(0, T.bob, 0), M.ry(T.hy), M.rz(T.tilt), M.rx(T.hx));
      else if (P.pivot) { const v = P.pivot; m = chain(M.tr(...v), M.ry(T.tail), M.rz(T.tail * 0.4), M.tr(-v[0], -v[1], -v[2]), P.rest); }
      else if (P.name === "body") m = M.mul(P.rest, M.sc(1 + T.breath * 0.5, 1 + T.breath, 1 + T.breath * 0.5));
      else if (P.name === "paw") { const a = S.pawA[P.side < 0 ? 0 : 1], w = a * (0.75 + 0.25 * Math.sin(S.t * 16)); m = chain(M.tr(0, w * 0.3, w * 0.06), P.rest, M.rx(-w * 1.1)); }
      else if (P.swing) m = chain(M.tr(0, 0.86, 0.48), M.rx(T.bell), M.tr(0, -0.08, 0.05));
      else m = P.rest;
      return M.mul(ROOT, m);
    }

    /* ---------- picking: ray against the body, head and paws as ellipsoids ---------- */
    let proj = M.id(), view = M.id(), cam = [0, 0, 5];
    function pick(px, py) {
      const r = cv.getBoundingClientRect(), x = (px - r.left) / r.width * 2 - 1, y = 1 - (py - r.top) / r.height * 2;
      const f = 1 / proj[5], asp = proj[5] / proj[0];
      const dirV = norm([x * f * asp, y * f, -1]);
      const dir = norm([0, 4, 8].map(k => view[k] * dirV[0] + view[k + 1] * dirV[1] + view[k + 2] * dirV[2])); // camera -> world (transpose of the view rotation)
      let best = null;
      for (const P of parts) {
        if (!P.pick) continue;
        const m = matOf(P, T0), c = [m[12] * S.sqx, m[13] * S.sq, m[14] * S.sqx], R = [P.pick[0] * S.sqx, P.pick[1] * S.sq, P.pick[2] * S.sqx];
        const o = [(cam[0] - c[0]) / R[0], (cam[1] - c[1]) / R[1], (cam[2] - c[2]) / R[2]], d = [dir[0] / R[0], dir[1] / R[1], dir[2] / R[2]];
        const a = dot(d, d), b = 2 * dot(o, d), k = dot(o, o) - 1, D = b * b - 4 * a * k; if (D < 0) continue;
        const t = (-b - Math.sqrt(D)) / (2 * a); if (t > 0 && (!best || t < best.t)) best = { t, P };
      }
      if (!best) return null;
      return { part: best.P.name, side: best.P.side, p: [cam[0] + dir[0] * best.t, cam[1] + dir[1] * best.t, cam[2] + dir[2] * best.t] };
    }

    /* ---------- voice: a synthesized meow / mew / purr / huff, only when the site's sound is on ---------- */
    const soundOn = api && api.sound ? api.sound : () => true;
    let AC = null;
    function voice(kind) {
      if (!soundOn()) return;
      try {
        AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume();
        const t = AC.currentTime + 0.01, out = AC.createGain(); out.connect(AC.destination);
        if (kind === "purr") {
          const o = AC.createOscillator(), lfo = AC.createOscillator(), lg = AC.createGain(); o.type = "triangle"; o.frequency.value = 52; lfo.frequency.value = 23; lg.gain.value = 0.05;
          out.gain.setValueAtTime(0, t); out.gain.linearRampToValueAtTime(0.06, t + 0.1); out.gain.linearRampToValueAtTime(0.0001, t + 0.9);
          lfo.connect(lg); lg.connect(out.gain); o.connect(out); o.start(t); lfo.start(t); o.stop(t + 1); lfo.stop(t + 1); return;
        }
        if (kind === "huff") {
          const b = AC.createBuffer(1, AC.sampleRate * 0.35, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
          const n = AC.createBufferSource(), bp = AC.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 2600; bp.Q.value = 0.8; n.buffer = b;
          out.gain.value = 0.09; n.connect(bp); bp.connect(out); n.start(t); return;
        }
        const P = kind === "mew" ? [760, 1040, 820, 0.24] : kind === "mrr" ? [430, 560, 470, 0.32] : [560, 880, 560, 0.42];
        const o = AC.createOscillator(), lp = AC.createBiquadFilter(), vib = AC.createOscillator(), vg = AC.createGain();
        o.type = "sawtooth"; lp.type = "lowpass"; lp.Q.value = 7; vib.frequency.value = 7; vg.gain.value = 12;
        o.frequency.setValueAtTime(P[0], t); o.frequency.linearRampToValueAtTime(P[1], t + P[3] * 0.35); o.frequency.linearRampToValueAtTime(P[2], t + P[3]);
        lp.frequency.setValueAtTime(900, t); lp.frequency.linearRampToValueAtTime(2200, t + P[3] * 0.35); lp.frequency.linearRampToValueAtTime(1000, t + P[3]);
        out.gain.setValueAtTime(0, t); out.gain.linearRampToValueAtTime(0.1, t + 0.04); out.gain.setValueAtTime(0.1, t + P[3] * 0.6); out.gain.exponentialRampToValueAtTime(0.0001, t + P[3] + 0.05);
        vib.connect(vg); vg.connect(o.frequency); o.connect(lp); lp.connect(out); o.start(t); vib.start(t); o.stop(t + P[3] + 0.1); vib.stop(t + P[3] + 0.1);
      } catch (e) {}
    }

    /* ---------- emote bubbles over the head ---------- */
    const fx = document.createElement("div"); fx.className = "cat3d-fx"; fx.setAttribute("aria-live", "polite");
    fx.style.cssText = "position:absolute;inset:0;pointer-events:none;overflow:hidden";
    host.appendChild(fx);
    function toScreen(p) {
      const v = M.pt(view, p), c = [proj[0] * v[0], proj[5] * v[1], -v[2]];
      return [(c[0] / c[2] * 0.5 + 0.5) * cv.clientWidth, (0.5 - c[1] / c[2] * 0.5) * cv.clientHeight];
    }
    function emote(text, o = {}) {
      const top = M.pt(matOf(head, T0), [0, 0.62, 0]), [x, y] = toScreen([top[0] * S.sqx, top[1] * S.sq, top[2] * S.sqx]);
      const e = document.createElement("span"), heart = o.heart;
      e.textContent = text;
      e.style.cssText = `position:absolute;left:${Math.min(cv.clientWidth - 60, Math.max(60, x + (o.dx || 0)))}px;top:${Math.max(heart ? 84 : 100, y + (o.dy || 0))}px;transform:translate(-50%,-100%);white-space:nowrap;font-weight:800;line-height:1;
        font-size:${heart ? 26 : o.small ? 15 : 18}px;color:${heart ? "#F28AA0" : o.mad ? "#C8402F" : "#2B2622"};${heart ? "" : "background:#FFFDF8;padding:6px 11px;border-radius:14px;box-shadow:0 3px 10px rgba(43,38,34,.14);border:1.5px solid #EADFCB"}`;
      while (fx.children.length >= 3) fx.firstChild.remove(); // never more than 3 bubbles at once
      fx.appendChild(e);
      const rise = reduce ? 18 : 46;
      const an = e.animate([{ opacity: 0, transform: "translate(-50%,-80%) scale(.7)" }, { opacity: 1, transform: "translate(-50%,-100%) scale(1.05)", offset: 0.18 }, { opacity: 1, transform: `translate(-50%,calc(-100% - ${rise * 0.6}px)) scale(1)`, offset: 0.7 }, { opacity: 0, transform: `translate(-50%,calc(-100% - ${rise}px)) scale(.95)` }], { duration: o.ms || 1300, easing: "ease-out" });
      an.onfinish = () => e.remove();
    }
    const pickOne = a => a[Math.floor(Math.random() * a.length)];
    function setFace(f, dur) { S.face = f; S.faceT = dur == null ? Infinity : S.t + dur; }
    function hop(v) { if (S.lift < 0.02) S.liftV = reduce ? v * 0.45 : v; }

    /* ---------- reactions ---------- */
    function poke(h, hold) {
      const d = dents[di++ % 4]; d.p = h.p.map((v, i) => v / (i === 1 ? S.sq : S.sqx)); d.hold = hold; d.v += reduce ? 5 : 11;
      S.idle = 0; S.mood = Math.min(1, S.mood + 0.08);
      host.dispatchEvent(new CustomEvent("catpoke", { detail: { part: h.part, hold } }));
      if (S.sleeping) { S.sleeping = false; setFace("wide", 1); S.mouthT = 0.6; hop(2.2); emote("เอ๊ะ! ตื่นแล้วๆ"); voice("mew"); return; }
      if (S.grumpy) { S.tiltV += (Math.random() < 0.5 ? -1 : 1) * 4; emote(pickOne(["ฮึ่ม!", "ไม่คุยด้วย", "💢"]), { mad: true, small: true }); voice("huff"); return; }
      S.pokes = S.pokes.filter(x => S.t - x < 4); S.pokes.push(S.t);
      if (S.pokes.length >= 7 && !hold) {
        S.pokes = []; S.grumpy = S.t + 4.5; S.turnT = S.yaw + Math.PI * 0.85; setFace("grumpy");
        emote("💢 งอนแล้วนะ!", { mad: true }); voice("huff"); return;
      }
      if (hold) { setFace("squint"); emote("อึ๊บ…", { small: true }); voice("mrr"); return; }
      if (h.part === "head") {
        S.tiltV += (h.p[0] > 0 ? -1 : 1) * 5; S.earT = [1, 1]; setFace("happy", 1.5);
        emote("♥", { heart: true, dx: -18 }); setTimeout(() => alive && emote("♥", { heart: true, dx: 20, dy: -10 }), 180);
        if (Math.random() < 0.5) setTimeout(() => alive && emote(pickOne(["ชอบๆ", "ครืดๆ", "ลูบอีก~"]), { small: true, dy: -30 }), 350);
        voice("purr");
      } else if (h.part === "paw") {
        S.pawA[h.side < 0 ? 0 : 1] = 1; setFace("happy", 1); S.mouthT = 0.5;
        emote(pickOne(["แปะมือ!", "เมี้ยว~", "ไฮไฟว์!"])); voice("mew");
      } else {
        setFace("wide", 0.9); S.mouthT = 0.7; hop(2.6); S.earT = [1, 1];
        emote(pickOne(["เมี้ยว!", "ตกใจหมด!", "!"])); voice("meow");
      }
    }
    function release() {
      dents.forEach(d => (d.hold = false)); S.hold = null; S.sqV += 2.2; S.idle = 0;
      if (!S.grumpy && !S.sleeping) { setFace("wide", 0.6); S.mouthT = 0.4; hop(1.8); emote("ปุ้ง!"); voice("mew"); }
    }

    /* ---------- input: tap = poke, hold = squeeze, drag = orbit, wheel/pinch = zoom ---------- */
    const ptrs = new Map(); let g = null;
    cv.addEventListener("pointerdown", e => {
      try { cv.setPointerCapture(e.pointerId); } catch (x) {} ptrs.set(e.pointerId, [e.clientX, e.clientY]);
      if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; if (g) clearTimeout(g.timer); g = { pinch: Math.hypot(a[0] - b[0], a[1] - b[1]), dist: S.dist }; return; }
      const h = pick(e.clientX, e.clientY);
      g = { x: e.clientX, y: e.clientY, t: performance.now(), moved: false, h, yaw: S.yaw, pitch: S.pitch };
      if (h) g.timer = setTimeout(() => { if (g && !g.moved) { g.held = true; S.hold = h; poke(h, true); } }, 320);
    });
    cv.addEventListener("pointermove", e => {
      if (!ptrs.has(e.pointerId) || !g) return; ptrs.set(e.pointerId, [e.clientX, e.clientY]);
      if (ptrs.size === 2 && g.pinch) { const [a, b] = [...ptrs.values()]; S.dist = Math.min(7, Math.max(3, g.dist * g.pinch / Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1])))); return; }
      const dx = e.clientX - g.x, dy = e.clientY - g.y;
      if (!g.moved && Math.hypot(dx, dy) > 7 && !g.held) { g.moved = true; clearTimeout(g.timer); }
      if (g.moved) { S.yaw = g.yaw - dx * 0.011; S.pitch = Math.min(0.9, Math.max(-0.05, g.pitch + dy * 0.008)); }
    });
    const up = e => {
      ptrs.delete(e.pointerId); if (!g) return; clearTimeout(g.timer);
      if (!g.moved && !g.held && g.h && !g.pinch) poke(g.h, false);
      if (g.held) release();
      if (!ptrs.size) g = null;
    };
    cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    cv.addEventListener("wheel", e => { e.preventDefault(); S.dist = Math.min(7, Math.max(3, S.dist + e.deltaY * 0.004)); }, { passive: false });
    cv.addEventListener("keydown", e => {
      if (e.key === "ArrowLeft") S.yaw -= 0.2; else if (e.key === "ArrowRight") S.yaw += 0.2;
      else if (e.key === " " || e.key === "Enter") { e.preventDefault(); poke({ part: "head", p: M.pt(ROOT, [0, 1.5, 0.5]) }, false); }
      else if (e.key === "b" || e.key === "B") poke({ part: "body", p: M.pt(ROOT, [0, 0.6, 0.5]) }, false);
    });
    cv.tabIndex = 0;

    /* ---------- draw ---------- */
    let T0 = { hy: 0, hx: 0, tilt: 0, tail: 0, breath: 0, bob: 0, bell: 0 };
    function bind(P) {
      gl.bindBuffer(gl.ARRAY_BUFFER, P.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, P.ib);
      gl.vertexAttribPointer(A.pos, 3, gl.FLOAT, false, 36, 0); gl.vertexAttribPointer(A.nor, 3, gl.FLOAT, false, 36, 12); gl.vertexAttribPointer(A.pat, 3, gl.FLOAT, false, 36, 24);
    }
    [A.pos, A.nor, A.pat].forEach(a => gl.enableVertexAttribArray(a));
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);

    function resize() {
      const d = Math.min(window.devicePixelRatio || 1, QL[qi][1]), w = Math.round(cv.clientWidth * d), h = Math.round(cv.clientHeight * d);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    }
    // the face: eyes, pupils and shines change shape with the expression
    function faceMat(P, m) {
      const f = S.face, s = P.side;
      if (P.eye === 2 && (f === "happy" || f === "squint" || f === "sleep")) return null;
      if (P.eye === 1) {
        if (f === "happy") return chain(m, M.tr(0, 0.02, 0.01), M.rz(s * 0.18), M.sc(1.15, 0.17, 1));
        if (f === "squint") return chain(m, M.rz(s * 0.55), M.sc(1.15, 0.16, 1));
        if (f === "sleep") return chain(m, M.tr(0, -0.03, 0), M.sc(1.05, 0.1, 1));
        if (f === "grumpy") return chain(m, M.tr(0, -0.02, 0), M.rz(-s * 0.22), M.sc(1.05, 0.5, 1));
      }
      if (f === "grumpy" && P.eye === 2) return chain(m, M.tr(0, -0.03, 0), M.sc(1, 0.5, 1));
      if (f === "wide") m = M.mul(m, M.sc(1.22, 1.22, 1.1));
      if (S.blink > 0 && (f === "open" || f === "wide")) m = M.mul(m, M.sc(1, 1 - Math.sin(S.blink * Math.PI) * 0.9, 1));
      return m;
    }
    let last = performance.now(), raf = 0, alive = true;
    function frame(now) {
      if (!alive) return;
      if (!cv.isConnected) { raf = requestAnimationFrame(frame); return; }
      perfTick(now - last); const dt = Math.min(0.05, (now - last) / 1000); last = now; S.t += dt;
      // springs
      dents.forEach(d => { const k = 170, c = 10, tgt = d.hold ? 1.4 : 0; d.v += (k * (tgt - d.s) - c * d.v) * dt; d.s += d.v * dt; });
      const sqT = S.hold ? (reduce ? 0.93 : 0.82) : 1; S.sqV += (140 * (sqT - S.sq) - 9 * S.sqV) * dt; S.sq += S.sqV * dt; S.sqx = 1 / Math.sqrt(Math.max(0.5, S.sq));
      S.tiltV += (-60 * S.tilt - 6 * S.tiltV) * dt; S.tilt += S.tiltV * dt * 0.1;
      S.bobV += (-120 * S.bob - 8 * S.bobV) * dt; S.bob += S.bobV * dt * 0.05;
      // hop with a squashy landing
      if (S.lift > 0 || S.liftV > 0) { S.liftV -= 11 * dt; S.lift += S.liftV * dt; if (S.lift <= 0) { S.lift = 0; S.sqV -= Math.min(2.6, -S.liftV * 0.7); S.liftV = 0; } }
      // moods
      if (S.grumpy && S.t > S.grumpy) { S.grumpy = 0; S.turnT = 0; setFace("happy", 1.3); emote("หายงอนแล้ว~"); voice("mrr"); }
      if (S.faceT < S.t && !S.hold && !S.grumpy && !S.sleeping) setFace("open");
      S.idle += dt;
      if (S.idle > 25 && !S.sleeping && !S.grumpy && !S.hold) { S.sleeping = true; setFace("sleep"); S.zzz = S.t + 0.5; }
      if (S.sleeping && S.t > S.zzz) { S.zzz = S.t + 2.8; emote("Zzz", { small: true, dx: 30 }); }
      S.turn += wrapA(S.turnT - S.turn) * Math.min(1, dt * 5);
      S.earBack += ((S.grumpy ? 1 : 0) - S.earBack) * Math.min(1, dt * 8);
      S.fluff += ((S.grumpy ? 2.6 : 1) - S.fluff) * Math.min(1, dt * 6);
      S.blush += ((S.face === "happy" || S.face === "squint" ? 1.55 : 1) - S.blush) * Math.min(1, dt * 8);
      S.mouthT = Math.max(0, S.mouthT - dt); S.mouth += ((S.mouthT > 0 ? 1 : 0) - S.mouth) * Math.min(1, dt * 14);
      S.pawA = S.pawA.map(a => Math.max(0, a - dt * 0.9));
      if (S.t > S.nextBlink) { S.blink = 1; S.nextBlink = S.t + 2.5 + Math.random() * 3; }
      S.blink = Math.max(0, S.blink - dt * 7);
      S.mood = Math.max(0, S.mood - dt * 0.05);
      ROOT = chain(M.tr(0, S.lift, 0), M.ry(S.turn));
      const camYaw = wrapA(S.yaw - S.turn), sleepy = S.sleeping ? 1 : 0;
      T0 = {
        hy: S.grumpy ? -0.35 + Math.sin(S.t * 3) * 0.04 : Math.max(-0.6, Math.min(0.6, camYaw * 0.45)) * (1 - sleepy) + Math.sin(S.t * 0.7) * 0.05,
        hx: -S.pitch * 0.25 * (1 - sleepy) + sleepy * 0.22 + Math.sin(S.t * 1.1) * 0.02,
        tilt: S.tilt + Math.sin(S.t * 0.9) * 0.04 + sleepy * 0.12, tail: S.grumpy ? Math.sin(S.t * 9) * 0.35 : Math.sin(S.t * (1.6 + S.mood * 2) * (sleepy ? 0.3 : 1)) * (0.22 + S.mood * 0.2) * (sleepy ? 0.4 : 1),
        breath: Math.sin(S.t * (sleepy ? 1.2 : 2.2)) * (sleepy ? 0.022 : 0.012), bob: S.bob, bell: Math.sin(S.t * 2.2 + 1) * 0.12 + S.tilt * 0.6 + S.liftV * 0.05
      };
      resize();
      gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      cam = camPos(); proj = M.persp(0.62, cv.width / Math.max(1, cv.height), 0.1, 40); view = M.look(cam, [0, 0.78, 0], [0, 1, 0]);
      gl.uniformMatrix4fv(U.uProj, false, proj); gl.uniformMatrix4fv(U.uView, false, view); gl.uniform3fv(U.uCam, cam);
      gl.uniform4fv(U.uDent, dents.flatMap(d => [...d.p, d.s]));
      gl.uniform3fv(U.uP1, L.p1); gl.uniform3fv(U.uP2, L.p2); gl.uniform1f(U.uCoat, L.coat); gl.uniform1f(U.uTime, reduce ? 0 : S.t); gl.uniform1f(U.uA2C, A2C ? 1 : 0); gl.uniform1f(U.uDark, L.dark ? 1 : 0);
      // shadow first, blended, no depth write; it shrinks while the cat is in the air
      const sh = Math.max(0.55, 1 - S.lift * 0.9);
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.uniform1f(U.uDentK, 1); gl.uniform4fv(U.uRad, [0, 0, 0, 0]);
      bind(shadow); gl.uniform1f(U.uMode, 1); gl.uniform1f(U.uShell, 0); gl.uniform3fv(U.uSquash, [S.sqx * sh, 1, S.sqx * sh]);
      gl.uniformMatrix4fv(U.uModel, false, shadow.rest); gl.drawElements(gl.TRIANGLES, shadow.n, gl.UNSIGNED_SHORT, 0);
      gl.disable(gl.BLEND); gl.depthMask(true); gl.uniform1f(U.uMode, 0); gl.uniform3fv(U.uSquash, [S.sqx, S.sq, S.sqx]);
      const mats = new Map();
      const hm = matOf(head, T0), HC = [hm[12], hm[13], hm[14], 1], NORAD = [0, 0, 0, 0];
      const onHead = P => P === head || P.parent === head;
      const radOf = P => onHead(P) ? HC : P.radC ? [...M.pt(ROOT, P.radC), 1] : NORAD;
      for (const P of parts) {
        if (P.shadow || (P.acc && !accOn(P.acc))) continue;
        let m = matOf(P, T0);
        if (P.eye) { m = faceMat(P, m); if (!m) continue; }
        if (P.name === "omouth") { if (S.mouth < 0.05) continue; m = M.mul(m, M.sc(S.mouth, S.mouth, 1)); }
        if (P.name === "mouth" && S.mouth > 0.4) continue;
        if (P.name === "blush") m = M.mul(m, M.sc(S.blush, S.blush, 1));
        if (P.name === "ear" || P.name === "earin") {
          const i = P.side < 0 ? 0 : 1;
          if (S.earBack > 0.01) m = chain(m, M.rz(-P.side * 0.5 * S.earBack), M.rx(-0.7 * S.earBack));
          if (S.earT[i] > 0) { if (P.name === "ear") S.earT[i] = Math.max(0, S.earT[i] - dt * 3); m = M.mul(m, M.rx(Math.sin(S.earT[i] * 12) * 0.25 * S.earT[i])); }
        }
        mats.set(P, m);
        bind(P);
        gl.uniformMatrix4fv(U.uModel, false, m);
        gl.uniform3fv(U.uColor, P.col()); gl.uniform1f(U.uGloss, P.gloss); gl.uniform1f(U.uPatOn, P.pat && L.coat ? 1 : 0); gl.uniform1f(U.uFur, P.fur ? 1 : 0);
        gl.uniform4fv(U.uRad, radOf(P));
        gl.uniform1f(U.uDentK, P.swing || (P.acc && !onHead(P)) ? 0 : 1); gl.uniform1f(U.uLayer, 0); gl.uniform1f(U.uShell, 0); gl.uniform1f(U.uFaceK, 0); gl.drawElements(gl.TRIANGLES, P.n, gl.UNSIGNED_SHORT, 0);
      }
      // fur shells (alpha-tested strands, outer layers thinner); the tail puffs up when grumpy
      gl.uniform1f(U.uDentK, 1);
      if (A2C) gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
      for (let i = 1; i <= SHELLS; i++) {
        gl.uniform1f(U.uLayer, i / SHELLS);
        for (const P of parts) {
          if (!P.fur || !mats.has(P)) continue;
          gl.uniform1f(U.uFaceK, P.name === "head" ? 1 : 0); gl.uniform4fv(U.uRad, radOf(P));
          gl.uniform1f(U.uShell, FURLEN * i / SHELLS * (furK[P.name] || 1) * (P.fluffy ? S.fluff : P.name === "body" ? 1 + (S.fluff - 1) * 0.25 : 1));
          bind(P); gl.uniformMatrix4fv(U.uModel, false, mats.get(P));
          gl.uniform3fv(U.uColor, P.col()); gl.uniform1f(U.uGloss, 0); gl.uniform1f(U.uPatOn, P.pat && L.coat ? 1 : 0); gl.uniform1f(U.uFur, 1);
          gl.drawElements(gl.TRIANGLES, P.n, gl.UNSIGNED_SHORT, 0);
        }
      }
      if (A2C) gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
      raf = requestAnimationFrame(frame);
    }
    const vis = () => { if (document.hidden) cancelAnimationFrame(raf); else { last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); } };
    document.addEventListener("visibilitychange", vis);
    raf = requestAnimationFrame(frame);
    return {
      el: cv, setLook, pick, quality: () => ({ level: qi, shells: SHELLS, dpr: QL[qi][1] }), perfTick, poke: (part, hold, at) => (hold && (S.hold = { part }), poke({ part, side: 1, p: M.pt(ROOT, at ? at : part === "head" ? [0, 1.5, 0.5] : part === "paw" ? [0.22, 0.12, 0.6] : [0, 0.6, 0.5]) }, !!hold)), release,
      destroy() { alive = false; cancelAnimationFrame(raf); document.removeEventListener("visibilitychange", vis); const x = gl.getExtension("WEBGL_lose_context"); x && x.loseContext(); cv.remove(); fx.remove(); try { AC && AC.close(); } catch (e) {} }
    };
  }
  window.CAT3D = { mount };
})();
