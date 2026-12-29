/* คัทซีนแมว: Neko-sensei shows the eight tools, in English, with Thai underneath. MicCatShow(api) resolves when it closes.
   Scene lengths come from the recorded lines (data/voice.json), so a new recording never drifts out of step.
   The stage machinery below the scenes is the same as digital/labs/catshow.js. */
(() => {
"use strict";
const INK = "#2B2622", TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), sm = (a, b, t) => { t = clamp((t - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, k) => a + (b - a) * k;
const pop = (t, d = .6) => { if (t <= 0) return 0; const x = Math.min(1, t / d); return x >= 1 ? 1 : 1 + Math.pow(2, -9 * x) * Math.sin((x * 9 - .75) * 2.1) * -1; };
const S = [
  { id: "c0", bg: "#1E3A8A", fl: "#111F4D", th: "เมี้ยว! สวัสดี พี่คือเนโกะเซนเซ ยินดีต้อนรับสู่โลกจิ๋วของจุลชีพ" },
  { id: "c1", bg: "#2A4BB0", fl: "#16296A", th: "ในแล็บพี่มีของเล่นใหม่ 8 ชิ้น มาเล่นกันเถอะ!" },
  { id: "c2", lab: "gram", n: 1, name: "ย้อมแกรมเอง", bg: "#D9C8F2", fl: "#B49BDC", th: "ชิ้นที่ 1 ย้อมแกรม! สี่ขวด จะม่วงหรือชมพู" },
  { id: "c3", lab: "bact", n: 2, name: "นักสืบแบคทีเรีย", bg: "#F6D58A", fl: "#DDB158", th: "ชิ้นที่ 2 เชื้อปริศนา! เลือกการทดสอบ แล้วจับให้ได้" },
  { id: "c4", lab: "mal", n: 3, name: "ฟิล์มเลือดมาลาเรีย", bg: "#F6BDB2", fl: "#DE9484", th: "ชิ้นที่ 3 ใครซ่อนอยู่ในเม็ดเลือดแดง มองหาวงแหวน!" },
  { id: "c5", lab: "egg", n: 4, name: "ตู้ไข่พยาธิ", bg: "#EBCB9B", fl: "#CFA66E", th: "ชิ้นที่ 4 ไข่พยาธิ! ทุกใบมีสัญลักษณ์ลับของมัน" },
  { id: "c6", lab: "virus", n: 5, name: "ประกอบไวรัส", bg: "#A9CDEB", fl: "#7DAED6", th: "ชิ้นที่ 5 ประกอบไวรัส! สามชิ้น แล้วมันต้องหาเซลล์" },
  { id: "c7", lab: "fungi", n: 6, name: "สวนเชื้อรา", bg: "#A5D094", fl: "#7BB168", th: "ชิ้นที่ 6 สวนเชื้อรา! เป็นสายยาว หรือเป็นหน่อเล็กๆ" },
  { id: "c8", lab: "spec", n: 7, name: "โต๊ะรับสิ่งส่งตรวจ", bg: "#F2B8CF", fl: "#D98DAA", th: "ชิ้นที่ 7 ดูฉลากก่อน! ของส่งตรวจดี คำตอบก็ดี" },
  { id: "c9", lab: "bsl", n: 8, name: "ห้องแล็บปลอดภัย", bg: "#92D2C8", fl: "#64B2A6", th: "ชิ้นที่ 8 ปลอดภัยไว้ก่อน! ใส่ถุงมือ แล้วล้างอุ้งเท้าด้วย" },
  { id: "c10", bg: "#1E3A8A", fl: "#111F4D", th: "ครบแล้ว! พร้อมหรือยัง ไปกันเลย!" }
];

/* ---------- small drawing kit, same thick outline as the cat ---------- */
let g; const line = (w = 4, c = INK) => { g.lineWidth = w; g.strokeStyle = c; g.lineJoin = g.lineCap = "round"; g.stroke(); }, fill = c => { g.fillStyle = c; g.fill(); };
const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); }, circ = (x, y, r) => { g.beginPath(); g.arc(x, y, Math.max(.01, r), 0, TAU); }, ell = (x, y, a, b, r = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(.01, a), Math.max(.01, b), r, 0, TAU); };
const at = (x, y, s, r, f) => { if (s <= .01) return; g.save(); g.translate(x, y); g.rotate(r || 0); g.scale(s, s); f(); g.restore(); };
const txt = (s, x, y, z, c = INK, al = "center") => { g.font = `700 ${z}px Inter,Anuphan,sans-serif`; g.textAlign = al; g.textBaseline = "middle"; g.fillStyle = c; g.fillText(s, x, y); };
/* a cell with a face. mood: happy sleep mean odd oops */
function cell(x, y, r, c, mood = "happy", t = 0, sd = 0, o = {}) {
  if (r < .5) return; g.save(); g.translate(x, y); g.rotate(o.rot || 0); const sq = 1 + Math.sin(t * 3 + sd * 7) * .035 + (o.sq || 0); g.scale(sq, 2 - sq); const w = mood === "odd" || mood === "mean" ? .09 : .03, n = 40; g.beginPath();
  for (let i = 0; i <= n; i++) { const a = i / n * TAU, q = r * (1 + w * Math.sin(a * 5 + sd * 9 + t * 1.4) + w * .6 * Math.sin(a * 3 - sd * 5)); i ? g.lineTo(Math.cos(a) * q, Math.sin(a) * q) : g.moveTo(Math.cos(a) * q, Math.sin(a) * q); }
  g.closePath(); fill(c); line(Math.max(2, r * .09)); ell(-r * .38, -r * .5, r * .22, r * .11, -.6); fill("rgba(255,255,255,.55)");
  const lw = Math.max(1.6, r * .085), e = r * .34, bl = (t + sd * 3.1) % 3.3 < .13;
  if (mood === "odd") { circ(-e, -r * .06, r * .24); fill("#fff"); line(lw * .8); circ(-e + r * .05, -r * .03, r * .1); fill(INK); circ(e, r * .02, r * .14); fill("#fff"); line(lw * .8); circ(e, r * .03, r * .06); fill(INK); }
  else if (mood === "sleep" || bl) { g.beginPath(); for (const k of [-1, 1]) { g.moveTo(k * e - r * .13, 0); g.quadraticCurveTo(k * e, r * .13, k * e + r * .13, 0); } line(lw); }
  else for (const k of [-1, 1]) { circ(k * e, 0, r * .115); fill(INK); circ(k * e + r * .035, -r * .04, r * .04); fill("#fff"); }
  if (mood === "mean" || mood === "odd") { g.beginPath(); g.moveTo(-e - r * .2, -r * .4); g.lineTo(-e + r * .16, -r * .26); g.moveTo(e + r * .2, -r * .4); g.lineTo(e - r * .16, -r * .26); line(lw * 1.1); }
  for (const k of [-1, 1]) { ell(k * r * .58, r * .2, r * .13, r * .08); fill("rgba(240,96,107,.45)"); }
  g.beginPath(); if (mood === "oops") { g.ellipse(0, r * .3, r * .1, r * .13, 0, 0, TAU); fill("#7A2338"); } else if (mood === "mean" || mood === "odd") { g.moveTo(-r * .24, r * .3); g.quadraticCurveTo(0, r * .5, r * .26, r * .22); line(lw); g.beginPath(); g.moveTo(r * .02, r * .39); g.lineTo(r * .09, r * .54); g.lineTo(r * .16, r * .34); g.closePath(); fill("#fff"); line(lw * .7); } else if (mood === "sleep") { g.arc(0, r * .28, r * .06, 0, TAU); fill(INK); } else { g.arc(0, r * .16, r * .16, .15 * Math.PI, .85 * Math.PI); line(lw); }
  g.restore();
}
const spark = (x, y, r, c = "#FFF3B8") => { g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8, q = i % 2 ? r * .32 : r; g[i ? "lineTo" : "moveTo"](x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); fill(c); };
const tag = (s, x, y, k, c = "#fff", z = 24) => at(x, y, k, 0, () => { g.font = `700 ${z}px Inter,sans-serif`; const w = g.measureText(s).width + 30; rr(-w / 2, -z * .85, w, z * 1.7, 12); fill(c); line(3.5); txt(s, 0, 1, z); });

