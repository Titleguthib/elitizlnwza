/* โรงประกอบไวรัส: choose genome, capsid and envelope for a named virus, see what follows from the choice, then put replication in order.
   Source: Lecture 6 (53) P2-10, P17-18, P38-39, P49-50; Lecture 7 P7-8, 17-18, 24; Lecture 8 P4, 9, 18, 37, 39, 43, 51.
   Adenovirus and poliovirus shapes are general knowledge: the slides only list Adeno- and Picornaviruses as ether resistant. */
(() => {
"use strict";
const { R, opts, shell, drill, pick, sh, order } = window.MicKit;
const GEN = { ds: ["DNA สายคู่", "#3F66B8"], pos: ["RNA สายบวก", "#2F8F63"], neg: ["RNA สายลบ", "#C2416B"] }, CAP = { ico: "Icosahedral", hel: "Helical" };
/* name, genome, capsid, envelope, segmented, bullet, note, cite */
const V = [
  ["Herpes simplex virus", "ds", "ico", 1, 0, "แฝงตัวในเซลล์ประสาทแล้วกลับมาได้", "Lecture 7 หน้า 24, 27"], ["Measles virus", "neg", "hel", 1, 0, "H จับตัวรับ F หลอมเยื่อหุ้ม", "Lecture 7 หน้า 17-18"], ["Influenza A virus", "neg", "hel", 1, 1, "Genome 8 ชิ้น จึงแลกชิ้นกันได้ (reassortment)", "Lecture 8 หน้า 18, Lecture 6 หน้า 33"],
  ["Rabies virus", "neg", "hel", 1, 0, "รูปกระสุนปืน เดินทางตามเส้นประสาทขึ้นสมอง", "Lecture 8 หน้า 51-54"], ["SARS-CoV-2", "pos", "hel", 1, 0, "Spike จับ ACE2", "Lecture 8 หน้า 43-44"], ["Dengue virus", "pos", "ico", 1, 0, "ยุงลายเป็นพาหะ", "Lecture 8 หน้า 4"],
  ["Adenovirus", "ds", "ico", 0, 0, "ไม่มี envelope จึงทน ether", "Lecture 6 หน้า 39"], ["Poliovirus", "pos", "ico", 0, 0, "อยู่ใน Picornaviridae ทน ether และกรด ติดทาง fecal-oral", "Lecture 6 หน้า 21, 38-39"]
].map(([name, g, c, e, seg, note, cite]) => ({ name, g, c, e, seg, note, cite }));
/* one drawn particle; parts not chosen yet are dashed */
function particle(g, c, e, seg) {
  const col = g ? GEN[g][1] : "#9AA3BA", hex = r => Array.from({ length: 6 }, (_, i) => { const a = i / 6 * 6.2832 - Math.PI / 2; return (150 + Math.cos(a) * r).toFixed(1) + " " + (150 + Math.sin(a) * r).toFixed(1); }).join("L");
  const wave = (y, w, two) => { const p = d => "M" + Array.from({ length: 41 }, (_, i) => (150 - w / 2 + i * w / 40).toFixed(1) + " " + (y + Math.sin(i / 40 * Math.PI * (w / 18) + d) * 9).toFixed(1)).join("L"); return `<path d="${p(0)}" fill="none" stroke="${col}" stroke-width="5" stroke-linecap="round"/>${two ? `<path d="${p(Math.PI)}" fill="none" stroke="${col}" stroke-width="5" stroke-linecap="round" opacity=".6"/>` : ""}`; };
  const env = e === 1 ? `<circle cx="150" cy="150" r="104" fill="#F7DDB0" stroke="#D39A3C" stroke-width="9"/>${Array.from({ length: 18 }, (_, i) => { const a = i / 18 * 6.2832; return `<g transform="translate(${(150 + Math.cos(a) * 108).toFixed(1)} ${(150 + Math.sin(a) * 108).toFixed(1)}) rotate(${(a * 57.2958).toFixed(1)})"><path d="M0 0h14" stroke="#B5402F" stroke-width="5"/><circle cx="18" r="${i % 3 ? 6 : 4.5}" fill="${i % 3 ? "#E0705A" : "#7A5AA8"}"/></g>`; }).join("")}` : e === 0 ? "" : '<circle cx="150" cy="150" r="104" fill="none" stroke="#9AA3BA" stroke-width="3" stroke-dasharray="7 9"/>';
  const cap = c === "ico" ? `<path d="M${hex(74)}z" fill="#DCE7FF" stroke="#4664B0" stroke-width="7" stroke-linejoin="round"/><path d="M${hex(74).replace(/L/g, "M150 150L").replace(/^/, "150 150L")}" stroke="#4664B0" stroke-width="1.500" opacity=".35" fill="none"/>` : c === "hel" ? "" : `<path d="M${hex(74)}z" fill="none" stroke="#9AA3BA" stroke-width="3" stroke-dasharray="7 9"/>`;
  /* one unbroken strand that turns back once; influenza has eight separate pieces */
  const row = (x, y, n, d) => Array.from({ length: n }, (_, i) => [x + i * d, y + Math.sin(i * .9) * 8]), str = c !== "hel" ? [] : seg ? [108, 136, 164, 192].flatMap(y => [row(86, y, 4, 15), row(169, y, 4, 15)]) : [[...row(82, 126, 11, 13.6), [231, 140], [231, 160], ...row(82, 174, 11, 13.6).reverse()]];
  const beads = str.flat().map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="8" fill="#BFD0FA" stroke="#4664B0" stroke-width="2"/>`).join("");
  const gen = c === "hel" ? str.map(s => `<path d="M${s.map(p => p[0].toFixed(1) + " " + p[1].toFixed(1)).join("L")}" fill="none" stroke="${col}" stroke-width="4" stroke-linejoin="round"/>`).join("") : wave(150, 96, g === "ds");
  return `<svg viewBox="0 0 300 300" role="img" aria-label="อนุภาคไวรัสที่กำลังประกอบ" style="display:block;width:100%;max-width:300px;margin-inline:auto">${env}${cap}${beads}${gen}</svg>`;
}
const REP = [["Attachment", "โปรตีนผิวจับตัวรับบนเซลล์ จึงเลือกติดได้เฉพาะบางเซลล์"], ["Penetration", "เข้าไปในเซลล์"], ["Uncoating", "ถอด capsid ปล่อย genome ยา amantadine ขวางขั้นนี้ของ influenza A"], ["สร้าง early protein", "ได้เอนไซม์ไว้จำลอง genome"], ["จำลอง nucleic acid", "เพิ่มสำเนา genome"], ["สร้าง late protein", "ได้โปรตีนโครงสร้าง เช่น capsid"], ["Assembly", "ประกอบเป็นอนุภาคใหม่"], ["Release", "ออกจากเซลล์ oseltamivir ขวางการหลุดของ influenza"]];

function mount(host, api) {
  let v = V[1], g = null, c = null, e = null, res = null;
  const next = () => { const st = api.load("virus") || {}, L = V.filter(x => !(st.built || []).includes(x.name)); const P = (L.length ? L : V).filter(x => x !== v); v = pick(P.length ? P : V); g = c = e = res = null; };
  const build = box => {
    const draw = f => { const st = api.load("virus") || {}, n = (st.built || []).length, full = g && c && e !== null;
      const row = (k, t, L, val) => `<div style="margin-top:12px"><b style="font-size:15px">${t}</b><div class="picks" style="margin-top:6px" id="r${k}">${L.map(([a, x]) => `<button class="pk ${res && String(a) === String({ g: v.g, c: v.c, e: v.e }[k]) ? "good" : res && String(a) === String(val) ? "ng" : ""}" data-${k}="${a}" aria-pressed="${String(val) === String(a)}" ${res ? "disabled" : ""}>${x}</button>`).join("")}</div></div>`;
      const facts = []; if (g) facts.push({ ds: "DNA มีกลไกแก้คำผิดของเซลล์ช่วย จึงกลายพันธุ์น้อยกว่า RNA", pos: "สายบวกเป็น mRNA ได้ทันที", neg: "สายลบต้องพก RNA polymerase มาเอง" }[g]); if (e !== null) facts.push(e ? "มี envelope จึงถูก ether และสบู่ทำลายง่าย" : "ไม่มี envelope จึงทน ether และอยู่นอกตัวได้ดีกว่า");
      box.innerHTML = `<section class="card"><div class="lab2"><div id="vp">${particle(g, c, e, res && v.seg)}</div><div><div class="casebar"><h3 style="margin:0">ประกอบ ${v.name}</h3><span class="mut small">สำเร็จแล้ว ${n} จาก ${V.length}</span></div>${row("g", "Genome", Object.entries(GEN).map(([a, x]) => [a, x[0]]), g)}${row("c", "Capsid", Object.entries(CAP), c)}${row("e", "Envelope", [[1, "มี"], [0, "ไม่มี"]], e)}<div class="picks" style="margin-top:16px"><button class="btn pri" id="ck" ${full && !res ? "" : "disabled"}>ส่งตรวจ</button><button class="btn" id="nx">${res ? "ตัวต่อไป" : "เปลี่ยนตัว"}</button></div></div></div><p class="say" aria-live="polite">${res ? `<b>${res[0] ? "ถูกครบสามชิ้น" : "ยังไม่ใช่ ชิ้นที่ถูกคือสีเขียว"}</b> ${GEN[v.g][0]} ${CAP[v.c]} ${v.e ? "มี" : "ไม่มี"} envelope ${v.note} [${v.cite}]` : facts.length ? facts.join(" · ") : "เลือกทีละชิ้น ระหว่างทางจะบอกว่าแต่ละชิ้นมีผลอย่างไร"}</p></section>`; if (f) { const q = box.querySelector(f); if (q && !q.disabled) q.focus({ preventScroll: true }); } };
    box.onclick = ev => { const b = ev.target.closest("button"); if (!b || b.disabled) return; const d = b.dataset; if (d.g) { g = d.g; draw(`[data-g="${g}"]`); } else if (d.c) { c = d.c; draw(`[data-c="${c}"]`); } else if (d.e) { e = +d.e; draw(`[data-e="${e}"]`); } else if (b.id === "nx") { next(); draw('[data-g="ds"]'); } else if (b.id === "ck") { const ok = g === v.g && c === v.c && e === v.e; res = [ok]; if (ok) { const st = api.load("virus") || {}; api.save("virus", { ...st, built: [...new Set([...(st.built || []), v.name])] }); } api.did("virus", ok); draw("#nx"); } }; draw();
  };
  function make() {
    const t = R(7); if (t === 0) { const x = pick(V), n = { ds: "DNA สายคู่", pos: "RNA สายบวก", neg: "RNA สายลบ" }; return { q: `Genome ของ ${x.name} เป็นแบบใด`, o: opts(n[x.g], [...Object.values(n), "DNA สายเดี่ยว"]), why: `${x.note} [${x.cite}]` }; }
    if (t === 1) { const a = pick(V.filter(x => !x.e)), W = sh(V.filter(x => x.e)).map(x => x.name); return { q: "ไวรัสใดทนต่อ ether", o: opts(a.name, W), why: `${a.name} ไม่มี envelope ส่วนตัวอื่นมีชั้นไขมันที่ ether ละลายได้ [Lecture 6 หน้า 39]` }; }
    return pick([
      { q: "ไวรัสกลุ่มใดต้องมี RNA polymerase ติดมาในอนุภาค", o: opts("RNA สายลบ", ["RNA สายบวก", "DNA สายคู่ในนิวเคลียส", "ทุกกลุ่มเหมือนกัน"]), why: "สายลบอ่านเป็นโปรตีนไม่ได้ ต้องสร้างสายคู่สมก่อน และเซลล์ไม่มีเอนไซม์นี้ให้ [Lecture 6 หน้า 3]" },
      { q: "สกัด genome เปล่าของไวรัสใส่เข้าเซลล์แล้วเกิดไวรัสใหม่ได้ เข้ากับกลุ่มใด", o: opts("RNA สายบวก", ["RNA สายลบ", "Retrovirus", "ไม่มีกลุ่มใดทำได้"]), why: "RNA สายบวกทำหน้าที่ mRNA ได้ทันที genome เปล่าจึง infectious [Lecture 6 หน้า 3]" },
      { q: "หมูติดไข้หวัดใหญ่จากคนและนกพร้อมกัน แล้วได้สายพันธุ์ใหม่ที่ต่างจากเดิมมาก เรียกว่าอะไร", o: opts("Antigenic shift", ["Antigenic drift", "Latency", "Complementation"]), why: "เกิดจาก reassortment ของ genome ที่เป็นชิ้น ส่วน drift มาจาก point mutation สะสม [Lecture 6 หน้า 33-36]" },
      { q: "Oseltamivir ขวางขั้นใดของ influenza", o: opts("Release", ["Attachment", "Uncoating", "Assembly"]), why: "ยับยั้ง neuraminidase อนุภาคใหม่จึงหลุดจากเซลล์ไม่ได้ [Lecture 8 หน้า 37]" },
      { q: "เริมหายแล้วแต่กลับมาเป็นซ้ำเมื่อเครียด เป็นการติดเชื้อแบบใด", o: opts("Latent infection", ["Acute infection", "Chronic infection", "Slow infection"]), why: "ไวรัสซ่อนในเซลล์และแยกเชื้อไม่ได้ พอถูกกระตุ้นจึงเพิ่มจำนวนใหม่ [Lecture 6 หน้า 24-25]" },
      { q: "ทำไมยาปฏิชีวนะรักษาหวัดจากไวรัสไม่ได้", o: opts("ไวรัสใช้ระบบของเซลล์เรา", ["ไวรัสดื้อยาเร็วเกินไป", "ยาเข้าเซลล์ได้มากเกินไป", "ไวรัสมีผนังหนาเกินไป"]), why: "ไวรัสไม่มี ribosome หรือผนังเซลล์ที่ยาปฏิชีวนะออกฤทธิ์ ต้องอาศัยเอนไซม์และพลังงานของ host [Lecture 6 หน้า 23]" }]);
  }
  shell(host, [["build", "ประกอบไวรัส", build], ["rep", "เรียงการเพิ่มจำนวน", order(api, "virus", "rep", REP, "แปดขั้นในเซลล์หนึ่งเซลล์", "กดการ์ดตามลำดับ พลาดได้ไม่เกิน 2 ครั้ง", "[Lecture 6 หน้า 10, Lecture 8 หน้า 37]")], ["drill", "ฝึก", drill(api, "virus", make, "คิดแบบไวรัส")]]).ui();
  return { destroy() {}, dbg: { make, V, particle, get cur() { return v; } } };
}
window.MicLab.virus = { mount };
})();
