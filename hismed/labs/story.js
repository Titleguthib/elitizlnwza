/* คัทซีนเปิดวิชา HisMed: the same 2,000 grains rebuild themselves through the history of medicine, about 45 seconds.
   Drawn live with gl3.js; the player (gate, captions, skip, sound) is NeoCine in cine.js, copied from Neoplasia by build.py.
   Every year on screen is in the course slides: Edwin Smith c.1700 BC and Harvey 1628 (Western P37-39), Wat Pho 1831 (Thai),
   Pasteur and Koch in the 19th century (P44-52), DNA 1953 and the first heart transplant 1967 (P56-61). */
(() => {
"use strict";
const N = 2000, NAME = 40, CAPS = [[1, 5.4, "ราว 1700 ปีก่อนคริสต์ศักราช", "การรักษาแผลถูกเขียนไว้"], [6.6, 11.2, "ความเชื่อโบราณ", "ไฟ ลม น้ำ ดิน อยู่ในตัวเรา"], [12.2, 16.4, "ค.ศ. 1628", "เลือดไหลวนเป็นวงจร"], [17.8, 22.2, "พ.ศ. 2374", "ตำรายาถูกจารึกที่วัดโพธิ์"], [23.4, 27.6, "ศตวรรษที่ 19", "เรารู้ว่าเชื้อโรคทำให้เกิดโรค"], [29, 33, "ค.ศ. 1953", "อ่านโครงสร้างของชีวิต"], [34.4, 38.8, "ค.ศ. 1967", "หัวใจดวงใหม่เริ่มเต้น"]];
/* [start of change, end of change, shape] */
const SEQ = [[0, 0, "dust"], [.4, 2.6, "papyrus"], [5.5, 7.1, "human"], [16.4, 18.2, "chedi"], [22.2, 23.7, "germ"], [27.6, 29.2, "dna"], [33, 34.8, "heart"], [NAME - .6, NAME + 1.9, "word"]];

function score(ac, { tone, pad, wind, boom, heart, pl }) {
  /* a wooden xylophone in a five-note scale, a small bell, and a low drone */
  const S = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3, 784, 880, 1046.5], ra = (t, i, v = .13) => { tone(t, S[i], .5, v, "triangle"); tone(t, S[i] * 3.98, .09, v * .5, "sine", 0, false); }, roll = (t, i, d, v) => { for (let k = 0; k * .075 < d; k++) ra(t + k * .075, i + (k % 2 ? 5 : 0), v * (.45 + .55 * k * .075 / d)); }, ching = (t, v = .06) => { tone(t, 3150, 1.5, v, "sine"); tone(t, 4720, .9, v * .5, "sine"); }, tapon = (t, v) => { tone(t, 150, .32, v, "sine", 62); wind(t, .07, 700, 300, v * .25); };
  pad(0, 12, [65.4, 98], .05, 160, 420); wind(.2, 5, 260, 420, .05); [[1, 4], [1.7, 3], [2.3, 5], [3.5, 2], [4, 3], [4.6, 0]].forEach(([t, i]) => pl(t, S[i], .13));
  wind(5.3, 2, 200, 2600, .2); ching(7.1); [7.2, 8, 8.8, 9.6].forEach((t, i) => { tapon(t, .5); ra(t, [2, 5, 4, 0][i]); ra(t + .2, [3, 7, 6, 2][i], .09); ra(t + .4, [5, 8, 7, 3][i], .07); }); wind(9.6, 1.8, 300, 3000, .16); boom(11.2, .4);
  pad(11, 6, [65.4, 98, 130.8], .05, 240, 800); for (let t = 11.5; t < 16.4; t += .92) heart(t, .6);
  wind(16.2, 1.9, 220, 3000, .2); boom(18.2, .55); ching(18.2, .08); pad(17.6, 5, [65.4, 98, 146.8, 196], .05, 500, 1500); [0, 2, 3, 5, 4, 3, 5, 7, 8, 7, 5, 4, 3, 2, 3, 5].forEach((n, i) => { ra(18.4 + i * .23, n, .12); if (i % 4 === 0) tapon(18.4 + i * .23, .4); if (i % 8 === 4) ching(18.4 + i * .23, .035); });
  wind(22.1, 1.7, 2600, 260, .16); pad(22.6, 6, [61.7, 92.5, 87.3], .05, 200, 620); for (let i = 0; i < 15; i++) tone(23.4 + i * .27, 420 + (i * 97 % 330), .1, .05, "sine", 760, true); boom(25.3, .4);
  wind(27.4, 1.8, 240, 3400, .2); pad(28.6, 5.4, [98, 130.8, 196], .05, 600, 2400); for (let i = 0; i < 20; i++) pl(29 + i * .2, S[[0, 3, 5, 7, 8, 7, 5, 3][i % 8]] * (i > 11 ? 1.5 : 1), .075);
  for (let t = 34.9; t < NAME; t += .8) heart(t, .85); pad(33.4, 6.8, [65.4, 98, 130.8, 164.8], .055, 260, 2200); roll(38, 3, 1.4, .1); wind(38.2, 3.2, 260, 4600, .24);
  boom(NAME + 1.9, 1); ching(NAME + 1.9, .1); [130.8, 196, 261.6, 392, 523.3, 659.3].forEach((f, i) => tone(NAME + 1.9 + i * .03, f, 5, .1, "triangle")); pad(NAME + 1.9, 6.4, [65.4, 130.8, 196, 261.6], .06, 2600, 500); [[2.7, 5], [3, 7], [3.3, 8], [3.6, 7], [3.9, 8], [4.2, 10]].forEach(([t, i]) => ra(NAME + t, i, .15));
}

function scene(E, G) {
  const { sm, mix, clamp, along, v3 } = G, r = G.rng(24), B = E.batch(3600, 1), H = E.batch(420, 2), TAU = Math.PI * 2;
  const EL = [[1, .33, .1], [.5, .86, .86], [.16, .42, 1], [.62, .4, .16]], GOLD = [.95, .62, .2];
  const make = f => Array.from({ length: N }, (_, i) => f(i)); /* [x, y, z, size, r, g, b, glow] */
  const near = (p, s = .05) => p.map(x => x + (r() - .5) * s);
  /* points over the surface of a chain of capsules */
  const cap = (a, b, ra, rb, zf = 1) => { const u = r(), t = r() * TAU, d = v3.norm(v3.sub(b, a)), x = v3.norm(v3.cross(Math.abs(d[2]) < .9 ? [0, 0, 1] : [1, 0, 0], d)), y = v3.cross(d, x), R = mix(ra, rb, u); return a.map((q, k) => mix(q, b[k], u) + (x[k] * Math.cos(t) + y[k] * Math.sin(t)) * R * (k === 2 ? zf : 1)); };
  const ball = (c, R) => { const a = r() * TAU, u = r() * 2 - 1, q = Math.sqrt(1 - u * u); return [c[0] + Math.cos(a) * q * R, c[1] + u * R * 1.15, c[2] + Math.sin(a) * q * R]; };
  const BODY = [[.13, () => ball([0, 4.5, 0], .78)], [.03, () => cap([0, 3.3, 0], [0, 3.9, 0], .32, .3)], [.32, () => cap([0, 3.1, 0], [0, .5, 0], 1.08, .74, .62)], [.05, () => cap([-1.05, 3, 0], [1.05, 3, 0], .42, .42, .9)]];
  for (const s of [-1, 1]) BODY.push([.07, () => cap([s * 1.2, 3, 0], [s * 1.85, 1.3, 0], .33, .27)], [.06, () => cap([s * 1.85, 1.3, 0], [s * 2.3, -.35, .25], .27, .2)], [.09, () => cap([s * .45, .5, 0], [s * .62, -2, 0], .47, .36)], [.08, () => cap([s * .62, -2, 0], [s * .66, -4.5, 0], .35, .23)], [.015, () => cap([s * .66, -4.6, -.1], [s * .72, -4.7, .8], .24, .18)]);
  const pick = L => { let q = r() * L.reduce((s, x) => s + x[0], 0); for (const x of L) if ((q -= x[0]) <= 0) return x[1](); return L[0][1](); };
  /* glyph pattern on the scroll: 4 x 4 blocks, the outer row left blank */
  const bits = Array.from({ length: 200 }, () => Array.from({ length: 9 }, () => r() > .45));
  const heartR = d => { const f = k => { const x = d[0] * k, y = d[1] * k, z = d[2] * k, a = x * x + 2.25 * z * z + y * y - 1; return a * a * a - x * x * y * y * y - .1125 * z * z * y * y * y; }; let a = .2, b = 1.8; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; f(m) > 0 ? b = m : a = m; } return a; };
  const word = (() => { const c = document.createElement("canvas"); c.width = 520; c.height = 120; const g = c.getContext("2d"); g.font = "700 104px Inter,Arial,sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#fff"; g.fillText("HISMED", 260, 64); const m = g.getImageData(0, 0, 520, 120).data, L = []; for (let y = 1; y < 120; y += 3.6) for (let x = 1; x < 520; x += 3.6) if (m[((y | 0) * 520 + (x | 0)) * 4 + 3] > 120) L.push([(x - 260) * .046, (60 - y) * .046 + 1.4]); return L; })();
  const TIER = [[4.6, -5.4, .8], [4, -4.6, .8], [3.4, -3.8, .8], [2.9, -3, .6]], PROF = [[3, -2.4], [2.6, -1.95], [2.35, -1.1], [2.25, -.2], [2.05, .6], [1.6, 1.15], [.95, 1.45], [1.2, 1.6], [1.2, 2.05], [.7, 2.15], [.92, 2.4], [.7, 2.65], [.8, 2.9], [.6, 3.15], [.66, 3.4], [.48, 3.7], [.36, 4.3], [.22, 5.3], [.1, 6.4], [.03, 7.3]];
  const SH = {
    dust: make(() => [...near([0, 0, 0], 34), .04, .5, .36, .2, .3]),
    papyrus: make(i => { const c = i % 64, w = i / 64 | 0, u = c / 63 - .5, v = w / 31 - .5, e = Math.max(0, Math.abs(u) - .42) / .08, a = e * 5.2, x = Math.sign(u) * (Math.min(Math.abs(u), .42) * 16 + Math.sin(a) * .62), z = (1 - Math.cos(a)) * .62 + Math.sin(u * 7) * .25, bc = c / 4 | 0, bw = w / 4 | 0, ink = c % 4 < 3 && w % 4 < 3 && bw > 0 && bw < 7 && e === 0 && bits[(bc * 7 + bw * 13) % 200][(w % 4) * 3 + c % 4], k = .82 + r() * .3; return ink ? [x, v * -8, z + .12, .13, .3, .12, .05, bw === 1 ? 2 : 1] : [x, v * -8, z, .165, .8 * k, .56 * k, .28 * k, 0]; }),
    human: make(() => { const p = pick(BODY); return [...p, .118, .8, .62, .42, .1]; }),
    chedi: make(i => { if (i < 640) { const k = TIER[i % 4], m = i >> 2, w = m % 4, e = (m >> 2) / 40 * 4, s = e | 0, q = w < 3 ? k[0] : k[0] - .34, u = ((e - s) * 2 - 1) * q, y = k[1] + (w < 3 ? .14 + w * .27 : .8), p = [[u, q], [q, -u], [-u, -q], [-q, u]][s]; return [p[0], y, p[1], .2, .95, .84, .66, .08]; } const h = Math.pow(r(), 1.35) * (PROF.length - 1.001), j = h | 0, f = h - j, R = mix(PROF[j][0], PROF[j + 1][0], f), y = mix(PROF[j][1], PROF[j + 1][1], f), a = r() * TAU, band = Math.sin(y * 9) > .55; return [Math.cos(a) * R, y, Math.sin(a) * R, y > 4.4 ? .1 : .18, ...(band ? [.2, .55, .45] : GOLD), .16]; }),
    germ: make(i => { const c = i / 25 | 0, k = i % 25, q = c * 2.4, d = 4 + (c * 37 % 60) / 60 * 11, a = c * 1.7, o = [Math.cos(q) * d, ((c * 53 % 60) / 60 - .5) * 15, Math.sin(q) * d]; return [o[0] + Math.cos(a) * k * .34 + Math.sin(k * .7 + c) * .4, o[1] + Math.sin(k * .5 + c * 2) * .6, o[2] + Math.sin(a) * k * .34, .21, ...(c % 3 ? [.25, .72, .62] : [.72, .4, .85]), .1]; }),
    dna: make(i => { const s = i % 3, y = (i / N - .5) * 26, a = y * .62; if (s < 2) { const b = a + s * Math.PI; return [Math.cos(b) * 2.5, y, Math.sin(b) * 2.5, .24, ...(s ? [.95, .62, .25] : [.35, .6, 1]), .2]; } const st = Math.round(y / .62) * .62, f = r() * 2 - 1, b = st * .62; return [Math.cos(b) * 2.4 * f, st, Math.sin(b) * 2.4 * f, .13, ...(f > 0 ? [.35, .9, .7] : [1, .45, .5]), .3]; }),
    heart: make(i => { const a = i * 2.39996, u = 1 - 2 * (i + .5) / N, q = Math.sqrt(1 - u * u), d = [Math.cos(a) * q, u, Math.sin(a) * q], R = heartR(d) * 3.7, k = .75 + r() * .4; return [d[0] * R, d[1] * R + .2, d[2] * R, .2, .95 * k, .12 * k, .16 * k, .16]; }),
    word: make(i => { const l = word[i % word.length], b = i >= word.length; return [l[0], l[1], b ? -.22 : 0, .1, ...(b ? [.7, .28, .1] : [1, .6, .2]), .2]; })
  };
  /* each grain keeps its own travelling habits for the whole film */
  const HAB = make(i => [r() * .42, r() * TAU, r() * 2 - 1, 2 + r() * 5]);
  const C0 = [.15, 2.65, .2], C1 = [.05, 2.55, .15], LR = [-1, 1]; /* closed loops: out from the heart, back to the heart */
  const VES = [[C0, [.12, 3.5, .3], [.42, 4.3, .5], [.3, 5, .2], [-.3, 5, .1], [-.42, 4.2, .2], [-.12, 3.5, .1], C1], ...LR.map(s => [C0, [s * .45, 3.1, .45], [s * .85, 2.5, .4], [s * .7, 1.7, .35], [s * .35, 2, .3], C1]), ...LR.map(s => [C0, [s * .6, 3.1, .3], [s * 1.35, 2.7, .2], [s * 1.75, 1.5, .25], [s * 2.15, .3, .35], [s * 2.32, -.6, .45], [s * 2.1, .2, .1], [s * 1.65, 1.5, 0], [s * 1.2, 2.6, 0], C1]), ...LR.map(s => [C0, [.08, 1.6, .25], [s * .1, .6, .3], [s * .5, -.6, .3], [s * .68, -2, .3], [s * .6, -3.3, .25], [s * .72, -4.6, .5], [s * .5, -3.2, -.05], [s * .5, -1.9, -.1], [s * .34, -.4, 0], [-.05, .8, 0], C1]), ...LR.map(s => [C0, [.1, 1.5, .4], [s * .55, 1.1, .5], [s * .5, .5, .45], [0, .8, .3], C1])];
  const pathAt = (P, u) => { const x = clamp(u, 0, .9999) * (P.length - 1), i = x | 0, f = x - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; return b.map((q, k) => .5 * (2 * q + (c[k] - a[k]) * f + (2 * a[k] - 5 * q + 4 * c[k] - d[k]) * f * f + (3 * q - a[k] - 3 * c[k] + d[k]) * f * f * f)); };
  const slab = (() => { const c = document.createElement("canvas"); c.width = 150; c.height = 190; const g = c.getContext("2d"); g.fillStyle = "#fff"; g.font = "700 40px Anuphan,Leelawadee UI,sans-serif"; g.textAlign = "center"; ["ตำรายา", "ฤาษี", "ดัดตน"].forEach((s, i) => g.fillText(s, 75, 52 + i * 56)); const m = g.getImageData(0, 0, 150, 190).data, L = []; for (let y = 1; y < 190; y += 3) for (let x = 1; x < 150; x += 3) if (m[(y * 150 + x) * 4 + 3] > 110) L.push([(x - 75) * .032, (95 - y) * .032, y / 190]); return L; })();
  const box = (w, h, d, c) => { const v = [], ix = []; for (const [n, u, q] of [[[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [-1, 0, 0], [0, 1, 0]], [[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 1, 0], [1, 0, 0], [0, 0, -1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]]]) { const k = v.length / 9, s = [w, h, d]; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) v.push(...[0, 1, 2].map(i => (n[i] + u[i] * a + q[i] * b) * s[i]), ...n, ...c); ix.push(k, k + 1, k + 2, k, k + 2, k + 3); } return [v, ix]; };
  const place = (m, o, y) => { const c = Math.cos(y), s = Math.sin(y), v = m[0]; for (let i = 0; i < v.length; i += 9) for (const j of [0, 3]) { const x = v[i + j], z = v[i + j + 2]; v[i + j] = x * c + z * s + (j ? 0 : o[0]); v[i + j + 1] += j ? 0 : o[1]; v[i + j + 2] = -x * s + z * c + (j ? 0 : o[2]); } return m; };
  const UP = E.w / E.h < .8, SX = UP ? 2.1 : 6.4, SY = UP ? -2.9 : -1.95, SZ = UP ? 8 : 4.2, SA = UP ? -.22 : -.5, stone = E.mesh(...place(box(2.5, 3.2, .22, [.3, .27, .27]), [SX, SY, SZ], SA)), floor = E.mesh(...G.sheet(-46, 46, -46, 30, 24, 20, () => -5.45, [.16, .1, .1]));
  const motes = (t, c, n = 150, w = 34) => { for (let i = 0; i < n; i++) { const h = HAB[i]; B.add(Math.sin(h[1] * 7) * w * .5 + Math.sin(t * .3 + h[1]) * .8, h[2] * 9 + Math.cos(t * .24 + h[1] * 3) * .8, Math.cos(h[1] * 5) * w * .5, .03 + h[0] * .06, c, 4, 0, 1, .2 + h[0]); } };
  const spin = (p, a) => { const c = Math.cos(a), s = Math.sin(a), x = p[0]; p[0] = x * c + p[2] * s; p[2] = -x * s + p[2] * c; };
  const beatAt = t => { const u = ((t - 34.9) % .8 + .8) % .8; return Math.exp(-u * 9) + .6 * Math.exp(-Math.abs(u - .2) * 14) * (u > .2 ? 1 : 0); };
  /* how a finished shape moves by itself */
  const live = (id, i, t, tm, p, q) => {
    if (id === "human") { spin(p, Math.sin(tm * .35) * .5); const el = EL[p[1] > 2.4 ? 0 : p[1] > .8 ? 1 : p[1] > -2 ? 2 : 3], k = sm(9.4, 11, t) * (1 - sm(11.4, 12.2, t)), d = sm(11.4, 12.4, t); for (let j = 0; j < 3; j++) q[j] = mix(mix(q[j], el[j], k), q[j] * .22, d); q[3] += k * .5; q[4] *= 1 - d * .35; }
    else if (id === "chedi") spin(p, tm * .12); else if (id === "dna") { spin(p, tm * .8); const a = .5, y = p[1]; p[1] = y * Math.cos(a) - p[0] * Math.sin(a); p[0] = y * Math.sin(a) + p[0] * Math.cos(a); }
    else if (id === "germ") { p[0] += Math.sin(tm * .8 + (i / 25 | 0)) * .5; p[1] += Math.sin(tm * 1.7 + i * .3) * .16; const d = Math.hypot(p[0], p[1], p[2] - 6), w = sm(25.1, 27, t) * 26; q[3] += 1.5 * Math.exp(-Math.pow((d - w) / 2, 2)) * (t > 25.1 ? 1 : 0); }
    else if (id === "heart") { const b = beatAt(t) * sm(34.6, 35, t), s = 1 + b * .1; const y = p[1], ph = ((t - 34.9) % .8 + .8) % .8, on = sm(34.6, 35, t); q[3] += on * (b * .3 + 1.5 * Math.exp(-Math.pow((y - 4.6 + ph * 15) / .7, 2))); p[0] *= s; p[1] *= s; p[2] *= s; spin(p, Math.sin(tm * .5) * .55); }
    else if (id === "papyrus") { const w = sm(p[0] / 16 + .38, p[0] / 16 + .5, (t - 1.8) / 2.6); if (q[3] > .5) { const wet = w * (1 - sm(0, .3, (t - 1.8) / 2.6 - p[0] / 16 - .5)); const k = q[3] > 1.5 ? [.75, .1, .03] : [.24, .09, .03]; for (let j = 0; j < 3; j++) q[j] = mix(mix(.72, [.72, .5, .25][j], 1), k[j], w); q[3] = wet * 2.2; if (wet > .1) { q[0] = 1; q[1] = .55; q[2] = .15; } } p[2] += Math.sin(tm * .9 + p[0] * .5) * .08; }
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
  return (t, tm) => {
    E.t = tm; B.clear(); H.clear(); const P = { bloom: .85, vig: .85, ab: .04, fade: sm(0, 1.2, t) }, asp = E.w / E.h, nar = asp < .8 ? mix(2.7, 1.75, sm(4.8, 6.2, t)) : asp < 1.2 ? 1.3 : 1; let e, at = [0, 0, 0], fov = 42, roll = 0, solid = null;
    E.fogd = .012; grains(t, tm);
    if (t < 6.2) { E.fog = [.035, .018, .01]; e = along([[0, -7, 1, 12], [2.8, -4.5, .8, 14], [6.2, 4, -.6, 13]], t); at = [mix(-3, 1, sm(0, 6, t)), 0, 0];
      for (let i = 0; i < 90; i++) { const h = HAB[i], u = (tm * (.5 + h[0]) + h[1]) % 1, s = 1 - u; B.add(5.4 + Math.sin(h[1] * 5 + u * 4) * .5 * s, -4.1 + u * (2 + h[2]), 5 + Math.cos(h[1] * 9) * .4 * s, .26 * s * s + .02, u < .35 ? [1, .85, .4] : [1, .38, .08], 4, 0, 1, .9 * (1 - sm(5.4, 6, t))); }
      motes(tm, [1, .6, .25]);
    } else if (t < 11.4) { E.fog = [.03, .022, .03]; e = along([[6.2, 4, -.6, 13], [8.6, 5, 2, 15.5], [11.4, -1.5, 3.2, 10.5]], t); at = [0, mix(0, 2, sm(9.4, 11.4, t)), 0];
      const inn = sm(9.3, 11, t), on = sm(6.4, 7.6, t); for (let k = 0; k < 4; k++) for (let i = 0; i < 46; i++) { const h = HAB[i + k * 46], a = tm * 1.5 + k * TAU / 4 - i * .042, R = mix(5.6, .3, inn) * on, j = .18 + i * .007, yy = Math.sin(tm * 1.1 + k * 1.6 - i * .05) * 2.4 * (1 - inn) + mix(.6, [3.6, 1.8, .4, -3][k], inn), sp = i * .013; const x = Math.cos(a) * R + Math.sin(h[1] * 3) * sp, z = Math.sin(a) * R + Math.cos(h[1] * 5) * sp, sz = (.34 - i * .006) * on * (1 - inn * .7); if (sz < .02) continue;
        if (k === 0) B.add(x, yy + (h[0] * 2) * (i / 46), z, sz * .8, i < 16 ? [1, .8, .35] : EL[0], 4, 0, 1, .8); else if (k === 3) B.add(x, yy + h[2] * .3, z, sz * 1.1, EL[3], 0, h[0], 1, .1); else if (k === 2) B.add(x, yy + h[2] * .2, z, sz, EL[2], 3, 0, 1, .5); else B.add(x, yy + Math.sin(i * .5 + tm * 5) * .35, z, sz * .5, EL[1], 4, 0, 1, .3); }
      motes(tm, [.7, .6, .5]); P.flash = .35 * Math.exp(-Math.pow((t - 11.2) / .22, 2));
    } else if (t < 17.2) { E.fog = [.035, .008, .02]; e = along([[11.4, -1.5, 3.2, 10.5], [13.4, 2.4, 3.4, 7.4], [16.4, -3, 1, 15], [17.2, -4, 0, 17]], t); at = [0, mix(2.4, 0, sm(13.6, 16.4, t)), 0];
      const go = sm(11.6, 12.6, t) * (1 - sm(16.3, 16.9, t)), bt = Math.exp(-(((t - 11.5) % .92 + .92) % .92) * 5), a = Math.sin(tm * .35) * .5, cs = Math.cos(a), sn = Math.sin(a), turn = p => [p[0] * cs + p[2] * sn, p[1], -p[0] * sn + p[2] * cs];
      if (go > .02) { const h0 = turn([.2, 2.65, .25]); H.add(h0[0], h0[1], h0[2], .42 * go * (1 + bt * .22), [1, .1, .14], 2, .3, 1, .6 + bt * 1.2); VES.forEach((V, k) => { const n = V.length * 9; for (let i = 0; i < n; i++) { const u = (i / n + tm * .11 + bt * .008) % 1, p = turn(pathAt(V, u)), out = u < .5; const far = Math.sin(Math.PI * u); B.add(p[0], p[1], p[2], (.105 - far * .03) * go * (1 + bt * .3), out ? [1, .1, .1] : [.3, .3, 1], 3, 0, 1, .55 + .9 * Math.exp(-Math.pow(((tm * .5 - u * 1.5) % 1 + 1) % 1 - .5, 2) * 30)); } }); }
      motes(tm, [.9, .25, .3]); P.ab = .04 + bt * .05 * go;
    } else if (t < 22.9) { E.fog = [.035, .024, .055]; E.fogd = .016; e = along([[17.2, -4, 0, 17], [18.4, -8, -3.6, 18], [22.9, 7.5, 1.4, 19]], t); at = [mix(.6, 1.6, sm(18, 22, t)), mix(1.6, .3, sm(18, 22, t)), 0]; const on = sm(17.6, 18.6, t) * (1 - sm(22.2, 22.8, t)), wr = (t - 19) / 2.1, c = Math.cos(SA), s = Math.sin(SA);
      solid = () => { E.draw(floor, { a: on, rim: .1 }); E.draw(stone, { a: on, rim: .35, grain: .3 }); };
      for (const p of slab) { const w = sm(p[2] - .06, p[2] + .02, wr), hot = w * Math.exp(-Math.max(0, wr - p[2]) * 5); if (w * on > .05) { const z = .28; B.add(SX + p[0] * c + z * s, SY + p[1], SZ - p[0] * s + z * c, .062 * w * on, v3.mix([.95, .66, .25], [1, .9, .6], hot), 4, 0, 1, .15 + hot); } }
      for (let i = 0; i < 90; i++) { const h = HAB[i + 200]; B.add(Math.sin(h[1] * 11) * 60, 4 + Math.abs(h[2]) * 34, -48 + Math.cos(h[1] * 7) * 6, .1 + h[0] * .2, [1, .92, .7], 4, 0, on, .2 + .3 * Math.sin(tm * 3 + h[1] * 9)); }
      H.add(-17, 13, -46, 5.4 * on, [1, .86, .58], 4, 0, 1, .02);
      for (let i = 0; i < 46; i++) { const h = HAB[i + 300], u = (h[0] * 2.4 + tm * .035 + i * .13) % 1, x = Math.sin(h[1] * 9) * 24, z = -6 - Math.abs(Math.cos(h[1] * 4)) * 24, y = -5 + u * 26, s = (.3 + h[0] * .5) * on; H.add(x + Math.sin(tm * .5 + i) * .6, y, z, s, [1, .5, .14], 4, 0, 1, .25 + .15 * Math.sin(tm * 6 + i), 0, 1, 0, s * 1.35, s); }
      motes(tm, [1, .75, .3], 90);
    } else if (t < 28.2) { E.fog = [.012, .045, .05]; E.fogd = .035; e = along([[22.9, 7.5, 2.6, 17], [24.4, 1, .4, 12], [28.2, -4, -1, 5]], t); at = [0, 0, -4]; roll = Math.sin(t * .7) * .12; const on = sm(23, 24.2, t) * (1 - sm(27.7, 28.2, t)), w = sm(25.1, 27, t) * 26;
      for (let i = 0; i < 30; i++) { const h = HAB[i + 400], a = i * 2.4, R = 3.6 + (i % 6) * 1.9, x = Math.cos(a) * R + Math.sin(tm * .5 + i) * .6, y = ((i * 29 % 30) / 30 - .5) * 13 + Math.cos(tm * .6 + i) * .5, z = Math.sin(a) * R - 4, d = Math.hypot(x, y, z - 6), hit = t > 25.1 ? Math.exp(-Math.pow((d - w) / 2.4, 2)) : 0, L = 1.1 + h[0] * 1.6; H.add(x, y, z, .5 * on, i % 3 ? [.95, .3, .55] : [.3, .75, 1], 2, h[0], 1, .12 + hit * 1.4, Math.cos(h[1] + tm * .3), Math.sin(h[1] * 2 + tm * .2), Math.sin(h[1] + tm * .25), L * on, .5 * on); }
      motes(tm, [.4, .9, .8]); P.vig = 1.25; P.ab = .09;
    } else if (t < 34) { E.fog = [.012, .018, .05]; e = along([[28.2, -4, -1, 5], [29.4, 5, 2, 15], [34, -6, -1.5, 11]], t); roll = (t - 31) * .05; motes(tm, [.4, .6, 1]);
    } else if (t < NAME) { E.fog = [.045, .01, .022]; const b = beatAt(t) * sm(34.6, 35, t); e = along([[34, -6, -1.5, 11], [36, 1, 1.6, 14.5], [NAME, 0, 1, 11.5]], t); at = [0, .5, 0]; motes(tm, [1, .35, .3]); P.ab = .03 + b * .08; const u = ((t - 34.9) % .8 + .8) % .8; if (t > 35) for (let i = 0; i < 90; i++) { const a = i / 90 * TAU, R = 4 + u * 13; B.add(Math.cos(a) * R, .2 + Math.sin(a) * R, -1.5, .07 * (1 - u / .8), [1, .4, .3], 4, 0, 1, .8); }
    } else { E.fog = [.03, .014, .012]; E.fogd = .006; const u = t - NAME, h = u - 1.9, z = Math.max(18, 27 / asp); e = [Math.sin(tm * .3) * 1.4 * sm(.5, 2, u), .8 + Math.cos(tm * .24) * .5, mix(11.5, z, sm(0, 1.7, u)) - Math.min(u, 8) * .1]; at = [0, .1, 0]; motes(tm, [1, .7, .35]); P.flash = h > 0 ? Math.exp(-h * 4) * .7 : 0; P.ab = .03 + (h > 0 ? Math.exp(-h * 3) * .4 : 0);
      /* the four elements stay, circling the name */
      for (let k = 0; k < 4; k++) for (let i = 0; i < 26; i++) { const a = tm * .7 + k * TAU / 4 - i * .035; B.add(Math.cos(a) * 12, -2.3 - Math.sin(a) * .9, Math.sin(a) * 7, (.24 - i * .008) * sm(1.4, 2.6, u), EL[k], 4, 0, 1, .4); }
    }
    E.cam([e[0], e[1], t < NAME ? e[2] * nar : e[2]], at, fov, roll); E.begin(); B.draw(); H.draw(); if (solid) solid(); E.end(P);
  };
}
window.HisStory = api => window.NeoCine(api, { label: "คัทซีนเปิดวิชา HisMed", gate: ["วิชาใหม่มาแล้ว", "HisMed", "การเดินทางเกือบสี่พันปีของการแพทย์ ใน 40 วินาที มีเสียง"], title: ["HISMED", "388-102 · ประวัติการแพทย์กับเนโกะเซนเซ", "เปิดตู้บทเรียน"], caps: CAPS, name: NAME, score, build: scene });
})();