/* only the face, for things that are not cells */
function face(x, y, r, mood = "happy", t = 0, sd = 0) {
  g.save(); g.translate(x, y); const lw = Math.max(1.6, r * .085), e = r * .34, bl = (t + sd * 3.1) % 3.3 < .13;
  if (mood === "sleep" || bl) { g.beginPath(); for (const k of [-1, 1]) { g.moveTo(k * e - r * .13, 0); g.quadraticCurveTo(k * e, r * .13, k * e + r * .13, 0); } line(lw); } else for (const k of [-1, 1]) { circ(k * e, 0, r * .12); fill(INK); circ(k * e + r * .035, -r * .04, r * .042); fill("#fff"); }
  for (const k of [-1, 1]) { ell(k * r * .58, r * .2, r * .13, r * .08); fill("rgba(240,96,107,.5)"); } g.beginPath(); if (mood === "oops") { g.ellipse(0, r * .3, r * .1, r * .13, 0, 0, TAU); fill("#7A2338"); } else if (mood === "sleep") { g.arc(0, r * .28, r * .06, 0, TAU); fill(INK); } else { g.arc(0, r * .16, r * .16, .15 * Math.PI, .85 * Math.PI); line(lw); } g.restore();
}
const poly = (P, c, w = 5) => { g.beginPath(); P.forEach((p, i) => g[i ? "lineTo" : "moveTo"](p[0], p[1])); g.closePath(); fill(c); line(w); };
const AQ = "#7FD1C7", AM = "#F5B84B", RD = "#F0606B", BL = "#6CA8E8", GR = "#6CC98A", PU = "#7A5AD0", PK = "#F28DB0";
/* a glass with a face; the handle points down right */
function lens(t, mood) { g.save(); g.rotate(.8); rr(44, -13, 82, 26, 12); fill("#8D5A2C"); line(6); g.restore(); circ(0, 0, 54); fill("rgba(236,252,255,.86)"); line(13); circ(0, 0, 54); line(6, AM); ell(-22, -26, 14, 7, -.7); fill("#fff"); face(0, 2, 48, mood, t, 3); }
const bottle = (x, y, k, c, tilt = 0) => at(x, y, k, tilt, () => { g.beginPath(); g.moveTo(-9, -44); g.lineTo(9, -44); g.lineTo(9, -22); g.lineTo(25, -4); g.lineTo(25, 38); g.quadraticCurveTo(25, 46, 17, 46); g.lineTo(-17, 46); g.quadraticCurveTo(-25, 46, -25, 38); g.lineTo(-25, -4); g.lineTo(-9, -22); g.closePath(); fill("#fff"); line(6); rr(-19, 6, 38, 34, 6); fill(c); rr(-12, -56, 24, 14, 4); fill(INK); });
/* a rod with a face, and its tail when it swims */
const rod = (r, c, mood, t, sd, tail) => { if (tail) { g.beginPath(); for (let i = 0; i <= 14; i++) g[i ? "lineTo" : "moveTo"](-r * 1.7 - i * r * .14, Math.sin(i * .8 - t * 9) * r * .3); line(r * .16); } rr(-r * 1.75, -r * .85, r * 3.5, r * 1.7, r * .85); fill(c); line(Math.max(3, r * .13)); ell(-r * .9, -r * .45, r * .5, r * .13, 0); fill("rgba(255,255,255,.55)"); face(r * .55, 0, r * .95, mood, t, sd); };
const virus = (r, c, mood, t, k = 12) => { for (let i = 0; i < k; i++) { const a = i / k * TAU + t * .4, x = Math.cos(a), y = Math.sin(a); g.beginPath(); g.moveTo(x * r * .9, y * r * .9); g.lineTo(x * r * 1.28, y * r * 1.28); line(r * .15); circ(x * r * 1.32, y * r * 1.32, r * .13); fill(c); line(Math.max(2, r * .07)); } circ(0, 0, r); fill(c); line(Math.max(3, r * .1)); ell(-r * .4, -r * .5, r * .22, r * .11, -.6); fill("rgba(255,255,255,.55)"); face(0, 0, r * .95, mood, t, 2); };

