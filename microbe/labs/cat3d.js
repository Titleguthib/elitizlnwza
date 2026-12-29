/* เนโกะเซนเซ 3D: a plush neko built from simple shapes in plain WebGL (no library).
   Look comes from the dressing room (fur, coat pattern, collar, bell, subject outfit). Tap = squish, hold = squeeze,
   stroke the head = pet, drag = turn around. Toys: feather wand, yarn ball, fish treat, brush. */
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
uniform float uShell, uDentK, uLayer, uTime, uFaceK, uPuff;
varying vec3 vN, vW, vPat;
void main() {
  // short fur on the face so the eyes, nose and cheeks stay clear
  float face = uFaceK * smoothstep(0.2, 0.4, aPat.z) * smoothstep(0.95, 1.08, aPat.y) * smoothstep(1.66, 1.5, aPat.y);
  float len = uShell * (1.0 - face * 0.72);
  // longer fur on the chest and the cheeks
  float ruff = smoothstep(0.1, 0.42, aPat.z) * smoothstep(0.5, 0.66, aPat.y) * smoothstep(0.98, 0.8, aPat.y) * smoothstep(0.36, 0.1, abs(aPat.x));
  float cheek = smoothstep(0.4, 0.54, abs(aPat.x)) * smoothstep(1.34, 1.16, aPat.y) * smoothstep(0.96, 1.08, aPat.y);
  len *= 1.0 + uPuff * (ruff * 0.55 + cheek * 0.45);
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
uniform float uCoat, uLayer, uFur, uGloss, uMode, uPatOn, uA2C, uDark, uGlow, uShine, uAO;
varying vec3 vN, vW, vPat;
float h3(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float n3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fbm(vec3 p) { return n3(p) * 0.6 + n3(p * 2.1 + 7.0) * 0.3 + n3(p * 4.3 + 3.0) * 0.1; }
void main() {
  if (uMode > 0.5) { float r = length(vPat.xz); gl_FragColor = vec4(0.17, 0.2, 0.16, (1.0 - smoothstep(0.2, 1.0, r)) * 0.32); return; }
  float alpha = 1.0, clump = 0.5;
  if (uLayer > 0.0) {
    float d = n3(vPat * vec3(150.0, 95.0, 150.0)) * 0.55 + n3(vPat * vec3(58.0, 34.0, 58.0) + 3.1) * 0.3 ; // strands run downwards
    clump = n3(vPat * 13.0 + 9.7); d += clump * 0.15;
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
  float ao = uFur > 0.5 ? (uDark > 0.5 ? mix(0.88, 1.02, uLayer) : mix(0.8, 1.05, sqrt(uLayer))) : 1.0;
  if (uFur > 0.5 && uDark < 0.5) col = mix(col, min(col * 1.12 + 0.012, vec3(1.0)), uLayer * 0.6);
  if (uFur > 0.5) col *= 0.965 + 0.07 * clump; // soft clumps, so big areas are not flat
  vec3 c = col * (hemi * 0.61 + wrap * 0.49) * ao;
  // soft contact shade near the floor and under the chin
  c *= mix(vec3(1.0), mix(vec3(0.8, 0.77, 0.76), vec3(1.0), smoothstep(-0.02, 0.36, vW.y)), uAO);
  c *= 1.0 - 0.16 * uAO * smoothstep(0.62, 0.86, vW.y) * smoothstep(1.02, 0.9, vW.y) * smoothstep(0.62, 0.2, length(vW.xz));
  float rim = pow(1.0 - max(dot(n, v), 0.0), 2.2);
  if (uDark > 0.5 && uFur > 0.5) {
    // black fur: deep colour with a cool, silky sheen that shows the shape instead of turning grey
    vec3 hv = normalize(L + v);
    c += pow(max(dot(n, hv), 0.0), 5.0) * (0.035 + 0.035 * uLayer) * vec3(0.72, 0.76, 0.86);
    c += rim * (0.04 + 0.04 * uLayer) * vec3(0.66, 0.7, 0.82);
  } else c += rim * (uFur > 0.5 ? (0.05 + 0.1 * uLayer) * (0.35 + col) : vec3(0.07));
  c += pow(max(dot(reflect(-L, n), v), 0.0), 60.0) * uGloss;
  if (uShine > 0.0 && uFur > 0.5) c += uShine * (0.22 * pow(max(dot(n, normalize(L + v)), 0.0), 14.0) + 0.05 * rim) * vec3(1.0, 0.97, 0.88);
  c = mix(c, uColor * 1.12, uGlow);
  gl_FragColor = vec4(c, alpha);
}`;

  function mount(host, look, api) {
    const cv = document.createElement("canvas"); cv.className = "cat3d-cv"; cv.setAttribute("aria-label", "เนโกะเซนเซ 3 มิติ แตะเพื่อจิ้ม กดค้างเพื่อบีบ ถูหัวเพื่อลูบ ลากที่ว่างเพื่อหมุน");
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
    const FURLEN = 0.06, furK = { body: 1, head: 0.85, haunch: 0.85, paw: 0.55, foot: 0.55, leg: 0.6, muzzle: 0.3, ear: 0.35, tail: 1.25 }, SHORT = { leg: 1, paw: 1, foot: 1, muzzle: 1, ear: 1 };
    const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    const A = { pos: gl.getAttribLocation(pr, "aPos"), nor: gl.getAttribLocation(pr, "aNor"), pat: gl.getAttribLocation(pr, "aPat") };
    const U = {}; ["uProj", "uView", "uModel", "uDent", "uSquash", "uRad", "uShell", "uDentK", "uTime", "uFaceK", "uA2C", "uDark", "uGlow", "uShine", "uAO", "uPuff", "uColor", "uP1", "uP2", "uCam", "uCoat", "uLayer", "uFur", "uGloss", "uMode", "uPatOn"].forEach(k => (U[k] = gl.getUniformLocation(pr, k)));

    /* ---------- the look ---------- */
    let L; const HEADPROP = { vr: 1, crown8: 1, goggle: 1, crownv: 1 };
    function setLook(lk) {
      const fur = hex(lk.fur), coatId = lk.coat[0], dark = lk.dark;
      const coat = { calico: 1, ginger: 2, gray: 2, tux: 3, tabby: 4, plain: 0 }[coatId] || 0;
      let p1 = hex(lk.coat[1] || lk.fur), p2 = hex(lk.coat[2] || lk.coat[1] || lk.fur);
      if (coatId === "tabby" && dark) p1 = hex("#1E1916");
      if (coatId === "tabby" && !dark) p1 = hex(lk.coat[1]).map(c => c * 0.95);
      L = { fur: dark ? hex("#2A2422") : fur, dark, coat, p1, p2, collar: hex(lk.collar), bell: hex(lk.bell), ink: dark ? hex("#E9E1D6") : hex("#2B2622"), whisk: dark ? hex("#E9E1D6") : hex("#2B2622"), eye: dark ? hex("#E3B04B") : hex("#2B2622"), pupil: hex("#1E1916"), hat: lk.hat || "none", face: lk.face || "none", scope: lk.scope && lk.scope[0] ? [hex(lk.scope[0]), hex(lk.scope[1])] : null, prop: lk.prop || "none", toe: dark ? hex("#6E625B") : fur.map(c => c * 0.66) };
      if (HEADPROP[L.prop]) L.hat = "none"; // the outfit already covers the head
    }
    setLook(look);

    /* ---------- parts (rest transforms in cat space; y up, cat faces +z) ---------- */
    const parts = [];
    function part(name, g, o) {
      const N = normals(g), rest = o.rest || M.id(), pat = g.P.map(p => M.pt(o.patM || rest, p));
      const f = new Float32Array(g.P.length * 9);
      g.P.forEach((p, i) => { f.set(p, i * 9); f.set(N[i], i * 9 + 3); f.set(pat[i], i * 9 + 6); });
      const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, f, o.live ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW);
      const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(g.I), gl.STATIC_DRAW);
      const P = Object.assign({ name, vb, ib, f: o.live ? f : null, n: g.I.length, rest, fur: false, pat: false, gloss: 0, col: () => L.fur }, o); parts.push(P); return P;
    }
    const HEAD = [0, 1.28, 0.06];
    // body & legs
    part("body", sphere(24, 36, p => { const k = 1.03 - 0.11 * p[1]; return [p[0] * 0.6 * k, p[1] * 0.56, p[2] * 0.56 * k]; }), { rest: M.tr(0, 0.56, -0.05), fur: true, pat: true, pick: [0.6, 0.56, 0.56] });
    // a limb is a capsule stretched between the shoulder and the paw, so a paw can go anywhere it can reach
    const LEG = 0.6, SHO = s => [s * 0.26, 0.62, 0.2], PAW0 = s => [s * 0.19, 0.1, 0.47];
    function limb(a, b, L0) {
      const d = sub(a, b), len = Math.hypot(...d) || 0.01, y = norm(d), z = norm(cross([1, 0, 0], y)), x = cross(y, z), k = len / L0;
      return [x[0], x[1], x[2], 0, y[0] * k, y[1] * k, y[2] * k, 0, z[0], z[1], z[2], 0, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, 1];
    }
    const capsule = (r0, r1, L0, a = 16, b = 20) => sphere(a, b, p => { const t = (1 - p[1]) / 2, q = Math.hypot(p[0], p[2]) || 1e-6, k = (r0 + (r1 - r0) * t) * Math.pow(q, 0.4) / q; return [p[0] * k, p[1] * L0 / 2, p[2] * k]; });
    const paws = [], kid = (p, x, y, z, m = M.id()) => ({ local: M.mul(M.tr(x, y, z), m), parent: p });
    const toes = (p, z, y) => [-0.045, 0.045].forEach(x => part("toe", ell(0.0065, 0.036, 0.012, 0.3), Object.assign(kid(p, x, y, z, M.rx(-0.25)), { col: () => L.toe })));
    [-1, 1].forEach(s => {
      part("haunch", ell(0.24, 0.24, 0.33), { rest: M.tr(s * 0.42, 0.23, -0.1), fur: true, pat: true });
      const f = part("foot", ell(0.125, 0.1, 0.2, 0.8), { rest: M.mul(M.tr(s * 0.44, 0.085, 0.27), M.ry(s * 0.3)), fur: true, pat: true }); toes(f, 0.218, 0.02);
      part("leg", capsule(0.14, 0.1, LEG), { rest: limb(SHO(s), PAW0(s), LEG), fur: true, pat: true, side: s });
      const p = part("paw", ell(0.14, 0.115, 0.18), { rest: M.tr(...PAW0(s)), fur: true, pat: true, pick: [0.17, 0.15, 0.22], side: s }); paws.push(p); toes(p, 0.198, 0.02);
      // pink pads under the paw, seen when it is lifted
      part("bean", ell(0.06, 0.02, 0.05, 0.5), Object.assign(kid(p, 0, -0.132, -0.015), { col: () => hex("#F2A0AD"), bean: true, side: s }));
      [[-0.075, 0.055], [-0.028, 0.1], [0.028, 0.1], [0.075, 0.055]].forEach(([x, z]) => part("bean", ell(0.024, 0.016, 0.026, 0.4), Object.assign(kid(p, x, -0.12 + Math.abs(x) * 0.15, z), { col: () => hex("#F2A0AD"), bean: true, side: s })));
    });
    // the tail is rebuilt every frame: a curve with moving control points, thick in the middle, rounded at the tip
    const TN = 26, TS = 14, TAIL0 = [[0.05, 0.2, -0.5], [0.5, 0.02, -0.9], [0.86, 0.3, -0.6], [0.72, 0.86, -0.34]];
    function tailMesh(c, f) {
      const pts = bezier(...c, TN); let u = [0, 1, 0], k = 0; const P = [];
      for (let i = 0; i < TN; i++) {
        const t = norm(sub(pts[Math.min(i + 1, TN - 1)], pts[Math.max(i - 1, 0)])), q = i / (TN - 1), e = Math.max(0, (q - 0.84) / 0.16);
        u = norm(sub(u, t.map(x => x * dot(u, t)))); const v = cross(t, u), rad = (0.08 + 0.045 * Math.sin(Math.min(1, q * 1.15) * Math.PI * 0.62)) * Math.sqrt(Math.max(0.0004, 1 - e * e));
        for (let j = 0; j <= TS; j++) {
          const g = j / TS * Math.PI * 2, a = Math.cos(g), b = Math.sin(g), d = [0, 1, 2].map(n => u[n] * a + v[n] * b), p = pts[i].map((x, n) => x + d[n] * rad);
          if (f) { const n = norm(d.map((x, m) => x * Math.sqrt(Math.max(0, 1 - e * e)) + t[m] * e)); f[k] = p[0]; f[k + 1] = p[1]; f[k + 2] = p[2]; f[k + 3] = n[0]; f[k + 4] = n[1]; f[k + 5] = n[2]; k += 9; } else P.push(p);
        }
      }
      return P;
    }
    const TI = []; for (let i = 0; i < TN - 1; i++) for (let j = 0; j < TS; j++) { const a = i * (TS + 1) + j, b = a + TS + 1; TI.push(a, b, a + 1, b, b + 1, a + 1); }
    const tail = part("tail", { P: tailMesh(TAIL0), I: TI }, { fur: true, pat: true, live: true, fluffy: true });
    // head and its children
    const head = part("head", sphere(26, 40, p => { const ch = Math.exp(-(p[1] + 0.34) * (p[1] + 0.34) / 0.1) * Math.abs(p[0]); return [p[0] * 0.56 * (1 + 0.1 * ch), p[1] * (p[1] < 0 ? 0.48 : 0.5), p[2] * 0.5]; }), { rest: M.tr(...HEAD), fur: true, pat: true, pick: [0.56, 0.5, 0.5] });
    const hk = (x, y, z, r = M.id()) => { const local = M.mul(M.tr(x, y, z), r); return { local, parent: head, patM: M.mul(M.tr(...HEAD), local) }; };
    [-1, 1].forEach(s => {
      const r = M.mul(M.rz(-s * 0.32), M.rx(-0.08));
      part("ear", ear(0.215, 0.27, 0.12), Object.assign(hk(s * 0.3, 0.42, -0.02, r), { fur: true, pat: true, side: s }));
      part("earin", ear(0.13, 0.185, 0.05), Object.assign(hk(s * 0.29, 0.39, 0.05, r), { col: () => hex("#F4A7B1"), side: s }));
      part("eye", ell(0.086, 0.106, 0.045, 0.6), Object.assign(hk(s * 0.2, 0.04, 0.462, M.ry(s * 0.35)), { col: () => L.eye, gloss: 0.9, eye: 1, side: s }));
      part("pupil", ell(0.047, 0.082, 0.026, 0.5), Object.assign(hk(s * 0.2, 0.03, 0.487, M.ry(s * 0.35)), { col: () => L.pupil, gloss: 0.6, eye: 2, side: s }));
      part("shine", ell(0.029, 0.031, 0.012, 0.4), Object.assign(hk(s * 0.2 + 0.026, 0.088, 0.514, M.ry(s * 0.35)), { col: () => [1, 1, 1], eye: 2, side: s, glow: 1 }));
      part("shine", ell(0.014, 0.014, 0.008, 0.3), Object.assign(hk(s * 0.2 - 0.03, 0.0, 0.52, M.ry(s * 0.35)), { col: () => [1, 1, 1], eye: 2, side: s, glow: 0.9 }));
      part("iris", ell(0.05, 0.028, 0.012, 0.4), Object.assign(hk(s * 0.2, -0.02, 0.505, M.ry(s * 0.35)), { col: () => L.dark ? hex("#F6D27A") : hex("#8A5F45"), eye: 2, side: s, lite: true }));
      part("arc", tube(bezier([-0.082, -0.028, 0], [-0.05, 0.062, 0.014], [0.05, 0.062, 0.014], [0.082, -0.028, 0], 14), 0.0135, 0.0135, 8), Object.assign(hk(s * 0.2, 0.03, 0.507, M.ry(s * 0.35)), { col: () => L.ink, eye: 4, side: s }));
      part("muzzle", ell(0.082, 0.06, 0.055, 0.6), Object.assign(hk(s * 0.056, -0.135, 0.462), { fur: true, pat: true, side: s }));
      part("blush", ell(0.085, 0.045, 0.02, 0.4), Object.assign(hk(s * 0.31, -0.11, 0.395, M.ry(s * 0.6)), { col: () => hex("#F4A7B1") }));
      for (const k of [0, 1, 2]) part("whisker", tube(bezier([s * 0.16, -0.1 - k * 0.028, 0.49], [s * 0.36, -0.06 - k * 0.045, 0.5], [s * 0.56, -0.03 - k * 0.07, 0.42], [s * 0.74, -0.07 - k * 0.085, 0.3], 10), 0.0065, 0.002, 6), Object.assign(hk(0, 0, 0), { col: () => L.whisk }));
      part("mouth", tube(bezier([0, -0.118, 0.527], [s * 0.006, -0.172, 0.55], [s * 0.066, -0.182, 0.556], [s * 0.09, -0.14, 0.53], 10), 0.0085, 0.006, 6), Object.assign(hk(0, 0, 0), { col: () => L.ink }));
    });
    part("omouth", ell(0.06, 0.055, 0.025, 0.4), Object.assign(hk(0, -0.195, 0.475), { col: () => hex("#9A3B4A") }));
    part("tongue", ell(0.035, 0.026, 0.02, 0.4), Object.assign(hk(0, -0.222, 0.487), { col: () => hex("#F08A98") }));
    part("nose", ell(0.043, 0.028, 0.026, 0.5), Object.assign(hk(0, -0.085, 0.522), { col: () => hex("#E07A86"), gloss: 0.3 }));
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
    acc("face:mask", box(0.25, 0.13, 0.1), hk(0, -0.16, 0.475), { col: C("#DDEFF1") });
    [0.02, -0.04].forEach(y => acc("face:mask", tube([[-0.2, -0.16 + y, 0.57], [0, -0.165 + y, 0.59], [0.2, -0.16 + y, 0.57]], 0.007, 0.007, 6), hk(0, 0, 0), { col: C("#9FC9CF") }));
    [-1, 1].forEach(s => acc("face:mask", tube([[s * 0.25, -0.12, 0.47], [s * 0.47, -0.02, 0.32], [s * 0.52, 0.12, 0.08]], 0.01, 0.01, 6), hk(0, 0, 0), { col: C("#9FC9CF") }));
    [0.5, -0.5].forEach(r => acc("face:plaster", box(0.12, 0.035, 0.012), hk(-0.27, -0.06, 0.475, chain(M.ry(-0.5), M.rz(r))), { col: C("#F2C9A0") }));
    // stethoscope hanging around the neck
    [-1, 1].forEach(s => part("acc", tube(bezier([s * 0.46, 0.96, 0.1], [s * 0.58, 0.74, 0.52], [s * 0.3, 0.58, 0.72], [s * 0.05, 0.48, 0.71], 16), 0.03, 0.03, 10), { acc: "scope", col: () => L.scope ? L.scope[0] : [0, 0, 0], gloss: 0.35 }));
    part("acc", ell(0.085, 0.085, 0.035, 0.5), { rest: M.mul(M.tr(0, 0.46, 0.73), M.rx(-0.25)), acc: "scope", col: () => L.scope ? L.scope[1] : [0, 0, 0], gloss: 0.6 });
    part("acc", ring(0.085, 0.085, 0.018, 30, 8), { rest: chain(M.tr(0, 0.46, 0.73), M.rx(-0.25), UP), acc: "scope", col: C("#C9CDD3"), gloss: 1 });
    /* ---------- subject outfits (Digital): the same items as the drawn cat ---------- */
    const move = (g, m) => ({ P: g.P.map(p => M.pt(m, p)), I: g.I });
    const merge = l => { const P = [], I = []; l.forEach(g => { const n = P.length; g.P.forEach(p => P.push(p)); g.I.forEach(i => I.push(i + n)); }); return { P, I }; };
    const cube = (x, y, z) => sphere(8, 12, p => p.map((v, i) => Math.sign(v) * Math.pow(Math.abs(v), 0.16) * [x, y, z][i]));
    const wearIt = (id, g, rest, o) => part("acc", g, Object.assign({ rest, acc: "prop:" + id }, o));
    // lab pass on a strap
    [-1, 1].forEach(s => wearIt("lan", tube(bezier([s * 0.3, 0.9, 0.34], [s * 0.26, 0.76, 0.56], [s * 0.12, 0.68, 0.62], [s * 0.03, 0.6, 0.63], 12), 0.02, 0.02, 8), M.id(), { col: C("#0A6275") }));
    const card = M.mul(M.tr(0, 0.49, 0.65), M.rx(-0.08));
    wearIt("lan", cube(0.15, 0.11, 0.012), card, { col: C("#FFFDF6"), gloss: 0.3 });
    wearIt("lan", cube(0.04, 0.05, 0.006), M.mul(card, M.tr(-0.085, 0.012, 0.012)), { col: C("#F5B84B") });
    wearIt("lan", merge([[0.045, 0.04, 0.075], [0.045, 0.005, 0.055], [0, -0.07, 0.12]].map(([x, y, w]) => move(cube(w, 0.008, 0.005), M.tr(x, y, 0)))), M.mul(card, M.tr(0, 0, 0.013)), { col: C("#0A6275") });
    // LED string: bulbs take turns to light up
    const LEDS = ["#F5B84B", "#7FD1C7", "#E0705A", "#B69CFF", "#7FE0B0", "#F5B84B", "#7FD1C7"], ledAt = k => { const a = (k - 3) * 0.33; return [Math.sin(a) * 0.53, 0.72 + Math.pow(Math.abs(k - 3) / 3, 1.6) * 0.14, Math.cos(a) * 0.6 - 0.03]; };
    wearIt("led", tube([-0.6, 0, 1, 2, 3, 4, 5, 6, 6.6].map(ledAt).map(p => [p[0], p[1] + 0.045, p[2] - 0.01]), 0.012, 0.012, 6), M.id(), { col: C("#22323A") });
    LEDS.forEach((c, k) => wearIt("led", ell(0.042, 0.052, 0.042, 0.5), M.tr(...ledAt(k)), { col: C(c), gloss: 0.6, glow: () => reduce ? 0.6 : 0.25 + 0.75 * Math.max(0, Math.sin(S.t * 2.6 - k * 0.9)) }));
    // keyboard on the floor, the cat types on it
    const kb = M.mul(M.tr(0, 0.05, 0.86), M.rx(0.16)), keys = (f, c) => wearIt("kbd", merge(f), kb, { col: C(c), gloss: 0.15 }), key = (x, z, w = 0.036) => move(cube(w, 0.016, 0.034), M.tr(x, 0.042, z));
    wearIt("kbd", cube(0.4, 0.03, 0.16), kb, { col: C("#E9F3F1"), gloss: 0.3 });
    const kA = [], kB = []; for (let z = 0; z < 2; z++) for (let x = 0; x < 8; x++) ((x * 3 + z * 5) % 7 === 2 ? kB : kA).push(key(-0.315 + x * 0.09, -0.09 + z * 0.085));
    kA.push(key(-0.3, 0.085, 0.05), key(0.3, 0.085, 0.05)); keys(kA, "#5A6F78"); keys(kB, "#F5B84B"); keys([key(0, 0.085, 0.2)], "#7FD1C7");
    // tiny robot in the cat's arms
    const rb = (x, y, z, m = M.id()) => chain(M.tr(0, 0.32, 0.72), M.tr(x, y, z), m);
    wearIt("bot", cube(0.15, 0.105, 0.11), rb(0, 0.12, 0), { col: C("#7FD1C7"), gloss: 0.5 });
    wearIt("bot", cube(0.11, 0.055, 0.02), rb(0, 0.125, 0.105), { col: C("#0F3B4C"), gloss: 0.8 });
    [-1, 1].forEach(s => wearIt("bot", ell(0.022, 0.024, 0.012, 0.4), rb(s * 0.045, 0.13, 0.126), { col: C("#FFD98A"), glow: () => Math.sin(S.t * 0.9) > 0.985 ? 0 : 1 }));
    wearIt("bot", cube(0.1, 0.09, 0.08), rb(0, -0.085, 0), { col: C("#E9F3F1"), gloss: 0.4 });
    wearIt("bot", merge([cube(0.04, 0.013, 0.006), cube(0.013, 0.04, 0.006)]), rb(0, -0.08, 0.082), { col: C("#C7372F") });
    wearIt("bot", tube([[0, 0, 0], [0, 0.09, 0]], 0.01, 0.01, 6), rb(0, 0.21, 0), { col: C("#2B2622") });
    wearIt("bot", ell(0.03, 0.03, 0.03, 0.4), rb(0, 0.32, 0), { col: C("#F5B84B"), glow: () => 0.3 + 0.5 * Math.max(0, Math.sin(S.t * 3)) });
    // VR headset pushed up on the forehead
    const vr = (x, y, z) => hk(0, 0.3, 0.43, M.mul(M.rx(-0.5), M.tr(x, y, z)));
    acc("prop:vr", ring(0.575, 0.55, 0.035), hk(0, 0.24, -0.02, M.rx(-0.12)), { col: C("#22323A") });
    acc("prop:vr", cube(0.29, 0.125, 0.1), vr(0, 0, 0.02), { col: C("#22323A"), gloss: 0.5 });
    acc("prop:vr", cube(0.235, 0.075, 0.02), vr(0, 0, 0.115), { col: C("#7FD1C7"), gloss: 1.1, glow: 0.35 });
    acc("prop:vr", merge([[-0.12, 0.045], [-0.07, 0.03]].map(([x, h]) => move(cube(0.012, h, 0.006), M.mul(M.tr(x, 0, 0), M.rz(-0.7))))), vr(0, 0, 0.136), { col: C("#FFFFFF"), glow: 1 });
    // pixel crown: small cubes around the head
    const PX = { "#F5B84B": [], "#7FD1C7": [], "#C7372F": [] };
    for (let k = 0; k < 18; k++) { const a = (k + 0.5) / 18 * Math.PI * 2, put = (y, c) => PX[c].push(move(cube(0.0525, 0.035, 0.03), chain(M.ry(a), M.tr(0, 0.405 + y * 0.068, 0.3)))), m = k % 3; put(0, "#F5B84B"); put(1, m === 1 ? (Math.floor(k / 3) % 2 ? "#7FD1C7" : "#C7372F") : "#F5B84B"); put(2, "#F5B84B"); if (m === 1) { put(3, "#F5B84B"); put(4, "#F5B84B"); } }
    for (const c in PX) acc("prop:crown8", merge(PX[c]), hk(0, 0, 0), { col: C(c), gloss: 0.5 });
    /* ---------- subject outfits (Microbes) ---------- */
    // gloves: a blue cuff low on each front leg
    [-1, 1].forEach(s => { wearIt("glove", ell(0.125, 0.1, 0.14, 0.7), M.tr(s * 0.2, 0.1, 0.62), { col: C("#5B8DEF"), gloss: 0.4 }); wearIt("glove", ring(0.115, 0.115, 0.02), M.tr(s * 0.2, 0.2, 0.6), { col: C("#3E6BC9") }); });
    // necklace of cocci
    const beadAt = k => { const a = (k - 4) * 0.26; return [Math.sin(a) * 0.54, 0.71 + Math.pow(Math.abs(k - 4) / 4, 1.6) * 0.15, Math.cos(a) * 0.6 - 0.02]; };
    for (let k = 0; k < 9; k++) wearIt("cocci", ell(0.06, 0.06, 0.06, 0.6), M.tr(...beadAt(k)), { col: C(k % 2 ? "#8E7BE8" : "#6B52D6"), gloss: 0.7 });
    // inoculating loop held in front
    const lp = (x, y, z) => M.mul(M.tr(0.3, 0.42, 0.7), M.mul(M.rz(-0.5), M.tr(x, y, z)));
    wearIt("loop", tube([[0, -0.22, 0], [0, 0.1, 0]], 0.03, 0.026, 8), lp(0, 0, 0), { col: C("#2A4BB0"), gloss: 0.5 });
    wearIt("loop", tube([[0, 0.1, 0], [0, 0.34, 0]], 0.01, 0.01, 6), lp(0, 0, 0), { col: C("#C9CDD3"), gloss: 1 });
    wearIt("loop", ring(0.055, 0.055, 0.01), M.mul(lp(0, 0.395, 0), M.rx(Math.PI / 2)), { col: C("#FF9B5C"), glow: () => 0.35 + 0.35 * Math.sin(S.t * 4) });
    // agar plate in the cat's arms
    const pl = (y, m = M.id()) => chain(M.tr(0, 0.36, 0.76), M.rx(1.15), M.tr(0, y, 0), m);
    wearIt("petri", ell(0.27, 0.035, 0.27, 0.3), pl(0), { col: C("#DCE7FF"), gloss: 1 });
    wearIt("petri", ell(0.24, 0.03, 0.24, 0.3), pl(0.02), { col: C("#C0455A"), gloss: 0.5 });
    wearIt("petri", merge([[-0.1, 0.06], [0.02, 0.1], [0.11, -0.02], [-0.03, -0.07], [-0.14, -0.05], [0.07, -0.13]].map(([x, z], i) => move(ell(0.024 + i % 3 * 0.006, 0.014, 0.024 + i % 3 * 0.006, 0.5), M.tr(x, 0.05, z)))), pl(0), { col: C("#FFF0C9") });
    // goggles pushed up on the forehead
    const gg = (x, y, z) => hk(0, 0.3, 0.43, M.mul(M.rx(-0.5), M.tr(x, y, z)));
    acc("prop:goggle", ring(0.575, 0.55, 0.03), hk(0, 0.24, -0.02, M.rx(-0.12)), { col: C("#2A3558") });
    acc("prop:goggle", cube(0.29, 0.115, 0.07), gg(0, 0, 0.02), { col: C("#F2F5FF"), gloss: 0.5 });
    acc("prop:goggle", cube(0.25, 0.08, 0.03), gg(0, 0, 0.075), { col: C("#9DBBF0"), gloss: 1.2, glow: 0.3 });
    // virus crown: a band with spikes and knobs
    acc("prop:crownv", ring(0.33, 0.33, 0.045), hk(0, 0.41, 0), { col: C("#F5B84B"), gloss: 0.6 });
    const SPK = Array.from({ length: 9 }, (_, k) => k / 9 * Math.PI * 2);
    acc("prop:crownv", merge(SPK.map(a => tube([[Math.sin(a) * 0.33, 0.42, Math.cos(a) * 0.33], [Math.sin(a) * 0.38, 0.6, Math.cos(a) * 0.38]], 0.018, 0.014, 6))), hk(0, 0, 0), { col: C("#F5B84B"), gloss: 0.6 });
    acc("prop:crownv", merge(SPK.map(a => move(ell(0.045, 0.04, 0.045, 0.5), M.tr(Math.sin(a) * 0.385, 0.625, Math.cos(a) * 0.385)))), hk(0, 0, 0), { col: C("#F0788E"), gloss: 0.7 });
    const accOn = t => { const [k, v] = t.split(":"); return k === "scope" ? !!L.scope : L[k] === v; };

    /* ---------- toys: live in the room, not on the cat ---------- */
    const toy = (tag, g, mat, o) => part("toy", g, Object.assign({ toy: tag, mat }, o));
    const wm = (...m) => () => chain(M.tr(...S.toy.p), M.rz(S.toy.a), M.rx(S.toy.b), ...m);
    [["#E0705A", -0.5], ["#F5B84B", 0], ["#2C8C80", 0.5]].forEach(([c, a], k) => toy("wand", sphere(14, 16, p => { const t = (1 - p[1]) / 2; return [p[0] * 0.055 * Math.pow(Math.max(0, 1 - Math.pow(t * 2 - 1.15, 2) * 0.6), 0.5), -t * 0.34, p[2] * 0.012 + Math.sin(t * 2) * 0.03]; }), wm(M.ry(k * 1.1), M.rz(a)), { col: C(c) }));
    toy("wand", ell(0.045, 0.045, 0.045, 0.5), wm(), { col: C("#E9B949"), gloss: 1.2 });
    const tip = () => [S.toy.p[0] * 0.75 + S.toy.h[0], Math.max(1.95, S.toy.p[1] + 0.75), S.toy.p[2] * 0.75 + S.toy.h[2]];
    toy("wand", tube([[0, 0.5, 0], [0, -0.5, 0]], 0.006, 0.006, 6), () => limb(tip(), S.toy.p, 1), { col: C("#5A504A") });
    toy("wand", tube([[0, 0.5, 0], [0, -0.5, 0]], 0.026, 0.014, 8), () => { const t = tip(), r = S.toy.r; return limb([t[0] + r[0] * 1.5, t[1] + 0.35, t[2] + r[2] * 1.5], t, 1); }, { col: C("#B98A5A"), gloss: 0.2 });
    const BR = 0.17, bm = m => () => chain(M.tr(S.ball.p[0], BR, S.ball.p[2]), S.ball.m, m || M.id());
    toy("yarn", ell(BR, BR, BR, 0.9), bm(), { col: C("#D9604C") });
    const wrap = l => merge(l.map(([a, b, o]) => { const q = Math.sqrt(1 - o * o); return move(ring(BR * q, BR * q, 0.013, 30, 6), chain(M.rx(a), M.rz(b), M.tr(0, BR * o, 0))); }));
    toy("yarn", wrap([[0.3, 0, -0.5], [0.3, 0, -0.25], [0.3, 0, 0], [0.3, 0, 0.25], [0.3, 0, 0.5]]), bm(), { col: C("#EE8571") });
    toy("yarn", wrap([[1.5, 0.7, -0.36], [1.5, 0.7, -0.12], [1.5, 0.7, 0.12], [1.5, 0.7, 0.36]]), bm(), { col: C("#C24C39") });
    const fm = (...m) => () => chain(M.tr(...S.treat.p), M.ry(S.yaw), M.rz(Math.sin(S.t * 3) * 0.12), M.sc(S.treat.k, S.treat.k, S.treat.k), ...m);
    toy("treat", ell(0.13, 0.075, 0.035, 0.7), fm(), { col: C("#E9A55B"), gloss: 0.25 });
    toy("treat", ear(0.075, 0.075, 0.03), fm(M.tr(0.15, 0, 0), M.rz(Math.PI / 2)), { col: C("#D98E42") });
    toy("treat", ell(0.014, 0.014, 0.01, 0.3), fm(M.tr(-0.075, 0.018, 0.031)), { col: C("#3A2A22") });
    toy("treat", tube([[-0.03, 0.035, 0.034], [-0.018, 0, 0.038], [-0.03, -0.035, 0.034]], 0.005, 0.005, 5), fm(), { col: C("#B9702E") });
    const gm = (...m) => () => chain(M.tr(...S.brush.p), S.brush.m, ...m);
    toy("brush", cube(0.15, 0.022, 0.07), gm(M.tr(0, 0.085, 0)), { col: C("#2C8C80"), gloss: 0.4 });
    toy("brush", tube([[0.13, 0.085, 0], [0.24, 0.1, 0], [0.36, 0.1, 0]], 0.026, 0.032, 10), gm(), { col: C("#2C8C80"), gloss: 0.4 });
    toy("brush", merge(Array.from({ length: 21 }, (_, k) => tube([[-0.12 + k % 7 * 0.04, 0.075, -0.042 + Math.floor(k / 7) * 0.042], [-0.12 + k % 7 * 0.04, 0.0, -0.042 + Math.floor(k / 7) * 0.042]], 0.007, 0.005, 5))), gm(), { col: C("#F6E7C4") });

    // collar + bell
    part("collar", torus(0.452, 0.052), { rest: M.mul(M.tr(0, 0.9, 0.0), M.rx(-0.16)), col: () => L.collar, gloss: 0.25, radC: [0, 0.9, 0] });
    part("bell", ell(0.075, 0.075, 0.075, 0.5), { rest: M.tr(0, 0.86, 0.42), col: () => L.bell, gloss: 1.2, swing: true });
    // soft shadow disc
    const sg = { P: [], I: [] }; for (let i = 0; i <= 32; i++) { const a = i / 32 * Math.PI * 2; sg.P.push([Math.cos(a), 0, Math.sin(a)]); } sg.P.push([0, 0, 0]); for (let i = 0; i < 32; i++) sg.I.push(33, i + 1, i);
    const shadow = part("shadow", sg, { rest: M.mul(M.tr(0, 0.003, -0.05), M.sc(1.05, 1, 0.95)), patM: M.id(), shadow: true });

    /* ---------- state ---------- */
    const S = {
      yaw: 0.5, pitch: 0.16, dist: 4.25, t: 0, blink: 0, nextBlink: 2, tilt: 0, tiltV: 0, earT: [0, 0], sq: 1, sqx: 1, sqV: 0, hold: null, mood: 0, bob: 0, bobV: 0,
      face: "open", faceT: 0, mouth: 0, mouthT: 0, blush: 1, earBack: 0, pawA: [0, 0], lift: 0, liftV: 0, turn: 0, turnT: 0,
      grumpy: 0, pokes: [], idle: 0, sleeping: false, zzz: 0, fluff: 1,
      tool: "hand", hy: 0.2, hx: 0, gx: 0, gy: 0, ptr: null, pt: -9, down: false, act: null, nextAct: 7, munch: 0, full: 0, comb: 0, shine: 0, purr: 0, pet: 0, lean: 0, hunt: 0,
      paw: [-1, 1].map(s => ({ p: PAW0(s), r: 0 })), swat: { i: 0, t: -9, hit: true, at: null }, hits: 0,
      toy: { p: [0.5, 1.5, 0.9], v: [0, 0, 0], a: 0, b: 0, h: [0, 0, 0], r: [1, 0, 0] }, ball: { p: [0.55, 0, 0.85], v: [0, 0, 0], m: M.id(), idle: 0 }, treat: { p: [0.5, 1, 1], k: 0, on: false, fly: 0, from: null }, brush: { p: [0, 1, 1], m: M.id(), on: false }
    };
    const dents = [0, 1, 2, 3].map(() => ({ p: [0, -9, 0], s: 0, v: 0, hold: false }));
    let di = 0;
    const wrapA = a => Math.atan2(Math.sin(a), Math.cos(a));

    function camPos() { const c = Math.cos(S.pitch), H = Math.max(260, cv.clientHeight), d = S.dist * Math.max(1, H / (H - BAR), 0.78 * H / Math.max(200, cv.clientWidth)); return [Math.sin(S.yaw) * c * d, 0.78 + Math.sin(S.pitch) * d, Math.cos(S.yaw) * c * d]; }
    let ROOT = M.id();
    function matOf(P, T) {
      if (P.mat) return P.mat();
      if (P.parent) return M.mul(matOf(P.parent, T), P.local);
      let m;
      if (P.name === "head") m = chain(M.tr(...HEAD), M.tr(0, T.bob, 0), M.ry(T.hy), M.rz(T.tilt), M.rx(T.hx));
      else if (P.name === "leg") { const i = P.side < 0 ? 0 : 1; m = limb(SHO(P.side), S.paw[i].p, LEG); }
      else if (P.name === "body") m = M.mul(P.rest, M.sc(1 + T.breath * 0.5, 1 + T.breath, 1 + T.breath * 0.5));
      else if (P.name === "paw") { const q = S.paw[P.side < 0 ? 0 : 1]; m = chain(M.tr(...q.p), M.rx(q.r)); }
      else if (P.swing) m = chain(M.tr(0, 0.86, 0.48), M.rx(T.bell), M.tr(0, -0.08, 0.05));
      else m = P.rest;
      return M.mul(ROOT, m);
    }

    /* ---------- picking: ray against the body, head and paws as ellipsoids ---------- */
    const BAR = 72; let SHIFT = 0; // the picture moves up by half the height of the toy bar
    let proj = M.id(), view = M.id(), cam = [0, 0, 5];
    function ray(px, py) {
      const r = cv.getBoundingClientRect(), x = (px - r.left) / r.width * 2 - 1, y = 1 - (py - r.top) / r.height * 2;
      const f = 1 / proj[5], asp = proj[5] / proj[0];
      const dirV = norm([x * f * asp, (y - SHIFT) * f, -1]);
      const dir = norm([0, 4, 8].map(k => view[k] * dirV[0] + view[k + 1] * dirV[1] + view[k + 2] * dirV[2])); // camera -> world (transpose of the view rotation)
      return dir;
    }
    // where the finger is: on a sheet in front of the cat, or on the floor
    function airAt(px, py, near) { const d = ray(px, py), f = norm(sub([0, 0.78, 0], cam)), q = [-f[0] * near, 0.78 - f[1] * near, -f[2] * near], t = dot(sub(q, cam), f) / Math.max(0.05, dot(d, f)); return cam.map((c, i) => c + d[i] * t); }
    function floorAt(px, py) { const d = ray(px, py); if (d[1] > -0.02) return null; const t = (BR - cam[1]) / d[1]; return cam.map((c, i) => c + d[i] * t); }
    const toCat = p => { const c = Math.cos(-S.turn), s = Math.sin(-S.turn); return [p[0] * c + p[2] * s, p[1] - S.lift, -p[0] * s + p[2] * c]; };
    function pick(px, py) {
      const dir = ray(px, py);
      let best = null;
      for (const P of parts) {
        if (!P.pick) continue;
        const m = matOf(P, T0), c = [m[12] * S.sqx, m[13] * S.sq, m[14] * S.sqx], R = [P.pick[0] * S.sqx, P.pick[1] * S.sq, P.pick[2] * S.sqx];
        const o = [(cam[0] - c[0]) / R[0], (cam[1] - c[1]) / R[1], (cam[2] - c[2]) / R[2]], d = [dir[0] / R[0], dir[1] / R[1], dir[2] / R[2]];
        const a = dot(d, d), b = 2 * dot(o, d), k = dot(o, o) - 1, D = b * b - 4 * a * k; if (D < 0) continue;
        const t = (-b - Math.sqrt(D)) / (2 * a); if (t > 0 && (!best || t < best.t)) best = { t, P };
      }
      if (!best) return null;
      const p = [cam[0] + dir[0] * best.t, cam[1] + dir[1] * best.t, cam[2] + dir[2] * best.t], m = matOf(best.P, T0);
      return { part: best.P.name, side: best.P.side, p, n: norm([0, 1, 2].map(i => (p[i] - m[12 + i]) / (best.P.pick[i] * best.P.pick[i]))) };
    }

    /* ---------- voice: a synthesized meow / mew / purr / huff, only when the site's sound is on ---------- */
    const soundOn = api && api.sound ? api.sound : () => true;
    let AC = null;
    function voice(kind) {
      if (!soundOn()) return;
      try {
        AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume().catch(() => {});
        const t = AC.currentTime + 0.01, out = AC.createGain(); out.connect(AC.destination);
        if (kind === "purr") {
          const o = AC.createOscillator(), lfo = AC.createOscillator(), lg = AC.createGain(); o.type = "triangle"; o.frequency.value = 52; lfo.frequency.value = 23; lg.gain.value = 0.05;
          out.gain.setValueAtTime(0, t); out.gain.linearRampToValueAtTime(0.06, t + 0.1); out.gain.linearRampToValueAtTime(0.0001, t + 0.9);
          lfo.connect(lg); lg.connect(out.gain); o.connect(out); o.start(t); lfo.start(t); o.stop(t + 1); lfo.stop(t + 1); return;
        }
        if (kind === "bell") {
          [2300, 3100].forEach((f, i) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = "sine"; o.frequency.value = f; g.gain.setValueAtTime(0.035 / (i + 1), t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35); o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.4); }); return;
        }
        if (kind === "pat" || kind === "munch") {
          const o = AC.createOscillator(), m = kind === "munch"; o.type = m ? "square" : "sine"; o.frequency.setValueAtTime(m ? 190 : 170, t); o.frequency.exponentialRampToValueAtTime(m ? 90 : 70, t + 0.07);
          out.gain.setValueAtTime(m ? 0.03 : 0.12, t); out.gain.exponentialRampToValueAtTime(0.0001, t + 0.09); o.connect(out); o.start(t); o.stop(t + 0.1); return;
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
      const v = M.pt(view, p), c = [proj[0] * v[0], proj[5] * v[1] + proj[9] * v[2], -v[2]];
      return [(c[0] / c[2] * 0.5 + 0.5) * cv.clientWidth, (0.5 - c[1] / c[2] * 0.5) * cv.clientHeight];
    }
    function emote(text, o = {}) {
      const top = M.pt(matOf(head, T0), [0, 0.62, 0]), [x, y] = toScreen([top[0] * S.sqx, top[1] * S.sq, top[2] * S.sqx]);
      const e = document.createElement("span"), heart = o.heart;
      e.textContent = text;
      e.style.cssText = `position:absolute;left:${Math.min(cv.clientWidth - 60, Math.max(60, x + (o.dx || (heart ? 0 : 62))))}px;top:${Math.max(heart ? 76 : 82, y + (o.dy || 0))}px;transform:translate(-50%,-100%);white-space:nowrap;font-weight:800;line-height:1;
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
      S.idle = 0; S.act = null; S.mood = Math.min(1, S.mood + 0.08);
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
        voice("purr"); if (Math.random() < 0.4) addLove(1);
      } else if (h.part === "paw") {
        S.pawA[h.side < 0 ? 0 : 1] = 1; setFace("happy", 1); S.mouthT = 0.5;
        emote(pickOne(["แปะมือ!", "เมี้ยว~", "ไฮไฟว์!"])); voice("mew");
      } else {
        setFace("wide", 0.9); S.mouthT = 0.7; hop(2.6); S.earT = [1, 1];
        emote(pickOne(["เมี้ยว!", "ตกใจหมด!", "!"])); voice("meow");
      }
    }
    /* ---------- friendship: one small number kept on this device ---------- */
    const LV = [[0, "เพิ่งรู้จักกัน"], [15, "เริ่มคุ้นมือ"], [45, "สนิทกันแล้ว"], [100, "เพื่อนซี้"], [200, "คู่หูตลอดไป"]];
    let love = 0; try { love = Math.max(0, Math.min(9999, +localStorage.getItem("gen388:c3love") || 0)); } catch (e) {}
    const lvOf = n => LV.reduce((a, l, i) => n >= l[0] ? i : a, 0);
    function addLove(n) {
      const a = lvOf(love); love += n; try { localStorage.setItem("gen388:c3love", String(love)); } catch (e) {}
      const b = lvOf(love); paintLove();
      if (b > a) { setFace("happy", 2); hop(2.6); emote(LV[b][1] + "!", { ms: 2200 }); [-26, 0, 26].forEach((dx, i) => setTimeout(() => alive && emote("♥", { heart: true, dx }), 250 + i * 160)); voice("meow"); }
    }
    function wake() { S.idle = 0; S.act = null; if (S.sleeping) { S.sleeping = false; setFace("wide", 0.7); } }
    function stroke(h, d) { // the hand or the brush moves over the fur
      wake(); if (S.grumpy) return; const br = S.tool === "brush"; S.pet = S.t + 0.45; S.mood = Math.min(1, S.mood + d * 0.12); S.comb += d;
      const c = toCat(h.p); S.lean = Math.max(-1, Math.min(1, c[0] * 2.2)); setFace("happy", 0.7);
      if (S.t > S.purr) { S.purr = S.t + 0.95; voice("purr"); emote("♥", { heart: true, dx: (Math.random() - 0.5) * 60 }); }
      if (br) { S.shine = Math.min(1, S.shine + d * 0.05); }
      if (S.comb > (br ? 12 : 7)) { S.comb = 0; addLove(br ? 2 : 1); emote(br ? pickOne(["ขนฟูแล้ว!", "เงาวับ", "สบายจัง~"]) : h.part === "head" ? pickOne(["ครืดๆ", "ลูบอีก~", "ชอบๆ"]) : pickOne(["จั๊กจี้!", "อุ่นจัง"]), { small: true, dy: -30 }); }
    }
    function swat(at) { // hit at a point in the room with the nearer paw
      const c = toCat(at), i = Math.abs(c[0]) < 0.12 ? 1 - S.swat.i : c[0] < 0 ? 0 : 1; S.swat = { i, t: S.t, hit: false, at: c };
    }
    function feed() { const f = S.treat; if (!f.on || f.fly) return; if (S.grumpy) S.grumpy = S.t; f.fly = 0.001; f.from = f.p.slice(); }
    function eat() {
      S.treat.on = false; S.treat.fly = 0; S.full++; S.munch = 1.5; S.nextMunch = S.t; setFace("happy", 1.7); addLove(2);
      emote(pickOne(["หม่ำๆ", "อร่อย!", "ขออีกชิ้น~"])); [-18, 16].forEach((dx, i) => setTimeout(() => alive && emote("♥", { heart: true, dx }), 500 + i * 200));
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
      S.ptr = [e.clientX, e.clientY]; S.pt = S.t; S.down = true;
      const h = pick(e.clientX, e.clientY), tl = S.tool;
      if (tl === "wand") { wake(); g = { toy: true }; return; }
      if (tl === "yarn") { wake(); g = { toy: true }; S.ball.idle = 0; return; }
      if (tl === "treat") {
        wake(); g = { toy: true };
        if (S.full >= 4.3) { S.act = { k: "no", t: S.t, d: 1.1 }; emote("อิ่มแล้ว~"); voice("mrr"); return; }
        if (!S.treat.fly) { S.treat.on = true; S.treat.k = 0.3; S.treat.p = airAt(e.clientX, e.clientY, 0.95); } return;
      }
      if (tl === "brush" && h) { g = { brush: true, last: h.p }; S.brush.on = true; setBrush(h); return; }
      g = { x: e.clientX, y: e.clientY, t: performance.now(), moved: false, h, yaw: S.yaw, pitch: S.pitch };
      if (h) g.timer = setTimeout(() => { if (g && !g.moved) { g.held = true; S.hold = h; poke(h, true); } }, 320);
    });
    cv.addEventListener("pointermove", e => {
      if (e.pointerType === "mouse" || ptrs.has(e.pointerId)) { S.ptr = [e.clientX, e.clientY]; S.pt = S.t; }
      if (!ptrs.has(e.pointerId) || !g) return; ptrs.set(e.pointerId, [e.clientX, e.clientY]);
      if (ptrs.size === 2 && g.pinch) { const [a, b] = [...ptrs.values()]; S.dist = Math.min(7, Math.max(3, g.dist * g.pinch / Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1])))); return; }
      if (g.toy) return;
      if (g.brush || g.petting) { const h = pick(e.clientX, e.clientY); if (h) { const d = Math.hypot(...sub(h.p, g.last)); g.last = h.p; if (g.brush) setBrush(h); stroke(h, d); } return; }
      const dx = e.clientX - g.x, dy = e.clientY - g.y;
      if (!g.moved && Math.hypot(dx, dy) > 7 && !g.held) { clearTimeout(g.timer); if (g.h && g.h.part === "head" && S.tool === "hand" && !S.grumpy) { g.petting = true; g.last = g.h.p; return; } g.moved = true; }
      if (g.moved) { S.yaw = g.yaw - dx * 0.011; S.pitch = Math.min(0.9, Math.max(-0.05, g.pitch + dy * 0.008)); }
    });
    const up = e => {
      ptrs.delete(e.pointerId); if (!ptrs.size) S.down = false; if (!g) return; clearTimeout(g.timer);
      if (g.toy || g.brush || g.petting) { if (S.tool === "treat") feed(); S.brush.on = false; S.ball.idle = 0; if (!ptrs.size) g = null; return; }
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
    function setBrush(h) { const y = h.n, x = norm(cross(y, norm(sub(h.p, cam)))), z = cross(x, y), o = 0.05; S.brush.p = h.p.map((v, i) => v + y[i] * o); S.brush.m = [x[0], x[1], x[2], 0, y[0], y[1], y[2], 0, z[0], z[1], z[2], 0, 0, 0, 0, 1]; }

    /* ---------- toy bar and friendship pill ---------- */
    const TOOLS = [["hand", "มือ", "ถูหัวเพื่อลูบ แตะเพื่อจิ้ม กดค้างเพื่อบีบ", '<path d="M8 12V5.500a1.500 1.500 0 0 1 3 0V11m0-1V4a1.500 1.500 0 0 1 3 0v7m0-5.500a1.500 1.500 0 0 1 3 0V13c0 5-2 8-6 8-3 0-4.500-1.500-6-4l-2-3.500a1.500 1.500 0 0 1 2.500-1.500L8 14"/>'],
      ["wand", "ไม้ตกแมว", "เลื่อนนิ้วล่อให้ตะปบ", '<path d="M4 20L16 4M16 4c4 1 4 5 2 8"/><path d="M18 12c-3 1-4 4-3 8 3-1 5-4 3-8z" fill="currentColor"/>'],
      ["yarn", "ไหมพรม", "ลากลูกไหมไปหาแมว แล้วปล่อย", '<circle cx="12" cy="11" r="8"/><path d="M5 8c5-1 10 1 13 7M8 4.500c4 1 8 4 11 8M4.500 13c3 0 6 1 9 5.500M12 19c3 2 6 2 9 1"/>'],
      ["treat", "ขนม", "แตะเพื่อป้อนขนมปลา", '<path d="M3 12c3-6 10-6 14 0-4 6-11 6-14 0zM17 12l4-4v8z"/><circle cx="7.500" cy="11" r=".6" fill="currentColor"/>'],
      ["brush", "แปรง", "ถูบนตัวแมวเพื่อแปรงขน", '<rect x="3" y="6" width="12" height="6" rx="2"/><path d="M15 9h6M5 12v4M8 12v4M11 12v4M13.500 12v4"/>']];
    const ui = document.createElement("div"); ui.className = "c3ui";
    ui.innerHTML = `<style>.c3ui{position:absolute;inset:0;pointer-events:none;color:#2B2622}.c3love{position:absolute;left:12px;top:12px;display:flex;gap:8px;align-items:center;background:#FFFDF8;border:1.500px solid #EADFCB;border-radius:999px;padding:5px 12px 5px 9px;font-size:13px;font-weight:700}.c3love svg{width:16px;height:16px;color:#F28AA0}.c3love i{display:block;width:54px;height:6px;border-radius:9px;background:#EFE6D6;overflow:hidden}.c3love i b{display:block;height:100%;background:#F28AA0;border-radius:9px;transition:width .4s}
.c3tip{position:absolute;left:50%;bottom:78px;transform:translateX(-50%);background:rgba(43,38,34,.82);color:#FFFDF8;border-radius:999px;padding:5px 13px;font-size:13px;white-space:nowrap;opacity:0;transition:opacity .3s}.c3tip.on{opacity:1}
.c3bar{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);display:flex;gap:4px;padding:5px;border-radius:18px;background:#FFFDF8;border:1.500px solid #EADFCB;pointer-events:auto;max-width:calc(100% - 16px)}.c3bar button{border:0;background:none;color:#5A504A;font:inherit;font-size:12.500px;line-height:1.2;font-weight:600;border-radius:13px;min-width:58px;min-height:50px;padding:5px 4px;display:grid;justify-items:center;align-content:center;gap:2px;cursor:pointer;white-space:nowrap}.c3bar button:hover{background:#F4ECDD}.c3bar button[aria-pressed=true]{background:#2B2622;color:#FFFDF8}.c3bar button:focus-visible{outline:3px solid #2C6E7A;outline-offset:1px}.c3bar svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.800;stroke-linecap:round;stroke-linejoin:round}@media(max-width:420px){.c3bar{gap:1px}.c3bar button{min-width:54px;font-size:12px}}</style>
      <div class="c3love"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21C5 15 2 12 2 8a5 5 0 0 1 10-2 5 5 0 0 1 10 2c0 4-3 7-10 13z"/></svg><span></span><i><b></b></i></div><div class="c3tip" role="status"></div>
      <div class="c3bar" role="group" aria-label="ของเล่น">${TOOLS.map(t => `<button type="button" data-tool="${t[0]}" aria-pressed="${t[0] === "hand"}"><svg viewBox="0 0 24 24" aria-hidden="true">${t[3]}</svg>${t[1]}</button>`).join("")}</div>`;
    host.appendChild(ui);
    const tipEl = ui.querySelector(".c3tip"); let tipT = 0;
    function paintLove() { const i = lvOf(love), a = LV[i][0], b = LV[i + 1] ? LV[i + 1][0] : 0; ui.querySelector(".c3love span").textContent = LV[i][1]; ui.querySelector(".c3love b").style.width = (b ? Math.round((love - a) / (b - a) * 100) : 100) + "%"; }
    paintLove();
    function setTool(k) {
      const t = TOOLS.find(x => x[0] === k); if (!t) return; S.tool = k; wake(); S.treat.on = false; S.treat.fly = 0; S.brush.on = false; S.pt = -9;
      ui.querySelectorAll("[data-tool]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.tool === k)));
      if (k === "wand" || k === "treat") S.turnT = S.grumpy ? S.turnT : S.yaw; // look at the player
      if (k === "yarn") { S.pitchT = 0.34; const a = S.yaw + 0.5; S.ball.p = [Math.sin(a) * 1.02, 0, Math.cos(a) * 1.02]; S.ball.v = [0, 0, 0]; S.ball.idle = 0; }
      if (k === "wand") { setFace("wide", 0.8); voice("bell"); }
      tipEl.textContent = t[2]; tipEl.classList.add("on"); clearTimeout(tipT); tipT = setTimeout(() => tipEl.classList.remove("on"), 3600);
    }
    ui.addEventListener("click", e => { const b = e.target.closest("[data-tool]"); if (b) setTool(b.dataset.tool); });

    /* ---------- one step of play: toys, paws, gaze ---------- */
    const mix3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    const HP = [0, 1.28, 0.06], mouthW = () => M.pt(matOf(head, T0), [0, -0.18, 0.56]);
    function play(dt) {
      const fresh = S.ptr && S.t - S.pt < 2.5, right = norm(cross([0, 1, 0], sub(cam, [0, 0.78, 0]))); let look = null, w = 0;
      // feather wand on a string
      if (S.tool === "wand") {
        const T = S.toy, fr = [Math.sin(S.yaw), 0, Math.cos(S.yaw)], goal = (S.down || fresh) && S.ptr ? airAt(S.ptr[0], S.ptr[1], 0.85) : [0, 1, 2].map(i => right[i] * Math.sin(S.t * 1.15) * 0.62 + fr[i] * 0.85 + (i === 1 ? 1.0 + Math.sin(S.t * 1.9) * 0.34 : 0));
        goal[1] = Math.max(0.22, Math.min(2.1, goal[1]));
        const L0 = Math.hypot(goal[0], goal[2]), lim = 1.3; if (L0 > lim) { goal[0] *= lim / L0; goal[2] *= lim / L0; }
        for (let i = 0; i < 3; i++) { T.v[i] += (75 * (goal[i] - T.p[i]) - 8 * T.v[i]) * dt; T.p[i] += T.v[i] * dt; }
        const vx = dot(T.v, right); T.a += (Math.max(-1.1, Math.min(1.1, -vx * 0.35)) - T.a) * Math.min(1, dt * 9); T.b = Math.sin(S.t * 5) * 0.12; T.h = fr.map(v => v * 0.1); T.r = right;
        look = T.p; w = 0.95; S.idle = 0; S.hunt = 1;
        const c = toCat(T.p), near = dist(c, [0, 0.7, 0.25]);
        if (!S.grumpy && near < 0.95 && c[2] > 0.1 && S.t - S.swat.t > 0.5) swat(T.p);
        if (S.t - S.swat.t < 0.4) S.swat.at = c;
        if (!S.grumpy && c[1] > 1.75 && S.lift < 0.01 && Math.random() < dt * 1.6) { hop(2.7); swat(T.p); }
        if (!S.grumpy && Math.abs(Math.atan2(c[0], c[2])) > 1.1) S.turnT = S.turn + Math.atan2(c[0], c[2]);
      } else S.hunt = 0;
      // yarn ball on the floor
      if (S.tool === "yarn") {
        const B = S.ball, half = Math.tan(0.31) * Math.hypot(cam[0], cam[2]) * cv.width / Math.max(1, cv.height), lim = Math.min(1.45, Math.max(1.02, half * 0.86)); B.idle += dt;
        if (S.down && S.ptr) { const f = floorAt(S.ptr[0], S.ptr[1]); if (f) { for (const i of [0, 2]) { B.v[i] += (70 * (f[i] - B.p[i]) - 11 * B.v[i]) * dt; } B.idle = 0; } }
        const sp0 = Math.hypot(B.v[0], B.v[2]); if (sp0 > 5) { B.v[0] *= 5 / sp0; B.v[2] *= 5 / sp0; }
        if (!S.down) { const fr = Math.exp(-dt * 0.9); B.v[0] *= fr; B.v[2] *= fr; if (B.idle > 1.4 && sp0 < 0.25) { B.v[0] -= B.p[0] * dt * 0.9; B.v[2] -= B.p[2] * dt * 0.9; } }
        B.p[0] += B.v[0] * dt; B.p[2] += B.v[2] * dt; let d = Math.hypot(B.p[0], B.p[2]) || 0.01;
        const bounce = (R, sg) => { const n = [B.p[0] / d, 0, B.p[2] / d], v = dot(B.v, n); if (v * sg > 0) { B.v[0] -= n[0] * v * 1.6; B.v[2] -= n[2] * v * 1.6; } B.p[0] = n[0] * R; B.p[2] = n[2] * R; d = R; };
        if (d > lim) bounce(lim, 1); if (d < 0.8) bounce(0.8, -1);
        const sp = Math.hypot(B.v[0], B.v[2]); if (sp > 0.001) { const ax = [B.v[2] / sp, 0, -B.v[0] / sp], a = sp * dt / BR, c = Math.cos(a), s = Math.sin(a), t = 1 - c, [x, y, z] = ax; B.m = M.mul([t * x * x + c, t * x * y + s * z, t * x * z - s * y, 0, t * x * y - s * z, t * y * y + c, t * y * z + s * x, 0, t * x * z + s * y, t * y * z - s * x, t * z * z + c, 0, 0, 0, 0, 1], B.m); }
        look = [B.p[0], BR, B.p[2]]; w = 0.95; S.idle = 0; S.hunt = 1;
        const c = toCat(look), an = Math.atan2(c[0], c[2]); if (!S.grumpy && Math.abs(an) > 0.75) S.turnT = S.turn + an;
        if (!S.grumpy && d < 0.98 && Math.abs(an) < 0.7 && S.t - S.swat.t > 0.75) swat(look);
        if (S.t - S.swat.t < 0.4) S.swat.at = c;
      }
      // did the paw reach the toy?
      const age = S.t - S.swat.t;
      if (!S.swat.hit && age > 0.13) {
        const q = S.paw[S.swat.i].p, wand = S.tool === "wand", tp = wand ? S.toy.p : S.ball.p; S.swat.hit = age > 0.3;
        if ((wand || S.tool === "yarn") && dist(toCat([tp[0], wand ? tp[1] - 0.1 : BR, tp[2]]), q) < (wand ? 0.3 : 0.42)) {
          S.swat.hit = true; S.hits++; voice(wand ? "bell" : "pat"); S.mood = Math.min(1, S.mood + 0.1);
          if (wand) { S.toy.v[0] += (Math.random() - 0.5) * 7; S.toy.v[1] += 2.5; S.toy.v[2] += (Math.random() - 0.5) * 3; }
          else { const a = Math.atan2(S.ball.p[0], S.ball.p[2]) + (Math.random() - 0.5) * 1.3, v = 1.5 + Math.random() * 1.2; S.ball.v = [Math.sin(a) * v, 0, Math.cos(a) * v]; S.ball.idle = 0; }
          if (S.hits % 4 === 0) { addLove(1); setFace("happy", 0.8); emote(pickOne(wand ? ["จับได้!", "ตะปบ!", "อีกรอบ!"] : ["แปะ!", "กลิ้งไปแล้ว", "เอามานี่~"])); if (S.hits % 8 === 0) voice("mew"); }
        }
      }
      // fish treat: follows the finger, then flies to the mouth
      const F = S.treat;
      if (S.tool === "treat" && F.on) {
        F.k += (1 - F.k) * Math.min(1, dt * 14); const mo = mouthW();
        if (F.fly) { F.fly = Math.min(1, F.fly + dt * 3.2); const e = F.fly * F.fly * (3 - 2 * F.fly); F.p = mix3(F.from, mo, e); F.p[1] += Math.sin(F.fly * Math.PI) * 0.12; if (F.fly > 0.72) F.k = 1 - (F.fly - 0.72) * 2.2; if (F.fly >= 1) eat(); }
        else if (S.ptr) { F.p = mix3(F.p, airAt(S.ptr[0], S.ptr[1], 0.95), Math.min(1, dt * 16)); if (dist(F.p, mo) < 0.34) feed(); }
        look = F.p; w = 0.9; S.idle = 0; if (!S.grumpy) S.mouthT = Math.max(S.mouthT, F.fly ? 0.12 : 0.04);
      }
      if (S.munch > 0) { S.munch -= dt; S.idle = 0; if (S.t > S.nextMunch) { S.nextMunch = S.t + 0.24; voice("munch"); } }
      S.full = Math.max(0, S.full - dt / 12); S.shine = Math.max(0, S.shine - dt / 90);
      // idle habits
      if (S.act && S.t - S.act.t > S.act.d) S.act = null;
      if (!reduce && S.tool === "hand" && !S.act && S.idle > 4 && S.idle < 22 && S.t > S.nextAct && !S.grumpy && L.prop !== "bot") { S.nextAct = S.t + 5 + Math.random() * 4; const k = pickOne(["wash", "wash", "yawn", "look"]); S.act = { k, t: S.t, d: k === "wash" ? 3.2 : k === "yawn" ? 1.7 : 2.4, s: Math.random() < 0.5 ? -1 : 1 }; if (k === "yawn") setFace("happy", 1.5); if (k === "wash") setFace("happy", 3); }
      const A = S.act, au = A ? (S.t - A.t) / A.d : 0, bump = A ? Math.min(1, Math.sin(au * Math.PI) * 2.2) : 0;
      // gaze: toy, finger, or the player
      if (!look && S.tool === "hand" && fresh && !S.down) { look = airAt(S.ptr[0], S.ptr[1], 1.4); w = 0.55; }
      let hy, hx; const camYaw = wrapA(S.yaw - S.turn);
      if (look) { const c = sub(toCat(look), HP), y = Math.atan2(c[0], c[2]), p = Math.atan2(c[1], Math.hypot(c[0], c[2])); hy = Math.max(-0.8, Math.min(0.8, y * w)); hx = Math.max(-0.42, Math.min(0.2, -p * w * 0.8)); S.gx += (Math.max(-1, Math.min(1, y - hy)) - S.gx) * Math.min(1, dt * 10); S.gy += (Math.max(-1.4, Math.min(1, p + hx)) - S.gy) * Math.min(1, dt * 10); }
      else { hy = Math.max(-0.6, Math.min(0.6, camYaw * 0.45)); hx = -S.pitch * 0.25; S.gx *= 1 - Math.min(1, dt * 5); S.gy *= 1 - Math.min(1, dt * 5); }
      if (S.sleeping) { hy = 0; hx = 0.22; }
      if (S.grumpy) { hy = -0.35 + Math.sin(S.t * 3) * 0.04; hx = 0; }
      let tilt = 0;
      if (S.pet > S.t) { tilt = -S.lean * 0.22; hx -= 0.1; } if (A && A.k === "wash") { tilt = 0.2 * bump; hx += 0.16 * bump; hy += 0.12 * bump; } if (A && A.k === "look") hy += A.s * 0.55 * bump; if (A && A.k === "yawn") { hx -= 0.22 * bump; S.mouthT = Math.max(S.mouthT, bump > 0.5 ? 0.05 : 0); } if (A && A.k === "no") hy += Math.sin(au * 22) * 0.3 * (1 - au);
      const k = Math.min(1, dt * (S.hunt ? 11 : 7)); S.hy += (hy - S.hy) * k; S.hx += (hx - S.hx) * k; S.tk = (S.tk || 0) + (tilt - (S.tk || 0)) * Math.min(1, dt * 7);
      // paws
      [0, 1].forEach(i => {
        const s = i ? 1 : -1, q = S.paw[i]; let p = PAW0(s), rot = 0, sp = 16; const hf = Math.min(1, S.pawA[i] * 2.5);
        if (L.prop === "kbd" && !S.sleeping) { const on = Math.sin(S.t * 0.7) > -0.5, z = on ? Math.max(0, Math.sin(S.t * 13 + i * Math.PI)) : 0; p = [s * 0.17, 0.155 + (reduce ? 0 : z * 0.055), 0.72]; rot = 0.12 - z * 0.2; }
        if (L.prop === "bot") { p = [s * 0.17, 0.3, 0.68]; rot = -0.35; }
        if (S.grumpy && L.prop === "none") p = [s * 0.13, 0.1, 0.45];
        if (A && A.k === "wash" && i === 1 && L.prop === "none") { p = mix3(p, [0.2 + Math.sin(S.t * 7) * 0.03, 1.02 + Math.sin(S.t * 7) * 0.07, 0.56], bump); rot = -1.25 * bump; }
        if (age < 0.42 && S.swat.i === i && S.swat.at) { const e = Math.sin(Math.min(1, age / 0.42) * Math.PI), t = S.swat.at.slice(); t[2] += 0.02; p = mix3(p, t, Math.min(1, e * 1.35)); rot = -0.9 * e; sp = 34; }
        if (hf > 0.01) { p = mix3(p, [s * 0.5, 0.96 + Math.sin(S.t * 15) * 0.05 * hf, 0.6], hf); rot = -1.35 * hf; }
        const sh = SHO(s), d = sub(p, sh), l = Math.hypot(...d); if (l > 0.74) p = sh.map((v, n) => v + d[n] * 0.74 / l);
        const e = Math.min(1, dt * sp); q.p = mix3(q.p, p, e); q.r += (rot - q.r) * e;
      });
      // tail: slow swish, quick flick when hunting, lash when cross, wrapped around when asleep
      const am = S.grumpy ? 1.5 : S.sleeping ? 0.1 : S.hunt ? 0.8 : 0.7 + S.mood * 0.6, fr = S.grumpy ? 8 : S.hunt ? 4.5 : 1.7 + S.mood * 1.4; S.tp = (S.tp || 0) + dt * fr; S.cu = (S.cu || 0) + ((S.sleeping ? 1 : 0) - (S.cu || 0)) * Math.min(1, dt * 1.5);
      const a1 = Math.sin(S.tp) * am, a2 = Math.sin(S.tp - 0.9) * am, C0 = TAIL0, sl = [[0.05, 0.16, -0.5], [0.75, 0.05, -0.75], [1.0, 0.1, 0.05], [0.52, 0.1, 0.55]];
      tailMesh([C0[0], [C0[1][0] + a1 * 0.06, C0[1][1], C0[1][2]], [C0[2][0] + a1 * 0.16, C0[2][1] + a1 * 0.05, C0[2][2] + a1 * 0.1], [C0[3][0] + a2 * 0.26, C0[3][1] - Math.abs(a2) * 0.05, C0[3][2] + a2 * 0.2]].map((p, i) => mix3(p, sl[i], S.cu)), tail.f);
      gl.bindBuffer(gl.ARRAY_BUFFER, tail.vb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, tail.f);
    }

    /* ---------- draw ---------- */
    let T0 = { hy: 0, hx: 0, tilt: 0, breath: 0, bob: 0, bell: 0 };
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
      if (P.lite && (f === "grumpy" || L.dark)) return null;
      if (P.eye === 2) m = M.mul(m, M.tr(S.gx * 0.022, S.gy * 0.018, 0));
      if (P.name === "pupil" && S.hunt && L.dark) m = M.mul(m, M.sc(1.35, 1.08, 1));
      if (P.eye === 2 && (f === "happy" || f === "squint" || f === "sleep")) return null;
      if (P.eye === 4) return f === "happy" ? m : f === "sleep" ? chain(m, M.tr(0, -0.02, 0), M.sc(1, -0.7, 1)) : null;
      if (P.eye === 1) {
        if (f === "happy" || f === "sleep") return null;
        if (f === "squint") return chain(m, M.rz(s * 0.55), M.sc(1.15, 0.16, 1));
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
      perfTick(now - last); const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now; S.t += dt;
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
      if (S.pitchT != null) { S.pitch += (Math.max(S.pitch, S.pitchT) - S.pitch) * Math.min(1, dt * 5); if (S.pitch > S.pitchT - 0.01) S.pitchT = null; }
      S.turn += wrapA(S.turnT - S.turn) * Math.min(1, dt * 5);
      S.earBack += ((S.grumpy ? 1 : 0) - S.earBack) * Math.min(1, dt * 8);
      S.fluff += ((S.grumpy ? 2.2 : 1 + S.shine * 0.2) - S.fluff) * Math.min(1, dt * 6);
      S.blush += ((S.face === "happy" || S.face === "squint" ? 1.55 : 1) - S.blush) * Math.min(1, dt * 8);
      S.mouthT = Math.max(0, S.mouthT - dt); S.mouth += ((S.munch > 0 ? (Math.sin(S.t * 26) > 0.2 ? 0.55 : 0) : S.mouthT > 0 ? (S.act && S.act.k === "yawn" ? 1.5 : 1) : 0) - S.mouth) * Math.min(1, dt * 14);
      S.pawA = S.pawA.map(a => Math.max(0, a - dt * 0.9));
      if (S.t > S.nextBlink) { S.blink = 1; S.nextBlink = S.t + 2.5 + Math.random() * 3; }
      S.blink = Math.max(0, S.blink - dt * 7);
      S.mood = Math.max(0, S.mood - dt * 0.05);
      ROOT = chain(M.tr(0, S.lift, 0), M.ry(S.turn));
      const sleepy = S.sleeping ? 1 : 0;
      play(dt);
      T0 = {
        hy: S.hy + Math.sin(S.t * 0.7) * 0.04, hx: S.hx + Math.sin(S.t * 1.1) * 0.02 + (S.munch > 0 ? Math.sin(S.t * 26) * 0.025 : 0),
        tilt: S.tilt + S.tk + Math.sin(S.t * 0.9) * 0.035 + sleepy * 0.12,
        breath: Math.sin(S.t * (sleepy ? 1.2 : 2.2)) * (sleepy ? 0.022 : 0.012), bob: S.bob, bell: Math.sin(S.t * 2.2 + 1) * 0.12 + S.tilt * 0.6 + S.liftV * 0.05
      };
      resize();
      gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      cam = camPos(); proj = M.persp(0.62, cv.width / Math.max(1, cv.height), 0.1, 40); SHIFT = BAR * 0.62 / Math.max(200, cv.clientHeight); proj[9] = -SHIFT; view = M.look(cam, [0, 0.78, 0], [0, 1, 0]);
      gl.uniformMatrix4fv(U.uProj, false, proj); gl.uniformMatrix4fv(U.uView, false, view); gl.uniform3fv(U.uCam, cam);
      gl.uniform4fv(U.uDent, dents.flatMap(d => [...d.p, d.s]));
      gl.uniform3fv(U.uP1, L.p1); gl.uniform3fv(U.uP2, L.p2); gl.uniform1f(U.uCoat, L.coat); gl.uniform1f(U.uTime, reduce ? 0 : S.t); gl.uniform1f(U.uA2C, A2C ? 1 : 0); gl.uniform1f(U.uDark, L.dark ? 1 : 0);
      // shadow first, blended, no depth write; it shrinks while the cat is in the air
      const sh = Math.max(0.55, 1 - S.lift * 0.9);
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.uniform1f(U.uDentK, 1); gl.uniform4fv(U.uRad, [0, 0, 0, 0]);
      bind(shadow); gl.uniform1f(U.uMode, 1); gl.uniform1f(U.uShell, 0); gl.uniform3fv(U.uSquash, [S.sqx * sh, 1, S.sqx * sh]);
      gl.uniformMatrix4fv(U.uModel, false, shadow.rest); gl.drawElements(gl.TRIANGLES, shadow.n, gl.UNSIGNED_SHORT, 0);
      if (S.tool === "yarn") { gl.uniform3fv(U.uSquash, [1, 1, 1]); gl.uniformMatrix4fv(U.uModel, false, M.mul(M.tr(S.ball.p[0], 0.004, S.ball.p[2]), M.sc(0.26, 1, 0.26))); gl.drawElements(gl.TRIANGLES, shadow.n, gl.UNSIGNED_SHORT, 0); }
      gl.disable(gl.BLEND); gl.depthMask(true); gl.uniform1f(U.uMode, 0); gl.uniform3fv(U.uSquash, [S.sqx, S.sq, S.sqx]);
      const mats = new Map(), masked = L.face === "mask", MASKED = { muzzle: 1, nose: 1, mouth: 1, omouth: 1, tongue: 1 }, SQ = [S.sqx, S.sq, S.sqx], ONE = [1, 1, 1];
      gl.uniform1f(U.uShine, S.shine); gl.uniform1f(U.uPuff, 1);
      const hm = matOf(head, T0), HC = [hm[12], hm[13], hm[14], 1], NORAD = [0, 0, 0, 0];
      const onHead = P => P === head || P.parent === head;
      const radOf = P => onHead(P) ? HC : P.radC ? [...M.pt(ROOT, P.radC), 1] : NORAD;
      for (const P of parts) {
        if (P.shadow || (P.acc && !accOn(P.acc))) continue;
        if (P.toy && !(P.toy === S.tool && (P.toy === "treat" ? S.treat.on : P.toy === "brush" ? S.brush.on : true))) continue;
        if (P.bean && S.paw[P.side < 0 ? 0 : 1].r > -0.25) continue;
        if (masked && MASKED[P.name]) continue;
        let m = matOf(P, T0);
        if (P.eye) { m = faceMat(P, m); if (!m) continue; }
        if (P.name === "omouth" || P.name === "tongue") { if (S.mouth < 0.05) continue; m = M.mul(m, M.sc(S.mouth, S.mouth, 1)); }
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
        gl.uniform4fv(U.uRad, radOf(P)); gl.uniform1f(U.uGlow, P.glow ? (typeof P.glow === "function" ? P.glow() : P.glow) : 0); gl.uniform1f(U.uAO, P.toy ? 0 : 1); gl.uniform3fv(U.uSquash, P.toy ? ONE : SQ);
        gl.uniform1f(U.uDentK, P.swing || P.toy || (P.acc && !onHead(P)) ? 0 : 1); gl.uniform1f(U.uLayer, 0); gl.uniform1f(U.uShell, 0); gl.uniform1f(U.uFaceK, 0); gl.drawElements(gl.TRIANGLES, P.n, gl.UNSIGNED_SHORT, 0);
      }
      // fur shells (alpha-tested strands, outer layers thinner); the tail puffs up when grumpy
      gl.uniform1f(U.uDentK, 1); gl.uniform1f(U.uGlow, 0); gl.uniform1f(U.uAO, 1); gl.uniform3fv(U.uSquash, SQ);
      if (A2C) gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
      for (let i = 1; i <= SHELLS; i++) {
        gl.uniform1f(U.uLayer, i / SHELLS);
        for (const P of parts) {
          if (!P.fur || !mats.has(P)) continue;
          if (SHORT[P.name] && i % 2 && i !== SHELLS) continue; // short fur needs half the layers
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
      el: cv, setLook, pick, setTool, S, love: () => love, quality: () => ({ level: qi, shells: SHELLS, dpr: QL[qi][1] }), perfTick, poke: (part, hold, at) => (hold && (S.hold = { part }), poke({ part, side: 1, p: M.pt(ROOT, at ? at : part === "head" ? [0, 1.5, 0.5] : part === "paw" ? [0.22, 0.12, 0.6] : [0, 0.6, 0.5]) }, !!hold)), release,
      destroy() { alive = false; cancelAnimationFrame(raf); document.removeEventListener("visibilitychange", vis); const x = gl.getExtension("WEBGL_lose_context"); x && x.loseContext(); cv.remove(); fx.remove(); ui.remove(); clearTimeout(tipT); try { AC && AC.close(); } catch (e) {} }
    };
  }
  window.CAT3D = { mount };
})();
