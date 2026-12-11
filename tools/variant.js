/* study tool: variant — ถอดรหัส variant (HGVS/ACMG)
   เนื้อหาอิงเฉพาะ _notes.md ของ L04 Gene Variations (+ L10 Next Generation Genetic Testing ส่วนการรายงานผล) */
(function () {
  "use strict";
  const ID = "variant";
  const T = (window.STUDY_TOOLS = window.STUDY_TOOLS || {});

  // ---------------- genetic code (coding strand, T แทน U) [P36] ----------------
  const NT = "TCAG";
  const AA1 = "FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG";
  const A3 = { A: "Ala", R: "Arg", N: "Asn", D: "Asp", C: "Cys", E: "Glu", Q: "Gln", G: "Gly", H: "His", I: "Ile", L: "Leu", K: "Lys", M: "Met", F: "Phe", P: "Pro", S: "Ser", T: "Thr", W: "Trp", Y: "Tyr", V: "Val", "*": "Ter" };
  const tr = c => AA1[NT.indexOf(c[0]) * 16 + NT.indexOf(c[1]) * 4 + NT.indexOf(c[2])];
  const ALLC = [];
  for (const a of NT) for (const b of NT) for (const c of NT) ALLC.push(a + b + c);
  const SENSE = ALLC.filter(c => tr(c) !== "*");

  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const rseq = n => { let s = ""; for (let i = 0; i < n; i++) s += "ACGT"[R(0, 3)]; return s; };
  const rcod = n => { let s = ""; for (let i = 0; i < n; i++) s += pick(SENSE); return s; };
  const translate = s => { const o = []; for (let i = 0; i + 3 <= s.length; i += 3) o.push(tr(s.substr(i, 3))); return o; };
  const other = b => "ACGT".replace(b, "").split("");
  const dig = n => { let s = ""; for (let i = 0; i < n; i++) s += R(0, 9); return s; };
  const accNM = () => `NM_9${dig(5)}.${R(1, 4)}`;
  const accNP = () => `NP_9${dig(5)}.${R(1, 3)}`;
  const accNG = () => `NG_9${dig(5)}.${R(1, 3)}`;
  const accNC = () => `NC_0000${String(R(1, 22)).padStart(2, "0")}.${R(9, 11)}`;

  // ---------------- protein notation ----------------
  function pStr(o, st) {
    st = st || "3";
    const A = c => (st === "1" ? c : A3[c]);
    const TER = st === "1" ? "*" : st === "x" ? "X" : o.star ? "*" : "Ter";
    switch (o.k) {
      case "syn": return `p.${A(o.a)}${o.n}=`;
      case "mis": return `p.${A(o.a)}${o.n}${A(o.b)}`;
      case "non": return `p.${A(o.a)}${o.n}${TER}`;
      case "fs": return st === "short" ? `p.${A3[o.a]}${o.n}fs` : `p.${A(o.a)}${o.n}${A(o.b)}fs${TER}${o.t}`;
      case "del": case "dup": return `p.${A(o.a)}${o.n}${o.n2 ? "_" + A(o.b) + o.n2 : ""}${o.k}`;
      case "ins": return `p.${A(o.a)}${o.n}_${A(o.b)}${o.n2}ins${o.x.map(A).join("")}`;
    }
    return "";
  }

  // ---------------- substitution in a codon [P38] ----------------
  function subst(pos, ref, alt, cod) {
    const n = Math.ceil(pos / 3), k = pos - 3 * (n - 1);
    if (cod[k - 1] !== ref) throw new Error("ref base mismatch");
    const mut = cod.slice(0, k - 1) + alt + cod.slice(k);
    const a = tr(cod), b = tr(mut);
    const cons = b === a ? "syn" : b === "*" ? "non" : "mis";
    return { pos, n, k, ref, alt, cod, mut, a, b, cons, c: `c.${pos}${ref}>${alt}`, p: { k: cons, a, n, b } };
  }
  function genSub(target) {
    for (;;) {
      const n = R(10, 900), cod = pick(SENSE), k = R(1, 3), ref = cod[k - 1];
      const r = subst(3 * n - 3 + k, ref, pick(other(ref)), cod);
      if (r.cons === target) return r;
    }
  }

  // ---------------- indels on a reference window ----------------
  function mutate(W, ch) {
    const { t, s, e, x } = ch;
    if (t === "sub") return W.slice(0, s) + x + W.slice(s + 1);
    if (t === "del") return W.slice(0, s) + W.slice(e + 1);
    if (t === "dup") return W.slice(0, e + 1) + W.slice(s, e + 1) + W.slice(e + 1);
    if (t === "ins") return W.slice(0, s + 1) + x + W.slice(s + 1);
    return W.slice(0, s) + x + W.slice(e + 1);
  }
  function cStr(W, codon0, ch) {
    const P = i => 3 * codon0 - 2 + i;
    const { t, s, e, x } = ch;
    if (t === "sub") return `c.${P(s)}${W[s]}>${x}`;
    if (t === "ins") return `c.${P(s)}_${P(s + 1)}ins${x}`;
    const rg = s === e ? `${P(s)}` : `${P(s)}_${P(e)}`;
    return t === "delins" ? `c.${rg}delins${x}` : `c.${rg}${t}`;
  }
  // HGVS: เขียนตำแหน่งที่อยู่ 3' ที่สุด, ins ที่ซ้ำของเดิม = dup, delins ตัดเบสที่ไม่เปลี่ยน
  function validDNA(W, ch) {
    const { t, s, e, x } = ch;
    if (t === "del" || t === "dup") return W[e + 1] !== W[s];
    if (t === "ins") {
      if (x[0] === W[s + 1]) return false;
      const M = mutate(W, ch), L = x.length;
      for (let p = s - L - 2; p <= s + L + 2; p++) if (p - L + 1 >= 0 && mutate(W, { t: "dup", s: p - L + 1, e: p }) === M) return false;
      return true;
    }
    if (t === "delins") return x[0] !== W[s] && x[x.length - 1] !== W[e] && x !== W.slice(s, e + 1);
    return x !== W[s];
  }
  function describe(W, codon0, ch) {
    const M = mutate(W, ch), ref = translate(W), mut = translate(M);
    const net = M.length - W.length, cn = i => codon0 + i;
    let i = 0;
    while (i < ref.length && i < mut.length && ref[i] === mut[i]) i++;
    const r = { c: cStr(W, codon0, ch), W, M, ref, mut, i, net, codon0, ch };
    if (net % 3 !== 0) {
      if (i >= Math.min(ref.length, mut.length)) return null;
      if (mut[i] === "*") { r.cons = "non"; r.p = { k: "non", a: ref[i], n: cn(i) }; return r; }
      let k = i;
      while (k < mut.length && mut[k] !== "*") k++;
      if (k >= mut.length) return null;
      r.cons = "fs"; r.stop = k; r.p = { k: "fs", a: ref[i], n: cn(i), b: mut[i], t: k - i + 1 };
      return r;
    }
    const len = ch.e - ch.s + 1;
    if (ch.t === "sub") {
      const j = Math.floor(ch.s / 3);
      const a = ref[j], b = mut[j];
      r.cons = a === b ? "syn" : b === "*" ? "non" : "mis";
      r.p = { k: r.cons, a, n: cn(j), b };
      return r;
    }
    if (mut.indexOf("*") >= 0) return null;
    r.cons = "inf";
    if ((ch.t === "del" || ch.t === "dup") && ch.s % 3 === 0 && len % 3 === 0) {
      const j = ch.s / 3, L = len / 3;
      if (ref[j + L] === ref[j]) return null; // 3' rule ระดับโปรตีน
      r.p = { k: ch.t, a: ref[j], n: cn(j), b: L > 1 ? ref[j + L - 1] : null, n2: L > 1 ? cn(j + L - 1) : 0 };
      const exp = ch.t === "del" ? ref.slice(0, j).concat(ref.slice(j + L)) : ref.slice(0, j + L).concat(ref.slice(j, j + L), ref.slice(j + L));
      r.ok = exp.slice(0, mut.length).join("") === mut.slice(0, exp.length).join("");
      return r;
    }
    if (ch.t === "ins" && ch.s % 3 === 2 && ch.x.length === 3) {
      const j = (ch.s + 1) / 3 - 1, aa = tr(ch.x);
      if (aa === ref[j] || aa === ref[j + 1]) return null;
      r.p = { k: "ins", a: ref[j], n: cn(j), b: ref[j + 1], n2: cn(j + 1), x: [aa] };
      return r;
    }
    if (i >= ref.length && mut.length === ref.length) return null;
    r.p = null;
    return r;
  }
  function genIndel(t, fs) {
    for (let g = 0; g < 800; g++) {
      const n = R(25, 650), codon0 = n - 3, W = rcod(90);
      let ch;
      if (t === "del" || t === "dup") {
        const L = fs ? pick(t === "del" ? [1, 1, 2, 4, 5, 7] : [1, 1, 2, 4]) : pick([3, 3, 3, 6]);
        const s = fs ? R(9, 14) : pick([9, 12]);
        ch = { t, s, e: s + L - 1 };
      } else if (t === "ins") {
        if (fs) { const s = R(9, 14); ch = { t, s, e: s, x: rseq(pick([1, 1, 2, 4, 5])) }; }
        else ch = { t, s: 11, e: 11, x: rcod(1) };
      } else {
        const pr = fs ? pick([[2, 1], [3, 1], [2, 3], [4, 2], [5, 1], [3, 2], [4, 3]]) : pick([[4, 1], [5, 2], [2, 2], [3, 3], [6, 3]]);
        const s = R(9, 14);
        ch = { t, s, e: s + pr[0] - 1, x: rseq(pr[1]) };
      }
      if (!validDNA(W, ch)) continue;
      const r = describe(W, codon0, ch);
      if (!r || r.cons !== (fs ? "fs" : "inf") || r.ok === false) continue;
      if (!fs && t !== "delins" && !r.p) continue;
      return r;
    }
    throw new Error("genIndel failed");
  }
  function genSplice() {
    const X = R(40, 1500), site = pick(["+1", "+2", "-1", "-2"]);
    const ref = { "+1": "G", "+2": "T", "-1": "G", "-2": "A" }[site], alt = pick(other(ref));
    const anchor = site[0] === "+" ? X : X + 1;
    return { c: `c.${anchor}${site}${ref}>${alt}`, site, X, anchor, ref, alt };
  }

  // ---------------- parser (ใช้ตรวจ generator ใน harness) ----------------
  function parseHGVS(str) {
    const s = String(str).trim().replace(/^.*:/, "");
    const m = /^([gcp])\.(.+)$/.exec(s);
    if (!m) return null;
    const lv = m[1], b = m[2];
    const r = { level: lv, type: null, cons: null };
    if (lv === "p") {
      if (/fs/.test(b)) r.cons = "fs";
      else if (/=$/.test(b)) r.cons = "syn";
      else if (/delins/.test(b)) { r.cons = "inf"; r.type = "delins"; }
      else if (/ins[A-Za-z]+$/.test(b)) { r.cons = "inf"; r.type = "ins"; }
      else if (/del$/.test(b)) { r.cons = "inf"; r.type = "del"; }
      else if (/dup$/.test(b)) { r.cons = "inf"; r.type = "dup"; }
      else if (/^([A-Z][a-z]{2}|[A-Z])\d+(Ter|\*|X)$/.test(b)) r.cons = "non";
      else if (/^([A-Z][a-z]{2}\d+[A-Z][a-z]{2}|[A-Z]\d+[A-Z])$/.test(b)) r.cons = "mis";
      return r;
    }
    if (/delins[ACGT]+$/.test(b)) r.type = "delins";
    else if (/del[ACGT]*$/.test(b)) r.type = "del";
    else if (/dup[ACGT]*$/.test(b)) r.type = "dup";
    else if (/ins[ACGT]+$/.test(b)) r.type = "ins";
    else if (/[ACGT]>[ACGT]$/.test(b)) r.type = "sub";
    const P = "([-*]?)(\\d+)(?:([+-])(\\d+))?";
    const pm = new RegExp("^" + P + "(?:_" + P + ")?").exec(b);
    if (!pm || lv === "g") return r;
    if (pm[1]) { r.cons = "nc"; return r; }
    if (pm[3]) { r.cons = +pm[4] <= 2 ? "spl" : "nc"; return r; }
    if (r.type === "sub" || !r.type) return r;
    if (pm[5] || pm[7]) return r;
    const st = +pm[2], en = pm[6] ? +pm[6] : st;
    const ins = (/ins([ACGT]+)$/.exec(b) || [, ""])[1].length;
    const L = en - st + 1;
    const net = r.type === "del" ? -L : r.type === "dup" ? L : r.type === "ins" ? ins : ins - L;
    r.cons = net % 3 === 0 ? "inf" : "fs";
    return r;
  }

  // ---------------- labels ----------------
  const TYPES = [["sub", "substitution ( > )"], ["del", "deletion (del)"], ["dup", "duplication (dup)"], ["ins", "insertion (ins)"], ["delins", "deletion-insertion (delins)"]];
  const CONS = [["syn", "synonymous / silent"], ["mis", "missense"], ["non", "nonsense"], ["fs", "frameshift"], ["inf", "in-frame"], ["spl", "splice site"], ["nc", "non-coding (UTR / intron ลึก)"]];
  const TI = k => TYPES.findIndex(x => x[0] === k), CI = k => CONS.findIndex(x => x[0] === k);
  const CNAME = k => CONS[CI(k)][1];
  const EFFECT = {
    syn: "amino acid ไม่เปลี่ยน → most likely no effect แต่บางครั้งกระทบ splicing ได้ [P21]",
    mis: "amino acid เปลี่ยน 1 ตัว → ผลแปรผัน ขึ้นกับชนิดและตำแหน่งของ amino acid (loss / gain of function หรือไม่มีผล) [P21]",
    non: "เกิด stop codon ก่อนกำหนด → truncated protein → likely to abolish function [P16, P21]",
    fs: "reading frame เลื่อน → amino acid ผิดตั้งแต่จุดนั้นและเจอ stop ใหม่ → likely to abolish function [P17, P21]",
    inf: "เพิ่ม/ลดเป็นชุดละ 3 เบส → amino acid เพิ่ม/หายเป็นตัว ๆ ส่วนที่เหลือของโปรตีนคงเดิม [P18]",
    spl: "เปลี่ยนรูปแบบ splicing (เช่น exon skipping) → likely to abolish function [P14, P21]",
    nc: "ไม่อยู่ในส่วนที่ถูกแปลเป็น amino acid → ไม่เขียนระดับโปรตีน; การเปลี่ยนใน intron ส่วนใหญ่ไม่มีผลแต่บางครั้งกระทบ splicing [P14, P21, D3]"
  };
  const ACMGHINT = {
    syn: "ACMG: synonymous ที่ทำนายว่าไม่กระทบ splicing = <b>BP7</b> [P48, P50]",
    mis: "ACMG: missense ต้องอาศัยหลักฐานอื่นประกอบ เช่น PS1 / PM5 / PM1 / PP3 [P48, P50]",
    non: "ACMG: null variant → <b>PVS1</b> ถ้า loss of function เป็นกลไกก่อโรคของยีนนั้น [P47]",
    fs: "ACMG: null variant → <b>PVS1</b> ถ้า loss of function เป็นกลไกก่อโรคของยีนนั้น [P47]",
    inf: "ACMG: in-frame indel นอก repeat = <b>PM4</b> / ใน repeat ที่ไม่ทราบหน้าที่ = <b>BP3</b> [P48, P50]",
    spl: "ACMG: canonical ±1 หรือ ±2 splice site = null variant → <b>PVS1</b> (ถ้า LOF เป็นกลไกก่อโรค) [P47]",
    nc: ""
  };
  const TYPEDEF = {
    sub: "<b>&gt;</b> = substitution: เบสเดิม 1 ตัวถูกแทนด้วยเบสใหม่ [P30–P31, P33]",
    del: "<b>del</b> = deletion: เบสช่วงที่ระบุหายไป [P33]",
    dup: "<b>dup</b> = duplication: เบสเดิมช่วงที่ระบุมีซ้ำ 2 ชุด (ซ้ำต่อท้ายตัวเอง) [P19, P33]",
    ins: "<b>ins</b> = insertion: เบสใหม่แทรกระหว่าง 2 ตำแหน่งที่ขนาบจุดแทรก [P33, D2]",
    delins: "<b>delins</b> = ลบช่วงเดิมออกแล้วใส่เบสใหม่แทน [P33]"
  };
  const SRC_HGVS = "อิงสไลด์ L04 Gene Variations [P16–P21, P28–P41]";

  // ---------------- HGVS item builders ----------------
  const hv = (acc, v) => `<div class="vt-hgvs"><span class="acc">${acc}:</span>${v}</div>`;
  const pv = (acc, v) => `<div class="vt-hgvs vt-p"><span class="small mut">ระดับโปรตีน</span> <span class="acc">${acc}:</span>${v}</div>`;
  const hl = (cod, k) => cod.split("").map((b, i) => (i === k - 1 ? `<u>${b}</u>` : b)).join("");
  const ol = a => `<ol>${a.filter(Boolean).map(x => `<li>${x}</li>`).join("")}</ol>`;
  const Q1T = { lab: "1) ชนิดการเปลี่ยนแปลงระดับ DNA", opts: TYPES.map(x => x[1]) };
  const Q2C = { lab: "2) ผลที่น่าจะเกิด (consequence)", opts: CONS.map(x => x[1]) };
  const mkQ = (base, ans) => ({ lab: base.lab, opts: base.opts, ans });

  function codonRows(r, j0, j1) {
    let h = "<tr><th>codon</th>", a = "<tr><th>ref</th>", b = "<tr><th>variant</th>";
    for (let j = j0; j <= j1; j++) {
      const rc = r.W.substr(3 * j, 3), mc = r.M.substr(3 * j, 3);
      h += `<th>${r.codon0 + j}</th>`;
      a += `<td class="mono">${rc}<br>${A3[r.ref[j]] || ""}</td>`;
      b += `<td class="mono${mc !== rc ? " d" : ""}">${mc.length === 3 ? mc + "<br>" + A3[r.mut[j]] : mc}</td>`;
    }
    return `<div class="vt-tbl"><table>${h}</tr>${a}</tr>${b}</tr></table></div>`;
  }

  function itemSub(cons) {
    const r = genSub(cons), showP = Math.random() < 0.5;
    const ps = pStr(Object.assign({}, r.p, { star: Math.random() < 0.4 }));
    const frac = ["", ".33", ".66 (≈.67)", ".00"][r.k];
    const body = hv(accNM(), r.c) + (showP ? pv(accNP(), ps) : "") +
      `<p class="small">ข้อมูลเสริม: codon ที่ ${r.n} ของ reference (coding strand) = <b class="mono">${r.cod}</b>${showP ? "" : " — ยังไม่ได้เขียนระดับโปรตีน ลองหาเอง"}</p>`;
    const sol = ol([
      TYPEDEF.sub + `: ${r.ref} ที่ c.${r.pos} → ${r.alt}`,
      `หา codon: ${r.pos} ÷ 3 = ${(r.pos / 3).toFixed(2)} → ปัดขึ้นเสมอ = codon <b>${r.n}</b>; ทศนิยม ${frac} = เบสที่ ${r.k} ของ codon [P38]`,
      `<span class="mono">${hl(r.cod, r.k)}</span> (${A3[r.a]}) → <span class="mono">${hl(r.mut, r.k)}</span> (${A3[r.b]}) ตามตาราง codon [P36]`,
      `${r.cons === "syn" ? "amino acid เหมือนเดิม" : r.cons === "non" ? "กลายเป็น stop codon" : "ได้ amino acid ตัวใหม่"} → <b>${CNAME(r.cons)}</b> เขียน <b class="mono">${ps}</b>${r.cons === "non" ? " (Ter หรือ * ก็ได้; X = แบบเก่า)" : r.cons === "syn" ? " (ใช้ =)" : ""} [P35, P41]`,
      EFFECT[r.cons], ACMGHINT[r.cons]
    ]);
    return { tag: "HGVS · c. substitution", body, q1: mkQ(Q1T, TI("sub")), q2: mkQ(Q2C, CI(r.cons)), sol, src: SRC_HGVS, meta: { str: r.c, type: "sub", cons: r.cons, pstr: ps } };
  }

  function itemIndel(t, fs) {
    const r = genIndel(t, fs), ch = r.ch;
    const style = pick(["3", "star", "short"]);
    const ps = r.p ? pStr(Object.assign({}, r.p, { star: style === "star" }), style === "star" ? "3" : (r.cons === "fs" ? style : "3")) : null;
    const showP = ps && Math.random() < 0.55;
    const L = ch.e - ch.s + 1, xl = ch.x ? ch.x.length : 0;
    const body = hv(accNM(), r.c) + (showP ? pv(accNP(), ps) : "");
    const cnt = t === "del" ? `หายไป ${L} เบส` : t === "dup" ? `ซ้ำเพิ่ม ${L} เบส` : t === "ins" ? `แทรกเพิ่ม ${xl} เบส (${ch.x})` : `ลบ ${L} เบส ใส่ ${xl} เบส (${ch.x}) → สุทธิ ${r.net > 0 ? "+" : ""}${r.net} เบส`;
    const n = Math.abs(r.net);
    const j0 = Math.max(0, r.i - 1), j1 = r.cons === "fs" ? Math.min(r.stop, j0 + 8) : Math.min(j0 + 4, r.mut.length - 1);
    let pexp = "";
    if (r.cons === "fs") {
      const full = pStr(r.p);
      pexp = `amino acid ตัวแรกที่เปลี่ยน = ${A3[r.p.a]}${r.p.n} → ${A3[r.p.b]}; นับ ${A3[r.p.b]} เป็นตำแหน่ง 1 ไปจนถึง stop ใหม่ = Ter${r.p.t} → <b class="mono">${full}</b> (หรือ ${pStr(Object.assign({}, r.p, { star: true }))} / ย่อ ${pStr(r.p, "short")}) [P35, D3]` +
        (r.stop > j1 ? ` — stop ใหม่อยู่ที่ codon ${r.codon0 + r.stop}` : "");
    } else if (r.p) {
      pexp = `ระดับโปรตีน: <b class="mono">${pStr(r.p)}</b> ${r.p.k === "ins" ? "(ใช้ amino acid 2 ตัวที่ขนาบจุดแทรก)" : ""} [P35, P41, D3]`;
    } else pexp = "in-frame delins: amino acid เปลี่ยนเฉพาะช่วงนั้น ส่วนที่เหลือคงเดิม (โจทย์นี้ไม่ให้เขียนระดับโปรตีน)";
    const sol = ol([
      TYPEDEF[t] + ` → ${cnt}`,
      `${n} ${n % 3 === 0 ? "หาร 3 ลงตัว → เฟรมไม่เลื่อน = <b>in-frame</b>" : "หาร 3 ไม่ลงตัว → reading frame เลื่อน = <b>frameshift</b>"} [P17–P18]`,
      `ลำดับสมมติรอบตำแหน่งนั้น (ช่องสีคือ codon ที่เปลี่ยน):` + codonRows(r, j0, j1),
      pexp, EFFECT[r.cons], ACMGHINT[r.cons]
    ]);
    return { tag: `HGVS · c. ${t}`, body, q1: mkQ(Q1T, TI(t)), q2: mkQ(Q2C, CI(r.cons)), sol, src: SRC_HGVS + (t === "dup" ? ", [P19]" : ""), meta: { str: r.c, type: t, cons: r.cons, pstr: ps } };
  }

  function itemSplice() {
    const s = genSplice();
    const body = hv(`${accNG()}(${accNM()})`, s.c);
    const where = s.site[0] === "+" ? `c.${s.anchor} = เบสสุดท้ายของ exon; ${s.site} = ตำแหน่งที่ ${s.site.slice(1)} ใน intron ถัดไป (5′ donor site, GU)` : `c.${s.anchor} = เบสแรกของ exon ถัดไป; ${s.site} = ถอยเข้าไปใน intron ${s.site.slice(1)} ตำแหน่ง (3′ acceptor site, AG)`;
    const sol = ol([TYPEDEF.sub, `${where} [P32]`, `ตำแหน่ง +1, +2, −1, −2 = canonical splice site → <b>splice site</b> [P21, P41]`,
      "intronic variant ควรใช้ genomic reference (NG) และไม่เขียนระดับโปรตีน [D2, D3]", EFFECT.spl, ACMGHINT.spl]);
    return { tag: "HGVS · intronic", body, q1: mkQ(Q1T, TI("sub")), q2: mkQ(Q2C, CI("spl")), sol, src: SRC_HGVS, meta: { str: s.c, type: "sub", cons: "spl" } };
  }

  function itemNC() {
    const z = pick(["utr5", "utr3", "intr"]), isDel = Math.random() < 0.3, b = pick("ACGT".split(""));
    let pos, where;
    if (z === "utr5") { pos = `-${R(3, 150)}`; where = "c.− = อยู่ก่อน c.1 (A ของ ATG) → 5′UTR"; }
    else if (z === "utr3") { pos = `*${R(3, 400)}`; where = "c.* = อยู่หลัง stop codon → 3′UTR"; }
    else { const X = R(40, 1500), off = R(6, 250); pos = Math.random() < 0.5 ? `${X}+${off}` : `${X + 1}-${off}`; where = `ตำแหน่ง ${pos.replace(/^\d+/, "")} อยู่ลึกใน intron (ไกลจาก ±1/±2)`; }
    const c = isDel ? `c.${pos}del` : `c.${pos}${b}>${pick(other(b))}`;
    const body = hv(z === "intr" ? `${accNG()}(${accNM()})` : accNM(), c);
    const sol = ol([isDel ? TYPEDEF.del + " (1 เบส)" : TYPEDEF.sub, `${where} [P32]`,
      `ไม่ใช่ส่วนที่ถูกแปลเป็น amino acid → <b>non-coding</b>${isDel ? " (เบสหายใน non-coding ไม่ทำให้ reading frame เลื่อน จึงไม่เรียก frameshift)" : ""}`, EFFECT.nc]);
    return { tag: "HGVS · non-coding", body, q1: mkQ(Q1T, TI(isDel ? "del" : "sub")), q2: mkQ(Q2C, CI("nc")), sol, src: SRC_HGVS, meta: { str: c, type: isDel ? "del" : "sub", cons: "nc" } };
  }

  const FMT = ["เขียนถูกแบบที่แนะนำ", "ใช้ 1-letter code — HGVS แนะนำ 3-letter", "stop เขียนเป็น X = แบบเก่า (ควรใช้ Ter หรือ *)"];
  function itemP() {
    const z = pick(["non", "non", "mis", "syn", "fs", "fs", "inf"]);
    let p;
    if (z === "fs") p = genIndel(pick(["del", "dup", "ins"]), true).p;
    else if (z === "inf") p = genIndel(pick(["del", "dup", "ins"]), false).p;
    else p = genSub(z).p;
    const style = z === "non" ? pick(["3", "star", "1", "x"]) : z === "fs" ? pick(["3", "star", "short", "1"]) : pick(["3", "3", "1"]);
    const ps = pStr(Object.assign({}, p, { star: style === "star" }), style === "star" ? "3" : style);
    const cons = z === "inf" ? "inf" : z;
    const fa = style === "1" ? 1 : style === "x" ? 2 : 0;
    const body = pv(accNP(), ps) + `<p class="small mut">ให้มาเฉพาะระดับโปรตีน</p>`;
    const why = {
      non: "Ter หรือ * = stop codon → nonsense", syn: "= แปลว่า amino acid เหมือนเดิม → synonymous (silent)", mis: "amino acid เดิม + ตำแหน่ง + amino acid ใหม่ → missense",
      fs: "fs = frameshift (ตัวเลขหลัง Ter/* = ตำแหน่ง stop ใหม่ โดยนับ amino acid ตัวแรกที่เปลี่ยนเป็น 1)", inf: `${p.k} ระดับโปรตีนเป็นตัว ๆ ของ amino acid → in-frame`
    }[z];
    const sol = ol([`prefix <b>p.</b> + reference <b>NP</b> = ระดับโปรตีน [P29]`,
      fa === 0 ? `ใช้ 3-letter code ${style === "star" ? "และ * แทน Ter (ใช้ได้ทั้งคู่) " : style === "short" ? "แบบย่อ p.Xxx#fs (ใช้ได้) " : ""}→ ถูกต้อง [P34–P35]` : fa === 1 ? "ใช้ 1-letter code — สไลด์ย้ำว่า <b>three-letter amino acid code is preferred</b> [P34, D3]" : "X แทน stop = การเขียนแบบเก่า ปัจจุบันใช้ Ter หรือ * [D3]",
      `${why} → <b>${CNAME(cons)}</b> [P35, P41]`, EFFECT[cons], ACMGHINT[cons]]);
    return { tag: "HGVS · p. อ่านอย่างเดียว", body, q1: { lab: "1) รูปแบบการเขียนนี้", opts: FMT, ans: fa }, q2: mkQ(Q2C, CI(cons)), sol, src: "อิงสไลด์ L04 [P29, P34–P35, P41] + เอกสาร [D3]", meta: { pstr: ps, cons, style } };
  }

  const GREF = ["genomic DNA — reference NC / NG", "coding DNA (cDNA) — reference NM", "protein — reference NP"];
  function itemG() {
    const t = pick(["sub", "del", "dup", "ins", "delins"]), p0 = R(1000000, 240000000), L = R(1, 4);
    const rg = L === 1 ? `${p0}` : `${p0}_${p0 + L - 1}`;
    const b = pick("ACGT".split(""));
    const g = t === "sub" ? `g.${p0}${b}>${pick(other(b))}` : t === "ins" ? `g.${p0}_${p0 + 1}ins${rseq(R(1, 3))}` : t === "delins" ? `g.${p0}_${p0 + L}delins${rseq(R(1, 3))}` : `g.${rg}${t}`;
    const body = hv(accNC(), g);
    const sol = ol([TYPEDEF[t], "prefix <b>g.</b> = genomic DNA ใช้คู่กับ reference <b>NC / NG</b>; c. ↔ NM; p. ↔ NP [P29, D2]",
      "ตำแหน่งแบบ g. นับบนโครโมโซม/genomic sequence จึงไม่บอก codon โดยตรง — ถ้าจะรู้ผลต่อโปรตีนต้องเขียนแบบ c. / p. ประกอบ"]);
    return { tag: "HGVS · g.", body, q1: mkQ(Q1T, TI(t)), q2: { lab: "2) prefix g. + reference NC หมายถึงระดับใด", opts: GREF, ans: 0 }, sol, src: "อิงสไลด์ L04 [P29, P33] + เอกสาร [D2]", meta: { str: g, type: t, cons: null } };
  }

  const HG = [
    [() => itemSub("syn"), 2], [() => itemSub("mis"), 3], [() => itemSub("non"), 3],
    [() => itemIndel("del", true), 2], [() => itemIndel("del", false), 1.5], [() => itemIndel("dup", true), 1.5], [() => itemIndel("dup", false), 1],
    [() => itemIndel("ins", true), 1.5], [() => itemIndel("ins", false), 1], [() => itemIndel("delins", true), 1], [() => itemIndel("delins", false), 0.7],
    [itemSplice, 2], [itemNC, 2], [itemP, 2.5], [itemG, 1]
  ];
  function genHGVS() {
    const tot = HG.reduce((a, x) => a + x[1], 0);
    let r = Math.random() * tot;
    for (const [f, w] of HG) { if ((r -= w) < 0) return f(); }
    return HG[0][0]();
  }

  // ---------------- ACMG/AMP 2015 [P47–P50] ----------------
  const SN = { VS: "Very strong", S: "Strong", M: "Moderate", P: "Supporting", SA: "Stand-alone" };
  const EV = [
    { c: "PVS1", s: "VS", k: ["null"], t: "เป็น null variant ในยีนที่ loss of function เป็นกลไกก่อโรคที่ทราบแล้ว" },
    { c: "PS1", s: "S", k: ["mis"], t: "เคยมี variant อื่น (nucleotide ต่างกัน) ที่ให้ amino acid change เดียวกันทุกประการ และยืนยันแล้วว่า pathogenic" },
    { c: "PS2", s: "S", t: "เป็น de novo ในผู้ป่วยที่ไม่มีประวัติครอบครัว และยืนยันทั้ง maternity และ paternity แล้ว" },
    { c: "PS3", s: "S", t: "functional study ที่ well-established (in vitro / in vivo) แสดงว่าทำให้โปรตีนเสียหน้าที่" },
    { c: "PS4", s: "S", t: "ความชุกของ variant ในผู้ป่วยสูงกว่ากลุ่มควบคุมอย่างมีนัยสำคัญทางสถิติ" },
    { c: "PM1", s: "M", k: ["mis", "inf"], t: "อยู่ใน mutational hot spot / functional domain ที่ไม่มี benign variation" },
    { c: "PM2", s: "M", t: "ไม่พบในฐานข้อมูลประชากร (เช่น gnomAD, 1000 Genomes)" },
    { c: "PM3", s: "M", t: "โรคนี้เป็น recessive และพบ variant นี้ in trans กับ pathogenic variant อีกตัว" },
    { c: "PM4", s: "M", k: ["inf"], t: "เป็น in-frame indel นอกบริเวณ repeat ทำให้ความยาวโปรตีนเปลี่ยน" },
    { c: "PM5", s: "M", k: ["mis"], t: "เป็น missense ใหม่ที่ตำแหน่ง amino acid เดียวกับ pathogenic missense ตัวอื่นที่เคยรายงาน (แต่เปลี่ยนเป็น amino acid คนละตัว)" },
    { c: "PM6", s: "M", t: "เป็น de novo แต่ยังไม่ได้ยืนยัน maternity / paternity" },
    { c: "PP1", s: "P", t: "พบว่า variant cosegregate กับโรคในสมาชิกครอบครัวที่เป็นโรคหลายคน" },
    { c: "PP2", s: "P", k: ["mis"], t: "เป็น missense ในยีนที่มี benign missense น้อย และ missense เป็นกลไกก่อโรคที่พบบ่อย" },
    { c: "PP3", s: "P", t: "โปรแกรมทำนาย (in silico) หลายตัวสนับสนุนว่า deleterious" },
    { c: "PP4", s: "P", t: "phenotype หรือประวัติครอบครัวของผู้ป่วยจำเพาะต่อโรคของยีนนี้มาก" },
    { c: "PP5", s: "P", t: "แหล่งข้อมูลที่น่าเชื่อถือรายงานว่า pathogenic (แต่แล็บไม่ได้เห็นข้อมูลเอง)" },
    { c: "BA1", s: "SA", t: "พบในประชากรทั่วไปด้วย allele frequency > 5%" },
    { c: "BS1", s: "S", t: "allele frequency ในประชากรสูงกว่าที่คาดไว้สำหรับโรคนี้" },
    { c: "BS2", s: "S", t: "พบในผู้ใหญ่สุขภาพดี ซึ่งขัดกับ penetrance ของโรค" },
    { c: "BS3", s: "S", t: "functional study ที่ well-established ไม่พบผลเสียต่อโปรตีน" },
    { c: "BS4", s: "S", t: "variant ไม่ segregate กับโรคในสมาชิกครอบครัวที่เป็นโรค (nonsegregation)" },
    { c: "BP1", s: "P", k: ["mis"], t: "เป็น missense ในยีนที่ทราบว่าก่อโรคจาก truncating variant เท่านั้น" },
    { c: "BP2", s: "P", t: "พบ in trans กับ pathogenic variant ของโรค dominant หรือ in cis กับ pathogenic variant" },
    { c: "BP3", s: "P", k: ["inf"], t: "เป็น in-frame indel ใน repeat region ที่ไม่ทราบหน้าที่" },
    { c: "BP4", s: "P", t: "โปรแกรมทำนายหลายตัวบอกว่าไม่มีผลต่อยีน / โปรตีน" },
    { c: "BP5", s: "P", t: "พบในผู้ป่วยที่มีสาเหตุอื่นอธิบายโรคได้แล้ว" },
    { c: "BP6", s: "P", t: "แหล่งข้อมูลที่น่าเชื่อถือรายงานว่า benign (แต่แล็บไม่ได้เห็นข้อมูลเอง)" },
    { c: "BP7", s: "P", k: ["syn"], t: "เป็น synonymous ที่ทำนายว่าไม่กระทบ splicing" }
  ];
  const EVM = {}; EV.forEach(e => (EVM[e.c] = e));
  const CONFLICT = [["PM2", "BA1"], ["PM2", "BS1"], ["PM2", "BS2"], ["BA1", "BS1"], ["PS4", "BA1"], ["PS4", "BS1"], ["PS2", "PM6"], ["PP1", "BS4"], ["PS3", "BS3"], ["PP3", "BP4"], ["PP5", "BP6"], ["PP4", "BP5"], ["PM3", "BP2"], ["PS1", "PM5"], ["PP2", "BP1"], ["PM4", "BP3"], ["PVS1", "BA1"], ["PS2", "BS2"]];
  const conflict = (a, b) => CONFLICT.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
  const SIM = { PVS1: ["PM4", "PS1", "PP3"], PS1: ["PM5", "PP5", "PS3"], PM5: ["PS1", "PM1", "PP2"], PS2: ["PM6", "PP1", "PS4"], PM6: ["PS2", "PP1", "PM2"], PM2: ["BA1", "BS1", "PS4"], BA1: ["BS1", "PM2", "BS2"], BS1: ["BA1", "PM2", "BS2"], BS2: ["BS1", "BS4", "BP5"], PS3: ["BS3", "PP3", "PS1"], BS3: ["PS3", "BP4", "BS4"], PP3: ["BP4", "PS3", "PP2"], BP4: ["PP3", "BS3", "BP7"], PP1: ["BS4", "PS2", "PP4"], BS4: ["PP1", "BS2", "BP5"], PM4: ["BP3", "PVS1", "PM1"], BP3: ["PM4", "BP7", "BP1"], PM1: ["PM5", "PP2", "PM4"], PP2: ["BP1", "PM1", "PP3"], BP1: ["PP2", "BP4", "BP3"], PM3: ["BP2", "PM6", "PS4"], BP2: ["PM3", "BP5", "BS2"], PP5: ["BP6", "PS1", "PP4"], BP6: ["PP5", "BS3", "BP5"], PP4: ["BP5", "PP1", "PP5"], BP5: ["PP4", "BP2", "BS4"], BP7: ["BP4", "BP3", "PVS1"], PS4: ["PM2", "BS1", "PP1"] };

  function classifyACMG(codes) {
    const n = { VS: 0, PS: 0, PM: 0, PP: 0, BA: 0, BS: 0, BP: 0 };
    codes.forEach(c => { if (c === "PVS1") n.VS++; else n[c.slice(0, 2)]++; });
    const { VS, PS, PM, PP, BA, BS, BP } = n;
    let pr = null, br = null;
    if (VS >= 1 && PS >= 1) pr = ["P", "Pathogenic (i)(a): 1 Very strong + ≥1 Strong"];
    else if (VS >= 1 && PM >= 2) pr = ["P", "Pathogenic (i)(b): 1 Very strong + ≥2 Moderate"];
    else if (VS >= 1 && PM === 1 && PP >= 1) pr = ["P", "Pathogenic (i)(c): 1 Very strong + 1 Moderate + 1 Supporting"];
    else if (VS >= 1 && PP >= 2) pr = ["P", "Pathogenic (i)(d): 1 Very strong + ≥2 Supporting"];
    else if (PS >= 2) pr = ["P", "Pathogenic (ii): ≥2 Strong"];
    else if (PS === 1 && PM >= 3) pr = ["P", "Pathogenic (iii)(a): 1 Strong + ≥3 Moderate"];
    else if (PS === 1 && PM === 2 && PP >= 2) pr = ["P", "Pathogenic (iii)(b): 1 Strong + 2 Moderate + ≥2 Supporting"];
    else if (PS === 1 && PM === 1 && PP >= 4) pr = ["P", "Pathogenic (iii)(c): 1 Strong + 1 Moderate + ≥4 Supporting"];
    else if (VS >= 1 && PM === 1) pr = ["LP", "Likely pathogenic (i): 1 Very strong + 1 Moderate"];
    else if (PS === 1 && PM >= 1) pr = ["LP", "Likely pathogenic (ii): 1 Strong + 1–2 Moderate"];
    else if (PS === 1 && PP >= 2) pr = ["LP", "Likely pathogenic (iii): 1 Strong + ≥2 Supporting"];
    else if (PM >= 3) pr = ["LP", "Likely pathogenic (iv): ≥3 Moderate"];
    else if (PM === 2 && PP >= 2) pr = ["LP", "Likely pathogenic (v): 2 Moderate + ≥2 Supporting"];
    else if (PM === 1 && PP >= 4) pr = ["LP", "Likely pathogenic (vi): 1 Moderate + ≥4 Supporting"];
    if (BA >= 1) br = ["B", "Benign (i): 1 Stand-alone (BA1)"];
    else if (BS >= 2) br = ["B", "Benign (ii): ≥2 Strong (BS)"];
    else if (BS === 1 && BP >= 1) br = ["LB", "Likely benign (i): 1 Strong (BS) + 1 Supporting (BP)"];
    else if (BP >= 2) br = ["LB", "Likely benign (ii): ≥2 Supporting (BP)"];
    if (pr && br) return { cls: "VUS", rule: `VUS (ii): เข้าเกณฑ์ทั้งฝั่ง pathogenic (${pr[1]}) และฝั่ง benign (${br[1]}) → ขัดแย้งกัน`, n };
    if (pr) return { cls: pr[0], rule: pr[1], n };
    if (br) return { cls: br[0], rule: br[1], n };
    return { cls: "VUS", rule: "VUS (i): หลักฐานยังไม่เข้าเกณฑ์ใดของ P / LP / B / LB", n };
  }

  const CLS = [["P", "Pathogenic"], ["LP", "Likely pathogenic"], ["VUS", "VUS (uncertain significance)"], ["LB", "Likely benign"], ["B", "Benign"]];
  const ACT = [
    "Actionable — ใช้ตัดสินใจทางคลินิก ปรับการรักษา/เฝ้าระวัง ตรวจญาติ (cascade) + genetic counseling",
    "ห้ามใช้ตัดสินใจทางคลินิก — ดูแลตามอาการ ตรวจ segregation ในพ่อแม่/ครอบครัว และ re-evaluate เป็นระยะ",
    "Disregard — ไม่ใช่สาเหตุของโรค (อาจไม่ถูกใส่ในรายงาน)"
  ];
  const actOf = c => (c === "P" || c === "LP" ? 0 : c === "VUS" ? 1 : 2);

  function variantFor(kind) {
    if (kind === "mis" || kind === "syn") { const r = genSub(kind); return { c: r.c, p: pStr(r.p), lab: CNAME(kind) }; }
    if (kind === "inf") { const r = genIndel(pick(["del", "dup"]), false); return { c: r.c, p: pStr(r.p), lab: "in-frame " + r.ch.t }; }
    const z = pick(["non", "fs", "spl"]);
    if (z === "non") { const r = genSub("non"); return { c: r.c, p: pStr(r.p), lab: "nonsense" }; }
    if (z === "fs") { const r = genIndel(pick(["del", "dup", "ins"]), true); return { c: r.c, p: pStr(r.p), lab: "frameshift" }; }
    const s = genSplice();
    return { c: s.c, p: null, lab: "canonical splice site", ng: true };
  }

  function genACMG(target) {
    target = target || pick(["P", "LP", "VUS", "LB", "B"]);
    for (let g = 0; g < 5000; g++) {
      const kind = target === "P" || target === "LP" ? pick(["null", "null", "mis", "mis", "inf"]) : target === "VUS" ? pick(["null", "mis", "mis", "inf", "syn"]) : pick(["mis", "mis", "syn", "inf"]);
      const pool = EV.filter(e => !e.k || e.k.indexOf(kind) >= 0);
      const pp = target === "P" || target === "LP" ? 0.36 : target === "VUS" ? 0.2 : 0.05;
      const bp = target === "B" || target === "LB" ? 0.38 : target === "VUS" ? 0.14 : 0.03;
      const set = [];
      shuffle(pool).forEach(e => { if (Math.random() < (e.c[0] === "P" ? pp : bp) && !set.some(x => conflict(x.c, e.c))) set.push(e); });
      if (set.length < 2 || set.length > 7) continue;
      if (kind === "null" && !set.some(e => e.c === "PVS1") && Math.random() < 0.75) continue;
      const res = classifyACMG(set.map(e => e.c));
      if (res.cls !== target) continue;
      const order = c => ["PVS1", "PS", "PM", "PP", "BA", "BS", "BP"].findIndex(p => c.indexOf(p) === 0) * 10 + +c.slice(-1);
      set.sort((a, b) => order(a.c) - order(b.c));
      return { kind, set, res };
    }
    return genACMG(target === "VUS" ? "VUS" : "VUS");
  }

  function itemACMG() {
    const g = genACMG(), v = variantFor(g.kind), view = pick(["txt", "txt", "txt", "code"]);
    const qk = view === "code" ? "act" : pick(["code", "code", "act"]);
    const star = qk === "code" ? pick(g.set) : null;
    const zyg = pick(["heterozygous", "heterozygous", "heterozygous", "homozygous"]);
    let body = `<p class="small">ผลตรวจ (สมมติ) — ${zyg} variant ในยีน X (${v.lab}):</p>` + hv(v.ng ? `${accNG()}(${accNM()})` : accNM(), v.c) + (v.p ? pv(accNP(), v.p) : "");
    if (g.kind === "null" && !g.set.some(e => e.c === "PVS1")) body += `<p class="small">หมายเหตุ: ยีน X ยังไม่ทราบว่า loss of function เป็นกลไกก่อโรค</p>`;
    if (view === "txt") body += `<p class="small"><b>หลักฐานที่มี</b></p><ul class="vt-ev">${g.set.map(e => `<li>${e === star ? "<b>★ </b>" : ""}${e.t}</li>`).join("")}</ul>`;
    else body += `<p class="small"><b>evidence code ที่แล็บให้</b></p><div class="vt-codes">${g.set.map(e => `<span class="vt-code mono">${e.c}</span>`).join("")}</div>`;
    const q1 = { lab: "1) จัด class ตาม ACMG/AMP 2015", opts: CLS.map(x => x[1]), ans: CLS.findIndex(x => x[0] === g.res.cls) };
    let q2;
    if (qk === "code") {
      const opts = shuffle([star.c].concat(shuffle(SIM[star.c]).filter(c => c !== star.c).slice(0, 3)));
      q2 = { lab: "2) หลักฐานข้อ ★ ตรงกับ evidence code ใด", opts, ans: opts.indexOf(star.c) };
    } else q2 = { lab: "2) ผลนี้นำไปใช้ทางคลินิกอย่างไร", opts: ACT, ans: actOf(g.res.cls) };
    const n = g.res.n;
    const rows = g.set.map(e => `<tr><td class="mono"><b>${e.c}</b></td><td>${SN[e.s]}${e.c[0] === "B" ? " (benign)" : ""}</td><td style="white-space:normal;text-align:left">${e.t}</td></tr>`).join("");
    const sol = ol([
      `แปลงหลักฐานเป็น code + น้ำหนัก [P48]:<div class="vt-tbl"><table>${rows}</table></div>`,
      `นับ: <span class="mono">PVS ${n.VS} · PS ${n.PS} · PM ${n.PM} · PP ${n.PP} | BA ${n.BA} · BS ${n.BS} · BP ${n.BP}</span>`,
      `เทียบ Table 5 (rules for combining criteria) → <b>${g.res.rule}</b> → <b>${CLS[q1.ans][1]}</b> [P48, P54, P62]`,
      g.res.cls === "LP" || g.res.cls === "LB" ? "\"Likely\" = >90% certainty; Pathogenic / Benign = >99% certainty [P44–P45]" : g.res.cls === "VUS" ? "VUS = ข้อมูลยังไม่พอ หรือหลักฐาน 2 ฝั่งขัดแย้งกัน [P45, P54]" : "Pathogenic / Benign = >99% certainty [P44]",
      `การใช้ผล: ${ACT[actOf(g.res.cls)]} [L04 P46, P55; L10 P36, P40]`,
      g.kind === "null" && !g.set.some(e => e.c === "PVS1") ? "null variant จะได้ PVS1 ก็ต่อเมื่อ LOF เป็นกลไกก่อโรคของยีนนั้น — ข้อนี้จึงไม่ให้ PVS1 [P47]" : ""
    ]);
    return { tag: `ACMG · ${view === "txt" ? "อ่านหลักฐาน" : "รวม code"}`, body, q1, q2, sol, src: "อิงสไลด์ L04 [P43–P50, P51–P63] + L10 [P36, P40]", meta: { codes: g.set.map(e => e.c), cls: g.res.cls } };
  }

  // ---------------- codon reference table ----------------
  function codonTable() {
    let h = "<tr><th></th>" + NT.split("").map(b => `<th>${b}</th>`).join("") + "</tr>";
    for (const a of NT) {
      h += `<tr><th>${a}</th>`;
      for (const b of NT) h += "<td class=\"mono\">" + NT.split("").map(c => { const cd = a + b + c, x = tr(cd); return `${cd} ${x === "*" ? "<b>Stop</b>" : A3[x]}`; }).join("<br>") + "</td>";
      h += "</tr>";
    }
    return `<div class="vt-tbl"><table class="vt-ct">${h}</table></div><p class="small mut">แถว = เบสที่ 1, คอลัมน์ = เบสที่ 2 (เขียนแบบ DNA coding strand, T แทน U) · ATG = Met (start, p.1) [P36–P38]</p>
<p class="small">สูตรหา codon: ตำแหน่ง c. ÷ 3 → ปัดขึ้นเสมอ; .33 = เบสที่ 1, .66 = เบสที่ 2, .00 = เบสที่ 3 [P38]<br>Frameshift = จำนวนเบสที่เพิ่ม/ลด หาร 3 ไม่ลงตัว [P17]<br>c.− = 5′UTR · c.* = 3′UTR · c.93+1 / c.94−1 = intron [P32]</p>`;
  }

  // ---------------- CSS ----------------
  const CSS = `
.st-variant{display:flex;flex-direction:column;gap:12px;max-width:760px;margin:0 auto;color:var(--ink);line-height:1.55;min-width:0}
.st-variant>*{min-width:0;max-width:100%;box-sizing:border-box}
.st-variant .vt-opts .chip{max-width:100%;white-space:normal}
.st-variant .vt-tabs{display:flex;gap:8px}
.st-variant .vt-tabs .chip{flex:1 1 0;min-height:44px}
.st-variant .vt-top{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}
.st-variant .vt-tag{font-size:12px;color:var(--ai);background:var(--ai-soft);border-radius:999px;padding:2px 10px}
.st-variant .vt-hgvs{font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:17px;word-break:break-all;background:var(--sub);border:1px solid var(--line);border-radius:10px;padding:10px 12px;margin:8px 0}
.st-variant .vt-p{font-size:15px}
.st-variant .acc{color:var(--mut)}
.st-variant .mono{font-family:ui-monospace,SFMono-Regular,Consolas,monospace}
.st-variant .vt-ask{margin-top:12px}
.st-variant .vt-ask>b{display:block;margin-bottom:6px}
.st-variant .vt-opts{display:flex;flex-wrap:wrap;gap:8px}
.st-variant .vt-opts .chip{min-height:42px;text-align:left;line-height:1.3}
.st-variant .chip.ok{background:var(--pine-soft);color:var(--ink);box-shadow:inset 0 0 0 2px var(--pine)}
.st-variant .chip.bad{background:var(--shu-soft);color:var(--ink);box-shadow:inset 0 0 0 2px var(--shu)}
.st-variant .vt-act{display:flex;gap:8px;margin-top:14px}
.st-variant .vt-act .btn{min-height:44px;flex:1}
.st-variant .vt-ev{padding-left:20px;margin:4px 0}
.st-variant .vt-ev li{margin:4px 0}
.st-variant .vt-codes{display:flex;flex-wrap:wrap;gap:6px}
.st-variant .vt-code{background:var(--ai-soft);color:var(--ai);border-radius:8px;padding:4px 10px;font-weight:600}
.st-variant .vt-res{font-weight:700;margin:0 0 6px}
.st-variant .vt-res.ok{color:var(--pine)}
.st-variant .vt-res.bad{color:var(--shu)}
.st-variant ol{padding-left:22px;margin:6px 0}
.st-variant ol li{margin:6px 0}
.st-variant .vt-tbl{overflow-x:auto;margin:6px 0;-webkit-overflow-scrolling:touch}
.st-variant table{border-collapse:collapse;font-size:13px}
.st-variant th,.st-variant td{border:1px solid var(--line);padding:3px 6px;text-align:center;white-space:nowrap;vertical-align:top}
.st-variant th{background:var(--sub);font-weight:600}
.st-variant td.d{background:var(--shu-soft)}
.st-variant u{text-decoration:none;background:var(--shu-soft);color:var(--shu);font-weight:700;border-radius:2px}
.st-variant .vt-ct td{font-size:12px;line-height:1.45}
.st-variant details summary{cursor:pointer;min-height:40px;display:flex;align-items:center;font-weight:600}
.st-variant .vt-src{margin-top:8px}`;
  function injectCSS() {
    if (document.getElementById("st-" + ID)) return;
    const s = document.createElement("style");
    s.id = "st-" + ID;
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  let handler = null, host = null;
  T[ID] = {
    title: "ถอดรหัส variant (HGVS/ACMG)",
    sub: "อ่านชื่อ variant แบบ HGVS → ชนิด + ผลต่อโปรตีน และจัด class ตาม ACMG",
    lec: ["L04", "L10"],
    icon: "🧬",
    mount(el, api) {
      injectCSS();
      if (host && handler) host.removeEventListener("click", handler);
      host = el;
      const S = { mode: api.load("mode") === "acmg" ? "acmg" : "hgvs", it: null, a1: null, a2: null, done: false, st: api.load("stats") || {} };
      ["hgvs", "acmg"].forEach(k => (S.st[k] = S.st[k] || { ok: 0, n: 0, run: 0, best: 0 }));
      const chips = (q, Q, sel) => Q.opts.map((o, i) => {
        let c = "chip";
        if (S.done) { if (i === Q.ans) c += " ok"; else if (i === sel) c += " bad"; } else if (i === sel) c += " on";
        return `<button type="button" class="${c}" data-act="pick" data-q="${q}" data-i="${i}">${o}</button>`;
      }).join("");
      function draw() {
        const it = S.it, st = S.st[S.mode];
        const ok = S.done && S.a1 === it.q1.ans && S.a2 === it.q2.ans;
        el.innerHTML = `<div class="st-variant">
<div class="vt-tabs"><button type="button" class="chip${S.mode === "hgvs" ? " on" : ""}" data-act="mode" data-v="hgvs">HGVS อ่านชื่อ variant</button><button type="button" class="chip${S.mode === "acmg" ? " on" : ""}" data-act="mode" data-v="acmg">ACMG จัด class</button></div>
<div class="card">
<div class="vt-top"><span class="vt-tag">${it.tag}</span><span class="small mut">ถูก ${st.ok}/${st.n} · ติดกัน ${st.run} (สูงสุด ${st.best})</span></div>
${it.body}
<div class="vt-ask"><b>${it.q1.lab}</b><div class="vt-opts">${chips(1, it.q1, S.a1)}</div></div>
<div class="vt-ask"><b>${it.q2.lab}</b><div class="vt-opts">${chips(2, it.q2, S.a2)}</div></div>
<div class="vt-act">${S.done ? `<button type="button" class="btn pri" data-act="next">ข้อต่อไป →</button>` : `<button type="button" class="btn pri" data-act="check"${S.a1 == null || S.a2 == null ? " disabled" : ""}>ตรวจคำตอบ</button><button type="button" class="btn ghost" data-act="next">ข้าม</button>`}</div>
</div>
${S.done ? `<div class="card vt-sol"><p class="vt-res ${ok ? "ok" : "bad"}">${ok ? "ถูกทั้ง 2 ข้อ" : `ยังไม่ถูก — ข้อ 1: ${it.q1.opts[it.q1.ans]} · ข้อ 2: ${it.q2.opts[it.q2.ans]}`}</p><b>วิธีคิดทีละขั้น</b>${it.sol}<p class="small mut vt-src">${it.src}</p></div>` : ""}
<details class="card"><summary>ตาราง codon + สูตรย่อ</summary>${codonTable()}</details>
</div>`;
      }
      function next() { S.it = S.mode === "hgvs" ? genHGVS() : itemACMG(); S.a1 = S.a2 = null; S.done = false; draw(); }
      handler = ev => {
        const b = ev.target.closest("[data-act]");
        if (!b || !el.contains(b)) return;
        const act = b.getAttribute("data-act");
        if (act === "mode") { S.mode = b.getAttribute("data-v"); api.save("mode", S.mode); api.sfx("tap"); next(); }
        else if (act === "pick") { if (S.done) return; S["a" + b.getAttribute("data-q")] = +b.getAttribute("data-i"); api.sfx("tap"); draw(); }
        else if (act === "check") {
          if (S.done || S.a1 == null || S.a2 == null) return;
          S.done = true;
          const ok = S.a1 === S.it.q1.ans && S.a2 === S.it.q2.ans, st = S.st[S.mode];
          st.n++; if (ok) { st.ok++; st.run++; st.best = Math.max(st.best, st.run); } else st.run = 0;
          api.save("stats", S.st); api.sfx(ok ? "ok" : "bad"); draw();
          const sol = el.querySelector(".vt-sol");
          if (sol && sol.scrollIntoView) sol.scrollIntoView({ block: "nearest", behavior: "smooth" });
        } else if (act === "next") { api.sfx("tap"); next(); }
      };
      el.addEventListener("click", handler);
      next();
    },
    unmount() { if (host && handler) host.removeEventListener("click", handler); host = handler = null; },
    _test: { parseHGVS, subst, describe, mutate, translate, pStr, classifyACMG, genHGVS, itemACMG, genACMG, validDNA }
  };
})();