/* ---------- eight little scenes, drawn around (0,0) in a 480 x 400 box. t: seconds in scene, q: 0..1 through the line ---------- */
const P = {
  gram(t, q) {
    const K = pop(t), C = [PU, "#B9772E", "#A9D3E8", "#EE5C8A"], n = q < .38 ? 0 : Math.min(4, Math.floor((q - .3) / .1)), c1 = n < 1 ? "#F4EEE2" : PU, c2 = n < 1 ? "#F4EEE2" : n < 3 ? PU : n < 4 ? "#F4EEE2" : PK;
    at(0, 62, K, 0, () => { rr(-216, -72, 432, 146, 18); fill("rgba(255,255,255,.72)"); line(6); at(-104, 0, 1, 0, () => { [[-34, -14], [34, -14], [0, 26]].forEach(([x, y], i) => cell(x, y, 35, c1, "happy", t, i)); }); at(100, 0, 1, Math.sin(t * 2) * .05, () => rod(36, c2, n === 3 ? "oops" : "happy", t, 3)); });
    C.forEach((c, i) => { const on = n === i + 1 && q < .74, x = -150 + i * 100; bottle(on ? mix(x, 20, .35) : x, -98 - (on ? 20 : 0), pop(t - .1 - i * .08) * .96, c, on ? .7 + Math.sin(t * 10) * .1 : 0); if (on) for (let k = 0; k < 3; k++) { const v = (t * 1.8 + k / 3) % 1; circ(mix(x, 20, .35) + 44, -92 + v * 78, 7); fill(c); line(3); } });
    if (n > 3) { tag("purple!", -104, 158, pop((q - .74) * 8), "#E7DBFF", 25); tag("pink!", 100, 158, pop((q - .86) * 9), "#FFDCE7", 25); }
  },
  bact(t, q) {
    const K = pop(t), un = q > .74; at(26, -10, K, 0, () => { if (un) { [[-44, 14], [0, -30], [46, 12], [2, 50]].forEach(([x, y], i) => cell(x, y - Math.abs(Math.sin(t * 7 + i)) * 7, 42, AM, i === 1 ? "oops" : "happy", t, i)); } else { cell(0, 6, 84, "#5C6488", "odd", t, 1); at(0, -60, 1, 0, () => { g.beginPath(); g.moveTo(-54, 0); g.lineTo(-36, -54); g.lineTo(36, -54); g.lineTo(54, 0); g.closePath(); fill(INK); rr(-80, -8, 160, 18, 8); fill(INK); }); } });
    [["Gram", -176, -110, .3, "#E7DBFF"], ["catalase", 162, -112, .42, "#FFF3B8"], ["coagulase", -146, 128, .54, "#D5F0EC"]].forEach(([s, x, y, a, c], i) => { tag(s, x, y + Math.sin(t * 3 + i) * 4, pop((q - a) * 9), c, 25); if (q > a + .08) at(x + 52, y - 26, pop((q - a - .08) * 12), 0, () => { circ(0, 0, 17); fill(GR); line(4); g.beginPath(); g.moveTo(-7, 0); g.lineTo(-2, 6); g.lineTo(8, -6); line(5, "#fff"); }); });
    const u = q * 8; at(un ? 176 : 26 + Math.cos(u) * 120, un ? 84 : 20 + Math.sin(u) * 76, K * .7, Math.sin(t * 3) * .08, () => lens(t, un ? "happy" : "oops")); if (un) tag("S. aureus", 44, 160, pop((q - .8) * 8), "#fff", 28);
  },
  mal(t, q) {
    const K = pop(t), Z = [[-160, -80], [-172, 60], [-78, 118], [150, -98], [182, 26], [100, 120], [-58, -128], [60, -140]], f = q > .42; Z.forEach(([x, y], i) => at(x + Math.sin(t * 1.3 + i) * 5, y + Math.cos(t * 1.1 + i * 2) * 5, pop(t - i * .05), 0, () => { circ(0, 0, 38); fill("#EE8F88"); line(5); circ(0, 0, 16); fill("#F8BDB6"); if (i % 3 === 0) face(0, 0, 32, f ? "oops" : "happy", t, i); }));
    at(4, 0, K * (1 + (f ? Math.sin(t * 6) * .02 : 0)), 0, () => { circ(0, 0, 96); fill("#F8BDB6"); line(7); for (let i = 0; i < 16; i++) { const a = i * 2.4, d = 60 + i * 13 % 30; circ(Math.cos(a) * d, Math.sin(a) * d, 4); fill("#C2416B"); } const s = f ? 1 : .35 + .1 * Math.sin(t * 5); at(0, 0, s, t * .35 * (f ? 0 : 1), () => { circ(0, 0, 46); line(27); line(16, "#5B8DEF"); circ(42, -20, 17); fill(RD); line(5); face(0, 4, 34, f ? "oops" : "sleep", t, 1); }); });
    if (f) { g.save(); g.setLineDash([16, 12]); g.lineDashOffset = -t * 40; circ(4, 0, 116); line(8, "#C7372F"); g.restore(); } tag("the ring!", 6, 152, pop((q - .74) * 8), "#FFF3B8", 28);
    const b = 1 - sm(.02, .3, q); at(mix(60, 240, 1 - b), mix(-60, -190, 1 - b) + Math.sin(t * 14) * 4, K * (b > .02 ? 1 : 0), -.3, () => { for (const s of [-1, 1]) { ell(s * 24, -18 + Math.sin(t * 60) * 5, 30, 11, s * .5); fill("rgba(255,255,255,.8)"); line(3.5); } ell(0, 14, 11, 30); fill("#5C6488"); line(5); circ(0, -18, 18); fill("#5C6488"); line(5); face(0, -18, 20, "happy", t, 5); g.beginPath(); g.moveTo(0, -2); g.moveTo(-6, -34); g.lineTo(-22, -52); line(4); });
  },
  egg(t, q) {
    const K = pop(t), w = n => q > .4 + n * .14, egg = (x, y, r, n, f) => at(x, y - (w(n) ? Math.abs(Math.sin(t * 6 + n)) * 9 : 0), pop(t - n * .1), r + Math.sin(t * 2 + n) * .04, f);
    egg(-140, 14, -.15, 0, () => { g.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU, k = 1 + .06 * Math.sin(a * 14); g[i ? "lineTo" : "moveTo"](Math.cos(a) * 62 * k, Math.sin(a) * 76 * k); } g.closePath(); fill("#A9702C"); line(6); ell(0, 0, 44, 57); fill("#F0D49A"); line(4); face(0, 2, 44, w(0) ? "happy" : "sleep", t, 1); });
    egg(4, 0, .06, 1, () => { rr(-15, -92, 30, 22, 9); fill("#FFF8E4"); line(5); rr(-15, 70, 30, 22, 9); fill("#FFF8E4"); line(5); g.beginPath(); g.moveTo(-26, -76); g.quadraticCurveTo(-78, 0, -26, 76); g.lineTo(26, 76); g.quadraticCurveTo(78, 0, 26, -76); g.closePath(); fill("#D99B45"); line(6); face(0, 0, 44, w(1) ? "happy" : "sleep", t, 2); });
    egg(146, 14, .1, 2, () => { g.beginPath(); g.moveTo(44, 26); g.lineTo(98, 46); g.lineTo(50, 54); g.closePath(); fill("#F0D49A"); line(6); ell(0, 0, 56, 80); fill("#F0D49A"); line(6); face(0, 2, 46, w(2) ? "happy" : "sleep", t, 3); });
    [["bumpy", -140, .5], ["two plugs", 4, .64], ["a spine", 146, .78]].forEach(([s, x, a]) => tag(s, x, 134, pop((q - a) * 9), "#fff", 24)); at(mix(-150, 150, .5 - .5 * Math.cos(q * 9)), -128, K * .56, 0, () => lens(t, "oops"));
  },
  virus(t, q) {
    const K = pop(t), a = sm(.24, .36, q), b = sm(.38, .5, q), c = sm(.52, .64, q), go = sm(.72, .95, q), X = mix(-70, 40, go); at(188, 26, K, 0, () => cell(0, 0, 92, "#F9C9B0", go > .3 ? "oops" : "sleep", t, 2, { sq: go > .8 ? Math.sin(t * 18) * .03 : 0 }));
    at(X, -10, K * mix(1, .62, go), Math.sin(t * 2) * .06, () => { if (c > .01) { for (let i = 0; i < 12; i++) { const n = i / 12 * TAU + t * .4, u = Math.cos(n), v = Math.sin(n), r = 98 * c; g.beginPath(); g.moveTo(u * r, v * r); g.lineTo(u * r * 1.24, v * r * 1.24); line(13); circ(u * r * 1.27, v * r * 1.27, 12); fill(RD); line(5); } circ(0, 0, 98 * c); fill("#FBE2B4"); line(7); }
      if (b > .01) { g.beginPath(); for (let i = 0; i < 6; i++) { const n = i / 6 * TAU - Math.PI / 2; g[i ? "lineTo" : "moveTo"](Math.cos(n) * 72 * b, Math.sin(n) * 72 * b); } g.closePath(); fill("#BFD0FA"); line(7); } g.beginPath(); const l = mix(1.6, 1, a); for (let i = 0; i <= 30; i++) g[i ? "lineTo" : "moveTo"]((i / 30 - .5) * 88 * l, 30 + Math.sin(i * .62 + t * 4) * 13 * l); line(14); line(7, PK); face(0, -12, 48, "happy", t, 4); });
    ["genome", "capsid", "envelope"].forEach((s, i) => tag(`${i + 1} ${s}`, [-176, -36, 112][i], 142, pop((q - .26 - i * .14) * 9), ["#FFDCE7", "#DCE7FF", "#FFF0CC"][i], 22));
  },
  fungi(t, q) {
    const K = pop(t), h = sm(.06, .6, q), D = (x, y, a, n, d) => { if (n < .02 || d > 2) return; const L = [96, 62, 42][d] * Math.min(1, n * 1.6), x2 = x + Math.cos(a) * L, y2 = y + Math.sin(a) * L; g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); line([32, 26, 21][d]); line([21, 16, 12][d], "#E9F6E2"); for (let k = 1; k < 3; k++) { const u = k / 3, X = mix(x, x2, u), Y = mix(y, y2, u); g.beginPath(); g.moveTo(X - Math.sin(a) * 9, Y + Math.cos(a) * 9); g.lineTo(X + Math.sin(a) * 9, Y - Math.cos(a) * 9); line(4); } const s = Math.sin(t * 1.6 + d) * .05; D(x2, y2, a - .5 + s, n - .28, d + 1); D(x2, y2, a + .45 + s, n - .34, d + 1); if (d === 2 && n > .1) { circ(x2, y2, 13); fill(AM); line(4); } };
    at(0, 0, K, 0, () => { rr(-216, 128, 432, 30, 14); fill("#8D5A2C"); line(6); D(-168, 132, -1.25, h * 1.2, 0); D(-70, 132, -1.5, h, 0); }); at(120, 62, K, 0, () => { const b = pop((q - .5) * 6), c = pop((q - .68) * 6); if (b) cell(50, -52, 34 * b, PK, "happy", t, 2); if (c) cell(-58, -38, 28 * c, "#FFD98A", "happy", t, 3); cell(0, 10, 62, "#C9A8EE", q > .5 ? "happy" : "sleep", t, 1); });
    tag("threads", -140, -152, pop((q - .56) * 8), "#fff", 25); tag("buds", 130, -90, pop((q - .8) * 8), "#fff", 25);
  },
  spec(t, q) {
    const K = pop(t), ok = q > .62; at(-60, 6, K, Math.sin(t * 2) * .02, () => { rr(-66, -110, 132, 34, 12); fill("#4F7FD9"); line(6); g.beginPath(); g.moveTo(-58, -76); g.lineTo(58, -76); g.lineTo(48, 104); g.lineTo(-48, 104); g.closePath(); fill("rgba(255,255,255,.95)"); line(6); g.beginPath(); g.moveTo(-54, 14); g.quadraticCurveTo(-26, 4 + Math.sin(t * 3) * 6, 0, 14); g.quadraticCurveTo(28, 24 - Math.sin(t * 3) * 6, 53, 12); g.lineTo(46, 100); g.lineTo(-46, 100); g.closePath(); fill("#F0CB4E"); face(0, 58, 42, ok ? "happy" : "oops", t, 2); at(0, -36, 1, 0, () => { rr(-50, -26, 100, 48, 6); fill("#FFF8E8"); line(5); if (q > .32) { txt("Neko", 0, -10, 21); g.beginPath(); g.moveTo(-34, 9); g.lineTo(-34 + 68 * sm(.36, .5, q), 9); line(4, "#4664B0"); } else txt("?", 0, 0, 34, RD); }); });
    at(116, -52, pop((q - .1) * 6), .06, () => { rr(-66, -78, 132, 156, 10); fill("#fff"); line(6); rr(-26, -90, 52, 22, 7); fill(AM); line(5); ["name", "time", "temp"].forEach((s, i) => { txt(s, 14, -34 + i * 42, 23); rr(-50, -46 + i * 42, 24, 24, 5); fill("#EAF1FF"); line(4); if (q > .38 + i * .1) { g.beginPath(); g.moveTo(-45, -34 + i * 42); g.lineTo(-39, -27 + i * 42); g.lineTo(-26, -45 + i * 42); line(7, "#2F9E63"); } }); });
    at(-60, 40, pop((q - .8) * 7) * 1.02, -.22, () => { rr(-84, -28, 168, 56, 10); fill("rgba(108,201,138,.95)"); line(6); txt("OK!", 0, 2, 38, "#fff"); });
  },
  bsl(t, q) {
    const K = pop(t), gl = sm(.36, .5, q), ws = q > .62; at(-120, 6, K, 0, () => { for (let i = 0; i < 3; i++) { g.save(); g.rotate(i * TAU / 3); circ(0, -40, 32); line(26); g.restore(); } for (let i = 0; i < 3; i++) { g.save(); g.rotate(i * TAU / 3); circ(0, -40, 32); line(15, AM); g.restore(); } circ(0, 0, 30); fill(AM); line(6); face(0, 0, 28, "happy", t, 1); });
    const paw = (x, r, s) => at(x, 26 + Math.sin(t * (ws ? 13 : 2) + s) * (ws ? 9 : 3), K, r, () => { rr(-30, 0, 60, 110, 26); fill("#F0A24B"); line(6); ell(0, 0, 42, 40); fill("#FFF3DF"); line(6); ell(0, 12, 17, 13); fill(PK); for (const k of [-1, 0, 1]) { ell(k * 21, -13 - (k ? 0 : 7), 8, 10); fill(PK); } if (gl > .02) { g.save(); g.globalAlpha = gl; ell(0, mix(-60, 0, gl), 46, 44); fill("#5B8DEF"); line(6); rr(-36, 34, 72, 22, 9); fill("#3E6BC9"); line(6); g.restore(); face(0, 2, 38, "happy", t, 3 + s); } }); paw(62, .12, 0); paw(168, -.12, 2);
    if (ws) { for (let i = 0; i < 16; i++) { const v = (t * .7 + i / 16) % 1, a = i * 2.4; at(115 + Math.cos(a) * 96 * (.4 + v), 20 + Math.sin(a) * 60 - v * 70, 1 - v * .7, 0, () => { circ(0, 0, 9 + i % 4 * 5); fill("rgba(255,255,255,.75)"); line(3); }); } } for (let i = 0; i < 3; i++) { const o = sm(.5 + i * .08, .7 + i * .08, q); at(-20 + i * 98 + o * 40, -128 - o * 90, K * (1 - o), 0, () => virus(24, [RD, PU, GR][i], ws ? "oops" : "mean", t, 9)); }
    tag("safe!", 116, 156, pop((q - .84) * 8), "#fff", 28);
  }
};
const DOT = ["#D9C8F2", "#F6D58A", "#F6BDB2", "#EBCB9B", "#A9CDEB", "#A5D094", "#F2B8CF", "#92D2C8"];
const badge = (i, x, y, k, t) => at(x, y, k, Math.sin(t * 2 + i) * .06, () => { circ(0, 0, 46); fill(DOT[i]); line(5.5); g.save();
  if (i === 0) { bottle(-12, 4, .46, PU); bottle(14, 4, .46, "#EE5C8A"); } else if (i === 1) { g.scale(.42, .42); g.translate(-16, -14); lens(t, "happy"); } else if (i === 2) { circ(0, 0, 29); fill("#F08A84"); line(4); circ(-1, 1, 12); line(9); line(4.5, "#5B8DEF"); circ(11, -5, 5); fill("#C7372F"); line(2.5); } else if (i === 3) { ell(0, 0, 21, 28); fill("#F0D49A"); line(4); face(0, 1, 19, "happy", t, 2); } else if (i === 4) virus(20, RD, "happy", t, 9); else if (i === 5) { g.beginPath(); g.moveTo(0, 28); g.lineTo(0, 2); g.lineTo(-17, -17); g.moveTo(0, 2); g.lineTo(17, -17); line(10); line(4.5, "#E9F6E2"); for (const s of [-1, 1]) { circ(s * 17, -19, 7); fill(AM); line(3); } } else if (i === 6) { rr(-19, -26, 38, 11, 4); fill("#4F7FD9"); line(4); rr(-16, -15, 32, 41, 5); fill("#fff"); line(4); rr(-13, 3, 26, 20, 3); fill("#F0CB4E"); } else { g.beginPath(); g.moveTo(0, -28); g.lineTo(23, -19); g.quadraticCurveTo(24, 14, 0, 28); g.quadraticCurveTo(-24, 14, -23, -19); g.closePath(); fill(GR); line(4); g.beginPath(); g.moveTo(-10, 0); g.lineTo(-2, 9); g.lineTo(12, -9); line(6, "#fff"); }
  g.restore(); circ(33, 33, 16); fill("#fff"); line(4); txt(String(i + 1), 33, 34, 19); });

