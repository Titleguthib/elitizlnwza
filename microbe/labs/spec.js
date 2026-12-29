/* โต๊ะรับสิ่งส่งตรวจ: you are at the lab counter; take it or turn it away, then sort what goes in the fridge.
   Source: Clinical Microbiology Specimen (53) P10-19 = S53, L.10 (52) P9-49 = S52. People and requests are invented. */
(() => {
"use strict";
const { R, opts, shell, drill, pick, sh } = window.MicKit;
/* what, how it came, take it?, why, cite */
const Q = [
  ["เลือดเพาะเชื้อ", ["เจาะก่อนให้ยา สองชุดจากคนละแขน", "ติดฉลากครบ ส่งที่อุณหภูมิห้อง"], 1, "ครบทั้งก่อนให้ยา คนละตำแหน่ง และไม่แช่เย็น", "S53 หน้า 10-11"],
  ["เลือดเพาะเชื้อ", ["เจาะได้หนึ่งชุด", "แช่ตู้เย็นข้ามคืนรอส่ง"], 0, "ขวดเลือดเพาะเชื้อห้ามแช่ตู้เย็น เชื้อที่บอบบางตายได้", "S53 หน้า 10-11"],
  ["ปัสสาวะ", ["เก็บช่วงกลาง หลังทำความสะอาด", "ส่งถึงแล็บใน 1 ชั่วโมง"], 1, "Midstream และส่งภายใน 2 ชั่วโมง", "S53 หน้า 13-14"],
  ["ปัสสาวะ", ["ดูดจากถุงรองปัสสาวะ", "ติดฉลากครบ"], 0, "ปัสสาวะในถุงมีเชื้อเติบโตค้าง ต้องเก็บจากสายสวนโดยตรง", "S53 หน้า 13-14"],
  ["ปัสสาวะ", ["เก็บช่วงกลาง", "วางไว้บนโต๊ะ 6 ชั่วโมงแล้วค่อยส่ง"], 0, "เกิน 2 ชั่วโมงโดยไม่แช่ 4°C เชื้อเพิ่มจำนวนจนแปลผลไม่ได้", "S53 หน้า 13-14"],
  ["น้ำไขสันหลัง", ["หลอดที่ 2 ปิดสนิท", "รีบส่งที่อุณหภูมิห้องใน 30 นาที"], 1, "ส่งหลอดที่ 2 ภายใน 1 ชั่วโมงและไม่แช่เย็นตามสไลด์", "S53 หน้า 13, 16"],
  ["เสมหะ", ["บ้วนปากด้วยน้ำเปล่า ไอจากลึกๆ", "ย้อมกรัมคัดกรองแล้วเป็นเสมหะจริง"], 1, "บ้วนปากด้วยน้ำเปล่าลดเชื้อในปาก โดยไม่ฆ่าเชื้อที่ต้องการหา", "S53 หน้า 14"],
  ["หนองจากฝีลึก หาเชื้อไม่ใช้ออกซิเจน", ["ป้ายด้วย swab แห้ง", "ใส่หลอดธรรมดา"], 0, "เชื้อไม่ใช้ออกซิเจนตายเมื่อถูกอากาศ ต้องใช้ภาชนะไร้ออกซิเจนหรือ thioglycollate", "S53 หน้า 19"],
  ["หนองในกระบอกฉีดยา", ["ดูดจากฝีโดยตรง", "มีเข็มติดปลายมาด้วย"], 0, "ต้องถอดเข็มและปิดจุกก่อนส่ง ไม่อย่างนั้นคนรับถูกตำได้", "S52 หน้า 47, 65"],
  ["หนองจากท่อปัสสาวะ หา gonococcus", ["แช่น้ำแข็งมา", "ติดฉลากครบ"], 0, "Neisseria gonorrhoeae ไม่ทนความเย็น ห้ามแช่", "S53 หน้า 18, S52 หน้า 57"],
  ["ชิ้นเนื้อจากแผล", ["ใส่ภาชนะปลอดเชื้อ ปิดแน่น", "ไม่มีชื่อบนฉลาก"], 0, "ไม่ติดฉลากเป็นเหตุปฏิเสธข้อแรก เพราะไม่รู้ว่าเป็นของใคร", "S52 หน้า 47"],
  ["อุจจาระ สงสัย Shigella", ["ใส่ transport medium", "เก็บตอนท้องเสียวันแรก"], 1, "Shigella ตายง่าย ถ้าทำไม่ได้ใน 1 ชั่วโมงให้ใส่ transport medium", "S53 หน้า 15"],
  ["อุจจาระเพาะเชื้อ", ["คนไข้นอนโรงพยาบาลมา 8 วันแล้วเพิ่งท้องเสีย", "ขอเพาะเชื้อตามปกติ"], 0, "ท้องเสียหลังนอนเกิน 3 วัน ให้ส่งหา toxin ของ Clostridioides difficile แทน", "S52 หน้า 59"],
  ["เนื้อเยื่อปอด", ["ตัดชิ้นเนื้อใส่ภาชนะปลอดเชื้อ", "ฉลากกับใบส่งตรวจตรงกัน"], 1, "ชิ้นเนื้อดีกว่า swab และข้อมูลตรงกัน", "S52 หน้า 9-12, 64"]
];
/* 1 = fridge 2-8 C, 0 = room temperature. Sputum and wounds are left out: the slides give both answers (S52 P33-35 against P58, P60 and S53 P17) */
const TMP = [["ปัสสาวะ", 1], ["อุจจาระ", 1], ["เลือดเพาะเชื้อ", 0], ["น้ำไขสันหลัง", 0], ["ไขกระดูก", 0], ["หนองจากอวัยวะเพศ", 0], ["ขูดกระจกตา", 0], ["ป้ายคอ", 0], ["หาปรสิต", 0]];
const icon = n => /เลือด/.test(n) ? '<path d="M22 8h16v8l3 6v26a5 5 0 0 1-5 5H24a5 5 0 0 1-5-5V22l3-6z" fill="#fff" stroke="#2B2622" stroke-width="2.500"/><path d="M20.500 32h19v16a4 4 0 0 1-4 4h-11a4 4 0 0 1-4-4z" fill="#B3263A"/>' : /ปัสสาวะ$/.test(n) || n === "ปัสสาวะ" ? '<path d="M14 18h32l-4 34H18z" fill="#fff" stroke="#2B2622" stroke-width="2.500"/><path d="M16.500 32h27L41.500 50h-23z" fill="#E9C243"/><rect x="11" y="10" width="38" height="9" rx="3" fill="#4F7FD9" stroke="#2B2622" stroke-width="2.500"/>' : /ไขสันหลัง/.test(n) ? '<path d="M22 12h16v34a8 8 0 0 1-16 0z" fill="#EAF6FB" stroke="#2B2622" stroke-width="2.500"/><rect x="19" y="6" width="22" height="9" rx="3" fill="#8E7BE8" stroke="#2B2622" stroke-width="2.500"/>' : /กระบอก/.test(n) ? '<g transform="rotate(35 30 30)" stroke="#2B2622" stroke-width="2.500"><rect x="21" y="16" width="18" height="28" rx="3" fill="#fff"/><path d="M23 30h14v12H23z" fill="#D8B24A" stroke="none"/><path d="M30 44v14M30 16V6M23 6h14" fill="none"/></g>' : '<path d="M14 20h32v26a7 7 0 0 1-7 7H21a7 7 0 0 1-7-7z" fill="#fff" stroke="#2B2622" stroke-width="2.500"/><rect x="11" y="11" width="38" height="10" rx="4" fill="#C0455A" stroke="#2B2622" stroke-width="2.500"/><ellipse cx="30" cy="42" rx="11" ry="6" fill="#B98A5E"/>';
function mount(host, api) {
  let bag = [], cur = null, ans = null, tp = null, tl = [], tr = null;
  const deal = () => { if (!bag.length) bag = sh(Q); cur = bag.pop(); ans = null; };
  const desk = box => { if (!cur) deal(); const draw = f => { const st = api.load("spec") || {}, ok = ans !== null && ans === cur[2];
      box.innerHTML = `<section class="card"><div class="casebar"><h3 style="margin:0">มีคนมาส่งของ</h3><span class="mut small">ตัดสินถูก ${st.desk || 0} ราย</span></div><div class="client"><svg width="74" height="74" viewBox="0 0 60 60" aria-hidden="true" style="flex:none">${icon(cur[0])}</svg><div><b>${cur[0]}</b>${cur[1].map(t => `<small>${t}</small>`).join("")}</div></div><div class="verd" style="grid-template-columns:1fr 1fr">${[[1, "รับไว้", "good"], [0, "ไม่รับ", "ng"]].map(([v, n, c]) => `<button class="${c} ${ans === null ? "" : v === cur[2] ? "hit" : v === ans ? "miss dim" : "dim"}" data-v="${v}" ${ans === null ? "" : "disabled"}>${n}</button>`).join("")}</div>${ans === null ? "" : `<p class="say" aria-live="polite"><b>${ok ? "ถูกแล้ว" : cur[2] ? "รายนี้รับได้" : "รายนี้รับไม่ได้"}</b> ${cur[3]} [${cur[4]}]</p><button class="btn pri" id="nx" style="margin-top:12px">รายต่อไป</button>`}</section>`; if (f) { const n = box.querySelector(f); if (n) n.focus({ preventScroll: true }); } };
    box.onclick = e => { const b = e.target.closest("button"); if (!b || b.disabled) return; if (b.dataset.v) { ans = +b.dataset.v; const ok = ans === cur[2]; if (ok) { const st = api.load("spec") || {}; api.save("spec", { ...st, desk: (st.desk || 0) + 1 }); } api.did("spec", ok); draw("#nx"); } else if (b.id === "nx") { deal(); draw('[data-v="1"]'); } }; draw(); };
  const temp = box => { const next = () => { if (!tl.length) tl = sh(TMP); tp = tl.pop(); tr = null; }; if (!tp) next(); const draw = f => {
      box.innerHTML = `<section class="card"><h3 style="margin:0">ยังส่งไม่ได้ตอนนี้ เก็บไว้ที่ไหน</h3><div class="client"><svg width="74" height="74" viewBox="0 0 60 60" aria-hidden="true" style="flex:none">${icon(tp[0])}</svg><div><b>${tp[0]}</b></div></div><div class="verd" style="grid-template-columns:1fr 1fr">${[[1, "ตู้เย็น 2-8°C", "mid"], [0, "อุณหภูมิห้อง", "good"]].map(([v, n, c]) => `<button class="${c} ${tr === null ? "" : v === tp[1] ? "hit" : v === tr ? "miss dim" : "dim"}" data-v="${v}" ${tr === null ? "" : "disabled"}>${n}</button>`).join("")}</div>${tr === null ? "" : `<p class="say" aria-live="polite"><b>${tr === tp[1] ? "ถูกแล้ว" : "อีกทางหนึ่ง"}</b> ${tp[1] ? "ตัวอย่างนี้มี normal flora ปน แช่เย็นเพื่อไม่ให้เชื้อปนเติบโตแซง" : "ความเย็นทำให้เชื้อหรือปรสิตที่ต้องการหาตาย จึงไม่แช่"} [S52 หน้า 33-36]</p><button class="btn pri" id="nx" style="margin-top:12px">ตัวอย่างต่อไป</button>`}</section>`; if (f) { const n = box.querySelector(f); if (n) n.focus({ preventScroll: true }); } };
    box.onclick = e => { const b = e.target.closest("button"); if (!b || b.disabled) return; if (b.dataset.v) { tr = +b.dataset.v; api.did("spec", tr === tp[1]); draw("#nx"); } else if (b.id === "nx") { next(); draw('[data-v="1"]'); } }; draw(); };
  function make() {
    return pick([
      { q: "ควรเก็บสิ่งส่งตรวจเมื่อใดดีที่สุด", o: opts("ระยะเฉียบพลัน ก่อนให้ยา", ["หลังให้ยาครบ 3 วัน", "เมื่อไข้ลงแล้ว", "เวลาใดก็ได้เท่ากัน"]), why: "ยาทำให้เชื้อตายหรือถูกกดจนเพาะไม่ขึ้น [S52 หน้า 11]" },
      { q: "เพาะเชื้อจากเลือดผู้ใหญ่ ใส่เลือดขวดละเท่าไร", o: opts("8-10 มล.", ["0.5-1 มล.", "1-3 มล.", "20-30 มล."]), why: "เด็กใช้ 1-3 มล. ปริมาณเลือดมีผลมากต่อโอกาสพบเชื้อ [S52 หน้า 19]" },
      { q: "จะตรวจหา Chlamydia ไม่ควรใช้ swab ชนิดใด", o: opts("Cotton", ["Dacron", "Rayon", "Flocked nylon"]), why: "สารในฝ้ายเป็นพิษต่อ Chlamydia, Bordetella และ N. gonorrhoeae [S52 หน้า 14]" },
      { q: "จะส่งตัวอย่างไปทำ PCR ควรเลี่ยง swab ชนิดใด", o: opts("Calcium alginate", ["Dacron", "Flocked nylon", "Rayon"]), why: "Calcium alginate ยับยั้ง PCR และเป็นพิษต่อไวรัส [S52 หน้า 14]" },
      { q: "ฝีมีหนองให้ดูด ควรส่งแบบใด", o: opts("ดูดหนองส่งทั้งของเหลว", ["ป้ายผิวแผลด้วย swab", "ป้ายหลังทาน้ำยาฆ่าเชื้อ", "รอให้แห้งแล้วขูดส่ง"]), why: "ของเหลวหรือชิ้นเนื้อให้ผลดีกว่า swab [S52 หน้า 60, 64]" },
      { q: "ส่งเชื้ออันตรายข้ามจังหวัด ใช้การบรรจุแบบใด", o: opts("สามชั้น", ["ชั้นเดียวปิดเทป", "สองชั้นใส่น้ำแข็ง", "ซองเอกสารกันน้ำ"]), why: "ภาชนะชั้นใน ชั้นกลางกันรั่ว และกล่องชั้นนอก [S52 หน้า 46]" },
      { q: "สงสัย Leishmania ในไขกระดูก ใช้สารกันเลือดแข็งชนิดใด", o: opts("Heparin", ["EDTA", "Sodium citrate", "ไม่ใช้เลย"]), why: "ปรสิตในเลือดทั่วไปใช้ EDTA แต่ Leishmania ใช้ heparin [S52 หน้า 20]" },
      { q: "คนไข้จะเก็บเสมหะ ควรบ้วนปากด้วยอะไร", o: opts("น้ำเปล่า", ["น้ำยาบ้วนปาก", "Alcohol เจือจาง", "ไม่ต้องบ้วน"]), why: "น้ำยาบ้วนปากอาจฆ่าเชื้อที่ต้องการหา [S53 หน้า 14]" }]);
  }
  shell(host, [["see", "โต๊ะรับส่ง", desk], ["temp", "ตู้เย็นหรือห้อง", temp], ["drill", "ฝึก", drill(api, "spec", make, "เก็บให้ถูก")]]).ui();
  return { destroy() {}, dbg: { make, Q, get cur() { return cur; } } };
}
window.MicLab.spec = { mount };
})();
