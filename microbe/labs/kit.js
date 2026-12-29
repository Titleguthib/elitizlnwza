/* What every Microbe lab shares: random helpers, the tab row, one answer-and-explain drill (the same as digital/labs/kit.js),
   and three things made for this block: the microscope field, a specimen gallery, and a put-in-order game. Loaded before each lab. */
(() => {
"use strict";
const R = n => Math.floor(Math.random() * n), pick = a => a[R(a.length)], between = (a, b) => a + R(b - a + 1);
const sh = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
/* fixed numbers from a seed, so a picture looks the same every time */
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
/* the right answer plus the first three different wrong ones, shuffled: [[html, isRight], ...] */
const opts = (right, wrong, n = 3) => { const w = []; for (const x of wrong) if (x !== right && !w.includes(x)) w.push(x); return sh([[right, true], ...w.slice(0, n).map(x => [x, false])]); };

/* tabs: [[id, name, draw(box)]]; the drawing function owns what is inside #nb */
function shell(host, tabs, first) {
  let tab = first || tabs[0][0]; host.innerHTML = '<div class="seg3" id="nt"></div><div id="nb"></div>'; const nt = host.querySelector("#nt"), nb = host.querySelector("#nb");
  const ui = () => { nt.innerHTML = tabs.map(([a, n]) => `<button data-t="${a}" aria-pressed="${tab === a}">${n}</button>`).join(""); nb.innerHTML = ""; tabs.find(t => t[0] === tab)[2](nb); };
  nt.addEventListener("click", e => { const b = e.target.closest("[data-t]"); if (b && b.dataset.t !== tab) { tab = b.dataset.t; ui(); } });
  return { ui, nb, get tab() { return tab; } };
}

/* one question after another. make() -> { top, q, o: [[html, ok]], why, mono }; the run of right answers earns the stamp */
function drill(api, id, make, name) {
  const st = Object.assign({ n: 0, ok: 0, run: 0, best: 0 }, api.load(id)); let k = null, pk = null;
  return box => {
    const draw = () => {
      if (!k) { k = make(); pk = null; } const dn = pk !== null;
      box.innerHTML = `<section class="card drill"><div class="casebar"><b>${name}</b><span class="mut small">ติดกัน ${st.run} · ดีที่สุด ${st.best}</span></div>${k.top || ""}<div class="dq2" style="margin-top:12px">${k.q}</div>
      <div class="opts two">${k.o.map((x, i) => `<button class="opt ${dn ? x[1] ? "right" : pk === i ? "wrong" : "" : ""}" data-p="${i}" ${dn ? "disabled" : ""}><span class="L">${"ABCD"[i]}</span><span class="${k.mono ? "mono" : ""}">${x[0]}</span></button>`).join("")}</div>
      ${dn ? `<div class="reveal"><b>${k.o[pk][1] ? "ถูกแล้ว" : "คำตอบคือ " + k.o.find(x => x[1])[0]}</b><p style="margin:4px 0 12px;line-height:1.6">${k.why}</p><button class="btn pri" data-n>ข้อต่อไป</button></div>` : ""}</section>`;
      if (dn) box.querySelector("[data-n]").focus({ preventScroll: true });
    };
    box.onclick = e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.n !== undefined) { k = null; draw(); } else if (b.dataset.p !== undefined && pk === null) { pk = +b.dataset.p; const ok = k.o[pk][1]; Object.assign(st, api.load(id)); st.n++; if (ok) { st.ok++; st.run++; st.best = Math.max(st.best, st.run); } else st.run = 0; api.save(id, { ...api.load(id), ...st }); api.did(id, ok); draw(); } };
    draw();
  };
}
/* what you see down the eyepiece: a 300 x 300 round field */
let nf = 0;
const field = (inner, label, bg = "#F6EFE4", w = 300) => { const i = "mf" + nf++; return `<svg viewBox="0 0 300 300" role="img" aria-label="${esc(label)}" style="display:block;width:100%;max-width:${w}px;margin-inline:auto"><defs><clipPath id="${i}"><circle cx="150" cy="150" r="142"/></clipPath></defs><circle cx="150" cy="150" r="148" fill="#141A2E"/><g clip-path="url(#${i})"><rect width="300" height="300" fill="${bg}"/>${inner}</g><circle cx="150" cy="150" r="142" fill="none" stroke="rgba(0,0,0,.28)" stroke-width="5"/></svg>`; };