/* ---------- a small music box, kept under the voice ---------- */
function tune(ac, out, t0, len) {
  const n = (t, f, d, v, type = "sine") => { const o = ac.createOscillator(), a = ac.createGain(); o.type = type; o.frequency.value = f; a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(v, t + .008); a.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(a).connect(out); o.start(t); o.stop(t + d + .05); };
  const M = [72, 74, 76, 79, 81, 79, 76, 0, 74, 76, 79, 81, 84, 81, 79, 0, 84, 86, 84, 81, 79, 76, 79, 0, 81, 79, 76, 74, 72, 74, 72, 0], B = [48, 55, 50, 57, 48, 52, 55, 48], hz = m => 440 * Math.pow(2, (m - 69) / 12), b = 60 / 118 / 2 * 1.06;
  for (let i = 0; i * b < len; i++) { const m = M[i % 32]; if (m) { n(t0 + i * b, hz(m), .7, .1); n(t0 + i * b, hz(m + 12), .25, .03, "triangle"); } if (i % 2 === 0) n(t0 + i * b, hz(B[(i >> 2) % 8] + (i % 4 ? 12 : 0)), .22, .12, "triangle"); }
}
function boing(ac, out, t) { const o = ac.createOscillator(), a = ac.createGain(); o.type = "sine"; o.frequency.setValueAtTime(260, t); o.frequency.exponentialRampToValueAtTime(720, t + .11); a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(.2, t + .015); a.gain.exponentialRampToValueAtTime(.0001, t + .2); o.connect(a).connect(out); o.start(t); o.stop(t + .25); }

