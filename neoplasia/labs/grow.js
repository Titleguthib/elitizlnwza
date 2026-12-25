/* จานเพาะเนื้องอก: a small cell-by-cell model of tumour growth. Every cell lives on a hexagonal grid, needs oxygen,
   divides, dies, mutates and competes. Teaching model only: the rates are chosen to show the ideas, not measured. */
(() => {
"use strict";
const GW = 128, GH = 92, NN = GW * GH;
const KRAS = 1, P53 = 2, TERT = 4, VEGF = 8, INV = 16, PDL1 = 32, RES = 64;
const GENES = [[KRAS, "KRAS", "คันเร่งค้าง แบ่งตัวเร็วขึ้น", "P23–24"], [P53, "TP53", "เบรกหาย ไม่ยอมตายเมื่อขาดออกซิเจน และกลายพันธุ์ง่ายขึ้น", "P44–45"], [TERT, "Telomerase", "แบ่งได้ไม่จำกัดรอบ", "P49"], [VEGF, "VEGF", "เรียกหลอดเลือดใหม่มาเลี้ยง", ""], [INV, "E-cadherin หาย", "หลุดจากเพื่อน แทรกเข้าเนื้อเยื่อ", ""], [PDL1, "PD-L1", "หลบเม็ดเลือดขาว", ""]];
const COL = [[94, 214, 255], [255, 122, 182], [255, 209, 92], [142, 240, 142], [190, 150, 255], [255, 150, 96], [110, 235, 214], [255, 110, 110], [208, 232, 110], [140, 170, 255], [255, 178, 220], [230, 190, 140]];
const EMPTY = 0, NORM = 1, TUM = 2, NEC = 3, VES = 4, CAP = 5;
const nb = new Int32Array(NN * 6).fill(-1);
for (let r = 0; r < GH; r++) for (let c = 0; c < GW; c++) { const o = r & 1 ? 0 : -1, L = [[r, c - 1], [r, c + 1], [r - 1, c + o], [r - 1, c + o + 1], [r + 1, c + o], [r + 1, c + o + 1]]; L.forEach(([y, x], k) => { if (y >= 0 && y < GH && x >= 0 && x < GW) nb[(r * GW + c) * 6 + k] = y * GW + x; }); }

function Sim() {
  const typ = new Uint8Array(NN), cl = new Uint16Array(NN), age = new Uint8Array(NN), born = new Uint8Array(NN), o2 = new Float32Array(NN), o3 = new Float32Array(NN), S = { typ, cl, age, born, o2, t: 0, clones: [], hist: [], n: 0, nec: 0, mets: 0, peak: 0, div: 0, still: 0, rx: { chemo: 0, kras: 0, vegf: 0, pd1: 0 }, ev: [], hyp: 0 };
  const rnd = Math.random;
  S.reset = () => { typ.fill(NORM); cl.fill(0); age.fill(0); born.fill(255); o2.fill(.8); S.t = 0; S.clones = []; S.hist = []; S.n = S.nec = S.mets = S.peak = S.div = S.still = S.hyp = 0; S.ev = []; S.rx = { chemo: 0, kras: 0, vegf: 0, pd1: 0 }; for (let y = 6; y < GH; y += 15) for (let x = 6 + (y % 2) * 7; x < GW; x += 16) { const i = Math.min(GH - 1, Math.round(y + rnd() * 6 - 3)) * GW + Math.min(GW - 1, Math.round(x + rnd() * 7 - 3)); typ[i] = VES; } for (let k = 0; k < 120; k++) diffuse(); };
  const diffuse = () => { for (let i = 0, j = 0; i < NN; i++, j += 6) { const t = typ[i]; if (t === VES) { o3[i] = 1; continue; } let s = 0, n = 0; for (let k = 0; k < 6; k++) { const q = nb[j + k]; if (q >= 0) { s += o2[q]; n++; } } o3[i] = s / n * (t === TUM ? .987 : t === NORM ? .9975 : .9985); } o2.set(o3); };
  const clone = (parent, mut) => { const id = S.clones.length; S.clones.push({ id, parent, mut, n: 0, max: 0, t: S.t, c: COL[id % COL.length] }); return id; };
  S.seed = (i, mut) => { if (S.clones.length > 60) return -1; const old = typ[i] === TUM ? cl[i] : -1, m = old >= 0 ? S.clones[old].mut | mut : mut, id = clone(old, m); typ[i] = TUM; cl[i] = id; age[i] = old >= 0 ? age[i] : 0; born[i] = 0; for (let k = 0; k < 6; k++) { const q = nb[i * 6 + k]; if (q >= 0 && typ[q] !== VES) { typ[q] = TUM; cl[q] = id; age[q] = 0; born[q] = 0; } } S.still = 0; count(); return id; };
  S.cut = (i, R) => { const r0 = i / GW | 0, c0 = i % GW; for (let r = 0; r < GH; r++) for (let c = 0; c < GW; c++) if (Math.hypot(c - c0, (r - r0) * .866) < R) { const j = r * GW + c; if (typ[j] !== VES) { typ[j] = EMPTY; born[j] = 255; } } count(); };
  const count = () => { for (const c of S.clones) c.n = 0; let n = 0, k = 0, h = 0; for (let i = 0; i < NN; i++) { if (typ[i] === TUM) { S.clones[cl[i]].n++; n++; if (o2[i] < .22) h++; } else if (typ[i] === NEC) k++; } S.n = n; S.nec = k; S.hyp = h; S.peak = Math.max(S.peak, n); for (const c of S.clones) c.max = Math.max(c.max, c.n); };
  S.step = () => {
    S.t++; for (let k = 0; k < 5; k++) diffuse(); let dv = 0; const st = 7919, off = Math.floor(rnd() * NN), rx = S.rx;
    for (let z = 0, i = off; z < NN; z++, i = (i + st) % NN) {
      const t = typ[i], j = i * 6; if (born[i] < 255) born[i]++;
      if (t === TUM) {
        const m = S.clones[cl[i]].mut, ox = o2[i], p5 = m & P53;
        if (ox < (p5 ? .045 : .1) && rnd() < .07) { typ[i] = NEC; continue; }
        if (!p5 && ox < .2 && rnd() < .03) { typ[i] = EMPTY; continue; }
        if (rnd() < .0022) { typ[i] = EMPTY; continue; }
        const pdl = m & PDL1; let edge = 0, ves = -1; for (let k = 0; k < 6; k++) { const q = nb[j + k]; if (q < 0) continue; if (typ[q] === NORM || typ[q] === EMPTY) edge++; else if (typ[q] === VES) ves = q; }
        if (edge && rnd() < (pdl ? (rx.pd1 ? .075 : 0) : .0045)) { typ[i] = EMPTY; continue; }
        if (rx.kras && (m & KRAS) && !(m & RES) && rnd() < .06) { typ[i] = EMPTY; continue; }
        if ((m & INV) && ves >= 0 && rnd() < .0014) { S.mets++; S.ev.push("met"); }
        const kr = (m & KRAS) && !(rx.kras && !(m & RES)); let p = .085 * (kr ? 2.3 : 1) * Math.min(1, Math.max(0, (ox - .1) / .3)) * (m & RES ? .82 : 1); if (!(m & TERT) && age[i] >= 11) p = 0;
        if (rnd() < p) {
          if (rx.chemo && rnd() < (p5 ? .36 : .85)) { typ[i] = EMPTY; continue; }
          const q = nb[j + Math.floor(rnd() * 6)]; if (q < 0) continue; const tq = typ[q]; let ok = tq === EMPTY || tq === NEC;
          if (tq === NORM || tq === CAP) { if (m & INV) ok = true; else { let s = 0; for (let k = 0; k < 6; k++) { const w = nb[q * 6 + k]; if (w >= 0 && typ[w] === TUM) s++; } ok = s >= 3 && rnd() < (tq === CAP ? .55 : .95) || (s === 2 && rnd() < .3); } }
          if (ok) { let id = cl[i]; if (S.clones.length < 60 && rnd() < (p5 ? .00055 : .00016)) { const a = GENES.map(x => x[0]).filter(b => !(m & b)); if ((m & KRAS) && !(m & RES)) a.push(RES, RES, RES); if (a.length) { const b = a[Math.floor(rnd() * a.length)]; id = clone(id, m | b); S.ev.push(["mut", b, id]); } } typ[q] = TUM; cl[q] = id; age[i] = Math.min(250, age[i] + 1); age[q] = age[i]; born[q] = 0; dv++; }
        } else if ((m & INV) && rnd() < .035) { const q = nb[j + Math.floor(rnd() * 6)]; if (q >= 0 && (typ[q] === NORM || typ[q] === CAP || typ[q] === EMPTY)) { const tq = typ[q]; typ[q] = TUM; cl[q] = cl[i]; age[q] = age[i]; born[q] = 40; typ[i] = tq === CAP ? NORM : tq; } }
        if ((m & VEGF) && !rx.vegf && ox > .06 && ox < .3 && rnd() < .0016) { typ[i] = VES; born[i] = 0; }
      } else if (t === VES) { let s = 0, v = 0; for (let k = 0; k < 6; k++) { const q = nb[j + k]; if (q >= 0 && typ[q] === TUM) { s++; if (S.clones[cl[q]].mut & VEGF) v = 1; } } if (s >= 5 && rnd() < (v && !rx.vegf ? .0004 : rx.vegf ? .03 : .012)) typ[i] = NEC; }
      else if (t === EMPTY) { let s = 0; for (let k = 0; k < 6; k++) { const q = nb[j + k]; if (q >= 0 && typ[q] === NORM) s++; } if (s >= 2 && rnd() < .05) { typ[i] = NORM; born[i] = 0; } }
      else if (t === NORM) { let s = 0; for (let k = 0; k < 6; k++) { const q = nb[j + k]; if (q >= 0 && typ[q] === TUM && !(S.clones[cl[q]].mut & INV)) s++; } if (s >= 2 && rnd() < .03) typ[i] = CAP; }
      else if (t === CAP) { let s = 0; for (let k = 0; k < 6; k++) { const q = nb[j + k]; if (q >= 0 && (typ[q] === TUM || typ[q] === CAP)) s++; } if (!s && rnd() < .02) typ[i] = NORM; }
      else if (t === NEC && rnd() < .0006) typ[i] = EMPTY;
    }
    S.div = S.div * .9 + dv * .1; count(); S.still = S.n > 30 && dv < Math.max(1, S.n * .02) ? S.still + 1 : 0;
    if (S.t % 2 === 0 && S.clones.length) { S.hist.push(S.clones.map(c => c.n)); if (S.hist.length > 700) S.hist = S.hist.filter((_, i) => i % 2); }
  };
  S.reset(); return S;
}

const VS = `#version 300 es
in vec2 p; in vec4 c; in vec4 d; uniform vec2 res; uniform float cell; out vec3 col; flat out int kind; out float ox; out float seed; out float al;
void main(){ gl_Position=vec4(p.x/res.x*2.-1.,1.-p.y/res.y*2.,0.,1.); kind=int(c.a*255.+.5); col=c.rgb; ox=d.x; seed=d.y; float g=min(1.,d.z*255./9.); al=g; gl_PointSize=cell*(kind==2?mix(.6,1.3,g):kind==4?1.75:kind==5?1.45:1.18); }`;
const FS = `#version 300 es
precision highp float; in vec3 col; flat in int kind; in float ox; in float seed; in float al; out vec4 o; uniform float t; uniform int showO;
float h(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}
void main(){ vec2 q=gl_PointCoord*2.-1.; float a=atan(q.y,q.x), s=seed*6.28318; float R=.86+.07*sin(3.*a+s)+.05*sin(5.*a-s*2.); float d=length(q)/R; vec3 c=vec3(0.); float A=0.;
 if(kind==1){ float m=smoothstep(.62,.86,d)*(1.-smoothstep(.9,1.02,d)); float n=1.-smoothstep(.2,.36,length(q-.18*vec2(cos(s),sin(s)))); c=vec3(.20,.34,.46)*m*.8+vec3(.22,.36,.72)*n*.75; A=max(m*.8,n*.8); }
 else if(kind==2){ float b=1.-smoothstep(.93,1.03,d); float m=smoothstep(.55,.92,d); vec2 nq=q-.16*vec2(cos(s),sin(s)); float n=1.-smoothstep(.36,.46,length(nq)); float nn=1.-smoothstep(.08,.15,length(nq-.12*vec2(sin(s*3.),cos(s*3.)))); float lit=mix(.34,1.,smoothstep(.05,.45,ox)); c=col*(.34+.75*m)*lit; c=mix(c,vec3(.16,.15,.42)+col*.22*lit,n*.88); c+=col*nn*.5*lit; c+=vec3(1.)*(1.-al)*.55; A=b; }
 else if(kind==3){ float e=1.-smoothstep(.5,.95,d+.5*h(floor(q*4.)+seed)); c=vec3(.42,.33,.27)*(.5+.5*h(floor(q*5.)+seed)); A=e*.75; }
 else if(kind==4){ float m=smoothstep(.5,.72,d)*(1.-smoothstep(.86,1.02,d)); float r=1.-smoothstep(.5,.6,d); float w=.6+.4*sin(t*2.+s); c=vec3(1.,.36,.36)*m+vec3(.72,.09,.13)*r*(.75+.25*w); A=max(m,r); }
 else if(kind==5){ float f=smoothstep(.25,.0,abs(q.y+.25*sin(q.x*2.+s)))+.6*smoothstep(.14,.0,abs(q.y-.45+.2*sin(q.x*3.-s)))+.6*smoothstep(.14,.0,abs(q.y+.5)); c=vec3(.78,.72,.58)*f; A=clamp(f,0.,1.)*(1.-smoothstep(.8,1.,abs(q.x))); }
 else { A=0.; }
 if(showO==1){ vec3 k=mix(vec3(.10,.10,.42),mix(vec3(.85,.35,.2),vec3(1.,.9,.45),smoothstep(.35,.9,ox)),smoothstep(.02,.4,ox)); float b=1.-smoothstep(.95,1.1,length(q)); c=mix(c,k,kind==4?0.:.78); A=max(A,b*.92); }
 if(A<.02) discard; o=vec4(c*A,A); }`;

function mount(host, api) {
  const sim = Sim(); let sel = KRAS | TERT, tool = "seed", play = true, speed = 2, dead = false, raf = 0, last = 0, acc = 0, showO = false, seen = new Set(), peakAt = 0;
  const done = new Set(api.load("grow") || []);
  const MIS = [["stop", "ก้อนที่หยุดโตเอง", "ปลูกโดยไม่ใส่ telomerase แล้วรอดู"], ["core", "เนื้อตายกลางก้อน", "ทำให้มีเซลล์ตายเพราะขาดออกซิเจนเกิน 120 ตัว"], ["met", "เข้าเส้นเลือดครั้งแรก", "ให้เซลล์แทรกเนื้อเยื่อจนถึงหลอดเลือด"], ["res", "เห็นการดื้อยา", "ให้ยาต้าน KRAS จนโคลนดื้อยาครองก้อนเกินครึ่ง"], ["cure", "เก็บให้หมดจาน", "กำจัดก้อนที่เคยเกิน 1,500 เซลล์ให้เหลือ 0"]];
  host.innerHTML = `<div class="labg"><div><div class="scr dark" id="gs"><canvas id="gc" role="img" aria-label="จานเพาะเซลล์จำลอง แตะเพื่อปลูกเซลล์เนื้องอก"></canvas><div class="hud tl"><div class="seg2"><button data-a="play" id="gplay"></button>${[1, 2, 5].map(s => `<button data-sp="${s}">${s}×</button>`).join("")}</div></div><div class="hud tr"><button class="hbtn" data-a="o2" aria-pressed="false">ดูออกซิเจน</button></div><div class="hud bc" id="gtip" aria-live="polite"></div></div>
    <div class="gstat" id="gst"></div><div class="scr dark fish"><canvas id="gf" role="img" aria-label="กราฟโคลน แสดงจำนวนเซลล์ของแต่ละโคลนตามเวลา"></canvas></div><div class="leg" id="gl"></div></div>
    <div class="labp" id="gp"></div></div>`;
  const $ = q => host.querySelector(q), cv = $("#gc"), fc = $("#gf"), scr = $("#gs"), gl = cv.getContext("webgl2", { alpha: false, antialias: false });
  if (!gl) { host.innerHTML = `<section class="card">เครื่องนี้เปิดภาพ WebGL 2 ไม่ได้ แล็บนี้จึงใช้ไม่ได้ ลองเปิดใน Chrome หรือ Safari รุ่นใหม่</section>`; return { destroy() {} }; }
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  const U = n => gl.getUniformLocation(pr, n), A = n => gl.getAttribLocation(pr, n), pos = new Float32Array(NN * 2), dat = new Uint8Array(NN * 8);
  for (let i = 0; i < NN; i++) { const r = i / GW | 0, c = i % GW; pos[i * 2] = c + .75 + (r & 1) * .5; pos[i * 2 + 1] = (r + .75) * .866; dat[i * 8 + 5] = (i * 97 + r * 31) % 256; }
  const bp = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bp); gl.bufferData(gl.ARRAY_BUFFER, pos, gl.STATIC_DRAW); gl.enableVertexAttribArray(A("p")); gl.vertexAttribPointer(A("p"), 2, gl.FLOAT, false, 0, 0);
  const bd = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bd); gl.bufferData(gl.ARRAY_BUFFER, dat, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(A("c")); gl.vertexAttribPointer(A("c"), 4, gl.UNSIGNED_BYTE, true, 8, 0); gl.enableVertexAttribArray(A("d")); gl.vertexAttribPointer(A("d"), 4, gl.UNSIGNED_BYTE, true, 8, 4);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.uniform2f(U("res"), GW + 1, (GH + .7) * .866);
  let cw = 1, ch = 1; const size = () => { const b = scr.getBoundingClientRect(); if (!b.width) return; const d = Math.min(2.5, devicePixelRatio || 1); cw = b.width; ch = cw * (GH + .7) * .866 / (GW + 1); cv.style.height = ch + "px"; cv.width = cw * d; cv.height = ch * d; gl.viewport(0, 0, cv.width, cv.height); gl.uniform1f(U("cell"), cv.width / (GW + 1)); fc.style.height = "128px"; fc.width = cw * d; fc.height = 128 * d; fish(); };
  function draw(ms) {
    const { typ, cl, o2, born, clones } = sim; for (let i = 0, k = 0; i < NN; i++, k += 8) { const t = typ[i]; dat[k + 3] = t; dat[k + 4] = Math.min(255, o2[i] * 255); dat[k + 6] = born[i]; if (t === TUM) { const c = clones[cl[i]].c; dat[k] = c[0]; dat[k + 1] = c[1]; dat[k + 2] = c[2]; } }
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, dat); gl.uniform1f(U("t"), ms / 1000); gl.uniform1i(U("showO"), showO ? 1 : 0); gl.clearColor(.035, .035, .075, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.POINTS, 0, NN);
  }
  /* fish plot: children drawn inside their parent */
  function fish() {
    const g = fc.getContext("2d"), H = sim.hist, w = fc.width, h = fc.height; g.clearRect(0, 0, w, h); if (H.length < 2) { g.fillStyle = "#A9A6BE"; g.font = `500 ${14 * h / 128}px Anuphan,sans-serif`; g.textAlign = "center"; g.fillText("กราฟโคลนจะขึ้นที่นี่เมื่อปลูกเซลล์แล้ว", w / 2, h / 2); return; }
    const C = sim.clones, kids = C.map(() => []), roots = []; C.forEach(c => c.parent >= 0 ? kids[c.parent].push(c.id) : roots.push(c.id));
    const mx = Math.max(60, ...H.map(a => a.reduce((x, y) => x + y, 0))), band = C.map(() => []);
    H.forEach((a, ti) => { const inc = id => (a[id] || 0) + kids[id].reduce((s, k) => s + inc(k), 0), put = (id, y) => { const t = inc(id), own = (a[id] || 0) / (kids[id].length + 1); band[id][ti] = [y, y + t]; let q = y; for (const k of kids[id]) { q += own; put(k, q); q += inc(k); } }; const tot = roots.reduce((s, r) => s + inc(r), 0); let y = -tot / 2; for (const r of roots) { put(r, y); y += inc(r); } });
    const X = i => i / (H.length - 1) * w, Y = v => h / 2 + v / mx * h * .94; C.forEach(c => { if (c.max < 3) return; const b = band[c.id], s = b.findIndex(q => q && q[1] > q[0]); if (s < 0) return; g.fillStyle = `rgb(${c.c})`; g.beginPath(); for (let i = Math.max(0, s - 1); i < b.length; i++) if (b[i]) g.lineTo(X(i), Y(b[i][0])); for (let i = b.length - 1; i >= Math.max(0, s - 1); i--) if (b[i]) g.lineTo(X(i), Y(b[i][1])); g.fill(); });
  }
  const names = m => { const a = GENES.filter(g => m & g[0]).map(g => g[1]); if (m & RES) a.push("ดื้อยา"); return a.length ? a.join(" + ") : "ยังไม่มี driver"; };
  function stats() {
    const live = sim.clones.filter(c => c.n > 0).sort((a, b) => b.n - a.n);
    $("#gst").innerHTML = [["เซลล์เนื้องอก", sim.n.toLocaleString()], ["ขาดออกซิเจน", sim.n ? Math.round(100 * sim.hyp / sim.n) + "%" : "0%"], ["เนื้อตาย", sim.nec.toLocaleString()], ["เข้าเส้นเลือด", sim.mets]].map(([a, b]) => `<div><b>${b}</b><span>${a}</span></div>`).join("");
    $("#gl").innerHTML = live.slice(0, 5).map(c => `<span><i style="background:rgb(${c.c})"></i>${names(c.mut)} <b>${Math.round(100 * c.n / sim.n)}%</b></span>`).join("") + (live.length > 5 ? `<span>อีก ${live.length - 5} โคลน</span>` : "");
  }
  let tt = 0; const tip = t => { $("#gtip").innerHTML = t; $("#gtip").hidden = false; clearTimeout(tt); tt = setTimeout(() => { if (!dead) $("#gtip").hidden = true; }, 5200); };
  function win(id) { if (done.has(id)) return; done.add(id); api.save("grow", [...done]); api.did("grow", true); const m = MIS.find(x => x[0] === id); tip(`<b>ภารกิจสำเร็จ: ${m[1]}</b><br>${{ stop: "telomere สั้นลงทุกครั้งที่แบ่ง พอหมดก็หยุด มะเร็งส่วนใหญ่จึงเปิด telomerase กลับมา (ส่วนน้อยใช้วิธี ALT)", core: "ก้อนโตเร็วกว่าหลอดเลือด ตรงกลางจึงตาย", met: "ต้องแทรกเนื้อเยื่อได้ก่อน จึงจะถึงหลอดเลือด", res: "ยาไม่ได้สร้างการดื้อ แต่คัดโคลนที่ดื้ออยู่แล้วให้เหลือรอด", cure: "ก้อนที่หลุดรอดแม้ไม่กี่เซลล์ก็โตกลับมาได้" }[id]}`); panel(); }
  function judge() {
    for (const e of sim.ev.splice(0)) { if (e === "met") { if (!seen.has("met")) { seen.add("met"); tip("เซลล์เนื้องอกเข้าหลอดเลือดแล้ว ขั้นนี้เรียก intravasation"); } win("met"); } else if (e[0] === "mut") { const n = e[1] === RES ? "ดื้อยาต้าน KRAS" : GENES.find(g => g[0] === e[1])[1]; if (!seen.has("m" + e[1])) { seen.add("m" + e[1]); tip(`เกิดโคลนใหม่เอง: ${n}`); } } }
    if (sim.still > 70 && !sim.clones.some(c => c.n && c.mut & TERT)) win("stop"); if (sim.nec > 120) win("core"); if (sim.peak > 1500 && sim.n === 0) win("cure");
    if (sim.rx.kras && sim.n > 150) { const r = sim.clones.filter(c => c.mut & RES).reduce((s, c) => s + c.n, 0); if (r > sim.n / 2) win("res"); }
  }
  const PRE = [["ธรรมดา", KRAS | TERT, "โตแบบดัน มีเปลือกหุ้ม"], ["ร้าย", KRAS | P53 | TERT | INV | PDL1, "แทรกเนื้อเยื่อ ตรงกลางตาย"], ["ร้ายและมีเลือดเลี้ยง", 63, "ครบทุกอย่าง"]];
  function panel() {
    $("#gp").innerHTML = `<div class="fl">แบบสำเร็จ<div class="picks">${PRE.map((p, i) => `<button class="pk" data-pre="${i}">${p[0]}</button>`).join("")}</div></div>
    <div class="fl">เลือกเอง แล้วแตะบนจาน<div class="genes">${GENES.map(([b, n, s]) => `<button data-gene="${b}" aria-pressed="${!!(sel & b)}"><b>${n}</b><small>${s}</small></button>`).join("")}</div><small class="mut" style="font-weight:400">แตะซ้ำบนก้อนเดิม เพื่อเพิ่มการกลายพันธุ์ให้เซลล์ตรงนั้น</small></div>
    <div class="fl">รักษา<div class="picks">${[["chemo", "เคมีบำบัด"], ["kras", "ยาต้าน KRAS"], ["vegf", "ยาต้าน VEGF"], ["pd1", "ยาปลดเบรกภูมิคุ้มกัน"]].map(([k, n]) => `<button class="pk" data-rx="${k}" aria-pressed="${!!sim.rx[k]}">${n}</button>`).join("")}<button class="pk" data-a="cut" aria-pressed="${tool === "cut"}">ผ่าตัด (แตะจุด)</button></div></div>
    <div class="row"><button class="btn" data-a="reset">ล้างจาน</button></div>
    <div class="fl">ภารกิจ ${done.size} จาก ${MIS.length}<div class="mis">${MIS.map(([k, n, s]) => `<div class="${done.has(k) ? "ok" : ""}">${done.has(k) ? api.ic("check") : "<i></i>"}<span><b>${n}</b><small>${s}</small></span></div>`).join("")}</div></div>
    <p class="smp">แบบจำลองอย่างง่าย อัตราต่างๆ ตั้งไว้ให้เห็นหลักการ ไม่ใช่ค่าจริง</p>`;
    $("#gplay").textContent = play ? "หยุด" : "เล่น"; host.querySelectorAll("[data-sp]").forEach(b => b.setAttribute("aria-pressed", String(+b.dataset.sp === speed)));
  }
  const cellAt = e => { const x = e.offsetX / cw * (GW + 1), y = e.offsetY / ch * (GH + .7) * .866, r = Math.max(0, Math.min(GH - 1, Math.round(y / .866 - .75))), c = Math.max(0, Math.min(GW - 1, Math.round(x - .75 - (r & 1) * .5))); return r * GW + c; };
  cv.addEventListener("click", e => { const i = cellAt(e); if (tool === "cut") { const b = sim.n; sim.cut(i, 17); tip(`ตัดออก ${(b - sim.n).toLocaleString()} เซลล์${sim.n ? ` ยังเหลือ ${sim.n.toLocaleString()}` : ""}`); tool = "seed"; panel(); } else { const was = sim.typ[i] === TUM, id = sim.seed(i, sel); if (id >= 0) tip(`${was ? "เพิ่มโคลนย่อย" : "ปลูกเซลล์"}: ${names(sim.clones[id].mut)}`); if (!play) { play = true; panel(); } } });
  host.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
    if (d.gene) { sel ^= +d.gene; tool = "seed"; panel(); } else if (d.sp) { speed = +d.sp; panel(); } else if (d.rx) { sim.rx[d.rx] ^= 1; if (sim.rx[d.rx]) tip({ chemo: "เคมีบำบัดฆ่าเซลล์ที่กำลังแบ่ง เซลล์ที่ TP53 เสียจะรอดมากกว่า", kras: "ฆ่าเฉพาะโคลนที่พึ่ง KRAS ดูว่ามีตัวไหนรอด", vegf: "ตัดหลอดเลือดใหม่ ก้อนจะขาดออกซิเจน", pd1: "เม็ดเลือดขาวกลับมาเห็นเซลล์ที่มี PD-L1" }[d.rx]); panel(); }
    else if (d.pre) { sim.reset(); seen.clear(); sel = PRE[+d.pre][1]; sim.seed(Math.round(GH / 2) * GW + Math.round(GW / 2), sel); play = true; tip(PRE[+d.pre][2]); panel(); }
    else if (d.a === "play") { play = !play; panel(); } else if (d.a === "o2") { showO = !showO; b.setAttribute("aria-pressed", String(showO)); if (showO) tip("สีเหลืองคือออกซิเจนพอ สีน้ำเงินเข้มคือขาด"); } else if (d.a === "cut") { tool = tool === "cut" ? "seed" : "cut"; panel(); if (tool === "cut") tip("แตะจุดกลางของบริเวณที่จะตัด"); } else if (d.a === "reset") { sim.reset(); seen.clear(); stats(); fish(); panel(); }
  });
  let fr = 0; function frame(ms) { if (dead) return; raf = requestAnimationFrame(frame); const dt = Math.min(100, ms - last); last = ms; if (play && sim.clones.length) { acc += dt * speed / 95; let k = 0; while (acc >= 1 && k < 6) { sim.step(); acc--; k++; } if (acc > 6) acc = 0; if (k) judge(); } draw(ms); if (++fr % 12 === 0) { stats(); if (play) fish(); } }
  const ro = new ResizeObserver(size); ro.observe(scr); size(); panel(); stats(); sim.seed(Math.round(GH / 2) * GW + Math.round(GW / 2), sel); tip("ก้อนนี้มี KRAS กับ telomerase ลองแตะเพิ่มเอง หรือเลือกแบบสำเร็จ"); raf = requestAnimationFrame(frame);
  return { destroy() { dead = true; cancelAnimationFrame(raf); clearTimeout(tt); ro.disconnect(); const x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); }, dbg: { sim, run: n => { for (let i = 0; i < n; i++) sim.step(); judge(); draw(0); stats(); fish(); return [sim.n, sim.nec, sim.mets, sim.clones.length, sim.still]; } } };
}
(window.NeoLab = window.NeoLab || {}).grow = { mount, Sim, BIT: { KRAS, P53, TERT, VEGF, INV, PDL1, RES } };
})();
