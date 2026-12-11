(function () {
  const T = (window.STUDY_TOOLS = window.STUDY_TOOLS || {});

  // ---------- วิธีตรวจ (ชื่อสั้น) ----------
  const M = {
    karyo: "G-banding karyotype", fish: "FISH", cma: "Chromosomal microarray (CMA)", snp: "SNP microarray",
    qfpcr: "QF-PCR", nipt: "NIPT", mlpa: "MLPA", mspcr: "Methylation test (MS-PCR / MS-MLPA)",
    sanger: "Sanger sequencing", panel: "Targeted gene panel (NGS)", wes: "Whole exome sequencing (WES)",
    wgs: "Whole genome sequencing (WGS)", lr: "Long-read sequencing", fpcr: "Fluorescent PCR (fragment analysis)",
    southern: "Southern blot", northern: "Northern blot", western: "Western blot", aspcr: "Allele-specific PCR (ARMS)",
    rflp: "PCR-RFLP", mpcr: "Multiplex PCR", qpcr: "Real-time PCR (qPCR)", rtpcr: "RT-PCR", rtqpcr: "RT-qPCR"
  };

  // ---------- ตารางเทียบ: [key, ตรวจอะไรได้, พลาด/ข้อจำกัด, resolution, เวลา/หลอด, อ้างอิง] ----------
  const TAB = [
    ["karyo", "จำนวน + โครงสร้างโครโมโซมทั้งชุด รวม balanced translocation/inversion · บอกกลไกได้ (ใช้ให้คำปรึกษา)", "ความผิดปกติเล็กกว่า 5–10 Mb (microdeletion) · methylation · UPD", "5–10 Mb · น้ำคร่ำ ≥400 / เลือด ≥550 band", "1–3 สัปดาห์ (ต้องเพาะเลี้ยงเซลล์) · Heparin ห้ามแช่แข็ง", "L08 P50, P53"],
    ["fish", "เฉพาะตำแหน่ง probe · interphase นับ 13/18/21/X/Y, mosaic ระดับต่ำดีที่สุด · metaphase เช่น 22q11.2, SRY", "ตำแหน่งที่ไม่มี probe (ไม่ดูทั้ง genome) · methylation", "ขนาด probe", "interphase 1–2 วัน (ไม่ต้องเพาะเลี้ยง) · Heparin", "L08 P51, P53"],
    ["cma", "copy number ทั้ง genome ในครั้งเดียว: microdeletion/microduplication (loss/gain) · isodisomic UPD, LOH", "balanced translocation/inversion · methylation · array CGH ไม่เห็น UPD", "เล็กมาก (kb)", "ไม่ระบุ · EDTA", "L08 P52–P54"],
    ["snp", "region of homozygosity → ชี้แนะ UPD", "สไลด์ไม่ระบุเพิ่ม", "ไม่ระบุ", "ไม่ระบุ", "L08 P54 · L09 P32 · L10 P27"],
    ["qfpcr", "aneuploidy chr 13, 18, 21, X, Y (STR 3–5 markers/โครโมโซม; ปกติ 1:1 · trisomy 1:1:1 หรือ 2:1)", "structural (inversion/translocation) · โครโมโซมอื่น · ผลผิดปกติต้องยืนยันด้วย karyotype", "แยก STR ต่างกันไม่กี่ bp", "3–5 วัน · EDTA (น้ำคร่ำ, CVS, cord blood)", "L09 P35–P39"],
    ["nipt", "คัดกรอง aneuploidy จาก cfDNA (มาจากรก) ในเลือดแม่ ด้วย NGS นับสัดส่วน reads ต่อโครโมโซม", "เป็น screening ไม่ใช่ diagnosis · ACOG/ACMG แนะนำเฉพาะ T13/18/21", "—", "GA ≥ 10 สัปดาห์ · Streck cfDNA tube", "L10 P30–P31 · L09 P5"],
    ["mlpa", "deletion/duplication ระดับ exon ของยีนเป้าหมาย (DMD 79 exons, SMA, CMT, Marfan) · MS-MLPA = methylation", "point mutation · repeat expansion · chromosomal", "ระดับ exon", "ไม่ระบุ · EDTA", "L09 P40–P41, P46"],
    ["mspcr", "methylation status (imprinting) · PWS/AS: MS-PCR+MS-MLPA พบ 99% PWS / 80% AS", "gene mutation (เช่น UBE3A) ต้อง sequencing", "—", "ไม่ระบุ · EDTA", "L09 P30–P33 · L08 P54"],
    ["sanger", "gold standard: point mutation/SNV, small INDEL (~1–10 bp) ใน region ที่รู้ · ใช้ยืนยันผล NGS", "large del/dup · ต้องรู้ target ออกแบบ primer · ทีละ region แพงขึ้นตามจำนวนยีน", "อ่าน 500–1000 bp/ครั้ง · error ต่ำสุด", "ช้า (days ต่อ run) · EDTA", "L10 P13–P18, P52–P53 · L09 P46"],
    ["panel", "SNV/small INDEL ในยีนที่เลือก · depth สูง แม่นยำ · incidental findings น้อย", "ยีนนอก panel / novel cause · repeat, large SV, UPD", "depth สูงกว่า WES/WGS", "สั้นกว่า WES/WGS · EDTA", "L10 P25–P26, P54"],
    ["wes", "SNV/small INDEL ใน exon ทั้งหมด (~1–2% genome แต่มี 85% ของ clinically relevant variants) · นิยมทางคลินิกที่สุด", "non-coding · large del/dup (ยาก) · repeat expansion · translocation · UPD", "coverage สม่ำเสมอน้อยกว่า panel", "เร็วกว่า WGS · EDTA", "L10 P25–P27, P39"],
    ["wgs", "coding + non-coding · variant เกือบทุกแบบ · SV ดีกว่า WES/panel · depth สม่ำเสมอที่สุด", "repeat expansion (+/−) · UPD · แพงที่สุด ข้อมูลมาก แปลผล non-coding ยาก", "ทั้ง genome", "นานที่สุด · EDTA", "L10 P25–P27, P56 · L09 P46"],
    ["lr", "อ่านสายยาวจาก DNA โมเลกุลเดี่ยว ไม่ต้อง fragment/PCR: large SV, repeat expansion (Fragile X CGG > 200), + SNV/small INDEL", "แพง · error สูงกว่า NGS · ต้องใช้ bioinformatics/ผู้เชี่ยวชาญ", "~10 kb ต่อ read", "เร็วสำหรับ WGS (P52) · EDTA", "L10 P47–P55"],
    ["fpcr", "repeat expansion / repeated DNA sequence · แยก fragment ขนาดใกล้กันด้วย capillary electrophoresis", "point mutation", "ต่างกันไม่กี่ bp", "ไม่ระบุ", "L09 P19, P35, P46"],
    ["southern", "DNA fragment ขนาดใหญ่ (kb) · methylation status (เอกสาร D3 ยกตัวอย่าง Fragile X)", "สไลด์ไม่ระบุ", "kb", "ไม่ระบุ · DNA", "L09 P43, P46 · L10 D3"],
    ["northern", "RNA · ปริมาณ RNA/ระดับ gene expression", "ไม่ใช่ DNA หรือโปรตีน", "—", "RNA", "L09 P44, P46"],
    ["western", "protein expression / gene function (antibody)", "ไม่ใช่ DNA หรือ RNA", "แยกตาม MW", "Protein", "L09 P45, P46"],
    ["aspcr", "known point mutation / SNP (primer 3′ mismatch → extend ไม่ได้)", "unknown mutation · del/dup · repeat", "1 nucleotide", "ไม่ระบุ · DNA", "L09 P29, P46"],
    ["rflp", "known point mutation, deletion, dup/insertion ที่เปลี่ยน restriction site", "unknown variant", "—", "ไม่ระบุ · DNA", "L09 P19, P34"],
    ["mpcr", "หลาย target ในหลอดเดียว เช่น SRY 254 bp + internal control 300 bp", "primer หลายคู่ → nonspecific products ต้อง optimize", "—", "ไม่ระบุ · DNA", "L09 P20–P21"],
    ["qpcr", "DNA: deletion/duplication, point mutation, viral load DNA virus (fluorescence ทุก cycle)", "repeat expansion", "—", "ไม่ระบุ · DNA", "L09 P24–P27, P46"],
    ["rtpcr", "gene expression มี/ไม่มี (RNA → cDNA → PCR, endpoint)", "ไม่บอกปริมาณ", "—", "RNA", "L09 P23, P27"],
    ["rtqpcr", "ระดับ gene expression เชิงปริมาณ · viral load RNA virus", "ไม่ใช่ DNA template", "—", "RNA", "L09 P27–P28"]
  ];

  // ---------- คลังเคส: id, l=อ้างอิง, s=โจทย์, d=สงสัยอะไร, k=ชนิดความผิดปกติ/สิ่งที่ต้องการ, o=ตัวเลือก, a=คำตอบ, w=ทำไมดีสุด, n=ทำไมตัวอื่นด้อยกว่า ----------
  const B = [
    { id: "down", l: "L08 P50, P76 · L09 P39", s: "ทารกแรกเกิด ตัวอ่อนปวกเปียก หน้าแบน หางตาเฉียงขึ้น เส้นลายมือตัดขวาง มี murmur แพทย์ต้องการยืนยันและรู้กลไก (free trisomy หรือ translocation) เพื่อบอกโอกาสเกิดซ้ำ",
      d: "Down syndrome", k: "จำนวนโครโมโซม + ต้องรู้โครงสร้าง/กลไก", o: ["karyo", "qfpcr", "cma", "nipt"], a: "karyo",
      w: "Karyotype ดูทั้งจำนวนและโครงสร้างโครโมโซมทุกแท่ง จึงแยก 47,+21 จาก Robertsonian translocation ได้ (บอกกลไกได้ → ใช้ให้คำปรึกษา)",
      n: { qfpcr: "บอก trisomy 21 ได้เร็ว แต่ตรวจ structural (translocation) ไม่ได้ และผลผิดปกติต้องยืนยันด้วย karyotype อยู่ดี", cma: "เห็นว่า 21 เกิน (gain) แต่ไม่บอกว่าอยู่ในรูป translocation หรือไม่ (CMA ไม่เห็นการจัดเรียง)", nipt: "เป็นการคัดกรองก่อนคลอดจากเลือดแม่ ไม่ใช่การวินิจฉัยในทารกที่คลอดแล้ว" } },
    { id: "rob", l: "L08 P47, P77", s: "ทารก Down syndrome ผล karyotype 46,XX,der(14;21)(q10;q10),+21 พ่อแม่ถามว่าลูกคนต่อไปจะเป็นอีกไหม ควรส่งตรวจอะไรต่อ",
      d: "Translocation Down → หาพ่อหรือแม่ที่เป็นพาหะ balanced Robertsonian", k: "Balanced translocation ในพ่อแม่", o: ["karyo", "cma", "wes", "qfpcr"], a: "karyo",
      w: "ส่ง karyotype ของพ่อและแม่ เพราะพาหะ balanced มีสารพันธุกรรมครบแต่อยู่ผิดที่ ต้องดูโครงสร้างโครโมโซมจึงเห็น",
      n: { cma: "CMA วัดได้แค่ copy number — พาหะ balanced ไม่มีส่วนขาด/เกิน จึงไม่เห็น", wes: "NGS short-read ตรวจ translocation/large SV ได้ยาก (WES report ระบุว่าไม่ครอบคลุม translocation)", qfpcr: "ดูแค่จำนวนโครโมโซม 13/18/21/X/Y ตรวจ structural ไม่ได้" } },
    { id: "rpl", l: "L08 P16, P53, P76", s: "คู่สามีภรรยาสุขภาพดี แท้งเองติดต่อกัน 3 ครั้ง ลูกคนแรกพิการหลายระบบ",
      d: "พ่อหรือแม่อาจเป็นพาหะ balanced translocation/inversion", k: "Balanced rearrangement", o: ["karyo", "cma", "nipt", "wes"], a: "karyo",
      w: "Karyotype ทั้งคู่ เห็น balanced translocation/inversion ได้ (พาหะ balanced = คนปกติที่อาจมีลูก unbalanced)",
      n: { cma: "CMA ไม่เห็น balanced translocation/inversion เพราะไม่มีการเปลี่ยน copy number", nipt: "เป็นการคัดกรองทารกระหว่างตั้งครรภ์ ไม่ได้ตรวจหาพาหะในพ่อแม่", wes: "อ่านเฉพาะ exon แบบ short-read ตรวจ translocation/inversion ได้ยาก" } },
    { id: "turner", l: "L08 P49, P68, P76", s: "เด็กหญิง 15 ปี ตัวเตี้ยมาก ยังไม่มีประจำเดือน คอสั้นเป็นปีก",
      d: "Turner syndrome (45,X หรือ mosaic/structural X)", k: "จำนวน/โครงสร้างโครโมโซมเพศ", o: ["karyo", "sanger", "mlpa", "nipt"], a: "karyo",
      w: "Karyotype เห็น 45,X, mosaic และ X ผิดรูปแบบ i(Xq)/del(Xp)/r(X) — primary amenorrhea เป็นข้อบ่งชี้ส่งตรวจโครโมโซม",
      n: { sanger: "อ่านลำดับเบสทีละ region สำหรับ point mutation ตรวจความผิดปกติระดับโครโมโซมไม่ได้", mlpa: "ตรวจ del/dup ของ exon ในยีนเป้าหมาย ตาราง P46 ระบุ chromosomal abnormalities ✗", nipt: "ใช้คัดกรองทารกในครรภ์จากเลือดแม่ ไม่ใช่ตรวจเด็กอายุ 15 ปี" } },
    { id: "kline", l: "L08 P49, P69", s: "ชาย 28 ปี รูปร่างสูง อัณฑะเล็กแข็ง มีบุตรยาก ตรวจน้ำอสุจิไม่พบตัวอสุจิ",
      d: "Klinefelter syndrome (47,XXY)", k: "จำนวนโครโมโซมเพศ", o: ["karyo", "sanger", "mspcr", "aspcr"], a: "karyo",
      w: "Infertility เป็นข้อบ่งชี้ตรวจโครโมโซม karyotype นับได้ว่ามี X เกิน (47,XXY หรือ mosaic/48,XXXY)",
      n: { sanger: "ใช้หา point mutation/small INDEL ในยีน ไม่นับจำนวนโครโมโซม", mspcr: "ดู methylation status (เช่น PWS/AS) ไม่ได้ออกแบบมานับโครโมโซม", aspcr: "ตรวจได้เฉพาะ known point mutation" } },
    { id: "wil", l: "L08 P73, P78", s: "เด็กชาย 2 ขวบ หัวใจมีเสียง murmur แคลเซียมในเลือดสูง พัฒนาการช้า ช่างพูดเป็นมิตรมาก karyotype ที่ระดับ 550 แถบ ปกติ",
      d: "Williams syndrome (microdeletion 7q11.23)", k: "Microdeletion (เล็กกว่าที่ karyotype เห็น)", o: ["fish", "karyo", "wes", "mspcr"], a: "fish",
      w: "FISH ด้วย probe 7q11.23 เห็น microdeletion ที่ karyotype มองไม่เห็น (สไลด์ให้ FISH หรือ CMA)",
      n: { karyo: "ไม่เห็นความผิดปกติที่เล็กกว่า 5–10 Mb ทำซ้ำก็ปกติเหมือนเดิม", wes: "short-read NGS/WES ตรวจ large deletion ได้ยาก และไม่ใช่วิธีที่สไลด์แนะนำสำหรับ microdeletion", mspcr: "ตรวจ methylation — ใช้กับ imprinting disorder เช่น PWS/AS ไม่ใช่ Williams" } },
    { id: "digeorge", l: "L08 P51, P71–P72", s: "ทารกแรกเกิด tetralogy of Fallot ชักจากแคลเซียมต่ำ ต่อมไทมัสเล็ก เพดานโหว่",
      d: "DiGeorge (22q11.2 deletion)", k: "Microdeletion ตำแหน่งที่รู้", o: ["fish", "karyo", "qfpcr", "sanger"], a: "fish",
      w: "Metaphase FISH probe 22q11.2: target probe หาย 1 สัญญาณ ขณะที่ control probe ครบ 2 = deletion (หรือใช้ CMA ก็ได้)",
      n: { karyo: "microdeletion มัก < 5 Mb ซึ่งต่ำกว่า resolution ของ karyotype (5–10 Mb)", qfpcr: "ดูเฉพาะ aneuploidy 13/18/21/X/Y ไม่ครอบคลุม 22q11.2", sanger: "อ่านได้ ~1000 bp ต่อครั้ง และตรวจ large deletion ได้ยาก" } },
    { id: "mca", l: "L08 P52–P53 · L10 P33", s: "เด็ก 3 ขวบ พัฒนาการช้า ใบหน้าผิดปกติ พิการแต่กำเนิดหลายระบบ ไม่เข้ากลุ่มอาการใดชัด ต้องการหา microdeletion/microduplication ทั่วทั้ง genome ในการตรวจครั้งเดียว",
      d: "CNV ที่ไม่รู้ตำแหน่ง", k: "Copy number ทั้ง genome (ไม่รู้ตำแหน่ง)", o: ["cma", "fish", "karyo", "mspcr"], a: "cma",
      w: "CMA วัด copy number ทั่ว genome ในครั้งเดียว ละเอียดระดับ kb (เป็นส่วนหนึ่งของ Tier 1 สำหรับ GDD/ID ร่วมกับ exome)",
      n: { fish: "ตรวจได้เฉพาะตำแหน่งที่เลือก probe — ต้องเดาตำแหน่งก่อน", karyo: "ไม่เห็น CNV ที่เล็กกว่า 5–10 Mb", mspcr: "ตรวจ methylation เฉพาะยีน ไม่ได้สแกน copy number ทั้ง genome" } },
    { id: "marker", l: "L08 P15, P52", s: "ผล karyotype พบโครโมโซมแท่งเล็กเกินมา 1 แท่ง (marker chromosome) ไม่ทราบว่ามาจากโครโมโซมใด",
      d: "Marker chromosome ที่ไม่ทราบที่มา", k: "ส่วนเกินที่ต้องระบุที่มา", o: ["cma", "sanger", "qfpcr", "nipt"], a: "cma",
      w: "สไลด์ให้ระบุที่มาของ marker ด้วย FISH/CMA — CMA เห็นว่าส่วนไหนของ genome มี copy เกิน (gain)",
      n: { sanger: "อ่านลำดับเบสในบริเวณที่รู้ ไม่บอกว่าชิ้นโครโมโซมมาจากไหน", qfpcr: "ดู STR เฉพาะ chr 13/18/21/X/Y เท่านั้น", nipt: "เป็นการคัดกรองก่อนคลอดจากเลือดแม่" } },
    { id: "pncma", l: "L08 P49, P52 · L09 P5, P9", s: "ตั้งครรภ์ 20 สัปดาห์ อัลตราซาวด์พบความผิดปกติหลายระบบ เจาะน้ำคร่ำแล้ว ต้องการหา microdeletion/duplication ทั่ว genome จาก DNA ที่สกัดได้",
      d: "Fetal CNV ที่ไม่รู้ตำแหน่ง", k: "Copy number ทั้ง genome (prenatal)", o: ["cma", "qfpcr", "karyo", "nipt"], a: "cma",
      w: "Prenatal CMA ใช้ DNA (EDTA/น้ำคร่ำ) วัด copy number ทั่ว genome ระดับ kb",
      n: { qfpcr: "เร็ว แต่ดูได้แค่ 13, 18, 21, X, Y — ตรวจโครโมโซมอื่นไม่ได้", karyo: "เห็นทั้ง genome แต่ไม่เห็นสิ่งที่เล็กกว่า 5–10 Mb", nipt: "เป็น screening จากเลือดแม่ ไม่ใช่ diagnosis จากน้ำคร่ำ" } },
    { id: "qf", l: "L09 P36–P39", s: "หญิงตั้งครรภ์อายุ 39 ปี เจาะน้ำคร่ำแล้ว ครอบครัวกังวลมาก ต้องการผล aneuploidy ที่พบบ่อย (13, 18, 21, X, Y) ภายในไม่กี่วัน",
      d: "Common aneuploidy ก่อนคลอด", k: "Aneuploidy 13/18/21/X/Y — ต้องการความเร็ว", o: ["qfpcr", "karyo", "wes", "mlpa"], a: "qfpcr",
      w: "QF-PCR ใช้ STR 3–5 markers ต่อโครโมโซม ได้ผลใน 3–5 วัน ข้อบ่งชี้ตรงทั้ง advanced maternal age และ parental anxiety",
      n: { karyo: "ต้องเพาะเลี้ยงเซลล์ 1–3 สัปดาห์ — ช้ากว่าที่ต้องการ (แต่ใช้ยืนยันผลผิดปกติ)", wes: "อ่านเฉพาะ exon ไม่ได้ออกแบบนับโครโมโซม (ตาราง P46: WES ✗ chromosomal)", mlpa: "ตรวจ del/dup ระดับ exon; ตาราง P46 MLPA × chromosomal = ✗" } },
    { id: "mosaic", l: "L08 P51, P53", s: "สงสัย mosaic ระดับต่ำของ trisomy (เซลล์ผิดปกติเพียงส่วนน้อย) ต้องการวิธีที่ตรวจ mosaic ระดับต่ำได้ดีที่สุด",
      d: "Low-level mosaicism", k: "นับจำนวนโครโมโซมในเซลล์จำนวนมาก", o: ["fish", "karyo", "cma", "sanger"], a: "fish",
      w: "Interphase FISH ไม่ต้องเพาะเลี้ยง นับจุดสีได้ในเซลล์จำนวนมาก ตาราง P53 ให้ FISH 'ดีที่สุด' สำหรับ mosaic ระดับต่ำ",
      n: { karyo: "ตาราง P53: mosaic ระดับต่ำ = ยาก (นับได้จำนวนเซลล์จำกัด)", cma: "ตาราง P53: mosaic ระดับต่ำ = ยาก", sanger: "ไม่ได้ตรวจระดับโครโมโซม" } },
    { id: "nipt", l: "L10 P30–P31 · L09 P5", s: "หญิงตั้งครรภ์ 12 สัปดาห์ ไม่ต้องการหัตถการที่รุกล้ำ อยากคัดกรองความเสี่ยง trisomy 21 จากการเจาะเลือดตัวเอง",
      d: "คัดกรอง T13/18/21 แบบ non-invasive", k: "Aneuploidy screening จาก cfDNA", o: ["nipt", "qfpcr", "karyo", "wes"], a: "nipt",
      w: "NIPT ใช้ cfDNA (จากรก) ในเลือดแม่ ตรวจได้ตั้งแต่ ≥10 สัปดาห์ ใช้ NGS นับสัดส่วน reads ของ chr 21 (เก็บใน Streck tube)",
      n: { qfpcr: "ต้องใช้น้ำคร่ำ/CVS/เลือดสายสะดือ = ต้องทำหัตถการ", karyo: "ต้องได้เซลล์ทารกมาเพาะเลี้ยง (invasive)", wes: "อ่าน exon หา SNV ไม่ใช่การคัดกรอง aneuploidy จาก cfDNA" } },
    { id: "niptpos", l: "L08 P49, P55 · L10 P30", s: "ผล NIPT รายงานความเสี่ยงสูงต่อ trisomy 18 แพทย์ต้องการผลวินิจฉัย (diagnosis) ของทารก จึงเจาะน้ำคร่ำ ควรส่งตรวจอะไร",
      d: "ยืนยัน trisomy 18 หลัง screening ผิดปกติ", k: "Diagnosis จำนวนโครโมโซมจากเซลล์ทารก", o: ["karyo", "nipt", "sanger", "wes"], a: "karyo",
      w: "NIPT เป็น screening; ผลคัดกรองผิดปกติ (NIPT) เป็นข้อบ่งชี้ตรวจโครโมโซมก่อนคลอด → karyotype จากน้ำคร่ำดูจำนวน+โครงสร้าง",
      n: { nipt: "ทำซ้ำก็ยังเป็น screening จาก cfDNA ของรก ไม่ใช่ diagnosis", sanger: "ใช้หา point mutation ไม่ใช่นับโครโมโซม", wes: "ตาราง P46: WES ✗ chromosomal abnormalities" } },
    { id: "qfconf", l: "L09 P37–P39", s: "QF-PCR จากน้ำคร่ำ: marker บน chr 21 สองตัวที่ informative ให้ peak 2:1 และ 1:1:1 ขั้นต่อไปตามแนวทางในสไลด์คืออะไร",
      d: "QF-PCR บ่งชี้ trisomy 21", k: "ยืนยันผล QF-PCR ผิดปกติ", o: ["karyo", "nipt", "mlpa", "sanger"], a: "karyo",
      w: "สไลด์ระบุชัด: ผลผิดปกติของ QF-PCR ต้องยืนยันด้วยวิธีที่สอง เช่น karyotyping (และ karyotype ยังบอกโครงสร้าง/translocation ที่ QF-PCR ตรวจไม่ได้)",
      n: { nipt: "เป็นการคัดกรองจากเลือดแม่ ความเชื่อมั่นต่ำกว่าผลที่มีอยู่แล้ว ไม่ใช่การยืนยัน", mlpa: "ตรวจ del/dup ระดับ exon ไม่ใช่วิธียืนยัน aneuploidy ในสไลด์", sanger: "ไม่ได้ดูระดับโครโมโซม" } },
    { id: "pws", l: "L08 P54 · L09 P32", s: "ทารกตัวอ่อนปวกเปียกมาก ดูดนมไม่ดี ต่อมาเมื่อโตกินไม่หยุดจนอ้วน อวัยวะเพศเล็ก สงสัย Prader-Willi ควรส่งตรวจอะไรเป็นอันดับแรก",
      d: "Prader-Willi syndrome (imprinting 15q11-13)", k: "Methylation/imprinting", o: ["mspcr", "cma", "karyo", "wes"], a: "mspcr",
      w: "MS-PCR/MS-MLPA จับได้ทุกกลไกหลัก (deletion, UPD, IC defect) ≈ 99% ของ PWS — สไลด์: สงสัย PWS/AS ให้สั่ง methylation test ก่อน ไม่ใช่ CMA",
      n: { cma: "เห็นเฉพาะ deletion (~60–70%) แต่ไม่เห็นความผิดปกติ methylation และ array CGH ไม่เห็น UPD", karyo: "ไม่เห็น methylation และ deletion 15q11-13 เล็กกว่า resolution", wes: "NGS ตรวจ UPD ไม่ได้ และไม่เห็น methylation" } },
    { id: "as", l: "L08 P54 · L09 P32", s: "เด็ก 3 ขวบ พัฒนาการช้ารุนแรง เดินเซ ชัก หัวเราะง่ายอารมณ์ดีผิดปกติ สงสัย Angelman การตรวจลำดับแรกคือ",
      d: "Angelman syndrome (imprinting 15q11-13)", k: "Methylation/imprinting", o: ["mspcr", "cma", "fish", "wes"], a: "mspcr",
      w: "Methylation test (MS-PCR/MS-MLPA) เป็น first-line พบ ≈ 80% ของ AS (deletion, paternal UPD, IC defect)",
      n: { cma: "สไลด์ย้ำ: สงสัย PWS/AS ให้สั่ง methylation ก่อน ไม่ใช่ CMA (CMA ไม่เห็น methylation)", fish: "เห็นได้เฉพาะ deletion ตำแหน่ง probe พลาด UPD และ IC defect", wes: "ไม่เห็น methylation/UPD" } },
    { id: "upd", l: "L08 P54 · L09 P32 · L10 P27", s: "เด็กที่ MS-PCR ยืนยัน PWS แล้ว แต่ไม่พบ deletion 15q11-13 แพทย์ต้องการหลักฐานว่าเป็น uniparental disomy",
      d: "Maternal UPD 15", k: "UPD", o: ["snp", "wes", "karyo", "sanger"], a: "snp",
      w: "SNP microarray เห็น region of homozygosity ซึ่งชี้แนะ UPD (ตาราง P32: UPD ตรวจด้วย MS-PCR, MS-MLPA, SNP microarray)",
      n: { wes: "สไลด์ L10: NGS ตรวจ UPD ไม่ได้", karyo: "UPD มีโครโมโซมครบ 2 แท่ง รูปร่างปกติ — karyotype มองไม่เห็น", sanger: "ลำดับเบสไม่เปลี่ยนใน UPD จึงอ่านไม่เห็นความผิดปกติ" } },
    { id: "ube3a", l: "L09 P32", s: "เด็กอาการเข้าได้กับ Angelman ชัดเจน แต่ methylation test ปกติ ควรตรวจอะไรต่อ",
      d: "Angelman จาก UBE3A mutation (~10%)", k: "Point mutation/small INDEL ในยีนเดียวที่รู้", o: ["sanger", "mspcr", "cma", "karyo"], a: "sanger",
      w: "ตาราง P32: specific gene mutation (UBE3A) ต้องใช้ sequencing — ยีนเดียวที่รู้ → Sanger",
      n: { mspcr: "ทำแล้วปกติ — mutation ใน UBE3A ไม่ได้เปลี่ยน methylation pattern", cma: "ดู copy number ไม่เห็น point mutation", karyo: "ไม่เห็นความผิดปกติระดับนิวคลีโอไทด์" } },
    { id: "dmd", l: "L09 P40–P41", s: "เด็กชาย 5 ขวบ กล้ามเนื้อต้นขาอ่อนแรง ลุกจากพื้นลำบาก สงสัย DMD ต้องการตรวจ deletion/duplication ของทุก exon ในยีน DMD",
      d: "DMD/BMD (del/dup 65–80%)", k: "Exon deletion/duplication ในยีนที่รู้", o: ["mlpa", "sanger", "karyo", "qfpcr"], a: "mlpa",
      w: "MLPA ตรวจ del/dup ทั้ง 79 exons พร้อมกัน — peak ของ exon ที่ขาดหายไป (เช่น exon 3–7)",
      n: { sanger: "ตรวจ large deletion/duplication ได้ยาก และอ่านได้ทีละ ~1000 bp", karyo: "ไม่เห็นการขาดของ exon ซึ่งเล็กกว่า 5–10 Mb", qfpcr: "ดูเฉพาะ aneuploidy 13/18/21/X/Y" } },
    { id: "dmdseq", l: "L09 P41, P46", s: "เด็กชายอาการเข้าได้กับ DMD แต่ MLPA ไม่พบ deletion/duplication ใด ๆ ควรตรวจอะไรต่อ",
      d: "DMD จาก point mutation/small INDEL (20–35%)", k: "Sequence change ในยีนที่รู้", o: ["sanger", "mlpa", "karyo", "nipt"], a: "sanger",
      w: "สไลด์ระบุว่า point mutation/small INDEL ใน DMD (20–35%) ต้องใช้ sequencing — Sanger ตรวจ point mutation ได้ (✓ แดงในตาราง P46)",
      n: { mlpa: "ตาราง P46: MLPA ✗ point mutation — ทำซ้ำก็ไม่เจอ", karyo: "ไม่เห็นการเปลี่ยนนิวคลีโอไทด์", nipt: "เป็นการคัดกรอง aneuploidy ก่อนคลอด" } },
    { id: "sma", l: "L09 P40", s: "ทารกกล้ามเนื้ออ่อนแรงรุนแรง สงสัย spinal muscular atrophy (SMA) ห้องแล็บมี kit สำหรับดู deletion/duplication ของยีนเป้าหมาย",
      d: "SMA", k: "Deletion/duplication ของยีนเป้าหมาย", o: ["mlpa", "karyo", "aspcr", "wes"], a: "mlpa",
      w: "สไลด์ยก SMA เป็นตัวอย่าง MLPA for diagnosis (multiplex PCR + hybridization ตรวจ del/dup)",
      n: { karyo: "ไม่เห็น deletion ระดับยีน", aspcr: "ตรวจได้เฉพาะ known point mutation ✗ del/dup", wes: "NGS short-read ตรวจ large del/dup ได้ยาก" } },
    { id: "rett", l: "L10 P16, P53, P56", s: "เด็กหญิง 2 ขวบ แพทย์ให้การวินิจฉัยทางคลินิกว่าเป็น classic Rett syndrome ต้องการตรวจยีนเพื่อยืนยัน",
      d: "Rett syndrome — MECP2 (point/small INDEL 90–95%)", k: "ยีนเดียวที่รู้ (1–2 candidate genes)", o: ["sanger", "cma", "karyo", "wgs"], a: "sanger",
      w: "Single gene testing: PCR ตามด้วย Sanger ของ MECP2 (algorithm: 1–2 candidate genes → Sanger) เช่นพบ c.502C>T",
      n: { cma: "จับ large del/dup ได้ (5–10%) แต่พลาด point mutation ซึ่งเป็นสาเหตุหลัก", karyo: "ไม่เห็นความผิดปกติระดับนิวคลีโอไทด์", wgs: "แพงที่สุด นานที่สุด ข้อมูลมาก — เกินจำเป็นเมื่อรู้ยีนแน่ชัด" } },
    { id: "rett2", l: "L10 P16", s: "เด็กหญิงอาการ classic Rett แต่ Sanger sequencing ของ MECP2 ไม่พบ variant ขั้นต่อไปที่เหมาะสม",
      d: "MECP2 large deletion/duplication (5–10%)", k: "Large del/dup ในยีนที่รู้", o: ["mlpa", "sanger", "aspcr", "wes"], a: "mlpa",
      w: "สไลด์: large deletions/duplications ของ MECP2 ตรวจด้วย qPCR, MLPA หรือ microarray",
      n: { sanger: "ตรวจ large del/dup ได้ยาก ทำซ้ำไม่ช่วย", aspcr: "ใช้ได้เฉพาะ known point mutation", wes: "WES ตรวจ large deletion/duplication ยังทำได้ยาก" } },
    { id: "famvar", l: "L10 P53, P56", s: "พี่ชายเป็นโรคจาก pathogenic variant ใน FBN1 ที่รู้ตำแหน่งแล้ว น้องสาวไม่มีอาการต้องการตรวจว่ามี variant เดียวกันไหม (predictive testing)",
      d: "Known familial variant", k: "Variant ตำแหน่งเดียวที่รู้แล้ว", o: ["sanger", "wes", "cma", "nipt"], a: "sanger",
      w: "Sanger เหมาะกับการตรวจเฉพาะตำแหน่ง variant ที่สนใจ แม่นยำสูง (gold standard ของ SNV) คุ้มค่าที่สุด",
      n: { wes: "อ่านทั้ง exome เกินจำเป็น แพงกว่า เสี่ยง incidental findings", cma: "ดู copy number ไม่เห็น SNV", nipt: "คัดกรอง aneuploidy ก่อนคลอด ไม่เกี่ยว" } },
    { id: "arms", l: "L09 P29, P46", s: "ห้องแล็บต้องตรวจ SNP G>T ตำแหน่งเดียวที่รู้แน่นอน ในตัวอย่างจำนวนมาก อยากอ่านผลบน agarose gel ง่าย ๆ ว่าเป็น G/G, G/T หรือ T/T",
      d: "Known point mutation/SNP", k: "Known point mutation", o: ["aspcr", "mlpa", "wes", "karyo"], a: "aspcr",
      w: "Allele-specific PCR: primer ที่ปลาย 3′ mismatch จะ extend ไม่ได้ → แถบเฉพาะ allele บอก genotype บนเจลได้",
      n: { mlpa: "ตาราง P46: MLPA ✗ point mutation", wes: "เกินจำเป็นสำหรับตำแหน่งเดียวที่รู้", karyo: "ไม่เห็นระดับนิวคลีโอไทด์" } },
    { id: "rflp", l: "L09 P19, P34", s: "variant ที่รู้แล้วทำให้เกิดตำแหน่งตัดของ restriction enzyme ต้องการ genotype จากรูปแบบแถบหลังตัด (uncut/cut)",
      d: "Known SNP ที่เปลี่ยน restriction site", k: "Known point mutation", o: ["rflp", "northern", "cma", "fish"], a: "rflp",
      w: "PCR-RFLP: ขยายแล้วตัดด้วย enzyme — 1 แถบ/3 แถบ/2 แถบ = homozygous uncut/heterozygous/homozygous cut",
      n: { northern: "ตรวจ RNA expression ไม่ใช่ genotype DNA", cma: "ดู copy number ไม่เห็น SNP เดี่ยวแบบนี้ (ไม่ใช่วิธีในสไลด์)", fish: "probe ระดับโครโมโซม ไม่แยกนิวคลีโอไทด์" } },
    { id: "sry", l: "L09 P20–P21", s: "ทารกอวัยวะเพศกำกวม ต้องการตรวจเร็วว่ามียีน SRY หรือไม่ ด้วย PCR บนเจลที่มี internal control ในหลอดเดียวกัน",
      d: "Disorder of sex development — ตรวจ SRY", k: "ตรวจหลาย target พร้อมกัน (SRY + control)", o: ["mpcr", "rtqpcr", "western", "mlpa"], a: "mpcr",
      w: "Multiplex PCR: primer 2 คู่ (internal control 300 bp + SRY 254 bp) — มีแถบ 254 bp = มี SRY",
      n: { rtqpcr: "ใช้ RNA วัดระดับ expression ไม่ใช่ตรวจว่ามียีนใน DNA", western: "ตรวจโปรตีน", mlpa: "ออกแบบสำหรับ del/dup ระดับ exon ไม่ใช่ตัวอย่างในสไลด์สำหรับ SRY" } },
    { id: "hd", l: "L09 P19, P35, P46 · L10 P27", s: "ชาย 40 ปี มีการเคลื่อนไหวผิดปกติแบบ chorea พ่อเป็นโรคเดียวกัน สงสัย Huntington ต้องการวัดขนาด repeat",
      d: "Huntington disease (repeat expansion)", k: "Repeat expansion", o: ["fpcr", "wes", "mlpa", "aspcr"], a: "fpcr",
      w: "Fluorescent PCR + capillary electrophoresis แยก fragment ที่ขนาดใกล้กันได้ — ตาราง P46: repeat expansion ✓ (แดง)",
      n: { wes: "NGS ตรวจ repeat expansion ยาก (HD เป็นตัวอย่างในสไลด์) วัดความยาว repeat ไม่แม่น", mlpa: "ตาราง P46: MLPA ✗ repeat expansion", aspcr: "ตาราง P46: allele-specific ✗ repeat expansion" } },
    { id: "fxlr", l: "L10 P50, P55 · D1", s: "เด็กชายสงสัย Fragile X ทีมต้องการนับจำนวน CGG repeat ที่ยาวมาก (> 200 ซ้ำ) ให้แม่นยำ ซึ่ง short-read ทำไม่ได้",
      d: "Fragile X full mutation (CGG > 200)", k: "Repeat expansion ขนาดใหญ่มาก", o: ["lr", "wes", "sanger", "qpcr"], a: "lr",
      w: "Long-read อ่าน DNA โมเลกุลเดี่ยว ~10 kb ไม่ต้อง PCR จึงคร่อมช่วง repeat ทั้งหมดและนับจำนวนซ้ำได้แม่น",
      n: { wes: "short-read หาจำนวนซ้ำไม่ได้แม่นยำ (P24 red box)", sanger: "อ่านได้ ~500–1000 bp ต่อครั้ง ตาราง P46: repeat ✓/✗ ขึ้นกับขนาด", qpcr: "ตาราง P46: real-time PCR ✗ repeat expansion" } },
    { id: "fxme", l: "L10 D3 · L09 P43, P46", s: "ต้องการดู methylation status ของบริเวณ repeat ใน Fragile X จาก DNA ขนาดใหญ่ระดับ kb ด้วยเทคนิค blotting",
      d: "Fragile X — methylation", k: "Methylation status + DNA fragment ขนาดใหญ่", o: ["southern", "northern", "western", "cma"], a: "southern",
      w: "เอกสาร D3 จัด Southern blot เป็นวิธีตรวจ methylation status (ยกตัวอย่าง Fragile X) และ Southern ใช้ดู DNA fragment ขนาดใหญ่ (kb)",
      n: { northern: "Northern = RNA (gene expression) ไม่ใช่ DNA", western: "Western = protein", cma: "CMA มองไม่เห็นความผิดปกติของ methylation" } },
    { id: "id", l: "L10 P29, P54, D2", s: "เด็กหญิง 4 ขวบ intellectual disability ร่วมกับ autism และพิการแต่กำเนิดหลายอย่าง CMA ปกติ อาการกว้างระบุโรคเฉพาะไม่ได้ ควรเลือก NGS แบบใดก่อน",
      d: "หลายยีนเป็นไปได้ ไม่มี candidate gene ชัด", k: "Unknown SNV/small INDEL ในหลายยีน", o: ["wes", "panel", "sanger", "lr"], a: "wes",
      w: "WES นิยมใช้ทางคลินิกมากที่สุดเพราะคุ้มค่า เหมาะกับอาการกว้าง ซับซ้อน (ASD, ID, DD, congenital anomalies)",
      n: { panel: "ตรวจได้เฉพาะยีนใน panel — ไม่มี strong candidate gene จึงเลือก panel ไม่ได้", sanger: "เหมาะกับ 1–2 ยีน; หลายยีนต้องทำหลายครั้ง แพงขึ้น", lr: "ใช้เมื่อสงสัย repeat/large SV หรือหลัง short-read ไม่พบ; แพง error สูงกว่า" } },
    { id: "hcm", l: "L10 P25, P54, P56", s: "ชายอายุ 30 ปี หัวใจหนาผิดปกติ มีประวัติญาติเสียชีวิตเฉียบพลันหลายคน อาการชัดว่าเป็น cardiomyopathy ซึ่งมีหลายยีนที่รู้แล้วว่าเกี่ยวข้อง",
      d: "Inherited cardiomyopathy", k: "Strong candidate genes (กลุ่มยีนที่รู้)", o: ["panel", "wgs", "sanger", "karyo"], a: "panel",
      w: "Targeted gene panel (cardiomyopathy panel) เหมาะเมื่ออาการชัดและรู้กลุ่มยีน — depth สูง แปลผลง่าย เร็ว incidental findings น้อย",
      n: { wgs: "แพงที่สุด นานที่สุด เสี่ยง incidental findings — แนะนำเมื่อ panel/WES ไม่พบ", sanger: "ยีนหลายตัว ต้องทำทีละ region แพงและช้า", karyo: "ไม่เห็น SNV/small INDEL" } },
    { id: "cancer", l: "L10 P25, D1", s: "หญิงที่ครอบครัวมีมะเร็งเต้านม รังไข่ และลำไส้ใหญ่หลายคน สงสัย hereditary cancer syndrome ซึ่งเกี่ยวกับยีนที่รู้แล้วหลายตัว",
      d: "Hereditary cancer predisposition", k: "กลุ่มยีนที่รู้ (strong candidates)", o: ["panel", "cma", "karyo", "aspcr"], a: "panel",
      w: "Cancer gene panel = ตัวอย่าง targeted sequencing ในสไลด์ ครอบคลุมยีนที่รู้ว่าเกี่ยวกับโรคพร้อมกัน",
      n: { cma: "ดู copy number ไม่เห็น SNV/small INDEL ซึ่งเป็นรูปแบบหลักที่ต้องหา", karyo: "ไม่เห็นระดับยีน", aspcr: "ตรวจเฉพาะ known point mutation — ยังไม่รู้ว่าเป็น variant ใด" } },
    { id: "wgs", l: "L10 P40, P56", s: "ผู้ป่วยอาการซับซ้อนทำ WES แล้ว พบเฉพาะ benign/likely benign variant ทีมยังสงสัยโรคพันธุกรรมมาก ต้องการ short-read NGS ที่ครอบคลุมกว่าเดิม",
      d: "WES negative", k: "Variant นอก exon / ที่ WES พลาด", o: ["wgs", "panel", "sanger", "aspcr"], a: "wgs",
      w: "สไลด์: WGS is currently recommended when pathogenic variants are not detected through targeted sequencing or WES — อ่าน non-coding และ SV ได้ดีกว่า",
      n: { panel: "แคบกว่า WES — ไม่เพิ่มโอกาสพบ", sanger: "ต้องรู้ target ก่อน ทีละ region", aspcr: "ต้องรู้ variant ล่วงหน้า" } },
    { id: "sv", l: "L10 P27", s: "ต้องเลือก short-read NGS ชนิดหนึ่งที่ตรวจ structural variant (เช่น CNV, inversion) ได้ดีที่สุดในกลุ่ม NGS",
      d: "สงสัย SV", k: "Structural variant ด้วย short-read", o: ["wgs", "wes", "panel", "sanger"], a: "wgs",
      w: "สไลด์ L10 P27: WGS is superior to WES or targeted sequencing for detection of structural variants",
      n: { wes: "ครอบเฉพาะ exon และตรวจ large del/dup ได้ยาก", panel: "ครอบเฉพาะยีนที่เลือก ด้อยกว่า WGS สำหรับ SV", sanger: "ตรวจ large del/dup/ins ได้ยาก" } },
    { id: "lrsv", l: "L10 P47, P50, P56", s: "ผู้ป่วยทำ WES/WGS แบบ short-read แล้วไม่พบคำตอบ สงสัย large structural variant ในบริเวณที่ short-read มี coverage ต่ำ (sequence gaps)",
      d: "Large SV ที่ short-read พลาด", k: "Large SV / complex region", o: ["lr", "wes", "sanger", "aspcr"], a: "lr",
      w: "Long-read map ได้เฉพาะตำแหน่งและคร่อม variant ขนาดใหญ่ (algorithm: repeat/SV → long-read)",
      n: { wes: "เป็น short-read เหมือนเดิม — gaps และ low coverage ยังอยู่", sanger: "อ่านทีละ ~1000 bp ตรวจ large del/dup ยาก", aspcr: "ต้องรู้ point mutation ล่วงหน้า" } },
    { id: "confirm", l: "L10 P27, P37, P53", s: "Targeted panel พบ pathogenic variant ที่จะใช้ตัดสินใจรักษา (clinically actionable) ตามแนวทางควรทำอะไรต่อ",
      d: "ยืนยันผล NGS", k: "SNV ตำแหน่งที่รู้แล้ว", o: ["sanger", "wes", "cma", "nipt"], a: "sanger",
      w: "ผล NGS ที่เป็น P/LP โดยเฉพาะ clinically actionable ควรยืนยันด้วยวิธีที่สอง — Sanger เป็น gold standard ของ single nucleotide change",
      n: { wes: "เป็น NGS เหมือนกัน — ไม่ใช่วิธีที่สองที่อิสระ", cma: "ไม่เห็น SNV", nipt: "คัดกรอง aneuploidy ก่อนคลอด" } },
    { id: "vus", l: "L10 P40, D2", s: "WES พบ VUS ในยีนที่เข้ากับอาการ แนะนำ segregation analysis ในพ่อแม่และพี่น้อง ควรตรวจญาติด้วยวิธีใด",
      d: "VUS ต้องดูการถ่ายทอดในครอบครัว", k: "Variant ตำแหน่งเดียวที่รู้แล้ว", o: ["sanger", "wgs", "karyo", "cma"], a: "sanger",
      w: "ตรวจตำแหน่ง variant เดียวในญาติหลายคน → Sanger เหมาะกับการตรวจเฉพาะตำแหน่ง variant ที่สนใจ แม่นยำ ไม่แพง",
      n: { wgs: "แพงที่สุด ข้อมูลมาก — เกินจำเป็นสำหรับตำแหน่งเดียว", karyo: "ไม่เห็นระดับนิวคลีโอไทด์", cma: "ดู copy number ไม่เห็น SNV" } },
    { id: "rtq", l: "L09 P27", s: "นักวิจัยต้องการวัดว่า mRNA ของยีนหนึ่งแสดงออกมากหรือน้อยเพียงใด (เชิงปริมาณ) ในเนื้อเยื่อผู้ป่วยเทียบกับปกติ",
      d: "ระดับ gene expression", k: "RNA เชิงปริมาณ", o: ["rtqpcr", "rtpcr", "qpcr", "western"], a: "rtqpcr",
      w: "RT-qPCR: RNA → cDNA → real-time PCR วัด fluorescence ทุก cycle ได้ระดับ expression เชิงปริมาณ",
      n: { rtpcr: "บอกได้แค่ มี/ไม่มี (endpoint บนเจล)", qpcr: "ใช้ DNA template — ไม่สะท้อน mRNA", western: "วัดโปรตีน ไม่ใช่ mRNA" } },
    { id: "wb", l: "L09 P45, P46", s: "ต้องการดูว่าผู้ป่วยสร้างโปรตีนจากยีนหนึ่งได้หรือไม่ โดยแยกโปรตีนตามน้ำหนักโมเลกุลแล้วจับด้วย antibody",
      d: "Protein expression", k: "Protein", o: ["western", "northern", "southern", "rtpcr"], a: "western",
      w: "Western blot: แยกโปรตีนตาม MW → membrane → labeled antibody จำเพาะ",
      n: { northern: "ตรวจ RNA ไม่ใช่โปรตีน", southern: "ตรวจ DNA fragment ไม่ใช่โปรตีน", rtpcr: "ตรวจ RNA (มี/ไม่มี) ไม่ใช่โปรตีน" } },
    { id: "qpcr", l: "L09 P11, P27", s: "หลัง sequencing ไม่พบ variant ต้องการวัด copy number ของ exon หนึ่ง (deletion/duplication analysis) ด้วยการวัด fluorescence ระหว่างปฏิกิริยาจาก DNA",
      d: "Exon deletion/duplication", k: "Del/dup เชิงปริมาณจาก DNA", o: ["qpcr", "rtpcr", "aspcr", "sanger"], a: "qpcr",
      w: "Real-time PCR (qPCR) ใช้ DNA วัดปริมาณ product ทุก cycle → ตรวจ deletions/duplications (GeneReviews ยกเป็นวิธี del/dup analysis)",
      n: { rtpcr: "ใช้ RNA และให้ผลแค่ มี/ไม่มี", aspcr: "ตาราง P46: ✗ large/small del/dup", sanger: "เพิ่งทำแล้วไม่พบ และตรวจ large del/dup ได้ยาก" } }
  ];

  const LECS = { L08: "Chromosomal Disorders", L09: "Conventional Genetic Testing", L10: "Next Generation Genetic Testing" };

  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  const CSS = `
.st-testpick{max-width:860px;margin:0 auto;overflow-wrap:anywhere}
.st-testpick .tp-top{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px}
.st-testpick .tp-top .chip{min-height:40px}
.st-testpick .tp-stat{margin-left:auto;display:flex;gap:10px;font-size:14px;color:var(--mut)}
.st-testpick .tp-stat b{color:var(--ink)}
.st-testpick .tp-tag{display:inline-block;font-size:12px;padding:2px 8px;border-radius:999px;background:var(--ai-soft);color:var(--ai-ink,var(--ai));margin-bottom:6px}
.st-testpick .tp-stem{font-size:16px;line-height:1.6;margin:4px 0 12px;color:var(--ink)}
.st-testpick .tp-opts{display:grid;gap:8px}
.st-testpick .tp-opt{min-height:44px;text-align:left;padding:10px 12px;border-radius:10px;border:1.5px solid var(--line);background:var(--paper);color:var(--ink);font:inherit;font-size:15px;cursor:pointer}
.st-testpick .tp-opt[disabled]{cursor:default}
.st-testpick .tp-opt.ok{border-color:var(--pine);background:var(--pine-soft)}
.st-testpick .tp-opt.bad{border-color:var(--shu);background:var(--shu-soft)}
.st-testpick .tp-res{margin-top:12px;padding:10px 12px;border-radius:10px;font-weight:600}
.st-testpick .tp-res.ok{background:var(--pine-soft);color:var(--pine)}
.st-testpick .tp-res.bad{background:var(--shu-soft);color:var(--shu)}
.st-testpick .tp-sol{margin-top:10px;line-height:1.6;font-size:15px}
.st-testpick .tp-sol ol{margin:6px 0;padding-left:22px}
.st-testpick .tp-sol li{margin:4px 0}
.st-testpick .tp-no{list-style:none;padding:0;margin:6px 0}
.st-testpick .tp-no li{padding:8px 10px;border-left:3px solid var(--shu);background:var(--sub);border-radius:6px;margin:6px 0}
.st-testpick .tp-no li.pick{border-left-color:var(--ai)}
.st-testpick .tp-src{font-size:13px;color:var(--mut);margin-top:8px}
.st-testpick .tp-nav{display:flex;gap:8px;margin-top:12px}
.st-testpick .tp-nav .btn{min-height:44px;flex:1}
.st-testpick .tp-grid{display:grid;gap:10px}
.st-testpick .tp-m h4{margin:0 0 6px;font-size:15px;color:var(--ink)}
.st-testpick .tp-m dl{margin:0;display:grid;grid-template-columns:88px 1fr;gap:4px 8px;font-size:13.5px;line-height:1.5}
.st-testpick .tp-m dt{color:var(--mut)}
.st-testpick .tp-m dd{margin:0;color:var(--ink)}
.st-testpick .tp-rule{font-size:14px;line-height:1.7;margin:0;padding-left:20px}
@media(min-width:760px){.st-testpick .tp-grid{grid-template-columns:1fr 1fr}.st-testpick .tp-opts{grid-template-columns:1fr 1fr}}
`;

  let root = null;

  T["testpick"] = {
    title: "เลือกวิธีตรวจให้ถูกเคส",
    sub: "เคสสั้น → เลือก karyotype / FISH / CMA / PCR / Sanger / NGS / long-read ให้เหมาะ พร้อมเหตุผลว่าทำไมตัวอื่นด้อยกว่า",
    lec: ["L08", "L09", "L10"], icon: "🧪",
    bank: B, methods: M, table: TAB,
    mount(el, api) {
      const esc = api && api.esc ? api.esc : (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
      const sfx = (n) => { try { api && api.sfx && api.sfx(n); } catch (e) {} };
      if (!document.getElementById("st-testpick")) {
        const st = document.createElement("style"); st.id = "st-testpick"; st.textContent = CSS; document.head.appendChild(st);
      }
      const saved = (api && api.load && api.load("stats")) || {};
      const S = { streak: saved.streak || 0, best: saved.best || 0, done: saved.done || 0, ok: saved.ok || 0 };
      let view = "drill", deck = shuffle(B.map((_, i) => i)), pos = 0, cur = null, picked = null;
      root = el;

      function next() {
        if (pos >= deck.length) { deck = shuffle(B.map((_, i) => i)); pos = 0; }
        const q = B[deck[pos++]];
        cur = { q, opts: shuffle(q.o) }; picked = null;
      }
      next();

      function top() {
        return `<div class="tp-top">
          <button class="chip${view === "drill" ? " on" : ""}" data-act="v" data-v="drill">ฝึกเลือกวิธีตรวจ</button>
          <button class="chip${view === "table" ? " on" : ""}" data-act="v" data-v="table">ตารางเทียบวิธีตรวจ</button>
          ${view === "drill" ? `<div class="tp-stat"><span>streak <b>${S.streak}</b></span><span>best <b>${S.best}</b></span><span>ถูก <b>${S.ok}/${S.done}</b></span></div>` : ""}
        </div>`;
      }

      function drill() {
        const q = cur.q;
        let h = `<div class="card"><span class="tp-tag">เคส ${pos}/${B.length} · ${esc(q.l.split(" ")[0])}</span>
          <div class="tp-stem">${esc(q.s)}</div><div class="tp-opts">`;
        cur.opts.forEach((k) => {
          let cls = "";
          if (picked) { if (k === q.a) cls = " ok"; else if (k === picked) cls = " bad"; }
          h += `<button class="tp-opt${cls}" data-act="pick" data-k="${k}"${picked ? " disabled" : ""}>${esc(M[k])}</button>`;
        });
        h += `</div>`;
        if (picked) {
          const right = picked === q.a;
          h += `<div class="tp-res ${right ? "ok" : "bad"}">${right ? "ถูกต้อง ✓" : "ยังไม่ใช่ — คำตอบคือ " + esc(M[q.a])}</div>
          <div class="tp-sol"><b>วิธีคิดทีละขั้น</b><ol>
            <li>สงสัยอะไร: ${esc(q.d)}</li>
            <li>ชนิดความผิดปกติ/สิ่งที่ต้องการ: ${esc(q.k)}</li>
            <li>เลือก <b>${esc(M[q.a])}</b> — ${esc(q.w)}</li>
            <li>ตัดตัวเลือกอื่น:</li></ol>
            <ul class="tp-no">${cur.opts.filter((k) => k !== q.a).map((k) => `<li class="${k === picked ? "pick" : ""}"><b>${esc(M[k])}</b>${k === picked ? " (ที่เลือก)" : ""}: ${esc(q.n[k])}</li>`).join("")}</ul>
            <div class="tp-src">อิงสไลด์ ${esc(q.l)}</div></div>
          <div class="tp-nav"><button class="btn pri" data-act="next">ข้อต่อไป →</button></div>`;
        }
        return h + `</div>`;
      }

      function table() {
        let h = `<div class="card"><h3 style="margin:0 0 6px">ตารางเทียบวิธีตรวจ</h3>
          <p class="small mut" style="margin:0 0 8px">หลักเลือก (L09 P46 · L10 P56 · L08 P53–P54)</p>
          <ul class="tp-rule">
            <li>จำนวน/โครงสร้างโครโมโซม, balanced translocation → karyotype</li>
            <li>microdeletion ตำแหน่งที่สงสัย → FISH · ไม่รู้ตำแหน่ง → CMA</li>
            <li>aneuploidy ก่อนคลอดเร็ว → QF-PCR (ยืนยัน karyotype) · คัดกรองจากเลือดแม่ → NIPT</li>
            <li>PWS/AS → methylation test ก่อน (ไม่ใช่ CMA) · UPD → MS-PCR / SNP array</li>
            <li>exon del/dup → MLPA / qPCR · known point mutation → ARMS / PCR-RFLP / Sanger</li>
            <li>1–2 ยีน → Sanger · กลุ่มยีนชัด → panel · อาการกว้าง → WES → WGS · repeat/SV → long-read</li>
          </ul></div><div class="tp-grid" style="margin-top:10px">`;
        TAB.forEach((r) => {
          h += `<div class="card tp-m"><h4>${esc(M[r[0]])}</h4><dl>
            <dt>ตรวจได้</dt><dd>${esc(r[1])}</dd><dt>พลาด/ข้อจำกัด</dt><dd>${esc(r[2])}</dd>
            <dt>Resolution</dt><dd>${esc(r[3])}</dd><dt>เวลา/ตัวอย่าง</dt><dd>${esc(r[4])}</dd>
            <dt>อ้างอิง</dt><dd>อิงสไลด์ ${esc(r[5])}</dd></dl></div>`;
        });
        return h + `</div>`;
      }

      function render() { el.innerHTML = `<div class="st-testpick">${top()}${view === "drill" ? drill() : table()}</div>`; }

      el.onclick = function (e) {
        const b = e.target.closest("[data-act]"); if (!b || !el.contains(b)) return;
        const act = b.getAttribute("data-act");
        if (act === "v") { view = b.getAttribute("data-v"); sfx("tap"); render(); }
        else if (act === "pick" && !picked) {
          picked = b.getAttribute("data-k");
          const right = picked === cur.q.a;
          S.done++; if (right) { S.ok++; S.streak++; if (S.streak > S.best) S.best = S.streak; } else S.streak = 0;
          try { api && api.save && api.save("stats", S); } catch (e2) {}
          sfx(right ? "ok" : "bad"); render();
        } else if (act === "next") { next(); sfx("tap"); render(); el.scrollIntoView && el.scrollIntoView({ block: "start" }); }
      };
      render();
    },
    unmount() { if (root) { root.onclick = null; root = null; } }
  };
})();
