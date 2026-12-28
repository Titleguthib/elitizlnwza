/* วิธีเล่นแต่ละเครื่องมือ: the cat points at the real controls; pressing the pointed control moves the tour on.
   Step: { s: selector to ring, h: heading, p: text, go: selector whose click advances, soft: "ถัดไป" does not press it for you }
   pre: runs before the tour so the tool is in its explore mode. The engine below is the same as hismed/labs/guide.js. */
(() => {
"use strict";
const tap = e => e && (e.click ? e.click() : e.dispatchEvent(new MouseEvent("click", { bubbles: true })));
const tabTo = t => h => { const b = h.querySelector(`[data-t="${t}"]`); if (b && b.getAttribute("aria-pressed") !== "true") tap(b); };
const G = {
  law: { pre: tabTo("way"), steps: [
    { h: "ข้อมูลคนไข้ต้องผ่านสามด่าน", p: "ระหว่างทางอาจถูกแอบอ่าน ถูกแก้ หรือถูกปลอม แต่ละภัยใช้เครื่องมือคนละอย่าง" },
    { s: "#nb .plot", h: "ดูว่าคนร้ายทำอะไร", p: "อ่านสถานการณ์ข้างบนก่อน แล้วดูว่าปัญหาคือความลับ ความถูกต้อง หรือตัวตน" },
    { s: "#nb .picks", h: "เลือกเครื่องมือ", p: "เลือกผิดก็ไม่เป็นไร จะบอกว่าทำไมเครื่องมือนั้นกันไม่ได้" },
    { s: '[data-t="pdpa"]', go: '[data-t="pdpa"]', h: "กด PDPA", p: "แยกว่าข้อมูลไหนเป็นข้อมูลอ่อนไหว ใครเป็น Controller หรือ Processor" },
    { s: '[data-t="cc"]', go: '[data-t="cc"]', h: "กด สัญญา CC", p: "ตอบสองคำถาม แล้วได้สัญญาที่ตรงกับความต้องการ มีหกแบบ" },
    { s: '[data-t="drill"]', go: '[data-t="drill"]', h: "กด ฝึก", p: "โจทย์สุ่มจากทุกเรื่องในนี้ ถูกติดกัน 10 ข้อได้ตรา" }] },
  arm: { pre: tabTo("move"), steps: [
    { h: "ลองเป็นคนขับแขนกล", p: "แขนนี้มีสามข้อต่อ เป้าหมายคือวางหัวตรวจให้ตรงจุดและตั้งฉากกับผิว" },
    { s: "#pl", h: "วงกลมคือจุดหมาย", p: "เส้นประบอกว่าหัวตรวจต้องเอียงแค่ไหน ครบทั้งตำแหน่งและมุมจึงจะผ่าน" },
    { s: '[data-j="0"]', h: "เริ่มจากหัวไหล่", p: "เลื่อนทีละข้อ ใช้หัวไหล่กับข้อศอกพาปลายแขนไปใกล้จุดก่อน" },
    { s: '[data-j="2"]', h: "ข้อมือไว้แก้มุม", p: "หมุนข้อมือให้ตรงเส้นประ แล้วใช้สองข้อแรกดึงกลับเข้าจุด" },
    { s: "#nb .chk", h: "ลองล็อกข้อมือดู", p: "พอเหลือ 2 DOF จะไปถึงจุดได้ แต่เลือกมุมเองไม่ได้ นี่คือเหตุผลที่จำนวนข้อต่อสำคัญ" },
    { s: '[data-t="drill"]', go: '[data-t="drill"]', h: "กด ฝึก", p: "เรื่องหุ่นยนต์ในสไลด์ วางได้ 3 จุดและถูกติดกัน 6 ข้อได้ตรา" }] },
  py: { pre: tabTo("see"), steps: [
    { h: "อ่านโค้ดเหมือนเครื่อง", p: "เครื่องอ่านทีละบรรทัดและจำค่าตัวแปรไว้ ที่นี่จะเห็นทุกขั้นที่มันทำ" },
    { s: "#pp", h: "เลือกโปรแกรม", p: "มี 9 แบบ ครบทั้ง if, for, while, list, dictionary, set และ function" },
    { s: '[data-a="step"]', go: '[data-a="step"]', h: "กด บรรทัดต่อไป", p: "แถบแดงคือบรรทัดที่กำลังทำงาน" },
    { s: "#nb .vars", h: "ดูตัวแปรเปลี่ยน", p: "ช่องที่ขอบเปลี่ยนสีคือค่าที่เพิ่งถูกแก้ในขั้นนี้" },
    { s: "#nb .cons", h: "หน้าจอแสดงผล", p: "มีแต่คำสั่ง print เท่านั้นที่ทำให้ขึ้นตรงนี้" },
    { s: '[data-t="drill"]', go: '[data-t="drill"]', h: "กด ทายผลลัพธ์", p: "ตัวเลขสุ่มใหม่ทุกครั้ง ถูกติดกัน 10 ข้อได้ตรา" }] },
  metric: { pre: tabTo("see"), steps: [
    { h: "เส้นเดียว ตัดสินคน 100 คน", p: "AI ให้คะแนนทุกคน แต่คนเป็นผู้ตั้งว่าคะแนนเท่าไรจึงส่งตรวจต่อ" },
    { s: "#pl", h: "สีแดงคือทายผิด", p: "สามเหลี่ยมเป็นก้อนร้าย วงกลมไม่ใช่ ใครอยู่ขวาของเส้นจะถูกส่งตรวจ" },
    { s: "#th", h: "เลื่อนเกณฑ์", p: "ไปทางซ้ายจะพลาดน้อยลง แต่เตือนเกินมากขึ้น" },
    { s: "#mx", h: "ตารางนี้คือ confusion matrix", p: "สี่ช่องนี้คือที่มาของทุกค่าข้างล่าง" },
    { s: "#kv", h: "ดู Recall กับ Precision สวนทางกัน", p: "ลองกด ทายว่าปกติทุกคน แล้วดู Accuracy จะเข้าใจว่าทำไมดูค่าเดียวไม่พอ" },
    { s: '[data-t="drill"]', go: '[data-t="drill"]', h: "กด ฝึกคำนวณ", p: "ถูกติดกัน 10 ข้อได้ตรา" }] },
  knn: { pre: tabTo("see"), steps: [
    { h: "คนใหม่เหมือนใคร", p: "k-NN ไม่ได้คิดสูตร มันแค่ถามว่าคนที่คล้ายที่สุด k คนอยู่กลุ่มไหน" },
    { s: "#pl", h: "แตะเพื่อวางคนใหม่", p: "เส้นจะลากไปหาเพื่อนบ้านที่ใกล้ที่สุด สีพื้นคือคำตอบถ้าวางตรงนั้น" },
    { s: "#k", h: "เลื่อนจำนวนเพื่อนบ้าน", p: "k น้อยไปจะเชื่อคนเดียว k มากไปจะถามทั้งแผนที่" },
    { s: "#rs", h: "ผลโหวต", p: "กลุ่มที่ได้เสียงมากกว่าชนะ" },
    { s: '[data-t="drill"]', go: '[data-t="drill"]', h: "กด ทายกลุ่ม", p: "นับเพื่อนบ้านเองด้วยตา ถูกติดกัน 8 ข้อได้ตรา" }] },
  search: { pre: tabTo("see"), steps: [
    { h: "อินเทอร์เน็ตขนาดจิ๋ว", p: "ในนี้มี 14 หน้าที่แต่งขึ้น ค้นอย่างไรให้เหลือแค่หน้าที่ต้องการ" },
    { s: "#nb .dq2", h: "อ่านภารกิจ", p: "ดูว่าเขาต้องการเว็บแบบไหน ไฟล์อะไร หรือไม่เอาคำใด" },
    { s: "#qi", h: "พิมพ์คำค้น", p: "พิมพ์แล้วกดค้นหา ผลที่ได้จะขึ้นข้างล่างทันที" },
    { s: "#nb .picks", h: "ปุ่มช่วยใส่เครื่องหมาย", p: "กดแล้วพิมพ์ต่อได้เลย ห้ามเว้นวรรคหลังเครื่องหมาย :" },
    { s: '[data-a="hint"]', h: "ติดก็ขอใบ้ได้", p: "ผลลัพธ์ตรงก็ผ่าน ไม่จำเป็นต้องพิมพ์เหมือนเฉลย ผ่าน 6 ภารกิจได้ตรา" }] },
  conv: { pre: tabTo("see"), steps: [
    { h: "เครื่องไม่ได้เห็นหัวใจ", p: "มันเห็นแค่ตัวเลข 0 กับ 1 แล้วค่อยๆ หาลักษณะเด่นด้วยหน้าต่างเล็กๆ" },
    { s: "#gr", h: "ซ้ายคูณกลาง ได้ขวา", p: "กรอบแดงบนภาพถูกคูณกับ kernel ทีละคู่ แล้วบวกเป็นตัวเลขเดียว" },
    { s: '[data-a="step"]', go: '[data-a="step"]', h: "กด เลื่อนไป 1 ช่อง", p: "ดูวิธีคิดของแต่ละช่องในแถบข้างบนปุ่ม" },
    { s: "#kr", h: "เปลี่ยน kernel", p: "ภาพเดิม แต่ kernel ต่างกันจะเจอคนละอย่าง เช่น ขอบตั้งหรือขอบนอน" },
    { s: '[data-a="all"]', go: '[data-a="all"]', h: "กด ดูผลทั้งหมด", p: "ขั้นต่อไปจะเปิดข้างล่าง" },
    { s: "#po", h: "ย่อแล้วเรียงแถว", p: "max pooling เก็บค่ามากสุด แล้ว flattening ส่งต่อให้โครงข่าย" },
    { s: '[data-t="drill"]', go: '[data-t="drill"]', h: "กด ฝึกคิด", p: "ถูกติดกัน 8 ข้อได้ตรา" }] },
  pix: { pre: tabTo("color"), steps: [
    { h: "ภาพคือตารางตัวเลข", p: "เริ่มจากสีของจุดเดียว แล้วค่อยดูทั้งภาพ" },
    { s: '[data-i="0"]', h: "ผสมแสงสามสี", p: "เลื่อนแดง เขียว น้ำเงิน ตั้งแต่ 0 ถึง 255" },
    { s: "#kv", h: "อ่านแบบที่คนพูด", p: "สีอะไร สดแค่ไหน สว่างแค่ไหน มีวิธีคิดเขียนไว้ใต้แต่ละค่า" },
    { s: '[data-t="grey"]', go: '[data-t="grey"]', h: "กด ระดับเทาและเกณฑ์", p: "ต่อไปดูภาพเซลล์จำลองทั้งภาพ" },
    { s: "#lv", h: "ลดจำนวนระดับ", p: "ลอง 2 ระดับ แล้วค่อยเพิ่ม จะเห็นว่าข้อมูลหายไปตรงไหน" },
    { s: "#th", h: "เลื่อนเกณฑ์ตัดภาพ", p: "หาจุดที่เก็บเซลล์ได้ครบและไม่กินพื้นหลัง พื้นที่สว่างไม่เท่ากันจึงยาก" },
    { s: '[data-t="drill"]', go: '[data-t="drill"]', h: "กด ฝึกคิด", p: "ถูกติดกัน 8 ข้อได้ตรา" }] }
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/* returns { close } ; onEnd runs once when the tour finishes or is closed by the person */
window.DigGuide = (id, host, api, onEnd) => {
  const g = G[id]; if (!g) return null; if (g.pre) g.pre(host);
  const ring = document.createElement("div"), box = document.createElement("div"); ring.className = "gring"; box.className = "gbox"; box.tabIndex = -1; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "วิธีเล่นเครื่องมือนี้"); document.body.append(ring, box);
  let i = 0, over = false, timer = 0, rig = null, raf = 0, voice = null; const N = window.NeoCat, hush = () => { if (voice) { voice.stop(); voice = null; } };
  const speak = () => { hush(); voice = N.say(id); const b = box.querySelector("[data-gx=say]"); if (b) b.textContent = "ฟังอีกครั้ง"; voice.started.catch(() => { if (b) b.textContent = "ฟังแมวพูด"; }); };
  const anim = ms => { if (over) return; raf = requestAnimationFrame(anim); if (rig) { const lv = voice ? voice.level() : 0, on = voice && !voice.audio.paused; rig.idle(ms / 1000, lv, { wave: on && i === 0 && voice.audio.currentTime < 1.6 ? 1 : 0, happy: i === S.length - 1, tilt: 0 }); } }; const prev = document.activeElement, S = g.steps, $ = q => q && host.querySelector(q);
  const edges = () => { const t = document.querySelector(".top"), n = document.querySelector(".tabs"), a = t.getBoundingClientRect(), b = n.getBoundingClientRect(); return [Math.max(0, a.bottom), b.top > innerHeight / 2 ? b.top : innerHeight]; };
  function place() {
    if (over) return; const e = $(S[i].s), [y0, y1] = edges(), bw = box.offsetWidth, bh = box.offsetHeight, W = document.documentElement.clientWidth; box.classList.toggle("mid", !e); ring.classList.toggle("all", !e);
    if (!e) { ring.style.cssText = ""; box.style.left = (W - bw) / 2 + "px"; box.style.top = Math.max(y0 + 12, (y0 + y1 - bh) / 2) + "px"; return; }
    const r = e.getBoundingClientRect(), p = 6, t = clamp(r.top - p, y0 + 2, y1), b = clamp(r.bottom + p, y0 + 2, y1 - 2), l = Math.max(2, r.left - p), R = Math.min(W - 2, r.right + p); Object.assign(ring.style, { left: l + "px", top: t + "px", width: R - l + "px", height: Math.max(0, b - t) + "px" });
    const cy = clamp((t + b) / 2 - bh / 2, y0 + 12, y1 - bh - 12), cx = clamp((l + R) / 2 - bw / 2, 12, W - bw - 12), fit = [[cx, b + 12, b + 12 + bh < y1 - 6], [cx, t - bh - 12, t - bh - 12 > y0 + 6], [R + 14, cy, R + 14 + bw < W - 8], [l - bw - 14, cy, l - bw - 14 > 8]].find(q => q[2]);
    const [x, y] = fit || [W < 720 ? (W - bw) / 2 : R - bw - 14, (t + b) / 2 > (y0 + y1) / 2 && t - y0 > y1 - b ? y0 + 12 : y1 - bh - 12]; box.style.left = x + "px"; box.style.top = y + "px";
  }
  function show() {
    const s = S[i], last = i === S.length - 1; box.innerHTML = `<div class="gcat">${api.neko("wow", 58)}</div><div><small>${i + 1} จาก ${S.length}</small><h3>${s.h}</h3>${i ? "" : '<p class="gen" lang="en" hidden></p>'}<p>${s.p}</p><div class="row">${i ? '<button class="btn sm" data-gx="back">ย้อน</button>' : ""}<button class="btn sm pri" data-gx="next">${last ? "เริ่มเล่น" : i ? "ถัดไป" : "ดูวิธีเล่น"}</button>${i ? "" : '<button class="btn sm" data-gx="say">ฟังแมวพูด</button>'}${last ? "" : `<button class="btn sm ghost" data-gx="end">${i ? "ปิด" : "เล่นเองเลย"}</button>`}</div></div>`;
    rig = N.rig(box.querySelector(".gcat svg")); hush(); if (last) { voice = N.say("go"); voice.started.catch(() => {}); } if (!i) { speak(); N.lines().then(v => { const p = box.querySelector(".gen"); if (p && v[id]) { p.textContent = v[id].t; p.hidden = false; place(); } }).catch(() => {}); }
    const e = $(s.s); if (e) { const r = e.getBoundingClientRect(), [y0, y1] = edges(), room = y1 - y0, low = innerWidth < 720; const want = r.height > room - box.offsetHeight - 40 || low ? y0 + 16 : y0 + (room - r.height) / 2; if (r.top < y0 + 8 || r.bottom > y1 - (low ? box.offsetHeight + 24 : 8)) scrollBy({ top: r.top - want, behavior: "instant" }); }
    place(); box.focus({ preventScroll: true });
  }
  const move = d => { i = clamp(i + d, 0, S.length); if (i >= S.length) close(true); else show(); };
  /* the person pressed the control being pointed at: let the lab react first, then go on */
  const onClick = e => { if (over || box.contains(e.target)) return; const s = S[i]; if (s && s.go && e.target.closest && e.target.closest(s.go)) { const at = i; setTimeout(() => { if (!over && i === at) move(1); }, 650); } };
  const onKey = e => { if (e.key === "Escape") { e.stopPropagation(); close(true); } };
  box.addEventListener("click", e => { const b = e.target.closest("[data-gx]"); if (!b) return; e.stopPropagation(); const k = b.dataset.gx, s = S[i]; if (k === "say") speak(); else if (k === "end") close(true); else if (k === "back") move(-1); else { const t = !s.soft && $(s.go); if (t && t.getAttribute("aria-pressed") !== "true" && t.getAttribute("aria-current") !== "step") { const at = i; i = -1; tap(t); i = at; } move(1); } });
  function close(byUser) { if (over) return; over = true; hush(); cancelAnimationFrame(raf); clearInterval(timer); document.removeEventListener("click", onClick, true); removeEventListener("keydown", onKey, true); removeEventListener("scroll", place, true); removeEventListener("resize", place); ring.remove(); box.remove(); if (byUser) { if (prev && prev.isConnected && prev.focus) prev.focus({ preventScroll: true }); if (onEnd) onEnd(); } }
  document.addEventListener("click", onClick, true); addEventListener("keydown", onKey, true); addEventListener("scroll", place, true); addEventListener("resize", place); timer = setInterval(place, 250); show(); raf = requestAnimationFrame(anim);
  return { close, dbg: { S, get i() { return i; } } };
};
})();
