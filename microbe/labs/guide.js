/* วิธีเล่นแต่ละเครื่องมือ: the cat points at the real controls; pressing the pointed control moves the tour on.
   Step: { s: selector to ring, h: heading, p: text, go: selector whose click advances, soft: "ถัดไป" does not press it for you }
   pre: runs before the tour so the tool is in its explore mode. The engine below is the same as hismed/labs/guide.js. */
(() => {
"use strict";
const tap = e => e && (e.click ? e.click() : e.dispatchEvent(new MouseEvent("click", { bubbles: true })));
const tabTo = t => h => { const b = h.querySelector(`[data-t="${t}"]`); if (b && b.getAttribute("aria-pressed") !== "true") tap(b); };
const G = {
  gram: { pre: tabTo("sim"), steps: [
    { h: "สี่ขวด หนึ่งสไลด์", p: "เชื้อสองชนิดเริ่มจากไม่มีสีเหมือนกัน ผนังหนากับผนังบางจะแยกกันตรงขวดที่สาม" },
    { s: '[data-b="C"]', go: '[data-b="C"]', h: "หยด Crystal violet", p: "ทุกตัวจะกลายเป็นสีม่วงก่อน" },
    { s: '[data-b="I"]', go: '[data-b="I"]', h: "หยด Iodine", p: "จับสีม่วงให้เป็นก้อนใหญ่ หลุดยากขึ้น" },
    { s: "#sc", h: "ตั้งเวลา alcohol", p: "สั้นไปสีม่วงค้าง นานไปสีหลุดทั้งสองฝ่าย ลองเปลี่ยนแล้วเทียบผลได้" },
    { s: '[data-b="A"]', go: '[data-b="A"]', h: "หยด Alcohol", p: "ดูว่าใครเสียสีม่วงไป" },
    { s: '[data-b="S"]', go: '[data-b="S"]', h: "หยด Safranin", p: "คนที่ไม่มีสีจะรับสีแดง" },
    { s: "#rd", h: "ส่องและอ่านผล", p: "กดปุ่มนี้แล้วจะบอกว่าทำถูกไหม และถ้าพลาด พลาดที่ขั้นใด" },
    { s: '[data-t="drill"]', go: '[data-t="drill"]', h: "กด ฝึกอ่านสไลด์", p: "ย้อมถูกหนึ่งครั้งและถูกติดกัน 8 ข้อได้ตรา" }] },
  bact: { pre: tabTo("see"), steps: [
    { h: "มีเชื้อปริศนาส่งมา", p: "อ่านที่มาก่อน แล้วเลือกการทดสอบที่ตัดตัวเลือกได้มากที่สุด" },
    { s: '[data-k="gram"]', go: '[data-k="gram"]', h: "เริ่มที่ย้อมแกรม", p: "ได้ทั้งสี รูปร่าง และการเรียงตัวในครั้งเดียว" },
    { s: "#ts", h: "เลือกการทดสอบต่อไป", p: "ถ้าเลือกอันที่ไม่ช่วย จะบอกว่าไม่ช่วยแยกเชื้อกลุ่มนี้" },
    { s: "#lg", h: "ผลอยู่ตรงนี้", p: "ผลทุกอย่างจะเรียงไว้ให้ย้อนดู" },
    { s: "#nm", h: "ตอบชื่อเชื้อ", p: "ตอบแล้วจะเห็นลำดับการทดสอบที่สั้นที่สุด" },
    { s: '[data-t="drill"]', go: '[data-t="drill"]', h: "กด ฝึกไว", p: "ไขได้ 6 คดีและถูกติดกัน 6 ข้อได้ตรา" }] },
  mal: { pre: tabTo("see"), steps: [
    { h: "หาตัวปรสิตในเม็ดเลือดแดง", p: "เม็ดส่วนใหญ่ปกติ มีแค่บางเม็ดที่มีผู้มาอยู่" },
    { s: "#nb .lab2", h: "เทียบภาพกับจุดสังเกต", p: "ดูขนาดเม็ดเลือดแดง รูปร่างเชื้อ และจุดสีในเม็ด" },
    { s: '[data-i="pvt"]', go: '[data-i="pvt"]', h: "กด P. vivax ระยะ trophozoite", p: "เม็ดเลือดแดงโตขึ้นและมีจุดแดง falciparum ไม่เป็นแบบนี้" },
    { s: '[data-t="fever"]', go: '[data-t="fever"]', h: "กด รอบไข้", p: "ไข้มาตอนเม็ดเลือดแดงแตก แต่ละชนิดใช้เวลาไม่เท่ากัน" },
    { s: '[data-t="cyc"]', go: '[data-t="cyc"]', h: "กด เรียงวงจร", p: "เริ่มจากยุงกัด แล้ววนกลับมาที่ยุง" },
    { s: '[data-t="drill"]', go: '[data-t="drill"]', h: "กด ฝึก", p: "เรียงวงจรได้และถูกติดกัน 8 ข้อได้ตรา" }] },
  egg: { pre: tabTo("see"), steps: [
    { h: "ไข่แต่ละใบมีลายเซ็น", p: "ฝา หนาม จุก หรือลายขวาง ดูจุดเด่นหนึ่งอย่างก่อน แล้วค่อยดูขนาด" },
    { s: "#ev", h: "ภาพใต้กล้อง", p: "กดหมุนไข่เพื่อดูมุมอื่น ในข้อสอบไข่ไม่ได้ตั้งตรงเสมอ" },
    { s: "[data-r]", go: "[data-r]", h: "กด เทียบขนาดจริง", p: "ทุกตัวจะใช้กำลังขยายเดียวกัน" },
    { s: '[data-i="ov"]', go: '[data-i="ov"]', h: "กด Opisthorchis", p: "ไข่พยาธิใบไม้ตับเล็กมากเมื่อเทียบกับตัวอื่น" },
    { s: "#el", h: "ไล่ดูให้ครบ 15 แบบ", p: "ลองดูเป็นคู่ที่คล้ายกัน เช่น Entamoeba สองชนิด" },
    { s: '[data-t="drill"]', go: '[data-t="drill"]', h: "กด ฝึกแยก", p: "ถูกติดกัน 8 ข้อได้ตรา" }] },
  virus: { pre: tabTo("build"), steps: [
    { h: "ไวรัสมีแค่สามชิ้น", p: "สารพันธุกรรม เปลือกโปรตีน และบางตัวมีชั้นไขมันหุ้ม" },
    { s: "#rg", h: "เลือก genome", p: "ข้อความข้างล่างจะบอกว่าเลือกแบบนี้แล้วไวรัสต้องทำอะไรเพิ่ม" },
    { s: "#rc", h: "เลือก capsid", p: "Icosahedral คล้ายลูกบอล ส่วน helical พันรอบสายพันธุกรรม" },
    { s: "#re", h: "มี envelope ไหม", p: "มีแล้วโดนสบู่กับ ether ทำลายง่าย" },
    { s: "#ck", h: "ส่งตรวจ", p: "เลือกครบสามชิ้นปุ่มนี้จะกดได้ ผิดก็จะเห็นชิ้นที่ถูกเป็นสีเขียว" },
    { s: '[data-t="rep"]', go: '[data-t="rep"]', h: "กด เรียงการเพิ่มจำนวน", p: "แปดขั้น และดูว่ายาตัวไหนขวางขั้นใด" },
    { s: '[data-t="drill"]', go: '[data-t="drill"]', h: "กด ฝึก", p: "ประกอบได้ 4 ตัว เรียงได้ และถูกติดกัน 6 ข้อได้ตรา" }] },
  fungi: { pre: tabTo("see"), steps: [
    { h: "ราหรือยีสต์", p: "ถามสองข้อก่อน เป็นสายหรือเป็นเม็ด ถ้าเป็นสาย มีผนังกั้นไหม" },
    { s: "#nb .lab2", h: "ดูภาพกับจุดสังเกต", p: "กดเลื่อนสไลด์ไปอีกมุมเพื่อดูภาพใหม่ของเชื้อเดิม" },
    { s: '[data-i="rhi"]', go: '[data-i="rhi"]', h: "กด Rhizopus และ Mucor", p: "เทียบกับ Aspergillus แล้วจะเห็นว่าไม่มีผนังกั้น" },
    { s: '[data-i="cry"]', go: '[data-i="cry"]', h: "กด Cryptococcus", p: "วงใสในพื้นดำคือ capsule" },
    { s: '[data-t="drill"]', go: '[data-t="drill"]', h: "กด ฝึกแยก", p: "ถูกติดกัน 8 ข้อได้ตรา" }] },
  spec: { pre: tabTo("see"), steps: [
    { h: "วันนี้อยู่เคาน์เตอร์รับของ", p: "ของที่เก็บผิดให้ผลผิด ถึงแล็บจะเก่งแค่ไหนก็แก้ไม่ได้" },
    { s: "#nb .client", h: "อ่านให้ครบทุกบรรทัด", p: "ดูฉลาก ภาชนะ เวลา และอุณหภูมิ" },
    { s: "#nb .verd", h: "รับหรือไม่รับ", p: "ตัดสินแล้วจะบอกเหตุผลและหน้าสไลด์" },
    { s: '[data-t="temp"]', go: '[data-t="temp"]', h: "กด ตู้เย็นหรือห้อง", p: "ของบางอย่างแช่เย็นแล้วเชื้อตาย" },
    { s: '[data-t="drill"]', go: '[data-t="drill"]', h: "กด ฝึก", p: "ตัดสินถูก 8 รายและถูกติดกัน 6 ข้อได้ตรา" }] },
  bsl: { pre: tabTo("see"), steps: [
    { h: "ห้องต้องแรงพอกับเชื้อ", p: "ยิ่งเชื้ออันตราย ห้องยิ่งมีด่านมากขึ้น" },
    { s: "#lv", h: "ไล่ BSL-1 ถึง 4", p: "กดทีละระดับ ดูว่าอะไรเพิ่มเข้ามาในภาพ" },
    { s: "#ad", h: "ของที่เพิ่ม", p: "ระดับสูงกว่ามีของระดับก่อนหน้าครบเสมอ" },
    { s: '[data-t="rg"]', go: '[data-t="rg"]', h: "กด แยกกลุ่มเสี่ยง", p: "เชื้อ 12 ตัวจากสไลด์ แยกเป็นสี่กลุ่ม" },
    { s: '[data-t="spill"]', go: '[data-t="spill"]', h: "กด เชื้อหก", p: "เรียงสิ่งที่ต้องทำก่อนหลัง" },
    { s: '[data-t="drill"]', go: '[data-t="drill"]', h: "กด ฝึก", p: "ครบทั้งสามอย่างได้ตรา" }] }
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/* returns { close } ; onEnd runs once when the tour finishes or is closed by the person */
window.MicGuide = (id, host, api, onEnd) => {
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