/* items: [{ id, name, sub, pic(seed), see: [text], cite }] */
function gallery(items, title, note = "", foot) {
  let cur = items[0].id, seed = 1;
  return box => {
    const draw = () => { const x = items.find(i => i.id === cur);
      box.innerHTML = `<section class="card"><div class="lab2"><div>${x.pic(seed)}<div style="display:flex;justify-content:center;margin-top:12px"><button class="btn sm" data-seed>เลื่อนสไลด์ไปอีกมุม</button></div></div><div><h3 style="margin:0">${x.name}</h3><p class="mut small" style="margin:2px 0 12px">${x.sub}</p><b style="font-size:15px">มองหาอะไร</b><ul class="notes" style="margin-top:6px">${x.see.map(s => `<li>${s}</li>`).join("")}</ul><p class="mut small" style="margin:12px 0 0">${x.cite}</p></div></div></section><section class="card"><div class="casebar" style="margin-bottom:10px"><b>${title}</b></div><div class="picks">${items.map(i => `<button class="pk" data-i="${i.id}" aria-pressed="${i.id === cur}">${i.name}</button>`).join("")}</div>${note ? `<p class="mut small" style="margin:12px 0 0">${note}</p>` : ""}</section>`; };
    box.onclick = e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.i) { cur = b.dataset.i; seed = 1; draw(); const n = box.querySelector(`[data-i="${cur}"]`); if (n) n.focus({ preventScroll: true }); } else if (b.dataset.seed !== undefined) { seed++; draw(); box.querySelector("[data-seed]").focus({ preventScroll: true }); } }; draw();
  };
}

/* press the cards in the right order. steps: [[title, why]] ; flag is saved as true the first time it is done with at most two slips */
function order(api, id, flag, steps, head, sub, cite) {
  let left = null, got = [], slip = 0, msg = "", bad = -1;
  const reset = () => { left = sh(steps.map((_, i) => i)); got = []; slip = 0; msg = ""; bad = -1; };
  return box => {
    if (!left) reset();
    const draw = () => { const end = got.length === steps.length;
      box.innerHTML = `<section class="card"><h3 style="margin:0">${head}</h3><p class="mut small" style="margin:2px 0 14px">${sub}</p><ol class="ordl">${steps.map((s, i) => i < got.length ? `<li class="on"><b>${s[0]}</b><small>${s[1]}</small></li>` : `<li><span class="mut">${i === got.length ? "ขั้นต่อไปคือ" : "…"}</span></li>`).join("")}</ol>${end ? `<div class="reveal"><b>${slip <= 2 ? "ครบทุกขั้น" : "ครบแล้ว แต่พลาดไป " + slip + " ครั้ง"}</b><p style="margin:4px 0 12px">${slip <= 2 ? "" : "ลองอีกรอบให้พลาดไม่เกิน 2 ครั้ง "}${cite}</p><button class="btn pri" data-again>เรียงใหม่</button></div>` : `<div class="picks" id="ord">${left.map(i => `<button class="pk ${bad === i ? "ng" : ""}" data-o="${i}">${steps[i][0]}</button>`).join("")}</div><p class="say" aria-live="polite">${msg || "กดขั้นแรกก่อน แล้วไล่ไปทีละขั้น"}</p>`}</section>`; };
    box.onclick = e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.again !== undefined) { reset(); draw(); return; } if (b.dataset.o === undefined) return; const i = +b.dataset.o;
      if (i === got.length) { got.push(i); left = left.filter(x => x !== i); bad = -1; msg = "ใช่ " + steps[i][1]; if (got.length === steps.length) { const ok = slip <= 2; if (ok) api.save(id, { ...api.load(id), [flag]: true }); api.did(id, ok); } } else { slip++; bad = i; msg = `ยังไม่ถึงขั้นนี้ คิดต่อจาก ${got.length ? steps[got.length - 1][0] : "จุดเริ่มต้น"}`; } draw(); const n = box.querySelector("[data-again]") || box.querySelector(`[data-o="${i}"]`) || box.querySelector("[data-o]"); if (n) n.focus({ preventScroll: true }); };
    draw();
  };
}
window.MicKit = { R, pick, between, sh, esc, rng, opts, shell, drill, field, gallery, order };
window.MicLab = window.MicLab || {};
})();
