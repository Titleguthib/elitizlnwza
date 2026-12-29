/* ย้อมแกรม: drip the four bottles yourself and watch what each one does to thick and thin walls.
   Source: Lecture 1 (53) P13-16, Lab 2 Protocol (52) P2-4 and P31-33, Lab 01 (46) P16-18. The speed at which the colour leaves is invented. */
(() => {
"use strict";
const { R, rng, opts, shell, drill, pick, field } = window.MicKit;
const PUR = "#4B2A8A", RED = "#DB4A78", PALE = "#C9BEDD", NONE = "rgba(120,110,130,.16)";
/* name, sign of the wall, how it looks */
const B = { sa: ["Staphylococcus aureus", 1, "cluster"], sp: ["Streptococcus pyogenes", 1, "chain"], ba: ["Bacillus", 1, "rod"], ec: ["E. coli", -1, "rod"], ng: ["Neisseria gonorrhoeae", -1, "diplo"] };
/* one kind of bacteria scattered over the field */
function bugs(kind, col, seed, n = 9) {
  const r = rng(seed * 7919 + kind.length * 31), out = [], c = (x, y, q = 7.5) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${q}"/>`;
  for (let i = 0; i < n; i++) {
    const a = i / n * 6.283 + r() * .5, d = i ? 40 + r() * 82 : 0, x = 150 + Math.cos(a) * d, y = 150 + Math.sin(a) * d, t = r() * 6.283;
    if (kind === "cluster") { if (i % 2) continue; for (let k = 0; k < 9; k++) { const q = Math.sqrt(k) * 9.6, w = k * 2.4 + t; out.push(c(x + Math.cos(w) * q, y + Math.sin(w) * q)); } }
    else if (kind === "chain") { if (i % 2) continue; let u = x - 30, v = y, w = t; for (let k = 0; k < 7; k++) { out.push(c(u, v)); w += (r() - .5) * .9; u += Math.cos(w) * 14; v += Math.sin(w) * 14; } }
    else if (kind === "diplo") { out.push(`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(t * 57).toFixed(0)})"><ellipse cx="-5.6" rx="5" ry="8"/><ellipse cx="5.6" rx="5" ry="8"/></g>`); }
    else out.push(`<rect x="-14" y="-5.500" width="28" height="11" rx="5.500" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(t * 57).toFixed(0)})"/>`);
  }
  return `<g fill="${col}" stroke="rgba(30,15,50,.28)" stroke-width="1">${out.join("")}</g>`;
}
/* log: [["C"|"I"|"A"|"S", seconds]] -> colour of a wall of this sign */
function dye(sign, log) {
  let cv = 0, iod = false, red = false;
  for (const [d, t] of log) { if (d === "C") { cv = 1; iod = false; } else if (d === "I") iod = cv > 0; else if (d === "A") { red = false; cv *= sign > 0 ? iod ? t <= 45 ? 1 : Math.max(0, .5 - (t - 45) / 80) : .08 : t >= 15 ? 0 : 1 - t / 40; } else red = true; }
  return cv > .55 ? PUR : red ? RED : cv > .15 ? PALE : NONE;
}
const says = c => ({ [PUR]: "ม่วง", [RED]: "แดง", [PALE]: "ม่วงจาง", [NONE]: "แทบไม่มีสี" }[c]);
function judge(log) {
  const s = log.map(x => x[0]).join(""), a = (log.find(x => x[0] === "A") || [])[1];
  if (s === "CIAS") return a > 45 ? [0, "ล้างสีนานเกินไป", "Crystal violet กับ iodine หลุดออกจากผนังหนาด้วย Gram-positive จึงดูเป็นสีแดง"] : a < 15 ? [0, "ล้างสีสั้นเกินไป", "สีม่วงยังค้างใน Gram-negative อ่านผลผิดได้"] : [1, "ย้อมถูกครบสี่ขั้น", "ผนังหนาเก็บสีม่วงไว้ ผนังบางเสียสีม่วงแล้วรับสีแดงของ safranin"];
  if (!s.includes("C")) return [0, "ไม่ได้ใส่ crystal violet", "ไม่มีสีม่วงตั้งแต่ต้น ทุกตัวจึงออกแดงหรือไม่มีสี"]; if (!s.includes("I")) return [0, "ลืม iodine", "Iodine เป็น mordant จับกับ crystal violet เป็นก้อนใหญ่ ถ้าไม่มี สีม่วงหลุดง่ายแม้ในผนังหนา"];
  if (!s.includes("A")) return [0, "ลืมล้างด้วย alcohol", "ไม่มีขั้นที่แยกสองกลุ่มออกจากกัน ทุกตัวจึงยังม่วง"]; if (!s.includes("S")) return [0, "ลืม safranin", "Gram-negative ถูกล้างจนแทบไม่มีสี จึงมองไม่เห็น"];
  return [0, "ลำดับขวดสลับกัน", "ลำดับคือ crystal violet, iodine, alcohol, safranin ล้างน้ำคั่นทุกขั้น"];
}
const BOT = { C: ["Crystal violet", "#5B34A6"], I: ["Iodine", "#8A5A1E"], A: ["95% alcohol", "#9CC3DA"], S: ["Safranin", "#D8406F"] };

function mount(host, api) {
  let mix = ["sa", "ec"], log = [], sec = 30, res = null;
  const sim = box => {
    const draw = () => {
      box.innerHTML = `<section class="card"><div class="lab2"><div id="fd">${field(mix.map((k, i) => bugs(B[k][2], dye(B[k][1], log), 3 + i, mix.length > 1 ? 7 : 9)).join(""), "ภาพใต้กล้องของสไลด์ที่กำลังย้อม")}</div><div><h3 style="margin:0">ย้อมเองทีละขวด</h3><p class="mut small" style="margin:2px 0 10px">สไลด์นี้ป้าย ผึ่งแห้ง และ heat fix แล้ว ทุกขวดล้างน้ำให้อัตโนมัติ</p>
        <div class="picks" id="sp">${[["sa,ec", "ปนกันสองชนิด"], ["sa", "S. aureus"], ["ec", "E. coli"]].map(([v, n]) => `<button class="pk" data-m="${v}" aria-pressed="${mix.join() === v}">${n}</button>`).join("")}</div>
        <div class="bots" id="bt">${Object.entries(BOT).map(([k, [n, c]]) => `<button data-b="${k}" ${res ? "disabled" : ""}><svg viewBox="0 0 40 52" aria-hidden="true"><path d="M15 3h10v9l7 9v24a5 5 0 0 1-5 5H13a5 5 0 0 1-5-5V21l7-9z" fill="#fff" stroke="#2B2622" stroke-width="2.500"/><path d="M10 27h20v18a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3z" fill="${c}"/></svg><span>${n}</span></button>`).join("")}</div>
        <label class="sl" style="margin-top:10px">เวลาแช่ alcohol ${sec} วินาที<input id="sc" type="range" min="5" max="90" step="5" value="${sec}" ${res ? "disabled" : ""}></label>
        <p style="margin:12px 0 0;font-size:15px"><b>ทำไปแล้ว</b> ${log.length ? log.map(([k, t]) => BOT[k][0] + (k === "A" ? ` ${t} วินาที` : "")).join(" → ") : "ยังไม่ได้หยด"}</p>
        <div class="picks" style="margin-top:12px"><button class="btn pri" id="rd" ${log.length && !res ? "" : "disabled"}>ส่องและอ่านผล</button><button class="btn" data-x ${log.length ? "" : "disabled"}>สไลด์ใหม่</button></div></div></div>
        <p class="say" aria-live="polite">${res ? `<b>${res[1]}</b> ${res[2]} [Lecture 1 หน้า 13-16, Protocol หน้า 3]` : mix.map(k => `<i>${B[k][0]}</i> ตอนนี้สี${says(dye(B[k][1], log))}`).join(" · ")}</p></section>`;
      box.querySelector("#sc").oninput = e => { sec = +e.target.value; e.target.parentNode.firstChild.textContent = `เวลาแช่ alcohol ${sec} วินาที`; };
    };
    box.onclick = e => { const b = e.target.closest("button"); if (!b) return; let f = null; if (b.dataset.m) { mix = b.dataset.m.split(","); log = []; res = null; f = `[data-m="${b.dataset.m}"]`; } else if (b.dataset.b && !res) { if (log.length < 8) log.push([b.dataset.b, sec]); f = `[data-b="${b.dataset.b}"]`; } else if (b.dataset.x !== undefined) { log = []; res = null; f = '[data-b="C"]'; } else if (b.id === "rd") { res = judge(log); const st = api.load("gram") || {}; if (res[0]) api.save("gram", { ...st, clean: (st.clean || 0) + 1 }); api.did("gram", !!res[0]); f = "[data-x]"; } else return; draw(); const n = box.querySelector(f); if (n) n.focus({ preventScroll: true }); };
    draw();
  };
  const LOOK = { cluster: "cocci เป็นพวง", chain: "cocci เป็นสาย", rod: "rods", diplo: "diplococci" }, S = v => v > 0 ? "Gram-positive" : "Gram-negative";
  function make() {
    if (R(5) < 3) { const k = pick(Object.keys(B)), [, s, l] = B[k], o = l === "rod" ? "cluster" : "rod"; return { top: `<div style="margin-top:12px">${field(bugs(l, s > 0 ? PUR : RED, 1 + R(60)), "ภาพย้อมแกรม ให้บอกสีและรูปร่าง", undefined, 250)}</div>`, q: "ภาพนี้ควรรายงานว่าอะไร", o: opts(`${S(s)} ${LOOK[l]}`, [`${S(-s)} ${LOOK[l]}`, `${S(s)} ${LOOK[o]}`, `${S(-s)} ${LOOK[o]}`]), why: `ติดสี${s > 0 ? "ม่วงของ crystal violet คือ Gram-positive" : "แดงของ safranin คือ Gram-negative"} แล้วจึงบอกรูปร่างและการเรียงตัว [Protocol หน้า 4]` }; }
    return pick([
      { q: "ย้อม S. aureus แล้วออกสีแดงทั้งสไลด์ ข้อใดอธิบายได้", o: opts("แช่ alcohol นานเกินไป", ["ลืมใส่ alcohol", "ป้ายเชื้อหนาเกินไป", "ลืมใส่ safranin"]), why: "ล้างนานจนสีม่วงหลุดออกจากผนังหนา แล้วรับ safranin แทน ส่วนป้ายหนามักทำให้สีม่วงค้าง [Protocol หน้า 31]" },
      { q: "ถ้าลืม safranin จะมองไม่เห็นเชื้อใด", o: opts("E. coli", ["S. aureus", "S. pyogenes", "Bacillus"]), why: "Gram-negative ถูก alcohol ล้างสีม่วงออกแล้ว ต้องมีสีย้อมทับจึงมองเห็น [Lecture 1 หน้า 16]" },
      { q: "Iodine ในชุดย้อมแกรมทำหน้าที่ใด", o: opts("Mordant", ["Decolorizer", "Counterstain", "Primary stain"]), why: "จับกับ crystal violet ให้ติดแน่นขึ้น [Lecture 1 หน้า 16]" },
      { q: "เตรียมสไลด์จากโคโลนีบน agar ควรทำอย่างไร", o: opts("แตะเชื้อนิดเดียวผสม NSS", ["ตักเชื้อเต็ม loop", "หยดเชื้อจาก broth เพิ่ม", "ป้ายแห้งโดยไม่ใส่น้ำ"]), why: "ใช้ NSS 1 loop กับเชื้อเท่าปลายเข็ม ถ้าหนาไปสีจะเพี้ยน [Protocol หน้า 1]" },
      { q: "ทำไมต้องผึ่ง smear ให้แห้งก่อนลนไฟ", o: opts("กันเซลล์แตกจากความร้อน", ["ให้สีม่วงซึมเร็วขึ้น", "ฆ่าเชื้อให้หมดก่อน", "ล้างน้ำเกลือออก"]), why: "ถ้ายังเปียก ความร้อนทำให้เซลล์แตกและเสียรูป ลนพออุ่นหลังแห้งแล้ว [Protocol หน้า 2, 32-33]" }]);
  }
  shell(host, [["sim", "ย้อมเอง", sim], ["drill", "ฝึกอ่านสไลด์", drill(api, "gram", make, "อ่านสไลด์")]]).ui();
  return { destroy() {}, dbg: { make, dye, judge, B } };
}
window.MicLab.gram = { mount, bugs };
})();
