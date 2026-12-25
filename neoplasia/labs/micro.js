/* กล้องจุลทรรศน์เสมือน: every slide is generated from a seed, so the answer key is known exactly
   (how much of the epithelium is atypical, where each mitosis is, how much of the tumour forms glands).
   Units are micrometres. Drawn pictures, not patient tissue. */
(() => {
"use strict";
const TAU = Math.PI * 2;
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const hash = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 974634777) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const noise = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), u = sm(0, 1, x - i), v = sm(0, 1, y - j); return mix(mix(hash(i, j, s), hash(i + 1, j, s), u), mix(hash(i, j + 1, s), hash(i + 1, j + 1, s), u), v); };
const cnv = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };

/* ---------- nucleus sprites, painted per pixel once ---------- */
let SPR = null;
const N = 88;
function pix(fn) { const c = cnv(N, N), g = c.getContext("2d"), im = g.createImageData(N, N), d = im.data; for (let y = 0, k = 0; y < N; y++) for (let x = 0; x < N; x++, k += 4) { const p = fn((x - N / 2 + .5) / (N * .42), (y - N / 2 + .5) / (N * .42), x, y); d[k] = p[0]; d[k + 1] = p[1]; d[k + 2] = p[2]; d[k + 3] = 255 * p[3]; } g.putImageData(im, 0, 0); return c; }
function nucleus(s, o) {
  const r = rng(s), p = [r() * TAU, r() * TAU, r() * TAU], nl = Array.from({ length: o.nl || 0 }, () => [r() * .9 - .45, r() * .9 - .45, .13 + r() * .1]);
  return pix((x, y, X, Y) => {
    const th = Math.atan2(y, x), R = 1 - o.irr * .5 + o.irr * (.5 * Math.sin(2 * th + p[0]) + .4 * Math.sin(3 * th + p[1]) + .25 * Math.sin(5 * th + p[2])), d = Math.hypot(x, y) / R;
    const a = 1 - sm(.93, 1.03, d); if (a <= 0) return [0, 0, 0, 0];
    const n = noise(X / o.gr, Y / o.gr, s) * .62 + noise(X / o.gr * 2.3, Y / o.gr * 2.3, s + 9) * .38, rim = sm(.74, .95, d);
    let v = clamp(.5 + (n - .5) * o.con + rim * .34, 0, 1);
    for (const q of nl) v = Math.max(v, 1 - sm(q[2] * .8, q[2] * 1.25, Math.hypot(x - q[0], y - q[1])));
    return [mix(o.lo[0], o.hi[0], v), mix(o.lo[1], o.hi[1], v), mix(o.lo[2], o.hi[2], v), a * o.al];
  });
}
/* chromosomes of a dividing cell: soft blobs merged by a threshold */
function chrom(s, blobs, col = [46, 24, 78]) { return pix((x, y, X, Y) => { let f = 0; for (const b of blobs) { const dx = (x - b[0]) / b[2], dy = (y - b[1]) / b[3]; f += Math.exp(-(dx * dx + dy * dy)); } const n = noise(X / 5, Y / 5, s), a = sm(.42, .62, f + (n - .5) * .42); return [col[0] + n * 26, col[1] + n * 18, col[2] + n * 30, a]; }); }
function sprites() {
  if (SPR) return SPR;
  const V = (n, f) => Array.from({ length: n }, (_, i) => f(i + 1));
  const lo = [172, 146, 198], hi = [88, 62, 134], dlo = [158, 128, 192], dhi = [62, 36, 108];
  const line = (x0, y0, x1, y1, n, w, s) => { const r = rng(s); return Array.from({ length: n }, (_, i) => [mix(x0, x1, i / (n - 1)) + (r() - .5) * .1, mix(y0, y1, i / (n - 1)) + (r() - .5) * .1, w * (.8 + r() * .5), w * (.8 + r() * .5)]); };
  return SPR = {
    norm: V(10, s => nucleus(s, { irr: .05, gr: 7, con: .8, lo, hi, al: .9, nl: s % 3 ? 0 : 1 })),
    aty: V(28, s => nucleus(s * 31, { irr: .1 + (s % 5) * .045, gr: 5 + s % 4, con: 1.5, lo: dlo, hi: dhi, al: .96, nl: s % 3 })),
    pen: V(12, s => nucleus(s * 57, { irr: .06, gr: 6, con: 1.1, lo: [128, 96, 168], hi: dhi, al: .94 })),
    lym: V(5, s => nucleus(s * 71, { irr: .04, gr: 9, con: 1.1, lo: [96, 70, 146], hi: [44, 26, 86], al: .97 })),
    fib: V(5, s => nucleus(s * 83, { irr: .08, gr: 6, con: .8, lo: [160, 128, 184], hi: [98, 68, 138], al: .85 })),
    meta: V(4, s => chrom(s, line(-.62, 0, .62, 0, 8, .2, s))),
    ana: V(4, s => chrom(s, [...line(-.5, -.4, .5, -.4, 7, .17, s), ...line(-.5, .4, .5, .4, 7, .17, s + 5)])),
    pro: V(4, s => { const r = rng(s); return chrom(s, Array.from({ length: 15 }, () => { const a = r() * TAU, d = .5 * Math.sqrt(r()); return [Math.cos(a) * d, Math.sin(a) * d, .15 + r() * .06, .13 + r() * .06]; })); }),
    tri: V(4, s => chrom(s, [0, 1, 2].flatMap(k => { const a = k * TAU / 3 + s; return line(0, 0, Math.cos(a) * .68, Math.sin(a) * .68, 6, .16, s + k); }))),
    apo: V(4, s => { const r = rng(s); return chrom(s, Array.from({ length: 4 }, (_, i) => [(r() - .5) * .8, (r() - .5) * .8, .14 + .08 * (i % 2), .14 + .08 * (i % 2)]), [40, 20, 66]); })
  };
}
const MIT = ["meta", "meta", "ana", "pro"];

/* ---------- slide generator ---------- */
const W = 1700, H = 1080;
const blob = (r, x, y, R, amp, asp = 1) => ({ x, y, R, asp, rot: r() * Math.PI, c: [2, 3, 5].map((k, i) => [k, amp * (1 - i * .25) * (.5 + r() * .7), r() * TAU]) });
const rad = (b, th) => { let k = 1; for (const [n, a, p] of b.c) k += a * Math.sin(n * th + p); return b.R * k; };
const at = (b, th, off = 0) => { const q = Math.max(3, rad(b, th) + off), x = Math.cos(th) * q * b.asp, y = Math.sin(th) * q, c = Math.cos(b.rot), s = Math.sin(b.rot); return [b.x + x * c - y * s, b.y + x * s + y * c]; };
const inside = (b, x, y, m = 0) => { const dx = x - b.x, dy = y - b.y, c = Math.cos(-b.rot), s = Math.sin(-b.rot), u = (dx * c - dy * s) / b.asp, v = dx * s + dy * c; return Math.hypot(u, v) < rad(b, Math.atan2(v, u)) - m; };
const ring = (b, n, off = 0) => Array.from({ length: n }, (_, i) => at(b, i / n * TAU, off));

