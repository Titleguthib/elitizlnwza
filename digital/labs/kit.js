/* What every Digital lab shares: random helpers, the tab row, and one answer-and-explain drill. Loaded before each lab. */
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
window.DigKit = { R, pick, between, sh, esc, rng, opts, shell, drill };
window.DigLab = window.DigLab || {};
})();
