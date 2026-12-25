/* วิธีเล่นแต่ละแล็บ: the cat points at the real controls; pressing the pointed control moves the tour on.
   Step: { s: selector to ring, h: heading, p: text, go: selector whose click advances, soft: "ถัดไป" does not press it for you }
   pre: runs before the tour so the lab is in its explore mode. */
(() => {
"use strict";
const tap = e => e && (e.click ? e.click() : e.dispatchEvent(new MouseEvent("click", { bubbles: true })));
const G = {
  micro: { pre: h => { tap(h.querySelector('[data-a="free"]')); tap(h.querySelector('[data-t="0"]')); }, steps: [
    { h: "ฝึกตาอ่านชิ้นเนื้อ", p: "แล็บนี้ฝึกแยกว่าเซลล์ปกติ เริ่มผิดปกติ หรือเป็นมะเร็งแล้ว เยื่อบุ squamous ดูว่าผิดปกติสูงแค่ไหนและทะลุ basement membrane หรือยัง ส่วนลำไส้ใหญ่ดูรูปร่างต่อมและนิวเคลียส ทะลุ muscularis mucosae หรือยัง แล้วให้ grade จากสัดส่วนที่ยังสร้างต่อม" },
    { s: "#mscr", h: "นี่คือสไลด์", p: "ลากเพื่อเลื่อน ใช้ล้อเมาส์หรือสองนิ้วเพื่อซูม ภาพเล็กมุมขวาบอกว่าตอนนี้ดูอยู่ตรงไหน" },
    { s: '[data-g="2"]', go: '[data-g="2"]', h: "กด Moderate dysplasia", p: "แล้วเทียบกับภาพปกติเมื่อกี้ แถบสีเข้มจะสูงขึ้นมาจากฐาน" },
    { s: '[data-a="show"]', go: '[data-a="show"]', h: "กดแสดงป้าย", p: "เส้นฟ้าคือ basement membrane เส้นประส้มคือความสูงที่เซลล์ผิดปกติขึ้นไปถึง" },
    { s: "#mobj", go: '[data-s="4.6"]', h: "กด 40× เพื่อดูใกล้ๆ", p: "ดูนิวเคลียสที่โต เข้ม และขนาดไม่เท่ากัน วงเขียวคือเซลล์ที่กำลังแบ่งตัว" },
    { s: '[data-a="case"]', go: '[data-a="case"]', h: "พร้อมแล้ว ลองเคสสุ่ม", p: "ภาพจะเบลอนิดหน่อยเหมือนกล้องจริง ปรับโฟกัสก่อน แล้วเลือกคำตอบ" },
    { s: "#mp", h: "ตอบแล้วมีเหตุผลให้", p: "ดูที่ 4× ก่อนเสมอ แล้วค่อยเข้า 40× วินิจฉัยถูก 5 เคสจะได้ตราแล็บนี้" }] },
  grow: { steps: [
    { h: "ทำไมก้อนถึงโต และทำไมยาถึงเอาไม่อยู่", p: "แล็บนี้ให้น้องปลูกเนื้องอกเอง เลือกยีนที่เสีย ให้ยา แล้วดูว่าเซลล์กลุ่มไหนรอด" },
    { s: "#gs", h: "นี่คือจานเพาะ", p: "ก้อนตรงกลางคือเนื้องอก วงแดงคือหลอดเลือด เซลล์ที่ไกลเลือดจะมืดลงเพราะขาดออกซิเจน แตะจานเพื่อปลูกเพิ่มได้" },
    { s: ".genes", h: "เลือกยีนที่เสีย", p: "กดเปิดหรือปิดทีละตัว แล้วแตะบนจาน ลองกด ล้างจาน ปิด Telomerase แล้วแตะปลูกใหม่ ก้อนใหม่จะหยุดโตเอง" },
    { s: '[data-pre="1"]', go: '[data-pre="1"]', soft: 1, h: "กด ร้าย เพื่อดูก้อนที่ลุกลาม", p: "จานจะเริ่มใหม่ด้วยยีนชุดนี้ ถ้ามีก้อนที่อยากเก็บไว้ กดถัดไปได้เลย" },
    { s: '[data-sp="5"]', go: '[data-sp="5"]', h: "เร่งเวลาเป็น 5×", p: "รอสักครู่ ขอบก้อนจะขรุขระ และตรงกลางจะเริ่มตาย" },
    { s: ".fish", h: "กราฟโคลน", p: "แต่ละสีคือเซลล์หนึ่งสายพันธุ์ สีใหม่ที่โผล่มาคือโคลนที่กลายพันธุ์เพิ่ม" },
    { s: '[data-rx="kras"]', h: "ลองให้ยา", p: "รอให้ก้อนเกิน 1,500 เซลล์ก่อน แล้วค่อยกด ก้อนจะยุบ แต่ถ้ามีโคลนดื้อยาซ่อนอยู่มันจะโตกลับมา" },
    { s: ".mis", h: "ทำให้ครบ 5 ภารกิจ", p: "แต่ละข้อคือแนวคิดหนึ่งเรื่องของเนื้องอก ครบแล้วได้ตราแล็บนี้" }] },
  circuit: { pre: h => tap(h.querySelector('[data-t="play"]')), steps: [
    { h: "ยีนเสียหนึ่งตัว เซลล์เปลี่ยนไปแค่ไหน", p: "แล็บนี้ต่อจาก Genome บทที่ 15 ใช้เข้าใจว่าทำไม oncogene กับ tumor suppressor ถึงต่างกัน และทำไมยาบางตัวไม่ได้ผล" },
    { s: ".wire", h: "ไล่ตามสัญญาณ", p: "สีทองคือสัญญาณที่เปิดอยู่ หัวลูกศรคือกระตุ้น หัวแบนคือยับยั้ง ปลายทางมีสองทาง คือแบ่งตัวหรือตาย" },
    { s: '[data-n="gf"]', go: '[data-n="gf"]', h: "แตะ growth factor เพื่อปิดคำสั่ง", p: "สัญญาณจะดับทั้งสาย เซลล์ปกติจึงหยุดแบ่ง" },
    { s: '[data-n="ras"]', go: '[data-n="ras"]', h: "แตะ KRAS ให้เปิดค้าง", p: "ไม่มีคำสั่งแล้ว แต่สัญญาณเริ่มจากตรงนี้เอง oncogene เสียแค่อัลลีลเดียวก็พอ" },
    { s: ".fate", h: "ผลอยู่ตรงนี้", p: "จานเล็กแสดงเซลล์ ข้อความข้างๆ บอกเหตุผลของวงจรตอนนั้น" },
    { s: '[data-x="egfr"]', go: '[data-x="egfr"]', h: "ลองให้ยาปิดตัวรับ", p: "เซลล์ยังแบ่งอยู่ เพราะ KRAS อยู่ถัดลงไปจากจุดที่ยาปิด" },
    { s: '[data-t="two"]', h: "มีแบบจำลอง two-hit ด้วย", p: "ดูว่าทำไมเด็กที่รับยีนเสียมาจึงเป็นเร็วและเป็นสองข้าง" },
    { s: '[data-t="game"]', go: '[data-t="game"]', h: "ทายชะตาเซลล์", p: "โจทย์สุ่มใหม่ทุกครั้ง ทายก่อนแล้ววงจรจะเฉลยให้ ถูก 10 ครั้งได้ตราแล็บนี้" }] },
  spread: { steps: [
    { h: "มะเร็งไปถึงตับได้อย่างไร", p: "ตามเซลล์หนึ่งตัวผ่าน 6 ขั้น จะจำลำดับได้จากภาพ ไม่ต้องท่องชื่อ" },
    { s: "#ss", h: "ลากเพื่อหมุนดู", p: "ใช้ล้อเมาส์หรือสองนิ้วเพื่อเข้าใกล้ สีฟ้าคือเซลล์ปกติ สีส้มกับชมพูคือเซลล์มะเร็ง" },
    { s: "#sst", go: '[data-i="1"]', h: "กดขั้นที่ 2", p: "แผ่นสีฟ้าคือ basement membrane ดูตอนที่มันถูกเจาะ ตรงนี้คือเส้นแบ่งระหว่าง in situ กับ invasive" },
    { s: "#scap", h: "อ่านคำอธิบายของแต่ละขั้น", p: "บรรทัดล่างสุดคือกลไกหรือจุดที่ควรจำของขั้นนั้น" },
    { s: '[data-a="auto"]', go: '[data-a="auto"]', h: "กดเล่นต่อเนื่อง", p: "กล้องจะพาไปจนถึงตับเอง กดซ้ำเพื่อหยุด" },
    { s: "#sq", h: "ปิดท้ายด้วยการเรียงลำดับ", p: "เรียง 6 ขั้นให้ถูกหมดจะได้ตราแล็บนี้" }] },
  stage: { pre: h => tap(h.querySelector('[data-a="free"]')), steps: [
    { h: "Stage กับ Grade ต่างกันตรงไหน", p: "Stage บอกว่ามะเร็งไปถึงไหนแล้ว ส่วน Grade บอกว่าหน้าตาเซลล์เพี้ยนแค่ไหน แล็บนี้ให้ปรับทีละอย่างแล้วดูผล" },
    { s: "#xs", h: "ผนังลำไส้ที่ผ่าให้ดู", p: "ก้อนสีม่วงเริ่มจาก mucosa แล้วลึกออกไปทีละชั้น ลากเพื่อหมุนดูได้" },
    { s: '[data-t="3"]', go: '[data-t="3"]', h: "กด T3", p: "ก้อนทะลุชั้นกล้ามเนื้อ Stage จะขึ้นเป็น II ถ้าต่อมน้ำเหลืองยังปกติ" },
    { s: ".step", go: '[data-n="1"]', h: "กด + เพิ่มต่อมน้ำเหลือง", p: "มีมะเร็งแค่ต่อมเดียวก็เป็น Stage III ทันที" },
    { s: "#xr", h: "สรุปผลอยู่ตรงนี้", p: "บอกทั้ง T N M และเหตุผลว่าทำไมได้ stage นี้" },
    { s: '[data-g="2"]', go: '[data-g="2"]', h: "กด G3", p: "ภาพเซลล์เปลี่ยน แต่ Stage ไม่ขยับ เพราะเป็นคนละเรื่องกัน" },
    { s: '[data-a="case"]', go: '[data-a="case"]', h: "ลองอ่านผลชิ้นเนื้อ", p: "อ่านรายงานภาษาอังกฤษแล้วบอก T กับ Stage" },
    { s: "#xp", h: "หาคำสำคัญสามจุด", p: "Depth ให้ T, Lymph nodes ให้ N, CT ให้ M ถูก 5 เคสได้ตราแล็บนี้" }] },
  cases: { steps: [
    { h: "ห้องเคส เอาทุกแล็บมาใช้กับคนไข้หนึ่งคน", p: "คนไข้หนึ่งตัวมีสี่คำถาม เริ่มจากดูครั้งแรก ส่องกล้อง บอกว่าไปถึงไหนหรือชื่ออะไร แล้วจบที่กลไก" },
    { s: "#ka", h: "ฟังคนไข้ก่อน", p: "ภาพฝั่งนี้เปลี่ยนตามขั้น เป็นคนไข้ สไลด์ที่ซูมได้ หรือใบรายงานผล" },
    { s: "#kp", h: "อ่านผลตรวจ แล้วเลือกคำตอบ", p: "ตอบแล้วมีเหตุผลให้ทุกข้อ ถ้าผิดก็ไปต่อได้" },
    { s: "#kt", h: "เคสวันนี้มีวันละหนึ่งเคส", p: "ทุกคนที่เปิดวันเดียวกันได้คนไข้คนเดียวกัน จบแล้วคัดลอกผลไปเทียบกับเพื่อนได้ จากนั้นเล่นเคสสุ่มต่อได้ไม่จำกัด ตอบถูกครบสี่ข้อ 3 เคสได้ตรา" }] },
  names: { pre: h => tap(h.querySelector('[data-t="see"]')), steps: [
    { h: "ชื่อเนื้องอกมีสูตร", p: "รู้ว่ามาจากเนื้อเยื่ออะไร และธรรมดาหรือร้าย ก็เดาชื่อได้เกือบหมด เหลือจำแค่พวกข้อยกเว้น" },
    { s: "#nb .picks", go: '[data-i="1"]', h: "เลือกเนื้อเยื่อ กด ไขมัน", p: "ฝั่งธรรมดาคือ Lipoma รากคำบอกเนื้อเยื่อ ส่วน -oma บอกว่าเป็นก้อน" },
    { s: '[data-m="1"]', go: '[data-m="1"]', h: "กด ร้าย", p: "กลายเป็น Liposarcoma เพราะไขมันเป็นเนื้อเยื่อเกี่ยวพัน ถ้าเป็นเยื่อบุจะลงท้าย -carcinoma" },
    { s: '[data-i="12"]', go: '[data-i="12"]', h: "ดูตัวหลอก กด เซลล์น้ำเหลือง", p: "Lymphoma ลงท้าย -oma แต่ร้าย ชื่อแบบนี้มีไม่กี่ตัว ต้องจำ" },
    { s: ".nm", h: "ชื่อและกฎอยู่ตรงนี้", p: "เปลี่ยนเนื้อเยื่อไปเรื่อยๆ แล้วดูว่าชื่อเปลี่ยนตามกฎไหน" },
    { s: '[data-t="drill"]', go: '[data-t="drill"]', h: "ฝึกไม่จำกัดข้อ", p: "ชื่อที่ตอบผิดจะวนกลับมาบ่อยขึ้น ถูกติดกัน 10 ข้อได้ตราแล็บนี้" }] }
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/* returns { close } ; onEnd runs once when the tour finishes or is closed by the person */
window.NeoGuide = (id, host, api, onEnd) => {
  const g = G[id]; if (!g) return null; if (g.pre) g.pre(host);
  const ring = document.createElement("div"), box = document.createElement("div"); ring.className = "gring"; box.className = "gbox"; box.tabIndex = -1; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "วิธีเล่นแล็บนี้"); document.body.append(ring, box);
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
    rig = N.rig(box.querySelector(".gcat svg")); hush(); if (!i) { speak(); N.lines().then(v => { const p = box.querySelector(".gen"); if (p && v[id]) { p.textContent = v[id].t; p.hidden = false; place(); } }).catch(() => {}); }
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
