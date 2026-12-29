/* คัทซีนเปิดบล็อก: about 36 seconds, drawn live in 3D with a synthesised score. NeoIntro(api) returns a promise that ends when it closes.
   NeoCine(api, o) is the shared player (gate, captions, sound, skip, title); hunt.js uses it too. */
(() => {
"use strict";
const CAPS = [[.8, 4.9, "ทุกอย่างเริ่มจาก", "ตัวอักษรเดียวที่ผิดไป"], [6, 10.2, "เซลล์หนึ่งตัว", "หยุดฟังคำสั่ง"], [11.2, 15.6, "แบ่ง แล้วแบ่งอีก", "ไม่มีใครบอกให้หยุด"], [16.6, 20.6, "กำแพงสุดท้าย", "ถูกเจาะ"], [21.8, 26.6, "จากตรงนี้", "ไปได้ทั่วร่างกาย"]];
const NAME = 28;

function synth(ac) {
  const out = ac.createGain(), cmp = ac.createDynamicsCompressor(); out.gain.value = .75; out.connect(cmp).connect(ac.destination); const t0 = ac.currentTime + .08;
  const len = ac.sampleRate * 2.6, ir = ac.createBuffer(2, len, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); } const rev = ac.createConvolver(); rev.buffer = ir; const rg = ac.createGain(); rg.gain.value = .32; rev.connect(rg).connect(out);
  const nz = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), nd = nz.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  const tone = (t, f, d, v, type = "sine", f2 = 0, wet = true) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t0 + t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + t + d); g.gain.setValueAtTime(.0001, t0 + t); g.gain.exponentialRampToValueAtTime(v, t0 + t + Math.min(.02, d / 4)); g.gain.exponentialRampToValueAtTime(.0001, t0 + t + d); o.connect(g); g.connect(out); if (wet) g.connect(rev); o.start(t0 + t); o.stop(t0 + t + d + .05); };
  const pad = (t, d, fs, v, c0, c1) => { const l = ac.createBiquadFilter(), g = ac.createGain(); l.type = "lowpass"; l.Q.value = 3; l.frequency.setValueAtTime(c0, t0 + t); l.frequency.linearRampToValueAtTime(c1, t0 + t + d); g.gain.setValueAtTime(.0001, t0 + t); g.gain.linearRampToValueAtTime(v, t0 + t + Math.min(2.5, d / 3)); g.gain.linearRampToValueAtTime(.0001, t0 + t + d); l.connect(g); g.connect(out); g.connect(rev); for (const f of fs) for (const k of [.997, 1.004]) { const o = ac.createOscillator(); o.type = "sawtooth"; o.frequency.value = f * k; o.connect(l); o.start(t0 + t); o.stop(t0 + t + d + .1); } };
  const wind = (t, d, f0, f1, v) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nz; s.loop = true; b.type = "bandpass"; b.Q.value = 1.1; b.frequency.setValueAtTime(f0, t0 + t); b.frequency.exponentialRampToValueAtTime(f1, t0 + t + d); g.gain.setValueAtTime(.0001, t0 + t); g.gain.exponentialRampToValueAtTime(v, t0 + t + d * .75); g.gain.exponentialRampToValueAtTime(.0001, t0 + t + d); s.connect(b).connect(g); g.connect(out); g.connect(rev); s.start(t0 + t); s.stop(t0 + t + d + .1); };
  const boom = (t, v) => { tone(t, 110, 1.6, v, "sine", 28); wind(t, .5, 900, 120, v * .4); }, heart = (t, v) => { tone(t, 72, .2, v, "sine", 38, false); tone(t + .2, 62, .22, v * .7, "sine", 34, false); };
  const pl = (t, f, v = .16) => { tone(t, f, 1.7, v, "triangle"); tone(t, f * 2.01, .5, v * .3, "sine"); }; /* koto-like pluck */
  return { out, tone, pad, wind, boom, heart, pl };
}
function score(ac, { tone, pad, wind, boom, heart, pl }) {
  const S = /* D in-sen scale */ [293.66, 311.13, 392, 440, 523.25, 587.33, 622.25, 783.99];
  pad(0, 11, [73.4, 110], .05, 180, 420); [[.9, 0], [1.7, 2], [2.5, 3], [3.6, 1]].forEach(([t, i]) => pl(t, S[i])); tone(4.15, 1244, .9, .1, "square", 1180); boom(4.15, .35);
  pad(10, 12, [73.4, 87.3, 110], .055, 260, 900); [6.3, 7.2, 8.4, 9.3].forEach((t, i) => pl(t, S[[3, 4, 1, 0][i]], .12)); heart(7.6, .5); heart(8.8, .55); heart(10, .6);
  for (let i = 0, t = 11; t < 16; i++) { heart(t, .5 + i * .03); pl(t + .2, S[[0, 2, 3, 5, 4, 6, 7, 5][i % 8]], .1 + i * .008); t += Math.max(.32, .9 - i * .07); }
  wind(14.4, 2.2, 200, 3800, .22); boom(17.9, .7); wind(17.9, 3, 1600, 180, .16);
  pad(20.6, 7.4, [73.4, 146.8, 155.6], .06, 500, 2600); for (let i = 0; i < 26; i++) tone(21 + i * .23, 55, .14, .34, "sine", 40, false); wind(20.8, 6.9, 300, 5200, .3);
  boom(NAME + 1.9, 1); [146.8, 220, 293.7, 440, 587.3].forEach((f, i) => { tone(NAME + 1.9 + i * .03, f, 5, .11, "triangle"); }); pad(NAME + 1.9, 6.4, [73.4, 146.8, 220, 293.7], .06, 2600, 500); [[2.7, 5], [3.05, 4], [3.4, 3], [3.75, 5], [4.5, 7]].forEach(([t, i]) => pl(NAME + t, S[i], .15));
}

  function introScene(E, G) {
    const W = G.world(E), { sm, mix, clamp, along, v3 } = G, r = G.rng(7), B = E.batch(3200, 1), H = E.batch(700, 2), D = W.C;
    /* letters: sample the word from a 2D canvas */
    const tc = document.createElement("canvas"); tc.width = 620; tc.height = 110; const g = tc.getContext("2d"); g.font = "700 98px Inter,Arial,sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#fff"; g.fillText("NEOPLASIA", 310, 58); const im = g.getImageData(0, 0, 620, 110).data, L = [];
    for (let y = 2; y < 110; y += 5.2) for (let x = 2; x < 620; x += 5.2) if (im[((y | 0) * 620 + (x | 0)) * 4 + 3] > 120) { const a = r() * 6.28, u = r() * 2 - 1, q = Math.sqrt(1 - u * u), d = 14 + r() * 26; L.push([(x - 310) * .036, (58 - y) * .036, 0, Math.cos(a) * q * d, u * d * .7, Math.sin(a) * q * d, r(), r()]); }
    const sheet = []; for (let x = -26; x <= 26; x += 2) for (let z = -26; z <= 26; z += 1.75) { const j = Math.round((z + 26) / 1.75) % 2; sheet.push([x + j, z, r(), Math.hypot(x + j, z)]); } sheet.sort((a, b) => a[3] - b[3]);
    const mass = Array.from({ length: 420 }, (_, i) => { const d = Math.cbrt(i) * .98, a = i * 2.39996, u = 1 - 2 * ((i * .7548777 + .5) % 1), q = Math.sqrt(1 - u * u); return [Math.cos(a) * q * d, Math.abs(u) * d * .85, Math.sin(a) * q * d, r()]; });
    const dust = Array.from({ length: 260 }, () => [(r() - .5) * 40, (r() - .5) * 26, (r() - .5) * 40, r()]);
    const motes = (t, c, cx, cy, cz) => { for (const d of dust) B.add(cx + d[0] + Math.sin(t * .3 + d[3] * 9) * .8, cy + d[1] + Math.cos(t * .24 + d[3] * 7) * .8, cz + d[2], .035 + d[3] * .03, c, 4, 0, 1, .2 + d[3]); };
    const BASE = [[.30, .75, 1], [.56, .52, 1], [.30, .95, .78], [.78, .62, 1]];
    return (t, tm) => {
      E.t = tm; B.clear(); H.clear(); let P = { bloom: 1, vig: .85, ab: .05, fade: 1 };
      const asp = E.w / E.h, nar = asp < .8 ? 1.5 : asp < 1.2 ? 1.2 : 1;
      if (t < 5.6) { /* DNA: one letter goes wrong */
        E.fog = [.012, .016, .05]; E.fogd = .05; const hit = sm(4.05, 4.3, t), rot = tm * .35;
        for (let i = -46; i < 46; i++) { const y = i * .42, a = i * .36 + rot, bad = i === 3, x = Math.cos(a) * 2.3, z = Math.sin(a) * 2.3, k = ((i % 4) + 4) % 4; const dm = 1 - hit * .72; let c1 = BASE[k].map(q => q * dm), c2 = BASE[(k + 2) % 4].map(q => q * dm), gl = .35 * dm; if (bad) { c1 = c2 = v3.mix(BASE[k], [1, .16, .07], hit); gl = .35; gl += hit * (.9 + Math.sin(tm * 22) * .3); }
          H.add(x, y, z, .34, [.42, .56, .95], 3, 0, 1, .12); H.add(-x, y, -z, .34, [.42, .56, .95], 3, 0, 1, .12); const j = bad ? hit * .35 * Math.sin(tm * 31) : 0;
          B.add(x * .5, y + j, z * .5, .13, c1, 3, 0, 1, gl, Math.cos(a), 0, Math.sin(a), 1.05, .13); B.add(-x * .5, y - j, -z * .5, .13, c2, 3, 0, 1, gl, Math.cos(a), 0, Math.sin(a), 1.05, .13); }
        if (hit > 0) for (let i = 0; i < 60; i++) { const a = i * 2.4, u = 1 - 2 * ((i * .7549) % 1), q = Math.sqrt(1 - u * u), d = (t - 4.1) * (3 + (i % 7)); B.add(Math.cos(a) * q * d, 1.26 + u * d, Math.sin(a) * q * d, .05 * (1 - sm(4.6, 5.6, t)), [1, .5, .2], 4, 0, 1, 1.4); }
        motes(tm, [.3, .45, .9], 0, 0, 0); const e = along([[0, 6, 9, 13], [2.6, 5, 3, 9], [4.1, 2.2, 1.6, 6.4], [5.6, .3, 1.26, 1.2]], t); E.cam(e.map((x, i) => i === 1 ? x : x * nar), [0, mix(1.8, 1.26, sm(0, 4, t)), 0], 42, .25 - t * .05); P.fade = sm(0, 1.4, t); P.flash = sm(5.15, 5.6, t); P.ab = .04 + hit * .12 * (1 - sm(4.2, 4.7, t));
      } else if (t < 16) { /* a calm sheet, one cell stops listening, then multiplies */
        E.fog = [.018, .02, .055]; E.fogd = .028; const wake = sm(7.4, 8, t), gen = clamp((t - 10.9) / .62, 0, 8.6), n = t < 10.9 ? 1 : Math.min(420, Math.pow(2, gen)), rad = Math.cbrt(n) * .98, beat = Math.pow(Math.max(0, Math.sin(tm * mix(5.2, 10, sm(11, 15.5, t)))), 6);
        for (const c of sheet) { const d = c[3]; if (d < 1.4) continue; const push = rad > 1.2 ? Math.max(0, rad + .7 - d) : 0, k = d > .01 ? (d + push) / d : 1, w = .16 * Math.sin(tm * .9 + c[0] * .4 + c[1] * .3), fear = wake * sm(7, 1, d) * .3; if (d + push > 30) continue; B.add(c[0] * k, w - push * .1, c[1] * k, .98, v3.mix(c[2] > .5 ? D.epi : D.epi2, [.6, .36, .5], fear), 0, c[2], 1, .05); }
        for (let i = 0; i < Math.ceil(n); i++) { const m = mass[i], g = Math.min(1, n - i + .15), s = 1 + (i ? .05 : .12) * beat; H.add(m[0], m[1] + .1, m[2], (.94 + m[3] * .2) * (i ? 1 : 1.18) * g * s, i ? (m[3] > .5 ? D.tum : D.tum2) : v3.mix(D.epi, D.tum, wake), i || wake > .5 ? 2 : 0, m[3], 1, .1 + wake * (.22 + beat * .5)); }
        motes(tm, [.35, .4, .85], 0, 5, 0); const e = along([[5.6, .6, 2.6, 2.2], [7.6, 3, 11, 9], [10.6, 1.6, 7.4, 5], [13, 9, 7, 13], [16, -13, 9, 19]], t); E.cam(e.map((x, i) => i === 1 ? x : x * nar), [0, mix(.2, 3, sm(11.5, 16, t)), 0], 44, Math.sin(t * .3) * .05); P.flash = 1 - sm(5.6, 6.1, t); P.ab = .04 + beat * .1 * wake; P.fade = 1 - sm(15.7, 16, t);
      } else if (t < NAME) { /* through the wall, then down the river */
        E.fog = [.022, .014, .05]; E.fogd = .03;
        if (t < 21) { const wt = mix(.05, 1.55, sm(16.8, 21, t)), p = W.lead(wt), e = along([[16, 9, -3, 17], [18, 5, -2.2, 9], [19.6, 4.5, -5.2, 7.5], [21, 3.4, -7.4, 4.6]], t), hit = sm(17.7, 17.95, t) * (1 - sm(17.95, 18.6, t)); E.cam([e[0] + hit * Math.sin(tm * 60) * .25, e[1] + hit * Math.cos(tm * 53) * .2, e[2] * nar], [p[0], p[1] - .4, p[2]], 44, .04); E.begin(); W.draw(wt, tm); motes(tm, [.9, .55, .4], 0, -4, 0); B.draw(); P.fade = sm(16, 16.5, t); P.flash = sm(20.75, 21, t) * .8; P.ab = .05 + hit * .5; E.end(P); return; }
        const x = mix(2, 74, Math.pow((t - 21) / (NAME - 21), 1.7)), sway = Math.sin(t * 1.3) * .7, q = [x + 7.5, -10 + Math.sin(t * 1.9) * .5, -3 + sway * .4]; E.fog = [.10, .012, .03]; E.fogd = .045; E.cam([x, -10 + Math.cos(t * 1.1) * .8, -3 + sway], [x + 9, -10.1, -3 + sway * .3], 62, Math.sin(t * .8) * .22); E.begin(); W.B.n = 0; W.draw(0, tm * 1.0, { full: 1, tumour: 0 });
        for (let i = 0; i < 5; i++) H.add(q[0] + i * 1.3 - (i ? .6 : 0), q[1] + Math.sin(i * 2.4 + t) * (i ? 1.1 : 0), q[2] + Math.cos(i * 2.1 + t * .7) * (i ? 1.1 : 0), i ? .7 : 1, i % 2 ? D.tum2 : D.tum, 2, i / 5, 1, .5); H.draw(); P.flash = (1 - sm(21, 21.5, t)) * .8 + sm(NAME - .5, NAME, t); P.streak = .12 + .26 * sm(23, NAME, t); P.bloom = .9; E.end(P); return;
      } else { /* every cell finds its letter */
        E.fog = [.022, .014, .05]; E.fogd = .008; const u = t - NAME, hit = u - 1.9, z = Math.max(26, 31 / asp);
        for (const l of L) { const k = sm(l[6] * .7, 1.2 + l[6] * .7, u), s = 1 - k, a = s * 5, x = l[0] + l[3] * s, y = l[1] + l[4] * s, zz = l[5] * s, ca = Math.cos(a), sa = Math.sin(a), sh = hit > 0 ? Math.exp(-hit * 2.6) * Math.sin(hit * 14 - Math.abs(l[0]) * .7) * .4 : 0, wv = hit > 0 ? Math.exp(-Math.pow((l[0] + 12 - ((hit * 7) % 34)) / 1.4, 2)) : 0; B.add(x * ca - zz * sa, y + 1.6 + sh, x * sa + zz * ca, .118 * (1 + .1 * Math.sin(tm * 2 + l[7] * 9)), l[7] > .5 ? [1, .56, .34] : [1, .36, .46], 3, l[7], 1, .55 + wv * 1.6 + (hit > 0 ? Math.exp(-hit * 2) * 1.8 : 0)); }
        motes(tm, [.6, .5, 1], 0, 0, -4); E.cam([Math.sin(tm * .3) * 1.4, 1.2 + Math.cos(tm * .24) * .5, z - Math.min(u, 8) * .12], [0, .6, 0], 42); P.flash = Math.max(1 - sm(0, .45, u), hit > 0 ? Math.exp(-hit * 4) * .75 : 0); P.ab = .04 + (hit > 0 ? Math.exp(-hit * 3) * .5 : 0);
      }
      E.begin(); B.draw(); H.draw(); E.end(P);
    };
  }
