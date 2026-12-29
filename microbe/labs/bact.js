/* นักสืบแบคทีเรีย: a mystery isolate, a shelf of tests; use few tests and name it.
   Source: Lecture 2 (53) P8-9, P19-23, P41-42, P63, P66, P89, P92-93; Lecture 3 P5 (Pseudomonas does not ferment).
   Oxidase positive in Pseudomonas and catalase of each species beyond the slides are general knowledge. */
(() => {
"use strict";
const { R, opts, shell, drill, pick, field } = window.MicKit;
const TST = { gram: "ย้อมแกรม", afb: "ย้อม acid-fast", cat: "Catalase", coa: "Coagulase", hem: "ดู hemolysis", bac: "Bacitracin", opt: "Optochin", oxi: "Oxidase", sug: "ย่อย glucose และ maltose", lac: "ย่อย lactose" };
/* the story, then results of the tests that tell something; path = the shortest useful way */
const C = [
  { n: "Staphylococcus aureus", s: "หนองจากฝีที่ก้น", look: ["cluster", 1], r: { gram: "Gram-positive cocci เป็นพวง", cat: "บวก มีฟอง", coa: "บวก พลาสมาแข็งตัว" }, path: "gram,cat,coa", why: "Coagulase แยกจาก staphylococci ตัวอื่น", p: "8-9" },
  { n: "Staphylococcus epidermidis", s: "เลือดจากคนไข้ใส่สายสวนหลอดเลือด", look: ["cluster", 1], r: { gram: "Gram-positive cocci เป็นพวง", cat: "บวก มีฟอง", coa: "ลบ" }, path: "gram,cat,coa", why: "เป็น coagulase-negative staphylococci", p: "8-9" },
  { n: "Streptococcus pyogenes", s: "คอเด็กที่เจ็บคอ มีหนองที่ทอนซิล", look: ["chain", 1], r: { gram: "Gram-positive cocci เป็นสาย", cat: "ลบ", hem: "β ใสรอบโคโลนี", bac: "ไว มีวงใส" }, path: "gram,cat,hem,bac", why: "β-hemolytic และไวต่อ bacitracin", p: "19, 21, 23" },
  { n: "Streptococcus agalactiae", s: "น้ำไขสันหลังทารกแรกเกิด", look: ["chain", 1], r: { gram: "Gram-positive cocci เป็นสาย", cat: "ลบ", hem: "β ใสรอบโคโลนี", bac: "ดื้อ" }, path: "gram,cat,hem,bac", why: "β-hemolytic เหมือนกัน แต่ดื้อ bacitracin", p: "21, 23" },
  { n: "Streptococcus pneumoniae", s: "เสมหะสีสนิมของคนไข้ปอดอักเสบ", look: ["dip", 1], r: { gram: "Gram-positive diplococci", cat: "ลบ", hem: "α เขียวรอบโคโลนี", opt: "ไว มีวงใส" }, path: "gram,cat,hem,opt", why: "α-hemolytic และไวต่อ optochin", p: "22-23" },
  { n: "Viridans streptococci", s: "เลือดจากคนไข้ลิ้นหัวใจอักเสบหลังทำฟัน", look: ["chain", 1], r: { gram: "Gram-positive cocci เป็นสาย", cat: "ลบ", hem: "α เขียวรอบโคโลนี", opt: "ดื้อ" }, path: "gram,cat,hem,opt", why: "α-hemolytic แต่ดื้อ optochin", p: "23" },
  { n: "Neisseria meningitidis", s: "น้ำไขสันหลังนักศึกษาหอพัก มีจ้ำเลือดที่ขา", look: ["dip", -1], r: { gram: "Gram-negative diplococci", cat: "บวก มีฟอง", oxi: "บวก เปลี่ยนเป็นม่วงเข้ม", sug: "ย่อยได้ทั้งสองชนิด" }, path: "gram,oxi,sug", why: "ย่อยทั้ง glucose และ maltose", p: "63, 89" },
  { n: "Neisseria gonorrhoeae", s: "หนองจากท่อปัสสาวะ", look: ["dip", -1], r: { gram: "Gram-negative diplococci", cat: "บวก มีฟอง", oxi: "บวก เปลี่ยนเป็นม่วงเข้ม", sug: "ย่อย glucose อย่างเดียว" }, path: "gram,oxi,sug", why: "ย่อย glucose แต่ไม่ย่อย maltose", p: "66, 89" },
  { n: "Escherichia coli", s: "ปัสสาวะคนไข้ปัสสาวะแสบขัด", look: ["rod", -1], r: { gram: "Gram-negative rods", cat: "บวก มีฟอง", oxi: "ลบ", lac: "ย่อยได้ โคโลนีชมพูบน MacConkey" }, path: "gram,oxi,lac", why: "Oxidase ลบและย่อย lactose", p: "92-93" },
  { n: "Salmonella", s: "เลือดจากคนไข้ไข้สูงเจ็ดวัน กินน้ำไม่สะอาด", look: ["rod", -1], r: { gram: "Gram-negative rods", cat: "บวก มีฟอง", oxi: "ลบ", lac: "ไม่ย่อย โคโลนีใสบน MacConkey" }, path: "gram,oxi,lac", why: "Oxidase ลบและไม่ย่อย lactose", p: "92-93" },
  { n: "Pseudomonas aeruginosa", s: "แผลไฟไหม้มีหนองสีเขียว", look: ["rod", -1], r: { gram: "Gram-negative rods", cat: "บวก มีฟอง", oxi: "บวก เปลี่ยนเป็นม่วงเข้ม", lac: "ไม่ย่อย โคโลนีใสบน MacConkey" }, path: "gram,oxi", why: "Gram-negative rods ที่ oxidase บวกและไม่ ferment น้ำตาล", p: "92-93, Lecture 3 หน้า 5" },
  { n: "Mycobacterium tuberculosis", s: "เสมหะคนไข้ไอเรื้อรังสองเดือน น้ำหนักลด", look: ["afb", 0], r: { gram: "ติดสีจาง อ่านผลไม่ได้", afb: "บวก แท่งสีแดงบนพื้นน้ำเงิน" }, path: "afb", why: "ผนังมี mycolic acid จึงต้องย้อม acid-fast", p: "41-43" }
];
const PUR = "#4B2A8A", RED = "#DB4A78";
function view(c, done) {
  if (!done.has("gram") && !done.has("afb")) return field('<text x="150" y="172" text-anchor="middle" font-size="86" font-weight="700" fill="#B9A98C">?</text>', "ยังไม่ได้ย้อมสี");
  const [l, s] = c.look, acid = done.has("afb"), pos = acid && l === "afb", col = acid ? pos ? "#C2264B" : "#4E7FC4" : l === "afb" ? "#CFC2DC" : s > 0 ? PUR : RED;
  const P = [[150, 150], [92, 96], [208, 92], [86, 200], [214, 206], [150, 58], [150, 244], [46, 150], [254, 148]], dot = (x, y) => `<circle cx="${x}" cy="${y}" r="8"/>`;
  const g = P.map(([x, y], i) => l === "cluster" ? i % 2 ? "" : [[0, 0], [15, 4], [-13, 8], [5, 16], [-6, -14], [12, -11], [-19, -6]].map(q => dot(x + q[0], y + q[1])).join("") : l === "chain" ? i % 2 ? "" : [0, 1, 2, 3, 4, 5].map(k => dot(x - 38 + k * 15, y + Math.round(Math.sin(k * .9 + i) * 8))).join("") : l === "dip" ? dot(x - 8, y) + dot(x + 8, y) : `<rect x="${x - 16}" y="${y - (l === "afb" ? 3 : 6)}" width="32" height="${l === "afb" ? 6 : 12}" rx="${l === "afb" ? 3 : 6}" transform="rotate(${i * 47} ${x} ${y})"/>`).join("");
  return field(`<g fill="${col}" stroke="rgba(30,15,50,.25)">${g}</g>`, "ภาพใต้กล้องหลังย้อมสี", acid ? "#DCE9F7" : undefined);
}
function mount(host, api) {
  let c = pick(C), done = new Set(), log = [], guess = null, names = null;
  const deal = () => { const st = api.load("bact") || {}, left = C.filter(x => x !== c && !(st.solved || []).includes(x.n)); c = pick(left.length ? left : C.filter(x => x !== c)); done = new Set(); log = []; guess = null; names = null; };
  const play = box => {
    const draw = f => { const st = api.load("bact") || {}, par = c.path.split(",").length; if (!names) names = opts(c.n, C.filter(x => x !== c && x.look[0] === c.look[0] && x.look[1] === c.look[1]).map(x => x.n).concat(C.filter(x => x !== c && x.look[1] !== c.look[1]).map(x => x.n))); const N = Array.isArray(names) ? names.map(o => typeof o === "string" ? o : o.t || o[0]) : [];
      box.innerHTML = `<section class="card"><div class="lab2"><div id="bv">${view(c, done)}</div><div><div class="casebar"><h3 style="margin:0">เชื้อปริศนา</h3><span class="mut small">ไขแล้ว ${(st.solved || []).length} จาก ${C.length}</span></div><p style="margin:6px 0 12px;font-size:17px;line-height:1.55">ได้มาจาก${c.s}</p><b style="font-size:15px">เลือกการทดสอบ</b><div class="picks" id="ts" style="margin-top:8px">${Object.entries(TST).map(([k, n]) => `<button class="pk" data-k="${k}" ${done.has(k) || guess ? "disabled" : ""}>${n}</button>`).join("")}</div></div></div>
      <ul class="notes" id="lg" aria-live="polite" style="margin-top:14px">${log.length ? log.map(([k, t]) => `<li><b>${TST[k]}</b> ${t}</li>`).join("") : '<li class="mut">ยังไม่ได้ทดสอบ เริ่มจากการย้อมสีจะเห็นรูปร่างก่อน</li>'}</ul></section>
      <section class="card"><b>เชื้อนี้คือ</b><div class="picks" id="nm" style="margin-top:8px">${N.map(n => `<button class="pk ${guess ? n === c.n ? "good" : n === guess ? "ng" : "" : ""}" data-n="${n}" ${guess ? "disabled" : ""}><em>${n}</em></button>`).join("")}</div>${guess ? `<p class="say"><b>${guess === c.n ? log.length <= par ? "ไขได้ด้วยการทดสอบที่คุ้มที่สุด" : `ถูก ใช้ ${log.length} อย่าง ทำได้น้อยสุด ${par}` : "ยังไม่ใช่ เชื้อนี้คือ " + c.n}</b> ${c.why} ลำดับที่ควรทำคือ ${c.path.split(",").map(k => TST[k]).join(" แล้ว ")} [Lecture 2 หน้า ${c.p}]</p><button class="btn pri" id="nx" style="margin-top:12px">คดีต่อไป</button>` : ""}</section>`; if (f) { const n = box.querySelector(f); if (n) n.focus({ preventScroll: true }); } };
    box.onclick = e => { const b = e.target.closest("button"); if (!b || b.disabled) return; if (b.dataset.k) { const k = b.dataset.k; done.add(k); log.push([k, c.r[k] || (k === "afb" ? "ลบ แท่งแดงไม่มี" : "ไม่ช่วยแยกเชื้อกลุ่มนี้")]); draw("#ts .pk:not(:disabled)"); } else if (b.dataset.n) { guess = b.dataset.n; const ok = guess === c.n; if (ok) { const st = api.load("bact") || {}; api.save("bact", { ...st, solved: [...new Set([...(st.solved || []), c.n])] }); } api.did("bact", ok); draw("#nx"); } else if (b.id === "nx") { deal(); draw('[data-k="gram"]'); } }; draw();
  };
  function make() {
    return pick([
      { q: "Gram-positive cocci แยก staphylococci กับ streptococci ด้วยการทดสอบใดก่อน", o: opts("Catalase", ["Oxidase", "Optochin", "Lactose"]), why: "Staphylococci บวก streptococci ลบ [Lecture 2 หน้า 8, 19]" },
      { q: "Coagulase บวก เข้ากับเชื้อใด", o: opts("S. aureus", ["S. epidermidis", "S. pyogenes", "E. coli"]), why: "ใช้แยก S. aureus จาก staphylococci ตัวอื่น [Lecture 2 หน้า 8]" },
      { q: "β-hemolytic streptococci ที่ไวต่อ bacitracin คือเชื้อใด", o: opts("S. pyogenes", ["S. agalactiae", "S. pneumoniae", "Viridans group"]), why: "S. agalactiae เป็น β เช่นกันแต่ดื้อ [Lecture 2 หน้า 19-23]" },
      { q: "α-hemolytic streptococci ที่ไวต่อ optochin คือเชื้อใด", o: opts("S. pneumoniae", ["Viridans group", "S. pyogenes", "S. agalactiae"]), why: "S. pneumoniae ยังละลายในน้ำดีด้วย [Lecture 2 หน้า 23]" },
      { q: "Neisseria ที่ย่อย maltose ได้คือเชื้อใด", o: opts("N. meningitidis", ["N. gonorrhoeae", "ทั้งสองชนิด", "ไม่มีชนิดใด"]), why: "Meningococcus ย่อย glucose และ maltose ส่วน gonococcus ย่อย glucose อย่างเดียว [Lecture 2 หน้า 89]" },
      { q: "Gram-negative rods ที่ oxidase ลบและย่อย lactose เร็ว เข้ากับเชื้อใด", o: opts("E. coli", ["Salmonella", "Shigella", "Pseudomonas"]), why: "Salmonella และ Shigella ไม่ย่อย lactose ส่วน Pseudomonas ไม่ ferment [Lecture 2 หน้า 92-93]" },
      { q: "เชื้อใดต้องย้อม acid-fast เพราะผนังมี mycolic acid", o: opts("Mycobacterium", ["Mycoplasma", "Neisseria", "Clostridium"]), why: "Mycolic acid ทำให้สีแกรมซึมเข้าไม่ดี [Lecture 2 หน้า 41-43]" },
      { q: "Mannitol salt agar ใช้คัดเชื้อกลุ่มใด", o: opts("Staphylococci", ["Neisseria", "Enterobacteriaceae", "Streptococci"]), why: "เกลือ 7.5% ยับยั้งเชื้ออื่นส่วนใหญ่ [Lecture 2 หน้า 8-9]" }]);
  }
  shell(host, [["see", "ไขคดี", play], ["drill", "ฝึกไว", drill(api, "bact", make, "ตอบให้ไว")]]).ui();
  return { destroy() {}, dbg: { make, C, get c() { return c; } } };
}
window.MicLab.bact = { mount };
})();
