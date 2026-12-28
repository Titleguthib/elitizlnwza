/* คัทซีนเปิดวิชา Digital: 2,000 lights start as 0 and 1 and end as one beating heart, about 45 seconds.
   Drawn live with gl3.js; the player (gate, captions, skip, sound) is NeoCine in cine.js, copied from Neoplasia by build.py. The grain system is the one in hismed/labs/story.js.
   From the slides: PUMA 200 in brain surgery 1985 (L04 P23), a picture is a table of numbers (L12 P18-19), layers of a neural network (L11). The brain slice and its bright spot are drawn, not a real scan. */
(() => {
"use strict";
const N = 2000, NAME = 40, CAPS = [[1, 5.4, "ทุกอย่างในเครื่อง", "เริ่มจาก 0 กับ 1"], [6.6, 10.8, "ต่อกันเป็นโครงข่าย", "คล้ายเซลล์ประสาทของเรา"], [12.2, 16.2, "ค.ศ. 1985", "แขนกลช่วยผ่าตัดสมอง"], [17.8, 22, "ภาพหนึ่งภาพ", "คือตารางของตัวเลข"], [23.4, 27.4, "เรียนจากตัวอย่าง", "จนมองเห็นสิ่งที่เราพลาด"], [29, 33, "แต่ข้อมูลเป็นของคนไข้", "เราต้องดูแลมัน"], [34.4, 38.8, "เทคโนโลยีทั้งหมดนี้", "มีไว้เพื่อหัวใจหนึ่งดวง"]];
/* [start of change, end of change, shape] */
const SEQ = [[0, 0, "dust"], [.4, 2.6, "bits"], [5.5, 7.1, "net"], [11.1, 12.9, "arm"], [16.4, 18, "slice"], [22.2, 23.8, "layers"], [27.6, 29.2, "human"], [33, 34.8, "heart"], [NAME - .6, NAME + 1.9, "word"]];

function score(ac, { tone, pad, wind, boom, heart, pl }) {
  /* small glass blips that turn into a full chord; the heartbeat takes over at the end */
  const S = [220, 261.6, 329.6, 392, 440, 523.3, 659.3, 784, 880, 1046.5, 1318.5], bl = (t, i, v = .1) => { tone(t, S[i], .16, v, "square", 0, true); tone(t, S[i] * 2, .4, v * .6, "sine"); }, tick = (t, v = .05) => tone(t, 2600, .03, v, "square", 1900), sw = (t, d, v = .18) => wind(t, d, 220, 3600, v);
  pad(0, 12, [55, 82.4], .05, 140, 500); for (let i = 0; i < 26; i++) tick(1 + i * .17, .02 + (i % 4 ? 0 : .03)); [[1, 4], [1.5, 6], [2, 5], [2.7, 3], [3.4, 6], [4, 7], [4.5, 5]].forEach(([t, i]) => bl(t, i, .06));
  sw(5.3, 1.9); boom(7.1, .4); pad(6.8, 5, [55, 110, 164.8, 220], .05, 400, 1800); for (let i = 0; i < 18; i++) pl(7.2 + i * .22, S[[0, 2, 4, 6, 7, 6, 4, 2, 3][i % 9]] * (i > 8 ? 1.5 : 1), .09);
  sw(10.9, 2); boom(12.9, .6); pad(12.4, 4.6, [49, 98, 146.8], .055, 200, 900); [13, 13.55, 14.1, 14.65, 15.2, 15.75].forEach((t, i) => { tone(t, 90 + i * 14, .34, .12, "sawtooth", 150 + i * 14, true); tick(t + .36, .07); }); wind(14.9, 1.4, 1800, 3000, .04);
  sw(16.3, 1.7); boom(18, .4); pad(17.6, 5.2, [65.4, 130.8, 196, 246.9], .05, 500, 2200); for (let i = 0; i < 20; i++) bl(18.2 + i * .19, [3, 5, 7, 8, 10, 8, 7, 5][i % 8], .045);
  sw(22, 1.8, .15); pad(22.8, 5.6, [58.3, 116.5, 174.6, 233.1], .05, 300, 2600); for (let k = 0; k < 4; k++) for (let i = 0; i < 6; i++) pl(23.8 + k * .92 + i * .1, S[[0, 2, 3, 5, 7, 9][i]], .05 + k * .02); boom(27.2, .35);
  sw(27.4, 1.8); boom(29.2, .5); pad(28.8, 5.2, [65.4, 98, 164.8, 196], .055, 260, 1400); [29.4, 30.2, 31, 31.8, 32.4].forEach((t, i) => pl(t, S[[5, 6, 4, 3, 2][i]], .13));
  sw(32.8, 2, .14); for (let t = 34.9; t < NAME; t += .8) heart(t, .85); pad(33.4, 6.8, [65.4, 98, 130.8, 164.8], .055, 260, 2400); for (let i = 0; i < 16; i++) bl(36.8 + i * .2, [2, 3, 5, 6, 7, 8, 9, 10][i % 8], .02 + i * .003); wind(38.2, 3.2, 260, 4600, .24);
  boom(NAME + 1.9, 1); [130.8, 196, 261.6, 392, 523.3, 659.3, 987.8].forEach((f, i) => tone(NAME + 1.9 + i * .04, f, 5, .09, "triangle")); pad(NAME + 1.9, 6.4, [65.4, 130.8, 196, 246.9], .06, 2800, 500); [[2.7, 5], [3, 7], [3.3, 8], [3.6, 9], [3.9, 8], [4.2, 10]].forEach(([t, i]) => bl(NAME + t, i, .08));
}

function scene(E, G) {
  const { sm, mix, clamp, along, v3 } = G, r = G.rng(24), B = E.batch(3600, 1), H = E.batch(420, 2), TAU = Math.PI * 2;
  const AQ = [.3, .95, .85], AM = [1, .66, .22], BL = [.3, .6, 1], WH = [.85, .95, 1];
  const make = f => Array.from({ length: N }, (_, i) => f(i)); /* [x, y, z, size, r, g, b, glow] */
  const near = (p, s = .05) => p.map(x => x + (r() - .5) * s);
  const cap = (a, b, ra, rb, zf = 1) => { const u = r(), t = r() * TAU, d = v3.norm(v3.sub(b, a)), x = v3.norm(v3.cross(Math.abs(d[2]) < .9 ? [0, 0, 1] : [1, 0, 0], d)), y = v3.cross(d, x), R = mix(ra, rb, u); return a.map((q, k) => mix(q, b[k], u) + (x[k] * Math.cos(t) + y[k] * Math.sin(t)) * R * (k === 2 ? zf : 1)); };
  const ball = (c, R, e = 1.15) => { const a = r() * TAU, u = r() * 2 - 1, q = Math.sqrt(1 - u * u); return [c[0] + Math.cos(a) * q * R, c[1] + u * R * e, c[2] + Math.sin(a) * q * R]; };
  const BODY = [[.13, () => ball([0, 4.5, 0], .78)], [.03, () => cap([0, 3.3, 0], [0, 3.9, 0], .32, .3)], [.32, () => cap([0, 3.1, 0], [0, .5, 0], 1.08, .74, .62)], [.05, () => cap([-1.05, 3, 0], [1.05, 3, 0], .42, .42, .9)]];
  for (const s of [-1, 1]) BODY.push([.07, () => cap([s * 1.2, 3, 0], [s * 1.85, 1.3, 0], .33, .27)], [.06, () => cap([s * 1.85, 1.3, 0], [s * 2.3, -.35, .25], .27, .2)], [.09, () => cap([s * .45, .5, 0], [s * .62, -2, 0], .47, .36)], [.08, () => cap([s * .62, -2, 0], [s * .66, -4.5, 0], .35, .23)], [.015, () => cap([s * .66, -4.6, -.1], [s * .72, -4.7, .8], .24, .18)]);
  const pick = L => { let q = r() * L.reduce((s, x) => s + x[0], 0); for (const x of L) if ((q -= x[0]) <= 0) return x[1](); return L[0][1](); };
  const heartR = d => { const f = k => { const x = d[0] * k, y = d[1] * k, z = d[2] * k, a = x * x + 2.25 * z * z + y * y - 1; return a * a * a - x * x * y * y * y - .1125 * z * z * y * y * y; }; let a = .2, b = 1.8; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; f(m) > 0 ? b = m : a = m; } return a; };
  const word = (() => { const c = document.createElement("canvas"); c.width = 520; c.height = 120; const g = c.getContext("2d"); g.font = "700 108px Inter,Arial,sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#fff"; g.fillText("DIGITAL", 260, 64); const m = g.getImageData(0, 0, 520, 120).data, L = []; for (let y = 1; y < 120; y += 3.6) for (let x = 1; x < 520; x += 3.6) if (m[((y | 0) * 520 + (x | 0)) * 4 + 3] > 120) L.push([(x - 260) * .046, (60 - y) * .046 + 1.4]); return L; })();
  /* digits: twelve lights each, 17 columns by 10 rows */
  const ZERO = [[0, 0], [1, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2], [0, 3], [2, 3], [0, 4], [1, 4], [2, 4]], ONE = [[1, 0], [0, 1], [1, 1], [1, 2], [1, 3], [0, 4], [1, 4], [2, 4], [1, .5], [1, 1.5], [1, 2.5], [1, 3.5]], BIT = Array.from({ length: 180 }, () => [r() > .5, (r() - .5) * 2.4]);
  /* a cloud of cells in two halves, each joined to its nearest few */
  const NODE = (() => { const L = []; while (L.length < 64) { const s = L.length % 2 ? 1 : -1, a = r() * TAU, u = r() * 2 - 1, q = Math.sqrt(1 - u * u), p = [s * (.55 + Math.abs(Math.cos(a) * q) * 4.3), u * 3.5 + .3, Math.sin(a) * q * 4.7]; if (L.every(o => Math.hypot(o[0] - p[0], o[1] - p[1], o[2] - p[2]) > 1.1)) L.push(p); } return L; })();
  const EDGE = (() => { const L = []; NODE.forEach((p, i) => NODE.map((o, j) => [Math.hypot(o[0] - p[0], o[1] - p[1], o[2] - p[2]), j]).sort((a, b) => a[0] - b[0]).slice(1, 4).forEach(([, j]) => { if (!L.some(e => e[0] === j && e[1] === i)) L.push([i, j]); })); return L; })();
  const LAY = [[8, -7], [12, -3.5], [12, 0], [8, 3.5], [3, 7]].map(([n, x], l) => Array.from({ length: n }, (_, i) => [x, (i - (n - 1) / 2) * (l === 4 ? 2.4 : 1.02), Math.sin(i * 1.7 + l) * .9]));
  const WIRE = []; for (let l = 0; l < 4; l++) for (const a of LAY[l]) for (const b of LAY[l + 1]) if (r() < (l === 3 ? 1 : .42)) WIRE.push([a, b]);
  const FLAT = LAY.flatMap((L, l) => L.map(p => [p, l])), PEN = make(() => 0); /* PEN: place of a light along its wire, or which part of the arm it belongs to */
  /* brain slice as brightness 0..1, on a 44 x 45 table */
  const val = (u, v) => { const a = Math.hypot(u / .8, v / .96), skull = Math.exp(-Math.pow((a - .95) / .055, 2)), fold = .5 + .5 * Math.sin(Math.atan2(v, u) * 13 + a * 9), gap = Math.exp(-Math.pow(u / .05, 2)) * (a < .78 ? 1 : 0), vent = Math.exp(-(Math.pow((Math.abs(u) - .15) / .085, 2) + Math.pow((v - .04) / .3, 2))), b = a < .84 ? .36 + .2 * fold * sm(.25, .7, a) : 0, tm = Math.hypot(u - .36, v + .3); return tm < .15 ? [1, 1] : [clamp(b * (1 - gap * .7) * (1 - vent * .85) + skull * .85, 0, 1), 0]; };
  const SH = {
    dust: make(() => [...near([0, 0, 0], 34), .04, .1, .4, .42, .2]),
    bits: make(i => { const d = i / 12 | 0, k = i % 12, c = d % 17, w = d / 17 | 0, [on, z] = BIT[d % 180], q = (on ? ONE : ZERO)[k]; return [(c - 8) * 1.08 + (q[0] - 1) * .23, (4.5 - w) * 1.42 - (q[1] - 2) * .2, z, .12, ...(on ? [.95, .62, .2] : [.18, .72, .66]), .25]; }),
    net: make(i => { if (i < 640) { const n = i % 64; PEN[i] = -1; return [...ball(NODE[n], .26, 1), .14, ...(n % 5 ? [.24, .7, .75] : [1, .66, .25]), .35]; } const e = EDGE[i % EDGE.length], u = r(); PEN[i] = u + (i % EDGE.length); return [...near(NODE[e[0]].map((q, k) => mix(q, NODE[e[1]][k], u)), .06), .075, .16, .45, .55, .1]; }),
    arm: null,
    slice: make(i => { const c = i % 44, w = i / 44 | 0, u = c / 43 * 2 - 1, v = 1 - w / 45 * 2, [b, hot] = val(u, v), k = .06 + b * .94; return [u * 6.6, v * 6.6, hot ? 1.25 : b, .235, ...(hot ? [1, .55, .12] : [.42 * k, .82 * k, .86 * k]), hot ? .5 : .04]; }),
    layers: null,
    human: make(() => [...pick(BODY), .118, .3, .72, .72, .12]),
    heart: make(i => { const a = i * 2.39996, u = 1 - 2 * (i + .5) / N, q = Math.sqrt(1 - u * u), d = [Math.cos(a) * q, u, Math.sin(a) * q], R = heartR(d) * 3.7, k = .75 + r() * .4; return [d[0] * R, d[1] * R + .2, d[2] * R, .2, .95 * k, .12 * k, .16 * k, .16]; }),
    word: make(i => { const l = word[i % word.length], b = i >= word.length; return [l[0], l[1], b ? -.22 : 0, .1, ...(b ? [.06, .3, .36] : [.42, 1, .88]), .2]; })
  };
  /* the arm: part 0 stands still, 1 is the upper link, 2 the fore link, 3 the tool, 4 the patient's head */
  const J = [[-4.2, -2.4, 0], [-2.6, 3.4, 0], [2.6, 2.5, 0], [3.1, .1, 0]], HEAD = [3.2, -2.9, 0], AP = make(() => 0), GREY = [.62, .78, .8];
  SH.arm = make(i => { const u = i / N; let p, c = GREY, s = .15, g = .04, k = 0; if (u < .13) p = cap([-4.2, -5.4, 0], [-4.2, -3.2, 0], 1.7, 1.05); else if (u < .19) { p = ball(J[0], .95, 1); c = AM; g = .2; } else if (u < .39) { p = cap(J[0], J[1], .72, .55); k = 1; } else if (u < .44) { p = ball(J[1], .82, 1); c = AM; k = 1; g = .2; } else if (u < .62) { p = cap(J[1], J[2], .52, .4); k = 2; } else if (u < .66) { p = ball(J[2], .6, 1); c = AM; k = 2; g = .2; } else if (u < .73) { p = cap(J[2], J[3], .3, .06); c = AQ; k = 3; g = .3; s = .11; } else { p = ball(HEAD, 1.75, 1.16); c = [.75, .55, .42]; k = 4; s = .12; if (p[1] < HEAD[1] - 1.5) p = cap([3.2, -4.3, 0], [3.2, -5.6, 0], .8, 1.3); } AP[i] = k; return [...p, s, ...c, g]; });
  const LP = make(() => 0); SH.layers = make(i => { if (i < 620) { const [p, l] = FLAT[i % FLAT.length]; LP[i] = -1 - l; return [...ball(p, l === 4 ? .5 : .33, 1), .15, ...(l === 4 ? [.5, .5, .5] : [.28, .7, .78]), .2]; } const w = WIRE[i % WIRE.length], u = r(); LP[i] = 1; return [...near(w[0].map((q, k) => mix(q, w[1][k], u)), .04), .06, .14, .36, .5, .06]; });
  const HAB = make(i => [r() * .42, r() * TAU, r() * 2 - 1, 2 + r() * 5]);
  const motes = (t, c, n = 150, w = 34) => { for (let i = 0; i < n; i++) { const h = HAB[i]; B.add(Math.sin(h[1] * 7) * w * .5 + Math.sin(t * .3 + h[1]) * .8, h[2] * 9 + Math.cos(t * .24 + h[1] * 3) * .8, Math.cos(h[1] * 5) * w * .5, .03 + h[0] * .06, c, 4, 0, 1, .2 + h[0]); } };
  const spin = (p, a) => { const c = Math.cos(a), s = Math.sin(a), x = p[0]; p[0] = x * c + p[2] * s; p[2] = -x * s + p[2] * c; };
  const turn = (p, o, a) => { const c = Math.cos(a), s = Math.sin(a), x = p[0] - o[0], y = p[1] - o[1]; p[0] = o[0] + x * c - y * s; p[1] = o[1] + x * s + y * c; };
  const beatAt = t => { const u = ((t - 34.9) % .8 + .8) % .8; return Math.exp(-u * 9) + .6 * Math.exp(-Math.abs(u - .2) * 14) * (u > .2 ? 1 : 0); };
  const flex = tm => [Math.sin(tm * .9) * .055, Math.sin(tm * .9 + 1) * .09];
  /* how a finished shape moves by itself */
  const live = (id, i, t, tm, p, q) => {
    if (id === "bits") { const d = i / 12 | 0, c = d % 17, w = d / 17 | 0, f = ((tm * (.55 + (c * 37 % 10) / 22) + c * .37) % 1.6) * 10 - 2 - w; q[3] += f > -.5 ? 1.7 * Math.exp(-Math.pow(f, 2) * .5) : 0; const on = Math.sin(tm * 1.3 + d * 2.4) > .96; if (on) q[3] += 1; p[2] += Math.sin(tm * .7 + c * .6) * .5; }
    else if (id === "net") { if (PEN[i] >= 0) { const u = PEN[i] % 1, e = PEN[i] | 0, w = (tm * (.45 + e % 5 * .09) + e * .31) % 1.5; q[3] += 2.2 * Math.exp(-Math.pow((u - w) / .1, 2)); } else q[3] += .8 * Math.pow(Math.max(0, Math.sin(tm * 2.2 + i % 64)), 6); spin(p, tm * .26); }
    else if (id === "arm") { const k = AP[i], [a, b] = flex(tm); if (k === 4) q[3] += .9 * Math.exp(-Math.pow((p[1] - HEAD[1] - 2.1 + ((tm * .55) % 1) * 4.2) / .16, 2)) * sm(13, 13.6, t); if (k > 1 && k < 4) turn(p, J[1], b); if (k && k < 4) turn(p, J[0], a); }
    else if (id === "slice") { const up = sm(18.8, 20.4, t), hot = p[2] > 1.1; p[2] = p[2] * 3.1 * up; if (hot) q[3] += up * (.5 + .5 * Math.sin(tm * 5)); const sc = 8 - ((t - 17.8) * 7) % 26; q[3] += 1.1 * Math.exp(-Math.pow((p[1] - sc) / .3, 2)) * (t < 20 ? 1 : 0); }
    else if (id === "layers") { const w = ((tm * 6.2) % 22) - 9; q[3] += (LP[i] < 0 ? 1.4 : 1) * Math.exp(-Math.pow((p[0] - w) / 1.1, 2)); if (LP[i] === -5) { const on = sm(25.4, 26.4, t), top = p[1] > 1.2; q[0] = mix(.4, top ? 1 : .3, on); q[1] = mix(.5, top ? .6 : .4, on); q[2] = mix(.55, top ? .15 : .45, on); if (top) { q[3] += on * .9; q[4] *= 1 + on * .3; } } spin(p, Math.sin(tm * .4) * .35); }
    else if (id === "human") { spin(p, Math.sin(tm * .45) * .6); q[3] += .7 * Math.exp(-Math.pow((p[1] - 6 + ((tm * .45) % 1) * 12) / .22, 2)); const c = Math.hypot(p[0] - .2, p[1] - 2.6); if (c < .6) { q[0] = 1; q[1] = .25; q[2] = .2; q[3] += sm(31.6, 32.8, t); } }
    else if (id === "heart") { const b = beatAt(t) * sm(34.6, 35, t), s = 1 + b * .1; const y = p[1], ph = ((t - 34.9) % .8 + .8) % .8, on = sm(34.6, 35, t); q[3] += on * (b * .3 + 1.5 * Math.exp(-Math.pow((y - 4.6 + ph * 15) / .7, 2))); p[0] *= s; p[1] *= s; p[2] *= s; spin(p, Math.sin(tm * .5) * .55); }
    else if (id === "word") { const h = t - NAME - 1.9; if (h > 0) { p[1] += Math.exp(-h * 2.6) * Math.sin(h * 14 - Math.abs(p[0]) * .7) * .4; q[3] += Math.exp(-h * 2) * 1.5 + 1.3 * Math.exp(-Math.pow((p[0] + 14 - ((h * 7) % 38)) / 1.5, 2)); } }
  };
  const pa = [0, 0, 0], pb = [0, 0, 0], qa = [0, 0, 0, 0, 0], qb = [0, 0, 0, 0, 0];
  const grains = (t, tm) => {
    let j = SEQ.length - 1; while (j > 0 && t < SEQ[j][0]) j--; const [t0, t1, to] = SEQ[j], from = SEQ[Math.max(0, j - 1)][2], u = t1 > t0 ? clamp((t - t0) / (t1 - t0), 0, 1) : 1, A = SH[from], C = SH[to];
    for (let i = 0; i < N; i++) {
      const h = HAB[i], c = C[i], k = u >= 1 ? 1 : sm(h[0], h[0] + .58, u); pb[0] = c[0]; pb[1] = c[1]; pb[2] = c[2]; qb[0] = c[4]; qb[1] = c[5]; qb[2] = c[6]; qb[3] = c[7]; qb[4] = c[3]; live(to, i, t, tm, pb, qb);
      if (k < 1) { const a = A[i]; pa[0] = a[0]; pa[1] = a[1]; pa[2] = a[2]; qa[0] = a[4]; qa[1] = a[5]; qa[2] = a[6]; qa[3] = a[7]; qa[4] = a[3]; live(from, i, t, tm, pa, qa); const w = Math.sin(k * Math.PI), an = h[1] + k * 4; for (let n = 0; n < 3; n++) pb[n] = mix(pa[n], pb[n], k); pb[0] += Math.cos(an) * w * h[3]; pb[1] += h[2] * w * h[3] * .7; pb[2] += Math.sin(an) * w * h[3]; for (let n = 0; n < 5; n++) qb[n] = mix(qa[n], qb[n], k); qb[3] += w * .7; qb[4] *= 1 - w * .35; }
      B.add(pb[0], pb[1], pb[2], qb[4], qb, 3, h[0], 1, qb[3]);
    }
  };
  const ecg = x => { const u = ((x / 5.2) % 1 + 1) % 1, g = (m, w, a) => a * Math.exp(-Math.pow((u - m) / w, 2)); return g(.2, .035, .25) - g(.36, .013, .35) + g(.4, .017, 2.3) - g(.44, .015, .6) + g(.66, .05, .5); };
  return (t, tm) => {
    E.t = tm; B.clear(); H.clear(); const P = { bloom: .85, vig: .85, ab: .04, fade: sm(0, 1.2, t) }, asp = E.w / E.h, nar = asp < .8 ? 1.75 : asp < 1.2 ? 1.3 : 1; let e, at = [0, 0, 0], roll = 0;
    E.fogd = .012; grains(t, tm);
    if (t < 6.2) { E.fog = [.004, .022, .028]; e = along([[0, -6, 1, 9], [2.8, -3.4, .6, 12.5], [6.2, 4, -.4, 13]], t); at = [mix(-2.4, .6, sm(0, 6, t)), 0, 0]; motes(tm, AQ); }
    else if (t < 11.6) { E.fog = [.004, .014, .035]; e = along([[6.2, 4, -.4, 13], [8.6, 3, 2, 14.5], [11.6, -3, 1, 9.5]], t); motes(tm, BL); roll = (t - 8) * .025; }
    else if (t < 17) { E.fog = [.012, .018, .024]; e = along([[11.6, -3, 1, 12], [14, 4, .6, 15], [17, -1.4, .6, 15.5]], t); if (asp < .6) e[2] *= 1.35; at = [mix(-.4, .7, sm(12.6, 15, t)), -.5, 0]; const on = sm(12.8, 13.6, t) * (1 - sm(16.2, 16.8, t)), [a, b] = flex(tm), tip = J[3].slice(); turn(tip, J[1], b); turn(tip, J[0], a);
      if (on > .02) { for (let i = 0; i < 24; i++) { const u = i / 23, y = mix(tip[1], HEAD[1] + 2, u); B.add(mix(tip[0], HEAD[0], u), y, 0, .07 * on, AQ, 4, 0, 1, .9); } H.add(HEAD[0], HEAD[1] + 2, 0, (.34 + .08 * Math.sin(tm * 14)) * on, AQ, 4, 0, 1, .7); for (let i = 0; i < 60; i++) { const q = i / 60 * TAU, R = 2.7 + Math.sin(tm * 1.4) * .14; B.add(HEAD[0] + Math.cos(q + tm * .6) * R, HEAD[1] + .3 + Math.sin(tm * .8) * 1.5, Math.sin(q + tm * .6) * R, .055 * on, i % 5 ? BL : AM, 4, 0, 1, .7); } }
      for (let i = 0; i < 200; i++) { const x = (i % 20 - 9.5) * 1.8, z = ((i / 20 | 0) - 6) * 1.8; B.add(x, -5.6, z, .045, [.2, .5, .55], 4, 0, on, .4); } motes(tm, [.5, .8, .9], 80); }
    else if (t < 23) { E.fog = [.008, .018, .026]; e = along([[17, -1.4, .3, 15.5], [18.6, 0, 0, 17], [20.6, -8, -6.5, 13], [23, -4, -3, 11]], t); at = [0, mix(0, -.6, sm(19, 21, t)), .4]; motes(tm, AQ, 90); roll = sm(18.8, 21, t) * -.08; }
    else if (t < 28.4) { E.fog = [.006, .012, .03]; e = along([[23, -4, -3, 13], [24.6, -4.5, 1.4, 15], [28.4, 4, .8, 12.5]], t); if (asp < .6) e[2] *= 1.6; at = [mix(-.6, 2, sm(24, 28, t)), 0, 0]; motes(tm, BL); P.flash = .2 * Math.exp(-Math.pow((t - 26.4) / .2, 2)); }
    else if (t < 34) { E.fog = [.006, .02, .026]; e = along([[28.4, 4, .8, 13], [30, 3, 1.4, 14.5], [34, -3, .6, 15.5]], t); at = [0, .3, 0];
      /* rings of data that close around the person */ const on = sm(29.4, 30.8, t) * (1 - sm(33.2, 33.9, t)); for (let k = 0; k < 5; k++) for (let i = 0; i < 110; i++) { const q = i / 110 * TAU + tm * (k % 2 ? -.5 : .4), R = mix(9, 3.5 + (k === 2 ? .3 : 0), sm(29.4 + k * .16, 31.2 + k * .16, t)), y = (k - 2) * 2.1 + Math.sin(q * 3 + tm) * .08; if ((i * 7 + k * 3) % 11 < 3) continue; B.add(Math.cos(q) * R, y, Math.sin(q) * R, .07 * on, (i * 5 + k) % 9 ? AQ : AM, 4, 0, 1, .55); } motes(tm, AQ, 90); }
    else if (t < NAME) { E.fog = [.045, .01, .022]; const b = beatAt(t) * sm(34.6, 35, t); e = along([[34, -3, .6, 14.5], [36, 1, 1.6, 15.5], [NAME, 0, 1, 13.6]], t); at = [0, .5, 0]; motes(tm, [1, .35, .3], 110); P.ab = .03 + b * .08;
      const on = sm(34.6, 35.6, t), hd = ((t - 34.9) / .8) * 5.2 + 2.08; for (let i = 0; i < 420; i++) { const x = (i / 419 - .5) * 34, w = x + hd, y0 = ecg(w) * 1.5 - .4, y1 = ecg(w + 34 / 419) * 1.5 - .4, n = Math.min(12, 1 + Math.floor(Math.abs(y1 - y0) / .09)); for (let k = 0; k < n; k++) B.add(x + k / n * 34 / 419, mix(y0, y1, k / n), -4.5, .075 * on, AQ, 4, 0, 1, .25 + 1.2 * Math.exp(-Math.pow(x / 3, 2))); } }
    else { E.fog = [.006, .02, .028]; E.fogd = .006; const u = t - NAME, h = u - 1.9, z = Math.max(18, 27 / asp); e = [Math.sin(tm * .3) * 1.4 * sm(.5, 2, u), .8 + Math.cos(tm * .24) * .5, mix(11.5, z, sm(0, 1.7, u)) - Math.min(u, 8) * .1]; at = [0, .1, 0]; motes(tm, AQ); P.flash = h > 0 ? Math.exp(-h * 4) * .7 : 0; P.ab = .03 + (h > 0 ? Math.exp(-h * 3) * .4 : 0);
      /* the heartbeat keeps running under the name, half line and half samples */ const on = sm(1.6, 3, u); for (let i = 0; i < 330; i++) { const x = (i / 329 - .5) * 25, st = x > 0, X = st ? Math.round(x / .55) * .55 : x, y = ecg(X + tm * 3.4) * .62 - 2.4; if (st) { B.add(X + (i % 7 - 3) * .05, Math.round(y / .22) * .22, 0, .06 * on, AM, 4, 0, 1, .55); continue; } const y1 = ecg(x + 25 / 329 + tm * 3.4) * .62 - 2.4, n = Math.min(10, 1 + Math.floor(Math.abs(y1 - y) / .07)); for (let k = 0; k < n; k++) B.add(x + k / n * 25 / 329, mix(y, y1, k / n), 0, .065 * on, AQ, 4, 0, 1, .55); } }
    E.cam([e[0], e[1], t < NAME ? e[2] * nar : e[2]], at, 42, roll); E.begin(); B.draw(); H.draw(); E.end(P);
  };
}
window.DigStory = api => window.NeoCine(api, { label: "คัทซีนเปิดวิชา Digital", gate: ["วิชาใหม่มาแล้ว", "Digital", "จาก 0 กับ 1 ถึงหัวใจหนึ่งดวง ใน 45 วินาที มีเสียง"], title: ["DIGITAL", "977-358 · เทคโนโลยีดิจิทัลกับเนโกะเซนเซ", "เปิดชั้นตลับ"], caps: CAPS, name: NAME, score, build: scene });
})();