function make(tissue, grade, seed) {
  const r = rng(seed * 7919 + grade * 101 + (tissue === "gland" ? 5 : 0)), S = sprites();
  const sl = { tissue, grade, seed, fib: [], base: [], cells: [], glands: [], nuc: [], marks: [], ves: [], rbc: [], nests: [], bands: [], pearls: [], info: {} };
  const pick = a => a[Math.floor(r() * a.length)];
  const nuc = (k, x, y, rx, ry, rot, z) => { const o = { im: pick(S[k]), k, x, y, rx, ry, rot }; if (z) Object.assign(o, z); sl.nuc.push(o); return o; };
  const mitosis = (x, y, d, extra) => { const k = grade >= 2 && r() < .28 ? "tri" : pick(MIT); nuc(k, x, y, d, d, r() * Math.PI, { mit: 1, d: d * 2 }); sl.marks.push({ x, y, k, ...extra }); };
  const atyp = (x, y, sp, pleo) => { const q = sp * (.31 + pleo * (r() * .34 - .07)); return nuc("aty", x, y, q * (1 + r() * .35), q, r() * Math.PI, { ab: 1 }); };

  const stroma = (yAt, yEnd, dens, cellular) => {
    const n = Math.round(1500 * dens);
    for (let i = 0; i < n; i++) { const x = r() * (W + 80) - 40, y0 = yAt(x), y = y0 + r() * (yEnd - y0); sl.fib.push({ x, y, l: 50 + r() * 110, a: (r() - .5) * .7 + .35 * Math.sin(x / 260 + y / 190), b: (r() - .5) * 26, w: 1.2 + r() * 4.5, c: r() < .6 ? "rgba(226,150,180,.36)" : r() < .5 ? "rgba(240,186,206,.5)" : "rgba(205,120,160,.22)" }); }
    for (let i = 0; i < 420 * dens; i++) { const x = r() * W, y0 = yAt(x), y = y0 + 10 + r() * (yEnd - y0 - 10); nuc("fib", x, y, 6 + r() * 4, 1.5 + r() * .9, (r() - .5) * .8 + .35 * Math.sin(x / 260 + y / 190)); }
    for (let i = 0; i < cellular; i++) { const x = r() * W, y0 = yAt(x), y = y0 + 8 + (yEnd - y0) * Math.pow(r(), 1.6), k = 1 + Math.floor(r() * 5); for (let j = 0; j < k; j++) nuc("lym", x + (r() - .5) * 26, y + (r() - .5) * 26, 3.3 + r() * .5, 3.3 + r() * .4, r() * 3); }
  };
  const vessels = (yAt, yEnd, n) => { for (let i = 0; i < n; i++) { const x = 80 + (i + r() * .8) * (W - 120) / n, y = yAt(x) + 70 + r() * Math.max(20, yEnd - yAt(x) - 130), b = blob(r, x, y, 13 + r() * 15, .12, 1 + r() * .9); if (sl.nests.some(q => Math.hypot(q.x - x, q.y - y) < q.R * q.asp + 50)) continue; sl.ves.push({ b, p: ring(b, 28) }); const m = Math.round(b.R / 2.4); for (let j = 0; j < m; j++) { const th = j / m * TAU, p = at(b, th, 1.2), q = at(b, th + .1, 1.2); nuc("fib", p[0], p[1], 4.5, 1.3, Math.atan2(q[1] - p[1], q[0] - p[0])); } for (let j = 0; j < b.R * 1.1; j++) { const p = at(b, r() * TAU, -5 - r() * (b.R - 5)); if (inside(b, p[0], p[1], 4)) sl.rbc.push([p[0], p[1], 3.5 + r() * .3]); } } };
  const fillNest = (b, sp, pleo, mitRate) => { let c = 0; const R = b.R * b.asp * 1.6; for (let y = b.y - R, j = 0; y < b.y + R; y += sp * .86, j++) for (let x = b.x - R + (j % 2) * sp / 2; x < b.x + R; x += sp) { const X = x + (r() - .5) * sp * .5, Y = y + (r() - .5) * sp * .5; if (!inside(b, X, Y, sp * .35) || (b.pearl && Math.hypot(X - b.x, Y - b.y) < b.pearl)) continue; c++; sl.cells.push({ x: X, y: Y, w: sp * .56, h: sp * .54, a: r() * 3, c: r() < .5 ? "#E3A6C6" : "#DB9BC2", j: c }); if (r() < mitRate) mitosis(X, Y, sp * .42, { inv: 1 }); else atyp(X, Y, sp, pleo); } return c; };

  if (tissue === "squam") {
    const p = [r() * 9, r() * 9, r() * 9], T0 = 330 + r() * 50;
    const bm = x => 600 + 20 * Math.sin(x / 180 + p[0]) + 34 * Math.pow(Math.abs(Math.sin(x / 150 + p[1])), 2.5), top = x => bm(x) - T0 - 26 * Math.sin(x / 210 + p[2]) - 20 * Math.sin(x / 150 + p[1]);
    const f = [0, .19 + r() * .11, .42 + r() * .19, .82 + r() * .18, .9 + r() * .1][grade], pleo = [0, .35, .65, 1, 1.1][grade];
    let gaps = [];
    if (grade === 4) {
      gaps = [260 + r() * 260, 900 + r() * 420].map(x => [x - 44 - r() * 20, x + 44 + r() * 20]);
      for (const g of gaps) { const x = (g[0] + g[1]) / 2; sl.nests.push({ ...blob(r, x, bm(x) + 14, 62, .12, 1.15), rot: Math.PI / 2, tongue: 1 }); }
      for (let i = 0, t = 0; i < 9 && t < 400; t++) { const R = 26 + r() * 46, x = 90 + r() * (W - 180), y = bm(x) + 90 + r() * 300, b = blob(r, x, y, R, .2, 1 + r() * .8); if (y + R * b.asp > H - 20 || sl.nests.some(q => Math.hypot(q.x - x, q.y - y) < q.R * q.asp + R * b.asp + 16)) continue; if (R > 48 && r() < .75) { b.pearl = R * .36; sl.pearls.push(b); } sl.nests.push(b); i++; }
      for (let i = 0; i < 46; i++) { const x = r() * W, y = bm(x) + 60 + r() * 360; if (y < H - 10) { sl.cells.push({ x, y, w: 8, h: 7.4, a: r() * 3, c: "#DB9BC2", j: i }); atyp(x, y, 14, 1); } }
    }
    const gapAt = x => gaps.some(g => x > g[0] && x < g[1]);
    const up = [], lo = []; for (let x = -40; x <= W + 40; x += 10) { up.push([x, top(x)]); lo.push([x, bm(x)]); }
    sl.base.push({ p: [...up, ...lo.slice().reverse()], c: "#EDB6CF" }); sl.bm = lo.map(q => gapAt(q[0]) ? null : q);
    /* rows of cells from the basement membrane to the surface; v is depth in the epithelium 0..1 */
    let v = 7 / T0, row = 0, tot = 0, ab = 0;
    while (v < .985) {
      const a = v < f, hi = a ? .1 : v, dy = a ? 11.5 + r() : v > .8 ? 7.5 : 10.5 + 6 * v, w = a ? 12.5 + 2 * r() : 10.5 + 27 * Math.pow(hi, 1.25);
      for (let x = -20 + r() * w; x < W + 20; x += w * (.86 + r() * .28)) {
        const jx = x + (r() - .5) * (a ? 5 : 2.5), t = bm(jx) - top(jx), vv = v + (r() - .5) * (a ? 7 : 3) / T0, y = bm(jx) - vv * t; tot++;
        const isA = a || (v < f + .05 && r() < .4 && f > 0); if (isA) ab++;
        const flat = isA ? 0 : sm(.55, .95, v);
        sl.cells.push({ x: jx, y, w: w * .57, h: isA ? 6.8 : mix(dy * .6, dy * .55, flat), a: isA ? r() * 3 : (r() - .5) * .2, c: isA ? (r() < .5 ? "#DDA0C6" : "#D594BF") : v < .07 ? "#DBA3CB" : v > .86 ? "#EFA9BD" : r() < .3 ? "#F8DCE6" : "#F3C8D9", j: tot });
        if (isA) { if (v > .05 && r() < .006 + .009 * pleo) mitosis(jx, y, 6.2, { v: vv }); else if (r() < .004) nuc("apo", jx, y, 4.6, 4.6, 0, { apo: 1 }); else atyp(jx, y, 14.5, pleo); }
        else if (v < .045 && r() < .007) mitosis(jx, y, 5, { v: vv, basal: 1 });
        else if (v < .07) nuc("norm", jx, y, 3.4, 4.6, (r() - .5) * .5);
        else nuc(v > .72 ? "pen" : "norm", jx, y, mix(4.3, 4.6, v), mix(4.1, 1.5, sm(.5, .92, v)), (r() - .5) * .3);
      }
      v += dy / T0; row++;
    }
    let inv = 0; for (const b of sl.nests) inv += fillNest(b, 14.5, 1.1, .016);
    stroma(x => bm(x) + 2, H + 20, 1, grade === 4 ? 130 : 34 + grade * 12); vessels(bm, H, 7);
    sl.f = f; sl.fl = []; if (f > 0 && grade < 4) for (let x = 0; x <= W; x += 20) sl.fl.push([x, bm(x) - f * (bm(x) - top(x))]);
    sl.info = { frac: f, broken: grade === 4, mit: sl.marks.length, high: sl.marks.filter(m => m.inv || m.v > .12).length, tri: sl.marks.filter(m => m.k === "tri").length, nests: sl.nests.length };
  } else {
    const p = r() * 9, mm = x => 770 + 14 * Math.sin(x / 190 + p) + 6 * Math.sin(x / 70), inv = grade >= 2, gaps = inv ? [220 + r() * 200, 760 + r() * 200, 1240 + r() * 200].map(x => [x - 70, x + 70]) : [];
    sl.bm = []; for (let x = -20; x <= W + 20; x += 10) sl.bm.push(gaps.some(g => x > g[0] && x < g[1]) ? null : [x, mm(x)]);
    const put = []; let gl = 0, solid = 0;
    const gland = (b, st, below) => {
      put.push(b); const hc = [25, 30, 25, 24, 22][st] * (b.R < 26 ? .72 : 1), wc = [7.4, 6.2, 8.6, 9.6, 10][st], per = TAU * b.R * (1 + b.asp) / 2, n = Math.max(9, Math.round(per / wc)), out = [], inn = [];
      for (let i = 0; i < n; i++) {
        const t0 = i / n * TAU, t1 = (i + 1) / n * TAU, tm = (t0 + t1) / 2, A = at(b, t0), B = at(b, t1), C = at(b, t1, -hc), D = at(b, t0, -hc), o = at(b, tm), q = at(b, tm, -hc), an = Math.atan2(q[1] - o[1], q[0] - o[0]); out.push(A); inn.push(D); gl += st > 1 ? 1 : 0;
        const L = Math.hypot(q[0] - o[0], q[1] - o[1]), P = k => [mix(o[0], q[0], k), mix(o[1], q[1], k)], gob = st === 0 ? r() < .55 : st === 1 ? r() < .07 : r() < .03;
        const cell = { q: [A, B, C, D], c: st === 0 ? "#F0BFD3" : st === 1 ? "#D9A2C8" : r() < .5 ? "#E0A3C4" : "#D795BD" }; if (gob) { const m = P(.66); cell.g = [m[0], m[1], L * .3, wc * .5, an]; } sl.glands.push(cell);
        if (st === 0) { const z = P(.2); if (r() < .006) mitosis(P(.5)[0], P(.5)[1], 4.6, { basal: 1 }); else nuc("norm", z[0], z[1], 4.4, 2.9, an); }
        else if (st === 1) { if (r() < .02) { const z = P(.75); mitosis(z[0], z[1], 5, {}); } for (let k = 0; k < 2; k++) { const z = P(.2 + r() * .4); nuc("pen", z[0], z[1], 8 + r() * 2, 2.5 + r() * .5, an + (r() - .5) * .2, { ab: 1 }); } }
        else { if (r() < .022) { const z = P(.6); mitosis(z[0], z[1], 5.8, { inv: below }); } else { const z = P(.25 + r() * .4), e = 4.4 + r() * (1.6 + st * .7); nuc("aty", z[0], z[1], e * 1.25, e * .85, an + (r() - .5) * .9, { ab: 1 }); } if (st > 2 && r() < .5) { const z = P(.62 + r() * .2), e = 4 + r() * 2.4; nuc("aty", z[0], z[1], e, e * .8, r() * 3, { ab: 1 }); } }
      }
      sl.base.push({ p: out, c: "#E6B2CC", in: inn }); sl.nests.push(...(below ? [b] : []));
      if (st > 1) for (let i = 0; i < b.R / 3; i++) { const z = at(b, r() * TAU, -hc - r() * b.R * .5); if (inside(b, z[0], z[1], hc + 2)) nuc("apo", z[0], z[1], 2 + r() * 2.5, 2 + r() * 2.5, r() * 3); }
    };
    const free = (b, gap) => !put.some(q => Math.hypot(q.x - b.x, q.y - b.y) < (q.R * q.asp + b.R * b.asp) * .93 + gap);
    if (grade < 2) { const R = grade ? 47 : 39, sx = grade ? 112 : 104; for (let j = 0, y = 110; y < 725; y += sx * .87, j++) for (let x = 20 + (j % 2) * sx / 2; x < W + 30; x += sx) { const b = blob(r, x + (r() - .5) * 14, y + (r() - .5) * 14, R * (.88 + r() * .2), grade ? .07 : .025, 1 + r() * (grade ? .28 : .14)); if (free(b, grade ? -8 : 3)) gland(b, grade, false); } }
    else {
      const goal = [0, 0, .02, .2 + r() * .2, .66 + r() * .22][grade], nG = [0, 0, 74, 52, 20][grade];
      for (let i = 0, t = 0; i < nG && t < 3000; t++) { const b = blob(r, r() * W, 90 + r() * (H - 160), 30 + r() * 38, .13 + grade * .02, 1 + r() * .9); if (Math.abs(b.y - mm(b.x)) < 40 && !gaps.some(g => b.x > g[0] && b.x < g[1])) continue; if (!free(b, 10)) continue; gland(b, grade, b.y > mm(b.x)); i++; }
      for (let t = 0; t < 2500 && solid / (solid + gl + 1) < goal; t++) { const b = blob(r, r() * W, 80 + r() * (H - 130), 20 + r() * 40, .22, 1 + r()); if (!free(b, 6)) continue; put.push(b); b.solid = 1; if (b.y > mm(b.x)) sl.nests.push(b); sl.base.push({ p: ring(b, 40), c: "#E3ACC9" }); solid += fillNest(b, 14, .9 + (grade - 2) * .25, .02); }
      if (grade === 4) for (let i = 0; i < 160; i++) { const x = r() * W, y = 70 + r() * (H - 90); if (put.some(q => inside(q, x, y, -8))) continue; solid++; sl.cells.push({ x, y, w: 8, h: 7.2, a: r() * 3, c: "#DB9BC2", j: i }); atyp(x, y, 14, 1.2); }
    }
    for (let i = 0; i < 620; i++) { const x = r() * W, y = mm(x) + (r() - .5) * 34; if (gaps.some(g => x > g[0] - 10 && x < g[1] + 10)) continue; sl.bands.push({ x, y, l: 46 + r() * 50, a: (r() - .5) * .12, b: (r() - .5) * 5, w: 3 + r() * 3, c: r() < .5 ? "rgba(214,110,146,.5)" : "rgba(230,140,170,.5)" }); if (r() < .45) nuc("fib", x, y, 9, 1.7, (r() - .5) * .14); }
    stroma(() => 40, H + 20, .9, grade ? 150 : 210); vessels(x => mm(x) + 10, H, inv ? 5 : 7);
    /* keep stroma cells out of the glands */
    sl.nuc = sl.nuc.filter(n => !((n.k === "lym" || (n.k === "fib" && Math.abs(n.y - mm(n.x)) > 24)) && put.some(b => Math.hypot(n.x - b.x, n.y - b.y) < b.R * b.asp * 1.5 && inside(b, n.x, n.y, -2))));
    sl.info = { glandPct: inv ? Math.round(100 * gl / (gl + solid)) : 100, broken: inv, mit: sl.marks.length, tri: sl.marks.filter(m => m.k === "tri").length, nests: sl.nests.length };
  }
  return sl;
}

