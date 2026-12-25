/* เส้นทางแพร่กระจาย: ride with one tumour cell from the epithelium to the liver, then put the steps in order.
   Step content is standard pathology; compare with the lecturer's slides before exam use. */
(() => {
"use strict";
const STEP = [
  ["อยู่ในที่เดิม", "in situ", "เซลล์ผิดปกติอยู่เหนือ basement membrane ทั้งหมด ยังไม่มีทางไปถึงหลอดเลือด", "E-cadherin ยังยึดเซลล์ไว้ด้วยกัน"],
  ["แทรกเข้าเนื้อเยื่อ", "invasion", "เซลล์หลุดจากเพื่อน เจาะ basement membrane แล้วคลานเข้า stroma", "E-cadherin ลดลง และ MMP ย่อย collagen type IV"],
  ["เข้าหลอดเลือด", "intravasation", "บีบตัวผ่านผนังเข้าหลอดเลือดหรือหลอดน้ำเหลือง", "carcinoma มักไปทางน้ำเหลืองก่อน ส่วน sarcoma มักไปทางเลือด"],
  ["เดินทางในกระแสเลือด", "circulation", "ส่วนใหญ่ตายระหว่างทางเพราะแรงเลือดและภูมิคุ้มกัน เหลือรอดไม่กี่ตัว", "เกล็ดเลือดที่เกาะรอบตัวช่วยบังเม็ดเลือดขาว"],
  ["ออกจากหลอดเลือด", "extravasation", "เกาะผนังหลอดเลือดของอวัยวะปลายทาง แล้วแทรกออกมา", "เลือดจากลำไส้ไหลผ่าน portal vein เข้าตับก่อน มะเร็งลำไส้จึงไปตับบ่อย"],
  ["ตั้งก้อนใหม่", "colonization", "ปรับตัวเข้ากับที่ใหม่ เรียกหลอดเลือดมาเลี้ยง แล้วโตเป็นก้อน", "ก้อนใหม่ยังเรียกตามต้นทาง เช่น มะเร็งลำไส้ที่ไปตับ ไม่ใช่มะเร็งตับ"]
];
const CAM = [[0, 5, 6.5, 19, .4, 1.6, -3], [1, 7, -2.6, 13.5, .9, -3.4, -2.4], [2, 9, -7.6, 10.5, 4.2, -9.4, -2.8], [3, 34, -7.6, 11.5, 32, -10, -2.8], [4, 65, -11.6, 12.5, 60, -14.6, -2.8], [5, 64, -14.5, 18, 60, -18.6, -2.6]];
function mount(host, api) {
  const G = window.NeoGL; let t = 0, to = 0, dead = false, raf = 0, last = 0, yaw = 0, pit = 0, zm = 1, quiz = null, auto = false, hold = 0;
  host.innerHTML = `<div class="labg wide"><div class="scr dark" id="ss"><canvas id="sc" tabindex="0" role="img" aria-label="ภาพ 3 มิติของเซลล์มะเร็งที่กำลังแพร่กระจาย ลากเพื่อหมุนดู"></canvas><div class="hud tl"><button class="hbtn" data-a="auto" aria-pressed="false">เล่นต่อเนื่อง</button></div><div class="cap3" id="scap" aria-live="polite"></div></div><div class="steps6" id="sst"></div><section class="card" id="sq"></section></div>`;
  const $ = q => host.querySelector(q), cv = $("#sc"), scr = $("#ss"), E = G(cv, { maxPx: 1.9e6 });
  if (!E) { host.innerHTML = `<section class="card">เครื่องนี้เปิดภาพ WebGL 2 ไม่ได้ แล็บนี้จึงใช้ไม่ได้ ลองเปิดใน Chrome หรือ Safari รุ่นใหม่</section>`; return { destroy() {} }; }
  const W = G.world(E); let cw = 1, ch = 1;
  const size = () => { const b = scr.getBoundingClientRect(); if (!b.width) return; cw = b.width; ch = Math.round(G.clamp(cw * .56, 330, innerHeight * .62)); cv.style.height = ch + "px"; E.resize(cw, ch); };
  function ui() {
    const s = STEP[to]; $("#scap").innerHTML = `<b>${to + 1}. ${s[0]}</b> <i>${s[1]}</i><p>${s[2]}</p><small>${s[3]}</small>`;
    $("#sst").innerHTML = STEP.map((x, i) => `<button data-i="${i}" aria-current="${i === to ? "step" : "false"}"><b>${i + 1}</b><span>${x[0]}</span></button>`).join("");
    host.querySelector("[data-a=auto]").setAttribute("aria-pressed", String(auto));
  }
  function qui() {
    const q = $("#sq"); if (!quiz) { q.innerHTML = `<div class="row"><div style="flex:1 1 240px"><h3>เรียงลำดับเองได้ไหม</h3><p class="mut small" style="margin:4px 0 0">สลับขั้นตอนให้แล้ว แตะเรียงจากต้นทางถึงปลายทาง</p></div><button class="btn pri" data-a="quiz">เริ่มเรียง</button></div>`; return; }
    const d = quiz.pick.length === 6, ok = quiz.pick.filter((x, i) => x === i).length;
    q.innerHTML = `<h3>${d ? ok === 6 ? "ถูกทั้ง 6 ขั้น" : `ถูกตำแหน่ง ${ok} จาก 6` : `ขั้นที่ ${quiz.pick.length + 1} คืออะไร`}</h3><div class="ord">${quiz.pick.map((x, i) => `<span class="${d ? x === i ? "ok" : "bad" : ""}">${i + 1}. ${STEP[x][1]}</span>`).join("")}</div>${d ? `<button class="btn" data-a="quiz" style="margin-top:12px">ลองใหม่</button>` : `<div class="picks" style="margin-top:12px">${quiz.o.map(i => `<button class="pk" data-o="${i}" ${quiz.pick.includes(i) ? "disabled" : ""}>${STEP[i][1]}</button>`).join("")}</div>`}`;
  }
  host.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; const d = b.dataset; if (d.i) { to = +d.i; auto = false; yaw = pit = 0; ui(); } else if (d.a === "auto") { auto = !auto; hold = 0; if (auto && to === 5) { to = 0; t = 0; } ui(); } else if (d.a === "quiz") { quiz = { o: [0, 1, 2, 3, 4, 5].sort(() => Math.random() - .5), pick: [] }; qui(); } else if (d.o) { quiz.pick.push(+d.o); if (quiz.pick.length === 6) api.did("spread", quiz.pick.every((x, i) => x === i)); qui(); } });
  const P = new Map(); let pd = 0; cv.addEventListener("pointerdown", e => { cv.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]); pd = 0; }); cv.addEventListener("pointermove", e => { const o = P.get(e.pointerId); if (!o) return; if (P.size === 1) { yaw = G.clamp(yaw - (e.clientX - o[0]) * .006, -1.1, 1.1); pit = G.clamp(pit + (e.clientY - o[1]) * .005, -.7, .9); } P.set(e.pointerId, [e.clientX, e.clientY]); if (P.size === 2) { const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pd) zm = G.clamp(zm * pd / d, .55, 1.6); pd = d; } }); const up = e => P.delete(e.pointerId); cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
  cv.addEventListener("wheel", e => { e.preventDefault(); zm = G.clamp(zm * Math.exp(e.deltaY * .001), .55, 1.6); }, { passive: false }); cv.addEventListener("keydown", e => { if (e.key === "ArrowRight" && to < 5) { to++; ui(); } else if (e.key === "ArrowLeft" && to > 0) { to--; ui(); } });
  function draw(tm) { const c = G.along(CAM, t), T = c.slice(3), nar = cw < 560 ? 1.32 : 1, d = G.v3.sub(c.slice(0, 3), T).map(x => x * zm * nar), y = yaw + Math.sin(tm * .25) * .05, cy = Math.cos(y), sy = Math.sin(y); let e = [d[0] * cy + d[2] * sy, d[1], -d[0] * sy + d[2] * cy]; const h = Math.hypot(e[0], e[2]), L = Math.hypot(h, e[1]), a = G.clamp(Math.atan2(e[1], h) + pit, -.5, 1.3); e = [e[0] / h * L * Math.cos(a), L * Math.sin(a), e[2] / h * L * Math.cos(a)]; E.t = tm; E.cam([T[0] + e[0], T[1] + e[1], T[2] + e[2]], T, 40); E.begin(); W.draw(t, tm); E.end({ bloom: .75, vig: .55 }); }
  function frame(ms) { if (dead) return; raf = requestAnimationFrame(frame); const dt = Math.min(.05, (ms - last) / 1000 || 0); last = ms; const sp = Math.abs(to - t) > 1.2 ? 1.6 : .42; t = to > t ? Math.min(to, t + dt * sp) : Math.max(to, t - dt * 1.8); if (auto && t === to) { hold += dt; if (hold > 3.4) { hold = 0; if (to < 5) to++; else auto = false; ui(); } } if (ch > 1) draw(ms / 1000); }
  const ro = new ResizeObserver(size); ro.observe(scr); size(); ui(); qui(); raf = requestAnimationFrame(frame);
  return { destroy() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); E.free(); }, dbg: { at(x, tm = 3) { dead = true; t = x; to = Math.round(x); ui(); draw(tm); } } };
}
(window.NeoLab = window.NeoLab || {}).spread = { mount };
})();
