/* ศูนย์คัดกรอง: move the cut-off of a made-up tumour screening model and watch the confusion matrix. Source: L08 P16-18. */
(() => {
"use strict";
const { R, between, rng, opts, shell, drill, pick } = window.DigKit;
/* 80 benign and 20 malignant, scores 0-100, two hills that overlap. Invented numbers. */
const DATA = (() => { const r = rng(20270118), g = (m, s) => { let v; do v = m + s * Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.2832 * r()); while (v < 1 || v > 99); return v; }; return [...Array.from({ length: 80 }, () => [g(32, 15), 0]), ...Array.from({ length: 20 }, () => [g(67, 15), 1])]; })();
const count = t => { const c = { tp: 0, fn: 0, fp: 0, tn: 0 }; for (const [s, y] of DATA) c[y ? s >= t ? "tp" : "fn" : s >= t ? "fp" : "tn"]++; return c; };
const calc = c => { const p = c.tp + c.fp ? c.tp / (c.tp + c.fp) : null, r = c.tp / (c.tp + c.fn), f = p === null || p + r === 0 ? null : 2 * p * r / (p + r); return { p, r, f, a: (c.tp + c.tn) / (c.tp + c.tn + c.fp + c.fn) }; };
const pc = v => v === null ? "—" : Math.round(v * 100) + "%";
const matrix = c => `<div class="cmx" role="group" aria-label="confusion matrix"><span></span><span class="h">ทายว่าเป็น</span><span class="h">ทายว่าไม่เป็น</span><span class="r">เป็นจริง</span><div class="g"><b>${c.tp}</b><small>TP จับได้</small></div><div class="x"><b>${c.fn}</b><small>FN พลาด</small></div><span class="r">ไม่เป็น</span><div class="x"><b>${c.fp}</b><small>FP เตือนเกิน</small></div><div class="g"><b>${c.tn}</b><small>TN ถูกแล้ว</small></div></div>`;

function mount(host, api) {
  let t = 50;
  const see = box => {
    box.innerHTML = `<section class="card"><div class="lab2"><div><h3 style="margin:0 0 2px">คนไข้ 100 คน ก้อนร้าย 20 คน</h3><p class="mut small" style="margin:0 0 10px">AI ให้คะแนน 0 ถึง 100 ใครถึงเกณฑ์จะถูกส่งตรวจต่อ ตัวเลขสมมติ</p><svg class="plot" id="pl" viewBox="0 0 560 250" role="img" aria-label="คะแนนของคนไข้แต่ละคนเทียบกับเกณฑ์"></svg>
      <label class="sl" style="margin-top:12px">เกณฑ์ <span id="tv"></span><input type="range" id="th" min="0" max="100" value="${t}"></label><div class="picks" style="margin-top:10px"><button class="pk" data-s="30">ไม่อยากพลาดใคร</button><button class="pk" data-s="75">เตือนเมื่อมั่นใจ</button><button class="pk" data-s="100">ทายว่าปกติทุกคน</button></div></div>
      <div><div id="mx"></div><div class="kv" id="kv" style="margin-top:16px"></div></div></div><p class="say" id="sy" aria-live="polite"></p></section>`;
    const $ = q => box.querySelector(q), X = s => 20 + s * 5.2, col = {};
    const dots = DATA.map(([s, y]) => { const b = y + "|" + Math.round(s / 2.6), n = col[b] = (col[b] || 0) + 1; return [X(Math.round(s / 2.6) * 2.6), (y ? 218 : 108) - (n - 1) * 12.5, s, y]; });
    const draw = () => { const c = count(t), m = calc(c), x = X(t);
      $("#pl").innerHTML = `<rect x="${x}" y="0" width="${Math.max(0, 560 - x)}" height="250" fill="var(--ai)" opacity=".1"/><path d="M14 116.500H546M14 226.500H546" stroke="var(--line)" stroke-width="2"/><text x="16" y="20" font-size="15" font-weight="600" fill="var(--mut)">ไม่ใช่ก้อนร้าย</text><text x="16" y="146" font-size="15" font-weight="600" fill="var(--mut)">ก้อนร้าย</text>${dots.map(([a, b, s, y]) => { const on = s >= t, bad = on !== !!y; return y ? `<path d="M${a} ${b - 6.5}l6.200 11h-12.400z" fill="${bad ? "var(--shu)" : "var(--pine)"}"/>` : `<circle cx="${a}" cy="${b}" r="5" fill="${bad ? "var(--shu)" : "var(--pine)"}"/>`; }).join("")}<path d="M${x} 0V250" stroke="var(--ink)" stroke-width="3"/>`;
      $("#tv").textContent = t; $("#mx").innerHTML = matrix(c);
      $("#kv").innerHTML = [["Recall", m.r, `TP ÷ (TP + FN) = ${c.tp} ÷ ${c.tp + c.fn}`, "var(--pine)"], ["Precision", m.p, `TP ÷ (TP + FP) = ${c.tp} ÷ ${c.tp + c.fp}`, "var(--ai)"], ["F1", m.f, "ค่ากลางของ Precision กับ Recall", "var(--gold)"], ["Accuracy", m.a, `ทายถูกทั้งหมด ${c.tp + c.tn} จาก 100`, "var(--mut)"]].map(([n, v, s, k]) => `<div><span>${n}</span><span class="bar2"><i style="width:${v === null ? 0 : v * 100}%;--c:${k}"></i></span><b>${pc(v)}</b><small>${s}</small></div>`).join("");
      $("#sy").innerHTML = c.tp + c.fp === 0 ? `<b>ทายว่าปกติทุกคน</b> Accuracy ยังได้ ${pc(m.a)} ทั้งที่จับก้อนร้ายไม่ได้เลย ข้อมูลที่คนป่วยมีน้อยจึงดู Accuracy อย่างเดียวไม่ได้` : c.fn === 0 ? `<b>ไม่พลาดใครเลย</b> แต่ต้องเรียกคนที่ไม่เป็นมาตรวจเพิ่ม ${c.fp} คน` : c.fp === 0 ? `<b>เตือนถูกทุกครั้ง</b> แต่ปล่อยคนที่เป็นกลับบ้านไป ${c.fn} คน` : `พลาดคนที่เป็น <b>${c.fn}</b> คน และเตือนเกิน <b>${c.fp}</b> คน เลื่อนเกณฑ์ลงจะพลาดน้อยลงแต่เตือนเกินมากขึ้น`; };
    $("#th").oninput = e => { t = +e.target.value; draw(); }; box.onclick = e => { const b = e.target.closest("[data-s]"); if (b) { t = +b.dataset.s; $("#th").value = t; draw(); } }; draw();
  };
  function make() {
    if (R(4) === 0) return pick([
      { q: "โปรแกรมกรองอีเมลขยะ ถ้าไม่ค่อยมั่นใจก็ไม่อยากให้ตีเป็นขยะ ควรเน้นค่าใด", o: opts("Precision", ["Recall", "Accuracy", "จำนวนข้อมูล"]), why: "เน้นให้สิ่งที่ถูกตีว่าเป็นขยะ เป็นขยะจริง คือลด FP จึงดู Precision [L08 หน้า 18]" },
      { q: "อยากหาผู้ป่วยก้อนร้ายให้ได้มากที่สุดเพื่อส่งตรวจเพิ่ม ควรเน้นค่าใด", o: opts("Recall", ["Precision", "Accuracy", "จำนวน TN"]), why: "Recall คือสัดส่วนคนที่เป็นจริงแล้วจับได้ เพิ่ม Recall คือพลาดน้อยลง [L08 หน้า 18]" },
      (() => { const b = between(6, 12), n = 100 - b; return { q: `ข้อมูล 100 คน มีคนเป็นโรค ${b} คน โมเดลทายว่าไม่เป็นทุกคน Accuracy และ Recall เป็นเท่าใด`, o: opts(`${n}% และ 0%`, [`${n}% และ 100%`, `${b}% และ 0%`, `0% และ ${n}%`]), why: `ทายถูก ${n} คนที่ไม่เป็น จึงได้ Accuracy ${n}% แต่จับคนเป็นโรคไม่ได้เลย Recall จึงเป็น 0% [L08 หน้า 18]` }; })()]);
    for (;;) { const c = { tp: between(5, 18) * 5, fn: between(1, 8) * 5, fp: between(1, 8) * 5, tn: between(6, 24) * 5 }, m = calc(c), V = { Precision: m.p, Recall: m.r, F1: m.f, Accuracy: m.a }, w = Object.values(V).map(pc); if (new Set(w).size < 4) continue; const k = pick(["Precision", "Recall", "Recall", "Precision", "Accuracy", "F1"]), n = c.tp + c.fn + c.fp + c.tn;
      return { top: `<div style="max-width:430px;margin-top:12px">${matrix(c)}</div>`, q: `${k} เป็นเท่าใด`, o: opts(pc(V[k]), w), why: { Precision: `Precision = TP ÷ (TP + FP) = ${c.tp} ÷ ${c.tp + c.fp}`, Recall: `Recall = TP ÷ (TP + FN) = ${c.tp} ÷ ${c.tp + c.fn}`, Accuracy: `Accuracy = (TP + TN) ÷ ทั้งหมด = ${c.tp + c.tn} ÷ ${n}`, F1: `F1 = 2 × P × R ÷ (P + R) โดย P = ${pc(m.p)} และ R = ${pc(m.r)}` }[k] + ` ได้ ${pc(V[k])} [L08 หน้า 17]` }; }
  }
  const s = shell(host, [["see", "เลื่อนเกณฑ์"], ["drill", "ฝึกคำนวณ"]].map(([a, n]) => [a, n, a === "see" ? see : drill(api, "metric", make, "อ่านตาราง")])); s.ui();
  return { destroy() {}, dbg: { make, calc, count, DATA } };
}
window.DigLab.metric = { mount };
})();