/* ---------- painter ---------- */
let TEX = null;
function texture() { if (TEX) return TEX; const c = cnv(256, 256), g = c.getContext("2d"), im = g.createImageData(256, 256); for (let i = 0, k = 0; i < 65536; i++, k += 4) { const x = i % 256, y = i >> 8, v = 236 + 19 * (noise(x / 3, y / 3, 3) * .5 + noise(x / 11, y / 11, 4) * .5); im.data[k] = v; im.data[k + 1] = v - 5; im.data[k + 2] = v - 1; im.data[k + 3] = 255; } g.putImageData(im, 0, 0); return TEX = c; }
const poly = (g, p) => { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); };
const HX = Array.from({ length: 6 }, (_, i) => [Math.cos(i * TAU / 6 + .5), Math.sin(i * TAU / 6 + .5)]);
function paint(g, sl, V, pw, ph) {
  const s = V.s, x0 = V.x - 70, y0 = V.y - 70, x1 = V.x + pw / s + 70, y1 = V.y + ph / s + 70, vis = (x, y, m = 0) => x > x0 - m && x < x1 + m && y > y0 - m && y < y1 + m, world = () => g.setTransform(s, 0, 0, s, -V.x * s, -V.y * s), fine = s > .75;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; g.fillStyle = "#FBF7F8"; g.fillRect(0, 0, pw, ph); world();
  /* stroma ground */
  if (sl.tissue === "squam") { const e = sl.base[0].p, h = e.length / 2, lo = e.slice(h); g.fillStyle = "#F7DDE6"; g.beginPath(); lo.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.lineTo(-40, H + 40); g.lineTo(W + 40, H + 40); g.closePath(); g.fill(); } else { g.fillStyle = "#F8E1E9"; g.fillRect(-40, 34, W + 80, H); }
  g.lineCap = "round";
  const strokes = a => { for (const f of a) { if (!vis(f.x, f.y, 60)) continue; const c = Math.cos(f.a), q = Math.sin(f.a); g.strokeStyle = f.c; g.lineWidth = f.w; g.beginPath(); g.moveTo(f.x - c * f.l / 2, f.y - q * f.l / 2); g.quadraticCurveTo(f.x - q * f.b, f.y + c * f.b, f.x + c * f.l / 2, f.y + q * f.l / 2); g.stroke(); } };
  strokes(sl.fib); strokes(sl.bands);
  for (const v of sl.ves) { if (!vis(v.b.x, v.b.y, 60)) continue; poly(g, v.p); g.fillStyle = "#FCF3F4"; g.fill(); g.strokeStyle = "#D98CAB"; g.lineWidth = 2.2; g.stroke(); }
  for (const q of sl.rbc) { if (!vis(q[0], q[1])) continue; g.fillStyle = "#E8806F"; g.beginPath(); g.arc(q[0], q[1], q[2], 0, TAU); g.fill(); if (fine) { g.fillStyle = "rgba(255,214,200,.55)"; g.beginPath(); g.arc(q[0], q[1], q[2] * .42, 0, TAU); g.fill(); } }
  for (const b of sl.base) { poly(g, b.p); g.fillStyle = b.c; g.fill(); if (b.in) { g.strokeStyle = "rgba(190,110,150,.7)"; g.lineWidth = 1; g.stroke(); poly(g, b.in); g.fillStyle = "#FBF6F8"; g.fill(); } }
  if (sl.tissue === "squam") for (const b of sl.nests) { poly(g, ring(b, 44)); g.fillStyle = "#E3ACC9"; g.fill(); }
  for (const c of sl.glands) { const q = c.q; if (!vis(q[0][0], q[0][1])) continue; poly(g, q); g.fillStyle = c.c; g.fill(); if (fine) { g.strokeStyle = "rgba(255,240,246,.75)"; g.lineWidth = .5; g.stroke(); } if (c.g) { g.fillStyle = "rgba(247,247,253,.94)"; g.beginPath(); g.ellipse(...c.g, 0, TAU); g.fill(); g.strokeStyle = "rgba(176,160,206,.6)"; g.lineWidth = .5; g.stroke(); } }
  g.lineWidth = .55; g.strokeStyle = "rgba(255,240,246,.8)";
  for (const c of sl.cells) { if (!vis(c.x, c.y)) continue; const ca = Math.cos(c.a), sa = Math.sin(c.a); g.fillStyle = c.c; g.beginPath(); for (let i = 0; i < 6; i++) { const k = 1.02 + ((c.j * 7 + i * 13) % 11) / 60, u = HX[i][0] * c.w * k, v = HX[i][1] * c.h * k, X = c.x + u * ca - v * sa, Y = c.y + u * sa + v * ca; i ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.closePath(); g.fill(); if (fine) g.stroke(); }
  for (const b of sl.pearls) { if (!vis(b.x, b.y, 60)) continue; for (let i = 6; i > 0; i--) { g.fillStyle = i % 2 ? "#E77F9C" : "#F2A6B8"; g.beginPath(); g.ellipse(b.x + (i % 3) * .8, b.y, b.pearl * i / 6, b.pearl * i / 6 * .9, i, 0, TAU); g.fill(); } }
  if (sl.bm && sl.tissue === "squam") { g.strokeStyle = "rgba(196,96,140,.85)"; g.lineWidth = 1.7; g.beginPath(); let on = 0; for (const q of sl.bm) { if (!q) { on = 0; continue; } on ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); on = 1; } g.stroke(); }
  /* nuclei */
  const F = 1 / (N * .42);
  for (const n of sl.nuc) {
    if (!vis(n.x, n.y)) continue; const c = Math.cos(n.rot), q = Math.sin(n.rot), a = n.rx * F * s, b = n.ry * F * s, X = (n.x - V.x) * s, Y = (n.y - V.y) * s;
    if (n.mit || n.apo) { world(); g.fillStyle = n.apo ? "#E98AA6" : "rgba(250,226,236,.92)"; g.beginPath(); g.arc(n.x, n.y, n.rx * (n.apo ? 1.05 : 1.25), 0, TAU); g.fill(); }
    g.setTransform(c * a, q * a, -q * b, c * b, X, Y); g.drawImage(n.im, -N / 2, -N / 2);
  }
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "multiply"; g.fillStyle = g.createPattern(texture(), "repeat"); g.fillRect(0, 0, pw, ph); g.globalCompositeOperation = "source-over";
}
function thumb(cv, tissue, grade, seed, x, y, s) { const sl = make(tissue, grade, seed); paint(cv.getContext("2d"), sl, { x, y, s }, cv.width, cv.height); return sl; }

