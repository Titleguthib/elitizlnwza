/* คัทซีนเปิดวิชา Microbes: 2,000 lights become the small things we cannot see, about 45 seconds.
   Drawn live with gl3.js; the player (gate, captions, skip, sound) is NeoCine in cine.js, copied from Neoplasia by build.py. The grain system is the one in digital/labs/story.js.
   Outside the slides: Leeuwenhoek described bacteria in a letter of 1676; Fleming saw the clear zone around Penicillium in 1928. Everything is drawn, nothing is a real picture. */
(() => {
"use strict";
const N = 2000, NAME = 40, CAPS = [[1, 5.2, "ในน้ำหยดเดียว", "มีโลกทั้งใบซ่อนอยู่"], [6.6, 10.8, "ค.ศ. 1676", "มีคนส่องเห็นแบคทีเรีย"], [12.2, 16.2, "เล็กกว่านั้นอีก", "ไวรัสกำลังหาเซลล์"], [17.8, 22, "ในเม็ดเลือดแดง", "ปรสิตซ่อนตัวอยู่"], [23.4, 27.4, "ค.ศ. 1928", "ราจุดเดียวเปลี่ยนการแพทย์"], [29, 33, "บนตัวเราทุกคน", "จุลชีพส่วนใหญ่อยู่กันสงบ"], [34.4, 38.8, "มองให้เห็น", "แล้วจะรู้ว่าต้องสู้เมื่อไร"]];
/* [start of change, end of change, shape] */
const SEQ = [[0, 0, "dust"], [.4, 2.8, "swim"], [5.5, 7.1, "rods"], [11.1, 12.9, "virus"], [16.4, 18, "blood"], [22.2, 23.8, "plate"], [27.6, 29.2, "human"], [33, 34.8, "scope"], [NAME - .6, NAME + 1.9, "word"]];

function score(ac, { tone, pad, wind, boom, pl }) {
  /* water drops and a glass harp; the chord opens when the name arrives */
  const S = [196, 246.9, 293.7, 329.6, 392, 493.9, 587.3, 659.3, 784, 987.8, 1174.7], bl = (t, i, v = .1) => { tone(t, S[i], .5, v, "sine"); tone(t, S[i] * 2, .25, v * .4, "triangle"); }, sw = (t, d, v = .18) => wind(t, d, 200, 3200, v);
  pad(0, 12, [49, 98], .05, 140, 600); [[1, 4], [1.6, 6], [2.1, 5], [2.9, 8], [3.5, 6], [4.2, 9], [4.7, 7]].forEach(([t, i]) => { bl(t, i, .07); bl(t + .12, Math.min(10, i + 1), .03); });
  sw(5.3, 1.9); boom(7.1, .4); pad(6.8, 5, [49, 98, 146.8, 246.9], .05, 400, 1800); for (let i = 0; i < 20; i++) pl(7.2 + i * .2, S[[0, 2, 4, 5, 7, 5, 4, 2][i % 8]] * (i > 11 ? 1.5 : 1), .085);
  sw(10.9, 2); boom(12.9, .6); pad(12.4, 4.6, [41.2, 82.4, 123.5, 164.8], .055, 200, 1000); for (let i = 0; i < 9; i++) pl(13 + i * .42, S[[3, 2, 3, 5, 3, 2, 1, 2, 3][i]] / 2, .11);
  sw(16.3, 1.7); boom(18, .5); pad(17.6, 5.2, [55, 110, 164.8, 220], .055, 300, 1500); for (let i = 0; i < 14; i++) boom(18.3 + i * .3, i % 2 ? .1 : .18);
  sw(22, 1.8, .15); boom(23.8, .35); pad(22.8, 5.6, [65.4, 130.8, 196, 246.9], .05, 400, 2600); for (let i = 0; i < 18; i++) bl(24 + i * .19, [2, 4, 5, 7, 9, 7, 5, 4][i % 8], .05);
  sw(27.4, 1.8); boom(29.2, .45); pad(28.8, 5.2, [49, 98, 146.8, 196, 246.9], .055, 260, 1600); [29.4, 30, 30.6, 31.2, 31.8, 32.4].forEach((t, i) => pl(t, S[[4, 5, 6, 8, 6, 5][i]], .13));
  sw(32.8, 2, .14); pad(33.4, 6.8, [65.4, 98, 130.8, 164.8], .055, 260, 2600); for (let i = 0; i < 24; i++) bl(35 + i * .2, [2, 4, 5, 6, 7, 8, 9, 10][i % 8], .02 + i * .0025); wind(38.2, 3.2, 260, 4600, .24);
  boom(NAME + 1.9, 1); [98, 196, 293.7, 392, 493.9, 587.3, 987.8].forEach((f, i) => tone(NAME + 1.9 + i * .04, f, 5, .09, "triangle")); pad(NAME + 1.9, 6.4, [49, 98, 146.8, 246.9], .06, 2800, 500); [[2.7, 5], [3, 7], [3.3, 8], [3.6, 9], [3.9, 8], [4.2, 10]].forEach(([t, i]) => bl(NAME + t, i, .08));
}

function scene(E, G) {
  const { sm, mix, clamp, along, v3 } = G, r = G.rng(31), B = E.batch(3600, 1), H = E.batch(420, 2), TAU = Math.PI * 2;
  const PK = [1, .45, .6], VI = [.6, .5, 1], BL = [.35, .6, 1], AM = [1, .72, .28], GN = [.4, .9, .6];
  const make = f => Array.from({ length: N }, (_, i) => f(i)); /* [x, y, z, size, r, g, b, glow] */
  const near = (p, s = .05) => p.map(x => x + (r() - .5) * s);
  const cap = (a, b, ra, rb, zf = 1) => { const u = r(), t = r() * TAU, d = v3.norm(v3.sub(b, a)), x = v3.norm(v3.cross(Math.abs(d[2]) < .9 ? [0, 0, 1] : [1, 0, 0], d)), y = v3.cross(d, x), R = mix(ra, rb, u); return a.map((q, k) => mix(q, b[k], u) + (x[k] * Math.cos(t) + y[k] * Math.sin(t)) * R * (k === 2 ? zf : 1)); };
  const ball = (c, R, e = 1.15) => { const a = r() * TAU, u = r() * 2 - 1, q = Math.sqrt(1 - u * u); return [c[0] + Math.cos(a) * q * R, c[1] + u * R * e, c[2] + Math.sin(a) * q * R]; };
  const BODY = [[.13, () => ball([0, 4.5, 0], .78)], [.03, () => cap([0, 3.3, 0], [0, 3.9, 0], .32, .3)], [.32, () => cap([0, 3.1, 0], [0, .5, 0], 1.08, .74, .62)], [.05, () => cap([-1.05, 3, 0], [1.05, 3, 0], .42, .42, .9)]];
  for (const s of [-1, 1]) BODY.push([.07, () => cap([s * 1.2, 3, 0], [s * 1.85, 1.3, 0], .33, .27)], [.06, () => cap([s * 1.85, 1.3, 0], [s * 2.3, -.35, .25], .27, .2)], [.09, () => cap([s * .45, .5, 0], [s * .62, -2, 0], .47, .36)], [.08, () => cap([s * .62, -2, 0], [s * .66, -4.5, 0], .35, .23)], [.015, () => cap([s * .66, -4.6, -.1], [s * .72, -4.7, .8], .24, .18)]);
  const pick = L => { let q = r() * L.reduce((s, x) => s + x[0], 0); for (const x of L) if ((q -= x[0]) <= 0) return x[1](); return L[0][1](); };
  const word = (() => { const c = document.createElement("canvas"); c.width = 660; c.height = 120; const g = c.getContext("2d"); g.font = "700 108px Inter,Arial,sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#fff"; g.fillText("MICROBES", 330, 64); const m = g.getImageData(0, 0, 660, 120).data, L = []; for (let y = 1; y < 120; y += 4) for (let x = 1; x < 660; x += 4) if (m[((y | 0) * 660 + (x | 0)) * 4 + 3] > 120) L.push([(x - 330) * .039, (60 - y) * .039 + 1.4]); return L; })();
  /* places that keep apart from each other */
  const apart = (n, w, h, d, gap) => { const L = []; for (let k = 0; L.length < n && k < 9000; k++) { const p = [(r() - .5) * w, (r() - .5) * h, (r() - .5) * d]; if (L.every(o => Math.hypot(o[0] - p[0], o[1] - p[1], o[2] - p[2]) > gap)) L.push(p); } while (L.length < n) L.push([(r() - .5) * w, (r() - .5) * h, (r() - .5) * d]); return L; };
  const COL = [PK, VI, BL, AM, GN], dim = (c, k) => c.map(x => x * k);
  /* 40 swimmers of 50 lights: kind 0 round, 1 oval with hairs, 2 corkscrew */
  const SWM = apart(40, 19, 12, 9, 2.1), SW = make(i => { const k = i / 50 | 0, j = i % 50, a = r() * TAU; if (k % 3 === 0) return ball([0, 0, 0], .45, 1); if (k % 3 === 1) return j < 34 ? (p => [p[0] * 1.7, p[1] * .8, p[2] * .8])(ball([0, 0, 0], .5, 1)) : [Math.cos(j) * 1.1, Math.sin(j) * .62, Math.cos(j * 2.3) * .3]; const u = j / 49 * 2 - 1; return [u * 1.1, Math.sin(u * 9) * .26, Math.cos(u * 9) * .26]; }), SA = SWM.map(() => r() * TAU);
  /* 10 rods of 200: 150 for the wall, 50 for one tail */
  const RD = [[-6.2, 3, -1], [-1.6, 3.9, -2], [4.2, 3.4, 0], [7.4, .2, -2.5], [-7.4, -.9, -2], [-2.6, -.3, 1.4], [2.6, -.6, .4], [-4.8, -4, .4], [.6, -4.3, -1], [5.8, -3.8, .5]], RA = RD.map((_, k) => k * 1.9 + .4), RP = make(i => { const j = i % 200; if (j < 150) { const p = ball([0, 0, 0], .62, 1); p[0] += (r() * 2 - 1) * 1.05; return p; } return [-1.6 - (j - 150) / 50 * 2.6, 0, 0]; });
  /* five red cells of 320 around one big cell of 400 */
  const RC = [[-6.6, 3, -2], [6.7, 3.3, -2.5], [-6.8, -3.4, -1], [6.4, -3.7, -.6], [.2, 6.1, -5]], disc = R => { const u = Math.sqrt(r()), a = r() * TAU, h = (.2 + .5 * u * u) * Math.sqrt(Math.max(0, 1 - Math.pow(u, 6))) * R * .42; return [Math.cos(a) * u * R, Math.sin(a) * u * R, (r() > .5 ? 1 : -1) * h]; };
  const MOLD = [2.5, 1.1], part = make(() => 0);
  const SH = {
    dust: make(() => [...near([0, 0, 0], 34), .04, .14, .16, .4, .2]),
    swim: make(i => { const k = i / 50 | 0, c = COL[k % 5]; return [...SW[i], .12, ...dim(c, .75), .22]; }),
    rods: make(i => { const k = i / 200 | 0, t = i % 200 >= 150, c = k % 3 ? PK : VI; return [...RP[i], t ? .07 : .13, ...dim(c, t ? .5 : .8), t ? .3 : .14]; }),
    virus: make(i => { if (i < 1150) { const a = i * 2.39996, u = 1 - 2 * (i + .5) / 1150, q = Math.sqrt(1 - u * u), d = [Math.cos(a) * q, u, Math.sin(a) * q], f = 1 + .035 * Math.cos(d[0] * 9) * Math.cos(d[1] * 9) * Math.cos(d[2] * 9); part[i] = 0; return [d[0] * 3.1 * f, d[1] * 3.1 * f, d[2] * 3.1 * f, .16, .42, .5, .95, .12]; } const n = (i - 1150) % 34, j = (i - 1150) / 34 | 0, a = n * 2.39996, u = 1 - 2 * (n + .5) / 34, q = Math.sqrt(1 - u * u), d = [Math.cos(a) * q, u, Math.sin(a) * q], R = j < 10 ? 3.15 + j * .1 : 4.3; part[i] = 1; return [...(j < 10 ? near(d.map(x => x * R), .05) : near(d.map(x => x * R), .55)), .13, 1, .36, .42, .3]; }),
    blood: make(i => { if (i < 1300) { const k = i / 260 | 0; return [...disc(2.5), .15, .85, .2, .22, .1]; } const j = i - 1300; if (j < 520) { const p = disc(3.9), e = Math.hypot(p[0], p[1]); return [p[0] * (e < 1 ? 3 : 1), p[1] * (e < 1 ? 3 : 1), p[2], .12, .75, .24, .28, .08]; } if (j < 650) { const a = (j - 520) / 130 * TAU, w = near([0, 0, 0], .32); return [Math.cos(a) * 1.5 + w[0], Math.sin(a) * 1.5 + w[1], .75 + w[2], .15, .35, .6, 1, .4]; } return [...ball([1.5, .55, .8], .42, 1), .16, 1, .25, .5, .7]; }),
    plate: make(i => { if (i < 420) { const a = i / 420 * TAU, k = i % 3; return [Math.cos(a) * 6.9, Math.sin(a) * 6.9, k * .3, .1, .55, .68, .9, .25]; } if (i < 700) { const a = r() * TAU, d = Math.sqrt(r()) * 1.15; part[i] = 2; return [MOLD[0] + Math.cos(a) * d, MOLD[1] + Math.sin(a) * d, .1 + (1.15 - d) * .7 * r(), .15, .5 + d * .3, .85, .62, .22]; } let x, y; do { const a = r() * TAU, d = Math.sqrt(r()) * 6.5; x = Math.cos(a) * d; y = Math.sin(a) * d; } while (Math.hypot(x - MOLD[0], y - MOLD[1]) < 2.7); return [x, y, r() * .16, .11 + r() * .12, .95, .74, .4, .06]; }),
    human: make(i => { part[i] = 0; return [...pick(BODY), .115, .34, .42, .8, .1]; }),
    scope: make(() => { const q = r(); if (q < .2) return [...cap([-1.9, -4.7, 0], [2, -4.7, 0], .75, .75, 1.4), .13, .36, .48, .9, .12]; if (q < .42) { const a = mix(-1.45, 1.25, r()); return [...near([-2 + (1 - Math.cos(a)) * -1.2 + 1.2 - 1.7, Math.sin(a) * 4 - .5, 0], .55), .13, .42, .55, .95, .12]; } if (q < .72) return [...cap([1.75, -.4, 0], [-.9, 4.5, 0], .62, .72), .13, .5, .62, 1, .14]; if (q < .8) return [...cap([1.95, -.8, 0], [2.25, -1.5, 0], .4, .22), .12, 1, .72, .3, .3]; if (q < .92) return [...near([mix(-1.6, 3.4, r()), -2.2, (r() - .5) * 2.6], .12), .12, .75, .82, 1, .15]; return [...ball([-1.1, 4.9, 0], .75, .5), .13, 1, .6, .7, .3]; }),
    word: make(i => { const l = word[i % word.length], b = i >= word.length; return [l[0], l[1], b ? -.22 : 0, .1, ...(b ? [.2, .2, .55] : [1, .66, .74]), .2]; })
  };
  const HAB = make(i => [r() * .42, r() * TAU, r() * 2 - 1, 2 + r() * 5]);
  const motes = (t, c, n = 150, w = 34) => { for (let i = 0; i < n; i++) { const h = HAB[i]; B.add(Math.sin(h[1] * 7) * w * .5 + Math.sin(t * .3 + h[1]) * .8, h[2] * 9 + Math.cos(t * .24 + h[1] * 3) * .8, Math.cos(h[1] * 5) * w * .5, .03 + h[0] * .06, c, 4, 0, 1, .2 + h[0]); } };
  const spin = (p, a) => { const c = Math.cos(a), s = Math.sin(a), x = p[0]; p[0] = x * c + p[2] * s; p[2] = -x * s + p[2] * c; }, roll2 = (p, a) => { const c = Math.cos(a), s = Math.sin(a), x = p[0]; p[0] = x * c - p[1] * s; p[1] = x * s + p[1] * c; }, tilt = (p, a) => { const c = Math.cos(a), s = Math.sin(a), y = p[1]; p[1] = y * c - p[2] * s; p[2] = y * s + p[2] * c; };
  /* how a finished shape moves by itself */
  const live = (id, i, t, tm, p, q) => {
    if (id === "swim") { const k = i / 50 | 0, c = SWM[k], a = SA[k] + Math.sin(tm * .5 + k) * .7; if (k % 3 === 2) p[1] += Math.sin(p[0] * 6 - tm * 8) * .1; spin(p, tm * (.5 + k % 4 * .2)); roll2(p, a); p[0] += c[0] + Math.cos(tm * .45 + k * 1.7) * 1.1; p[1] += c[1] + Math.sin(tm * .6 + k * 2.3) * .8; p[2] += c[2]; q[3] += .5 * Math.pow(Math.max(0, Math.sin(tm * 1.4 + k * 1.3)), 8); }
    else if (id === "rods") { const k = i / 200 | 0, j = i % 200, c = RD[k]; if (j >= 150) { const u = (j - 150) / 50; p[1] += Math.sin(u * 9 - tm * 9 + k) * .34 * u; p[2] += Math.cos(u * 9 - tm * 9 + k) * .34 * u; } roll2(p, RA[k] + Math.sin(tm * .7 + k) * .3); const g = Math.sin(tm * .5 + k * 2) * .9; p[0] += c[0] + Math.cos(RA[k]) * g; p[1] += c[1] + Math.sin(RA[k]) * g; p[2] += c[2]; q[3] += .9 * Math.exp(-Math.pow((p[0] + 12 - ((tm * 6) % 26)) / 1.1, 2)); }
    else if (id === "virus") { const s = 1 + Math.sin(tm * 2.2) * .02; p[0] *= s; p[1] *= s; p[2] *= s; if (part[i]) q[3] += .5 * Math.pow(Math.max(0, Math.sin(tm * 2.6 + i % 34)), 6); q[3] += .7 * Math.exp(-Math.pow((p[1] + 5 - ((tm * 3.4) % 11)) / .5, 2)); spin(p, tm * .42); tilt(p, .3); }
    else if (id === "blood") { const k = i < 1300 ? i / 260 | 0 : 5; if (k < 5) { tilt(p, .5 + Math.sin(tm * .4 + k) * .5 + k); spin(p, tm * .3 + k * 1.3); const c = RC[k]; p[0] += c[0] + Math.sin(tm * .4 + k) * .5; p[1] += c[1] + Math.cos(tm * .5 + k * 2) * .4; p[2] += c[2]; } else { const on = sm(18.6, 20, t), j = i - 1300; if (j >= 520) { q[3] += on * (.5 + .5 * Math.sin(tm * 4)); q[4] *= .5 + .5 * on; } tilt(p, -.25); spin(p, Math.sin(tm * .5) * .35); } }
    else if (id === "plate") { const d = Math.hypot(p[0] - MOLD[0], p[1] - MOLD[1]), w = 1.2 + ((t - 24.2) * 1.9), z = sm(24.4, 26.4, t); if (i >= 700) { q[3] += 1.3 * Math.exp(-Math.pow((d - w) / .3, 2)) * (t > 24.2 && t < 28 ? 1 : 0); if (d < 3.4) q[4] *= 1 - z * .75; } else if (part[i] === 2 && i >= 420) q[3] += z * .4 * (1 + Math.sin(tm * 3)); tilt(p, -.75); spin(p, Math.sin(tm * .35) * .18); }
    else if (id === "human") { spin(p, Math.sin(tm * .45) * .6); q[3] += .6 * Math.exp(-Math.pow((p[1] - 6 + ((tm * .45) % 1) * 12) / .25, 2)); }
    else if (id === "scope") { q[3] += .8 * Math.exp(-Math.pow((p[1] + 6 - ((tm * 4) % 14)) / .5, 2)); spin(p, Math.sin(tm * .45) * .5); }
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
    E.t = tm; B.clear(); H.clear(); const P = { bloom: .85, vig: .85, ab: .04, fade: sm(0, 1.2, t) }, asp = E.w / E.h, nar = asp < .8 ? 1.75 : asp < 1.2 ? 1.3 : 1; let e, at = [0, 0, 0], roll = 0;
    E.fogd = .012; grains(t, tm);
    if (t < 6.2) { E.fog = [.004, .014, .034]; e = along([[0, -6, 1, 9], [2.8, -3, .6, 12.5], [6.2, 4, -.4, 14]], t); at = [mix(-2, .6, sm(0, 6, t)), 0, 0]; motes(tm, BL); }
    else if (t < 11.6) { E.fog = [.02, .008, .026]; e = along([[6.2, 4, -.4, 14], [8.6, 2, 2, 15], [11.6, -3, 1, 11]], t); motes(tm, PK); roll = (t - 8) * .025; }
    else if (t < 17) { E.fog = [.008, .01, .032]; e = along([[11.6, -3, 1, 14], [14, 4, .6, 13], [17, -1.4, .6, 15]], t); motes(tm, VI);
      /* small copies drift behind */ const on = sm(12.8, 13.8, t) * (1 - sm(16.2, 16.8, t)); for (let k = 0; k < 5; k++) { const c = [[-9, 4, -7], [9.5, -3, -8], [-8, -4.500, -5], [8.500, 5, -6], [0, -7, -9]][k]; for (let n = 0; n < 60; n++) { const a = n * 2.39996 + tm * .5, u = 1 - 2 * (n + .5) / 60, q = Math.sqrt(1 - u * u), R = n % 4 ? .95 : 1.35; B.add(c[0] + Math.cos(a) * q * R, c[1] + u * R + Math.sin(tm + k) * .5, c[2] + Math.sin(a) * q * R, .09 * on, n % 4 ? VI : PK, 4, 0, 1, .3); } } }
    else if (t < 23) { E.fog = [.034, .008, .014]; e = along([[17, -1.4, .3, 15.5], [18.6, 0, 0, 15], [20.8, 2.4, 1, 10], [23, 1, .4, 11]], t); at = [mix(0, .3, sm(19, 21, t)), 0, .4]; motes(tm, [1, .4, .36], 90); roll = sm(18.8, 21, t) * -.08; }
    else if (t < 28.4) { E.fog = [.016, .014, .022]; e = along([[23, -1, -1, 15], [25, 1, -.4, 16.5], [28.4, 3, .6, 14]], t); at = [mix(0, 1, sm(24, 27, t)), .2, 0]; motes(tm, AM, 100); P.flash = .16 * Math.exp(-Math.pow((t - 24.4) / .2, 2)); }
    else if (t < 34) { E.fog = [.01, .014, .034]; e = along([[28.4, 4, .8, 13], [30, 3, 1.4, 14.5], [34, -3, .6, 15.5]], t); at = [0, .3, 0];
      /* the small ones that live on us: they circle close and stay calm */ const on = sm(29.4, 30.8, t) * (1 - sm(33.2, 33.9, t)); for (let i = 0; i < 520; i++) { const h = HAB[i], q = h[1] + tm * (.3 + h[0]) * (i % 2 ? 1 : -1), y = h[2] * 5, R = mix(8, 1.5 + (Math.abs(y - 3) < 1 ? .9 : .4) + h[0] * 2.6, sm(29.2 + h[0], 31 + h[0], t)); B.add(Math.cos(q) * R, y + Math.sin(tm + h[1] * 5) * .15, Math.sin(q) * R, (.05 + h[0] * .1) * on, COL[i % 5], 4, 0, 1, .5); } motes(tm, BL, 90); }
    else if (t < NAME) { E.fog = [.01, .012, .04]; e = along([[34, -3, .6, 15], [36, 2, 1.2, 14.5], [NAME, 0, .6, 13]], t); at = [.3, 0, 0]; motes(tm, VI, 110);
      /* light comes up through the slide, and tiny things ride in it */ const on = sm(35, 36, t); for (let i = 0; i < 260; i++) { const h = HAB[i], u = (h[1] / TAU + tm * .22) % 1, w = mix(1.2, .16, u), a = h[1] * 9 + tm; B.add(2.1 + Math.cos(a) * w * h[2], mix(-4, -1.6, u), Math.sin(a) * w * h[2], .06 * on, i % 4 ? AM : COL[i % 5], 4, 0, 1, .9); } H.add(2.2, -2.1, 0, .5 * on * (1 + .15 * Math.sin(tm * 9)), AM, 4, 0, 1, .8); }
    else { E.fog = [.008, .012, .036]; E.fogd = .006; const u = t - NAME, h = u - 1.9, z = Math.max(18, 33 / asp); e = [Math.sin(tm * .3) * 1.4 * sm(.5, 2, u), .8 + Math.cos(tm * .24) * .5, mix(11.5, z, sm(0, 1.7, u)) - Math.min(u, 8) * .1]; at = [0, .1, 0]; motes(tm, PK); P.flash = h > 0 ? Math.exp(-h * 4) * .7 : 0; P.ab = .03 + (h > 0 ? Math.exp(-h * 3) * .4 : 0);
      /* a chain of cocci and a line of rods run under the name */ const on = sm(1.6, 3, u); for (let i = 0; i < 330; i++) { const k = i / 11 | 0, j = i % 11, a = j / 11 * TAU, x = ((k * .84 + tm * .9) % 25.2) - 12.6, y = -2.5 + Math.sin(k * .8 + tm) * .3, rod = k % 5 === 0; B.add(x + Math.cos(a) * (rod ? .5 : .3), y + Math.sin(a) * (rod ? .2 : .3), 0, .07 * on, rod ? PK : VI, 4, 0, 1, .55); } }
    E.cam([e[0], e[1], t < NAME ? e[2] * nar : e[2]], at, 42, roll); E.begin(); B.draw(); H.draw(); E.end(P);
  };
}
window.MicStory = api => window.NeoCine(api, { label: "คัทซีนเปิดวิชา Microbes", gate: ["วิชาใหม่มาแล้ว", "Microbes", "โลกจิ๋วในน้ำหนึ่งหยด ใน 45 วินาที มีเสียง"], title: ["MICROBES", "Microbes and Parasites · โลกจิ๋วกับเนโกะเซนเซ", "เปิดตู้เพาะเชื้อ"], caps: CAPS, name: NAME, score, build: scene });
})();
