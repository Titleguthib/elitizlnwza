/* คัทซีนแมว: Neko-sensei shows the six labs, in English, with Thai underneath. NeoCatShow(api) resolves when it closes.
   Scene lengths come from the recorded lines (data/voice.json), so a new recording never drifts out of step. */
(() => {
"use strict";
const INK = "#2B2622", TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), sm = (a, b, t) => { t = clamp((t - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, k) => a + (b - a) * k;
const pop = (t, d = .6) => { if (t <= 0) return 0; const x = Math.min(1, t / d); return x >= 1 ? 1 : 1 + Math.pow(2, -9 * x) * Math.sin((x * 9 - .75) * 2.1) * -1; };
const S = [
  { id: "c0", bg: "#4A3780", fl: "#35265F", th: "เมี้ยว! สวัสดี พี่คือเนโกะเซนเซ ยินดีต้อนรับสู่ Neoplasia" },
  { id: "c1", bg: "#5D49A0", fl: "#43337B", th: "พี่ทำแล็บไว้ให้ 6 ห้อง ตามมาเลย!" },
  { id: "c2", lab: "micro", n: 1, name: "กล้องจุลทรรศน์เสมือน", bg: "#F2A9C4", fl: "#DB86A8", th: "แล็บ 1 กล้องจุลทรรศน์ ซูมเข้าไปหาเซลล์ที่หน้าตาผิดปกติ" },
  { id: "c3", lab: "grow", n: 2, name: "จานเพาะเนื้องอก", bg: "#6CC9BE", fl: "#48A99E", th: "แล็บ 2 ปลูกเนื้องอกเอง ไม่ต้องกลัว มันอยู่แค่ในจาน" },
  { id: "c4", lab: "circuit", n: 3, name: "วงจรยีน", bg: "#F5C95C", fl: "#DDA93A", th: "แล็บ 3 พังยีนหนึ่งตัว แล้วทายว่าเซลล์จะแบ่ง หยุด หรือตาย" },
  { id: "c5", lab: "spread", n: 4, name: "เส้นทางแพร่กระจาย", bg: "#F0897A", fl: "#CF6153", th: "แล็บ 4 ตามเซลล์มะเร็งหนึ่งตัวไปจนถึงตับ" },
  { id: "c6", lab: "stage", n: 5, name: "Stage กับ Grade", bg: "#B7A2EE", fl: "#957CD6", th: "แล็บ 5 ไปไกลแค่ไหนคือ stage หน้าตาเพี้ยนแค่ไหนคือ grade" },
  { id: "c7", lab: "names", n: 6, name: "เรียกชื่อเนื้องอก", bg: "#85C1F0", fl: "#5E9FD6", th: "แล็บ 6 ชื่อเนื้องอก ระวังนะ บางชื่อหลอกตา" },
  { id: "c8", bg: "#4A3780", fl: "#35265F", th: "ครบแล้ว! พร้อมหรือยัง ไปกันเลย!" }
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
const TUM = ["#C779D9", "#E886B8", "#A974E0"], EPI = ["#FFD9C2", "#FFC7D4", "#FFE3AE"];

/* ---------- six little scenes, drawn around (0,0) in a 480 x 400 box. t: seconds in scene, q: 0..1 through the line ---------- */
const P = {
  micro(t, q) {
    at(-150, 20, pop(t), 0, () => { rr(-88, 128, 176, 30, 14); fill("#EDE7FA"); line(5); g.beginPath(); g.moveTo(40, 128); g.bezierCurveTo(108, 60, 88, -70, 6, -92); line(34); line(24, "#7B63BE"); rr(-70, 62, 118, 18, 8); fill("#4A3780"); line(5); g.save(); g.translate(-12, -60); g.rotate(.3); rr(-25, -88, 50, 120, 14); fill("#EDE7FA"); line(5); rr(-18, -112, 36, 28, 9); fill("#4A3780"); line(5); rr(-15, 30, 30, 34, 7); fill("#E9B949"); line(5); g.restore(); circ(66, 62, 15); fill("#E9B949"); line(4.5); });
    const R = 142 * pop(t - .35), z = mix(.72, 1.18, sm(.3, .62, q)); g.save(); circ(92, -14, R); fill("#FFF6F1"); g.save(); g.clip(); g.translate(92, -14); g.scale(z, z); g.translate(-18 * (z - .72) * 2, -8 * (z - .72) * 2);
    for (let i = 0; i < 19; i++) { const a = i * 2.39996, d = Math.sqrt(i) * 47, x = Math.cos(a) * d, y = Math.sin(a) * d, bad = i === 1; if (!bad) cell(x, y, 25, EPI[i % 3], i % 5 === 3 ? "sleep" : "happy", t, i); } cell(-36 + 66, 30, 33 + Math.sin(t * 5) * 1.2, TUM[0], "odd", t, 2); g.restore(); circ(92, -14, R); line(11, "#4A3780"); g.restore();
    const f = pop(t - 99 * (q < .68) - 0, .5); if (q > .68) { const k = clamp((q - .68) * 8), x = 92 + 18, y = -14 + 28; circ(x + 2, y + 2, mix(150, 58, k)); line(7, "#F0606B"); at(x + 78, y - 78, pop((q - .7) * 4), .15, () => { circ(0, 0, 27); fill("#F0606B"); line(4.5); txt("!", 0, 2, 36, "#fff"); }); }
  },
  grow(t, q) {
    const k = pop(t), n = Math.floor(mix(1, 30, Math.pow(clamp((q - .22) / .55), 1.25))), hit = q > .8 ? Math.sin((q - .8) * 60) * 7 * (1 - (q - .8) * 5) : 0;
    at(0, 14 + hit * .4, k, hit * .004, () => { ell(0, 24, 208, 172); fill("rgba(43,38,34,.18)"); ell(0, 0, 208, 172); fill("#F7FCFA"); line(7); ell(0, 0, 182, 149); fill("#FFE9C9"); line(4, "rgba(43,38,34,.35)");
      const L = []; for (let i = 0; i < n; i++) { const a = i * 2.39996 + .6, d = Math.sqrt(i) * 27; L.push([Math.cos(a) * d, Math.sin(a) * d * .84, i]); } L.sort((a, b) => a[1] - b[1]); for (const [x, y, i] of L) cell(x, y, 27 * pop(i === n - 1 && i ? (q * 40) % 1 + .35 : 1, .5), TUM[i % 3], i % 4 === 1 ? "mean" : i % 7 === 3 ? "oops" : "happy", t, i * .37);
      g.beginPath(); g.ellipse(0, 0, 194, 160, 0, 3.6, 4.5); line(9, "rgba(255,255,255,.9)"); });
    if (q > .78) tag("STAY!", 128, -150, pop((q - .78) * 6), "#FFF3B8", 26);
  },
  circuit(t, q) {
    const bk = q > .3, X = [-170, 0, 170], N = ["EGFR", "KRAS", "MYC"], sh = bk ? Math.exp(-(q - .3) * 22) * Math.sin(t * 60) * 7 : 0; g.beginPath(); g.moveTo(-170, -96); g.lineTo(170, -96); line(18); line(9, "#FFF3B8");
    for (let i = 0; i < 9; i++) { const u = ((i / 9 + t * .28) % 1), x = mix(-170, 170, u); circ(x, -96, bk && x > 0 ? 9 : 6); fill(bk && x > 0 ? "#F0606B" : "#E8893A"); }
    X.forEach((x, i) => at(x + (i === 1 ? sh : 0), -96, pop(t - i * .12), i === 1 && bk ? -.09 : 0, () => { rr(-60, -37, 120, 74, 20); fill(i === 1 && bk ? "#F0606B" : "#fff"); line(5.5); txt(N[i], 0, 2, 29, i === 1 && bk ? "#fff" : INK); if (i === 1 && bk) { g.beginPath(); g.moveTo(14, -37); g.lineTo(3, -20); g.lineTo(17, -14); g.lineTo(9, 0); line(4.5); } }));
    if (bk) for (let i = 0; i < 7; i++) { const u = clamp((q - .3) * 5), a = -2.8 + i * .42; if (u < 1) spark(Math.cos(a) * (50 + u * 80), -96 + Math.sin(a) * (40 + u * 70), 15 * (1 - u), "#fff"); }
    const on = [.6, .74, .86], C = ["#8FD0A6", "#BFD6F2", "#E3DCEB"], T = ["divide", "stop", "die"]; X.forEach((x, i) => { const u = q > on[i], k = pop(t - .5 - i * .1), y = 72 - (u ? Math.abs(Math.sin((q - on[i]) * 26)) * 16 * Math.exp(-(q - on[i]) * 7) : 0); at(x, 0, k, 0, () => { if (i === 0) { const s = u ? 25 + Math.sin(t * 4) * 3 : 0; cell(-s, y, 38, C[0], "happy", t, 1); if (u) cell(s, y, 38, C[0], "happy", t, 2); } else if (i === 1) { cell(0, y, 44, C[1], u ? "sleep" : "happy", t, 3); if (u) for (let j = 0; j < 3; j++) { const v = (t * .5 + j / 3) % 1; txt("z", 34 + v * 24, y - 30 - v * 44, 15 + v * 16, `rgba(43,38,34,${1 - v})`); } } else { const f = u ? (q - on[2]) * 90 : 0; g.globalAlpha = u ? .8 : 1; cell(0, y - f, 42, C[2], u ? "sleep" : "happy", t, 4); g.globalAlpha = 1; if (u) { ell(0, y - f - 57, 25, 8); line(9); line(5, "#FFF3B8"); } } }); tag(T[i], x, 152, u ? pop((q - on[i]) * 7) : 0); });
  },
  spread(t, q, tall) {
    const k = sm(0, .5, t); g.save(); g.globalAlpha = k; g.beginPath(); g.rect(-900, -66, 1800, 252); fill("#B93A3E"); g.beginPath(); g.moveTo(-900, -66); g.lineTo(900, -66); g.moveTo(-900, 186); g.lineTo(900, 186); line(16); line(8, "#FFC2B5");
    for (let i = 0; i < 15; i++) { const x = ((i * 127 + t * 190) % 1500) - 750, y = -30 + (i * 53 % 184), a = t * 1.5 + i; at(x, y, 1, a, () => { ell(0, 0, 28, 20); fill("#E9605C"); line(4); ell(0, 0, 13, 8); fill("#CC4644"); }); } g.restore();
    /* the liver waits at the end */
    const lx = mix(760, tall ? 118 : 150, sm(.45, .8, q)); at(lx, -134, 1, Math.sin(t * 2) * .03, () => { g.beginPath(); g.moveTo(-104, -18); g.bezierCurveTo(-90, -78, 40, -76, 96, -42); g.bezierCurveTo(128, -18, 84, 12, 38, 14); g.bezierCurveTo(8, 22, -14, 58, -58, 50); g.bezierCurveTo(-98, 40, -110, 12, -104, -18); g.closePath(); fill("#A8503F"); line(6); const w = q > .8; for (const e of [-44, 6]) { circ(e, -16, w ? 9 : 6); fill(w ? "#fff" : INK); if (w) { line(3); circ(e - 2, -13, 4); fill(INK); } } g.beginPath(); if (w) g.ellipse(-19, 8, 7, 9, 0, 0, TAU); else g.arc(-19, -2, 9, .15 * Math.PI, .85 * Math.PI); w ? fill("#5A1E1A") : line(4); });
    const x = tall ? mix(-300, -128, sm(0, .6, q)) : mix(-250, 70, sm(.1, .95, q)), y = 52 + Math.sin(t * 4) * 13; cell(x, y, 44, TUM[0], "mean", t, 1, { rot: Math.sin(t * 3) * .12 }); at(x, y + 21, 1, Math.sin(t * 3) * .12, () => { ell(0, 0, 53, 17); line(17); line(10, "#FFF3B8"); g.setLineDash([12, 17]); line(10, "#F0606B"); g.setLineDash([]); }); tag("liver", lx - 156, -122, 1, "#fff", 22);
  },
  stage(t, q) {
    const two = sm(.47, .53, q), K = pop(t); at(mix(0, -1000, two), 0, K, 0, () => { const Y = [-140, -78, -8, 70, 142], C = ["#FFC7D4", "#FFE3AE", "#E9917F", "#FFF1C9"], T = ["mucosa", "submucosa", "muscle", "outside"]; for (let i = 0; i < 4; i++) { rr(-200, Y[i], 330, Y[i + 1] - Y[i], i === 0 ? [22, 22, 0, 0] : i === 3 ? [0, 0, 22, 22] : 0); fill(C[i]); line(5); txt(T[i], -182, (Y[i] + Y[i + 1]) / 2, 20, "rgba(43,38,34,.72)", "left"); }
      const u = sm(.12, .42, q), y = mix(-140, 62, u); g.beginPath(); g.moveTo(44, -168); g.lineTo(44, y); line(66); line(56, "#6B4A8F"); cell(44, y, 45, TUM[0], "mean", t, 1, { rot: Math.sin(t * 16) * .08 }); at(44, y - 34, 1, Math.sin(t * 16) * .08, () => { g.beginPath(); g.arc(0, 6, 35, Math.PI, 0); g.closePath(); fill("#E9B949"); line(5); circ(0, -14, 8); fill("#FFFBE0"); line(3.5); });
      rr(148, -140, 40, 282, 8); fill("#fff"); line(5); for (let i = 1; i < 12; i++) { g.beginPath(); g.moveTo(148, -140 + i * 23.5); g.lineTo(i % 3 ? 160 : 170, -140 + i * 23.5); line(3.5); } g.beginPath(); g.moveTo(205, y); g.lineTo(230, y - 15); g.lineTo(230, y + 15); g.closePath(); fill("#F0606B"); line(4); });
    if (q > .3) tag("stage = how far", mix(-30, -1030, two), 178, pop((q - .3) * 6), "#FFF3B8", 26);
    at(mix(1000, 0, two), 0, 1, 0, () => { [["happy", EPI[0], "G1"], ["mean", "#E8A5C8", "G2"], ["odd", TUM[2], "G3"]].forEach(([m, c, n], i) => { const x = -158 + i * 158, j = Math.abs(Math.sin(t * 4 + i * .8)) * 12; cell(x, -22 - j, 57 + i * 7, c, m, t, i + 1.3, { sq: i * .02 }); tag(n, x, 78, 1); }); }); if (q > .8) tag("grade = how strange", 0, 160, pop((q - .8) * 7), "#FFF3B8", 26);
  },
  names(t, q) {
    const drop = sm(.66, .8, q), B = [[-172, "Lipoma", "#FFE08A", "happy", 0], [0, "Liposarcoma", "#E9A24B", "mean", .16], [172, "Lymphoma", "#A9B7F5", drop > .5 ? "odd" : "happy", .34]];
    B.forEach(([x, n, c, m, s], i) => { const k = pop(t - .15 - i * .22), y = -26 - Math.abs(Math.sin(t * 3 + i)) * 9; at(x, 0, k, 0, () => { cell(0, y, 64, c, m, t, i + .4); if (i === 2 && drop > 0) for (let j = 0; j < 2; j++) { g.beginPath(); const hx = j ? 34 : -34; g.moveTo(hx - 13, y - 50); g.lineTo(hx + (j ? 9 : -9), y - 50 - 36 * drop); g.lineTo(hx + 13, y - 48); g.closePath(); fill("#F0606B"); line(4.5); } g.beginPath(); g.moveTo(-20, y + 60); g.lineTo(0, 78); g.lineTo(20, y + 60); line(3.5); tag(n, 0, 96, 1, i === 0 ? "#D7F5E0" : i === 1 ? "#FBD3D6" : drop > .5 ? "#FBD3D6" : "#D7F5E0", 20); }); });
    if (drop > .5) at(226, -134, pop((q - .73) * 6), .2, () => { circ(0, 0, 29); fill("#F0606B"); line(4.5); txt("?!", 0, 2, 27, "#fff"); });
  }
};
const DOT = ["#F2A9C4", "#6CC9BE", "#F5C95C", "#F0897A", "#B7A2EE", "#85C1F0"];
const badge = (i, x, y, k, t) => at(x, y, k, Math.sin(t * 2 + i) * .06, () => { circ(0, 0, 46); fill(DOT[i]); line(5.5); const m = ["odd", "mean", "sleep", "mean", "oops", "happy"][i]; cell(0, -4, 25, i === 1 || i === 3 ? TUM[0] : EPI[i % 3], m, t, i); circ(33, 33, 16); fill("#fff"); line(4); txt(String(i + 1), 33, 34, 19); });

/* ---------- a small music box, kept under the voice ---------- */
function tune(ac, out, t0, len) {
  const n = (t, f, d, v, type = "sine") => { const o = ac.createOscillator(), a = ac.createGain(); o.type = type; o.frequency.value = f; a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(v, t + .008); a.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(a).connect(out); o.start(t); o.stop(t + d + .05); };
  const M = [76, 79, 84, 83, 79, 76, 74, 0, 72, 76, 79, 81, 79, 0, 76, 74, 76, 79, 84, 86, 88, 86, 84, 0, 81, 79, 76, 74, 72, 0, 79, 0], B = [48, 55, 45, 52, 53, 48, 50, 55], hz = m => 440 * Math.pow(2, (m - 69) / 12), b = 60 / 118 / 2 * 1.06;
  for (let i = 0; i * b < len; i++) { const m = M[i % 32]; if (m) { n(t0 + i * b, hz(m), .7, .1); n(t0 + i * b, hz(m + 12), .25, .03, "triangle"); } if (i % 2 === 0) n(t0 + i * b, hz(B[(i >> 2) % 8] + (i % 4 ? 12 : 0)), .22, .12, "triangle"); }
}
function boing(ac, out, t) { const o = ac.createOscillator(), a = ac.createGain(); o.type = "sine"; o.frequency.setValueAtTime(260, t); o.frequency.exponentialRampToValueAtTime(720, t + .11); a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(.2, t + .015); a.gain.exponentialRampToValueAtTime(.0001, t + .2); o.connect(a).connect(out); o.start(t); o.stop(t + .25); }

window.NeoCatShow = async api => {
  const V = await window.NeoCat.lines(); let T = .5; const A = S.map((s, i) => { const l = V[s.id], a = T; T += l.d + (i === 0 ? .5 : .75); return { ...s, l, a, v: a + (i ? .3 : .55), en: l.t }; }); for (let i = 0; i < A.length; i++) A[i].v = Math.max(A[i].v, A[i].a + .25); const LEN = T + .4;
  return new Promise(done => {
    const el = document.createElement("div"); el.className = "cshow"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "คัทซีนแมวแนะนำแล็บ");
    el.innerHTML = `<canvas class="b"></canvas><div class="kit">${api.neko("wow", 240)}</div><canvas class="f"></canvas><div class="lab" aria-hidden="true"></div><div class="say"><p class="en" lang="en"></p><p class="th"></p></div><div class="ctl"><button class="snd" aria-pressed="true">ปิดเสียง</button><button class="skip">ข้าม</button></div><div class="fin"><div class="six">${S.filter(s => s.lab).map(s => `<button data-lab="${s.lab}"><i style="background:${s.bg}">${s.n}</i>${s.name}</button>`).join("")}</div><div class="two"><button class="btn again">ดูอีกรอบ</button><button class="btn pri done">ไปที่แล็บ</button></div></div>`;
    document.body.append(el); const $ = q => el.querySelector(q), C = [$(".b"), $(".f")], X = C.map(c => c.getContext("2d")), kit = $(".kit"), cat = window.NeoCat.rig($(".kit svg")), prev = document.activeElement; document.documentElement.style.overflow = "hidden";
    let ac = null, out = null, clock = 0, raf = 0, over = false, cur = -1, ended = false, W = 0, H = 0, dpr = 1, run = 0, Q = 1, lastF = 0, avg = 10, nF = 0; const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const size = () => { W = el.clientWidth; H = el.clientHeight; dpr = Math.min(2, devicePixelRatio || 1, 2400 / Math.max(W, H, 1)) * Q; for (const c of C) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); } }; size();
    const now = () => ac ? ac.currentTime - clock : (performance.now() - clock) / 1000;

    function draw(t) {
      let i = A.length - 1; while (i > 0 && t < A[i].a) i--; const s = A[i], p = A[i - 1], u = t - s.a, vt = t - s.v, q = clamp(vt / s.l.d), lv = window.NeoCat.level(s.l, vt), fin = t > LEN - .7; if (i !== cur) scene(i);
      if (!ended) { const w = Math.floor(clamp(vt / (s.l.d * .93)) * s.w.at(-1) + .001); s.sp.forEach((e, k) => e.classList.toggle("on", vt >= 0 && (k ? s.w[k - 1] : 0) <= clamp(vt / (s.l.d * .93)) * s.w.at(-1))); }
      const tall = W / H < .95, top = tall ? 108 : 62, sayH = tall ? 178 : 146, bot = H - sayH - 14, U = tall ? Math.min(W / 510, (bot - top) / 640) : Math.min(W / 940, (bot - top) / 430), px = tall ? W / 2 : W / 2 - 150 * U, py = tall ? top + 238 * U : (top + bot) / 2 + 12 * U, solo = !s.lab;
      let cx = solo ? W / 2 : tall ? W / 2 + 138 * U : W / 2 + 298 * U, cy = bot - 6 * U - ($(".fin").offsetHeight - sayH + 10) * sm(LEN - .5, LEN, t), cs = (solo ? tall ? 300 : 270 : tall ? 196 : 226) * U;
      /* background: the new colour opens like a door from the cat's paw */
      g = X[0]; g.setTransform(dpr, 0, 0, dpr, 0, 0); const paint = z => { g.fillStyle = z.bg; g.fillRect(0, 0, W, H); g.fillStyle = "rgba(255,255,255,.13)"; const st = 74; for (let y = -st; y < H + st; y += st) for (let x = -st; x < W + st; x += st) { const o = (Math.round(y / st) & 1) * st / 2; g.beginPath(); g.arc(x + o + (t * 14) % st, y + (t * 9) % st, 7, 0, TAU); g.fill(); } g.beginPath(); g.moveTo(0, H); const fy = bot - 34 * U; for (let x = 0; x <= W + 20; x += 20) g.lineTo(x, fy + Math.sin(x / W * 5 + i) * 10 * U); g.lineTo(W, H); g.closePath(); g.fillStyle = z.fl; g.fill(); };
      const k = sm(0, .5, u); if (p && k < 1) { paint(p); g.save(); g.beginPath(); g.arc(cx, cy - cs * .5, k * Math.hypot(W, H) * 1.05, 0, TAU); g.clip(); paint(s); g.restore(); } else paint(s);
      if (solo) for (let j = 0; j < 26; j++) { const x = (j * 197 % 1000) / 1000 * W, y = (j * 131 % 1000) / 1000 * bot * .86; spark(x, y, (5 + j % 4 * 2.5) * (.6 + .4 * Math.sin(t * 3 + j * 2)), j % 3 ? "rgba(255,243,184,.75)" : "rgba(255,255,255,.7)"); }
      const X1 = tall ? [[-190, -190], [-182, -310], [-66, -398], [66, -398], [182, -310], [190, -190]] : [[-355, -115], [-330, -250], [-205, -345], [205, -345], [330, -250], [355, -115]];
      if (solo && i) X1.forEach(([x, y], j) => { badge(j, cx + x * U, cy + y * U + Math.sin(t * 2.4 + j) * 6 * U, U * (i === 1 ? pop(vt - .35 - j * .16) : fin ? 1 : pop(u - .1 - j * .07)), t); });
      const f0 = X[1]; f0.setTransform(dpr, 0, 0, dpr, 0, 0); f0.clearRect(0, 0, W, H);
      if (s.lab) { g.save(); g.translate(px, py); g.scale(U, U); P[s.lab](Math.max(0, u - .15), q, tall); g.restore(); }
      /* the cat */
      let hop = 0, sx = 1, sy = 1, rot = 0, o = { wave: 0 }; const j = clamp(u / .55); if (i && j < 1) { hop = Math.sin(j * Math.PI) * 70 * U; const z = Math.sin(j * Math.PI * 2) * .1; sx = 1 - z; sy = 1 + z; } else if (i && u < .8) { const z = Math.sin((u - .55) / .25 * Math.PI) * .09; sx = 1 + z; sy = 1 - z; }
      if (i === 0) { const r = pop(t - .15, .9); cy += (1 - r) * cs * 1.3; o = { wave: sm(.5, .8, t) * (1 - sm(s.l.d - .4, s.l.d + .2, vt)), wow: 0, happy: vt > .1 && vt < .85 }; }
      else if (i === 1) o = { wave: sm(.45, .6, q), happy: q > .6 }; else if (i === A.length - 1) { o = { wave: 1, wave2: 1, happy: fin || Math.floor(t * 1.2) % 2 === 0 }; const b = Math.abs(Math.sin(t * 5.2)); hop += b * 16 * U; sy *= 1 + b * .03; }
      else o = { micro: { up: sm(.15, .3, q) * (1 - sm(.95, 1, q)), point: -20, wow: sm(.66, .74, q), tilt: -4 }, grow: { wow: sm(.3, .7, q), wave: sm(.76, .82, q), tilt: -3 }, circuit: { up: sm(.18, .28, q) * (1 - sm(.36, .44, q)), point: -28, tilt: Math.sin(q * 20) * 4, wow: q > .3 && q < .5 ? .8 : 0 }, spread: { wave: 0, happy: Math.floor(t) % 3 === 0 }, stage: { wow: sm(.5, .56, q) * .8, tilt: q > .5 ? 9 : -5 }, names: { wow: sm(.66, .74, q), tilt: q > .66 ? -8 : 3, happy: q < .4 } }[s.lab];
      if (s.lab === "spread") { /* riding a red cell */ const by = Math.sin(t * 3.1) * 8 * U; cs *= .86; cy = py + (tall ? 168 : 158) * U + by; rot = Math.sin(t * 3.1 + .7) * 4; g = f0; at(cx, cy + 6 * U, U * sm(.2, .6, u), rot * .02, () => { ell(0, 0, 112, 32); fill("#E9605C"); line(6); ell(-34, -11, 40, 7, -.12); fill("rgba(255,255,255,.35)"); }); }
      kit.style.width = cs + "px"; kit.style.transform = `translate(${cx - cs / 2}px,${cy - cs * 130 / 120 - hop}px) rotate(${rot}deg) scale(${sx},${sy})`; cat.idle(t, lv, o);
      if (i === A.length - 1) { g = f0; for (let n = 0; n < 70; n++) { const x = (n * 173 % 1000) / 1000 * W + Math.sin(t * 2 + n) * 18, y = ((n * 97 % 1000) / 1000 * H * 1.2 + u * (110 + n % 5 * 26)) % (H * 1.15) - 40; at(x, y, 1, t * 3 + n, () => { g.fillStyle = DOT[n % 6]; g.fillRect(-6, -4, 12, 8); }); } }
      if (t > LEN && !ended) { ended = true; el.classList.add("end"); $(".done").focus(); }
    }
    function scene(i) { cur = i; const s = A[i], w = s.en.split(" "); $(".en").innerHTML = w.map(x => `<span>${x}</span>`).join(" "); $(".th").textContent = s.th; let n = 0; s.w = w.map(x => n += x.length + 1 + (/[.!?]$/.test(x) ? 5 : /,$/.test(x) ? 3 : 0)); s.sp = [...el.querySelectorAll(".en span")]; const l = $(".lab"); l.innerHTML = s.lab ? `<b>LAB ${s.n}</b>${s.name}` : ""; l.classList.toggle("on", !!s.lab); el.dataset.s = s.id; }
    const frame = () => { if (over) return; raf = requestAnimationFrame(frame); const n = performance.now(), dt = n - lastF; lastF = n; if (dt < 200) { avg += (dt - avg) * .06; if (++nF > 45 && avg > 24 && Q > .5) { Q *= .75; nF = 0; avg = 10; size(); } } draw(Math.max(0, now())); };
    async function play() {
      const me = ++run; ended = false; cur = -1; el.classList.remove("end"); cancelAnimationFrame(raf); if (ac) { ac.close(); ac = null; }
      try {
        ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); const a = ac, buf = await Promise.all(A.map(async s => a.decodeAudioData(await (await fetch(window.NeoCat.url(s.id))).arrayBuffer()))); if (over || me !== run) return a.close();
        out = a.createGain(); out.gain.value = $(".snd").getAttribute("aria-pressed") === "true" ? 1 : 0; out.connect(a.destination); const bed = a.createGain(), say = a.createGain(); bed.gain.value = .55; say.gain.value = 1; bed.connect(out); say.connect(out); clock = a.currentTime + .12;
        A.forEach((s, i) => { const b = a.createBufferSource(); b.buffer = buf[i]; b.connect(say); b.start(clock + s.v); if (i) boing(a, bed, clock + s.a + .05); bed.gain.setTargetAtTime(.2, clock + s.v - .1, .08); bed.gain.setTargetAtTime(.5, clock + s.v + s.l.d, .15); }); tune(a, bed, clock, LEN + 1.5);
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