/* ---------- text: standard pathology terms; compare with the lecturer's slides ---------- */
const DX = {
  squam: { name: "เยื่อบุ squamous", d: ["ปกติ", "Mild dysplasia", "Moderate dysplasia", "Severe dysplasia / CIS", "Squamous cell carcinoma"] },
  gland: { name: "เยื่อบุลำไส้ใหญ่", d: ["ปกติ", "Tubular adenoma", "Adenocarcinoma G1", "Adenocarcinoma G2", "Adenocarcinoma G3"] }
};
const LONG = { gland: ["เยื่อบุปกติ", "Adenoma ยังไม่ลุกลาม", "Adenocarcinoma, well differentiated", "Adenocarcinoma, moderately differentiated", "Adenocarcinoma, poorly differentiated"] };
function why(sl) {
  const i = sl.info, L = [];
  if (sl.tissue === "squam") {
    if (sl.grade === 0) L.push("เซลล์เรียงชั้นตามปกติ ชั้นฐานเล็กเข้ม ยิ่งขึ้นบนยิ่งแบน");
    else if (sl.grade < 4) L.push(`เซลล์ผิดปกติกินความหนา <b>${Math.round(i.frac * 100)}%</b> จากฐาน ${sl.grade === 1 ? "ไม่ถึง 1/3" : sl.grade === 2 ? "อยู่ระหว่าง 1/3 ถึง 2/3" : "เกิน 2/3"}`);
    if (sl.grade === 4) L.push(`basement membrane ขาด มีกลุ่มเซลล์ <b>${i.nests}</b> กลุ่มลงไปใน stroma จึงไม่ใช่ in situ แล้ว`); else L.push("basement membrane ยังครบตลอดแนว");
    if (i.mit) L.push(`mitosis ${i.mit} ตัว ${i.high ? `อยู่พ้นชั้นฐาน ${i.high} ตัว` : "อยู่ที่ชั้นฐานทั้งหมด"}${i.tri ? ` และเป็นแบบ 3 ขั้ว (atypical) ${i.tri} ตัว` : ""}`);
  } else {
    if (sl.grade === 0) L.push("ต่อมกลม เว้นระยะสม่ำเสมอ นิวเคลียสชิดฐาน มี goblet cell มาก");
    else if (sl.grade === 1) L.push("ต่อมเบียดกัน นิวเคลียสยาวเข้มเหมือนแท่งดินสอและซ้อนชั้น goblet cell ลดลง", "ทุกต่อมยังอยู่เหนือ muscularis mucosae จึงยังไม่ลุกลาม");
    else L.push(`ต่อมผิดปกติ ${i.nests} กลุ่มทะลุ muscularis mucosae ลงไป จึงเป็นมะเร็ง`, `เซลล์มะเร็งที่ยังสร้างต่อมได้ <b>${i.glandPct}%</b> ${sl.grade === 2 ? "มากกว่า 95%" : sl.grade === 3 ? "อยู่ในช่วง 50–95%" : "น้อยกว่า 50%"}`);
    if (i.mit) L.push(`mitosis ${i.mit} ตัว`);
  }
  return L;
}

