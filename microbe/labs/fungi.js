/* สวนเชื้อรา: ten shapes to know under the microscope.
   Source: Lecture 9 (53) P4-5, P7-10, P13-18, P20-26, P28-31; Lecture Fungi (52) P13. Drawings, not photographs. */
(() => {
"use strict";
const { R, rng, opts, shell, drill, pick, field, gallery } = window.MicKit;
const f1 = n => n.toFixed(1);
/* a curved filament from (x,y) heading a, split into cells if septate */
function hypha(x, y, a, len, w, g, o = {}) {
  const P = [[x, y, a]]; for (let d = 0; d < len; d += 12) { a += (g() - .5) * .22; x += Math.cos(a) * 12; y += Math.sin(a) * 12; P.push([x, y, a]); }
  const d = "M" + P.map(p => f1(p[0]) + " " + f1(p[1])).join("L"), sep = o.sep ? P.filter((_, i) => i && i % 3 === 0).map(([u, v, q]) => `M${f1(u - Math.sin(q) * w / 2)} ${f1(v + Math.cos(q) * w / 2)}L${f1(u + Math.sin(q) * w / 2)} ${f1(v - Math.cos(q) * w / 2)}`).join("") : "";
  return { P, svg: `<path d="${d}" fill="none" stroke="${o.e || "#54708E"}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${o.c || "#C9DBEA"}" stroke-width="${w - 3}" stroke-linecap="round" stroke-linejoin="round"/>${sep ? `<path d="${sep}" stroke="${o.e || "#54708E"}" stroke-width="2"/>` : ""}` };
}
const yeast = (x, y, r, c = "#A892D8", e = "#5C4596") => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${c}" stroke="${e}" stroke-width="2"/>`;
const spread = (n, g, lo = 0, hi = 118) => Array.from({ length: n }, (_, i) => { const a = i * 2.4 + g() * .7, d = lo + Math.sqrt((i + .5) / n) * (hi - lo); return [150 + Math.cos(a) * d, 150 + Math.sin(a) * d]; });
const PIC = {
  asp: g => { const m = hypha(40, 240, -.7, 170, 13, g, { sep: 1 }); let s = m.svg; [4, 8].forEach((i, k) => { const p = m.P[i]; s += hypha(p[0], p[1], p[2] + (k ? .78 : -.78), 120, 11, g, { sep: 1 }).svg; }); const e = hypha(236, 262, -2, 90, 11, g, { sep: 1 }); const q = e.P[e.P.length - 1]; s += e.svg; return s; },
  rhi: g => { const m = hypha(30, 170, -.15, 250, 24, g, { e: "#7A6A46", c: "#EBDDB4" }); let s = m.svg; [6, 13].forEach((i, k) => { const p = m.P[i]; s += hypha(p[0], p[1], p[2] + (k ? 1.5 : -1.5), 100, 21, g, { e: "#7A6A46", c: "#EBDDB4" }).svg; }); return s; },
  can: g => { let s = ""; [[60, 90, .5], [70, 220, -.4]].forEach(([x, y, a]) => { for (let i = 0; i < 6; i++) { s += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="19" ry="7.500" transform="rotate(${f1(a * 57.3)} ${f1(x)} ${f1(y)})" fill="#7A63BE" stroke="#47327F" stroke-width="2"/>`; if (i % 2) s += yeast(x + 4, y - 14, 7, "#7A63BE", "#47327F"); x += Math.cos(a) * 35; y += Math.sin(a) * 35; a += (g() - .5) * .4; } }); return s + [[210, 80], [230, 230], [150, 40]].map(([x, y]) => yeast(x, y, 11, "#7A63BE", "#47327F") + yeast(x + 14, y - 9, 7, "#7A63BE", "#47327F")).join(""); },
  cry: g => spread(7, g, 20, 116).map(([x, y], i) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${25 + i % 3 * 4}" fill="#EDEFF6"/>${yeast(x, y, 10 + i % 2 * 2, "#C9CEE2", "#5C6488")}${i % 3 === 0 ? yeast(x + 13, y - 7, 5.5, "#C9CEE2", "#5C6488") : ""}`).join(""),
  mal: g => { let s = ""; [[70, 90, .4], [150, 70, 1.2], [90, 200, -.3], [210, 150, 1.8], [160, 215, .2]].forEach(([x, y, a]) => { s += hypha(x, y, a, 42, 11, g, { e: "#3F5E94", c: "#8FB0E4" }).svg; }); [[125, 130], [215, 95], [205, 235]].forEach(([x, y]) => { for (let k = 0; k < 9; k++) { const q = Math.sqrt(k) * 8.5, w = k * 2.4; s += yeast(x + Math.cos(w) * q, y + Math.sin(w) * q, 6.5, "#8FB0E4", "#3F5E94"); } }); return s; },
  der: g => { let s = Array.from({ length: 9 }, (_, i) => { const x = 40 + i % 3 * 90 + g() * 14, y = 45 + (i / 3 | 0) * 85 + g() * 14; return `<path d="M${f1(x)} ${f1(y)}l46-10 26 34-28 34-48-14z" fill="#F0DCBE" stroke="#DCC19A" stroke-width="2"/>`; }).join(""); s += hypha(30, 120, .25, 240, 10, g, { sep: 1, e: "#6D8262", c: "#D5E3C6" }).svg + hypha(110, 260, -1.1, 190, 10, g, { sep: 1, e: "#6D8262", c: "#D5E3C6" }).svg; return s; },
  spo: g => spread(13, g, 8, 116).map(([x, y], i) => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="16" ry="5" transform="rotate(${f1(g() * 180)} ${f1(x)} ${f1(y)})" fill="#9A83CF" stroke="#523C8C" stroke-width="2"/>`).join(""),
  tal: g => spread(11, g, 8, 114).map(([x, y], i) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(g() * 180)})"><rect x="-17" y="-7.500" width="34" height="15" rx="7.500" fill="#A892D8" stroke="#4B3580" stroke-width="2"/><path d="M0-7.500V7.500" stroke="#2F1C5E" stroke-width="3"/></g>`).join(""),
  his: g => [[112, 118], [196, 186]].map(([x, y]) => `<path d="M${x - 62} ${y}q8-58 62-56 60 4 62 58-6 54-66 54-54-4-58-56z" fill="#D9CBEF" stroke="#A48FCB" stroke-width="2"/><ellipse cx="${x + 32}" cy="${y - 20}" rx="20" ry="15" fill="#6E4FA8"/>${Array.from({ length: 13 }, (_, k) => { const q = Math.sqrt(k) * 11, w = k * 2.4; return `<circle cx="${f1(x - 14 + Math.cos(w) * q)}" cy="${f1(y + 8 + Math.sin(w) * q)}" r="5.500" fill="#F7F1FF"/><circle cx="${f1(x - 14 + Math.cos(w) * q)}" cy="${f1(y + 8 + Math.sin(w) * q)}" r="3" fill="#4B3580"/>`; }).join("")}`).join(""),
  mur: g => spread(6, g, 20, 108).map(([x, y], i) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="22" fill="#A5662E" stroke="#5C3310" stroke-width="4"/><path d="M${f1(x - 21)} ${f1(y)}h42${i % 2 ? `M${f1(x)} ${f1(y - 21)}v42` : `M${f1(x)} ${f1(y)}v21`}" stroke="#5C3310" stroke-width="3"/>`).join("")
};
const BG = { cry: "#1B1D2A", his: "#F3EBF9", tal: "#F3EBF9", spo: "#F3EBF9", mur: "#F6E9DE", can: "#F4EEF8" };
const see = (id, s) => field(PIC[id](rng(s * 7717 + id.charCodeAt(0))), "ภาพวาดเชื้อราใต้กล้อง", BG[id] || "#F1F5F3");
const L = "Lecture 9 รุ่น 53 หน้า ";
const IT = [
  { id: "asp", name: "Aspergillus", sub: "ราสาย มีผนังกั้น", see: ["Septate hyphae เห็นผนังกั้นเป็นช่วง", "แตกกิ่งเป็นสองแฉกมุมแหลม (ความรู้นอกสไลด์)"], cite: L + "4-5, 30" },
  { id: "rhi", name: "Rhizopus และ Mucor", sub: "ราสาย ไม่มีผนังกั้น", see: ["Non-septate hyphae สายกว้างไม่มีผนังกั้น", "แตกกิ่งมุมกว้างราวมุมฉาก (ความรู้นอกสไลด์)"], cite: L + "4-5" },
  { id: "can", name: "Candida", sub: "ยีสต์ที่สร้างสายเทียมได้", see: ["ยีสต์แตกหน่อ", "Pseudohyphae เป็นเซลล์ยาวต่อกันและคอดตรงรอยต่อ"], cite: L + "7-10, 28" },
  { id: "cry", name: "Cryptococcus", sub: "ป้ายด้วย India ink", see: ["พื้นดำ มีวงใสรอบยีสต์คือ capsule", "มักหาใน CSF ของคนไข้ภูมิคุ้มกันต่ำ"], cite: L + "28-31" },
  { id: "mal", name: "Malassezia", sub: "ขูดผิวหนังหยด KOH", see: ["สายสั้นปนกลุ่มยีสต์กลม", "เรียกเล่นๆ ว่าสปาเกตตีกับมีตบอล", "ก่อโรคเกลื้อน"], cite: L + "14-15, รุ่น 52 หน้า 13" },
  { id: "der", name: "Dermatophyte", sub: "ขูดผิวหนังหยด KOH", see: ["สายใสมีผนังกั้น ทอดผ่านเซลล์ผิวหนัง", "ก่อโรคกลาก"], cite: L + "16-18" },
  { id: "spo", name: "Sporothrix", sub: "รูปยีสต์ในเนื้อเยื่อ", see: ["ยีสต์เรียวคล้ายซิการ์", "ตุ่มเรียงตามท่อน้ำเหลืองหลังถูกหนามตำ"], cite: L + "20-21" },
  { id: "tal", name: "Talaromyces marneffei", sub: "รูปยีสต์ในเนื้อเยื่อ", see: ["เซลล์ยาวมีผนังกั้นขวางตรงกลาง เพราะแบ่งแบบ fission", "พบในคนไข้ HIV แถบบ้านเรา"], cite: L + "25-26" },
  { id: "his", name: "Histoplasma", sub: "รูปยีสต์ในเนื้อเยื่อ", see: ["ยีสต์เล็กจิ๋วอยู่เต็มใน macrophage (ความรู้นอกสไลด์)", "มากับมูลนกและค้างคาว"], cite: L + "25" },
  { id: "mur", name: "Chromoblastomycosis", sub: "ตัดชิ้นเนื้อผิวหนัง", see: ["Muriform body สีน้ำตาล กลม ผนังหนา", "มีผนังกั้นทั้งแนวตั้งและแนวนอน"], cite: L + "22" }
];
const T = Object.fromEntries(IT.map(x => [x.id, x]));
function mount(host, api) {
  function make() {
    if (R(5) < 3) { const x = pick(IT), near = { asp: ["rhi", "der", "can"], rhi: ["asp", "der", "can"], can: ["mal", "asp", "spo"], cry: ["his", "can", "mur"], mal: ["der", "can", "asp"], der: ["mal", "rhi", "can"], spo: ["tal", "his", "can"], tal: ["his", "spo", "cry"], his: ["tal", "cry", "spo"], mur: ["cry", "his", "tal"] }[x.id].map(i => T[i].name); return { top: `<div style="max-width:260px;margin:12px auto 0">${see(x.id, 1 + R(80))}</div><p class="mut small" style="text-align:center;margin:8px 0 0">${x.sub}</p>`, q: "ภาพนี้เข้ากับข้อใด", o: opts(x.name, near), why: `${x.see[0]} [${x.cite}]` }; }
    return pick([
      { q: "ชาวสวนถูกหนามตำที่นิ้ว ต่อมามีตุ่มเรียงขึ้นตามแขน นึกถึงเชื้อใด", o: opts("Sporothrix", ["Malassezia", "Cryptococcus", "Histoplasma"]), why: `ลามตามท่อน้ำเหลืองจากจุดที่ถูกตำ [${L}19-21]` },
      { q: "คนไข้ HIV ปวดหัวและคอแข็ง น้ำไขสันหลังป้าย India ink เห็นวงใส นึกถึงเชื้อใด", o: opts("Cryptococcus", ["Candida", "Aspergillus", "Talaromyces"]), why: `วงใสคือ capsule ที่หมึกแทรกเข้าไปไม่ได้ [${L}28-31]` },
      { q: "รอยขาวเป็นวงที่หลัง ขูดหยด KOH เห็นสายสั้นปนยีสต์กลม นึกถึงเชื้อใด", o: opts("Malassezia", ["Trichophyton", "Sporothrix", "Candida"]), why: `เป็นเกลื้อน ส่วนกลากเห็นแต่สายมีผนังกั้น [${L}14-15]` },
      { q: "หยด KOH ลงบนขุยผิวหนังเพื่ออะไร", o: opts("ละลาย keratin ให้เห็นรา", ["ย้อมราให้ติดสีเข้ม", "ฆ่าแบคทีเรียที่ปนมา", "ทำให้ราเพิ่มจำนวน"]), why: `KOH ย่อยเซลล์ผิวหนัง ส่วนผนังของราทนอยู่ได้ [${L}16-18]` },
      { q: "รา dimorphic ที่อุณหภูมิร่างกายมักอยู่ในรูปใด", o: opts("ยีสต์", ["ราสาย", "สปอร์พัก", "Mycetoma grain"]), why: `จำว่า ราในที่เย็น ยีสต์ในที่อุ่น [${L}7-10]` },
      { q: "คนไข้ไปเที่ยวถ้ำค้างคาว ต่อมามีอาการทางปอด นึกถึงเชื้อใด", o: opts("Histoplasma", ["Malassezia", "Trichosporon", "Piedraia"]), why: `สปอร์อยู่ในดินที่มีมูลนกและค้างคาว [${L}25]` }]);
  }
  shell(host, [["see", "สวนเชื้อรา", gallery(IT.map(i => ({ ...i, pic: s => see(i.id, s) })), "เลือกเชื้อ", "ภาพวาดเน้นจุดสำคัญ ของจริงดูในแล็บอีกครั้ง")], ["drill", "ฝึกแยก", drill(api, "fungi", make, "ทายเชื้อรา")]]).ui();
  return { destroy() {}, dbg: { make, see, IT } };
}
window.MicLab.fungi = { mount };
})();
