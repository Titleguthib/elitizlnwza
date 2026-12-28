/* แขนกลผู้ช่วย: a flat three-joint arm that places a scanner probe on the skin, to feel what one more degree of freedom buys.
   Sources: L04 P5 (sensor, controller, actuator), P26 P31 P35 P37 (DOF of four robots), P58-60 (da Vinci parts). The planar rule (2 for a point, 3 with the angle) is marked as outside the slides. */
(() => {
"use strict";
const { R, between, pick, sh, opts, shell, drill } = window.DigKit;
const LEN = [130, 110, 52], RAD = Math.PI / 180, BASE = [110, 300], LIM = [[-10, 170], [-150, 150], [-120, 120]];
const fk = a => { let x = BASE[0], y = BASE[1], t = 0; const P = [[x, y]]; a.forEach((v, i) => { t += v; x += Math.cos(t * RAD) * LEN[i]; y -= Math.sin(t * RAD) * LEN[i]; P.push([x, y]); }); return { P, x, y, t }; };
/* closed form: wrist first, then the two long links; both elbows are tried */
const ik = (x, y, t) => { const wx = x - Math.cos(t * RAD) * LEN[2] - BASE[0], wy = BASE[1] - (y + Math.sin(t * RAD) * LEN[2]), d = wx * wx + wy * wy, c = (d - LEN[0] ** 2 - LEN[1] ** 2) / (2 * LEN[0] * LEN[1]); if (Math.abs(c) > 1) return null; for (const s of [-1, 1]) { const b = s * Math.acos(c), a = Math.atan2(wy, wx) - Math.atan2(LEN[1] * Math.sin(b), LEN[0] + LEN[1] * Math.cos(b)), A = [a / RAD, b / RAD, t - (a + b) / RAD].map(v => ((v + 540) % 360) - 180); if (A.every((v, i) => v >= LIM[i][0] && v <= LIM[i][1])) return A; } return null; };
/* the skin: a curve; the probe has to stand at a right angle to it */
const skin = x => 268 + 34 * Math.cos((x - 330) / 62), slope = x => -34 / 62 * Math.sin((x - 330) / 62);
const goal = () => { for (;;) { const x = between(235, 385), y = skin(x), n = Math.atan(slope(x)) / RAD, t = -90 - n, A = ik(x, y - 2, t); if (A && fk(A).P.every(p => p[1] < 312)) return { x, y: y - 2, t }; } };
const near = (g, a, two) => { const f = fk(a), d = Math.hypot(f.x - g.x, f.y - g.y), e = Math.abs(((f.t - g.t + 540) % 360) - 180); return { d, e, ok: d < 9 && e < 9 }; };

function mount(host, api) {
  let g = goal(), a = [100, -60, -40], lock = false, won = false; const st = () => Object.assign({ n: 0, ok: 0, run: 0, best: 0, put: 0 }, api.load("arm"));
  const move = box => {
    box.innerHTML = `<section class="card"><div class="casebar"><b>วางหัวตรวจให้ตั้งฉากกับผิว</b><span class="mut small" id="pt"></span></div><div class="lab2" style="margin-top:10px"><div><svg class="plot" id="pl" viewBox="0 0 480 340" role="img" aria-label="แขนกลสามข้อต่อกับผิวหนัง"></svg></div><div><div style="display:grid;gap:10px">${["ข้อที่ 1 หัวไหล่", "ข้อที่ 2 ข้อศอก", "ข้อที่ 3 ข้อมือ"].map((n, i) => `<label class="sl">${n} <span id="v${i}"></span><input type="range" min="${LIM[i][0]}" max="${LIM[i][1]}" value="${a[i]}" data-j="${i}"></label>`).join("")}</div><label class="chk" style="margin-top:6px"><input type="checkbox" id="lk"><span>ล็อกข้อมือ ให้เหลือ 2 DOF</span></label></div></div><p class="say" id="sy" aria-live="polite"></p><div class="row" style="margin-top:12px"><button class="btn pri" data-a="new">จุดใหม่</button><button class="btn" data-a="show">ดูท่าที่ถูก</button></div></section>`;
    const $ = q => box.querySelector(q); $("#lk").checked = lock;
    const draw = () => { const f = fk(a), n = near(g, a), x0 = 180, S = Array.from({ length: 31 }, (_, i) => { const x = x0 + i * 10; return `${x} ${skin(x)}`; }).join("L"), c = n.ok ? "var(--pine)" : "var(--shu)", r = g.t * RAD;
      $("#pl").innerHTML = `<path d="M${S}L480 340L180 340Z" fill="#E8B48E" opacity=".75"/><path d="M${S}" fill="none" stroke="#A9714A" stroke-width="4"/><path d="M${g.x - Math.cos(r) * 78} ${g.y + Math.sin(r) * 78}L${g.x} ${g.y}" stroke="${c}" stroke-width="3" stroke-dasharray="6 6"/><circle cx="${g.x}" cy="${g.y}" r="11" fill="none" stroke="${c}" stroke-width="4"/><rect x="72" y="300" width="76" height="40" rx="6" fill="var(--band)"/>
        ${f.P.slice(0, 3).map((p, i) => `<path d="M${p[0]} ${p[1]}L${f.P[i + 1][0]} ${f.P[i + 1][1]}" stroke="${["#4F8FA8", "#7FB3C4", "#F5B84B"][i]}" stroke-width="${[24, 19, 13][i]}" stroke-linecap="round"/>`).join("")}${f.P.slice(0, 3).map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="${[14, 11, 9][i]}" fill="${i === 2 && lock ? "var(--mut)" : "var(--paper)"}" stroke="var(--ink)" stroke-width="3"/>`).join("")}<g transform="translate(${f.x} ${f.y}) rotate(${-f.t})"><path d="M-14-12h10v24h-10z" fill="var(--ink)"/><path d="M-4-9q8 9 0 18z" fill="var(--ink)"/></g>`;
      a.forEach((v, i) => { $("#v" + i).textContent = Math.round(v) + "°"; const e = $(`[data-j="${i}"]`); e.value = v; e.disabled = won || i === 2 && lock; }); $("#pt").textContent = `วางได้แล้ว ${st().put} จุด`;
      $("#sy").innerHTML = won ? "<b>วางได้พอดี</b> ตำแหน่งใช้ 2 ข้อต่อ มุมใช้อีก 1 ข้อต่อ รวมเป็น 3 DOF ในระนาบเดียว ส่วนงานสามมิติแบบครบทุกมุมต้องใช้ 6 [หลักนี้เป็นความรู้นอกสไลด์]" : n.d < 9 ? `ตำแหน่งตรงแล้ว แต่เอียงไป ${Math.round(n.e)}°${lock ? " ข้อมือล็อกอยู่ แก้มุมโดยไม่หลุดตำแหน่งไม่ได้ ลองปลดล็อก" : " ค่อยๆ หมุนข้อมือ แล้วใช้สองข้อแรกดึงกลับมาที่จุด"}` : `ปลายแขนห่างจากจุด ${Math.round(n.d / 4)} มม. ${n.e < 9 ? "มุมตรงแล้ว" : `เอียง ${Math.round(n.e)}°`}`;
      box.querySelector("[data-a=show]").hidden = won; };
    const check = () => { if (won || !near(g, a).ok) return; won = true; const s = st(); s.put++; api.save("arm", { ...api.load("arm"), ...s }); api.did("arm", true); };
    box.oninput = e => { const j = e.target.dataset.j; if (j) { a[+j] = +e.target.value; draw(); } }; box.onchange = e => { if (e.target.id === "lk") lock = e.target.checked; else check(); draw(); };
    box.onclick = e => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.a === "new") { g = goal(); won = false; draw(); } else if (b.dataset.a === "show") { const t = ik(g.x, g.y, g.t); lock = false; $("#lk").checked = false; let k = 0; const from = a.slice(), go = () => { if (!box.isConnected) return; k = Math.min(1, k + .06); a = from.map((v, i) => v + (t[i] - v) * k); draw(); if (k < 1) requestAnimationFrame(go); else { $("#sy").innerHTML = "นี่คือท่าหนึ่งที่ถูก กด จุดใหม่ แล้วลองเอง"; g = { ...g, seen: 1 }; won = true; draw(); $("#sy").innerHTML = "นี่คือท่าหนึ่งที่ถูก กด จุดใหม่ แล้วลองเอง"; } }; if (matchMedia("(prefers-reduced-motion: reduce)").matches) k = 1; go(); } }; draw();
  };
  const PARTS = { Sensor: ["เซนเซอร์อุณหภูมิ", "เซนเซอร์ความดัน", "แผ่นรับแรงกดบนเตียง"], Controller: ["คอมพิวเตอร์", "PLC"], Actuator: ["มอเตอร์", "วาล์ว", "ปั๊ม"] }, DOES = { Sensor: "รับข้อมูลจากสภาพแวดล้อม", Controller: "ควบคุมการทำงานของระบบ", Actuator: "ลงมือทำตามคำสั่งของตัวควบคุม" };
  const DV = [["Surgeon console", "ที่ที่ศัลยแพทย์นั่งควบคุมผ่านจอ 3 มิติ", 59], ["Patient cart", "แขนกล 4 แขนที่อยู่ข้างผู้ป่วย", 58], ["Vision cart", "หอคอมพิวเตอร์ที่ควบคุม วิเคราะห์ และกรองสัญญาณ", 60]], RB = [["Neuromate", "ศัลยกรรมสมองและระบบประสาท", 5, "25 ถึง 26"], ["ROBODOC", "ผ่าตัดกระดูก เช่น เปลี่ยนข้อสะโพก", 5, "29 ถึง 31"], ["CyberKnife", "ฉายรังสีศัลยกรรม", 6, "28 และ 37"]];
  const CASE = [["เตียงกันแผลกดทับรู้ว่าคนไข้นอนท่าเดิมนานไป", "Sensor"], ["ตู้จ่ายยาหมุนถาดยาออกมา", "Actuator"], ["ระบบตัดสินใจว่าถ้าอุณหภูมิเกิน 8 องศาให้เปิดพัดลม", "Controller"], ["ปั๊มเริ่มดันสารน้ำตามคำสั่ง", "Actuator"], ["ตู้เย็นวัคซีนวัดอุณหภูมิทุกนาที", "Sensor"], ["โปรแกรมเทียบค่าที่วัดได้กับค่าที่ตั้งไว้", "Controller"]];
  function make() {
    const t = R(5), K = Object.keys(PARTS);
    if (t === 0) { const [s, k] = pick(CASE); return { q: `${s} หน้าที่นี้เป็นของส่วนใด`, o: opts(k, [...K, "Power supply"]), why: `${k} ทำหน้าที่${DOES[k]} [L04 หน้า 5]` }; }
    if (t === 1) { const k = pick(K), w = sh(K.filter(x => x !== k).flatMap(x => PARTS[x])); return { q: `ข้อใดเป็น ${k} ของระบบอัตโนมัติ`, o: opts(pick(PARTS[k]), w), why: `${k} ${DOES[k]} [L04 หน้า 5]` }; }
    if (t === 2) { const [n, s, p] = pick(DV); return { q: `ใน da Vinci ส่วนใดคือ${s}`, o: opts(n, [...DV.map(x => x[0]), "Linear accelerator"]), why: `${n} คือ${s} [L04 หน้า ${p}]` }; }
    if (t === 3) { const [n, s, , p] = pick(RB); return { q: `หุ่นยนต์ใดใช้กับงาน${s}`, o: opts(n, [...RB.map(x => x[0]), "PLC"]), why: `${n} ใช้กับ${s} [L04 หน้า ${p}]` }; }
    const j = between(2, 5), l = between(1, j - 1); return { q: `แขนกลมีข้อต่อหมุนได้ ${j} ข้อ แต่ละข้อหมุนได้แกนเดียว ถ้าล็อกไป ${l} ข้อ จะเหลือกี่ DOF`, o: opts(String(j - l), [String(j), String(l), String(j - l + 1), String(j + l), String(j - l + 2), "0"].filter(x => x !== String(j - l))), why: `ข้อต่อที่ขยับได้หนึ่งแกนให้ 1 DOF เหลือ ${j} − ${l} = ${j - l} [คำว่า DOF อยู่ใน L04 หน้า 26 วิธีนับเป็นความรู้นอกสไลด์]` };
  }
  const s = shell(host, [["move", "ขยับแขนกล", move], ["drill", "ฝึก", drill(api, "arm", make, "รู้จักหุ่นยนต์")]]); s.ui();
  return { destroy() {}, dbg: { make, fk, ik, goal, near } };
}
window.DigLab.arm = { mount };
})();