window.NeoCine = (api, o) => new Promise(done => {
  const G = window.NeoGL, el = document.createElement("div"); el.className = "cine"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", o.label);
  el.innerHTML = `<canvas></canvas><div class="bar t"></div><div class="bar b"></div><div class="cap" aria-live="polite"></div><div class="ttl"><h2>${o.title[0]}</h2><p>${o.title[1]}</p><div class="cat">${api.neko("wow", 118)}</div><button class="btn go">${o.title[2]}</button></div><div class="ctl"><button class="snd" aria-pressed="true">ปิดเสียง</button><button class="skip">ข้าม</button></div><div class="gate"><div><small>${o.gate[0]}</small><h2>${o.gate[1]}</h2><p>${o.gate[2]}</p><div><button class="btn play">เล่นคัทซีน</button><button class="btn no">ข้ามไปก่อน</button></div></div></div>`;
  document.body.append(el); const $ = q => el.querySelector(q), cv = $("canvas"), prev = document.activeElement; document.documentElement.style.overflow = "hidden";
  let E = null, ac = null, out = null, raf = 0, start = 0, over = false, still = matchMedia("(prefers-reduced-motion: reduce)").matches, sc = null, cur = -1;
  const close = () => { if (over) return; over = true; cancelAnimationFrame(raf); removeEventListener("resize", size); removeEventListener("keydown", key, true); el.classList.add("out"); if (ac) { try { out.gain.setTargetAtTime(0, ac.currentTime, .12); } catch (e) {} setTimeout(() => ac.close(), 700); } setTimeout(() => { if (E) E.free(); el.remove(); document.documentElement.style.overflow = ""; if (prev && prev.focus) prev.focus(); done(); }, 520); };
  const key = e => { if (e.key === "Escape") { e.stopPropagation(); close(); } else if (e.key === "Tab") { const f = [...el.querySelectorAll("button")].filter(b => b.offsetParent && getComputedStyle(b).visibility !== "hidden"); if (!f.length) return; const i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus(); } };
  const size = () => { if (E) E.resize(innerWidth, innerHeight); };
  $(".skip").onclick = close; $(".no").onclick = close; $(".go").onclick = close; addEventListener("keydown", key, true); addEventListener("resize", size);
  $(".snd").onclick = e => { const on = e.currentTarget.getAttribute("aria-pressed") !== "true"; e.currentTarget.setAttribute("aria-pressed", String(on)); e.currentTarget.textContent = on ? "ปิดเสียง" : "เปิดเสียง"; if (out) out.gain.setTargetAtTime(on ? .75 : 0, ac.currentTime, .05); };

  function build() { E = G(cv, { maxPx: 1.7e6 }); if (!E) return false; size(); sc = o.build(E, G); return true; }
  function hud(t) { const i = o.caps.findIndex(c => t >= c[0] && t < c[1]); if (i !== cur) { cur = i; $(".cap").innerHTML = i < 0 ? "" : `<span>${o.caps[i][2]}</span><b>${o.caps[i][3]}</b>`; } el.classList.toggle("fin", t > o.name + (o.fin || 2.5)); }
  const frame = ms => { if (over) return; raf = requestAnimationFrame(frame); const t = ac ? Math.max(0, ac.currentTime - start) : (ms - start) / 1000; sc(Math.min(t, o.name + 600), ms / 1000 % 1000); hud(t); };
  $(".play").onclick = () => {
    el.classList.add("on"); let ok = false; try { ok = build(); } catch (e) { console.error(e); } if (!ok) return close();
    if (still) { hud(o.name + 4); sc(o.name + 5, 3); $(".go").focus(); return; }
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); const syn = synth(ac); out = syn.out; o.score(ac, syn); start = ac.currentTime + .08; } catch (e) { ac = null; start = performance.now(); }
    /* if the audio clock does not move (blocked), fall back to the page clock */
    const c0 = ac && ac.currentTime; setTimeout(() => { if (ac && ac.currentTime === c0 && !over) { const a = ac; ac = null; start = performance.now(); a.close(); } }, 900);
    $(".skip").focus(); raf = requestAnimationFrame(frame);
  };
  requestAnimationFrame(() => { el.classList.add("in"); $(".play").focus(); });
  window.__cine = { at(t, tm) { if (!E) { el.classList.add("on"); build(); } cancelAnimationFrame(raf); over = false; sc(t, tm === undefined ? t : tm); hud(t); }, close };
});
window.NeoIntro = api => window.NeoCine(api, { label: "คัทซีนเปิดบล็อก Neoplasia", gate: ["บล็อกใหม่มาแล้ว", "Neoplasia", "คัทซีนสั้น 30 วินาที มีเสียง"], title: ["NEOPLASIA", "388-141 · บล็อกใหม่ของเนโกะเซนเซ", "เริ่มบล็อกนี้"], caps: CAPS, name: NAME, score, build: introScene });
})();
