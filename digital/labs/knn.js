/* ถามเพื่อนบ้าน: put a new patient on the map and let the nearest k vote. Source: L08 P31-35. Invented data. */
(() => {
"use strict";
const { R, rng, opts, shell, drill } = window.DigKit;
/* x: size, y: roughness of the edge, both 0-100; class 0 = benign (circle), 1 = malignant (triangle). Two stray cases on purpose. */
const P0 = (() => { const r = rng(77), g = (m, s) => Math.max(5, Math.min(95, m + s * (r() + r() + r() - 1.5))); return [...Array.from({ length: 13 }, () => [g(33, 34), g(34, 36), 0]), ...Array.from({ length: 9 }, () => [g(70, 30), g(70, 32), 1]), [30, 36, 1], [76, 62, 0]]; })();
const near = (P, x, y) => P.map((p, i) => [Math.hypot(p[0] - x, p[1] - y), i]).sort((a, b) => a[0] - b[0]);
const vote = (P, x, y, k) => { const a = near(P, x, y).slice(0, k), m = a.filter(q => P[q[1]][2]).length; return { a, m, b: k - m, c: m > k - m ? 1 : 0 }; };
const NAME = ["วงกลม", "สามเหลี่ยม"], CL = ["var(--ai)", "var(--shu)"];
const mark = (x, y, c, z = 7) => c ? `<path d="M${x} ${y - z * 1.25}l${z * 1.2} ${z * 2.1}h${-z * 2.4}z" fill="${CL[1]}" stroke="var(--paper)" stroke-width="1.500"/>` : `<circle cx="${x}" cy="${y}" r="${z}" fill="${CL[0]}" stroke="var(--paper)" stroke-width="1.500"/>`;

function mount(host, api) {
  let q = [52, 52], k = 3;
  const see = box => {
    const max = P0.length - 1; box.innerHTML = `<section class="card"><div class="lab2"><div><svg class="plot" id="pl" viewBox="0 0 520 400" role="application" tabindex="0" aria-label="แผนที่ผู้ป่วย แตะเพื่อวางคนใหม่ หรือใช้ปุ่มลูกศร" style="cursor:crosshair"></svg><p class="mut small" style="margin:8px 0 0">● ก้อนไม่ร้าย ▲ ก้อนร้าย พื้นสีบอกว่าถ้าวางตรงนั้นจะได้กลุ่มใด ข้อมูลสมมติ</p></div><div><h3 style="margin:0 0 4px">คนใหม่ควรอยู่กลุ่มไหน</h3><p class="mut" style="margin:0 0 14px">แตะบนแผนที่เพื่อวางคนใหม่ แล้วเลื่อนว่าจะถามเพื่อนบ้านกี่คน</p><label class="sl">k = <span id="kv"></span><input type="range" id="k" min="1" max="${max}" step="2" value="${k}"></label><div class="picks" style="margin-top:10px"><button class="pk" data-k="1">k น้อยสุด</button><button class="pk" data-k="7">กลางๆ</button><button class="pk" data-k="${max % 2 ? max : max - 1}">k มากสุด</button></div><div id="rs" style="margin-top:16px"></div></div></div><p class="say" id="sy" aria-live="polite"></p></section>`;
    const $ = s => box.querySelector(s), X = v => 10 + v * 5, Y = v => 390 - v * 3.8, bgOf = {};
    const draw = () => { const v = vote(P0, q[0], q[1], k), W = 26, H = 20, bg = bgOf[k] || (bgOf[k] = Array.from({ length: W * H }, (_, i) => { const x = i % W, y = i / W | 0, c = vote(P0, (x + .5) * 100 / W, 100 - (y + .5) * 100 / H, k).c; return `<rect x="${x * 20}" y="${y * 20}" width="20.400" height="20.400" fill="${CL[c]}" opacity=".15"/>`; }).join(""));
      $("#pl").innerHTML = bg + v.a.map(([, i]) => `<path d="M${X(q[0])} ${Y(q[1])}L${X(P0[i][0])} ${Y(P0[i][1])}" stroke="var(--ink)" stroke-width="2" opacity=".55"/>`).join("") + P0.map((p, i) => { const on = v.a.some(a => a[1] === i); return `<g opacity="${on ? 1 : .75}">${mark(X(p[0]), Y(p[1]), p[2], on ? 9.5 : 7)}</g>`; }).join("") + `<circle cx="${X(q[0])}" cy="${Y(q[1])}" r="15" fill="var(--paper)" stroke="var(--ink)" stroke-width="3"/><text x="${X(q[0])}" y="${Y(q[1]) + 6}" text-anchor="middle" font-size="18" font-weight="700" fill="var(--ink)">?</text><text x="510" y="392" text-anchor="end" font-size="14" fill="var(--mut)">ขนาดก้อน →</text><text x="14" y="20" font-size="14" fill="var(--mut)">↑ ขอบขรุขระ</text>`;
      $("#kv").textContent = k; $("#rs").innerHTML = `<div class="kv"><div><span>วงกลม</span><span class="bar2"><i style="width:${100 * v.b / k}%;--c:${CL[0]}"></i></span><b>${v.b}</b></div><div><span>สามเหลี่ยม</span><span class="bar2"><i style="width:${100 * v.m / k}%;--c:${CL[1]}"></i></span><b>${v.m}</b></div></div><p style="margin:12px 0 0;font-size:18px">เสียงข้างมากคือ <b>${NAME[v.c]}</b></p>`;
      $("#sy").innerHTML = k <= 1 ? "<b>k เล็กไป</b> เชื่อเพื่อนบ้านคนเดียว จุดหลงกลุ่มตัวเดียวก็ทำให้เกิดเกาะสีเล็กๆ รอบมัน แบบนี้คือ overfitting" : k >= max - 4 ? "<b>k ใหญ่ไป</b> ถามเกือบทุกคนในแผนที่ กลุ่มที่มีคนมากกว่าจะชนะแทบทุกที่ ไม่สนว่าใครอยู่ใกล้ แบบนี้คือ underfitting" : "ค่ากลางๆ เรียบกว่าและไม่ไหวตามจุดหลงกลุ่ม k-NN ไม่ได้เรียนสูตรอะไรไว้ก่อน มันจำข้อมูลทั้งหมด แล้วค่อยวัดระยะตอนทำนาย"; };
    const put = (a, b) => { q = [Math.max(3, Math.min(97, a)), Math.max(3, Math.min(97, b))]; draw(); };
    $("#pl").onclick = e => { const r = $("#pl").getBoundingClientRect(); put(((e.clientX - r.left) / r.width * 520 - 10) / 5, (390 - (e.clientY - r.top) / r.height * 400) / 3.8); };
    $("#pl").onkeydown = e => { const d = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, 4], ArrowDown: [0, -4] }[e.key]; if (d) { e.preventDefault(); put(q[0] + d[0], q[1] + d[1]); } };
    $("#k").oninput = e => { k = +e.target.value; draw(); }; box.onclick = e => { const b = e.target.closest("[data-k]"); if (b) { k = +b.dataset.k; $("#k").value = k; draw(); } }; draw();
  };
  function make() {
    for (;;) { const P = Array.from({ length: 9 }, () => [8 + R(85), 10 + R(80), R(2)]), x = 40 + R(20), y = 40 + R(20), d = near(P, x, y); let bad = d[0][0] < 13; for (let i = 0; i < 6; i++) if (d[i + 1][0] - d[i][0] < 3.2) bad = true; for (const a of P) for (const b of P) if (a !== b && Math.hypot(a[0] - b[0], a[1] - b[1]) < 11) bad = true; if (bad) continue;
      const A = [1, 3, 5].map(k => vote(P, x, y, k).c); if (A[0] === A[1] && A[1] === A[2] && R(6)) continue; const say = (a, b) => `k = 3 ได้${NAME[a]} · k = 5 ได้${NAME[b]}`, X = v => 10 + v * 3.8, Y = v => 250 - v * 2.4, n = k => vote(P, x, y, k);
      const pic = `<svg class="plot" viewBox="0 0 400 260" style="max-width:460px;margin-top:12px" role="img" aria-label="แผนที่จุด 9 จุดรอบเครื่องหมายคำถาม">${P.map(p => mark(X(p[0]), 255 - p[1] * 2.4 - 5, p[2], 9)).join("")}<circle cx="${X(x)}" cy="${255 - y * 2.4 - 5}" r="14" fill="var(--paper)" stroke="var(--ink)" stroke-width="3"/><text x="${X(x)}" y="${256 - y * 2.4}" text-anchor="middle" font-size="17" font-weight="700" fill="var(--ink)">?</text></svg>`;
      return { top: pic, q: "จุด ? จะถูกจัดอยู่กลุ่มใด", o: opts(say(A[1], A[2]), [say(1 - A[1], A[2]), say(A[1], 1 - A[2]), say(1 - A[1], 1 - A[2])]), why: `ใกล้สุด 3 จุดมีวงกลม ${n(3).b} สามเหลี่ยม ${n(3).m} ส่วน 5 จุดมีวงกลม ${n(5).b} สามเหลี่ยม ${n(5).m} ใช้เสียงข้างมาก [L08 หน้า 31 ถึง 33]`, dbg: { P, x, y, A } }; }
  }
  /* distances in the drill picture use 3.8 px per unit across and 2.4 up, so judge them in picture space */
  const make2 = () => { for (;;) { const m = make(), { P, x, y, A } = m.dbg, S = P.map(p => [p[0] * 3.8, p[1] * 2.4, p[2]]), d = near(S, x * 3.8, y * 2.4), B = [3, 5].map(k => vote(S, x * 3.8, y * 2.4, k).c); if (B[0] === A[1] && B[1] === A[2] && d[3][0] - d[2][0] > 9 && d[5][0] - d[4][0] > 9 && [3, 5].every(k => vote(S, x * 3.8, y * 2.4, k).m === vote(P, x, y, k).m)) return m; } };
  const s = shell(host, [["see", "แผนที่", see], ["drill", "ทายกลุ่ม", drill(api, "knn", make2, "ใครใกล้กว่า")]]); s.ui();
  return { destroy() {}, dbg: { make: make2, vote, P0 } };
}
window.DigLab.knn = { mount };
})();
