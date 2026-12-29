/* ตู้ไข่พยาธิ: eggs and cysts drawn from the measurements in the lab sheets, one unit = one micrometre, so the sizes can be compared.
   Source: Intestinal parasite (46) P7-15, Intestinal parasite II (46) P2-4, 05 Parasite I (46) P6-8. Drawings, not photographs. */
(() => {
"use strict";
const { R, rng, opts, shell, drill, pick, field } = window.MicKit;
const SH = "#8A5A22", BD = "#E9C987", IN = "#B98238";
const blob = (n, rx, ry, r, g, c = IN) => Array.from({ length: n }, () => { const a = g() * 6.283, d = Math.sqrt(g()); return `<circle cx="${(Math.cos(a) * d * rx).toFixed(1)}" cy="${(Math.sin(a) * d * ry).toFixed(1)}" r="${(r * (.7 + g() * .6)).toFixed(2)}" fill="${c}"/>`; }).join("");
const wavy = (rx, ry, n, k) => "M" + Array.from({ length: 73 }, (_, i) => { const a = i / 72 * 6.2832, q = 1 + k * Math.sin(a * n); return (Math.cos(a) * rx * q).toFixed(2) + " " + (Math.sin(a) * ry * q).toFixed(2); }).join("L") + "z";
const worm = (d, w) => `<path d="${d}" fill="none" stroke="${IN}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
/* each returns svg around (0,0) in micrometres; long axis = x */
const D = {
  asc: g => `<path d="${wavy(30, 18.5, 18, .055)}" fill="${SH}"/><ellipse rx="25.500" ry="14.500" fill="${BD}" stroke="#F7E6BE" stroke-width="2"/><circle r="12" fill="${IN}"/>${blob(16, 10, 10, 2, g, "#9A6A28")}`,
  ascu: g => `<path d="${wavy(45, 20.5, 22, .03)}" fill="${SH}"/><ellipse rx="41.500" ry="17.500" fill="${BD}"/>${blob(70, 38, 14.5, 2.4, g)}`,
  hook: () => `<ellipse rx="31" ry="19" fill="#F3E6C6" stroke="#A98B55" stroke-width="1.100"/>${[[-8, -5], [7, -6], [-6, 6], [8, 5]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="${IN}" stroke="#8A5F22" stroke-width=".8"/>`).join("")}`,
  tri: g => `<path d="M-21-6Q0-17 21-6V6Q0 17-21 6z" fill="${SH}"/><path d="M-19-4.500Q0-13 19-4.500V4.500Q0 13-19 4.500z" fill="${BD}"/><rect x="-26" y="-4.200" width="6" height="8.400" rx="2.600" fill="#FBF3DC" stroke="${SH}" stroke-width="1"/><rect x="20" y="-4.200" width="6" height="8.400" rx="2.600" fill="#FBF3DC" stroke="${SH}" stroke-width="1"/>${blob(26, 14, 7, 1.6, g)}`,
  ent: () => `<path d="M-27 8Q-29-3-18-9Q0-17 18-9Q29-3 27 8Q0 11-27 8z" fill="#F7EED6" stroke="#A98B55" stroke-width="1.900"/>${worm("M-18 3Q-14-7 0-7Q15-7 18 1Q8 6-4 2Q-8 0-4-2", 4.4)}`,
  ov: g => `<path d="M-13-2.600Q-10-6.300 0-6.300Q12-6.300 14.500 0Q12 6.300 0 6.300Q-10 6.300-13 2.600z" fill="${BD}" stroke="${SH}" stroke-width="1.300"/><path d="M-13-3.800V3.800" stroke="${SH}" stroke-width="1.500" stroke-linecap="round"/><path d="M-13-2.700Q-17.500 0-13 2.700z" fill="#F3DCA6" stroke="${SH}" stroke-width="1"/><circle cx="15" r="1.200" fill="${SH}"/>${blob(12, 8, 3.6, 1.1, g)}`,
  fb: g => `<ellipse rx="70" ry="39" fill="#F0D79C" stroke="${SH}" stroke-width="1.600"/><path d="M-64-15Q-74 0-64 15" fill="none" stroke="${SH}" stroke-width="1.600"/><path d="M-63.500-15.500L-62-12M-63.500 15.500L-62 12" stroke="${SH}" stroke-width="1.600"/>${blob(90, 58, 30, 4.4, g, "#D3A24E")}`,
  par: g => `<path d="M-40-14Q-22-29 6-28Q46-24 48 0Q46 24 6 28Q-22 29-40 14z" fill="#DDAE58" stroke="${SH}" stroke-width="2.400"/><path d="M40-16Q53 0 40 16" fill="none" stroke="${SH}" stroke-width="4.500" stroke-linecap="round"/><path d="M-42-16Q-48 0-42 16" fill="#F1D595" stroke="${SH}" stroke-width="2.600" stroke-linecap="round"/>${blob(44, 30, 19, 4, g, "#B98238")}`,
  tae: () => `<circle r="17.500" fill="${SH}"/>${Array.from({ length: 40 }, (_, i) => { const a = i / 40 * 6.283; return `<path d="M${(Math.cos(a) * 13).toFixed(1)} ${(Math.sin(a) * 13).toFixed(1)}L${(Math.cos(a) * 17.2).toFixed(1)} ${(Math.sin(a) * 17.2).toFixed(1)}" stroke="#E9C987" stroke-width=".8"/>`; }).join("")}<circle r="12.500" fill="#F1DDAE"/>${[-6, 0, 6].map(x => `<path d="M${x - 1.6}-5v7M${x + 1.6}-5v7" stroke="#6B4116" stroke-width="1.100" stroke-linecap="round"/>`).join("")}`,
  sm: g => `<path d="M-72 0Q-66-29 0-29.500Q62-29 75 0Q62 29.500 0 29.500Q-66 29-72 0z" fill="${BD}" stroke="${SH}" stroke-width="2"/><path d="M36 25L50 49L56 20z" fill="${BD}" stroke="${SH}" stroke-width="2" stroke-linejoin="round"/><ellipse rx="50" ry="18" fill="#D3A24E"/>${blob(24, 40, 12, 3, g)}`,
  sh: g => `<path d="M-66 0Q-62-28-8-28.500Q46-24 62-3L78 0L62 3Q46 24-8 28.500Q-62 28-66 0z" fill="${BD}" stroke="${SH}" stroke-width="2" stroke-linejoin="round"/><ellipse cx="-8" rx="44" ry="17" fill="#D3A24E"/>${blob(22, 34, 11, 3, g)}`,
  sj: g => `<ellipse rx="45" ry="33" fill="${BD}" stroke="${SH}" stroke-width="2"/><path d="M30-25q4-7 8-1" fill="${BD}" stroke="${SH}" stroke-width="2"/><ellipse rx="34" ry="22" fill="#D3A24E"/>${blob(20, 26, 15, 3, g)}`,
  eh: () => `<circle r="7" fill="#DCE5D8" stroke="#5E6F63" stroke-width=".7"/>${[[-3, -3], [3, -3], [-3, 2.6], [3.2, 2.8]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.600" fill="none" stroke="#2F4038" stroke-width=".5"/><circle cx="${x}" cy="${y}" r=".5" fill="#2F4038"/>`).join("")}<rect x="-2.600" y="-.9" width="5.200" height="1.800" rx=".9" fill="#2F4038"/>`,
  ec: () => `<circle r="11" fill="#DCE5D8" stroke="#5E6F63" stroke-width=".9"/>${Array.from({ length: 8 }, (_, i) => { const a = i / 8 * 6.283, q = i % 2 ? 7.4 : 4.6; return `<circle cx="${(Math.cos(a) * q).toFixed(1)}" cy="${(Math.sin(a) * q).toFixed(1)}" r="1.700" fill="none" stroke="#2F4038" stroke-width=".55"/><circle cx="${(Math.cos(a) * q + .5).toFixed(1)}" cy="${(Math.sin(a) * q).toFixed(1)}" r=".55" fill="#2F4038"/>`; }).join("")}<path d="M-2.500.9L2.600-.9M-1.800 2L2 .8" stroke="#2F4038" stroke-width=".7"/>`,
  gi: () => `<ellipse rx="5.500" ry="4" fill="#DCE5D8" stroke="#5E6F63" stroke-width=".5"/>${[[-3, -1.4], [-3, 1.4], [-1, -1.7], [-1, 1.7]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".75" fill="none" stroke="#2F4038" stroke-width=".32"/><circle cx="${x}" cy="${y}" r=".25" fill="#2F4038"/>`).join("")}<path d="M-4 0Q0-.8 4.500 0M-3 .5Q1 1.400 4 .8" fill="none" stroke="#2F4038" stroke-width=".4"/>`
};
const A = "Intestinal parasite รุ่น 46 หน้า ", P = "05 Parasite I รุ่น 46 หน้า ", Z = "Intestinal parasite II รุ่น 46 หน้า ";
/* id, name, Thai name, longest side, size text, what to look for, cite */
const IT = [
  ["asc", "Ascaris ชนิดผสมแล้ว", "พยาธิไส้เดือน", 62, "45-70 × 35-40 µm", ["เปลือกนอกขรุขระ ไม่สม่ำเสมอ", "ก้อนเซลล์อยู่กลางไข่ หัวท้ายมีช่องว่าง"], A + 7],
  ["ascu", "Ascaris ชนิดไม่ผสม", "พยาธิไส้เดือน", 92, "88-94 × 39-44 µm", ["ยาวรีกว่าและเปลือกบางกว่าชนิดที่ผสมแล้ว", "มีเม็ดเล็กๆ เต็มไข่ ไม่เป็นก้อนเซลล์"], A + 8],
  ["hook", "Hookworm", "พยาธิปากขอ", 62, "56-76 × 36-40 µm", ["เปลือกบางใส", "มีกลุ่มเซลล์อยู่ข้างใน", "Ancylostoma กับ Necator แยกจากไข่ไม่ได้"], A + 9],
  ["tri", "Trichuris trichiura", "พยาธิแส้ม้า", 52, "50-54 × 22 µm", ["รูปถังเบียร์", "มีจุกใสที่หัวและท้าย"], A + 10],
  ["ent", "Enterobius vermicularis", "พยาธิเข็มหมุด", 56, "50-60 × 20-32 µm", ["โค้งด้านหนึ่ง ราบด้านหนึ่ง", "มีตัวอ่อนขดอยู่ภายใน", "หาด้วย scotch tape เพราะไข่อยู่รอบทวารหนัก"], A + "5, 11"],
  ["ov", "Opisthorchis viverrini", "พยาธิใบไม้ตับ", 32, "12 × 30 µm", ["เล็กมาก รูปคล้ายแจกัน", "มีฝาวางบนขอบที่ยกขึ้น", "ปลายตรงข้ามฝามี knob"], A + 12],
  ["fb", "Fasciolopsis buski", "พยาธิใบไม้ลำไส้", 142, "130-150 × 63-90 µm", ["ใหญ่ที่สุดในตู้นี้ในบรรดาไข่ที่ไม่มีหนาม", "คล้ายไข่ไก่ เปลือกบาง ฝาเล็กเห็นไม่ค่อยชัด"], A + 13],
  ["par", "Paragonimus heterotremus", "พยาธิใบไม้ปอด", 96, "73-118 × 46-67 µm", ["ฝาแบนและกว้าง เห็นชัด", "เปลือกด้านตรงข้ามฝาหนากว่าส่วนอื่น"], P + 6],
  ["tae", "Taenia", "พยาธิตัวตืด", 36, "30-40 µm", ["กลม ผนังหนามีลายขวางคล้ายล้อเกวียน", "ข้างในมี hook เล็กๆ 3 คู่", "ไข่ตืดหมูกับตืดวัวหน้าตาเหมือนกัน"], A + 15],
  ["sm", "Schistosoma mansoni", "พยาธิใบไม้เลือด", 150, "114-182 × 45-73 µm", ["หนามใหญ่ยื่นออกด้านข้าง"], P + 8],
  ["sh", "Schistosoma haematobium", "พยาธิใบไม้เลือด", 146, "112-170 × 40-73 µm", ["หนามอยู่ที่ปลายด้านเรียว"], P + 8],
  ["sj", "Schistosoma japonicum", "พยาธิใบไม้เลือด", 92, "74-106 × 55-80 µm", ["ป้อมเกือบกลม", "ติ่งเล็กด้านข้าง มักมองไม่เห็น"], P + 7],
  ["eh", "Entamoeba histolytica (cyst)", "โปรโตซัว", 15, "5-20 µm", ["นิวเคลียส 1-4 เม็ด", "Chromatoid bar ปลายมนคล้ายซิการ์"], Z + 2],
  ["ec", "Entamoeba coli (cyst)", "โปรโตซัว ไม่ก่อโรค", 23, "15-30 µm", ["นิวเคลียสได้ถึง 8 เม็ด", "Chromatoid bar ปลายแหลมเหมือนเข็ม"], Z + 3],
  ["gi", "Giardia lamblia (cyst)", "โปรโตซัว", 11.5, "8-12 × 6-10 µm", ["รูปไข่ นิวเคลียส 4 เม็ด", "เห็นแกน axoneme ค้างอยู่ข้างใน"], Z + 4]
].map(([id, name, th, len, size, see, cite]) => ({ id, name, th, len, size, see, cite }));
const T = Object.fromEntries(IT.map(x => [x.id, x]));
const junk = g => Array.from({ length: 16 }, () => { const x = 20 + g() * 260, y = 20 + g() * 260, d = Math.hypot(x - 150, y - 150); return d < 74 ? "" : `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${(3 + g() * 9).toFixed(1)}" ry="${(2 + g() * 5).toFixed(1)}" transform="rotate(${(g() * 180).toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})" fill="#C9A873" opacity="${(.2 + g() * .3).toFixed(2)}"/>`; }).join("");
/* real: 2 px per micrometre for everything ; otherwise zoomed to fill the field */
const view = (id, seed = 1, real) => { const g = rng(seed * 7001 + id.length), x = T[id], k = real ? 1.7 : 176 / x.len; return field(junk(g) + `<g transform="translate(150 150) rotate(${(g() * 360).toFixed(0)}) scale(${k.toFixed(3)})">${D[id](g)}</g>`, "ภาพวาดไข่หรือซีสต์ใต้กล้อง", "#F3EAD3"); };

function mount(host, api) {
  let cur = "asc", real = false, seed = 1;
  const see = box => { const draw = f => { const x = T[cur];
    box.innerHTML = `<section class="card"><div class="lab2"><div id="ev">${view(cur, seed, real)}<div class="picks" style="justify-content:center;margin-top:12px"><button class="pk" data-r aria-pressed="${real}">เทียบขนาดจริง</button><button class="btn sm" data-s>หมุนไข่</button></div></div><div><h3 style="margin:0">${x.name}</h3><p class="mut small" style="margin:2px 0 12px">${x.th} · ขนาด ${x.size}</p><b style="font-size:15px">มองหาอะไร</b><ul class="notes" style="margin-top:6px">${x.see.map(s => `<li>${s}</li>`).join("")}</ul><p class="mut small" style="margin:12px 0 0">${x.cite}</p>${real ? '<p class="say">ทุกตัวใช้กำลังขยายเท่ากันแล้ว ลองสลับระหว่าง Opisthorchis กับ Fasciolopsis</p>' : ""}</div></div></section><section class="card"><b>เลือกไข่หรือซีสต์</b><div class="picks" id="el" style="margin-top:10px">${IT.map(i => `<button class="pk" data-i="${i.id}" aria-pressed="${i.id === cur}">${i.name}</button>`).join("")}</div><p class="mut small" style="margin:12px 0 0">ภาพวาดตามคำบรรยายและขนาดในใบแล็บ ของจริงมีเศษอาหารและมุมหมุนมากกว่านี้</p></section>`; if (f) { const n = box.querySelector(f); if (n) n.focus({ preventScroll: true }); } };
    box.onclick = e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.i) { cur = b.dataset.i; draw(`[data-i="${cur}"]`); } else if (b.dataset.r !== undefined) { real = !real; draw("[data-r]"); } else if (b.dataset.s !== undefined) { seed++; draw("[data-s]"); } }; draw(); };
  function make() {
    if (R(5) < 4) { const x = pick(IT), near = { asc: ["ascu", "hook"], ascu: ["asc", "par"], hook: ["asc", "ent"], tri: ["ov", "ent"], ent: ["hook", "tri"], ov: ["tri", "tae"], fb: ["par", "sj"], par: ["fb", "ov"], tae: ["eh", "hook"], sm: ["sh", "sj"], sh: ["sm", "sj"], sj: ["sm", "fb"], eh: ["ec", "gi"], ec: ["eh", "gi"], gi: ["eh", "ec"] }[x.id].map(i => T[i].name);
      return { top: `<div style="max-width:260px;margin:12px auto 0">${view(x.id, 1 + R(90))}</div><p class="mut small" style="text-align:center;margin:8px 0 0">ขนาดจริง ${x.size}</p>`, q: "ในภาพคืออะไร", o: opts(x.name, [...near, pick(IT).name, "Trichuris trichiura", "Hookworm", "Taenia spp."]), why: `${x.see.slice(0, 2).join(" และ")} [${x.cite}]` }; }
    return pick([
      { q: "เด็กคันก้นตอนกลางคืน ตรวจอุจจาระไม่พบไข่ ควรตรวจด้วยวิธีใดต่อ", o: opts("Scotch tape technique", ["Kato's thick smear", "เพาะเลี้ยงตัวอ่อน", "ย้อม acid-fast"]), why: "Enterobius ตัวเมียออกมาวางไข่รอบทวารหนักตอนกลางคืน ไข่จึงไม่ค่อยหลุดมากับอุจจาระ [" + A + "5]" },
      { q: "ก่อนรายงานว่าไม่พบพยาธิ ควรตรวจอย่างน้อยกี่สไลด์", o: opts("3 สไลด์", ["1 สไลด์", "5 สไลด์", "10 สไลด์"]), why: "ใบแล็บกำหนดอย่างน้อย 3 สไลด์ก่อนรายงานผลลบ [" + A + "2]" },
      { q: "อยากเห็นซีสต์ของโปรโตซัวชัดขึ้นในการป้ายสด ใช้อะไร", o: opts("Iodine", ["Safranin", "น้ำกลั่น", "Glycerin"]), why: "Iodine ช่วยให้วินิจฉัยซีสต์ง่ายขึ้น ส่วนน้ำเกลือใช้ดู trophozoite ที่ยังเคลื่อนที่ [" + A + "3]" }]);
  }
  shell(host, [["see", "ตู้ไข่พยาธิ", see], ["drill", "ฝึกแยก", drill(api, "egg", make, "นี่ไข่ของใคร")]]).ui();
  return { destroy() {}, dbg: { make, view, IT } };
}
window.MicLab.egg = { mount };
})();
