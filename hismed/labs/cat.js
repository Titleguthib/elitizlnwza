/* Neko-sensei as a puppet: takes the site's own cat drawing (with whatever it is wearing), and lets it blink, talk and wave.
   NeoCat.rig(svg) -> { pose(o), idle(t, level) } ; NeoCat.lines() -> voice data ; NeoCat.say(id) -> { audio, level(), stop() } */
(() => {
"use strict";
const NS = "http://www.w3.org/2000/svg", mk = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); return e; };
const d = e => e.getAttribute("d") || "", clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

function rig(svg) {
  const kids = [...svg.children], paw = x => kids.find(e => e.tagName === "g" && e.firstElementChild && e.firstElementChild.tagName === "rect" && e.firstElementChild.getAttribute("x") === x && e.firstElementChild.getAttribute("height") === "34");
  const L = paw("14"), R = paw("86"), a = kids.findIndex(e => d(e).startsWith("M30 40 L28 10")), b = kids.findIndex(e => d(e).startsWith("M34 84"));
  const wrap = els => { const g = mk("g", {}); svg.insertBefore(g, els[0]); g.append(...els); return g; };
  const headEls = kids.slice(a, b).filter(e => e !== L), tail = wrap(kids.filter(e => d(e).startsWith("M90 116"))), head = wrap(headEls);
  for (const p of [L, R]) if (p) p.removeAttribute("class"); if (L) svg.insertBefore(L, head); svg.style.overflow = "visible";
  const balls = headEls.filter(e => e.tagName === "circle" && ["4.5", "1.5"].includes(e.getAttribute("r")) && +e.getAttribute("cy") < 56 && +e.getAttribute("cy") > 53), ink = balls[0] ? balls[0].getAttribute("fill") : "#2B2622";
  const open = mk("g", {}), shut = mk("path", { d: "M41 57 q6 -8 12 0 M67 57 q6 -8 12 0", fill: "none", stroke: ink, "stroke-width": 3, "stroke-linecap": "round" }), shine = mk("g", { fill: "#fff" });
  if (balls[0]) { head.insertBefore(open, balls[0]); open.append(...balls); open.after(shut); shine.append(mk("circle", { cx: 45, cy: 57, r: .9 }), mk("circle", { cx: 71, cy: 57, r: .9 })); open.append(shine); }
  const lip = headEls.find(e => d(e).startsWith("M54 67")), masked = headEls.some(e => e.getAttribute("fill") === "#DDEFF1"), mouth = mk("g", {});
  if (lip) { mouth.append(mk("path", { d: "M53 66.5 Q60 64.5 67 66.5 Q68 79 60 79.5 Q52 79 53 66.5Z", fill: "#7A2338", stroke: ink, "stroke-width": 2, "stroke-linejoin": "round" }), mk("ellipse", { cx: 60, cy: 75.6, rx: 4.2, ry: 2.7, fill: "#F28AA0" })); lip.after(mouth); }
  const T = (e, s) => e && e.setAttribute("transform", s);
  const pose = o => {
    const m = masked ? 0 : clamp(o.mouth || 0), bl = clamp(o.blink || 0), big = o.big || 1;
    T(head, `translate(${o.lx || 0} ${o.ly || 0}) rotate(${o.tilt || 0} 60 86)`); T(tail, `rotate(${o.tail || 0} 90 116)`);
    open.style.display = o.happy ? "none" : ""; shut.style.display = o.happy ? "" : "none"; T(open, `translate(60 55) scale(${big} ${big * Math.max(.08, 1 - bl)}) translate(-60 -55)`);
    if (lip) { lip.style.display = m > .06 ? "none" : ""; mouth.style.display = m > .06 ? "" : "none"; T(mouth, `translate(60 66) scale(${.8 + m * .3} ${.22 + m * .85}) translate(-60 -66)`); }
    const P = (e, p, x) => p ? T(e, `translate(${p[0]} ${p[1]}) rotate(${p[2] || 0} ${x} 66)`) : T(e, ""); P(L, o.pl, 24); P(R, o.pr, 96);
  };
  /* at rest: paws folded, tail swaying, a blink every few seconds, mouth and head following the voice */
  const REST = [21, 38, 14], RESTR = [-21, 38, -14], lerp = (p, q, k) => p.map((v, i) => v + (q[i] - v) * k);
  const idle = (t, lv = 0, o = {}) => {
    const w = o.wave || 0, w2 = o.wave2 || 0, b = t % 3.7, blink = b < .16 ? Math.sin(b / .16 * Math.PI) : 0;
    pose({ mouth: lv, blink, big: 1 + (o.wow || 0) * .28, happy: o.happy, tail: Math.sin(t * 2.3) * 9, tilt: Math.sin(t * 1.4) * 2.4 + lv * 2.5 * Math.sin(t * 9) + (o.tilt || 0), ly: -lv * 1.6 + Math.sin(t * 2.1) * .7, lx: o.lx || 0,
      pr: lerp(RESTR, [0, 0, Math.sin(t * 11) * 13 * w + (o.point || 0)], Math.max(w, o.up || 0)), pl: lerp(REST, [0, 0, -Math.sin(t * 11 + 1) * 13 * w2], w2) });
  };
  idle(1); return { pose, idle };
}

const base = ((document.currentScript && document.currentScript.getAttribute("src")) || "").split("labs/")[0]; let data = null; const ver = () => (document.querySelector('script[src*="labs/cat.js"]') || { src: "?v=1" }).src.split("?")[1];
const lines = () => data || (data = fetch(base + "data/voice.json?" + ver()).then(r => { if (!r.ok) throw Error("voice"); return r.json(); }).catch(e => { data = null; throw e; }));
/* loudness 0..1 at time t: one digit per 1/25 s, smoothed */
const level = (l, t) => { if (!l || t < 0 || t > l.d) return 0; const x = t * 25, i = Math.floor(x), a = +(l.e[i] || 0), b = +(l.e[i + 1] || 0); return (a + (b - a) * (x - i)) / 9; };
function say(id) {
  const a = new Audio(`${base}voice/${id}.mp3?${ver()}`); let l = null, dead = false; a.preload = "auto"; lines().then(v => { l = v[id]; }).catch(() => {});
  const started = a.play(); return { audio: a, started, level: () => dead || a.paused ? 0 : level(l, a.currentTime), stop() { dead = true; a.pause(); a.removeAttribute("src"); } };
}
window.NeoCat = { rig, lines, level, say, url: id => `${base}voice/${id}.mp3?${ver()}` };
})();
