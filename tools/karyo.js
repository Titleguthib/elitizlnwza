/* karyo — อ่านคาริโอไทป์และ ISCN · อิงสไลด์ L08 Chromosomal Disorders (อ.ฉริยาวรรณ) */
(function () {
const T = (window.STUDY_TOOLS = window.STUDY_TOOLS || {});
const ID = "karyo";
/* ---------- ideogram geometry (schematic, relative) ---------- */
const LEN = { 4: .77, 5: .74, 7: .64, 9: .56, 11: .54, 13: .42, 14: .4, 15: .38, 18: .32, 21: .2, 22: .22, X: .6, Y: .24 };
const CEN = { 4: .28, 5: .27, 7: .38, 9: .35, 11: .4, 13: .14, 14: .14, 15: .14, 18: .3, 21: .16, 22: .16, X: .38, Y: .3 };
const ACRO = ["13", "14", "15", "21", "22"];
const N = (c, col) => ({ t: "n", c, col: col || "n" });
const X = (c) => ({ t: "n", c, col: "h" });
const M = (c) => ({ t: "m", c });
const DP = (c, f) => ({ t: "dp", c, f });
const DI = (c, at) => ({ t: "di", c, at });
const ROB = (a, b, hl) => ({ t: "rob", a, b, hl });
const DER = (a, b, fa, fb, ca, cb, hl) => ({ t: "der", a, b, fa, fb, ca, cb, hl });
const IQ = (c) => ({ t: "iq", c });
const R = (c) => ({ t: "r", c });
const INV = (c) => ({ t: "inv", c });
const G = (lab, cs) => ({ lab, cs });
/* ---------- bank (ทุกข้อเขียนใหม่ อิง _notes.md L08) ---------- */
const DOWN_MECH = { q: "Free trisomy 21 แบบนี้เกิดจากกลไกใดบ่อยที่สุด", o: ["Nondisjunction ตอน meiosis ส่วนใหญ่มาจากฝั่งแม่ เสี่ยงเพิ่มตามอายุแม่", "พ่อหรือแม่เป็นพาหะ Robertsonian translocation", "NAHR ระหว่าง low-copy repeats", "Failure of cytokinesis"], w: "Free trisomy 21 (≈95% ของ Down) เกิดจาก nondisjunction ส่วนใหญ่จากแม่ · ไข่หยุดอยู่ใน meiosis I ตั้งแต่ก่อนเกิดจนตกไข่ → cohesion เสื่อมตามอายุ → แยกผิดง่าย", pg: "P24, P26, P57" };
const B = [
{ id: "xx", s: "46,XX", n: 46, sex: "F", g: "normal", name: "ปกติ (หญิง)", mean: "ปกติ", desc: "ผลโครโมโซมปกติของผู้หญิง", ab: "ไม่มี — ปกติ", pg: "P9, P11", ideo: [G("X", [N("X"), N("X")])] },
{ id: "xy", s: "46,XY", n: 46, sex: "M", g: "normal", name: "ปกติ (ชาย)", mean: "ปกติ", desc: "ผลโครโมโซมปกติของผู้ชาย", ab: "ไม่มี — ปกติ", pg: "P9, P11", ideo: [G("X", [N("X")]), G("Y", [N("Y")])] },
{ id: "t21m", s: "47,XY,+21", n: 47, sex: "M", g: "num", name: "Down syndrome", mean: "trisomy 21 → Down syndrome", desc: "ทารกชาย Down syndrome ชนิด free trisomy 21", ab: "+21 = โครโมโซม 21 เกินมา 1 แท่ง (trisomy 21)", pg: "P11, P57", ideo: [G("21", [N("21"), N("21"), X("21")])], qs: [DOWN_MECH] },
{ id: "t21f", s: "47,XX,+21", n: 47, sex: "F", g: "num", name: "Down syndrome", mean: "trisomy 21 → Down syndrome", desc: "ทารกหญิง Down syndrome ชนิด free trisomy 21", ab: "+21 = โครโมโซม 21 เกินมา 1 แท่ง (trisomy 21)", pg: "P14, P57", ideo: [G("21", [N("21"), N("21"), X("21")])],
qs: [DOWN_MECH] },
{ id: "t18", s: "47,XX,+18", n: 47, sex: "F", g: "num", name: "Edwards syndrome", mean: "trisomy 18 → Edwards syndrome", desc: "ทารกหญิง Edwards syndrome (trisomy 18)", ab: "+18 = โครโมโซม 18 เกิน 1 แท่ง", pg: "P61", ideo: [G("18", [N("18"), N("18"), X("18")])],
qs: [{ q: "ลักษณะใดเข้ากับทารกที่มี karyotype นี้มากที่สุด", o: ["ตัวเกร็ง (hypertonia) มือกำนิ้วซ้อนกัน rocker-bottom feet", "Holoprosencephaly ปากแหว่งเพดานโหว่ นิ้วเกิน", "ตัวอ่อนปวกเปียก หน้าแบน single palmar crease", "เสียงร้องแหลมคล้ายแมว"], w: "Edwards (≈1/6,000–8,000): LBW เลี้ยงไม่โต hypertonia clenched hand with overlapping fingers, rocker-bottom feet หัวใจพิการรุนแรง ส่วนใหญ่เสียชีวิตใน 1 ปีแรก", pg: "P61" }] },
{ id: "t13", s: "47,XY,+13", n: 47, sex: "M", g: "num", name: "Patau syndrome", mean: "trisomy 13 → Patau syndrome", desc: "ทารกชาย Patau syndrome (trisomy 13)", ab: "+13 = โครโมโซม 13 เกิน 1 แท่ง", pg: "P62", ideo: [G("13", [N("13"), N("13"), X("13")])],
qs: [{ q: "ลักษณะใดเข้ากับทารกที่มี karyotype นี้มากที่สุด", o: ["Holoprosencephaly ปากแหว่งเพดานโหว่ นิ้วเกิน ตาเล็ก/ไม่มีตา", "มือกำนิ้วซ้อนกัน hypertonia", "Cystic hygroma คอเป็นปีก", "เป็นมิตรเกินปกติ + supravalvular aortic stenosis"], w: "Patau (≈1/12,000–20,000): ความผิดปกติของตา สมองพิการรุนแรง (holoprosencephaly) cleft lip/palate polydactyly omphalocele aplasia cutis · ส่วนใหญ่เสียชีวิตใน 1 ปีแรก", pg: "P62" }] },
{ id: "tx", s: "45,X", n: 45, sex: "F", g: "sexc", name: "Turner syndrome", mean: "X แท่งเดียว → Turner syndrome", desc: "เด็กหญิง Turner syndrome ชนิดที่พบบ่อยที่สุด (monosomy X)", ab: "ไม่มีโครโมโซมเพศแท่งที่สอง (monosomy X)", pg: "P11, P68", ideo: [G("X", [N("X"), M("X")])],
qs: [{ q: "ข้อใดถูกเกี่ยวกับผู้ที่มี karyotype นี้", o: ["สติปัญญาส่วนใหญ่ปกติ แต่ตัวเตี้ย ไม่มีประจำเดือน อาจมี coarctation of aorta", "สติปัญญาบกพร่องรุนแรง ส่วนใหญ่เสียชีวิตใน 1 ปีแรก", "ตัวสูง มีบุตรได้ตามปกติ", "อาการน้อยมากเพราะไม่มี X ถูกปิด"], w: "Turner (≈1/2,500 ทารกหญิง): cystic hygroma มือเท้าบวม ไม่มีลักษณะเพศทุติยภูมิ coarctation of aorta horseshoe kidney สติปัญญาส่วนใหญ่ปกติ · \"เด็กหญิงตัวเตี้ย + ไม่มีประจำเดือน → ตรวจโครโมโซม\"", pg: "P68" },
{ q: "45,X พบเป็นสัดส่วนราวเท่าใดของผู้ป่วย Turner syndrome", o: ["≈50% (ที่เหลือเป็น mosaic / i(Xq) / del(Xp) / r(X))", "≈95%", "≈80%", "≈5%"], w: "Turner: 45,X ≈50% · อื่นๆ (mosaic, i(Xq), del(Xp), r(X)) ≈50%", pg: "P68" }] },
{ id: "xxy", s: "47,XXY", n: 47, sex: "M", g: "sexc", name: "Klinefelter syndrome", mean: "X เกิน 1 แท่ง → Klinefelter syndrome", desc: "ชาย Klinefelter syndrome ชนิดที่พบบ่อยที่สุด", ab: "โครโมโซมเพศ XXY = มี Y จึงเป็นชาย และมี X เกิน 1 แท่ง", pg: "P69", ideo: [G("X", [N("X"), X("X")]), G("Y", [N("Y")])],
qs: [{ q: "ทำไม X ที่เกินมาจึงทำให้อาการน้อยกว่า autosomal trisomy", o: ["X ที่เกินถูกปิดเป็น Barr body (XIST) แต่ยีนที่หนีการปิด (escape genes) ยังเกิน จึงยังมีอาการ", "X ที่เกินถูกขับออกจากเซลล์", "ยีนบน X ไม่มีผลต่อร่างกาย", "Y ยับยั้ง X ทั้งแท่ง"], w: "เซลล์ใช้ X ได้ 1 แท่ง ที่เหลือถูกปิดโดย XIST → อาการน้อย · แต่ escape genes ขาด/เกินจึงยังมีอาการ (Turner, Klinefelter)", pg: "P67" },
{ q: "ผู้ชายที่มี karyotype นี้มักมาพบแพทย์ด้วยเรื่องใด", o: ["ตัวสูง อัณฑะเล็ก มีบุตรยาก — มักวินิจฉัยช้าในวัยรุ่น/ผู้ใหญ่", "ตัวเตี้ย คอเป็นปีก", "ชักและหัวเราะง่าย", "นอนไม่หลับ ทำร้ายตัวเอง"], w: "Klinefelter (≈1/600 ทารกชาย, 47,XXY ≈80%): tall, gynecomastia, small firm testes, azoospermia · \"ชายตัวสูง + อัณฑะเล็ก + มีบุตรยาก → นึกถึง XXY\"", pg: "P69" }] },
{ id: "xyy", s: "47,XYY", n: 47, sex: "M", g: "sexc", name: "Jacobs syndrome (47,XYY)", mean: "Y เกิน 1 แท่ง → 47,XYY (Jacobs)", desc: "ชายที่มี Y เกินมา 1 แท่ง (Jacobs syndrome)", ab: "XYY = Y เกิน 1 แท่ง", pg: "P70", ideo: [G("X", [N("X")]), G("Y", [N("Y"), X("Y")])],
qs: [{ q: "ข้อใดเข้ากับผู้ที่มี karyotype นี้", o: ["ตัวสูงกว่าเฉลี่ย มีบุตรได้ อาจพูดช้า/มีปัญหาการเรียน ส่วนใหญ่ไม่ได้รับการวินิจฉัย", "อัณฑะเล็ก azoospermia ทุกราย", "สติปัญญาบกพร่องรุนแรง", "ส่วนใหญ่แท้งในครรภ์"], w: "47,XYY: มักอาการน้อยหรือไม่มีอาการ", pg: "P70" }] },
{ id: "xxx", s: "47,XXX", n: 47, sex: "F", g: "sexc", name: "Triple X", mean: "X เกิน 1 แท่ง → Triple X", desc: "หญิงที่มี X 3 แท่ง (Triple X)", ab: "XXX = X เกิน 1 แท่ง", pg: "P70", ideo: [G("X", [N("X"), N("X"), X("X")])] },
{ id: "xxxy", s: "48,XXXY", n: 48, sex: "M", g: "sexc", name: "Klinefelter (variant 48,XXXY)", mean: "X เกิน 2 แท่ง → Klinefelter แบบ 48,XXXY", desc: "ชาย Klinefelter ชนิดที่มี X 3 แท่งและ Y 1 แท่ง", ab: "XXXY = X เกิน 2 แท่ง", pg: "P69", ideo: [G("X", [N("X"), X("X"), X("X")]), G("Y", [N("Y")])] },
{ id: "xxyy", s: "48,XXYY", n: 48, sex: "M", g: "sexc", name: "Klinefelter (variant 48,XXYY)", mean: "X และ Y เกินอย่างละ 1 → Klinefelter แบบ 48,XXYY", desc: "ชาย Klinefelter ชนิดที่มี X 2 แท่งและ Y 2 แท่ง", ab: "XXYY = X เกิน 1 และ Y เกิน 1", pg: "P69", ideo: [G("X", [N("X"), X("X")]), G("Y", [N("Y"), X("Y")])] },
{ id: "xxxx", s: "48,XXXX", n: 48, sex: "F", g: "sexc", name: "48,XXXX", mean: "X เกิน 2 แท่ง (48,XXXX)", desc: "หญิงที่มี X 4 แท่ง", ab: "XXXX = X เกิน 2 แท่ง", pg: "P70", ideo: [G("X", [N("X"), N("X"), X("X"), X("X")])] },
{ id: "xxxxy", s: "49,XXXXY", n: 49, sex: "M", g: "sexc", name: "49,XXXXY", mean: "X เกิน 3 แท่ง (49,XXXXY)", desc: "ชายที่มี X 4 แท่งและ Y 1 แท่ง", ab: "XXXXY = X เกิน 3 แท่ง", pg: "P70", ideo: [G("X", [N("X"), X("X"), X("X"), X("X")]), G("Y", [N("Y")])],
qs: [{ q: "เทียบกับ 47,XXY ผู้ที่มี karyotype นี้จะเป็นอย่างไร", o: ["อาการมากกว่า — IQ ลดราว 10–15 จุดต่อ X ที่เกิน 1 แท่ง", "อาการเท่ากัน เพราะ X ที่เกินถูกปิดหมด", "อาการน้อยกว่า เพราะ X มากช่วยชดเชย", "แท้งในครรภ์ทุกราย"], w: "ยิ่ง X เกินมาก escape genes ยิ่งผิดจำนวน → ID และความผิดปกติมากขึ้น · เฉลี่ย IQ ลด ~10–15 จุดต่อ X ที่เกิน", pg: "P67, P70" }] },
{ id: "cdc", s: "46,XX,del(5)(p15.1)", n: 46, sex: "F", g: "str", name: "Cri du chat syndrome (5p deletion)", mean: "5p ขาดตั้งแต่ p15.1 → Cri du chat", desc: "เด็กหญิง Cri du chat ที่แขนสั้นคู่ 5 ขาดตั้งแต่ band p15.1 ถึงปลาย", ab: "del(5)(p15.1) = คู่ 5 แขนสั้น (p) ขาดตั้งแต่ p15.1 ถึงปลาย p → partial monosomy 5p (unbalanced)", pg: "P11, P74", ideo: [G("5", [N("5"), DP("5", .5)])],
qs: [{ q: "หลังวินิจฉัยเด็กคนนี้ ควรแนะนำอะไรแก่ครอบครัว", o: ["ตรวจโครโมโซมพ่อแม่ เพราะ 10–15% มาจากพ่อแม่ที่เป็นพาหะ translocation", "ไม่ต้องทำอะไร deletion เกิดใหม่ทุกราย", "ส่ง methylation test เป็นอันดับแรก", "ตรวจ CMA ในพี่น้องทุกคนก่อน"], w: "Cri du chat: 10–15% จากพ่อแม่ที่เป็นพาหะ translocation · ลูกมีความผิดปกติเชิงโครงสร้าง → ตรวจพ่อแม่หาพาหะ balanced", pg: "P47, P74" },
{ q: "อาการเด่นที่เข้ากับ karyotype นี้", o: ["เสียงร้องแหลมคล้ายแมว ตาห่าง คางเล็ก พัฒนาการช้า", "Greek warrior helmet facies ชัก", "นอนไม่หลับ ทำร้ายตัวเอง", "กินไม่หยุด อ้วน hypogonadism"], w: "Cri du chat = \"เสียงร้องของแมว\" · ≈1/20,000–50,000 · hypertelorism คางเล็ก โตช้า ID หัวใจพิการ (Greek helmet = 4p, Smith-Magenis = 17p11.2, Prader-Willi = 15q11–q13)", pg: "P74, P75" }] },
{ id: "robm", s: "45,XY,rob(14;21)(q10;q10)", n: 45, sex: "M", g: "str", name: "พาหะ Robertsonian translocation (14;21)", mean: "พาหะ Robertsonian (14;21) แบบ balanced → สุขภาพปกติ", desc: "ชายสุขภาพดีที่เป็นพาหะ Robertsonian translocation ระหว่างคู่ 14 กับ 21", ab: "rob(14;21)(q10;q10) = แขนยาว 14 กับ 21 เชื่อมกันที่ centromere (q10) เหลือแท่งเดียว → นับได้ 45 · แขนสั้นที่หายมีแต่ยีน rRNA ซ้ำๆ → balanced", pg: "P11, P30", ideo: [G("14", [N("14")]), G("21", [N("21", "b")]), G("rob(14;21)", [ROB("14", "21")])],
qs: [{ q: "ลูกที่ \"เกิดรอด\" ของชายคนนี้ (ภรรยาโครโมโซมปกติ) เป็นแบบใดได้บ้าง", o: ["ปกติ · พาหะ balanced (45 แท่ง) · translocation Down syndrome (46 แท่ง)", "ปกติทั้งหมด", "Down syndrome ทั้งหมด", "ปกติ · trisomy 14 · monosomy 21"], w: "gamete 14+21 → ปกติ · der → พาหะ · der+21 → translocation Down · ส่วน monosomy 21, trisomy 14, monosomy 14 → แท้ง", pg: "P31–P32" },
{ q: "ทำไมชายคนนี้มี 45 แท่งแต่สุขภาพปกติ", o: ["สารพันธุกรรมสำคัญครบ แขนสั้นที่หายไปมีแต่ยีน rRNA ซ้ำๆ", "ร่างกายสร้างโครโมโซม 21 ขึ้นมาทดแทน", "เพราะเป็น mosaic เสมอ", "X-inactivation ชดเชยให้"], w: "Robertsonian = acrocentric 2 แท่งรวมกัน แขนสั้นมีแต่ rRNA genes ซ้ำๆ → balanced ไม่มีอาการ", pg: "P30" }] },
{ id: "robf", s: "45,XX,der(14;21)(q10;q10)", n: 45, sex: "F", g: "str", name: "พาหะ Robertsonian translocation (14;21)", mean: "พาหะ Robertsonian (14;21) แบบ balanced → สุขภาพปกติ", desc: "หญิงสุขภาพดีที่เป็นพาหะ Robertsonian (14;21) (เขียนแบบใช้ der)", ab: "der(14;21)(q10;q10) — ใช้ der แทน rob ได้ · 14q + 21q เป็นแท่งเดียว → 45 แท่ง balanced", pg: "P11, P30", ideo: [G("14", [N("14")]), G("21", [N("21", "b")]), G("der(14;21)", [ROB("14", "21")])],
qs: [{ q: "คู่สมรสที่ฝ่ายหญิงมี karyotype นี้ มักมาพบแพทย์ด้วยเรื่องใด", o: ["แท้งซ้ำ หรือมีลูก Down syndrome ซ้ำ", "ตัวเตี้ยและไม่มีประจำเดือน", "พัฒนาการช้าตั้งแต่เด็ก", "มะเร็งเม็ดเลือด"], w: "\"พาหะ = แท้งบ่อย หรือมีลูก Down syndrome ซ้ำได้\" · ตัวอ่อน unbalanced ส่วนใหญ่ไม่รอด", pg: "P31–P32" }] },
{ id: "rob1314", s: "45,XX,rob(13;14)(q10;q10)", n: 45, sex: "F", g: "str", name: "พาหะ Robertsonian translocation (13;14)", mean: "พาหะ Robertsonian (13;14) แบบ balanced", desc: "หญิงพาหะ Robertsonian translocation ระหว่างคู่ 13 กับ 14", ab: "rob(13;14)(q10;q10) = 13q + 14q เชื่อมที่ centromere → 45 แท่ง balanced", pg: "P30", ideo: [G("13", [N("13")]), G("14", [N("14", "b")]), G("rob(13;14)", [ROB("13", "14")])],
qs: [{ q: "ทำไม Robertsonian translocation จึงเกิดได้เฉพาะโครโมโซมบางคู่", o: ["เกิดระหว่าง acrocentric คือ 13, 14, 15, 21, 22", "เกิดเฉพาะโครโมโซมคู่ใหญ่ 1–5", "เกิดเฉพาะ metacentric", "เกิดได้ทุกคู่เท่าๆ กัน"], w: "Acrocentric (13, 14, 15, 21, 22) แขนสั้นมีแต่ rRNA → รวมกันได้ · พบบ่อยที่สุด: rob(13;14) และ rob(14;21)", pg: "P8, P30" }] },
{ id: "tdm", s: "46,XY,der(14;21)(q10;q10),+21", n: 46, sex: "M", g: "str", name: "Translocation Down syndrome", mean: "der(14;21) + 21 อีกแท่ง → translocation Down syndrome", desc: "เด็กชาย Down syndrome ชนิด Robertsonian translocation (14;21)", ab: "der(14;21) = 14q+21q เป็นแท่งเดียว · +21 = มี 21 ปกติอีก 2 แท่ง → นับได้ 46 แต่มี 21q 3 ชุด (unbalanced)", pg: "P31, P57", ideo: [G("14", [N("14")]), G("21", [N("21", "b"), X("21")]), G("der(14;21)", [ROB("14", "21")])],
qs: [{ q: "Down syndrome ชนิดนี้พบราวกี่ % ของ Down ทั้งหมด", o: ["3–4%", "95%", "1–2%", "50%"], w: "Down: free trisomy 95% · Robertsonian translocation 3–4% · mosaic 1–2%", pg: "P57" }] },
{ id: "tdf", s: "46,XX,der(14;21)(q10;q10),+21", n: 46, sex: "F", g: "str", name: "Translocation Down syndrome", mean: "der(14;21) + 21 อีกแท่ง → translocation Down syndrome", desc: "ทารกหญิง Down syndrome ชนิด Robertsonian translocation (14;21)", ab: "der(14;21) + 21 ปกติ 2 แท่ง → 46 แท่ง แต่ 21q 3 ชุด", pg: "P57, P77", ideo: [G("14", [N("14")]), G("21", [N("21", "b"), X("21")]), G("der(14;21)", [ROB("14", "21")])],
qs: [{ q: "ขั้นตอนต่อไปที่เหมาะสมที่สุดหลังได้ผลนี้", o: ["ตรวจ karyotype ของพ่อและแม่", "ไม่ต้องทำอะไรเพิ่ม", "ตรวจ CMA ซ้ำ", "ตรวจโครโมโซมจากผิวหนังของทารก"], w: "ถ้าพ่อหรือแม่เป็นพาหะ Robertsonian โอกาสเกิดซ้ำสูงกว่ามาก → ตรวจพ่อแม่ → ถ้าเป็นพาหะ ตรวจญาติ ให้คำปรึกษา เสนอตรวจก่อนคลอด", pg: "P47, P77" }] },
{ id: "t1122", s: "46,XX,t(11;22)(q23;q11.2)", n: 46, sex: "F", g: "str", name: "พาหะ balanced reciprocal translocation t(11;22)", mean: "balanced reciprocal translocation 11 กับ 22 (พาหะ)", desc: "หญิงพาหะ balanced reciprocal translocation ที่พบซ้ำบ่อยที่สุดในคน", ab: "t(11;22)(q23;q11.2) = 11 กับ 22 แลกชิ้นส่วนกัน จุดแตก 11q23 และ 22q11.2 → ได้ der(11) และ der(22) สารพันธุกรรมครบ (balanced)", pg: "P11, P33", ideo: [G("11", [N("11"), DER("11", "22", .72, .2, "n", "b")]), G("22", [N("22", "b"), DER("22", "11", .2, .72, "b", "n")])],
qs: [{ q: "ตอน meiosis ของหญิงคนนี้ segregation แบบใดพบบ่อยที่สุด", o: ["Alternate — ได้ลูกปกติหรือพาหะ balanced", "Adjacent-1", "Adjacent-2", "3:1 interchange"], w: "Alternate พบบ่อยที่สุด (ลูก phenotype ปกติ) รองลงมาคือ adjacent-1 · 2:2 → gamete 6 แบบ ลูก 46 แท่ง", pg: "P35–P41" },
{ q: "ถ้าส่งตรวจ CMA ในหญิงคนนี้ จะได้ผลอย่างไร", o: ["ปกติ — CMA ไม่เห็น balanced translocation", "Gain ที่ 11q", "Loss ที่ 22q", "เห็นจุดแตกหักทั้งสองตำแหน่ง"], w: "CMA วัด copy number → balanced ไม่มี gain/loss จึงมองไม่เห็น · karyotype เห็นและบอกกลไกได้", pg: "P52–P53" },
{ q: "Adjacent-1 segregation ในพาหะคนนี้หมายถึงอะไร", o: ["Centromere ต่างกันไปด้วยกัน เช่น 11 + der(22) → ลูก unbalanced 46 แท่ง", "ปกติไปกับปกติ der ไปกับ der", "Centromere เหมือนกันไปด้วยกัน เช่น 11 + der(11)", "3 แท่งไปเซลล์เดียว"], w: "Alternate: ปกติ+ปกติ / der+der · Adjacent-1: centromere ต่างกันไปด้วยกัน · Adjacent-2: centromere เหมือนกันไปด้วยกัน", pg: "P35, P37" }] },
{ id: "der22", s: "47,XX,+der(22)t(11;22)(q23;q11.2)", n: 47, sex: "F", g: "str", name: "Unbalanced translocation: +der(22)", mean: "der(22) จาก t(11;22) เกิน 1 แท่ง (unbalanced)", desc: "เด็กหญิงที่มี derivative 22 จาก t(11;22)(q23;q11.2) เกินมา 1 แท่ง", ab: "+der(22)t(11;22)(q23;q11.2) = มี der(22) เกิน 1 แท่ง → ส่วนของ 22 และ 11q23→qter เกิน (partial trisomy, unbalanced)", pg: "P11, P39", ideo: [G("11", [N("11"), N("11")]), G("22", [N("22", "b"), N("22", "b")]), G("+der(22)", [DER("22", "11", .2, .72, "b", "n", 1)])],
qs: [{ q: "ถ้าแม่เป็นพาหะ t(11;22) ลูกคนนี้น่าจะเกิดจาก segregation แบบใด", o: ["3:1 แบบ tertiary (11 + 22 + der(22)) → tertiary trisomy 47 แท่ง", "Alternate", "Adjacent-1", "Adjacent-2"], w: "3:1 tertiary: ปกติ 2 แท่ง + der 1 แท่งไปด้วยกัน → ลูก 47 · 3:1 ทุกแบบได้ลูก 45 หรือ 47 ผิดปกติทั้งหมด", pg: "P39, P41" },
{ q: "หลังได้ผลนี้ในลูก ควรทำอะไรต่อ", o: ["ตรวจโครโมโซมพ่อและแม่หาพาหะ balanced แล้วให้คำปรึกษา", "ตรวจ CMA ของพ่อแม่ก็พอ", "ไม่ต้องทำอะไร เกิดใหม่เสมอ", "ส่ง methylation test"], w: "ลูกมีความผิดปกติเชิงโครงสร้าง → karyotype พ่อแม่ (CMA ไม่เห็น balanced) → ถ้าเป็นพาหะ ตรวจญาติ + เสนอตรวจก่อนคลอด", pg: "P47, P53" }] },
{ id: "mos", s: "mos 47,XX,+21[12]/46,XX[8]", n: 47, n2: 46, sex: "F", g: "mos", name: "Mosaic Down syndrome", mean: "mosaic: trisomy 21 12 เซลล์ + ปกติ 8 เซลล์ (60%)", desc: "เด็กหญิง mosaic Down: นับ 20 เซลล์ เป็น trisomy 21 อยู่ 12 เซลล์", ab: "mos = มี ≥2 cell lines · [12] และ [8] = จำนวนเซลล์ที่นับได้ → trisomy 21 = 12/20 = 60%", pg: "P11, P20", ideo: [G("12 เซลล์: 47,+21", [N("21"), N("21"), X("21")]), G("8 เซลล์: 46", [N("21"), N("21")])],
qs: [{ q: "สัดส่วนเซลล์ trisomy 21 ในผลนี้เท่าใด", o: ["60%", "40%", "12%", "80%"], w: "12 ÷ (12+8) = 12/20 = 60% · เป็นการสุ่มนับจากหลายล้านเซลล์ อาจไม่ใช่ % จริงในร่างกาย", pg: "P20" },
{ q: "ภาวะนี้เกิดจากกลไกใด", o: ["ความผิดพลาดหลังปฏิสนธิ (post-zygotic) ในไซโกตเดียวกัน", "ไซโกต 2 ตัวรวมกัน (chimerism)", "พ่อเป็นพาหะ Robertsonian", "NAHR ระหว่าง LCR"], w: "Mosaicism = ≥2 cell lines จากไซโกตเดียว (post-zygotic error) · chimerism = จากไซโกตคนละตัว", pg: "P20–P21" },
{ q: "ถ้าตรวจเลือดได้ % trisomy ต่ำ ข้อสรุปใดถูก", o: ["ยังสรุปไม่ได้ว่าอวัยวะอื่นปกติ — ระดับ mosaic ต่างกันในแต่ละอวัยวะ", "อวัยวะอื่นปกติแน่นอน", "แสดงว่าเป็น chimerism", "ต้องเปลี่ยนผลเป็น 46,XX"], w: "\"ตรวจเลือดปกติ ไม่ได้แปลว่าทุกอวัยวะปกติ\" · mosaic ระดับต่ำ ตรวจด้วย interphase FISH ได้ดีที่สุด", pg: "P20, P53" }] },
{ id: "ixq", s: "46,X,i(Xq)", n: 46, sex: "F", g: "sexs", name: "Turner syndrome (isochromosome Xq)", mean: "X ปกติ 1 + isochromosome Xq → Turner (variant)", desc: "เด็กหญิง Turner ที่มี X ปกติ 1 แท่ง และ isochromosome ของแขนยาว X", ab: "i(Xq) = isochromosome แขน 2 ข้างเป็น Xq เหมือนกัน → ขาด Xp เกิน Xq · ยังนับเป็น 46 แท่ง", pg: "P15, P68", ideo: [G("X", [N("X"), IQ("X")])],
qs: [{ q: "Isochromosome (i) หมายถึงอะไร", o: ["โครโมโซมที่แขน 2 ข้างเหมือนกัน", "ปลาย 2 ข้างขาดแล้วต่อเป็นวง", "ชิ้นส่วนกลับทิศ", "แท่งเล็กเกินไม่ทราบที่มา"], w: "i = isochromosome เช่น i(Xq) · r = ring · inv = inversion · mar = marker", pg: "P15" }] },
{ id: "rx", s: "46,X,r(X)", n: 46, sex: "F", g: "sexs", name: "Turner syndrome (ring X)", mean: "X ปกติ 1 + ring X → Turner (variant)", desc: "เด็กหญิง Turner ที่มี X ปกติ 1 แท่ง และ ring X", ab: "r(X) = ring X: ปลาย 2 ข้างของ X ขาดแล้วต่อเป็นวง", pg: "P15, P68", ideo: [G("X", [N("X"), R("X")])],
qs: [{ q: "ในเซลล์ของเด็กคนนี้ X แท่งใดมักถูกปิด (X-inactivation)", o: ["Ring X (X ผิดปกติ) ถูกปิด — skewed/nonrandom", "X ปกติถูกปิด", "สุ่ม 50:50 เหมือนหญิงปกติ", "ไม่มี X ถูกปิดเลย"], w: "X ผิดปกติเชิงโครงสร้าง (deletion, ring X) → skewed X-inactivation · abnormal X ถูกปิด X ปกติทำงาน → ลดความรุนแรง (ต่างจาก balanced X;autosome ที่ normal X ถูกปิด)", pg: "P66" }] },
{ id: "trip", s: "69,XXX", n: 69, sex: "F", g: "poly", name: "Triploidy", mean: "ทุกคู่มี 3 แท่ง (3n) → triploidy ส่วนใหญ่แท้ง", desc: "ชิ้นเนื้อทารกแท้งที่มีโครโมโซมเกินทั้งชุด (3n) เพศหญิง", ab: "69 = 3 × 23 (3n) · XXX = โครโมโซมเพศ 3 แท่ง", pg: "P14, P27", ideo: [G("21 (ตัวอย่าง)", [N("21"), N("21"), X("21")]), G("X", [N("X"), N("X"), X("X")])],
qs: [{ q: "ข้อใดถูกเกี่ยวกับ karyotype นี้", o: ["Polyploidy (จำนวนเป็นทวีคูณของ 23) ส่วนใหญ่แท้ง", "Aneuploidy ที่พบบ่อยที่สุดทางคลินิก", "เกิดจาก Robertsonian translocation", "เป็น balanced จึงไม่มีอาการ"], w: "Aneuploidy = ไม่เป็นทวีคูณของ 23 (45, 47) พบบ่อยสุด · Polyploidy = ทวีคูณ (69, 92) ส่วนใหญ่แท้ง", pg: "P14" },
{ q: "กลไกที่ทำให้เกิด triploidy คือข้อใด", o: ["Dispermy (2 sperm + 1 egg) หรือ digyny (1 sperm + diploid egg)", "Failure of cytokinesis", "Monosomy rescue", "NAHR"], w: "Dispermy → diandric triploidy · Digyny → digynic triploidy · failure of cytokinesis → tetraploidy · monosomy rescue → UPD", pg: "P27" }] },
{ id: "inv9", s: "46,XY,inv(9)(p12q13)", n: 46, sex: "M", g: "str", name: "Heteromorphism inv(9) — ปกติ", mean: "inv(9)(p12q13) = heteromorphism ปกติ", desc: "ชายที่มี pericentric inversion คู่ 9 ที่ถือเป็น heteromorphism ปกติ", ab: "inv(9)(p12q13) = ชิ้นส่วน 9p12–9q13 กลับทิศ (คร่อม centromere) · เป็น heteromorphism ที่พบบ่อย", pg: "P19, P42", ideo: [G("9", [N("9"), INV("9")])],
qs: [{ q: "ผลนี้ควรแปลและให้คำปรึกษาอย่างไร", o: ["Heteromorphism ปกติ ไม่เพิ่มความเสี่ยงต่อลูก", "Pericentric inversion เสี่ยงลูก dup/del สูง ต้องตรวจก่อนคลอดทุกครรภ์", "Paracentric inversion → แท้งซ้ำ", "Unbalanced → จะมีอาการ"], w: "\"ไม่ใช่ทุกความแตกต่างคือโรค\" · inv(9)(p12q13) เป็นข้อยกเว้นของ inversion carrier ไม่เพิ่มความเสี่ยง", pg: "P19, P42" }] },
{ id: "dg", s: "46,XX,del(22)(q11.2)", n: 46, sex: "F", g: "str", name: "DiGeorge syndrome (22q11.2 deletion)", mean: "22q11.2 ขาด → DiGeorge syndrome", desc: "เด็กหญิง DiGeorge syndrome (CATCH-22)", ab: "del(22)(q11.2) = คู่ 22 แขนยาว band q11.2 ขาด (microdeletion มัก <5 Mb)", pg: "P71–P72", ideo: [G("22", [N("22"), DI("22", .1)])],
qs: [{ q: "ความผิดปกตินี้ควรตรวจยืนยันด้วยวิธีใด", o: ["FISH probe 22q11.2 หรือ CMA — karyotype ทั่วไปมองไม่เห็น", "G-banding 400 band ก็เห็นชัดเสมอ", "Methylation test เป็นอันดับแรก", "ไม่มีวิธีตรวจ"], w: "Karyotype ไม่เห็น <5–10 Mb · metaphase FISH: target probe หายไป 1 สัญญาณบน 22 · CMA เห็น loss", pg: "P50–P51, P71" },
{ q: "ทำไม deletion นี้เกิดซ้ำที่ตำแหน่งและขนาดเดิมในผู้ป่วยหลายราย", o: ["NAHR ระหว่าง low-copy repeats ที่ขนาบสองข้าง", "NHEJ แบบสุ่ม", "Nondisjunction", "Robertsonian translocation"], w: "LCR/segmental duplication → จับคู่ผิดที่ตอน meiosis → recurrent microdeletion (genomic disorders) · NHEJ = non-recurrent", pg: "P17–P18" },
{ q: "ลักษณะทางคลินิกที่เข้ากับ karyotype นี้", o: ["CATCH-22: หัวใจพิการ หน้าผิดปกติ thymus เล็ก เพดานโหว่ hypocalcemia", "Hypercalcemia เป็นมิตรเกินปกติ SVAS", "เสียงร้องคล้ายแมว", "Hyperphagia อ้วน"], w: "DiGeorge ≈1/4,000 · most common microdeletion · hypocalcemia (≠ Williams ที่ hypercalcemia)", pg: "P72, P75" }] },
{ id: "wil", s: "46,XY,del(7)(q11.23)", n: 46, sex: "M", g: "str", name: "Williams syndrome (7q11.23 deletion)", mean: "7q11.23 ขาด → Williams syndrome", desc: "เด็กชาย Williams syndrome (ขาดยีน ELN)", ab: "del(7)(q11.23) = คู่ 7 แขนยาว band q11.23 ขาด (มียีน ELN)", pg: "P73", ideo: [G("7", [N("7"), DI("7", .08)])],
qs: [{ q: "เด็ก 2 ขวบ murmur แคลเซียมสูง เป็นมิตรมาก karyotype 550 band ปกติ ขั้นต่อไป?", o: ["FISH หรือ CMA หา microdeletion 7q11.23", "ไม่ต้องตรวจเพิ่ม karyotype ปกติแล้ว", "ตรวจ karyotype พ่อแม่", "Methylation test"], w: "Microdeletion เล็กกว่าที่ karyotype เห็น → FISH/CMA · \"เด็กเป็นมิตรเกินปกติ + aorta ตีบ = Williams\"", pg: "P73, P78" }] }
];
B.forEach((b) => { b.mean = (b.sex === "M" ? "ชาย" : "หญิง") + " · " + (b.g === "mos" ? "" : b.n + " แท่ง · ") + b.mean; });
/* spot-the-error items: syn = parser ต้องจับได้ · sem = เขียนถูกรูปแบบแต่ไม่ตรงกับผู้ป่วย · none = ไม่มีข้อผิดพลาด */
const E = [
{ s: "46,XX,+21", ctx: "ทารกหญิง Down syndrome (free trisomy 21)", k: "syn", fix: "47,XX,+21", o: ["จำนวนผิด: มี +21 ต้องนับได้ 47 แท่ง", "ลำดับผิด: ต้องเขียน +21 ก่อนโครโมโซมเพศ", "ต้องเขียน trisomy(21) แทน +21", "ไม่มีข้อผิดพลาด"], w: "44 autosome + 21 เกิน 1 + XX = 47 · ตัวเลขแรกต้องตรงกับที่นับได้", pg: "P11" },
{ s: "47,+21,XY", ctx: "ทารกชาย Down syndrome", k: "syn", fix: "47,XY,+21", o: ["ลำดับผิด: ต้องเป็น จำนวน, โครโมโซมเพศ, ความผิดปกติ", "จำนวนผิด: ต้องเป็น 46", "ต้องใช้ − แทน +", "ไม่มีข้อผิดพลาด"], w: "ลำดับในใบรายงาน: จำนวนโครโมโซม → โครโมโซมเพศ → ความผิดปกติ", pg: "P11" },
{ s: "45,XX", ctx: "เด็กหญิง Turner syndrome ชนิดพบบ่อยที่สุด", k: "syn", fix: "45,X", o: ["เขียน XX แปลว่ามี X 2 แท่ง (=46) — monosomy X ต้องเขียน X ตัวเดียว", "ต้องเป็น 46,X", "ต้องเพิ่ม −X ต่อท้าย เป็น 45,XX,−X", "ไม่มีข้อผิดพลาด"], w: "44 + XX = 46 ≠ 45 · Turner = 45,X", pg: "P11, P68" },
{ s: "47,XX+18", ctx: "ทารกหญิง Edwards syndrome", k: "syn", fix: "47,XX,+18", o: ["ขาดเครื่องหมายจุลภาค (,) คั่นระหว่างโครโมโซมเพศกับความผิดปกติ", "จำนวนผิด ต้องเป็น 46", "ต้องเขียน +13", "ไม่มีข้อผิดพลาด"], w: "แต่ละส่วนคั่นด้วย , : 47 , XX , +18", pg: "P11, P61" },
{ s: "46,XY,der(14;21)(q10;q10)", ctx: "เด็กชาย translocation Down syndrome", k: "syn", fix: "46,XY,der(14;21)(q10;q10),+21", o: ["ขาด +21: แบบนี้นับได้แค่ 45 และเป็นเพียงพาหะ balanced", "ต้องใช้ t แทน der", "ต้องเป็น 47 แท่ง", "ไม่มีข้อผิดพลาด"], w: "44 − 1 (14 กับ 21 รวมเป็นแท่งเดียว) + XY = 45 · translocation Down ต้องมี 21 ปกติ 2 แท่ง (+21) → 46", pg: "P57, P77" },
{ s: "45,XY,t(14;21)(q10;q10)", ctx: "ชายพาหะ Robertsonian translocation (14;21)", k: "syn", fix: "45,XY,rob(14;21)(q10;q10)", o: ["ใช้สัญลักษณ์ผิด: Robertsonian ใช้ rob (หรือ der) — t คือ reciprocal ซึ่งยังนับ 46", "ต้องเป็น 46 แท่ง", "จุดแตกต้องเป็น p10;p10", "ไม่มีข้อผิดพลาด"], w: "Reciprocal t แลกชิ้นส่วน จำนวนยังคง 46 · Robertsonian 2 แท่งรวมเป็น 1 → 45 → ใช้ rob/der", pg: "P11, P15, P30" },
{ s: "46,XX,t(11;22)", ctx: "หญิงพาหะ balanced reciprocal translocation ที่พบซ้ำบ่อยที่สุดในคน", k: "syn", fix: "46,XX,t(11;22)(q23;q11.2)", o: ["ไม่ได้ระบุจุดแตกหัก (band) ในวงเล็บที่สอง", "จำนวนผิด ต้องเป็น 45", "ต้องใช้ rob", "ไม่มีข้อผิดพลาด"], w: "ต้องระบุ breakpoint: t(11;22)(q23;q11.2) = จุดแตกที่ 11q23 และ 22q11.2", pg: "P11, P33" },
{ s: "69,XX", ctx: "ชิ้นเนื้อทารกแท้ง triploidy", k: "syn", fix: "69,XXX", o: ["Triploidy มีโครโมโซมเพศ 3 แท่ง (66 + 3 = 69) เช่น 69,XXX", "ต้องเป็น 92", "ต้องเขียน 3n แทนตัวเลข", "ไม่มีข้อผิดพลาด"], w: "3n: autosome 22×3 = 66 + โครโมโซมเพศ 3 = 69", pg: "P14" },
{ s: "46,XX,del(5)(q15.1)", ctx: "เด็กหญิง Cri du chat syndrome", k: "sem", fix: "46,XX,del(5)(p15.1)", o: ["ผิดแขน: Cri du chat คือ 5p deletion ต้องเป็น p15.1", "จำนวนผิด ต้องเป็น 45", "ต้องใช้ dup แทน del", "ไม่มีข้อผิดพลาด"], w: "Cri du chat = 5p deletion (p = แขนสั้น) · del(5)(p15.1) = ขาดตั้งแต่ p15.1 ถึงปลาย p", pg: "P11, P74" },
{ s: "46,XY,del(22)(q11.2)", ctx: "เด็กชาย Williams syndrome", k: "sem", fix: "46,XY,del(7)(q11.23)", o: ["ผิดตำแหน่ง: 22q11.2 คือ DiGeorge — Williams คือ 7q11.23", "ต้องใช้ dup", "จำนวนผิด ต้องเป็น 45", "ไม่มีข้อผิดพลาด"], w: "DiGeorge = 22q11.2 (hypocalcemia) · Williams = 7q11.23, ยีน ELN (hypercalcemia, SVAS)", pg: "P72–P75" },
{ s: "47,XX,+21", ctx: "เด็กชาย Down syndrome", k: "sem", fix: "47,XY,+21", o: ["เพศไม่ตรง: XX = หญิง เด็กชายต้องเป็น 47,XY,+21", "จำนวนผิด ต้องเป็น 46", "ต้องเขียน +18", "ไม่มีข้อผิดพลาด"], w: "โครโมโซมเพศบอกเพศ: XX หญิง · XY ชาย", pg: "P11" },
{ s: "45,XX,der(14;21)(q10;q10)", ctx: "หญิงสุขภาพดีที่เป็นพาหะ Robertsonian (14;21)", k: "none", fix: "45,XX,der(14;21)(q10;q10)", o: ["ไม่มีข้อผิดพลาด — der ใช้แทน rob ได้", "ต้องเป็น 46 แท่ง", "ต้องใช้ t(14;21)", "ขาด +21"], w: "ใบรายงานใช้ rob(14;21) หรือ der(14;21) ได้ทั้งคู่ · พาหะ = 45 แท่ง", pg: "P11, P30" },
{ s: "mos 47,XY,+21[5]/46,XY[15]", ctx: "เด็กชาย mosaic Down syndrome (นับ 20 เซลล์)", k: "none", fix: "mos 47,XY,+21[5]/46,XY[15]", o: ["ไม่มีข้อผิดพลาด — trisomy 21 = 5/20 = 25%", "ต้องเขียน cell line ปกติก่อนเสมอ", "ตัวเลขในวงเล็บ [ ] ต้องเป็น %", "ต้องใช้ chi แทน mos"], w: "[ ] = จำนวนเซลล์ที่นับได้ · 5/(5+15) = 25%", pg: "P11, P20" }
];
/* ---------- ISCN parser (เฉพาะรูปแบบที่สไลด์สอน) ---------- */
function parseLine(p) {
const L = { err: [], cells: null, gain: 0, loss: 0, rob: 0, sexAdd: 0, toks: [] };
let t = p.trim();
const cm = t.match(/\[(\d+)\]$/);
if (cm) { L.cells = +cm[1]; t = t.slice(0, cm.index); }
const f = t.split(",");
if (!/^\d+$/.test(f[0])) { L.err.push("ช่องแรกต้องเป็นจำนวนโครโมโซม"); return L; }
L.n = +f[0];
L.sx = f[1] || "";
if (!/^[XY]+$/.test(L.sx)) { L.err.push("ช่องที่ 2 ต้องเป็นโครโมโซมเพศ (เช่น XX, XY, X) แต่พบ \"" + L.sx + "\""); return L; }
f.slice(2).forEach((a) => {
let m;
if ((m = a.match(/^([+\-])(\d{1,2}|X|Y)$/))) { if (m[1] === "+") L.gain++; else L.loss++; L.toks.push(["whole", a]); }
else if ((m = a.match(/^\+der\((\d+|X|Y)\)t\((\d+|X|Y);(\d+|X|Y)\)\(([pq][\d.]+);([pq][\d.]+)\)$/))) { L.gain++; L.toks.push(["+der", a]); }
else if ((m = a.match(/^(rob|der)\((\d+);(\d+)\)\(q10;q10\)$/))) {
if (ACRO.indexOf(m[2]) < 0 || ACRO.indexOf(m[3]) < 0) L.err.push("Robertsonian เกิดได้เฉพาะ acrocentric (13,14,15,21,22)");
L.rob++; L.toks.push(["rob", a]);
}
else if (/^t\((\d+|X|Y);(\d+|X|Y)\)\(([pq][\d.]+);([pq][\d.]+)\)$/.test(a)) L.toks.push(["t", a]);
else if (/^t\(/.test(a)) L.err.push("translocation ต้องระบุจุดแตกหัก (band) ในวงเล็บที่สอง");
else if ((m = a.match(/^(del|dup)\((\d+|X|Y)\)\(([pq][\d.]+)\)$/))) { if (/[XY]/.test(m[2])) L.sexAdd++; L.toks.push([m[1], a]); }
else if ((m = a.match(/^inv\((\d+|X|Y)\)\(([pq][\d.]+[pq][\d.]+)\)$/))) { if (/[XY]/.test(m[1])) L.sexAdd++; L.toks.push(["inv", a]); }
else if ((m = a.match(/^i\((X|Y|\d+)[pq]\)$/))) { if (/[XY]/.test(m[1])) L.sexAdd++; L.toks.push(["i", a]); }
else if ((m = a.match(/^r\((X|Y|\d+)\)$/))) { if (/[XY]/.test(m[1])) L.sexAdd++; L.toks.push(["r", a]); }
else L.err.push("อ่านสัญลักษณ์ \"" + a + "\" ไม่ออก");
});
L.ploidy = Math.max(2, Math.round(L.n / 23));
L.calc = 22 * L.ploidy + L.sx.length + L.sexAdd + L.gain - L.loss - L.rob;
if (!L.err.length && L.calc !== L.n) L.err.push("นับได้ " + L.calc + " แท่ง แต่เขียนไว้ " + L.n);
L.sex = L.sx.indexOf("Y") >= 0 ? "M" : "F";
return L;
}
function parse(s) {
const r = { mos: false, lines: [], err: [] };
let t = String(s).trim();
if (/^mos\s+/.test(t)) { r.mos = true; t = t.replace(/^mos\s+/, ""); }
t.split("/").forEach((p) => { const L = parseLine(p); r.lines.push(L); r.err = r.err.concat(L.err); });
if (r.lines.length > 1) r.mos = true;
r.ok = !r.err.length; r.n = r.lines[0].n; r.sex = r.lines[0].sex;
if (r.mos && r.lines.every((l) => l.cells)) { const tot = r.lines.reduce((a, l) => a + l.cells, 0); r.pct = r.lines.map((l) => Math.round((l.cells / tot) * 100)); }
return r;
}
/* ---------- SVG ideogram ---------- */
let clipN = 0;
const H = 200, W = 18;
function geom(sp) {
const c = sp.c || sp.a, L = LEN[c], C = CEN[c];
const pl = L * C * H, ql = L * (1 - C) * H;
const col = sp.col || "n";
switch (sp.t) {
case "m": return { pl, ql, p: [[1, "m"]], q: [[1, "m"]], dash: 1 };
case "dp": return { pl: pl * (1 - sp.f), ql, p: [[1, "n"]], q: [[1, "n"]], ghost: pl * sp.f };
case "di": return { pl, ql, p: [[1, "n"]], q: [[sp.at, "n"], [.16, "gap"], [1 - sp.at - .16, "n"]], mark: pl + ql * (sp.at + .08) };
case "rob": { const qa = LEN[sp.a] * (1 - CEN[sp.a]) * H, qb = LEN[sp.b] * (1 - CEN[sp.b]) * H; return { pl: qa, ql: qb, p: [[1, "n"]], q: [[1, "b"]], hl: sp.hl }; }
case "der": {
const pa = LEN[sp.a] * CEN[sp.a] * H, qa = LEN[sp.a] * (1 - CEN[sp.a]) * H, qb = LEN[sp.b] * (1 - CEN[sp.b]) * H;
const ql2 = qa * sp.fa + qb * (1 - sp.fb);
return { pl: pa, ql: ql2, p: [[1, sp.ca]], q: [[qa * sp.fa / ql2, sp.ca], [1 - qa * sp.fa / ql2, sp.cb]], hl: sp.hl };
}
case "iq": return { pl: ql, ql, p: [[1, "h"]], q: [[1, "h"]] };
case "inv": return { pl, ql, p: [[.5, "n"], [.5, "h"]], q: [[.3, "h"], [.7, "n"]], br: 1, bp: pl * .5, bq: ql * .3 };
case "r": return { pl: 18, ql: 18, ring: 1 };
default: return { pl, ql, p: [[1, col]], q: [[1, col]] };
}
}
function arm(x, y, len, segs, cls) {
const id = "kc" + ++clipN, rx = Math.min(W / 2, len / 2);
let s = '<clipPath id="' + id + '"><rect x="' + x + '" y="' + y + '" width="' + W + '" height="' + len + '" rx="' + rx + '"/></clipPath><g clip-path="url(#' + id + ')">';
let yy = y;
segs.forEach(([f, c]) => { const h = f * len; s += '<rect class="k-' + c + '" x="' + x + '" y="' + yy + '" width="' + W + '" height="' + (h + .5) + '"/>'; yy += h; });
[.3, .62].forEach((b) => { if (len > 22) s += '<rect class="k-band" x="' + x + '" y="' + (y + len * b) + '" width="' + W + '" height="3"/>'; });
return s + '</g><rect class="k-out' + (cls || "") + '" x="' + x + '" y="' + y + '" width="' + W + '" height="' + len + '" rx="' + rx + '"/>';
}
function chrom(x, cy, sp) {
const g = geom(sp);
if (g.ring) return '<circle class="k-h k-ring" cx="' + (x + W / 2) + '" cy="' + cy + '" r="16"/><circle class="k-bg" cx="' + (x + W / 2) + '" cy="' + cy + '" r="7"/>';
const oc = g.dash ? " k-dash" : g.hl ? " k-hl" : "";
let s = "";
if (g.dash) return '<rect class="k-dash" x="' + x + '" y="' + (cy - g.pl) + '" width="' + W + '" height="' + (g.pl - 1) + '" rx="7"/><rect class="k-dash" x="' + x + '" y="' + (cy + 1) + '" width="' + W + '" height="' + g.ql + '" rx="7"/>';
if (g.ghost) s += '<rect class="k-dash" x="' + x + '" y="' + (cy - g.pl - g.ghost) + '" width="' + W + '" height="' + g.ghost + '" rx="7"/>';
s += arm(x, cy - g.pl, g.pl - 1, g.p, oc) + arm(x, cy + 1, g.ql, g.q, oc);
s += '<rect class="k-cen" x="' + (x - 1) + '" y="' + (cy - 1.5) + '" width="' + (W + 2) + '" height="3" rx="1.5"/>';
if (g.mark) s += '<path class="k-mk" d="M' + (x + W + 9) + " " + (cy + g.mark - g.pl - 5) + " l-6 5 l6 5 z\"/>";
if (g.br) s += '<path class="k-br" d="M' + (x - 4) + " " + (cy - g.bp) + " h-3 v" + (g.bp + g.bq) + ' h3"/>';
return s;
}
function ideogram(groups) {
clipN = Math.floor(Math.random() * 1e6);
let maxP = 0, maxQ = 0;
groups.forEach((gr) => gr.cs.forEach((sp) => { const g = geom(sp); maxP = Math.max(maxP, g.pl + (g.ghost || 0)); maxQ = Math.max(maxQ, g.ql); }));
const cy = maxP + 10;
let x = 14, body = "";
groups.forEach((gr) => {
const x0 = x;
gr.cs.forEach((sp) => { body += chrom(x, cy, sp); x += W + 12; });
const gw = x - 12 - x0;
body += '<text class="k-lab" x="' + (x0 + gw / 2) + '" y="' + (cy + maxQ + 18) + '" text-anchor="middle">' + gr.lab + "</text>";
x += 26;
});
const w = Math.max(x - 12, 140), h = cy + maxQ + 26;
return '<svg class="k-svg" viewBox="0 0 ' + w + " " + h + '" style="width:min(100%,' + Math.round(w * 1.35) + 'px);height:auto" role="img" aria-label="ideogram">' + body + "</svg>";
}
/* ---------- question generation ---------- */
const rnd = (n) => Math.floor(Math.random() * n);
const shuf = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a) => a[rnd(a.length)];
function distract(it, field, k) {
const same = shuf(B.filter((b) => b !== it && b[field] !== it[field] && b.g === it.g));
const other = shuf(B.filter((b) => b !== it && b[field] !== it[field] && b.g !== it.g));
const out = [];
same.concat(other).forEach((b) => { if (out.length < k && out.indexOf(b[field]) < 0) out.push(b[field]); });
return out;
}
function nearMiss(it) {
const s = it.s, out = [];
if (it.g === "mos") return ["mos 47,XX,+21[8]/46,XX[12]", "mos 47,XY,+21[12]/46,XY[8]", "47,XX,+21"];
if (it.g !== "sexc" && it.g !== "sexs" && it.g !== "poly") { if (/,XX/.test(s)) out.push(s.replace(",XX", ",XY")); else if (/,XY/.test(s)) out.push(s.replace(",XY", ",XX")); }
const n = it.n, alt = it.g === "str" && /rob|der\(14/.test(s) ? (n === 45 ? 46 : 45) : n + (pick([1, -1]));
out.push(s.replace(/^\d+/, String(alt)));
return out;
}
const TYPES = { a: "ISCN → ความหมาย", b: "โรค → ISCN", c: "หาจุดผิด", d: "กลไก/ผลตามมา" };
function gen(mode, forceId) {
let ty = mode === "mix" ? pick(["a", "a", "b", "b", "c", "d", "d"]) : mode;
if (forceId) ty = "a";
if (ty === "c") {
const e = pick(E);
return { ty, e, prompt: e.ctx, iscn: e.s, opts: shuf(e.o.map((t, i) => ({ t, ok: i === 0 }))), w: e.w, pg: e.pg, it: B.find((b) => b.s === e.fix) };
}
if (ty === "d") {
const pool = B.filter((b) => b.qs);
const it = pick(pool), q = pick(it.qs);
return { ty, it, prompt: q.q, iscn: it.s, opts: shuf(q.o.map((t, i) => ({ t, ok: i === 0 }))), w: q.w, pg: q.pg, showIdeo: 1 };
}
const it = forceId ? B.find((b) => b.id === forceId) : pick(B);
if (ty === "a") {
const o = [it.mean].concat(distract(it, "mean", 3));
return { ty, it, prompt: "karyotype นี้หมายถึงอะไร", iscn: it.s, opts: shuf(o.map((t, i) => ({ t, ok: i === 0 }))), w: "", pg: it.pg };
}
let o = [it.s];
nearMiss(it).forEach((x) => { if (o.length < 3 && o.indexOf(x) < 0) o.push(x); });
distract(it, "s", 4).forEach((x) => { if (o.length < 4 && o.indexOf(x) < 0) o.push(x); });
return { ty: "b", it, prompt: "เลือก ISCN ที่ตรงกับ: " + it.desc, iscn: null, opts: shuf(o.map((t, i) => ({ t, ok: i === 0, mono: 1 }))), w: "", pg: it.pg };
}
/* ---------- worked solution ---------- */
function countTxt(n, it) {
if (n === 46) return "46 = จำนวนปกติ (2n)" + (it && it.g === "str" && /\+21/.test(it.s) ? " — แต่ดูส่วนความผิดปกติ" : "");
if (n === 45) return "45 = ขาด 1 แท่ง (หรือ 2 แท่งรวมเป็น 1)";
if (n === 47) return "47 = เกิน 1 แท่ง";
if (n === 48) return "48 = เกิน 2 แท่ง";
if (n === 49) return "49 = เกิน 3 แท่ง";
if (n === 69) return "69 = 3 × 23 (3n) → polyploidy";
return String(n);
}
function sexTxt(sx) {
const x = (sx.match(/X/g) || []).length, y = (sx.match(/Y/g) || []).length;
if (sx === "XX") return "XX = หญิง";
if (sx === "XY") return "XY = ชาย";
if (sx === "X") return "X ตัวเดียว = หญิง (ไม่มี Y)";
return sx + " = " + (y ? "มี Y → ชาย" : "ไม่มี Y → หญิง") + " · X " + x + " แท่ง" + (y ? " · Y " + y + " แท่ง" : "");
}
function steps(it, esc) {
if (!it) return "";
const P = parse(it.s);
let h = '<ol class="k-steps">';
P.lines.forEach((L, i) => {
const pre = P.lines.length > 1 ? "<b>cell line " + (i + 1) + (L.cells ? " [" + L.cells + " เซลล์" + (P.pct ? " = " + P.pct[i] + "%" : "") + "]" : "") + ":</b> " : "";
h += "<li>" + pre + "จำนวน: <code>" + L.n + "</code> → " + esc(countTxt(L.n, it)) + "</li>";
h += "<li>" + pre + "โครโมโซมเพศ: <code>" + esc(L.sx) + "</code> → " + esc(sexTxt(L.sx)) + "</li>";
});
h += "<li>ความผิดปกติ: " + esc(it.ab) + "</li>";
h += "<li><b>สรุป:</b> " + esc(it.name) + "</li></ol>";
return h;
}
const CSS = `.st-karyo{display:flex;flex-direction:column;gap:12px}
.st-karyo .k-top{display:flex;flex-wrap:wrap;gap:6px}
.st-karyo .k-top .chip{min-height:40px}
.st-karyo .k-score{display:flex;gap:14px;flex-wrap:wrap;font-size:13.5px;color:var(--mut)}
.st-karyo .k-score b{color:var(--ink)}
.st-karyo .k-tag{font-size:12px;color:var(--ai);font-weight:600;letter-spacing:.02em}
.st-karyo .k-q{font-size:16px;line-height:1.55;margin:6px 0 10px;color:var(--ink)}
.st-karyo .k-iscn{font-family:ui-monospace,Consolas,"Courier New",monospace;font-size:clamp(17px,5vw,24px);font-weight:700;background:var(--sub);border:1px solid var(--line);border-radius:12px;padding:12px 14px;margin:4px 0 12px;word-break:break-all;color:var(--ink)}
.st-karyo .k-opts{display:flex;flex-direction:column;gap:8px}
.st-karyo .k-opt{min-height:46px;text-align:left;padding:10px 14px;border-radius:12px;border:1.5px solid var(--line);background:var(--paper);color:var(--ink);font:inherit;font-size:15px;line-height:1.45;cursor:pointer;width:100%}
.st-karyo .k-opt.mono{font-family:ui-monospace,Consolas,monospace;font-size:15.5px;word-break:break-all}
.st-karyo .k-opt.ok{border-color:var(--pine);background:var(--pine-soft)}
.st-karyo .k-opt.bad{border-color:var(--shu);background:var(--shu-soft)}
.st-karyo .k-opt:disabled{cursor:default}
.st-karyo .k-sol{margin-top:12px;border-top:1px dashed var(--line);padding-top:12px;font-size:14.5px;line-height:1.6}
.st-karyo .k-res{font-weight:700;margin-bottom:6px}
.st-karyo .k-res.ok{color:var(--pine)}.st-karyo .k-res.bad{color:var(--shu)}
.st-karyo .k-steps{margin:6px 0;padding-left:20px}
.st-karyo .k-steps li{margin:3px 0}
.st-karyo code{font-family:ui-monospace,Consolas,monospace;background:var(--sub);padding:1px 5px;border-radius:6px}
.st-karyo .k-fig{background:var(--sub);border-radius:12px;padding:10px;margin:10px 0;text-align:center;overflow-x:auto}
.st-karyo .k-leg{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;font-size:12px;color:var(--mut);margin-top:4px}
.st-karyo .k-leg i{display:inline-block;width:12px;height:12px;border-radius:3px;vertical-align:-1px;margin-right:4px;border:1.5px solid}
.st-karyo .k-src{font-size:12.5px;color:var(--mut);margin-top:6px}
.st-karyo .k-next{margin-top:12px;min-height:44px;width:100%}
.st-karyo .k-n{fill:var(--ai-soft)}.st-karyo .k-h{fill:var(--shu-soft)}.st-karyo .k-b{fill:var(--pine-soft)}
.st-karyo .k-gap{fill:var(--paper);stroke:var(--shu);stroke-width:1.5;stroke-dasharray:3 2}.st-karyo .k-band{fill:var(--ink);opacity:.16}
.st-karyo .k-out{fill:none;stroke:var(--ai);stroke-width:1.5}.st-karyo .k-out.k-hl{stroke:var(--shu);stroke-width:2.5}
.st-karyo .k-dash{fill:none;stroke:var(--shu);stroke-width:1.5;stroke-dasharray:4 3}
.st-karyo .k-cen{fill:var(--ink);opacity:.55}
.st-karyo .k-mk{fill:var(--shu)}.st-karyo .k-br{fill:none;stroke:var(--shu);stroke-width:2}
.st-karyo .k-ring{stroke:var(--shu);stroke-width:2}.st-karyo .k-bg{fill:var(--sub)}
.st-karyo .k-lab{font-size:11px;fill:var(--mut);font-family:inherit}
@media(min-width:760px){.st-karyo .k-opts{display:grid;grid-template-columns:1fr 1fr}}`;
T[ID] = {
title: "อ่านคาริโอไทป์และ ISCN",
sub: "อ่าน 47,XY,+21 · rob(14;21) · t(11;22) · mos ให้ออกว่าเป็นโรคอะไร ผลต่อลูกเป็นอย่างไร",
lec: ["L08"],
icon: "🧬",
_t: { parse, B, E, gen, ideogram },
mount(el, api) {
if (!document.getElementById("st-" + ID)) { const st = document.createElement("style"); st.id = "st-" + ID; st.textContent = CSS; document.head.appendChild(st); }
const esc = api.esc;
const S = Object.assign({ ok: 0, tot: 0, streak: 0, best: 0 }, api.load("stats") || {});
let mode = "mix", cur = null, ans = null, recent = [];
function next(forceId) {
let q, tries = 0;
do { q = gen(mode, forceId); tries++; } while (!forceId && tries < 8 && recent.indexOf(q.prompt + (q.iscn || "")) >= 0);
recent.push(q.prompt + (q.iscn || "")); if (recent.length > 6) recent.shift();
cur = q; ans = null; render();
}
function legend() { return '<div class="k-leg"><span><i style="background:var(--ai-soft);border-color:var(--ai)"></i>ปกติ</span><span><i style="background:var(--shu-soft);border-color:var(--shu)"></i>เกิน/เปลี่ยน</span><span><i style="background:var(--pine-soft);border-color:var(--pine)"></i>ชิ้นส่วนอีกคู่</span><span><i style="border-color:var(--shu);border-style:dashed"></i>หายไป</span></div>'; }
function render() {
const q = cur;
let h = '<div class="k-top">' + [["mix", "ผสม"]].concat(Object.keys(TYPES).map((k) => [k, TYPES[k]])).map(([k, t]) => '<button class="chip' + (mode === k ? " on" : "") + '" data-mode="' + k + '">' + esc(t) + "</button>").join("") + "</div>";
h += '<div class="k-score"><span>ถูก <b>' + S.ok + "</b>/" + S.tot + "</span><span>ติดต่อกัน <b>" + S.streak + "</b></span><span>สถิติ <b>" + S.best + "</b></span><span>คลัง " + B.length + " karyotype · " + E.length + " ข้อหาจุดผิด</span></div>";
h += '<div class="card"><div class="k-tag">' + esc(TYPES[q.ty]) + "</div>";
if (q.ty === "c") h += '<div class="k-q">ใบรายงานนี้เขียนสำหรับ: <b>' + esc(q.prompt) + "</b><br>ผิดตรงไหน?</div>";
else h += '<div class="k-q">' + esc(q.prompt) + "</div>";
if (q.iscn) h += '<div class="k-iscn">' + esc(q.iscn) + "</div>";
h += '<div class="k-opts">' + q.opts.map((o, i) => {
let c = "k-opt" + (o.mono ? " mono" : "");
if (ans !== null) { if (o.ok) c += " ok"; else if (i === ans) c += " bad"; }
return '<button class="' + c + '" data-i="' + i + '"' + (ans !== null ? " disabled" : "") + ">" + esc(o.t) + "</button>";
}).join("") + "</div>";
if (ans !== null) {
const right = q.opts[ans].ok;
h += '<div class="k-sol"><div class="k-res ' + (right ? "ok" : "bad") + '">' + (right ? "ถูกต้อง ✓" : "ยังไม่ถูก — คำตอบคือข้อที่ไฮไลต์เขียว") + "</div>";
if (q.ty === "c") {
const P = parse(q.e.s);
h += '<div><b>ถอดทีละส่วน</b><ol class="k-steps"><li>ตรวจรูปแบบ/การนับ: ' + (P.ok ? "รูปแบบถูกและนับจำนวนตรง" : esc(P.err.join(" · "))) + "</li><li>เทียบกับผู้ป่วย: " + esc(q.w) + "</li><li>ที่ถูกควรเขียน: <code>" + esc(q.e.fix) + "</code></li></ol></div>";
} else {
if (q.w) h += "<div><b>เหตุผล:</b> " + esc(q.w) + "</div>";
h += '<div><b>อ่าน ' + '<code>' + esc(q.it.s) + "</code> ทีละส่วน</b>" + steps(q.it, esc) + "</div>";
}
if (q.it) h += '<div class="k-fig">' + ideogram(q.it.ideo) + legend() + "</div>";
h += '<div class="k-src">อิงสไลด์ L08 Chromosomal Disorders [' + esc(q.pg) + "]</div>";
h += '<button class="btn pri k-next" data-act="next">ข้อต่อไป →</button></div>';
}
h += "</div>";
el.innerHTML = '<div class="st-karyo">' + h + "</div>";
}
el.onclick = (ev) => {
const b = ev.target.closest("button"); if (!b || !el.contains(b)) return;
if (b.dataset.mode) { mode = b.dataset.mode; api.sfx && api.sfx("tap"); next(); return; }
if (b.dataset.act === "next") { next(); return; }
if (b.dataset.i != null && ans === null) {
ans = +b.dataset.i; const ok = cur.opts[ans].ok;
S.tot++; if (ok) { S.ok++; S.streak++; S.best = Math.max(S.best, S.streak); } else S.streak = 0;
api.save("stats", S); api.sfx && api.sfx(ok ? "ok" : "bad"); render();
}
};
this._el = el;
next(window.__karyoForce);
},
unmount() { if (this._el) this._el.onclick = null; }
};
})();
