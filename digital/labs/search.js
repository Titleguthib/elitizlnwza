/* ค้นให้เจอ: a pocket search engine over 14 made-up pages that obeys the operators of L09 P19-79.
   Every page, site and file here is invented. Only the operators that the slides teach are understood. */
(() => {
"use strict";
const { R, pick, sh, esc, opts, shell, drill } = window.DigKit;
/* [title, url, type, text] */
const D = [
  ["คู่มือวัคซีนไข้หวัดใหญ่", "vaccine.clinic-a.go.th/flu-guide.pdf", "pdf", "วัคซีนไข้หวัดใหญ่ ฉีดปีละครั้ง กลุ่มเสี่ยง ผู้สูงอายุ ปี 2566"],
  ["วัคซีนไข้หวัดใหญ่คืออะไร", "health-news.com/flu-vaccine", "html", "วัคซีนไข้หวัดใหญ่ ราคา 700 บาท จองคิวออนไลน์ โฆษณา"],
  ["สถิติผู้ป่วยไข้เลือดออก", "data.clinic-a.go.th/dengue-2565.xlsx", "xlsx", "ไข้เลือดออก จำนวนผู้ป่วย รายจังหวัด ปี 2565"],
  ["งานวิจัย หุ่นยนต์ช่วยเดิน", "robotics.uni-b.ac.th/gait.pdf", "pdf", "หุ่นยนต์ช่วยเดิน ฟื้นฟูผู้ป่วยหลอดเลือดสมอง ผลการทดลอง ปี 2564"],
  ["หุ่นยนต์ช่วยเดิน รีวิวหนัง", "movie-fan.com/robot-walk", "html", "หนัง หุ่นยนต์ช่วยเดิน กลับบ้าน รีวิว ให้ 4 ดาว"],
  ["สไลด์ การอ่านภาพเอกซเรย์", "med.uni-b.ac.th/xray.ppt", "ppt", "ภาพเอกซเรย์ปอด การอ่านภาพ นักศึกษาแพทย์ ปี 2566"],
  ["AI อ่านภาพเอกซเรย์ปอด", "tech-daily.com/ai-xray", "html", "AI ภาพเอกซเรย์ปอด ข่าว โรงพยาบาล ปี 2567"],
  ["AI กับการแพทย์", "med.uni-b.ac.th/ai-medicine.pdf", "pdf", "AI การแพทย์ ภาพเอกซเรย์ปอด ความแม่นยำ ผลการทดลอง ปี 2567"],
  ["เครื่องวัดความดัน ราคาถูก", "shop-c.com/bp-monitor", "html", "เครื่องวัดความดัน ราคา 990 บาท ส่งฟรี โฆษณา"],
  ["วิธีวัดความดันที่บ้าน", "vaccine.clinic-a.go.th/bp-home", "html", "วัดความดันที่บ้าน นั่งพัก 5 นาที ผู้สูงอายุ"],
  ["ความดันโลหิตสูง แนวทางรักษา", "med.uni-b.ac.th/hypertension.pdf", "pdf", "ความดันโลหิตสูง แนวทางรักษา ผู้สูงอายุ ปี 2563"],
  ["แจกฟรี แอปนับก้าว", "app-store-d.com/steps", "html", "แอปนับก้าว นาฬิกาอัจฉริยะ โฆษณา"],
  ["นาฬิกาอัจฉริยะวัดชีพจร", "tech-daily.com/smartwatch", "html", "นาฬิกาอัจฉริยะ วัดชีพจร ราคา 2500 บาท รีวิว"],
  ["ตารางเรียน Digital", "med.uni-b.ac.th/timetable.xlsx", "xlsx", "ตารางเรียน นักศึกษาแพทย์ Digital ปี 2567"]
];
const low = s => s.toLowerCase(), OPS = ["site", "filetype", "intitle", "inurl", "intext"];
/* text -> groups joined by OR; each group is a list of tests that must all pass. Returns notes on what was understood. */
function parse(q) {
  const T = [], say = []; q = q.replace(/[“”]/g, '"'); const re = /(-?)(?:([a-zA-Z]+):("[^"]*"|\S*)|"([^"]*)"|(\S+))/g; let m;
  while ((m = re.exec(q))) { const neg = m[1] === "-"; let [, , op, arg, ph, w] = m;
    if (op && OPS.includes(op.toLowerCase())) { op = op.toLowerCase(); arg = arg.replace(/"/g, ""); if (!arg) { say.push(`${op}: ตามด้วยช่องว่าง จึงไม่ทำงานเป็นคำสั่ง`); T.push({ k: "w", v: op }); continue; } T.push({ k: op, v: low(arg).replace(/^\.|^www\./, ""), neg }); }
    else if (op) T.push({ k: "w", v: low(m[0].replace(/^-/, "")), neg });
    else if (ph !== undefined) { if (ph.trim()) T.push({ k: "p", v: low(ph.trim()), neg }); }
    else if (w === "OR" || w === "|") T.push({ k: "OR" }); else if (w === "AND") continue;
    else if (/^\d+\.\.\d+$/.test(w)) { const [a, b] = w.split("..").map(Number); T.push({ k: "n", a, b, neg }); }
    else if (w === "*") continue; else if (w !== ":" && w !== "-") T.push({ k: "w", v: low(w), neg }); }
  /* OR ties only the two terms beside it, as in Google; everything else is AND */
  const G = []; for (let i = 0; i < T.length; i++) { if (T[i].k === "OR") { const n = T[i + 1]; if (G.length && n && n.k !== "OR") { G[G.length - 1].push(n); i++; } } else G.push([T[i]]); } return { G, say };
}
const hit = (d, t) => { const [ti, url, ty, tx] = d.map(low), host = url.split("/")[0], all = ti + " " + tx; let r = true;
  if (t.k === "site") r = host === t.v || host.endsWith("." + t.v) || url.startsWith(t.v); else if (t.k === "filetype") r = ty === t.v; else if (t.k === "intitle") r = ti.includes(t.v); else if (t.k === "inurl") r = url.includes(t.v); else if (t.k === "intext") r = tx.includes(t.v);
  else if (t.k === "n") r = (all.match(/\d+/g) || []).some(x => +x >= t.a && +x <= t.b); else if (t.k === "p" && t.v.includes("*")) r = new RegExp(t.v.split("*").map(x => x.trim().replace(/[.+?^${}()|[\]\\]/g, "\\$&")).join("\\s*\\S+\\s*")).test(all); else r = all.includes(t.v); return t.neg ? !r : r; };
const run = q => { const { G, say } = parse(q); return { ids: G.length ? D.map((d, i) => i).filter(i => G.every(g => g.some(t => hit(D[i], t)))) : [], G, say }; };
/* missions: the goal in words, and one query that reaches it. What counts is the result list, so any query that gives the same list is right. */
const M = [
  ["หาเรื่องวัคซีน เฉพาะเว็บของหน่วยงานรัฐไทย (go.th)", "วัคซีน site:go.th", "site: จำกัดเว็บ เขียนติดกันโดยไม่เว้นวรรค"],
  ["หาไฟล์ pdf ทุกไฟล์ที่พูดถึงผู้สูงอายุ", "ผู้สูงอายุ filetype:pdf", "filetype: ตามด้วยนามสกุลไฟล์"],
  ["หาหุ่นยนต์ช่วยเดิน แต่ไม่เอาหน้าที่เกี่ยวกับหนัง", "หุ่นยนต์ช่วยเดิน -หนัง", "ใส่ - ติดหน้าคำที่ไม่ต้องการ"],
  ["หาภาพเอกซเรย์ปอด เฉพาะเว็บมหาวิทยาลัย (ac.th)", "ภาพเอกซเรย์ปอด site:ac.th", "site: ใช้กับโดเมนท้ายเว็บก็ได้"],
  ["หาไฟล์ pdf หรือ ppt ในเว็บ med.uni-b.ac.th", "site:med.uni-b.ac.th filetype:pdf OR filetype:ppt", "OR ต้องเป็นตัวพิมพ์ใหญ่ คั่นระหว่างสองคำสั่ง"],
  ["หาหน้าที่มีคำว่า AI อยู่ในชื่อหน้า และเป็นไฟล์ pdf", "intitle:AI filetype:pdf", "intitle: ค้นเฉพาะชื่อหน้า"],
  ["หาสินค้าที่มีตัวเลขราคาอยู่ระหว่าง 500 ถึง 1000", "ราคา 500..1000", ".. ใส่ระหว่างตัวเลขสองตัว ไม่เว้นวรรค"],
  ["หานาฬิกาอัจฉริยะ แต่ตัดหน้าที่เป็นโฆษณา", "นาฬิกาอัจฉริยะ -โฆษณา", "ใส่ - ติดหน้าคำที่ไม่ต้องการ"],
  ["หาเรื่องความดัน จากเว็บ go.th หรือ ac.th", "ความดัน site:go.th OR site:ac.th", "site: ใช้สองครั้งได้ คั่นด้วย OR"],
  ["หาหน้าที่ URL มีคำว่า xray", "inurl:xray", "inurl: ค้นในที่อยู่เว็บ"]
];
const mark = (s, G) => { let h = esc(s); const W = [...new Set(G.flat().filter(t => !t.neg && ["w", "p", "intitle", "intext"].includes(t.k) && !t.v.includes("*")).map(t => t.v))].sort((a, b) => b.length - a.length).slice(0, 4); for (const w of W) if (w.length > 1) h = h.replace(new RegExp(esc(w).replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![^<]*>)", "ig"), "<mark>$&</mark>"); return h; };
const list = (ids, G) => ids.map(i => `<li><b>${mark(D[i][0], G)}</b> <span class="mut small">[${D[i][2]}]</span><br><span class="mono small" style="color:var(--pine);overflow-wrap:anywhere">${esc(D[i][1])}</span><br><span class="small">${mark(D[i][3], G)}</span></li>`).join("");

function mount(host, api) {
  let order = sh(M.map((_, i) => i)), at = 0, q = "", won = false, tries = 0, help = false;
  const st = () => Object.assign({ n: 0, ok: 0, run: 0, best: 0, done: [] }, api.load("search"));
  const see = box => {
    const draw = foc => { const m = M[order[at]], r = q.trim() ? run(q) : null, d = st().done.length;
      box.innerHTML = `<section class="card"><div class="casebar"><b>ภารกิจ ${at + 1} จาก ${M.length}</b><span class="mut small">ผ่านแล้ว ${d} ภารกิจ</span></div><p class="dq2" style="margin:8px 0 12px">${m[0]}</p>
      <form id="fm" class="row" style="gap:8px;flex-wrap:nowrap"><input class="inp mono" id="qi" value="${esc(q)}" aria-label="คำค้น" autocomplete="off" spellcheck="false" placeholder="พิมพ์คำค้น"><button class="btn pri" type="submit" style="flex:none">ค้นหา</button></form>
      <div class="picks" style="margin-top:10px">${["site:", "filetype:", "intitle:", "inurl:", '" "', "-", " OR ", ".."].map(o => `<button class="pk mono" data-op="${esc(o)}">${esc(o.trim() || o)}</button>`).join("")}</div>
      ${won ? `<div class="reveal"><b>ตรงภารกิจ</b><p style="margin:4px 0 12px;line-height:1.6">${m[2]} <span class="mut small">[L09 หน้า 19 ถึง 79]</span></p><button class="btn pri" data-a="next">ภารกิจต่อไป</button></div>` : r ? `<p class="say" aria-live="polite">${r.say.length ? esc(r.say[0]) + "<br>" : ""}${tell(r.ids, run(m[1]).ids)}</p>` : `<p class="say">ในคลังจำลองนี้มี ${D.length} หน้า ค้นให้เหลือเฉพาะหน้าที่ภารกิจต้องการ</p>`}
      ${won ? "" : `<div class="row" style="margin-top:12px"><button class="btn sm" data-a="hint">ขอใบ้</button><button class="btn sm ghost" data-a="next">ข้ามไปก่อน</button></div>${help ? `<p class="mut" style="margin:8px 0 0">${m[2]} เช่น <span class="mono">${esc(m[1])}</span></p>` : ""}`}</section>
      <section class="card"><h3 style="margin:0 0 10px">${r ? `ผลลัพธ์ ${r.ids.length} หน้า` : `ทั้งหมดในคลังจำลอง`}</h3><ul class="hits">${list(r ? r.ids : D.map((_, i) => i), r ? r.G : [])}</ul>${r && !r.ids.length ? '<p class="mut" style="margin:0">ไม่พบหน้าใด ลองลดเงื่อนไขลง</p>' : ""}</section>`;
      const i = box.querySelector("#qi"); if (foc) { i.focus({ preventScroll: true }); i.setSelectionRange(foc, foc); } if (won) box.querySelector("[data-a=next]").focus({ preventScroll: true }); };
    const tell = (a, b) => { const x = a.filter(i => !b.includes(i)).length, y = b.filter(i => !a.includes(i)).length; return `ยังไม่ตรง ${[x ? `มีหน้าที่ไม่ต้องการติดมา ${x} หน้า` : "", y ? `หน้าที่ต้องการหายไป ${y} หน้า` : ""].filter(Boolean).join(" และ")}`; };
    box.onsubmit = e => { e.preventDefault(); if (won) return; q = box.querySelector("#qi").value; if (!q.trim()) return; const a = run(q).ids, b = run(M[order[at]][1]).ids; won = a.length === b.length && a.every(i => b.includes(i)); tries++; if (won) { const s = st(); s.n++; if (!help) s.ok++; if (!s.done.includes(order[at])) s.done.push(order[at]); api.save("search", { ...api.load("search"), ...s }); api.did("search", true); } const y = scrollY; draw(q.length); scrollTo(0, y); };
    box.onclick = e => { const b = e.target.closest("button"); if (!b) return; const i = box.querySelector("#qi"), v = i.value; if (b.dataset.op) { const o = b.dataset.op, p = i.selectionStart ?? v.length; let t = o, c; if (o === '" "') { t = '""'; c = 1; } else { if (/[a-z]:|^-$/.test(o) && p && v[p - 1] !== " ") t = " " + o; c = t.length; } i.value = v.slice(0, p) + t + v.slice(p); i.focus(); i.setSelectionRange(p + c, p + c); }
      else if (b.dataset.a === "hint") { q = v; help = true; draw(); } else if (b.dataset.a === "next") { at = (at + 1) % M.length; if (!at) order = sh(order); q = ""; won = help = false; draw(1); } };
    draw();
  };
  const Q2 = [
    [() => { const w = pick(["เบาหวาน", "วัณโรค", "ไข้เลือดออก", "ภูมิแพ้"]), t = pick(["pdf", "ppt", "docx"]); return ["หาไฟล์ " + t + " เรื่อง" + w, `${w} filetype:${t}`, [`${w} filetype: ${t}`, `${w} site:${t}`, `${w} -${t}`, `${w} intitle:${t}`], "filetype: จำกัดชนิดไฟล์ และต้องเขียนติดกัน", "19 และ 26"]; }],
    [() => { const w = pick(["ทุนวิจัย", "ตารางสอบ", "ผลตรวจน้ำ", "ข่าวโรคระบาด"]), s = pick(["psu.ac.th", "go.th", "who.int"]); return [`หา${w} เฉพาะในเว็บ ${s}`, `${w} site:${s}`, [`${w} site: ${s}`, `${w} filetype:${s}`, `${w} intitle:${s}`, `${w} -site:${s}`], "site: จำกัดให้ค้นในเว็บนั้น ถ้าเว้นวรรคจะเป็นการค้นธรรมดา", "19 และ 28"]; }],
    [() => { const [a, b] = pick([["jaguar", "car"], ["python", "snake"], ["mercury", "planet"], ["apple", "phone"]]); return [`หา ${a} แต่ไม่เอาผลที่มีคำว่า ${b}`, `${a} -${b}`, [`${a} OR ${b}`, `${a} AND ${b}`, `"${a} ${b}"`, `${a} * ${b}`], "ใส่ - ติดหน้าคำที่จะตัดออก", "74"]; }],
    [() => { const [a, b] = pick([["stroke", "seizure"], ["asthma", "COPD"], ["MRI", "CT"]]); return [`หาหน้าที่พูดถึง ${a} หรือ ${b} อย่างใดอย่างหนึ่งก็ได้`, `${a} OR ${b}`, [`${a} AND ${b}`, `"${a} ${b}"`, `${a} -${b}`, `${a}..${b}`], "OR ได้ผลที่ตรงอย่างน้อยหนึ่งคำ", "64"]; }],
    [() => { const p = pick(["time in range", "door to balloon time", "early warning score"]); return [`หาวลี ${p} ที่เรียงคำตรงตามนี้ทุกคำ`, `"${p}"`, [p, `${p.split(" ").join(" OR ")}`, `${p.replace(" ", " * ")}`, `-${p}`], "เครื่องหมายคำพูดใช้ค้นวลีตรงตัว", "24"]; }],
    [() => { const a = pick([[2010, 2015], [1995, 1999], [2020, 2024]]); return [`หางานวิจัยที่มีเลขปีอยู่ในช่วง ${a[0]} ถึง ${a[1]}`, `งานวิจัย ${a[0]}..${a[1]}`, [`งานวิจัย ${a[0]}-${a[1]}`, `งานวิจัย "${a[0]} ${a[1]}"`, `งานวิจัย ${a[0]} * ${a[1]}`, `งานวิจัย ${a[0]} AND ${a[1]}`], ".. คือช่วงตัวเลข", "70"]; }],
    [() => ["หาหน้าที่คำว่า insulin อยู่ในชื่อหน้า", "intitle:insulin", ["inurl:insulin", "intext:insulin", "site:insulin", "filetype:insulin"], "intitle: คือชื่อหน้า inurl: คือที่อยู่เว็บ intext: คือเนื้อหา", "32 ถึง 41"]],
    [() => ["หาวลีที่จำได้แค่คำแรกกับคำสุดท้าย คือ educational กับ program", '"educational * program"', ['"educational - program"', '"educational .. program"', '"educational program"', "educational OR program"], "* แทนคำที่ไม่รู้", "76"]]
  ];
  const make = () => { const [goal, right, wrong, why, pg] = pick(Q2)[0](); return { q: goal, mono: 1, o: opts(esc(right), sh(wrong).map(esc)), why: `${why} [L09 หน้า ${pg}]` }; };
  const s = shell(host, [["see", "ภารกิจค้นหา", see], ["drill", "เลือกคำค้น", drill(api, "search", make, "คำค้นไหนตรงที่สุด")]]); s.ui();
  return { destroy() {}, dbg: { make, run, M, D, Q2 } };
}
window.DigLab.search = { mount };
})();
