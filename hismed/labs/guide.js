/* วิธีเล่นแต่ละเครื่องมือ: the cat points at the real controls; pressing the pointed control moves the tour on.
   Step: { s: selector to ring, h: heading, p: text, go: selector whose click advances, soft: "ถัดไป" does not press it for you }
   pre: runs before the tour so the tool is in its explore mode. The engine below is the same as neoplasia/labs/guide.js. */
(() => {
"use strict";
const tap = e => e && (e.click ? e.click() : e.dispatchEvent(new MouseEvent("click", { bubbles: true })));
const G = {
  element: { pre: h => tap(h.querySelector('[data-t="me"]')), steps: [
    { h: "เริ่มจากธาตุของตัวเอง", p: "ธาตุเจ้าเรือนดูจากเดือนเกิด ลองของตัวเองก่อนจะจำง่ายสุด แล้วค่อยฝึกกับเคส" },
    { s: "#bd", h: "ใส่วันเกิด", p: "วงล้อจะบอกธาตุ พร้อมรสอาหารที่เหมาะและเรื่องที่ควรระวัง ข้อมูลไม่ถูกส่งไปไหน" },
    { s: ".etab", h: "เทียบกับลักษณะจริง", p: "แตะช่องที่ตรงกับตัวเองทีละแถว เพราะลักษณะตอนนี้อาจไม่ตรงกับธาตุกำเนิด" },
    { s: '[data-t="case"]', go: '[data-t="case"]', h: "กด ฝึกเคส", p: "เคสสุ่มใหม่ทุกครั้ง มีเพศ อายุ และวันเกิด ให้หาธาตุ เดือนปฏิสนธิ และอาหาร" },
    { s: "#nb .opts", h: "ตอบทีละคำถาม", p: "ตอบแล้วมีเหตุผลให้ทุกข้อ ถูกครบทั้งเคส 5 ครั้งจะได้ตรา" }] },
  rx: { pre: h => tap(h.querySelector('[data-t="taste"]')), steps: [
    { h: "ห้องยามีสามเรื่อง", p: "รสยาบอกสรรพคุณ พิกัดคือชุดตัวยาที่ใช้คู่กัน และยาคุมธาตุต้องคำนวณน้ำหนัก" },
    { s: "#nb .opts", h: "เริ่มที่รสยา", p: "จับคู่รสกับสรรพคุณ จำรสได้ก็เดาตัวยาที่ไม่เคยเห็นได้" },
    { s: '[data-t="sets"]', go: '[data-t="sets"]', h: "กด จัดพิกัด", p: "โจทย์ให้ชื่อพิกัดมา เราต้องหยิบตัวยาให้ครบ" },
    { s: "#nb .herbs", h: "แตะตัวยาเพื่อใส่ถาด", p: "มีตัวหลอกปนอยู่ แตะในถาดเพื่อเอาออก ครบแล้วกดตรวจ จัดถูก 6 พิกัดจะได้ตรา" },
    { s: '[data-t="dose"]', go: '[data-t="dose"]', h: "กด ยาคุมธาตุ", p: "น้ำหนักยาแต่ละตัวขึ้นกับอายุ" },
    { s: "#age", h: "เลื่อนอายุดู", p: "ดูวิธีคิดใต้โถแต่ละใบ แล้วลองทำโจทย์ข้างล่างเอง เป็นการฝึกคำนวณ ไม่ใช่คำแนะนำให้กินยา" }] },
  safe: { pre: h => tap(h.querySelector('[data-t="screen"]')), steps: [
    { h: "ก่อนนวดต้องคัดกรองเสมอ", p: "คนที่มาขอนวดบางคนนวดไม่ได้ เครื่องมือนี้ฝึกให้มองหาสัญญาณอันตรายก่อน" },
    { s: "#nb .client", h: "อ่านว่าใครมา", p: "มองหาไข้ ความดัน แผล กระดูกหัก และการผ่าตัด" },
    { s: "#nb .verd", h: "ตัดสินใจหนึ่งในสาม", p: "นวดได้ ต้องระวัง หรือห้ามนวด ตอบแล้วมีเหตุผลจากสไลด์ให้" },
    { s: '[data-t="pose"]', go: '[data-t="pose"]', h: "กด จับคู่ท่าฤาษี", p: "อีกแบบฝึกคือจับคู่ท่าฤาษีดัดตนกับอาการที่ใช้แก้" },
    { s: "#nb .fold", h: "ลืมท่าไหนเปิดดูได้", p: "มีครบ 15 ท่า ถูกติดกัน 10 ข้อในแบบใดก็ได้จะได้ตรา" }] },
  cmp: { pre: h => tap(h.querySelector('[data-t="see"]')), steps: [
    { h: "ห้าแผน เทียบด้วยคำถามเดียวกัน", p: "ร่างกายประกอบด้วยอะไร โรคเกิดเพราะอะไร ตรวจและรักษาอย่างไร ถามชุดนี้กับทุกแผนแล้วจะเทียบได้เอง" },
    { s: "#nb .picks", h: "เลือกสองแผน", p: "ลองจีนกับอินเดีย จะเห็นว่าคล้ายกันตรงไหน" },
    { s: "#nb .ctab", h: "อ่านทีละแถว", p: "ซ้ายขวาตอบคำถามเดียวกัน อ่านแนวนอนจะจำความต่างได้ดีกว่าอ่านทีละแผน" },
    { s: "#nb .chk", h: "ปิดคำตอบแล้วนึกเอง", p: "ติ๊กช่องนี้ คำตอบจะถูกปิดไว้ แตะทีละช่องเพื่อเปิด เหมาะกับการซ้อมข้อเขียน" },
    { s: '[data-t="drill"]', go: '[data-t="drill"]', h: "กด ของแผนไหน", p: "อ่านข้อความแล้วบอกว่าเป็นของแผนใด ถูกติดกัน 10 ข้อได้ตรา" }] },
  time: { pre: h => tap(h.querySelector('[data-t="see"]')), steps: [
    { h: "ห้าอารยธรรมในเวลาเดียวกัน", p: "เส้นเวลานี้ช่วยให้เห็นว่าตอนที่ฝั่งหนึ่งเจออะไร อีกฝั่งกำลังทำอะไรอยู่" },
    { s: "#nb .picks", h: "เลือกดูทีละฝั่งได้", p: "กดชื่อฝั่งเพื่อดูแค่ฝั่งนั้น กดทั้งหมดเพื่อกลับ" },
    { s: "#nb .tmap", h: "เลื่อนลงคือเวลาเดินหน้า", p: "การ์ดที่อยู่แถวเดียวกันเกิดในช่วงเดียวกัน พ.ศ. ลบ 543 ได้ ค.ศ." },
    { s: '[data-t="play"]', go: '[data-t="play"]', h: "กด เกมเรียงเวลา", p: "ได้เหตุการณ์มาทีละใบ ต้องวางให้ถูกช่อง" },
    { s: "#nb .tline", h: "กดช่องที่คิดว่าใช่", p: "ยิ่งวางถูกเส้นยิ่งยาวและยากขึ้น พลาดได้ 3 ครั้ง วางถูก 8 ใบในรอบเดียวได้ตรา" }] },
  essay: { steps: [
    { h: "ฝึกเขียนให้ทันเวลา", p: "วิชานี้มีข้อเขียน การรู้คำตอบกับเขียนออกมาทันเป็นคนละเรื่อง ที่นี่ฝึกอย่างหลัง" },
    { s: "#nb .list", go: '[data-q]', h: "เลือกหัวข้อ", p: "มี 7 หัวข้อ เริ่มจากธาตุเจ้าเรือนก็ได้" },
    { s: "#ta", h: "เขียนตรงนี้", p: "ร่างถูกเก็บไว้ในเครื่องเอง ปิดหน้าแล้วกลับมาเขียนต่อได้" },
    { s: '[data-a="time"]', h: "พร้อมแล้วค่อยกดจับเวลา", p: "มีเวลา 20 นาที เขียนให้จบก่อน ยังไม่ต้องสวย" },
    { s: '[data-a="show"]', h: "เขียนเสร็จค่อยเปิดแนวตรวจ", p: "ติ๊กประเด็นที่เขียนถึงแล้ว ประเด็นที่ขาดมีหน้าสไลด์ให้กลับไปอ่าน ครบ 3 หัวข้อได้ตรา" }] }
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/* returns { close } ; onEnd runs once when the tour finishes or is closed by the person */
window.HisGuide = (id, host, api, onEnd) => {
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
    rig = N.rig(box.querySelector(".gcat svg")); hush(); if (last) { voice = N.say("x7"); voice.started.catch(() => {}); } if (!i) { speak(); N.lines().then(v => { const p = box.querySelector(".gen"); if (p && v[id]) { p.textContent = v[id].t; p.hidden = false; place(); } }).catch(() => {}); }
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
