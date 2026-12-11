/* Study tool: calc — โจทย์คำนวณไม่จำกัด (Hardy-Weinberg / recurrence risk / Bayes)
   Content source: Genome Lectures 05 Single Gene Disorders (_notes.md 3.3–3.6, 3.11, ตารางหัวข้อ 5),
   07 Pedigree Analysis (Assignment 3 ข้อ 4, 7, 8, 9), 06 Complex & Non-Mendelian (Fragile X P38). */
(function () {
  "use strict";
  var T = (window.STUDY_TOOLS = window.STUDY_TOOLS || {});

  /* ---------------- maths helpers ---------------- */
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a || 1; }
  function F(n, d) { var g = gcd(n, d); return { n: n / g, d: d / g, v: n / d }; }
  function fs(f) { return f.n === 0 ? "0" : f.d === 1 ? String(f.n) : f.n + "/" + f.d; }
  function sig(x, p) {
    if (x === 0) return "0";
    var s = Number(x.toPrecision(p || 3));
    return String(s).indexOf("e") >= 0 ? s.toFixed(8).replace(/0+$/, "") : String(s);
  }
  function pct(x) { return sig(x * 100, 3) + "%"; }
  function oneIn(x) { return "1 ใน " + Math.round(1 / x).toLocaleString("en-US"); }
  function show(f) { // fraction object -> "1/9 ≈ 0.111 (11.1%)"
    if (f.n === 0) return "0 (0%)";
    if (f.d === 1) return f.n + " (100%)";
    return fs(f) + " ≈ " + sig(f.v) + " (" + pct(f.v) + ")";
  }
  function showDec(x) { return sig(x) + " (" + pct(x) + (x < 0.05 && x > 0 ? " ≈ " + oneIn(x) : "") + ")"; }
  function n(x) { return Number(x).toLocaleString("en-US"); }

  function parseAns(raw) {
    if (raw == null) return null;
    var s = String(raw).trim().replace(/,/g, "").replace(/\s+/g, " ").replace(/÷/g, "/");
    if (!s) return null;
    var m;
    if ((m = s.match(/^(\d+(?:\.\d+)?|\.\d+)\s*%$/))) return parseFloat(m[1]) / 100;
    if ((m = s.match(/^(\d+(?:\.\d+)?)\s*(?:ใน|in)\s*(\d+(?:\.\d+)?)$/i))) return +m[2] ? parseFloat(m[1]) / parseFloat(m[2]) : null;
    if ((m = s.match(/^(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/))) return +m[2] ? parseFloat(m[1]) / parseFloat(m[2]) : null;
    if ((m = s.match(/^(\d+(?:\.\d+)?|\.\d+)$/))) return parseFloat(m[1]);
    return null;
  }
  function near(u, a) { return a === 0 ? Math.abs(u) < 1e-9 : Math.abs(u - a) / Math.abs(a) <= 0.05; }
  function check(raw, accepts) {
    var u = parseAns(raw);
    if (u === null) return { valid: false, ok: false, u: null };
    for (var i = 0; i < accepts.length; i++) if (near(u, accepts[i])) return { valid: true, ok: true, u: u };
    return { valid: true, ok: false, u: u };
  }

  /* ---------------- random helpers ---------------- */
  var R = Math.random;
  function pick(a) { return a[Math.floor(R() * a.length)]; }
  function opt(o, k, list) { return o && o[k] !== undefined ? o[k] : pick(list); }

  var AR_DZ = ["phenylketonuria (PKU)", "cystic fibrosis", "spinal muscular atrophy", "Wilson disease", "oculocutaneous albinism", "congenital adrenal hyperplasia", "β-thalassemia major"];
  var XLR_DAD = ["hemophilia A", "red-green color blindness", "G6PD deficiency", "hemophilia B"];
  var XLR_MOM = ["Duchenne muscular dystrophy (DMD)", "hemophilia A", "hemophilia B", "G6PD deficiency"];
  var XLD_DZ = ["X-linked hypophosphatemic rickets", "Alport syndrome"];
  var AD_FULL = ["Marfan syndrome", "neurofibromatosis type 1", "familial hypercholesterolemia", "achondroplasia"];
  var AD_PEN = ["polydactyly", "hereditary retinoblastoma"];

  function MC(list) { return list.map(function (f) { return { label: f.n === 0 ? "0%" : f.d === 1 && f.n === 1 ? "1 (100%)" : fs(f) + " (" + pct(f.v) + ")", v: f.v }; }); }
  var MC_STD = MC([F(0, 1), F(1, 4), F(1, 2), F(2, 3), F(3, 4), F(1, 1)]);

  /* ---------------- generators ---------------- */
  // Each returns {topic, lec, q, accept[], ansText, steps[], mc?, traps?, table?, svg?}
  var G = {};

  // Hardy-Weinberg, autosomal recessive  (L05 P37–P38, P68; sibling 2/3 from P34)
  G.hw = function (o) {
    var k = opt(o, "k", [20, 30, 40, 50, 60, 70, 80, 100, 120, 150, 200, 250, 300]);
    var dz = opt(o, "dz", AR_DZ);
    var v = opt(o, "v", ["q", "carrier", "carrier", "couple", "known", "sib"]);
    var inc = k * k, q = 1 / k, p = 1 - q, pq2 = 2 * p * q, ap = 2 / k;
    var head = "โรค " + dz + " (autosomal recessive) พบในทารกแรกเกิด <b>1 ใน " + n(inc) + "</b> ราย (ตัวเลขสมมติ) สมมติว่าประชากรอยู่ในสมดุล Hardy-Weinberg";
    var s1 = "q² = ความถี่ผู้ป่วย = 1/" + n(inc) + " → q = √(1/" + n(inc) + ") = <b>1/" + k + "</b> = " + sig(q);
    var s2 = "p = 1 − q = " + sig(p, 4) + " ≈ 1 (เพราะ q เล็ก)";
    var s3 = "พาหะ = 2pq = 2 × " + sig(p, 4) + " × " + sig(q) + " = " + sig(pq2) + " ≈ 2q = 2/" + k + " = <b>1/" + (k / 2) + "</b> (" + pct(ap) + ")";
    var r = { topic: "hw", lec: "L05 P37–P38", traps: [] };
    if (v === "q") {
      r.q = head + "<br>ความถี่ของอัลลีลก่อโรค (q) เท่ากับเท่าไร?";
      r.accept = [q]; r.ansText = "q = 1/" + k + " = " + sig(q);
      r.steps = ["ผู้ป่วย AR = aa → สัดส่วนผู้ป่วย = q²", s1];
      r.traps = [{ v: 1 / inc, m: "นั่นคือ q² (ความถี่ผู้ป่วย) — ต้องถอดรากที่สองก่อน" }, { v: ap, m: "นั่นคือความถี่พาหะ (2q) ไม่ใช่ q" }];
    } else if (v === "carrier") {
      r.q = head + "<br>ความถี่ของ<b>พาหะ</b> (carrier) ในประชากรนี้เป็นเท่าไร?";
      r.accept = [ap, pq2]; r.ansText = "≈ 1/" + (k / 2) + " (" + pct(ap) + ") · ค่าเต็ม 2pq = " + sig(pq2);
      r.steps = [s1, s2, s3, "ข้อสังเกต: โรคพบ 1 ใน " + n(inc) + " แต่พาหะพบถึง 1 ใน " + (k / 2) + " — พาหะพบบ่อยกว่าผู้ป่วยมาก"];
      r.traps = [{ v: q, m: "นั่นคือ q — ลืมคูณ 2 (พาหะ = 2pq)" }, { v: 1 / inc, m: "นั่นคือความถี่ผู้ป่วย (q²) ไม่ใช่พาหะ" }];
    } else if (v === "couple") {
      var risk = ap * ap / 4, ex = pq2 * pq2 / 4;
      r.q = head + "<br>คู่สมรสคู่หนึ่งไม่มีประวัติครอบครัวทั้งสองฝ่าย (ไม่เป็นญาติกัน) โอกาสที่ลูกจะเป็นโรคเท่าไร?";
      r.accept = [risk, ex]; r.ansText = "1/" + (k / 2) + " × 1/" + (k / 2) + " × 1/4 = 1/" + n(inc) + " ≈ " + sig(risk);
      r.steps = [s1, s3, "โอกาสที่ทั้งคู่เป็นพาหะ = 1/" + (k / 2) + " × 1/" + (k / 2) + " (เหตุการณ์อิสระ → คูณกัน)",
        "พาหะ × พาหะ → ลูกเป็นโรค 1/4 (Punnett Aa × Aa)",
        "รวม = 1/" + (k / 2) + " × 1/" + (k / 2) + " × 1/4 = <b>1/" + n(inc) + "</b> (เท่ากับความถี่โรคในประชากร)"];
      r.traps = [{ v: ap * ap, m: "ลืมคูณ 1/4 (โอกาสลูกเป็นโรคเมื่อพ่อแม่เป็นพาหะทั้งคู่)" }];
    } else if (v === "known") {
      var rk = ap / 4, exk = pq2 / 4;
      r.lec = "L05 P68";
      r.q = head + "<br>ชายคนหนึ่ง<b>เป็นพาหะแน่นอน</b> (เคยมีลูกเป็นโรคนี้) แต่งงานใหม่กับหญิงจากประชากรเดียวกันที่ไม่มีประวัติครอบครัว ลูกคนต่อไปจะเป็นโรคเท่าไร?";
      r.accept = [rk, exk]; r.ansText = "1 × 1/" + (k / 2) + " × 1/4 = 1/" + (2 * k) + " ≈ " + sig(rk) + " (" + pct(rk) + ")";
      r.steps = [s1, s3, "ชายเป็นพาหะแน่นอน = 1", "ภรรยาใหม่เป็นพาหะ = 2pq ≈ 1/" + (k / 2),
        "ถ้าทั้งคู่เป็นพาหะ ลูกเป็นโรค 1/4", "รวม = 1 × 1/" + (k / 2) + " × 1/4 = <b>1/" + (2 * k) + "</b>"];
      r.traps = [{ v: 0.25, m: "1/4 ใช้ได้ก็ต่อเมื่อรู้ว่าภรรยาเป็นพาหะแน่นอน — ต้องคูณความถี่พาหะในประชากรด้วย" }];
    } else {
      var rs = (2 / 3) * ap / 4, exs = (2 / 3) * pq2 / 4;
      r.lec = "L05 P34 + P38";
      r.q = head + "<br>หญิงสุขภาพดีคนหนึ่งมีน้องชายเป็นโรคนี้ พ่อแม่ปกติ เธอแต่งงานกับชายจากประชากรเดียวกันที่ไม่มีประวัติครอบครัว ลูกจะเป็นโรคเท่าไร?";
      r.accept = [rs, exs]; r.ansText = "2/3 × 1/" + (k / 2) + " × 1/4 = 1/" + (3 * k) + " ≈ " + sig(rs) + " (" + pct(rs) + ")";
      r.steps = ["น้องชายเป็นโรค พ่อแม่ปกติ → พ่อแม่เป็นพาหะทั้งคู่", "เธอไม่เป็นโรค → ตัด aa ออก เหลือ AA, Aa, Aa → เป็นพาหะ <b>2/3</b>",
        s1, s3, "ลูกเป็นโรค = 2/3 × 1/" + (k / 2) + " × 1/4 = <b>1/" + (3 * k) + "</b>"];
      r.traps = [{ v: 0.5 * ap / 4, m: "ใช้ 1/2 แทน 2/3 — พี่น้องปกติของผู้ป่วย AR เป็นพาหะ 2/3" }];
    }
    return r;
  };

  // Hardy-Weinberg, X-linked (L05 P69)
  G.hwx = function (o) {
    var dz = opt(o, "dz", ["red-green color blindness", "G6PD deficiency", "โรค XLR ชนิดหนึ่ง"]);
    var q = opt(o, "q", dz === "G6PD deficiency" ? [0.1] : [0.02, 0.04, 0.05, 0.06, 0.08, 0.1, 0.12]);
    var v = opt(o, "v", ["q", "fa", "fc", "fc"]);
    var p = 1 - q;
    var head = "โรค " + dz + " (X-linked recessive) พบใน<b>ผู้ชาย " + pct(q) + "</b> ของประชากร (สมมติว่าอยู่ในสมดุล Hardy-Weinberg)";
    var s1 = "ชายมี X แท่งเดียว (hemizygous) → ความถี่ในชาย = ความถี่อัลลีล → <b>q = " + sig(q) + "</b>";
    var s2 = "p = 1 − q = " + sig(p);
    var r = { topic: "hwx", lec: "L05 P69", traps: [] };
    if (v === "q") {
      r.q = head + "<br>ความถี่อัลลีลก่อโรค (q) เท่ากับเท่าไร?";
      r.accept = [q]; r.ansText = "q = " + sig(q) + " (" + pct(q) + ")";
      r.steps = [s1, "โรค X-linked: ใช้ความถี่ของโรคในผู้ชายแทน q ได้โดยตรง"];
      r.traps = [{ v: Math.sqrt(q), m: "ไม่ต้องถอดราก — ชายมี X แท่งเดียว ความถี่ในชาย = q เลย" }];
    } else if (v === "fa") {
      r.q = head + "<br>คาดว่าจะพบ<b>ผู้หญิงที่เป็นโรค</b>ในสัดส่วนเท่าไร?";
      r.accept = [q * q]; r.ansText = "q² = " + sig(q) + "² = " + showDec(q * q);
      r.steps = [s1, "หญิงต้องได้อัลลีลก่อโรคทั้ง 2 X → q² = " + sig(q) + "² = <b>" + sig(q * q) + "</b>", "จึงพบในหญิงน้อยกว่าชายมาก (" + pct(q * q) + " เทียบกับ " + pct(q) + ")"];
      r.traps = [{ v: q, m: "นั่นคือความถี่ในผู้ชาย — หญิงต้องเป็น q²" }, { v: 2 * p * q, m: "นั่นคือหญิงพาหะ (2pq)" }];
    } else {
      r.q = head + "<br>คาดว่าผู้หญิงใน<b>ประชากรนี้</b>เป็นพาหะ (carrier) กี่เปอร์เซ็นต์?";
      r.accept = [2 * p * q]; r.ansText = "2pq = 2 × " + sig(p) + " × " + sig(q) + " = " + showDec(2 * p * q);
      r.steps = [s1, s2, "หญิงพาหะ = 2pq = 2 × " + sig(p) + " × " + sig(q) + " = <b>" + sig(2 * p * q) + "</b> (" + pct(2 * p * q) + ")"];
      r.traps = [{ v: q * q, m: "นั่นคือหญิงที่เป็นโรค (q²)" }, { v: q, m: "นั่นคือ q — พาหะหญิงต้องใช้ 2pq" }];
    }
    return r;
  };

  // AR recurrence (L05 P27, P34, P35; L07 ข้อ 7)
  G.ar = function (o) {
    var dz = opt(o, "dz", AR_DZ);
    var v = opt(o, "v", ["cxc", "cxcC", "sib", "sibC", "sibC", "sibS", "affC", "childAff", "next"]);
    var r = { topic: "ar", lec: "L05 P27", traps: [], steps: [] };
    var pun = "Punnett Aa × Aa → AA 1/4 · Aa 1/2 · aa 1/4";
    if (v === "cxc") {
      r.q = "สามีภรรยาเป็นพาหะ " + dz + " (autosomal recessive) ทั้งคู่ ลูกแต่ละคนมีโอกาส<b>เป็นโรค</b>เท่าไร?";
      r.accept = [0.25]; r.ansText = show(F(1, 4)); r.mc = MC_STD; r.steps = [pun, "เป็นโรค (aa) = <b>1/4</b> ทุกการตั้งครรภ์"];
    } else if (v === "cxcC") {
      r.q = "สามีภรรยาเป็นพาหะ " + dz + " ทั้งคู่ ลูกแต่ละคนมีโอกาส<b>เป็นพาหะ</b> (ไม่ป่วย) เท่าไร?";
      r.accept = [0.5]; r.ansText = show(F(1, 2)); r.mc = MC_STD; r.steps = [pun, "พาหะ (Aa) = 2/4 = <b>1/2</b> (ยังไม่รู้ว่าลูกป่วยหรือไม่)"];
      r.traps = [{ v: 2 / 3, m: "2/3 ใช้เมื่อรู้แล้วว่าลูกคนนั้น<b>ไม่ป่วย</b> — ข้อนี้ยังไม่รู้" }];
    } else if (v === "sib") {
      r.lec = "L05 P34";
      r.q = "น้องชายเป็น " + dz + " พ่อแม่ปกติ พี่สาวสุขภาพดี มีโอกาส<b>เป็นพาหะ</b>เท่าไร?";
      r.accept = [2 / 3]; r.ansText = show(F(2, 3)); r.mc = MC_STD;
      r.steps = ["น้องชายเป็นโรค (aa) → พ่อแม่ต้องเป็นพาหะ (Aa) ทั้งคู่", pun, "พี่สาวไม่เป็นโรค → ตัด aa ออก เหลือ 3 ช่อง: AA, Aa, Aa", "เป็นพาหะ 2 ใน 3 = <b>2/3</b> (ไม่ใช่ 1/2)"];
      r.traps = [{ v: 0.5, m: "1/2 คือกับดัก — รู้แล้วว่าเธอไม่ป่วย ต้องตัด aa ออก" }];
    } else if (v === "sibC") {
      r.lec = "L05 P35";
      r.q = "ชายอายุ 20 ปีเป็น " + dz + " พ่อแม่ปกติ พี่สาวสุขภาพดีกำลังตั้งครรภ์ <b>สามีเป็นพาหะ</b> (ตรวจยืนยันแล้ว) ลูกในครรภ์จะเป็นโรคเท่าไร?";
      r.accept = [1 / 6]; r.ansText = "2/3 × 1 × 1/4 = " + show(F(1, 6));
      r.steps = ["พ่อแม่เป็นพาหะทั้งคู่ (เพราะลูกเป็นโรค)", "พี่สาวไม่เป็นโรค → เป็นพาหะ <b>2/3</b> (ขั้นที่สำคัญที่สุด)", "สามีเป็นพาหะแน่นอน = 1", "ถ้าทั้งคู่เป็นพาหะ ลูกเป็นโรค 1/4", "รวม = 2/3 × 1 × 1/4 = <b>1/6</b>"];
      r.traps = [{ v: 1 / 8, m: "1/8 คือตัวเลือกลวง — ใช้ 1/2 แทน 2/3 สำหรับพี่สาว" }, { v: 0.25, m: "ลืมคูณโอกาสที่พี่สาวเป็นพาหะ (2/3)" }];
    } else if (v === "sibS") {
      r.lec = "L05 P34–P35";
      r.q = "ชาย A มีน้องชายเป็น " + dz + " และหญิง B มีพี่สาวเป็นโรคเดียวกัน (ต่างครอบครัว พ่อแม่ทุกคนปกติ) A และ B สุขภาพดีทั้งคู่และแต่งงานกัน ลูกจะเป็นโรคเท่าไร?";
      r.accept = [1 / 9]; r.ansText = "2/3 × 2/3 × 1/4 = " + show(F(1, 9));
      r.steps = ["A เป็นพี่น้องที่ปกติของผู้ป่วย AR → พาหะ 2/3", "B ก็เช่นกัน → พาหะ 2/3", "ถ้าทั้งคู่เป็นพาหะ ลูกเป็นโรค 1/4", "รวม = 2/3 × 2/3 × 1/4 = 4/36 = <b>1/9</b>"];
      r.traps = [{ v: 1 / 16, m: "ใช้ 1/2 แทน 2/3 — พี่น้องปกติของผู้ป่วย AR เป็นพาหะ 2/3" }];
    } else if (v === "affC") {
      r.q = "ผู้ป่วย " + dz + " (aa) แต่งงานกับคู่สมรสที่<b>เป็นพาหะ</b> ลูกแต่ละคนจะเป็นโรคเท่าไร?";
      r.accept = [0.5]; r.ansText = show(F(1, 2)); r.mc = MC_STD;
      r.steps = ["Punnett aa × Aa → Aa 1/2 · aa 1/2", "ลูกเป็นโรค (aa) = <b>1/2</b> · ลูกที่ไม่ป่วยเป็นพาหะทุกคน"];
    } else if (v === "childAff") {
      r.lec = "L07 ข้อ 7"; r.q = "แม่เป็นผู้ป่วย " + dz + " (aa) พ่อปกติ ลูกชายที่สุขภาพดีมีโอกาส<b>เป็นพาหะ</b>เท่าไร?";
      r.accept = [1]; r.ansText = "1 (100% — obligate carrier)"; r.mc = MC_STD;
      r.steps = ["แม่เป็น aa → ให้อัลลีล a กับลูกทุกคน", "ลูกไม่ป่วย → ต้องได้ A จากพ่อ → เป็น Aa แน่นอน = <b>1</b>"];
      r.traps = [{ v: 2 / 3, m: "2/3 ใช้กับพี่น้องของผู้ป่วยที่พ่อแม่เป็นพาหะ — ข้อนี้แม่เป็น aa ลูกจึงได้ a แน่นอน" }];
    } else {
      r.lec = "L05 P17, P62";
      r.q = "คู่สามีภรรยาพาหะ " + dz + " มีลูกคนแรกเป็นโรคแล้ว กำลังตั้งครรภ์คนที่สอง ลูกคนนี้จะเป็นโรคเท่าไร?";
      r.accept = [0.25]; r.ansText = show(F(1, 4)); r.mc = MC_STD;
      r.steps = ["ความเสี่ยงคิดใหม่ทุกการตั้งครรภ์ ไม่ขึ้นกับลูกคนก่อน", "Aa × Aa → aa = <b>1/4</b> (\"1 ใน 4 ทุกการตั้งครรภ์\" ≠ \"ลูก 4 คนจะเป็น 1 คน\")"];
      r.traps = [{ v: 0, m: "ลูกคนแรกเป็นโรค ไม่ได้ทำให้ลูกคนต่อไปปลอดภัยขึ้น" }];
    }
    return r;
  };

  // AD (L05 P16–P17, P56; L07 ข้อ 4, 8)
  G.ad = function (o) {
    var v = opt(o, "v", ["basic", "pen", "pen", "two", "two", "unaff"]);
    var r = { topic: "ad", lec: "L05 P17", traps: [] };
    if (v === "basic") {
      var dz = opt(o, "dz", AD_FULL);
      r.lec = "L05 P17 · L07 ข้อ 8";
      r.q = "ชายเป็น " + dz + " (autosomal dominant, Aa) แต่งงานกับหญิงปกติ มีลูกเป็นโรคแล้ว 2 คน ลูกคนถัดไปจะเป็นโรคเท่าไร?";
      r.accept = [0.5]; r.ansText = show(F(1, 2)); r.mc = MC_STD;
      r.steps = ["Punnett Aa × aa → Aa 2/4 (เป็นโรค) · aa 2/4 (ปกติ)", "ลูกแต่ละคน = <b>1/2</b> ทุกการตั้งครรภ์ ไม่ขึ้นกับลูกคนก่อน"];
      r.traps = [{ v: 0.25, m: "ไม่ใช่ AR — AD ผู้ป่วย × ปกติ ได้ 50% ทุกครั้ง" }];
    } else if (v === "pen") {
      var P = opt(o, "P", [0.6, 0.7, 0.8, 0.9]), dz2 = opt(o, "dz", AD_PEN);
      r.lec = "L05 P56";
      r.q = "แม่มี variant ก่อโรค " + dz2 + " (autosomal dominant, heterozygous) พ่อปกติ สมมติว่า <b>penetrance = " + pct(P) + "</b> ลูกแต่ละคนมีโอกาส<b>แสดงอาการ</b>เท่าไร?";
      r.accept = [0.5 * P]; r.ansText = "1/2 × " + sig(P) + " = " + showDec(0.5 * P);
      r.steps = ["Aa × aa → ลูกได้ variant 1/2", "Penetrance = สัดส่วนของผู้ที่มียีนแล้วแสดงอาการ = " + sig(P),
        "แสดงอาการ = 1/2 × " + sig(P) + " = <b>" + sig(0.5 * P) + "</b> (" + pct(0.5 * P) + ")",
        "ลูกที่ได้ variant แต่ไม่แสดงอาการ (1/2 × " + sig(1 - P) + ") ยังถ่ายทอดต่อได้ → pedigree ดู \"ข้ามรุ่น\""];
      r.traps = [{ v: 0.5, m: "1/2 คือโอกาสได้ variant — ต้องคูณ penetrance ด้วยจึงเป็นโอกาสแสดงอาการ" }, { v: P, m: "ลืมคูณ 1/2 (โอกาสที่ลูกได้ variant)" }];
    } else if (v === "two") {
      var ask = opt(o, "ask", ["aff", "norm"]);
      r.lec = "L07 ข้อ 4.3";
      r.q = "พ่อและแม่เป็นโรค autosomal dominant ทั้งคู่ (heterozygous Aa ทั้งคู่) ลูกแต่ละคนมีโอกาส" + (ask === "aff" ? "<b>เป็นโรค</b>" : "<b>ปกติ</b>") + "เท่าไร?";
      r.accept = [ask === "aff" ? 0.75 : 0.25]; r.ansText = show(ask === "aff" ? F(3, 4) : F(1, 4)); r.mc = MC_STD;
      r.steps = ["Punnett Aa × Aa → AA, Aa, Aa, aa", "อัลลีลเด่นตัวเดียวก็เป็นโรค → AA + Aa = 3/4 เป็นโรค · aa = 1/4 ปกติ", "คำตอบ = <b>" + (ask === "aff" ? "3/4" : "1/4") + "</b>"];
    } else {
      var dz3 = opt(o, "dz", AD_FULL);
      r.lec = "L05 P16";
      r.q = "พ่อเป็น " + dz3 + " (autosomal dominant, penetrance สมบูรณ์) ลูกสาวอายุ 30 ปี<b>ไม่เป็นโรค</b> (ตรวจแล้วไม่มีอาการใดๆ) และแต่งงานกับชายปกติ หลานจะเป็นโรคเท่าไร?";
      r.accept = [0]; r.ansText = "0 (0%)"; r.mc = MC_STD;
      r.steps = ["Penetrance สมบูรณ์ → ไม่มีอาการ = ไม่มี variant (aa)", "ผู้ที่ไม่เป็นโรคจะไม่ถ่ายทอดต่อ → aa × aa → หลาน = <b>0</b>",
        "ข้อควรระวัง: ถ้า penetrance ไม่สมบูรณ์ หรือโรคแสดงอาการช้า (age-dependent) จะสรุปแบบนี้ไม่ได้"];
      r.traps = [{ v: 0.25, m: "ลูกสาวไม่มี variant แล้ว (penetrance สมบูรณ์) จึงไม่ถ่ายทอด" }];
    }
    return r;
  };

  // X-linked (L05 P41–P42, P49; L07 ข้อ 9; Fragile X from L06 P38)
  var FX = [["56–59", 0.14], ["60–69", 0.20], ["70–79", 0.58], ["80–89", 0.72], ["90–99", 0.94]];
  G.xl = function (o) {
    var v = opt(o, "v", ["son", "dau", "any", "dadR", "dadD", "momD", "sis", "sis", "fx"]);
    var r = { topic: "xl", lec: "L05 P42", traps: [] };
    var pun = "Punnett แม่พาหะ (XᴴXʰ) × พ่อปกติ (XᴴY) → XᴴXᴴ · XᴴXʰ · XᴴY · XʰY";
    var dz = opt(o, "dz", XLR_MOM);
    if (v === "son" || v === "dau" || v === "any") {
      var ask = v === "son" ? "ลูกชายแต่ละคนจะ<b>เป็นโรค</b>" : v === "dau" ? "ลูกสาวแต่ละคนจะ<b>เป็นพาหะ</b>" : "ทารกในครรภ์ (<b>ยังไม่ทราบเพศ</b>) จะเป็นโรค";
      r.q = "หญิงเป็นพาหะ " + dz + " (X-linked recessive) สามีปกติ " + ask + "เท่าไร?";
      var f = v === "any" ? F(1, 4) : F(1, 2);
      r.accept = [f.v]; r.ansText = show(f); r.mc = MC_STD;
      r.steps = [pun, "ลูกชาย: ได้ X จากแม่แท่งเดียว → เป็นโรค 1/2", "ลูกสาว: ได้ Xᴴ จากพ่อเสมอ → ไม่เป็นโรค · พาหะ 1/2"];
      if (v === "any") { r.steps.push("ไม่ทราบเพศ: โอกาสเป็นชาย 1/2 × ลูกชายเป็นโรค 1/2 = <b>1/4</b>"); r.traps = [{ v: 0.5, m: "1/2 คือเฉพาะลูกชาย — ยังไม่ทราบเพศต้องคูณ 1/2 อีกครั้ง" }]; }
      else r.steps.push("คำตอบ = <b>1/2</b>");
    } else if (v === "dadR") {
      var d2 = opt(o, "dz", XLR_DAD), a2 = opt(o, "ask", ["dau", "son"]);
      r.lec = "L05 P41";
      r.q = "ชายเป็น " + d2 + " (X-linked recessive) ภรรยาปกติไม่ใช่พาหะ " + (a2 === "dau" ? "ลูกสาวจะ<b>เป็นพาหะ</b>" : "ลูกชายจะ<b>เป็นโรค</b>") + "เท่าไร?";
      r.accept = [a2 === "dau" ? 1 : 0]; r.ansText = a2 === "dau" ? "1 (100%)" : "0 (0%)"; r.mc = MC_STD;
      r.steps = ["พ่อ XʰY ให้ Xʰ กับลูกสาวทุกคน และให้ Y กับลูกชายทุกคน", "ลูกสาวทุกคนเป็นพาหะ (obligate carrier) = 1 · ลูกชายไม่เป็นโรค = 0 (ไม่มีพ่อ → ลูกชาย)", "คำตอบ = <b>" + (a2 === "dau" ? "1" : "0") + "</b>"];
      r.traps = [{ v: 0.5, m: "พ่อมี X แท่งเดียว — ให้ลูกสาวทุกคน ไม่ใช่ครึ่งหนึ่ง" }];
    } else if (v === "dadD") {
      var d3 = opt(o, "dz", XLD_DZ), a3 = opt(o, "ask", ["dau", "son"]);
      r.lec = "L05 P49 · L07 ข้อ 9";
      r.q = "ชายเป็น " + d3 + " (X-linked dominant) ภรรยาปกติ " + (a3 === "dau" ? "ลูกสาว" : "ลูกชาย") + "จะ<b>เป็นโรค</b>เท่าไร?";
      r.accept = [a3 === "dau" ? 1 : 0]; r.ansText = a3 === "dau" ? "1 (100%)" : "0 (0%)"; r.mc = MC_STD;
      r.steps = ["พ่อ XᴬY × แม่ XᵃXᵃ → ลูกสาว XᴬXᵃ ทุกคน · ลูกชาย XᵃY ทุกคน", "อัลลีลเด่นตัวเดียวก็เป็นโรค → ลูกสาวเป็นโรค 100% · ลูกชาย 0%", "คำตอบ = <b>" + (a3 === "dau" ? "1" : "0") + "</b>"];
    } else if (v === "momD") {
      var d4 = opt(o, "dz", XLD_DZ);
      r.lec = "L05 P49";
      r.q = "หญิงเป็น " + d4 + " (X-linked dominant, heterozygous) สามีปกติ ลูก (ไม่ว่าเพศใด) แต่ละคนจะเป็นโรคเท่าไร?";
      r.accept = [0.5]; r.ansText = show(F(1, 2)); r.mc = MC_STD;
      r.steps = ["แม่ XᴬXᵃ ให้ Xᴬ หรือ Xᵃ อย่างละ 1/2", "ลูกได้ Xᴬ → เป็นโรค ไม่ว่าเพศใด = <b>1/2</b>"];
    } else if (v === "sis") {
      var a5 = opt(o, "ask", ["son", "any"]);
      r.lec = "L05 P42 (+ หลักคูณ P35)";
      r.q = "หญิงคนหนึ่งมีพี่ชายเป็น " + dz + " แม่ของเธอเป็นพาหะ (ตรวจยืนยันแล้ว) พ่อปกติ ตอนนี้เธอตั้งครรภ์ (สามีปกติ) " + (a5 === "son" ? "ถ้าเป็น<b>ลูกชาย</b>" : "ทารก<b>ยังไม่ทราบเพศ</b>") + " จะเป็นโรคเท่าไร? (ยังไม่มีข้อมูลอื่น)";
      var f5 = a5 === "son" ? F(1, 4) : F(1, 8);
      r.accept = [f5.v]; r.ansText = show(f5);
      r.steps = ["แม่พาหะ × พ่อปกติ → ลูกสาวเป็นพาหะ 1/2 → เธอเป็นพาหะ <b>1/2</b>", "ถ้าเธอเป็นพาหะ ลูกชายเป็นโรค 1/2"];
      if (a5 === "son") r.steps.push("รวม = 1/2 × 1/2 = <b>1/4</b>");
      else r.steps.push("ไม่ทราบเพศ: × โอกาสเป็นชาย 1/2", "รวม = 1/2 × 1/2 × 1/2 = <b>1/8</b>");
      r.traps = [{ v: a5 === "son" ? 0.5 : 0.25, m: "ลืมคูณโอกาสที่ตัวเธอเองเป็นพาหะ (1/2)" }];
    } else {
      var b = opt(o, "b", FX);
      r.lec = "L06 P38";
      r.q = "แม่เป็นพาหะ Fragile X <b>premutation</b> มี CGG repeat ในช่วง " + b[0] + " ซ้ำ ซึ่งมีโอกาสขยายเป็น full mutation ในช่วง oogenesis <b>" + pct(b[1]) + "</b> ความเสี่ยงที่จะมีลูกเป็นโรค (ได้ full mutation) เท่าไร?";
      r.accept = [0.5 * b[1]]; r.ansText = "0.5 × " + sig(b[1]) + " = " + showDec(0.5 * b[1]);
      r.steps = ["โอกาสที่แม่ให้ X ที่มี premutation = 1/2", "โอกาสขยายเป็น full mutation (ตามขนาด premutation ของแม่) = " + sig(b[1]),
        "รวม = 0.5 × " + sig(b[1]) + " = <b>" + sig(0.5 * b[1]) + "</b> (" + pct(0.5 * b[1]) + ")"];
      r.traps = [{ v: b[1], m: "ลืมคูณ 1/2 (โอกาสที่แม่ให้ X แท่งที่มี premutation)" }];
    }
    return r;
  };

  // Bayes (L05 P65–P67)
  var HD = [[1, 4, 40], [1, 2, 45], [3, 4, 55], [4, 5, 60], [9, 10, 65]];
  G.bayes = function (o) {
    var v = opt(o, "v", ["x", "x", "hd"]);
    var r = { topic: "bayes", traps: [] };
    if (v === "x") {
      var N = opt(o, "N", [1, 2, 3, 4, 5]), ask = opt(o, "ask", ["post", "post", "son", "fetus"]), dz = opt(o, "dz", ["Duchenne muscular dystrophy (DMD)", "hemophilia A"]);
      var P2 = Math.pow(2, N), post = F(1, 1 + P2);
      r.lec = "L05 P65–P66";
      var tail = ask === "post" ? "หลังคิดข้อมูลนี้ เธอมีโอกาส<b>เป็นพาหะ</b>เท่าไร?" : ask === "son" ? "ตอนนี้ตั้งครรภ์ ถ้าทารกเป็น<b>ชาย</b> จะเป็นโรคเท่าไร?" : "ตอนนี้ตั้งครรภ์ <b>ยังไม่ทราบเพศ</b> ทารกจะเป็นโรคเท่าไร?";
      r.q = "II-2 เป็นหญิง พี่ชาย (II-1) เป็น " + dz + " (X-linked recessive) แม่ (I-2) เป็นพาหะ พ่อปกติ II-2 มี<b>ลูกชายปกติ " + N + " คน</b> " + tail;
      var ans = ask === "post" ? post : ask === "son" ? F(1, 2 * (1 + P2)) : F(1, 4 * (1 + P2));
      r.accept = [ans.v]; r.ansText = show(ans);
      r.table = { h: ["", "เป็นพาหะ", "ไม่เป็นพาหะ"], rows: [
        ["Prior", "1/2", "1/2"],
        ["Conditional (ลูกชายปกติ " + N + " คน)", "(1/2)" + (N > 1 ? "<sup>" + N + "</sup>" : "") + " = " + fs(F(1, P2)), "1"],
        ["Joint", fs(F(1, 2 * P2)), "1/2 = " + P2 + "/" + (2 * P2)],
        ["Posterior", "<b>" + fs(post) + "</b>", fs(F(P2, 1 + P2))]] };
      r.steps = ["Prior: แม่พาหะ → II-2 เป็นพาหะ 1/2 (จาก Mendel)",
        "Conditional: ถ้าเป็นพาหะ ลูกชายแต่ละคนปกติ 1/2 → " + N + " คน = (1/2)" + (N > 1 ? "<sup>" + N + "</sup>" : "") + " = " + fs(F(1, P2)) + " · ถ้าไม่เป็นพาหะ = 1",
        "Joint = Prior × Conditional → " + fs(F(1, 2 * P2)) + " และ 1/2",
        "Posterior (พาหะ) = " + fs(F(1, 2 * P2)) + " ÷ (" + fs(F(1, 2 * P2)) + " + 1/2) = <b>" + fs(post) + "</b>"];
      if (ask === "son") r.steps.push("ลูกชายเป็นโรค = " + fs(post) + " × 1/2 = <b>" + fs(ans) + "</b>");
      if (ask === "fetus") r.steps.push("ยังไม่ทราบเพศ = " + fs(post) + " × 1/2 (ชาย) × 1/2 (ได้ X ผิดปกติ) = <b>" + fs(ans) + "</b>");
      r.steps.push("ข้อมูล \"ปกติ\" (ลูกชายปกติหลายคน) ทำให้ความเสี่ยงลดลงจากค่าเมนเดล 1/2");
      r.traps = [{ v: ask === "post" ? 0.5 : ask === "son" ? 0.25 : 0.125, m: "ยังใช้ prior 1/2 อยู่ — ต้องปรับด้วยข้อมูลลูกชายปกติ (Bayes)" }];
      r.svg = pedX(N);
    } else {
      var h = opt(o, "h", HD), ask2 = opt(o, "ask", ["post", "child"]);
      var a = h[0], bb = h[1], age = h[2];
      var cond = F(bb - a, bb), post2 = F(bb - a, 2 * bb - a), child = F(bb - a, 2 * (2 * bb - a));
      var j1 = F(bb - a, 2 * bb);
      r.lec = "L05 P65, P67";
      r.q = "พ่อเป็น Huntington disease (autosomal dominant, age-dependent penetrance) ลูกชาย (II-1) อายุ <b>" + age + " ปี ยังไม่มีอาการ</b> สมมติว่าผู้มียีน " + pct(a / bb) + " เริ่มมีอาการแล้วเมื่ออายุ " + age + " ปี " +
        (ask2 === "post" ? "เขามีโอกาส<b>มียีน</b>เท่าไร?" : "<b>ลูกของเขา</b>มีโอกาสได้ยีนเท่าไร?");
      var ans2 = ask2 === "post" ? post2 : child;
      r.accept = [ans2.v]; r.ansText = show(ans2);
      r.table = { h: ["", "มียีน", "ไม่มียีน"], rows: [
        ["Prior", "1/2", "1/2"],
        ["Conditional (ไม่มีอาการเมื่อ " + age + " ปี)", fs(cond), "1"],
        ["Joint", fs(j1), "1/2"],
        ["Posterior", "<b>" + fs(post2) + "</b>", fs(F(bb, 2 * bb - a))]] };
      r.steps = ["Prior: พ่อ Aa → ลูกได้ยีน 1/2", "Conditional: ถ้ามียีน โอกาสที่ยังไม่มีอาการเมื่อ " + age + " ปี = 1 − " + fs(F(a, bb)) + " = " + fs(cond) + " · ถ้าไม่มียีน = 1",
        "Joint: 1/2 × " + fs(cond) + " = " + fs(j1) + " และ 1/2 × 1 = 1/2",
        "Posterior = " + fs(j1) + " ÷ (" + fs(j1) + " + 1/2) = <b>" + fs(post2) + "</b>"];
      if (ask2 === "child") r.steps.push("ลูกของเขาได้ยีน = " + fs(post2) + " × 1/2 = <b>" + fs(child) + "</b>");
      r.traps = [{ v: ask2 === "post" ? 0.5 : 0.25, m: "ยังใช้ prior 1/2 อยู่ — การที่อายุมากแล้วยังไม่มีอาการทำให้ความเสี่ยงลดลง" }];
      r.svg = pedHD(age);
    }
    return r;
  };

  /* ---------------- pedigree SVG ---------------- */
  function person(x, y, sex, st, lab) {
    var s = 10, fill = st === "aff" ? "var(--ink)" : "var(--paper)", out = "";
    if (sex === "m") out += '<rect x="' + (x - s) + '" y="' + (y - s) + '" width="' + 2 * s + '" height="' + 2 * s + '" fill="' + fill + '" stroke="var(--ink)" stroke-width="1.5"/>';
    else if (sex === "f") out += '<circle cx="' + x + '" cy="' + y + '" r="' + s + '" fill="' + fill + '" stroke="var(--ink)" stroke-width="1.5"/>';
    else out += '<path d="M' + x + " " + (y - 12) + " L" + (x + 12) + " " + y + " L" + x + " " + (y + 12) + " L" + (x - 12) + " " + y + 'Z" fill="var(--paper)" stroke="var(--ink)" stroke-width="1.5"/><text x="' + x + '" y="' + (y + 4) + '" font-size="10" text-anchor="middle" fill="var(--ink)">P</text>';
    if (st === "car") out += '<circle cx="' + x + '" cy="' + y + '" r="3" fill="var(--ink)"/>';
    if (st === "q") out += '<text x="' + x + '" y="' + (y + 4) + '" font-size="11" text-anchor="middle" fill="var(--shu)" font-weight="700">?</text>';
    if (lab) out += '<text x="' + x + '" y="' + (y + 24) + '" font-size="9" text-anchor="middle" fill="var(--mut)">' + lab + "</text>";
    return out;
  }
  function ln(x1, y1, x2, y2) { return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="var(--ink)" stroke-width="1.3"/>'; }
  function wrapSvg(w, h, body) { return '<svg class="ped" viewBox="0 0 ' + w + " " + h + '" role="img" aria-label="pedigree">' + body + "</svg>"; }
  function pedX(N) {
    var kids = N + 1, sp = 36, mid = 200, w = 300, y1 = 22, y2 = 82, y3 = 146;
    var b = ln(70, y1, 130, y1) + ln(100, y1, 100, 50) + ln(70, 50, 130, 50) + ln(70, 50, 70, y2 - 10) + ln(130, 50, 130, y2 - 10);
    b += person(70, y1, "m", "n", "I-1") + person(130, y1, "f", "car", "I-2");
    b += ln(140, y2, 190, y2) + person(70, y2, "m", "aff", "II-1") + person(130, y2, "f", "q", "II-2") + person(200, y2, "m", "n", "");
    var cx = 165, span = (kids - 1) * sp, x0 = Math.max(18, cx - span / 2);
    if (x0 + span > w - 18) x0 = w - 18 - span;
    b += ln(cx, y2, cx, y3 - 26) + ln(x0, y3 - 26, x0 + span, y3 - 26);
    for (var i = 0; i < kids; i++) {
      var x = x0 + i * sp; b += ln(x, y3 - 26, x, y3 - 12);
      b += i < N ? person(x, y3, "m", "n", "") : person(x, y3, "p", "n", "");
    }
    return wrapSvg(w, 170, b);
  }
  function pedHD(age) {
    var b = ln(110, 22, 170, 22) + ln(140, 22, 140, 64) + person(110, 22, "m", "aff", "I-1") + person(170, 22, "f", "n", "I-2") + person(140, 82, "m", "q", "II-1 · " + age + " ปี");
    return wrapSvg(280, 116, b);
  }

  /* ---------------- UI ---------------- */
  var TOPICS = [
    ["all", "สุ่มทุกแบบ"], ["hw", "Hardy-Weinberg (AR)"], ["hwx", "Hardy-Weinberg (X-linked)"],
    ["ar", "AR: โอกาสเกิดซ้ำ"], ["ad", "AD / penetrance"], ["xl", "X-linked"], ["bayes", "Bayes"]
  ];
  var FORMULAS = [
    ["Hardy-Weinberg", "p + q = 1 · p² + 2pq + q² = 1 · ผู้ป่วย AR = q² → q = √(ความถี่โรค) · พาหะ = 2pq ≈ 2q เมื่อ q เล็ก (p ≈ 1)", "L05 P37–P38"],
    ["HW X-linked", "ความถี่ในชาย = q · หญิงป่วย = q² · หญิงพาหะ = 2pq", "L05 P69"],
    ["AR", "Aa × Aa → ป่วย 1/4 · พาหะ 1/2 · พี่น้องที่<b>ไม่ป่วย</b>เป็นพาหะ 2/3 · ความเสี่ยงหลายขั้น = คูณกัน (เช่น 2/3 × 1 × 1/4 = 1/6)", "L05 P27, P34–P35"],
    ["AD", "Aa × aa → 1/2 ทุกการตั้งครรภ์ · แสดงอาการ = 1/2 × penetrance · Aa × Aa → ป่วย 3/4", "L05 P17, P56 · L07 ข้อ 4"],
    ["X-linked", "XLR แม่พาหะ → ลูกชายป่วย 1/2 · ลูกสาวพาหะ 1/2 · พ่อป่วย → ลูกสาวพาหะทุกคน ลูกชาย 0 · XLD พ่อป่วย → ลูกสาวป่วยทุกคน ลูกชาย 0 · XLD แม่ป่วย → 1/2 ทุกเพศ", "L05 P41–P42, P49"],
    ["Fragile X", "ความเสี่ยงลูก = 0.5 × โอกาสขยายเป็น full mutation (ตามขนาด premutation ของแม่)", "L06 P38"],
    ["Bayes", "Joint = Prior × Conditional · Posterior = Joint ÷ ผลรวม Joint ทุกสมมติฐาน · ใช้เมื่อมีข้อมูล \"ปกติ\" เช่น ลูกชายปกติหลายคน หรืออายุมากแล้วยังไม่มีอาการ", "L05 P65–P67"]
  ];
  var TOPIC_NAME = { hw: "Hardy-Weinberg (AR)", hwx: "Hardy-Weinberg (X-linked)", ar: "AR", ad: "AD", xl: "X-linked", bayes: "Bayes" };
  var KEYS = ["hw", "hwx", "ar", "ad", "xl", "bayes"];

  function makeProblem(topic) { var t = topic === "all" ? pick(KEYS) : topic; return G[t]({}); }

  var CSS = ".st-calc{display:flex;flex-direction:column;gap:12px;max-width:760px;margin:0 auto}" +
    ".st-calc>*{min-width:0}" +
    ".st-calc .hd{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:6px}" +
    ".st-calc .hd h3{margin:0;font-size:1.1rem}" +
    ".st-calc .stats{display:flex;gap:6px;flex-wrap:wrap}" +
    ".st-calc .pill{font-size:.8rem;padding:3px 9px;border-radius:999px;background:var(--sub);color:var(--ink);border:1px solid var(--line)}" +
    ".st-calc .chips{display:flex;flex-wrap:wrap;gap:6px}" +
    ".st-calc .chips .chip{min-height:40px}" +
    ".st-calc .tag{display:inline-block;font-size:.75rem;padding:2px 8px;border-radius:6px;background:var(--ai-soft);color:var(--ai-ink,var(--ai));margin-right:4px}" +
    ".st-calc .q{line-height:1.65;margin:8px 0 10px}" +
    ".st-calc .ped{display:block;width:100%;max-width:340px;height:auto;margin:4px auto 8px}" +
    ".st-calc form{display:flex;gap:8px;flex-wrap:wrap}" +
    ".st-calc input.ans{flex:1 1 160px;min-height:44px;font-size:1rem;padding:0 12px;border-radius:10px;border:1px solid var(--line);background:var(--paper);color:var(--ink)}" +
    ".st-calc .btn{min-height:44px}" +
    ".st-calc .hint{font-size:.78rem;color:var(--mut);margin-top:6px}" +
    ".st-calc .mc{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px}" +
    ".st-calc .mc .btn{width:100%}" +
    ".st-calc .mc .btn.right{background:var(--pine-soft);border-color:var(--pine);color:var(--ink)}" +
    ".st-calc .mc .btn.wrong{background:var(--shu-soft);border-color:var(--shu);color:var(--ink)}" +
    ".st-calc .res{border-radius:10px;padding:10px 12px;margin-top:10px;border:1px solid var(--line)}" +
    ".st-calc .res.ok{background:var(--pine-soft);border-color:var(--pine)}" +
    ".st-calc .res.bad{background:var(--shu-soft);border-color:var(--shu)}" +
    ".st-calc .res b.big{font-size:1.05rem}" +
    ".st-calc ol.steps{margin:8px 0 0;padding-left:1.4em;line-height:1.65}" +
    ".st-calc ol.steps li{margin-bottom:4px}" +
    ".st-calc .tw{overflow-x:auto;margin-top:8px}" +
    ".st-calc table{border-collapse:collapse;width:100%;font-size:.88rem}" +
    ".st-calc th,.st-calc td{border:1px solid var(--line);padding:6px 8px;text-align:center}" +
    ".st-calc td:first-child,.st-calc th:first-child{text-align:left}" +
    ".st-calc th{background:var(--sub)}" +
    ".st-calc .err{color:var(--shu);font-size:.85rem;margin-top:6px}" +
    ".st-calc details summary{cursor:pointer;min-height:40px;display:flex;align-items:center;font-weight:600}" +
    ".st-calc .fl{margin:6px 0 0;padding:0;list-style:none}" +
    ".st-calc .fl li{padding:6px 0;border-top:1px dashed var(--line);line-height:1.55;font-size:.9rem}" +
    ".st-calc .row{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}";

  T.calc = {
    title: "โจทย์คำนวณไม่จำกัด",
    sub: "สุ่มโจทย์ Hardy-Weinberg · โอกาสเกิดซ้ำ · Bayes พร้อมเฉลยทีละขั้น",
    lec: ["L05", "L07", "L06"],
    icon: "🧮",
    _test: { G: G, parseAns: parseAns, check: check, F: F },
    mount: function (el, api) {
      if (!document.getElementById("st-calc")) {
        var st = document.createElement("style"); st.id = "st-calc"; st.textContent = CSS; document.head.appendChild(st);
      }
      var stats = api.load("stats") || { n: 0, ok: 0, streak: 0, best: 0 };
      var S = { topic: "all", p: null, done: null, err: "" };
      S.p = makeProblem(S.topic);
      var self = this;

      function statsHtml() {
        return '<div class="stats"><span class="pill">ถูก ' + stats.ok + "/" + stats.n + '</span><span class="pill">ติดกัน ' + stats.streak + '</span><span class="pill">สถิติ ' + stats.best + "</span></div>";
      }
      function render() {
        var p = S.p, d = S.done, h = '<div class="st-calc">';
        h += '<div class="hd">' + statsHtml() + "</div>";
        h += '<div class="chips">' + TOPICS.map(function (t) { return '<button type="button" class="chip' + (S.topic === t[0] ? " on" : "") + '" data-topic="' + t[0] + '">' + t[1] + "</button>"; }).join("") + "</div>";
        h += '<div class="card"><div><span class="tag">' + TOPIC_NAME[p.topic] + '</span><span class="tag">อิงสไลด์ ' + p.lec + "</span></div>";
        if (p.svg) h += p.svg;
        h += '<div class="q">' + p.q + "</div>";
        if (p.mc) {
          h += '<div class="mc">' + p.mc.map(function (m, i) {
            var cls = "";
            if (d) { if (near(m.v, p.accept[0])) cls = " right"; else if (d.pick === i) cls = " wrong"; }
            return '<button type="button" class="btn' + cls + '" data-mc="' + i + '"' + (d ? " disabled" : "") + ">" + m.label + "</button>";
          }).join("") + "</div>";
        } else {
          h += '<form data-form="1"><input class="ans" name="a" autocomplete="off" inputmode="decimal" placeholder="เช่น 1/6, 0.167, 16.7%, 1 ใน 6"' + (d ? " disabled" : "") + (d ? ' value="' + api.esc(d.raw) + '"' : "") + '>' +
            '<button class="btn pri" type="submit"' + (d ? " disabled" : "") + ">ส่งคำตอบ</button></form>" +
            '<div class="hint">ตอบเป็นเศษส่วน ทศนิยม เปอร์เซ็นต์ หรือ "1 ใน N" ก็ได้ (ยอมคลาดเคลื่อน ±5%)</div>';
          if (S.err) h += '<div class="err">' + S.err + "</div>";
        }
        if (d) {
          h += '<div class="res ' + (d.ok ? "ok" : "bad") + '"><b class="big">' + (d.ok ? "✓ ถูกต้อง" : "✗ ยังไม่ถูก") + "</b>" +
            (d.raw && !p.mc ? ' <span class="small">(คุณตอบ ' + api.esc(d.raw) + ")</span>" : "") +
            "<div>คำตอบ: <b>" + p.ansText + "</b></div>";
          if (!d.ok && d.trap) h += '<div class="small">💡 ' + d.trap + "</div>";
          h += "</div>";
          if (p.table) {
            h += '<div class="tw"><table><thead><tr>' + p.table.h.map(function (x) { return "<th>" + x + "</th>"; }).join("") + "</tr></thead><tbody>" +
              p.table.rows.map(function (r) { return "<tr>" + r.map(function (c) { return "<td>" + c + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>";
          }
          h += '<div style="margin-top:8px;font-weight:600">วิธีทำทีละขั้น</div><ol class="steps">' + p.steps.map(function (s) { return "<li>" + s + "</li>"; }).join("") + "</ol>";
          h += '<div class="small mut" style="margin-top:6px">อิงสไลด์ ' + p.lec + " · ตัวเลขความชุก/penetrance ในโจทย์เป็นค่าสมมติเพื่อฝึกคำนวณ</div>";
        }
        h += '<div class="row">' + (d ? '<button type="button" class="btn pri" data-act="next">ข้อต่อไป →</button>' : '<button type="button" class="btn ghost" data-act="skip">ข้ามข้อนี้</button>') + "</div></div>";
        h += '<details class="card"><summary>📐 สูตรที่ใช้</summary><ul class="fl">' + FORMULAS.map(function (f) { return "<li><b>" + f[0] + ":</b> " + f[1] + ' <span class="mut small">(' + f[2] + ")</span></li>"; }).join("") + "</ul></details>";
        h += '<div class="small mut">โจทย์สุ่มใหม่ทุกครั้ง กด "ข้อต่อไป" ได้ไม่จำกัด</div></div>';
        el.innerHTML = h;
      }
      function grade(raw, val) {
        var p = S.p, ok = val !== null && p.accept.some(function (a) { return near(val, a); });
        var trap = "";
        if (!ok && val !== null) (p.traps || []).forEach(function (t) { if (!trap && near(val, t.v)) trap = t.m; });
        stats.n++; if (ok) { stats.ok++; stats.streak++; if (stats.streak > stats.best) stats.best = stats.streak; } else stats.streak = 0;
        api.save("stats", stats);
        if (api.sfx) api.sfx(ok ? "ok" : "bad");
        S.done = { ok: ok, raw: raw, trap: trap };
        S.err = "";
        render();
      }
      function next() { S.p = makeProblem(S.topic); S.done = null; S.err = ""; render(); var i = el.querySelector("input.ans"); if (i && window.innerWidth > 700) i.focus(); }
      self._grade = grade; self._S = S;

      self._onClick = function (e) {
        var b = e.target.closest ? e.target.closest("[data-topic],[data-mc],[data-act]") : null;
        if (!b || !el.contains(b)) return;
        if (b.hasAttribute("data-topic")) { if (api.sfx) api.sfx("tap"); S.topic = b.getAttribute("data-topic"); next(); }
        else if (b.hasAttribute("data-mc")) { if (S.done) return; var i = +b.getAttribute("data-mc"); var m = S.p.mc[i]; grade(m.label, m.v); S.done.pick = i; render(); }
        else if (b.getAttribute("data-act") === "next" || b.getAttribute("data-act") === "skip") next();
      };
      self._onSubmit = function (e) {
        if (!e.target.getAttribute || !e.target.getAttribute("data-form")) return;
        e.preventDefault();
        if (S.done) return;
        var raw = (e.target.querySelector("input.ans") || {}).value || "";
        var val = parseAns(raw);
        if (val === null) { S.err = "อ่านคำตอบไม่ออก — ลองพิมพ์เป็น 1/6, 0.167, 16.7% หรือ 1 ใน 6"; render(); var i = el.querySelector("input.ans"); if (i) { i.value = raw; i.focus(); } return; }
        grade(raw, val);
      };
      self._el = el;
      el.addEventListener("click", self._onClick);
      el.addEventListener("submit", self._onSubmit);
      render();
    },
    unmount: function () {
      if (this._el) { this._el.removeEventListener("click", this._onClick); this._el.removeEventListener("submit", this._onSubmit); this._el = null; }
    }
  };
})();