window.MicCatShow = async api => {
  /* English lines only (c0..c10); the user wants spoken Thai words in HisMed alone. Thai stays as subtitles. */
  const V = await window.NeoCat.lines(); let T = .5; const A = S.map((s, i) => { const l = V[s.id], x = null, a = T; const v = a + (i ? .55 : .3), xv = v + l.d + .1; T = xv + (x ? x.d + .3 : .25); return { ...s, l, x, xv, a, v, en: l.t }; }); const LEN = T + .3;
  return new Promise(done => {
    const el = document.createElement("div"); el.className = "cshow"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "คัทซีนแมวพาดูเครื่องมือ");
    el.innerHTML = `<canvas class="b"></canvas><div class="kit">${api.neko("wow", 240)}</div><canvas class="f"></canvas><div class="lab" aria-hidden="true"></div><div class="say"><p class="en" lang="en"></p><p class="th"></p></div><div class="ctl"><button class="snd" aria-pressed="true">ปิดเสียง</button><button class="skip">ข้าม</button></div><div class="fin"><div class="six">${S.filter(s => s.lab).map(s => `<button data-lab="${s.lab}"><i style="background:${s.bg}">${s.n}</i>${s.name}</button>`).join("")}</div><div class="two"><button class="btn again">ดูอีกรอบ</button><button class="btn pri done">ไปที่เครื่องมือ</button></div></div>`;
    document.body.append(el); const $ = q => el.querySelector(q), C = [$(".b"), $(".f")], X = C.map(c => c.getContext("2d")), kit = $(".kit"), cat = window.NeoCat.rig($(".kit svg")), prev = document.activeElement; document.documentElement.style.overflow = "hidden";
    let ac = null, out = null, clock = 0, raf = 0, over = false, cur = -1, ended = false, W = 0, H = 0, dpr = 1, run = 0, Q = 1, lastF = 0, avg = 10, nF = 0; const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const size = () => { W = el.clientWidth; H = el.clientHeight; dpr = Math.min(2, devicePixelRatio || 1, 2400 / Math.max(W, H, 1)) * Q; for (const c of C) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); } }; size();
    const now = () => ac ? ac.currentTime - clock : (performance.now() - clock) / 1000;

    function draw(t) {
      let i = A.length - 1; while (i > 0 && t < A[i].a) i--; const s = A[i], p = A[i - 1], u = t - s.a, vt = t - s.v, q = clamp(vt / s.l.d), lv = Math.max(window.NeoCat.level(s.l, vt), s.x ? window.NeoCat.level(s.x, t - s.xv) : 0), fin = t > LEN - .7; if (i !== cur) scene(i);
      if (!ended) { const w = Math.floor(clamp(vt / (s.l.d * .93)) * s.w.at(-1) + .001); s.sp.forEach((e, k) => e.classList.toggle("on", vt >= 0 && (k ? s.w[k - 1] : 0) <= clamp(vt / (s.l.d * .93)) * s.w.at(-1))); }
      const tall = W / H < .95, top = tall ? 108 : 62, sayH = tall ? 178 : 146, bot = H - sayH - 14, U = tall ? Math.min(W / 510, (bot - top) / 640) : Math.min(W / 940, (bot - top) / 430), px = tall ? W / 2 : W / 2 - 150 * U, py = tall ? top + 238 * U : (top + bot) / 2 + 12 * U, solo = !s.lab;
      let cx = solo ? W / 2 : tall ? W / 2 + 138 * U : W / 2 + 298 * U, cy = bot - 6 * U - ($(".fin").offsetHeight - sayH + 10) * sm(LEN - .5, LEN, t), cs = (solo ? tall ? 300 : 270 : tall ? 196 : 226) * U;
      /* background: the new colour opens like a door from the cat's paw */
      g = X[0]; g.setTransform(dpr, 0, 0, dpr, 0, 0); const paint = z => { g.fillStyle = z.bg; g.fillRect(0, 0, W, H); g.fillStyle = "rgba(255,255,255,.13)"; const st = 74; for (let y = -st; y < H + st; y += st) for (let x = -st; x < W + st; x += st) { const o = (Math.round(y / st) & 1) * st / 2; g.beginPath(); g.arc(x + o + (t * 14) % st, y + (t * 9) % st, 7, 0, TAU); g.fill(); } g.beginPath(); g.moveTo(0, H); const fy = bot - 34 * U; for (let x = 0; x <= W + 20; x += 20) g.lineTo(x, fy + Math.sin(x / W * 5 + i) * 10 * U); g.lineTo(W, H); g.closePath(); g.fillStyle = z.fl; g.fill(); };
      const k = sm(0, .5, u); if (p && k < 1) { paint(p); g.save(); g.beginPath(); g.arc(cx, cy - cs * .5, k * Math.hypot(W, H) * 1.05, 0, TAU); g.clip(); paint(s); g.restore(); } else paint(s);
      if (solo) for (let j = 0; j < 26; j++) { const x = (j * 197 % 1000) / 1000 * W, y = (j * 131 % 1000) / 1000 * bot * .86; spark(x, y, (5 + j % 4 * 2.5) * (.6 + .4 * Math.sin(t * 3 + j * 2)), j % 3 ? "rgba(242,195,91,.8)" : "rgba(255,255,255,.7)"); }
      const X1 = tall ? [[-198, -120], [-204, -258], [-188, -392], [-72, -474], [72, -474], [188, -392], [204, -258], [198, -120]] : [[-392, -56], [-384, -174], [-328, -284], [-218, -360], [218, -360], [328, -284], [384, -174], [392, -56]];
      if (solo && i) X1.forEach(([x, y], j) => { badge(j, cx + x * U, cy + y * U + Math.sin(t * 2.4 + j) * 6 * U, U * (i === 1 ? pop(vt - .35 - j * .16) : fin ? 1 : pop(u - .1 - j * .07)), t); });
      const f0 = X[1]; f0.setTransform(dpr, 0, 0, dpr, 0, 0); f0.clearRect(0, 0, W, H);
      if (s.lab) { g.save(); g.translate(px, py); g.scale(U, U); P[s.lab](Math.max(0, u - .15), q, tall); g.restore(); }
      /* the cat */
      let hop = 0, sx = 1, sy = 1, rot = 0, o = { wave: 0 }; const j = clamp(u / .55); if (i && j < 1) { hop = Math.sin(j * Math.PI) * 70 * U; const z = Math.sin(j * Math.PI * 2) * .1; sx = 1 - z; sy = 1 + z; } else if (i && u < .8) { const z = Math.sin((u - .55) / .25 * Math.PI) * .09; sx = 1 + z; sy = 1 - z; }
      if (i === 0) { const r = pop(t - .15, .9); cy += (1 - r) * cs * 1.3; o = { wave: sm(.5, .8, t) * (1 - sm(s.l.d + .5, s.l.d + 1.1, vt)), wow: 0, happy: vt > .1 && vt < .85 }; }
      else if (i === 1) o = { wave: sm(.45, .6, q), happy: q > .6 }; else if (i === A.length - 1) { o = { wave: 1, wave2: 1, happy: fin || Math.floor(t * 1.2) % 2 === 0 }; const b = Math.abs(Math.sin(t * 5.2)); hop += b * 16 * U; sy *= 1 + b * .03; }
      else o = { gram: { up: sm(.3, .38, q) * (1 - sm(.7, .76, q)), point: mix(-30, 0, sm(.3, .7, q)), happy: q > .8, wow: sm(.7, .76, q) * (1 - sm(.8, .84, q)) }, bact: { tilt: Math.sin(q * 14) * 6, wow: sm(.72, .78, q) * .9, up: sm(.28, .34, q) * (1 - sm(.62, .7, q)), point: -18 }, mal: { wow: sm(.4, .46, q) * (1 - sm(.8, .86, q)), tilt: q < .4 ? 6 : -4, happy: q > .86 }, egg: { tilt: Math.sin(q * 12) * 5, happy: q > .8, up: sm(.44, .5, q) * (1 - sm(.8, .85, q)), point: -14 }, virus: { up: sm(.22, .28, q) * (1 - sm(.64, .7, q)), point: -22, wow: sm(.74, .8, q) }, fungi: { happy: Math.floor(t) % 3 === 0 && q < .8, wave: sm(.55, .62, q) * (1 - sm(.8, .85, q)), wow: sm(.84, .9, q) }, spec: { up: sm(.34, .4, q) * (1 - sm(.62, .68, q)), point: -10, happy: q > .82 }, bsl: { wave: sm(.6, .66, q), wave2: sm(.6, .66, q), happy: q > .84, wow: sm(.05, .12, q) * (1 - sm(.3, .36, q)) * .7 } }[s.lab];
      if (s.lab === "spec") { /* riding a robot vacuum, back and forth */ const dr = Math.sin(t * 1.5) * (tall ? 46 : 60) * U; cs *= .84; cx += dr; cy -= 34 * U; rot = Math.cos(t * 1.5) * 4; g = f0; at(cx, cy + 14 * U, U * sm(.2, .6, u), 0, () => { ell(0, 24, 122, 13); fill("rgba(43,38,34,.2)"); g.beginPath(); g.moveTo(-108, -14); g.lineTo(-108, 8); g.quadraticCurveTo(-104, 24, -84, 24); g.lineTo(84, 24); g.quadraticCurveTo(104, 24, 108, 8); g.lineTo(108, -14); g.closePath(); fill("#2F4A57"); line(6); ell(0, -14, 108, 21); fill("#E9F3F1"); line(6); ell(0, -14, 62, 11); fill("#C9DEDC"); circ(78, 8, 5.5); fill(Math.sin(t * 9) > 0 ? GR : AM); for (let k = 0; k < 3; k++) { const v = (t * 1.6 + k / 3) % 1, s = Math.cos(t * 1.5) > 0 ? -1 : 1; circ(s * (124 + v * 40), 18 - v * 12, 5 + v * 7); fill(`rgba(255,255,255,${.7 * (1 - v)})`); } }); }
      kit.style.width = cs + "px"; kit.style.transform = `translate(${cx - cs / 2}px,${cy - cs * 130 / 120 - hop}px) rotate(${rot}deg) scale(${sx},${sy})`; cat.idle(t, lv, o);
      if (i === A.length - 1) { g = f0; for (let n = 0; n < 70; n++) { const x = (n * 173 % 1000) / 1000 * W + Math.sin(t * 2 + n) * 18, y = ((n * 97 % 1000) / 1000 * H * 1.2 + u * (110 + n % 5 * 26)) % (H * 1.15) - 40; at(x, y, 1, t * 3 + n, () => { g.fillStyle = DOT[n % DOT.length]; g.fillRect(-6, -4, 12, 8); }); } }
      /* the Thai words pop out of the cat */
      if (s.x && t > s.xv - .08 && !(i === A.length - 1 && t > s.xv + s.x.d + .5)) { g = f0; const z = Math.max(U, .62), k = z * pop(t - s.xv + .08, .45); g.font = "700 34px Anuphan,sans-serif"; const w = g.measureText(s.x.t).width / 2 + 26, bx = Math.min(W - w * z - 10, Math.max(w * z + 10, cx - (solo ? 0 : cs * .1))), by = Math.max(62, cy - cs * 1.08 - 44 * z - hop); at(bx, by, k, Math.sin(t * 7) * .025, () => { g.beginPath(); g.moveTo(-10, 26); g.lineTo(4, 50); g.lineTo(18, 26); g.closePath(); fill("#FFF3B8"); line(5); rr(-w, -32, w * 2, 64, 24); fill("#FFF3B8"); line(5); g.beginPath(); g.moveTo(-8, 28); g.lineTo(16, 28); line(7, "#FFF3B8"); g.font = "700 34px Anuphan,sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = INK; g.fillText(s.x.t, 0, 2); }); }
      if (t > LEN && !ended) { ended = true; el.classList.add("end"); $(".done").focus(); }
    }
    function scene(i) { cur = i; const s = A[i], w = s.en.split(" "); $(".en").innerHTML = w.map(x => `<span>${x}</span>`).join(" "); $(".th").textContent = s.th; let n = 0; s.w = w.map(x => n += x.length + 1 + (/[.!?]$/.test(x) ? 5 : /,$/.test(x) ? 3 : 0)); s.sp = [...el.querySelectorAll(".en span")]; const l = $(".lab"); l.innerHTML = s.lab ? `<b>ชิ้นที่ ${s.n}</b>${s.name}` : ""; l.classList.toggle("on", !!s.lab); el.dataset.s = s.id; }
    const frame = () => { if (over) return; raf = requestAnimationFrame(frame); const n = performance.now(), dt = n - lastF; lastF = n; if (dt < 200) { avg += (dt - avg) * .06; if (++nF > 45 && avg > 24 && Q > .5) { Q *= .75; nF = 0; avg = 10; size(); } } draw(Math.max(0, now())); };
    async function play() {
      const me = ++run; ended = false; cur = -1; el.classList.remove("end"); cancelAnimationFrame(raf); if (ac) { ac.close(); ac = null; }
      try {
        ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); const a = ac, buf = await Promise.all(A.map(async s => a.decodeAudioData(await (await fetch(window.NeoCat.url(s.id))).arrayBuffer()).catch(() => null))); const thai = await Promise.all(A.map(async s => s.x && a.decodeAudioData(await (await fetch(window.NeoCat.url("x" + s.id.slice(1)))).arrayBuffer()).catch(() => null))); if (over || me !== run) return a.close();
        out = a.createGain(); out.gain.value = $(".snd").getAttribute("aria-pressed") === "true" ? 1 : 0; out.connect(a.destination); const bed = a.createGain(), say = a.createGain(); bed.gain.value = .55; say.gain.value = 1; bed.connect(out); say.connect(out); clock = a.currentTime + .12;
        A.forEach((s, i) => { if (buf[i]) { const b = a.createBufferSource(); b.buffer = buf[i]; b.connect(say); b.start(clock + s.v); } if (i) boing(a, bed, clock + s.a + .05); bed.gain.setTargetAtTime(.2, clock + s.v - .1, .08); if (thai[i]) { const z = a.createBufferSource(); z.buffer = thai[i]; z.connect(say); z.start(clock + s.xv); } bed.gain.setTargetAtTime(.5, clock + s.xv + (s.x ? s.x.d : 0), .15); }); tune(a, bed, clock, LEN + 1.5);
        const c0 = a.currentTime; setTimeout(() => { if (ac === a && !over && a.currentTime === c0) { ac = null; clock = performance.now() - 900; a.close(); } }, 900);
      } catch (e) { console.error(e); if (over || me !== run) return; ac = null; clock = performance.now(); }
      if (still) { draw(LEN + .1); return; } raf = requestAnimationFrame(frame);
    }
    const close = hash => { if (over) return; over = true; cancelAnimationFrame(raf); removeEventListener("resize", size); removeEventListener("keydown", key, true); el.classList.add("out"); if (ac) { const a = ac; try { out.gain.setTargetAtTime(0, a.currentTime, .08); } catch (e) {} setTimeout(() => a.close(), 500); } document.documentElement.style.overflow = ""; setTimeout(() => { el.remove(); if (prev && prev.isConnected) prev.focus({ preventScroll: true }); if (typeof hash === "string") location.hash = hash; done(); }, 320); };
    const key = e => { if (e.key === "Escape") { e.stopPropagation(); close(); } else if (e.key === "Tab") { const f = [...el.querySelectorAll("button")].filter(b => getComputedStyle(b).visibility !== "hidden" && b.offsetParent), i = f.indexOf(document.activeElement); e.preventDefault(); if (f.length) f[(i + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus(); } };
    addEventListener("keydown", key, true); addEventListener("resize", size); $(".skip").onclick = () => close(); $(".done").onclick = () => close("labs"); $(".again").onclick = () => play();
    $(".snd").onclick = e => { const on = e.currentTarget.getAttribute("aria-pressed") !== "true"; e.currentTarget.setAttribute("aria-pressed", String(on)); e.currentTarget.textContent = on ? "ปิดเสียง" : "เปิดเสียง"; if (ac && out) out.gain.setTargetAtTime(on ? 1 : 0, ac.currentTime, .04); };
    el.querySelectorAll("[data-lab]").forEach(b => { b.onclick = () => close("lab/" + b.dataset.lab); });
    window.__show = { A, LEN, at(t) { run++; if (ac) { ac.close(); ac = null; } cancelAnimationFrame(raf); ended = false; el.classList.remove("end"); size(); draw(t); }, close };
    setTimeout(() => el.classList.add("in"), 20); $(".skip").focus(); play();
  });
};
})();
