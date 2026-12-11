/* study tool: ฝึกอ่านผังเครือญาติ (pedigree) — อิงโน้ต L05 Single gene disorders, L06 (mito), L07 Pedigree analysis (สอนด้วยสไลด์ L05) */
(function () {
  const T = (window.STUDY_TOOLS = window.STUDY_TOOLS || {});
  const MODES = ['AD', 'AR', 'XLD', 'XLR', 'MT', 'Y'];
  const SHORT = { AD: 'AD', AR: 'AR', XLD: 'XLD', XLR: 'XLR', MT: 'Mito', Y: 'Y-linked' };
  const MNAME = { AD: 'Autosomal dominant', AR: 'Autosomal recessive', XLD: 'X-linked dominant', XLR: 'X-linked recessive', MT: 'Mitochondrial', Y: 'Y-linked' };
  const MTH = { AD: 'ยีนเด่นบน autosome', AR: 'ยีนด้อยบน autosome', XLD: 'ยีนเด่นบน X', XLR: 'ยีนด้อยบน X', MT: 'ถ่ายทอดทางแม่', Y: 'บนโครโมโซม Y' };
  const MSRC = { AD: 'L05 P14, P16–P17', AR: 'L05 P26–P27, P34–P35', XLD: 'L05 P49', XLR: 'L05 P41–P42', MT: 'L06 P30', Y: 'L05 P51' };
  const EPS = 1 / 50; // carrier prior of an unaffected married-in person (L05 P38: AR 1/10,000 → carrier 1/50)
  const ROM = ['I', 'II', 'III', 'IV'];

  /* ---------- genetics engine ---------- */
  function genos(m, s) {
    if (m === 'AD' || m === 'AR') return [0, 1, 2];
    if (m === 'XLD' || m === 'XLR') return s === 'F' ? [0, 1, 2] : [0, 1];
    if (m === 'MT') return [0, 1];
    return s === 'M' ? [0, 1] : [0];
  }
  function isAff(m, s, g) {
    if (m === 'AD' || m === 'XLD') return g >= 1;
    if (m === 'AR') return g === 2;
    if (m === 'XLR') return s === 'F' ? g === 2 : g === 1;
    return g === 1;
  }
  const carG = (m, s) => (m === 'AR' || (m === 'XLR' && s === 'F')) ? [1] : null;
  function prior(m, p, g, eps) {
    if (p.fix != null) return g === p.fix ? 1 : 0;
    if (p.aff === true) return g === ((m === 'AR' || (m === 'XLR' && p.sex === 'F')) ? 2 : 1) ? 1 : 0;
    if (isAff(m, p.sex, g)) return 0;
    if (!carG(m, p.sex)) return g === 0 ? 1 : 0;
    const q = p.mi ? eps : 0.5; // generation-I founders: free (1/2); married-in: rare (eps)
    return g === 0 ? 1 - q : g === 1 ? q : 0;
  }
  function trans(m, s, g, gf, gm) {
    if (m === 'AD' || m === 'AR') { const a = gf / 2, b = gm / 2; return g === 0 ? (1 - a) * (1 - b) : g === 1 ? a * (1 - b) + (1 - a) * b : a * b; }
    if (m === 'XLD' || m === 'XLR') { const b = gm / 2; if (s === 'M') return g === 1 ? b : 1 - b; const r = g - gf; return r === 0 ? 1 - b : r === 1 ? b : 0; }
    if (m === 'MT') return g === gm ? 1 : 0;
    return s === 'M' ? (g === gf ? 1 : 0) : (g === 0 ? 1 : 0);
  }
  // P(phenotypes of non-founders | founder phenotypes, mode) — exact sum over all genotype assignments
  function lik(P, m, eps) {
    const n = P.length, kids = P.map(() => []);
    P.forEach((p, i) => { if (p.fa >= 0) { kids[p.fa].push(i); kids[p.mo].push(i); } });
    const dom = P.map(p => genos(m, p.sex).filter(g => (p.aff == null || isAff(m, p.sex, g) === p.aff) && (!p.allow || p.allow.indexOf(g) >= 0)));
    const inner = [], leaf = [];
    P.forEach((p, i) => (kids[i].length ? inner : leaf).push(i));
    const G = new Array(n);
    const w = (i, g) => { const p = P[i]; return p.fa < 0 ? prior(m, p, g, eps) : trans(m, p.sex, g, G[p.fa], G[p.mo]); };
    function rec(k) {
      if (k === inner.length) {
        let r = 1;
        for (const i of leaf) { let s = 0; for (const g of dom[i]) s += w(i, g); r *= s; if (!r) return 0; }
        return r;
      }
      const i = inner[k]; let s = 0;
      for (const g of dom[i]) { const x = w(i, g); if (!x) continue; G[i] = g; s += x * rec(k + 1); }
      return s;
    }
    return rec(0);
  }
  const clone = P => P.map(p => Object.assign({}, p));
  function pCarrier(P, m, i, eps) {
    const Q = clone(P); Q[i].allow = carG(m, P[i].sex) || [-1];
    return lik(Q, m, eps) / lik(P, m, eps);
  }
  // probability that a new child of i (× own spouse, or a hypothetical spouse with fixed genotype) is affected
  function pChild(P, m, i, sp, sex, eps) {
    if (!sex) return (pChild(P, m, i, sp, 'M', eps) + pChild(P, m, i, sp, 'F', eps)) / 2;
    const Q = clone(P); let j = sp.own;
    if (j == null) { Q.push({ sex: P[i].sex === 'M' ? 'F' : 'M', gen: P[i].gen, fa: -1, mo: -1, mi: true, aff: null, fix: sp.fix }); j = Q.length - 1; }
    const fa = P[i].sex === 'M' ? i : j, mo = fa === i ? j : i;
    const base = lik(Q, m, eps);
    Q.push({ sex, gen: P[i].gen + 1, fa, mo, aff: true });
    return lik(Q, m, eps) / base;
  }

  /* ---------- random pedigree structure ---------- */
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const rint = (r, a, b) => a + Math.floor(r() * (b - a + 1));
  const op = s => s === 'M' ? 'F' : 'M';
  function build(r, gens, cons) {
    const P = [], C = [];
    const add = (sex, gen, fa, mo, mi) => { P.push({ sex, gen, fa, mo, mi: !!mi, cp: -1 }); return P.length - 1; };
    const marry = (a, b, c) => { C.push({ a, b, kids: [], cons: !!c }); P[a].cp = P[b].cp = C.length - 1; return C.length - 1; };
    const kid = (ci, sex, gen) => { const c = C[ci], f = P[c.a].sex === 'M' ? c.a : c.b, mo = f === c.a ? c.b : c.a; const i = add(sex, gen, f, mo); c.kids.push(i); return i; };
    const rs = () => r() < 0.5 ? 'M' : 'F';
    const c0 = marry(add('M', 1, -1, -1), add('F', 1, -1, -1));
    const n2 = rint(r, 2, 4), g2 = [];
    for (let k = 0; k < n2; k++) g2.push(kid(c0, rs(), 2));
    const nm = Math.min(n2, rint(r, 2, 3));
    const pick = g2.slice().sort(() => r() - 0.5).slice(0, nm).sort((a, b) => a - b);
    const fams = []; let n3 = 0;
    pick.forEach(p => {
      const ci = marry(p, add(op(P[p].sex), 2, -1, -1, true));
      const nk = Math.max(1, Math.min(rint(r, 1, gens === 4 ? 3 : 4), 9 - n3));
      for (let k = 0; k < nk; k++) kid(ci, rs(), 3);
      n3 += nk; fams.push(ci);
    });
    if (gens === 4) {
      const used = new Set();
      if (cons) {
        const ks = []; for (let k = 0; k + 1 < fams.length; k++) ks.push(k);
        if (!ks.length) return null;
        const k = ks[rint(r, 0, ks.length - 1)];
        const A = C[fams[k]].kids[C[fams[k]].kids.length - 1], B = C[fams[k + 1]].kids[0];
        P[B].sex = op(P[A].sex); P[B].consB = true;
        const ci = marry(A, B, true); used.add(A); used.add(B);
        const nk = rint(r, 2, 3); for (let j = 0; j < nk; j++) kid(ci, rs(), 4);
      }
      const g3 = P.map((p, i) => i).filter(i => P[i].gen === 3 && !P[i].mi && !used.has(i));
      const want = cons ? (r() < 0.4 ? 1 : 0) : rint(r, 1, 2);
      g3.sort(() => r() - 0.5).slice(0, want).sort((a, b) => a - b).forEach(p => {
        const ci = marry(p, add(op(P[p].sex), 3, -1, -1, true));
        const nk = rint(r, 1, 3); for (let j = 0; j < nk; j++) kid(ci, rs(), 4);
      });
    }
    // reorder so every parent precedes its children (generation order)
    const ord = P.map((p, i) => i).sort((a, b) => P[a].gen - P[b].gen || a - b), map = {};
    ord.forEach((o, k) => { map[o] = k; });
    const Q = ord.map(o => { const p = Object.assign({}, P[o]); if (p.fa >= 0) { p.fa = map[p.fa]; p.mo = map[p.mo]; } return p; });
    C.forEach(c => { c.a = map[c.a]; c.b = map[c.b]; c.kids = c.kids.map(k => map[k]); });
    return { P: Q, C };
  }
  function spouseOf(P, C, i) { const c = P[i].cp; if (c < 0) return -1; return C[c].a === i ? C[c].b : C[c].a; }
  function layout(P, C) {
    const kidsU = i => P[i].cp < 0 ? [] : C[P[i].cp].kids.filter(k => !P[k].consB);
    const W = i => { const sp = spouseOf(P, C, i); let s = 0; kidsU(i).forEach(k => { s += W(k); }); return Math.max(sp >= 0 ? 2 : 1, s); };
    function place(i, left) {
      const w = W(i), sp = spouseOf(P, C, i), c = left + w / 2;
      if (sp >= 0) { P[i].x = c - 0.5; P[sp].x = c + 0.5; } else P[i].x = c;
      let cw = 0; const ks = kidsU(i); ks.forEach(k => { cw += W(k); });
      let s = left + (w - cw) / 2; ks.forEach(k => { place(k, s); s += W(k); });
    }
    place(0, 0); return W(0);
  }
  function labelP(P) {
    for (let g = 1; g <= 4; g++) P.map((p, i) => i).filter(i => P[i].gen === g).sort((a, b) => P[a].x - P[b].x).forEach((i, k) => { P[i].label = ROM[g - 1] + '-' + (k + 1); });
  }
  function simulate(P, m, r) {
    const v = r();
    P.forEach((p, i) => {
      let g = 0;
      if (p.fa < 0) {
        if (i === 0) g = m === 'AD' ? (v < 0.5 ? 1 : 0) : m === 'XLD' ? (v < 0.5 ? 1 : 0) : m === 'XLR' ? (v < 0.35 ? 1 : 0) : m === 'MT' ? (v < 0.3 ? 1 : 0) : m === 'Y' ? 1 : (v < 0.2 ? 2 : 1);
        else if (i === 1) g = m === 'AD' ? (v < 0.5 ? 0 : 1) : m === 'XLD' ? (v < 0.5 ? 0 : 1) : m === 'XLR' ? (v < 0.35 ? 0 : 1) : m === 'MT' ? 1 : m === 'Y' ? 0 : (v >= 0.2 && v < 0.4 ? 2 : 1);
        else if (m === 'AR' && r() < 0.08) g = 1;
      } else {
        const gf = P[p.fa].g, gm = P[p.mo].g, bf = r() < gf / 2 ? 1 : 0, bm = r() < gm / 2 ? 1 : 0;
        if (m === 'AD' || m === 'AR') g = bf + bm;
        else if (m === 'XLD' || m === 'XLR') g = p.sex === 'M' ? bm : gf + bm;
        else if (m === 'MT') g = gm;
        else g = p.sex === 'M' ? gf : 0;
      }
      p.g = g; p.aff = isAff(m, p.sex, g);
    });
  }
  // generate a pedigree whose intended mode is uniquely the most likely (every other mode impossible or ≥10× less likely)
  function genPed(mode, r) {
    for (let t = 0; t < 600; t++) {
      const gens = r() < (mode === 'AR' ? 0.65 : 0.5) ? 4 : 3;
      const cons = mode === 'AR' && gens === 4 && r() < 0.75;
      const st = build(r, gens, cons); if (!st) continue;
      const W = layout(st.P, st.C); if (W > 11) continue;
      const P = st.P; simulate(P, mode, r);
      const na = P.filter(p => p.aff).length;
      if (na < (mode === 'AR' ? 2 : 3) || na > P.length * 0.6) continue;
      const L = {}; MODES.forEach(m => { L[m] = lik(P, m, EPS); });
      if (!(L[mode] > 0)) continue;
      if (MODES.some(m => m !== mode && L[m] * 10 > L[mode])) continue;
      labelP(P);
      return { P, C: st.C, W, mode, L };
    }
    return null;
  }

  /* ---------- reasoning ---------- */
  function rules(P, m) {
    const out = [], L = i => P[i].label;
    P.forEach((p, i) => {
      if (p.fa < 0) return;
      const f = p.fa, mo = p.mo, fp = P[f], mp = P[mo];
      if ((m === 'AD' || m === 'XLD') && p.aff && !fp.aff && !mp.aff)
        out.push(['✕', `${L(i)} ป่วย แต่พ่อ ${L(f)} และแม่ ${L(mo)} ปกติทั้งคู่ → ยีนเด่นต้องมีพ่อหรือแม่ป่วย (ผู้ไม่เป็นโรคไม่ถ่ายทอดต่อ)`, [i, f, mo]]);
      if (m === 'AR') {
        if (!p.aff && fp.aff && mp.aff) out.push(['✕', `พ่อ ${L(f)} และแม่ ${L(mo)} ป่วยทั้งคู่ (aa × aa) แต่ลูก ${L(i)} ปกติ`, [f, mo, i]]);
        if (p.aff) [f, mo].forEach(x => { if (!P[x].aff && P[x].mi) out.push(['△', `${L(i)} ป่วย ต้องได้ a จากทั้งพ่อและแม่ → ต้องสมมติว่า ${L(x)} (แต่งเข้ามา ไม่มีประวัติครอบครัว) เป็นพาหะ`, [i, x]]); });
      }
      if (m === 'XLR') {
        if (p.sex === 'F' && p.aff && !fp.aff) out.push(['✕', `ลูกสาว ${L(i)} ป่วย แต่พ่อ ${L(f)} ปกติ → หญิงจะป่วยแบบ XLR ต้องได้ X ผิดปกติจากพ่อ (พ่อต้องป่วย) · ยกเว้นพาหะหญิงที่มีอาการจาก skewed X-inactivation ซึ่งพบน้อย (L05 P43)`, [i, f]]);
        if (p.sex === 'M' && !p.aff && mp.aff) out.push(['✕', `แม่ ${L(mo)} ป่วย (X ผิดปกติทั้ง 2 แท่ง) แต่ลูกชาย ${L(i)} ปกติ → ลูกชายได้ X จากแม่ ต้องป่วยทุกคน`, [mo, i]]);
        if (p.aff && !mp.aff && mp.mi) {
          if (p.sex === 'M' && fp.aff) out.push(['△', `พ่อ ${L(f)} → ลูกชาย ${L(i)} ป่วยทั้งคู่ (ชายสู่ชาย) แต่ลูกชายได้ Y จากพ่อ ได้ X จากแม่ → ต้องสมมติว่าแม่ ${L(mo)} (แต่งเข้ามา) เป็นพาหะ · หลัก P14: เห็นพ่อ→ลูกชาย ตัด X-linked`, [f, i, mo]]);
          else out.push(['△', `${L(i)} ป่วย แต่แม่ ${L(mo)} (แต่งเข้ามา) ปกติ → ต้องสมมติว่าแม่เป็นพาหะ`, [i, mo]]);
        }
      }
      if (m === 'XLD') {
        if (p.sex === 'F' && !p.aff && fp.aff) out.push(['✕', `พ่อ ${L(f)} ป่วย แต่ลูกสาว ${L(i)} ปกติ → XLD พ่อให้ X ผิดปกติแก่ลูกสาวทุกคน`, [f, i]]);
        if (p.sex === 'M' && p.aff && !mp.aff) out.push(['✕', fp.aff ? `พ่อ ${L(f)} → ลูกชาย ${L(i)} ป่วย (ชายสู่ชาย) ขณะที่แม่ ${L(mo)} ปกติ → ลูกชายได้ X จากแม่เท่านั้น จึงไม่ใช่ X-linked` : `ลูกชาย ${L(i)} ป่วย แต่แม่ ${L(mo)} ปกติ → ลูกชายได้ X จากแม่ แม่ต้องป่วย`, [f, i, mo]]);
      }
      if (m === 'MT') {
        if (p.aff && !mp.aff) out.push(['✕', fp.aff ? `${L(i)} ป่วย แม่ ${L(mo)} ปกติ — ดูเหมือนได้จากพ่อ ${L(f)} แต่ผู้ชายไม่ส่ง mtDNA ให้ลูก` : `${L(i)} ป่วย แต่แม่ ${L(mo)} ปกติ → mtDNA มาจากแม่เท่านั้น`, [i, mo, f]]);
        if (!p.aff && mp.aff) out.push(['✕', `แม่ ${L(mo)} ป่วย แต่ลูก ${L(i)} ปกติ → แม่ส่ง mtDNA ให้ลูกทุกคน (ถ้าสมมติว่าไม่มี heteroplasmy/threshold effect ซึ่งทำให้ลูกบางคนอาการน้อยหรือไม่มีอาการได้, L06 P28–P29)`, [mo, i]]);
      }
      if (m === 'Y') {
        if (p.sex === 'M' && p.aff && !fp.aff) out.push(['✕', `${L(i)} ป่วย แต่พ่อ ${L(f)} ปกติ → Y ต้องมาจากพ่อ`, [i, f]]);
        if (p.sex === 'M' && !p.aff && fp.aff) out.push(['✕', `พ่อ ${L(f)} ป่วย แต่ลูกชาย ${L(i)} ปกติ → พ่อส่ง Y ให้ลูกชายทุกคน`, [f, i]]);
      }
    });
    if (m === 'Y') { const fem = P.findIndex(p => p.aff && p.sex === 'F'); if (fem >= 0) out.unshift(['✕', `มีผู้หญิงป่วย (${L(fem)}) → Y-linked เป็นได้เฉพาะชาย`, [fem]]); }
    return out;
  }
  function facts(P, C) {
    const L = i => P[i].label, idx = P.map((p, i) => i);
    const gens = [...new Set(P.map(p => p.gen))].sort();
    const affG = gens.filter(g => P.some(p => p.gen === g && p.aff));
    const am = idx.filter(i => P[i].aff && P[i].sex === 'M'), af = idx.filter(i => P[i].aff && P[i].sex === 'F');
    const m2m = idx.filter(i => P[i].fa >= 0 && P[i].sex === 'M' && P[i].aff && P[P[i].fa].aff);
    const cons = C.find(c => c.cons);
    const affNF = idx.filter(i => P[i].fa >= 0 && P[i].aff);
    const viaMom = affNF.length > 0 && affNF.every(i => P[P[i].mo].aff);
    return { gens, affG, am, af, m2m, cons, viaMom, L };
  }
  function support(P, C, m) {
    const F = facts(P, C), L = F.L, idx = P.map((p, i) => i), hl = new Set(); const t = [];
    const kidsOf = i => idx.filter(j => P[j].fa === i || P[j].mo === i);
    if (m === 'AD') {
      if (F.m2m.length) { t.push('มีพ่อ→ลูกชาย: ' + F.m2m.map(i => L(P[i].fa) + '→' + L(i)).join(', ') + ' (จุดชี้ขาด AD, P16)'); F.m2m.forEach(i => { hl.add(i); hl.add(P[i].fa); }); }
      t.push(F.affG.length === F.gens.length ? 'พบผู้ป่วยทุกรุ่น (แนวตั้ง)' : 'ผู้ป่วยทุกคนมีพ่อหรือแม่ป่วย');
      t.push(`ชายป่วย ${F.am.length} · หญิงป่วย ${F.af.length} คน`);
      if (!hl.size) idx.filter(i => P[i].aff).forEach(i => hl.add(i));
    } else if (m === 'AR') {
      const x = idx.filter(i => P[i].fa >= 0 && P[i].aff && !P[P[i].fa].aff && !P[P[i].mo].aff);
      if (x.length) { t.push('ผู้ป่วยที่พ่อแม่ปกติ: ' + x.map(L).join(', ') + ' → พ่อแม่เป็นพาหะ (ข้ามรุ่น/แนวนอน)'); x.forEach(i => hl.add(i)); }
      if (F.cons) { t.push(`พ่อแม่เป็นญาติกัน (เส้นคู่ ${L(F.cons.a)} = ${L(F.cons.b)}) → เพิ่มน้ำหนัก recessive (P26, P61)`); hl.add(F.cons.a); hl.add(F.cons.b); }
      t.push(`ชายป่วย ${F.am.length} · หญิงป่วย ${F.af.length} คน`);
    } else if (m === 'XLR') {
      t.push(`ผู้ป่วยเป็นชาย ${F.am.length} คน${F.af.length ? ' หญิง ' + F.af.length + ' คน' : ' ไม่มีหญิงป่วย'}`);
      const x = F.am.filter(i => P[i].fa >= 0 && !P[P[i].mo].aff);
      if (x.length) { t.push('ชายป่วยได้รับผ่านแม่ที่ปกติ (พาหะ): ' + x.map(i => L(P[i].mo) + '→' + L(i)).join(', ')); x.forEach(i => { hl.add(i); hl.add(P[i].mo); }); }
      t.push(F.m2m.length ? '' : 'ไม่มีพ่อ→ลูกชาย');
    } else if (m === 'XLD') {
      F.am.forEach(i => { const ks = kidsOf(i); if (!ks.length) return; const d = ks.filter(k => P[k].sex === 'F'), s = ks.filter(k => P[k].sex === 'M');
        t.push(`ชายป่วย ${L(i)}: ลูกสาว ${d.length ? d.map(L).join(', ') + ' ป่วยทุกคน' : '-'} · ลูกชาย ${s.length ? s.map(L).join(', ') + ' ปกติทุกคน' : '-'}`); hl.add(i); ks.forEach(k => hl.add(k)); });
      t.push(`หญิงป่วย ${F.af.length} > ชายป่วย ${F.am.length}`);
    } else if (m === 'MT') {
      idx.filter(i => P[i].aff && kidsOf(i).length).forEach(i => { const ks = kidsOf(i);
        t.push(P[i].sex === 'F' ? `แม่ป่วย ${L(i)} → ลูกทุกคนป่วย (${ks.map(L).join(', ')})` : `พ่อป่วย ${L(i)} → ลูกปกติทั้งหมด (${ks.map(L).join(', ')})`); hl.add(i); ks.forEach(k => hl.add(k)); });
    } else {
      t.push('ผู้ป่วยเป็นชายทั้งหมด');
      F.am.forEach(i => { const s = kidsOf(i).filter(k => P[k].sex === 'M'); if (s.length) { t.push(`พ่อป่วย ${L(i)} → ลูกชายป่วยทุกคน (${s.map(L).join(', ')})`); hl.add(i); s.forEach(k => hl.add(k)); } });
    }
    return { text: t.filter(Boolean), hl: [...hl] };
  }
  function analyze(ped) {
    const { P, C, mode } = ped, res = {}, best = mode;
    const Lb = lik(P, best, EPS);
    MODES.forEach(m => {
      const L = ped.L[m], L0 = lik(P, m, 0), rl = rules(P, m);
      const o = { L, L0, mark: '', text: '', hl: [], hl2: [] };
      if (m === best) {
        const sp = support(P, C, m); o.mark = '✓'; o.text = sp.text.join(' · '); o.hl2 = sp.hl;
        if (L0 === 0) { const k = Math.round(Math.log10(lik(P, m, 1e-3) / lik(P, m, 1e-4))); o.text += ` · (ต้องมีพาหะแต่งเข้ามา ${k} คน แต่ทุกแบบอื่นแย่กว่า)`; }
      } else if (L === 0) {
        const w = rl.find(x => x[0] === '✕') || rl[0];
        o.mark = '✕'; o.text = w ? w[1] : 'ไล่ genotype ทุกแบบแล้ว อธิบายผังนี้ไม่ได้'; o.hl = w ? w[2] : [];
      } else if (L0 === 0) {
        const k = Math.round(Math.log10(lik(P, m, 1e-3) / lik(P, m, 1e-4)));
        const w = rl.find(x => x[0] === '△');
        o.mark = '△'; o.text = (w ? w[1] : 'ต้องสมมติว่ามีคนแต่งเข้ามาเป็นพาหะ') + ` — รวมต้องมีพาหะแต่งเข้ามา ${k} คน (ไม่มีประวัติครอบครัว จึงไม่น่าเป็น)`;
        o.hl = w ? w[2] : [];
      } else {
        const ratio = Lb / L, sp = support(P, C, best);
        o.mark = '↓'; o.text = `ไม่ขัดกฎข้อใด (แยกไม่ได้เด็ดขาด เหมือนเฉลยข้อ 3/5) แต่ต้องอาศัยความบังเอิญ — ผังแบบนี้เกิดได้น้อยกว่า ${MNAME[best]} ราว ${ratio >= 100 ? Math.round(ratio / 10) * 10 : Math.round(ratio)} เท่า: ${sp.text[0] || ''}`;
        o.hl2 = sp.hl;
      }
      res[m] = o;
    });
    return res;
  }

  /* ---------- probability questions ---------- */
  function fr(n, d) { return { v: n / d, s: n === 0 ? '0' : d === 1 ? String(n) : n + '/' + d }; }
  const TRAP = { '2/3': ['1/2', '1/4', '1'], '1/6': ['1/8', '1/4', '1/3'], '1/2': ['1/4', '1', '0'], '1': ['1/2', '2/3', '3/4'], '0': ['1/2', '1/4', '1'], '1/4': ['1/2', '1/8', '1/3'], '1/3': ['1/2', '1/4', '1/9'], '1/5': ['1/2', '1/4', '1/9'], '1/9': ['1/2', '1/8', '1/3'], '3/4': ['1/2', '1/4', '1'], '1/8': ['1/4', '1/2', '1/16'], '1/17': ['1/2', '1/4', '1/9'] };
  const val = s => { const a = s.split('/'); return a.length > 1 ? a[0] / a[1] : +a[0]; };
  function probCands(ped) {
    const { P, C, mode: m } = ped, L = i => P[i].label, idx = P.map((p, i) => i), out = [];
    const kidsOf = i => idx.filter(j => P[j].fa === i || P[j].mo === i);
    const sibs = i => P[i].fa < 0 ? [] : idx.filter(j => j !== i && P[j].fa === P[i].fa && P[j].mo === P[i].mo);
    const sp = i => spouseOf(P, C, i);
    const spWord = (i, aff) => sp(i) >= 0 ? `กับคู่ครองเดิม ${L(sp(i))}` : `กับคู่ครอง${aff || 'ที่ปกติและไม่มีประวัติครอบครัว'}`;
    const spArg = (i, fix) => sp(i) >= 0 ? { own: sp(i) } : { fix };
    const add = (q, ans, steps, hl, calc) => out.push({ q, ans, steps, hl, calc });
    if (m === 'AR') {
      idx.filter(i => P[i].fa >= 0 && !P[i].aff && !P[P[i].fa].aff && !P[P[i].mo].aff).forEach(i => {
        const s = sibs(i).filter(j => P[j].aff); if (!s.length) return;
        const f = P[i].fa, mo = P[i].mo;
        const st = [`${L(s[0])} ป่วย (aa) แต่พ่อ ${L(f)} และแม่ ${L(mo)} ปกติ → ทั้งคู่เป็นพาหะ (Aa) แน่นอน`, 'Aa × Aa → AA : Aa : aa = 1 : 2 : 1 (P27)', `${L(i)} ไม่ป่วย → ตัด aa ออก เหลือ AA, Aa, Aa`, `โอกาสเป็นพาหะ = 2/3 — ไม่ใช่ 1/2 (P34)`];
        add(`โอกาสที่ ${L(i)} เป็นพาหะ (carrier) เท่าไร?`, fr(2, 3), st, [i, s[0], f, mo], () => pCarrier(P, m, i, 0));
        if (sp(i) < 0) add(`ถ้า ${L(i)} แต่งงานกับคนที่ตรวจแล้วว่าเป็นพาหะแน่นอน โอกาสที่ลูกคนแรกจะเป็นโรคเท่าไร?`, fr(1, 6),
          st.slice(0, 3).concat([`${L(i)} เป็นพาหะ 2/3 · คู่ครองเป็นพาหะ 1`, 'ถ้าพาหะทั้งคู่ ลูกเป็นโรค 1/4', 'รวม = 2/3 × 1 × 1/4 = 1/6 (ถ้าใช้ 1/2 จะได้ 1/8 = ตัวลวง, P35)']), [i, s[0], f, mo], () => pChild(P, m, i, { fix: 1 }, null, 0));
      });
      idx.filter(i => !P[i].aff && P[i].fa >= 0 && (P[P[i].fa].aff || P[P[i].mo].aff)).forEach(i => {
        const a = P[P[i].fa].aff ? P[i].fa : P[i].mo;
        add(`โอกาสที่ ${L(i)} เป็นพาหะเท่าไร?`, fr(1, 1), [`${L(a)} ป่วย = aa → ส่งอัลลีล a ให้ลูกทุกคน`, `${L(i)} ไม่ป่วย จึงต้องเป็น Aa`, 'เป็นพาหะแน่นอน (obligate carrier) = 1'], [i, a], () => pCarrier(P, m, i, 0));
      });
      C.forEach(c => {
        if (P[c.a].aff || P[c.b].aff) return; const ak = c.kids.filter(k => P[k].aff); if (!ak.length) return;
        add(`ถ้า ${L(c.a)} × ${L(c.b)} มีลูกอีกคน โอกาสที่ลูกคนนี้จะเป็นโรคเท่าไร?`, fr(1, 4), [`มีลูก ${L(ak[0])} ป่วย ทั้งที่พ่อแม่ปกติ → ทั้งคู่เป็นพาหะ (Aa) แน่นอน${c.cons ? ' (คู่นี้เป็นญาติกัน — เส้นคู่)' : ''}`, 'Aa × Aa → aa = 1/4', 'ความเสี่ยงคิดใหม่ทุกการตั้งครรภ์ ไม่ขึ้นกับลูกคนก่อน (P17, P62) = 1/4'], [c.a, c.b, ak[0]], () => pChild(P, m, c.a, { own: c.b }, null, 0));
      });
    } else if (m === 'AD') {
      idx.filter(i => P[i].aff && !P[i].mi && (P[i].fa < 0 || !P[P[i].fa].aff || !P[P[i].mo].aff)).forEach(i => {
        const s = sp(i); if (s >= 0 && P[s].aff) return;
        const why = P[i].fa < 0 ? `${L(i)} ป่วย (คิดเป็น Aa ตามปกติของ AD)` : `${L(i)} ป่วย และมี${!P[P[i].fa].aff ? 'พ่อ ' + L(P[i].fa) : 'แม่ ' + L(P[i].mo)} ปกติ (aa) → ${L(i)} เป็น Aa`;
        add(`ถ้า ${L(i)} มีลูกอีกคน${spWord(i)} โอกาสที่ลูกจะเป็นโรคเท่าไร?`, fr(1, 2), [why, 'คู่ครองปกติ = aa', 'Aa × aa → Aa : aa = 1 : 1', 'ลูกเป็นโรค 1/2 ทุกครั้งที่ตั้งครรภ์ (P17)'], [i], () => pChild(P, m, i, spArg(i, 0), null, 0));
      });
      idx.filter(i => !P[i].aff && P[i].fa >= 0 && (P[P[i].fa].aff || P[P[i].mo].aff)).forEach(i => {
        add(`${L(i)} ไม่ป่วย แต่มีพ่อหรือแม่ป่วย — ถ้า ${L(i)} มีลูก${spWord(i)} โอกาสที่ลูกจะเป็นโรคเท่าไร?`, fr(0, 1), [`AD (penetrance สมบูรณ์): ${L(i)} ไม่ป่วย = aa`, 'ผู้ที่ไม่เป็นโรคจะไม่ถ่ายทอดต่อ (P16)', 'aa × aa → ลูกเป็นโรค 0'], [i], () => pChild(P, m, i, spArg(i, 0), null, 0));
      });
    } else if (m === 'XLR') {
      const oblig = i => P[i].sex === 'F' && !P[i].aff && ((P[i].fa >= 0 && P[P[i].fa].aff) || kidsOf(i).some(k => P[k].aff && P[k].sex === 'M'));
      idx.filter(i => P[i].sex === 'F' && !P[i].aff && P[i].fa >= 0 && P[P[i].fa].aff).forEach(i => {
        add(`โอกาสที่ ${L(i)} เป็นพาหะเท่าไร?`, fr(1, 1), [`พ่อ ${L(P[i].fa)} ป่วย (XᵃY) → ส่ง X ผิดปกติให้ลูกสาวทุกคน`, `${L(i)} ไม่ป่วย จึงเป็นพาหะ (obligate carrier) = 1 (P41)`], [i, P[i].fa], () => pCarrier(P, m, i, 0));
      });
      idx.filter(oblig).forEach(i => {
        const why = P[i].fa >= 0 && P[P[i].fa].aff ? `${L(i)} เป็นลูกสาวของชายป่วย ${L(P[i].fa)} → พาหะแน่นอน` : `${L(i)} ปกติแต่มีลูกชายป่วย → พาหะแน่นอน`;
        add(`ถ้า ${L(i)} ตั้งครรภ์ลูกชาย${spWord(i, 'ชายปกติ')} โอกาสที่ลูกชายจะเป็นโรคเท่าไร?`, fr(1, 2), [why, 'พาหะ × ชายปกติ → ลูกชายได้ X จากแม่ 1 ใน 2 แท่ง', 'ลูกชายเป็นโรค 1/2 · ลูกสาวเป็นพาหะ 1/2 ไม่เป็นโรค (P42)'], [i], () => pChild(P, m, i, spArg(i, 0), 'M', 0));
      });
      idx.filter(i => P[i].sex === 'F' && !P[i].aff && P[i].fa >= 0 && !P[P[i].fa].aff && oblig(P[i].mo) && !kidsOf(i).some(k => P[k].aff)).forEach(i => {
        const mo = P[i].mo, n = kidsOf(i).filter(k => P[k].sex === 'M').length;
        const st0 = `แม่ ${L(mo)} เป็นพาหะแน่นอน · พ่อ ${L(P[i].fa)} ปกติ → ${L(i)} ได้ X ผิดปกติจากแม่ 1/2 (prior)`;
        if (n === 0) {
          add(`โอกาสที่ ${L(i)} เป็นพาหะเท่าไร?`, fr(1, 2), [st0, 'ยังไม่มีลูกชายมาปรับความเสี่ยง → 1/2'], [i, mo], () => pCarrier(P, m, i, 0));
          add(`ถ้า ${L(i)} ตั้งครรภ์ลูกชาย${spWord(i, 'ชายปกติ')} โอกาสที่ลูกชายจะเป็นโรคเท่าไร?`, fr(1, 4), [st0, 'ถ้าเป็นพาหะ ลูกชายเป็นโรค 1/2', 'รวม = 1/2 × 1/2 = 1/4'], [i, mo], () => pChild(P, m, i, spArg(i, 0), 'M', 0));
        } else if (n <= 3) {
          const d = 1 + Math.pow(2, n);
          add(`${L(i)} มีลูกชายปกติ ${n} คน — โอกาสที่ ${L(i)} เป็นพาหะเท่าไร? (ใช้ Bayes)`, fr(1, d), [st0, `Conditional: ถ้าเป็นพาหะ ลูกชายปกติ ${n} คน = (1/2)^${n} = 1/${Math.pow(2, n)} · ถ้าไม่เป็นพาหะ = 1`, `Joint: 1/2 × 1/${Math.pow(2, n)} = 1/${Math.pow(2, n + 1)} เทียบกับ 1/2`, `Posterior = (1/${Math.pow(2, n + 1)}) ÷ (1/${Math.pow(2, n + 1)} + 1/2) = 1/${d} (แบบเดียวกับ DMD P66)`], [i, mo].concat(kidsOf(i).filter(k => P[k].sex === 'M')), () => pCarrier(P, m, i, 0));
        }
      });
    } else if (m === 'XLD') {
      idx.filter(i => P[i].aff && P[i].sex === 'M').forEach(i => {
        add(`ถ้า ${L(i)} มีลูกสาวอีกคน${spWord(i)} โอกาสที่ลูกสาวจะเป็นโรคเท่าไร?`, fr(1, 1), [`${L(i)} ป่วย (XᴬY) · คู่ครองปกติ (XᵃXᵃ)`, 'ลูกสาวทุกคนได้ Xᴬ จากพ่อ → เป็นโรค 100% (P49)'], [i], () => pChild(P, m, i, spArg(i, 0), 'F', 0));
        add(`ถ้า ${L(i)} มีลูกชายอีกคน${spWord(i)} โอกาสที่ลูกชายจะเป็นโรคเท่าไร?`, fr(0, 1), [`${L(i)} ป่วย (XᴬY) · คู่ครองปกติ`, 'ลูกชายได้ Y จากพ่อ และ Xᵃ จากแม่ → 0% (P49)'], [i], () => pChild(P, m, i, spArg(i, 0), 'M', 0));
      });
      idx.filter(i => P[i].aff && P[i].sex === 'F' && !P[i].mi && (P[i].fa < 0 || !P[P[i].fa].aff || !P[P[i].mo].aff)).forEach(i => {
        add(`ถ้า ${L(i)} มีลูกชายอีกคน${spWord(i)} โอกาสที่ลูกจะเป็นโรคเท่าไร?`, fr(1, 2), [`${L(i)} ป่วยและ${P[i].fa < 0 ? 'เป็นคนรุ่นแรก' : 'มีพ่อหรือแม่ปกติ'} → XᴬXᵃ`, 'แม่ที่ป่วย → ลูกทุกคนเสี่ยง 1/2 ไม่ว่าเพศใด (P49)'], [i], () => pChild(P, m, i, spArg(i, 0), 'M', 0));
      });
    } else if (m === 'MT') {
      idx.filter(i => P[i].aff).forEach(i => {
        if (P[i].sex === 'F') add(`ถ้า ${L(i)} มีลูกอีกคน โอกาสที่ลูกจะได้รับ mtDNA ที่ผิดปกติเท่าไร?`, fr(1, 1), [`${L(i)} เป็นแม่ → mtDNA ของตัวอ่อนมาจากไข่`, 'แม่ส่งต่อให้ลูกทุกคนทั้งชายและหญิง (L06 P30) · ความรุนแรงอาจต่างกันจาก heteroplasmy'], [i], () => pChild(P, m, i, spArg(i, 0), null, 0));
        else add(`ถ้า ${L(i)} มีลูกอีกคน${spWord(i)} โอกาสที่ลูกจะเป็นโรคเท่าไร?`, fr(0, 1), [`${L(i)} เป็นผู้ชาย → ไมโทคอนเดรียในตัวอ่อนมาจากไข่ ไม่ใช่อสุจิ`, 'พ่อที่เป็นโรคไม่ส่งต่อให้ใครเลย (L06 P30) = 0'], [i], () => pChild(P, m, i, spArg(i, 0), null, 0));
      });
    } else {
      idx.filter(i => P[i].aff).forEach(i => {
        add(`ถ้า ${L(i)} มีลูกชายอีกคน โอกาสที่ลูกชายจะเป็นโรคเท่าไร?`, fr(1, 1), [`Y-linked: พ่อส่ง Y ให้ลูกชายทุกคน (P51)`, '= 1'], [i], () => pChild(P, m, i, spArg(i, 0), 'M', 0));
        add(`ถ้า ${L(i)} มีลูกสาวอีกคน โอกาสที่ลูกสาวจะเป็นโรคเท่าไร?`, fr(0, 1), ['Y-linked: ลูกสาวไม่ได้รับ Y — ผู้หญิงไม่เป็นและไม่เป็นพาหะ (P51)', '= 0'], [i], () => pChild(P, m, i, spArg(i, 0), 'F', 0));
      });
    }
    return out;
  }
  function verifyCand(c) { const v = c.calc(); return isFinite(v) && Math.abs(v - c.ans.v) < 1e-9; }
  function probOpts(ans) {
    const t = (TRAP[ans] || ['0', '1/4', '1/2', '1']).filter(x => x !== ans);
    const o = [ans].concat(t.slice(0, 3));
    ['0', '1/4', '1/2', '1', '2/3'].forEach(x => { if (o.length < 4 && o.indexOf(x) < 0) o.push(x); });
    return o.sort((a, b) => val(a) - val(b));
  }
  function obligCarriers(ped) {
    const { P, mode: m } = ped, s = new Set(); if (m !== 'AR' && m !== 'XLR') return s;
    const base = lik(P, m, EPS);
    P.forEach((p, i) => { if (p.aff || !carG(m, p.sex)) return; const Q = clone(P); Q[i].allow = [1]; if (lik(Q, m, EPS) / base > 0.9999) s.add(i); });
    return s;
  }

  /* ---------- drawing ---------- */
  function svg(ped, hl, hl2, dots) {
    const { P, C } = ped, S = 54, R = 14, H = 88, ML = 40, MT = 22;
    const gmax = Math.max.apply(null, P.map(p => p.gen));
    const X = p => ML + p.x * S, Y = p => MT + R + (p.gen - 1) * H;
    const Wp = Math.round(ML + Math.max.apply(null, P.map(p => p.x)) * S + R + 22), Hp = MT + (gmax - 1) * H + 2 * R + 26;
    let s = `<svg class="pg-svg" viewBox="0 0 ${Wp} ${Hp}" style="max-width:${Wp * 1.15}px" role="img" aria-label="ผังเครือญาติ">`;
    for (let g = 1; g <= gmax; g++) s += `<text class="pg-rom" x="6" y="${MT + R + (g - 1) * H + 5}">${ROM[g - 1]}</text>`;
    C.forEach(c => {
      let a = P[c.a], b = P[c.b]; if (a.x > b.x) { const t = a; a = b; b = t; }
      const y = Y(a);
      if (c.cons) s += `<line class="pg-ln" x1="${X(a) + R}" y1="${y - 3}" x2="${X(b) - R}" y2="${y - 3}"/><line class="pg-ln" x1="${X(a) + R}" y1="${y + 3}" x2="${X(b) - R}" y2="${y + 3}"/>`;
      else s += `<line class="pg-ln" x1="${X(a) + R}" y1="${y}" x2="${X(b) - R}" y2="${y}"/>`;
      if (!c.kids.length) return;
      const mid = (X(a) + X(b)) / 2, by = y + H / 2, xs = c.kids.map(k => X(P[k]));
      s += `<line class="pg-ln" x1="${mid}" y1="${y + (c.cons ? 3 : 0)}" x2="${mid}" y2="${by}"/>`;
      s += `<line class="pg-ln" x1="${Math.min(mid, ...xs)}" y1="${by}" x2="${Math.max(mid, ...xs)}" y2="${by}"/>`;
      c.kids.forEach(k => { s += `<line class="pg-ln" x1="${X(P[k])}" y1="${by}" x2="${X(P[k])}" y2="${Y(P[k]) - R}"/>`; });
    });
    P.forEach((p, i) => {
      const x = X(p), y = Y(p), cls = 'pg-sym' + (p.aff ? ' aff' : '');
      if (hl.has(i)) s += `<circle class="pg-hl" cx="${x}" cy="${y}" r="${R + 6}"/>`;
      else if (hl2.has(i)) s += `<circle class="pg-hl2" cx="${x}" cy="${y}" r="${R + 6}"/>`;
      s += p.sex === 'M' ? `<rect class="${cls}" x="${x - R}" y="${y - R}" width="${2 * R}" height="${2 * R}"/>` : `<circle class="${cls}" cx="${x}" cy="${y}" r="${R}"/>`;
      if (dots && dots.has(i)) s += `<circle class="pg-dot" cx="${x}" cy="${y}" r="4.5"/>`;
      s += `<text class="pg-num" x="${x}" y="${y + R + 19}">${p.label.split('-')[1]}</text>`;
    });
    return s + '</svg>';
  }

  /* ---------- UI ---------- */
  const CSS = `.st-pedigree{display:flex;flex-direction:column;gap:12px}
.st-pedigree .pg-top{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between}
.st-pedigree .pg-chips{display:flex;gap:6px;flex-wrap:wrap}
.st-pedigree .pg-chips .chip{min-height:40px;padding:0 14px}
.st-pedigree .pg-q{font-weight:600;line-height:1.5;margin:0 0 6px}
.st-pedigree .pg-wrap{overflow-x:auto;margin:6px -4px;padding:2px}
.st-pedigree .pg-svg{display:block;width:100%;min-width:300px;height:auto;margin:0 auto}
.st-pedigree .pg-ln{stroke:var(--ink);stroke-width:1.6;fill:none}
.st-pedigree .pg-sym{fill:var(--paper);stroke:var(--ink);stroke-width:1.8}
.st-pedigree .pg-sym.aff{fill:var(--ink)}
.st-pedigree .pg-dot{fill:var(--ink)}
.st-pedigree .pg-num{font-size:12px;fill:var(--mut);text-anchor:middle;font-family:inherit}
.st-pedigree .pg-rom{font-size:14px;font-weight:700;fill:var(--ink);font-family:inherit}
.st-pedigree .pg-hl{fill:var(--shu-soft);stroke:var(--shu);stroke-width:3;stroke-dasharray:5 3}
.st-pedigree .pg-hl2{fill:var(--pine-soft);stroke:var(--pine);stroke-width:3}
.st-pedigree .pg-leg{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:12px;color:var(--mut);align-items:center}
.st-pedigree .pg-leg svg{vertical-align:middle}
.st-pedigree .pg-opts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:10px}
.st-pedigree .pg-opts.p4{grid-template-columns:repeat(4,minmax(0,1fr))}
.st-pedigree .pg-opt{min-height:48px;text-align:left;display:flex;flex-direction:column;justify-content:center;gap:1px;line-height:1.25}
.st-pedigree .pg-opts.p4 .pg-opt{text-align:center;align-items:center;font-size:18px;font-weight:700}
.st-pedigree .pg-opt small{font-weight:400;color:var(--mut);font-size:11.5px}
.st-pedigree .pg-opt.ok{border-color:var(--pine);background:var(--pine-soft)}
.st-pedigree .pg-opt.bad{border-color:var(--shu);background:var(--shu-soft)}
.st-pedigree .pg-res{font-weight:700;margin:4px 0 8px}
.st-pedigree .pg-res.ok{color:var(--pine)}.st-pedigree .pg-res.bad{color:var(--shu)}
.st-pedigree .pg-row{display:flex;gap:8px;align-items:flex-start;padding:8px 0;border-top:1px solid var(--line)}
.st-pedigree .pg-mk{flex:0 0 28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:700;background:var(--sub)}
.st-pedigree .pg-mk.m-ok{background:var(--pine-soft);color:var(--pine)}
.st-pedigree .pg-mk.m-x{background:var(--shu-soft);color:var(--shu)}
.st-pedigree .pg-row .pg-tx{flex:1;font-size:13.5px;line-height:1.5}
.st-pedigree .pg-row .btn{flex:0 0 auto;min-height:40px}
.st-pedigree .pg-row.on{background:var(--ai-soft);border-radius:8px}
.st-pedigree ol.pg-steps{margin:6px 0;padding-left:22px;line-height:1.6;font-size:14px}
.st-pedigree .pg-h{font-weight:700;margin:12px 0 4px;font-size:14px}
.st-pedigree ul.pg-5{margin:4px 0;padding-left:20px;font-size:13px;line-height:1.55}
.st-pedigree .pg-next{min-height:44px;width:100%;margin-top:12px}
@media(min-width:700px){.st-pedigree .pg-opts{grid-template-columns:repeat(3,minmax(0,1fr))}}`;

  let handler = null, host = null;
  T['pedigree'] = {
    title: 'ฝึกอ่านผังเครือญาติ',
    sub: 'สุ่มผัง pedigree 3–4 รุ่น · ทายรูปแบบการถ่ายทอด + คำนวณโอกาส',
    lec: ['L05', 'L06', 'L07'],
    icon: '🧬',
    _test: { lik, analyze, rules, genPed, probCands, verifyCand, pCarrier, pChild, layout, labelP, obligCarriers, MODES, EPS, mulberry },
    mount(el, api) {
      if (!document.getElementById('st-pedigree')) { const st = document.createElement('style'); st.id = 'st-pedigree'; st.textContent = CSS; document.head.appendChild(st); }
      const esc = api.esc || (s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
      const sfx = n => { try { api.sfx && api.sfx(n); } catch (e) { /* no-op */ } };
      const rng = mulberry(window.__PED_SEED || (Date.now() % 1e9));
      const S = { task: window.__PED_TASK || api.load('task') || 'mix', stats: api.load('stats') || { n: 0, ok: 0, streak: 0, best: 0 }, q: null, pick: null, an: null, sel: null, dots: null };
      const W8 = { AD: 3, AR: 3, XLR: 3, XLD: 2, MT: 2, Y: 1 };
      function pickMode() { let t = 0; for (const m of MODES) t += W8[m]; let x = rng() * t; for (const m of MODES) { x -= W8[m]; if (x < 0) return m; } return 'AD'; }
      function makeQ() {
        const kind = S.task === 'mix' ? (rng() < 0.5 ? 'mode' : 'prob') : S.task;
        for (let k = 0; k < 40; k++) {
          const ped = genPed(pickMode(), rng); if (!ped) continue;
          if (kind === 'mode') return { kind, ped, opts: MODES.slice() };
          const cs = probCands(ped).filter(verifyCand); if (!cs.length) continue;
          const c = cs[Math.floor(rng() * cs.length)];
          return { kind, ped, c, opts: probOpts(c.ans.s) };
        }
        return null;
      }
      function next() { S.q = makeQ(); S.pick = null; S.an = null; S.sel = null; S.dots = null; draw(); }
      function answer(k) {
        if (S.pick != null || !S.q) return;
        S.pick = k; const q = S.q;
        const right = q.kind === 'mode' ? q.opts[k] === q.ped.mode : q.opts[k] === q.c.ans.s;
        const st = S.stats; st.n++; if (right) { st.ok++; st.streak++; st.best = Math.max(st.best, st.streak); } else st.streak = 0;
        api.save('stats', st); sfx(right ? 'ok' : 'bad');
        S.dots = obligCarriers(q.ped);
        if (q.kind === 'mode') { S.an = analyze(q.ped); const firstX = MODES.find(m => m !== q.ped.mode && S.an[m].hl.length); S.sel = q.opts[k] !== q.ped.mode && S.an[q.opts[k]] ? q.opts[k] : (firstX || q.ped.mode); }
        draw();
      }
      function hlSets() {
        const a = new Set(), b = new Set(), q = S.q;
        if (S.pick == null) return [a, b];
        if (q.kind === 'prob') { q.c.hl.forEach(i => b.add(i)); return [a, b]; }
        const o = S.an[S.sel]; if (o) { o.hl.forEach(i => a.add(i)); o.hl2.forEach(i => b.add(i)); }
        return [a, b];
      }
      function legend() {
        const box = (f) => `<svg width="16" height="16" viewBox="0 0 16 16"><rect x="2" y="2" width="12" height="12" class="pg-sym${f ? ' aff' : ''}"/></svg>`;
        const cir = (f) => `<svg width="16" height="16" viewBox="0 0 16 16"><circle cx="8" cy="8" r="6" class="pg-sym${f ? ' aff' : ''}"/></svg>`;
        let s = `<div class="pg-leg"><span>${box()} ชาย</span><span>${cir()} หญิง</span><span>${box(1)}${cir(1)} ป่วย</span><span><svg width="26" height="16" viewBox="0 0 26 16"><line x1="1" y1="5" x2="25" y2="5" class="pg-ln"/><line x1="1" y1="11" x2="25" y2="11" class="pg-ln"/></svg> แต่งงานในเครือญาติ</span>`;
        if (S.pick != null && S.dots && S.dots.size) s += `<span><svg width="16" height="16" viewBox="0 0 16 16"><circle cx="8" cy="8" r="6" class="pg-sym"/><circle cx="8" cy="8" r="2.5" class="pg-dot"/></svg> พาหะแน่นอน (obligate carrier)</span>`;
        if (S.pick != null && S.q.kind === 'prob') s += `<span><svg width="16" height="16" viewBox="0 0 16 16"><circle cx="8" cy="8" r="6" class="pg-hl2"/></svg> คนที่ใช้คำนวณ</span>`;
        else if (S.pick != null) s += `<span><svg width="16" height="16" viewBox="0 0 16 16"><circle cx="8" cy="8" r="6" class="pg-hl"/></svg> คนที่ใช้ตัดตัวเลือก</span><span><svg width="16" height="16" viewBox="0 0 16 16"><circle cx="8" cy="8" r="6" class="pg-hl2"/></svg> หลักฐานสนับสนุน</span>`;
        return s + '</div>';
      }
      function fiveHtml(ped) {
        const F = facts(ped.P, ped.C), L = F.L;
        const li = [
          `1) ผู้ป่วยทุกรุ่นไหม? → ${F.affG.length === F.gens.length ? 'ใช่ (คิดถึง dominant)' : 'ไม่ — พบในรุ่น ' + F.affG.map(g => ROM[g - 1]).join(', ')}`,
          `2) ชาย:หญิงที่ป่วย = ${F.am.length}:${F.af.length}`,
          `3) พ่อ→ลูกชาย? → ${F.m2m.length ? 'มี (' + F.m2m.map(i => L(ped.P[i].fa) + '→' + L(i)).join(', ') + ') ตัด X-linked' : 'ไม่มี'}`,
          `4) พ่อแม่เป็นญาติกัน? → ${F.cons ? 'ใช่ (' + L(F.cons.a) + ' = ' + L(F.cons.b) + ') เพิ่มน้ำหนัก recessive' : 'ไม่มี'}`,
          `5) ถ่ายทอดผ่านแม่ทุกครั้ง? → ${F.viaMom ? 'ใช่ (คิดถึง mitochondrial)' : 'ไม่'}`];
        return `<div class="pg-h">ไล่ 5 คำถาม (L05 P61)</div><ul class="pg-5">${li.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
      }
      function draw() {
        const q = S.q, st = S.stats;
        const chips = [['mix', 'ผสม'], ['mode', 'ทายรูปแบบ'], ['prob', 'คำนวณโอกาส']].map(([k, t]) => `<button class="chip${S.task === k ? ' on' : ''}" data-act="task" data-t="${k}">${t}</button>`).join('');
        let h = `<div class="st-pedigree"><div class="pg-top"><div class="pg-chips">${chips}</div><div class="small mut">ถูก ${st.ok}/${st.n} · ต่อเนื่อง ${st.streak} (สูงสุด ${st.best})</div></div>`;
        if (!q) { el.innerHTML = h + '<div class="card">สร้างโจทย์ไม่สำเร็จ ลองกดข้อถัดไป <button class="btn" data-act="next">ข้อถัดไป</button></div></div>'; return; }
        const [a, b] = hlSets(), ped = q.ped, done = S.pick != null;
        h += '<div class="card">';
        if (q.kind === 'mode') h += `<p class="pg-q">ผังนี้น่าจะถ่ายทอดแบบใด<u>มากที่สุด</u>?</p><div class="small mut">สมมติ penetrance สมบูรณ์ ไม่มี de novo · คนที่แต่งเข้ามา (ไม่มีพ่อแม่ในผัง) ไม่มีประวัติครอบครัว</div>`;
        else h += `<p class="pg-q">${esc(q.c.q)}</p><div class="small mut">โรคนี้ถ่ายทอดแบบ <b>${MNAME[ped.mode]}</b> · penetrance สมบูรณ์ · คนที่แต่งเข้ามาไม่มีประวัติครอบครัว (ถือว่าไม่มีอัลลีลก่อโรค)</div>`;
        h += `<div class="pg-wrap">${svg(ped, a, b, done ? S.dots : null)}</div>${legend()}`;
        h += `<div class="pg-opts${q.kind === 'prob' ? ' p4' : ''}">`;
        q.opts.forEach((o, k) => {
          const right = q.kind === 'mode' ? o === ped.mode : o === q.c.ans.s;
          const cls = done ? (right ? ' ok' : (k === S.pick ? ' bad' : '')) : '';
          const lab = q.kind === 'mode' ? `<span><b>${SHORT[o]}</b></span><small>${MNAME[o]} · ${MTH[o]}</small>` : esc(o);
          h += `<button class="btn pg-opt${cls}" data-opt="${k}" ${done ? 'disabled' : ''}>${lab}</button>`;
        });
        h += '</div>';
        if (done) {
          const right = q.kind === 'mode' ? q.opts[S.pick] === ped.mode : q.opts[S.pick] === q.c.ans.s;
          h += `<div style="margin-top:12px"><div class="pg-res ${right ? 'ok' : 'bad'}">${right ? '✓ ถูกต้อง' : '✗ ยังไม่ถูก'} — คำตอบ: ${q.kind === 'mode' ? MNAME[ped.mode] : q.c.ans.s}</div>`;
          if (q.kind === 'mode') {
            h += '<div class="small mut">ไล่ทุกรูปแบบการถ่ายทอด: ✓ เข้าได้ดีที่สุด · △ ต้องสมมติเพิ่ม · ✕ ตัดได้ · ↓ ไม่ขัดแต่โอกาสต่ำกว่ามาก — กด "ดูในผัง" เพื่อไฮไลต์คน</div>';
            [ped.mode].concat(MODES.filter(m => m !== ped.mode)).forEach(m => {
              const o = S.an[m], mc = o.mark === '✓' ? 'm-ok' : o.mark === '✕' ? 'm-x' : '';
              h += `<div class="pg-row${S.sel === m ? ' on' : ''}"><div class="pg-mk ${mc}">${o.mark}</div><div class="pg-tx"><b>${MNAME[m]}</b> — ${esc(o.text)} <span class="mut small">(${MSRC[m]})</span></div>${(o.hl.length || o.hl2.length) ? `<button class="btn sm ghost" data-act="hl" data-m="${m}">ดูในผัง</button>` : ''}</div>`;
            });
            h += fiveHtml(ped);
          } else {
            h += `<div class="pg-h">วิธีคิดทีละขั้น</div><ol class="pg-steps">${q.c.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol>`;
          }
          h += `<div class="small mut" style="margin-top:8px">อิงสไลด์ L05 (P14, P16–P17, P26–P27, P34–P35, P41–P42, P49, P51, P61, P66) · L06 P28–P30 (mitochondrial)</div></div>`;
        }
        h += `<button class="btn ${done ? 'pri ' : ''}pg-next" data-act="next">${done ? 'ข้อถัดไป →' : 'ข้าม / สุ่มผังใหม่'}</button></div></div>`;
        el.innerHTML = h;
      }
      handler = e => {
        const t = e.target.closest('[data-act],[data-opt]'); if (!t || !el.contains(t)) return;
        if (t.hasAttribute('data-opt')) { answer(+t.getAttribute('data-opt')); return; }
        const act = t.getAttribute('data-act'); sfx('tap');
        if (act === 'next') next();
        else if (act === 'task') { S.task = t.getAttribute('data-t'); api.save('task', S.task); next(); }
        else if (act === 'hl') { S.sel = t.getAttribute('data-m'); draw(); }
      };
      host = el; el.addEventListener('click', handler);
      next();
    },
    unmount() { if (host && handler) host.removeEventListener('click', handler); host = handler = null; }
  };
})();