/* ---------- the lab ---------- */
function mount(host, api) {
  let sl, over, V = { x: 0, y: 0, s: 1 }, fit = 1, mode = "free", tissue = "squam", grade = 0, show = false, focus = 0, need = true, raf = 0, dead = false, taps = [], ans = null, hits = 0, hunting = false, meas = null, seed = 1 + Math.floor(Math.random() * 9999);
  const st = Object.assign({ n: 0, ok: 0, by: {}, found: 0 }, api.load("micro"));
  host.innerHTML = `<div class="labg"><div class="scr" id="mscr"><canvas id="mc" tabindex="0" role="img" aria-label="สไลด์ชิ้นเนื้อจำลอง ลากเพื่อเลื่อน ใช้ล้อหรือสองนิ้วเพื่อซูม"></canvas><div class="hud tl"><div class="seg2" id="mobj">${[["4", 0], ["10", 1.5], ["40", 4.6]].map(([n, s]) => `<button data-s="${s}">${n}×</button>`).join("")}</div></div><canvas id="mmap" class="hud tr" width="170" height="108" aria-hidden="true"></canvas><div class="hud bl"><span id="mbar"></span></div><div class="hud bc" id="mtip" aria-live="polite" hidden></div></div>
  <div class="labp" id="mp"></div></div>`;
  const $ = q => host.querySelector(q), cv = $("#mc"), g = cv.getContext("2d"), scr = $("#mscr"), map = $("#mmap");
  let dpr = 1, cw = 0, ch = 0, mt = 0, C = null; const OV = innerWidth < 700 ? .9 : 1.25, moving = () => { mt = performance.now(); need = true; };
  const lim = () => { const w = cw / V.s, h = ch / V.s; V.x = w > W ? (W - w) / 2 : clamp(V.x, 0, W - w); V.y = h > H ? (H - h) / 2 : clamp(V.y, 0, H - h); };
  const zoomTo = (s, px = cw / 2, py = ch / 2) => { s = clamp(s, fit, 9); const wx = V.x + px / V.s, wy = V.y + py / V.s; V = { x: wx - px / s, y: wy - py / s, s }; lim(); need = true; };
  function size() { const b = scr.getBoundingClientRect(); if (!b.width) return; dpr = Math.min(2, devicePixelRatio || 1); cw = b.width; ch = Math.round(clamp(b.width * .66, 300, innerHeight * .64)); cv.style.height = ch + "px"; cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr); const f0 = fit; fit = Math.max(cw / W, ch / H); if (V.s <= f0 * 1.01 || V.s < fit) V.s = fit; lim(); need = true; }
  function load(t, gr, sd) {
    tissue = t; grade = gr; seed = sd; sl = make(t, gr, sd); over = cnv(Math.round(W * OV), Math.round(H * OV)); C = null; paint(over.getContext("2d"), sl, { x: 0, y: 0, s: OV }, over.width, over.height);
    const mg = map.getContext("2d"); mg.drawImage(over, 0, 0, map.width, map.height); map._b = mg.getImageData(0, 0, map.width, map.height); taps = []; hits = 0; meas = null; need = true;
  }
  function marks() {
    g.setTransform(dpr, 0, 0, dpr, 0, 0); const X = x => (x - V.x) * V.s, Y = y => (y - V.y) * V.s;
    const line = (p, c, w, d) => { g.strokeStyle = c; g.lineWidth = w; g.setLineDash(d || []); g.beginPath(); let on = 0; for (const q of p) { if (!q) { on = 0; continue; } on ? g.lineTo(X(q[0]), Y(q[1])) : g.moveTo(X(q[0]), Y(q[1])); on = 1; } g.stroke(); g.setLineDash([]); };
    const tag = (t, x, y, c) => { g.font = "600 13px Anuphan,sans-serif"; const w = g.measureText(t).width + 14; x = clamp(x, 6, cw - w - 6); y = clamp(y, 44, ch - 30); g.fillStyle = "rgba(20,14,32,.86)"; g.beginPath(); g.roundRect(x, y, w, 24, 7); g.fill(); g.fillStyle = c; g.textBaseline = "middle"; g.fillText(t, x + 7, y + 12.5); };
    if (show) {
      line(sl.bm, "#12B5C9", 3); const q = sl.bm.find(p => p && X(p[0]) > 20); if (q) tag(sl.tissue === "squam" ? "basement membrane" : "muscularis mucosae", X(q[0]), Y(q[1]) + 8, "#6FE3F0");
      if (sl.fl && sl.fl.length) { line(sl.fl, "#FFB020", 2.5, [8, 6]); const m = sl.fl.find(p => X(p[0]) > cw * .45); if (m) tag(`เซลล์ผิดปกติสูงถึงตรงนี้ ${Math.round(sl.f * 100)}%`, X(m[0]), Y(m[1]) - 32, "#FFCB66"); }
      for (const b of sl.nests) { const p = ring(b, 40, 5); p.push(p[0]); line(p, "#FF4D5E", 2.2); }
    }
    if (show || ans !== null) for (const m of sl.marks) { g.strokeStyle = "#1FAE5B"; g.lineWidth = 2.5; g.beginPath(); g.arc(X(m.x), Y(m.y), Math.max(8, 11 * V.s), 0, TAU); g.stroke(); }
    for (const t of taps) { g.strokeStyle = t.ok ? "#1FAE5B" : "#E0303F"; g.lineWidth = 3; g.beginPath(); g.arc(X(t.x), Y(t.y), Math.max(10, 13 * V.s), 0, TAU); g.stroke(); if (!t.ok) { g.beginPath(); g.moveTo(X(t.x) - 5, Y(t.y) - 5); g.lineTo(X(t.x) + 5, Y(t.y) + 5); g.moveTo(X(t.x) + 5, Y(t.y) - 5); g.lineTo(X(t.x) - 5, Y(t.y) + 5); g.stroke(); } }
    if (meas) { g.strokeStyle = "#FFD23F"; g.lineWidth = 2; const c = Math.cos(meas.rot) * meas.rx, s = Math.sin(meas.rot) * meas.rx; g.beginPath(); g.ellipse(X(meas.x), Y(meas.y), meas.rx * V.s + 3, meas.ry * V.s + 3, meas.rot, 0, TAU); g.moveTo(X(meas.x - c), Y(meas.y - s)); g.lineTo(X(meas.x + c), Y(meas.y + s)); g.stroke(); }
  }
  function frame() {
    if (dead) return; raf = requestAnimationFrame(frame); if (!need || !cw) return; need = false;
    /* drawing every nucleus takes tens of ms, so a picture a little larger than the view is kept and slid around; it is redrawn sharp once the hand stops */
    const Z = V.s * dpr, whole = Z <= OV * 1.08, vw = cv.width / Z, vh = cv.height / Z, hit = C && C.Z === Z && V.x >= C.x - .01 && V.y >= C.y - .01 && V.x + vw <= C.x + C.c.width / Z + .5 && V.y + vh <= C.y + C.c.height / Z + .5;
    if (!whole && !hit && performance.now() - mt > 110) { const mx = vw * .18, my = vh * .18, c = C && C.c.width === Math.round(cv.width * 1.36) && C.c.height === Math.round(cv.height * 1.36) ? C.c : cnv(Math.round(cv.width * 1.36), Math.round(cv.height * 1.36)); C = { c, Z, x: V.x - mx, y: V.y - my }; paint(c.getContext("2d"), sl, { x: C.x, y: C.y, s: Z }, c.width, c.height); } else if (!whole && !hit) need = true;
    const lay = (im, x, y, k) => g.drawImage(im, (x - V.x) * Z, (y - V.y) * Z, im.width * k, im.height * k); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingQuality = whole ? "high" : "low"; if (whole || !C || !hit && C.Z !== Z || need) { g.fillStyle = "#FBF7F8"; g.fillRect(0, 0, cv.width, cv.height); lay(over, 0, 0, Z / OV); } if (!whole && C) lay(C.c, C.x, C.y, Z / C.Z);
    marks(); cv.style.filter = Math.abs(focus) > .04 ? `blur(${(Math.abs(focus) * 3.2 * Math.min(1.6, V.s)).toFixed(2)}px)` : "";
    const mg = map.getContext("2d"), k = map.width / W; mg.putImageData(map._b, 0, 0); mg.strokeStyle = "#E0303F"; mg.lineWidth = 2; mg.strokeRect(V.x * k + 1, V.y * k + 1, Math.min(map.width - 2, cw / V.s * k - 2), Math.min(map.height - 2, ch / V.s * k - 2));
    const um = [500, 200, 100, 50, 20, 10].find(u => u * V.s < cw * .3) || 10; $("#mbar").innerHTML = `<i style="width:${um * V.s}px"></i>${um} µm`;
    host.querySelectorAll("#mobj button").forEach((b, i) => b.setAttribute("aria-pressed", String(i === (V.s < 1.1 ? 0 : V.s < 3 ? 1 : 2))));
  }
  let tipT = 0; const tip = (t, keep) => { const e = $("#mtip"); e.innerHTML = t; e.hidden = !t; clearTimeout(tipT); if (t && !keep) tipT = setTimeout(() => { if (!dead) { e.hidden = true; meas = null; need = true; } }, 4200); };
  function tap(px, py) {
    const x = V.x + px / V.s, y = V.y + py / V.s;
    if (hunting && ans === null) {
      const tol = Math.max(9, 15 / V.s), m = sl.marks.find(q => Math.hypot(q.x - x, q.y - y) < tol);
      if (m && m.got) return; if (m) { m.got = 1; hits++; taps.push({ x: m.x, y: m.y, ok: 1 }); tip({ meta: "ใช่ ระยะ metaphase โครโมโซมเรียงเป็นแถบ", ana: "ใช่ ระยะ anaphase แยกเป็น 2 แถบ", pro: "ใช่ กำลังเริ่มแบ่ง โครโมโซมเป็นกระจุก", tri: "ใช่ แบ่ง 3 ขั้ว เป็น atypical mitosis" }[m.k]); }
      else { if (V.s < 1.4) return tip("ซูมเข้าไปที่ 10× หรือ 40× ก่อน แล้วค่อยแตะ"); taps.push({ x, y, ok: 0 }); const n = near(x, y); tip(n && n.k === "apo" ? "ไม่ใช่ เป็นเซลล์ตาย (apoptotic body) ก้อนกลมเรียบ" : n && n.k === "lym" ? "ไม่ใช่ เป็น lymphocyte" : "ไม่ใช่ mitosis นิวเคลียสยังมีขอบ"); }
      need = true; panel(); return;
    }
    const n = near(x, y); if (!n || V.s < 1) return; meas = n; const d = 2 * Math.max(n.rx, n.ry), nm = { norm: "เซลล์เยื่อบุ", aty: "นิวเคลียสผิดปกติ", pen: "นิวเคลียสยาวเข้ม", lym: "lymphocyte", fib: "fibroblast", apo: "เซลล์ตาย", meta: "metaphase", ana: "anaphase", pro: "เริ่มแบ่งตัว", tri: "แบ่ง 3 ขั้ว" }[n.k];
    tip(`${mode === "case" && ans === null ? "นิวเคลียส" : nm} ยาว ${d.toFixed(1)} µm เทียบเม็ดเลือดแดง 7 µm`); need = true;
  }
  const near = (x, y) => { let b = null, bd = 14; for (const n of sl.nuc) { const d = Math.hypot(n.x - x, n.y - y); if (d < bd) { bd = d; b = n; } } return b; };

  const chips = (a, on, k) => `<div class="picks">${a.map((t, i) => `<button class="pk" data-${k}="${i}" aria-pressed="${on === i}">${t}</button>`).join("")}</div>`;
  function panel() {
    const p = $("#mp"), T = ["squam", "gland"], foot = `<label class="sl">ปรับโฟกัส<input type="range" id="mf" min="-1" max="1" step=".02" value="${focus}"></label>`;
    if (mode === "free") p.innerHTML = `<div class="fl">เนื้อเยื่อ${chips(T.map(t => DX[t].name), T.indexOf(tissue), "t")}</div><div class="fl">ระดับความผิดปกติ${`<div class="gradl">${DX[tissue].d.map((t, i) => `<button data-g="${i}" aria-pressed="${grade === i}">${t}</button>`).join("")}</div>`}</div>${foot}<div class="row"><button class="btn ${show ? "on" : ""}" data-a="show" aria-pressed="${show}">${show ? "ซ่อนป้าย" : "แสดงป้ายบอกจุด"}</button><button class="btn" data-a="new">ชิ้นใหม่</button></div>${show ? `<ul class="why">${why(sl).map(t => `<li>${t}</li>`).join("")}</ul>` : ""}<button class="btn pri" data-a="case">ลองวินิจฉัยเคสสุ่ม</button>`;
    else p.innerHTML = `<div class="casebar"><b>เคส ${st.n + (ans === null ? 1 : 0)}</b><span class="mut small">${DX[tissue].name}${st.n ? ` · ถูก ${st.ok} จาก ${st.n}` : ""}</span></div>
      ${ans === null ? `<button class="btn ${hunting ? "on" : ""}" data-a="hunt" aria-pressed="${hunting}">${hunting ? `กำลังหา mitosis พบ ${hits} ตัว` : "แตะหา mitosis"}</button>` : ""}
      <div class="opts" style="margin:0">${(LONG[tissue] || DX[tissue].d).map((t, i) => `<button class="opt ${ans === null ? "" : i === grade ? "right" : ans === i ? "wrong" : ""}" data-ans="${i}" ${ans === null ? "" : "disabled"}><span class="L">${"ABCDE"[i]}</span><span>${t}</span></button>`).join("")}</div>
      ${ans === null ? foot : `<div class="reveal" style="margin:0"><b>${ans === grade ? "ถูกแล้ว" : `คำตอบคือ ${"ABCDE"[grade]}`}</b><ul class="why">${why(sl).map(t => `<li>${t}</li>`).join("")}${sl.marks.length ? `<li>หา mitosis เจอ ${hits} จาก ${sl.marks.length} ตัว (วงเขียว)</li>` : ""}</ul></div><button class="btn pri" data-a="next">เคสต่อไป</button>`}
      <button class="btn ghost" data-a="free">กลับไปดูเทียบระดับ</button>`;
  }
  function newCase() { ans = null; show = false; hunting = false; focus = .35 * (Math.random() < .5 ? -1 : 1); const w = [0, 1, 2, 3, 4].map(i => 1 + 2 * ((st.by[i] || [0, 0])[0] - (st.by[i] || [0, 0])[1])), t = Math.random() * w.reduce((a, b) => a + b); let k = 0, a = w[0]; while (a < t && k < 4) a += w[++k]; load(Math.random() < .5 ? "squam" : "gland", k, 1 + Math.floor(Math.random() * 1e6)); V = { x: 0, y: 0, s: fit }; lim(); panel(); }
  const click = e => {
    const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
    if (d.s !== undefined) { const s = +d.s || fit; let px = cw / 2, py = ch / 2; if (V.s <= fit * 1.02 && s > fit && !hunting) { py = (sl.tissue === "squam" ? 500 - V.y : 640 - V.y) * V.s; const wx = V.x + px / V.s, wy = V.y + py / V.s; V = { x: wx - cw / 2 / s, y: wy - ch / 2 / s, s }; lim(); need = true; } else zoomTo(s, px, py); }
    else if (d.t) { load(["squam", "gland"][+d.t], grade, seed); panel(); } else if (d.g) { load(tissue, +d.g, seed); panel(); }
    else if (d.a === "show") { show = !show; need = true; panel(); } else if (d.a === "new") { load(tissue, grade, 1 + Math.floor(Math.random() * 1e6)); panel(); }
    else if (d.a === "case" || d.a === "next") { mode = "case"; newCase(); } else if (d.a === "free") { mode = "free"; ans = null; hunting = false; focus = 0; taps = []; load(tissue, grade, seed); panel(); }
    else if (d.a === "hunt") { hunting = !hunting; panel(); if (hunting) tip("แตะเซลล์ที่กำลังแบ่งตัว"); }
    else if (d.ans && ans === null) { ans = +d.ans; show = true; focus = 0; hunting = false; const ok = ans === grade; st.n++; if (ok) st.ok++; const q = st.by[grade] || [0, 0]; st.by[grade] = [q[0] + 1, q[1] + (ok ? 1 : 0)]; st.found += hits; api.save("micro", st); api.did("micro", ok); need = true; panel(); }
  };
  host.addEventListener("click", click); host.addEventListener("input", e => { if (e.target.id === "mf") { focus = +e.target.value; need = true; } });
  /* pan, pinch, wheel, keys */
  const P = new Map(); let mv = 0, pd = 0;
  cv.addEventListener("pointerdown", e => { cv.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.offsetX, e.offsetY]); if (P.size === 1) mv = 0; pd = 0; });
  cv.addEventListener("pointermove", e => { const o = P.get(e.pointerId); if (!o) return; const n = [e.offsetX, e.offsetY]; if (P.size === 1) { V.x -= (n[0] - o[0]) / V.s; V.y -= (n[1] - o[1]) / V.s; mv += Math.hypot(n[0] - o[0], n[1] - o[1]); lim(); moving(); } P.set(e.pointerId, n); if (P.size === 2) { const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pd) zoomTo(V.s * d / pd, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); pd = d; mv = 99; moving(); } });
  const up = e => { const o = P.get(e.pointerId); P.delete(e.pointerId); if (o && mv < 6 && e.type === "pointerup" && !P.size) tap(e.offsetX, e.offsetY); };
  cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
  cv.addEventListener("wheel", e => { e.preventDefault(); zoomTo(V.s * Math.exp(-e.deltaY * .0016), e.offsetX, e.offsetY); moving(); }, { passive: false });
  cv.addEventListener("keydown", e => { const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (k) { V.x += k[0] * 60 / V.s; V.y += k[1] * 60 / V.s; lim(); moving(); e.preventDefault(); } else if (e.key === "+" || e.key === "=") zoomTo(V.s * 1.3); else if (e.key === "-") zoomTo(V.s / 1.3); });
  const ro = new ResizeObserver(size); ro.observe(scr); load("squam", 0, seed); size(); panel(); frame();
  return { destroy() { dead = true; cancelAnimationFrame(raf); clearTimeout(tipT); ro.disconnect(); }, dbg: { load, zoom: (s, x, y, mov) => { V = { x, y, s }; lim(); need = true; if (mov) moving(); }, get sl() { return sl; }, get V() { return V; }, newCase: () => { mode = "case"; newCase(); } } };
}
/* a bare slide viewer for other labs: drag, wheel or pinch, objective buttons; marks(true) shows the answer lines */
function view(box, sl) {
  box.innerHTML = `<canvas tabindex="0" role="img" aria-label="สไลด์ชิ้นเนื้อจำลอง ลากเพื่อเลื่อน ใช้ล้อหรือสองนิ้วเพื่อซูม"></canvas><div class="hud tl"><div class="seg2">${[["4", 0], ["10", 1.5], ["40", 4.6]].map(([n, s]) => `<button data-z="${s}">${n}×</button>`).join("")}</div></div>`;
  const cv = box.firstChild, g = cv.getContext("2d"), OV = innerWidth < 700 ? .9 : 1.25, over = cnv(Math.round(W * OV), Math.round(H * OV)); paint(over.getContext("2d"), sl, { x: 0, y: 0, s: OV }, over.width, over.height);
  let V = { x: 0, y: 0, s: 0 }, fit = 1, dpr = 1, cw = 0, ch = 0, C = null, mt = 0, need = true, show = false, dead = false, raf = 0, pd = 0; const P = new Map();
  const lim = () => { V.x = clamp(V.x, 0, Math.max(0, W - cw / V.s)); V.y = clamp(V.y, 0, Math.max(0, H - ch / V.s)); }, moved = () => { mt = performance.now(); need = true; };
  const zoom = (s, px = cw / 2, py = ch / 2) => { s = clamp(s, fit, 9); const wx = V.x + px / V.s, wy = V.y + py / V.s; V = { x: wx - px / s, y: wy - py / s, s }; lim(); need = true; };
  const size = () => { const w = box.clientWidth; if (!w) return; dpr = Math.min(2, devicePixelRatio || 1); cw = w; ch = Math.round(clamp(w * .66, 260, innerHeight * .64)); cv.style.height = ch + "px"; cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr); const f0 = fit; fit = Math.max(cw / W, ch / H); if (V.s <= f0 * 1.01 || V.s < fit) V.s = fit; C = null; lim(); need = true; };
  const frame = () => {
    if (dead) return; raf = requestAnimationFrame(frame); if (!need || !cw) return; need = false; const Z = V.s * dpr, whole = Z <= OV * 1.08, same = C && C.Z === Z && C.x === V.x && C.y === V.y;
    if (!whole && !same) { if (performance.now() - mt > 110) { const c = C ? C.c : cnv(cv.width, cv.height); C = { c, Z, x: V.x, y: V.y }; paint(c.getContext("2d"), sl, { x: V.x, y: V.y, s: Z }, cv.width, cv.height); } else need = true; }
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = "#FBF7F8"; g.fillRect(0, 0, cv.width, cv.height); const lay = (im, x, y, k) => g.drawImage(im, (x - V.x) * Z, (y - V.y) * Z, im.width * k, im.height * k); lay(over, 0, 0, Z / OV); if (!whole && C) lay(C.c, C.x, C.y, Z / C.Z);
    if (show) { g.setTransform(dpr, 0, 0, dpr, 0, 0); const line = (p, c, w, d) => { g.strokeStyle = c; g.lineWidth = w; g.setLineDash(d || []); g.beginPath(); let on = 0; for (const q of p) { if (!q) { on = 0; continue; } const X = (q[0] - V.x) * V.s, Y = (q[1] - V.y) * V.s; on ? g.lineTo(X, Y) : g.moveTo(X, Y); on = 1; } g.stroke(); g.setLineDash([]); }; line(sl.bm, "#12B5C9", 3); if (sl.fl && sl.fl.length) line(sl.fl, "#FFB020", 2.5, [8, 6]); for (const b of sl.nests) { const p = ring(b, 40, 5); p.push(p[0]); line(p, "#FF4D5E", 2.2); } }
    box.querySelectorAll("[data-z]").forEach((b, i) => b.setAttribute("aria-pressed", String(i === (V.s < 1.1 ? 0 : V.s < 3 ? 1 : 2))));
  };
  const click = e => { const b = e.target.closest("[data-z]"); if (!b) return; const s = +b.dataset.z || fit; if (V.s <= fit * 1.02 && s > fit) { V = { x: W / 2 - cw / 2 / s, y: (sl.tissue === "squam" ? 500 : 640) - ch / 2 / s, s }; lim(); need = true; } else zoom(s); }; box.addEventListener("click", click);
  cv.addEventListener("pointerdown", e => { cv.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.offsetX, e.offsetY]); pd = 0; });
  cv.addEventListener("pointermove", e => { const o = P.get(e.pointerId); if (!o) return; const n = [e.offsetX, e.offsetY]; if (P.size === 1) { V.x -= (n[0] - o[0]) / V.s; V.y -= (n[1] - o[1]) / V.s; lim(); moved(); } P.set(e.pointerId, n); if (P.size === 2) { const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pd) zoom(V.s * d / pd, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); pd = d; moved(); } });
  const up = e => P.delete(e.pointerId); cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
  cv.addEventListener("wheel", e => { e.preventDefault(); zoom(V.s * Math.exp(-e.deltaY * .0016), e.offsetX, e.offsetY); moved(); }, { passive: false });
  cv.addEventListener("keydown", e => { const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (k) { V.x += k[0] * 60 / V.s; V.y += k[1] * 60 / V.s; lim(); moved(); e.preventDefault(); } else if (e.key === "+" || e.key === "=") zoom(V.s * 1.3); else if (e.key === "-") zoom(V.s / 1.3); });
  const ro = new ResizeObserver(() => { if (box.clientWidth !== cw) size(); }); ro.observe(box); size(); frame();
  return { marks(on) { show = on; need = true; }, destroy() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); box.removeEventListener("click", click); } };
}
(window.NeoLab = window.NeoLab || {}).micro = { mount, thumb, make, why, view, sprites, DX, LONG };
})();
