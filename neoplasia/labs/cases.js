/* ห้องเคส: one patient, four decisions (first look, tissue, extent or name, mechanism). Cases are built from a seed,
   and the answers come from the same rules as the other labs (micro.js slides, stage.js groups).
   Patients are made-up animals; the criteria are the human ones. Standard pathology, compare with the lecturer's slides. */
(() => {
"use strict";
const TAU = Math.PI * 2, INK = "#2B2622";
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const mix = (a, b, t) => a + (b - a) * t;

/* ---------- patients ---------- */
const WHO = [["คุณหมี", "#C08A5E", "#F2DEC4"], ["คุณกระต่าย", "#F6EFE6", "#FFFFFF"], ["คุณจิ้งจอก", "#EF9C50", "#FFF6EA"], ["คุณแพนด้า", "#FBF8F2", "#FFFFFF"], ["คุณตูบ", "#E6C48F", "#FFF4DF"], ["คุณโคอาล่า", "#A9B6C4", "#E9EFF4"]];
function patient(k, happy, gown = "#8FD3C8") {
  const [, fur, pale] = WHO[k], S = `stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`, two = f => f(-1) + f(1), X = (s, x) => 130 + s * x;
  const ears = [
    () => two(s => `<circle cx="${X(s, 58)}" cy="56" r="23" fill="${fur}" ${S}/><circle cx="${X(s, 58)}" cy="57" r="10" fill="${pale}"/>`),
    () => two(s => `<g transform="rotate(${s * 9} ${X(s, 34)} 60)"><ellipse cx="${X(s, 34)}" cy="22" rx="17" ry="50" fill="${fur}" ${S}/><ellipse cx="${X(s, 34)}" cy="26" rx="7" ry="35" fill="#F6B6C1"/></g>`),
    () => two(s => `<path d="M${X(s, 70)} 86L${X(s, 74)} 14L${X(s, 18)} 54Z" fill="${fur}" ${S}/><path d="M${X(s, 62)} 66L${X(s, 64)} 34L${X(s, 38)} 53Z" fill="${INK}"/>`),
    () => two(s => `<circle cx="${X(s, 58)}" cy="56" r="23" fill="${INK}" ${S}/>`),
    () => "",
    () => two(s => `<circle cx="${X(s, 78)}" cy="76" r="35" fill="${fur}" ${S}/><circle cx="${X(s, 80)}" cy="78" r="19" fill="${pale}"/>`)][k]();
  const over = k === 4 ? two(s => `<path d="M${X(s, 54)} 60C${X(s, 92)} 56 ${X(s, 104)} 116 ${X(s, 86)} 142C${X(s, 66)} 142 ${X(s, 58)} 104 ${X(s, 54)} 60Z" fill="#B98348" ${S}/>`) : k === 3 ? two(s => `<ellipse cx="${X(s, 30)}" cy="108" rx="18" ry="22" transform="rotate(${s * 24} ${X(s, 30)} 108)" fill="${INK}"/>`) : k === 2 ? two(s => `<path d="M130 128C${X(s, 30)} 112 ${X(s, 58)} 116 ${X(s, 71)} 124C${X(s, 66)} 158 ${X(s, 36)} 175 130 175Z" fill="${pale}"/>`) : "";
  const eye = k === 3 ? "#fff" : INK, eyes = happy ? two(s => `<path d="M${X(s, 30) - 10} 110q10 -13 20 0" fill="none" stroke="${eye}" stroke-width="5" stroke-linecap="round"/>`) : two(s => `<circle cx="${X(s, 30)}" cy="108" r="7.5" fill="${eye}"/><circle cx="${X(s, 30) + 2.6}" cy="105" r="2.5" fill="${k === 3 ? INK : "#fff"}"/><path d="M${X(s, 40)} 90L${X(s, 22)} 85" stroke="${k === 3 ? "#fff" : INK}" stroke-width="${k === 3 ? 0 : 4}" stroke-linecap="round"/>`);
  const nose = k === 5 ? `<ellipse cx="130" cy="124" rx="12" ry="18" fill="${INK}"/>` : `<ellipse cx="130" cy="137" rx="27" ry="20" fill="${pale}"/><path d="M121 126h18q-2 10 -9 10t-9 -10Z" fill="${k === 1 ? "#E98A9C" : INK}"/>`;
  const mouth = happy ? `<path d="M118 145q12 14 24 0" fill="none" ${S}/>` : `<path d="M121 151q9 -8 18 0" fill="none" ${S}/>`;
  return `<g><path d="M46 292C42 214 80 178 130 178C180 178 218 214 214 292Z" fill="${gown}" ${S}/><path d="M104 181L130 214L156 181" fill="${fur}" ${S}/>${[[78, 232], [104, 252], [156, 250], [182, 230], [130, 238]].map(p => `<path d="M${p[0] - 5} ${p[1]}h10M${p[0]} ${p[1] - 5}v10" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/>`).join("")}${ears}<ellipse cx="130" cy="112" rx="75" ry="66" fill="${fur}" ${S}/><clipPath id="hd${k}"><ellipse cx="130" cy="112" rx="72.500" ry="63.500"/></clipPath>${k === 4 ? over : `<g clip-path="url(#hd${k})">${over}</g>`}${nose}${eyes}${mouth}${two(s => `<ellipse cx="${X(s, 52)}" cy="130" rx="10" ry="6" fill="#F28B8B" opacity="${happy ? .75 : .4}"/>`)}${two(s => `<ellipse cx="${X(s, 46)}" cy="276" rx="21" ry="16" fill="${k === 3 ? INK : fur}" ${S}/>`)}</g>`;
}
const room = (k, happy) => `<svg class="cscene" viewBox="0 0 640 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="640" height="420" fill="#DDF0EE"/><rect y="322" width="640" height="98" fill="#B9DAD6"/><path d="M0 322H640" stroke="${INK}" stroke-width="4"/>
  <g stroke="${INK}" stroke-width="4" stroke-linejoin="round"><rect x="22" y="34" width="92" height="112" rx="8" fill="#fff"/><rect x="540" y="150" width="70" height="172" rx="8" fill="#F7E7C6"/><path d="M540 206H610M540 264H610"/></g><g fill="${INK}"><circle cx="575" cy="178" r="4"/><circle cx="575" cy="235" r="4"/><circle cx="575" cy="293" r="4"/><rect x="58" y="50" width="20" height="5"/><rect x="50" y="68" width="14" height="5"/><rect x="72" y="68" width="14" height="5"/><rect x="42" y="86" width="12" height="5"/><rect x="62" y="86" width="12" height="5"/><rect x="82" y="86" width="12" height="5"/><rect x="40" y="104" width="8" height="5"/><rect x="56" y="104" width="8" height="5"/><rect x="72" y="104" width="8" height="5"/><rect x="88" y="104" width="8" height="5"/></g>
  <ellipse cx="180" cy="400" rx="150" ry="20" fill="#8FBDB8"/><g transform="translate(50 100) scale(1.06)">${patient(k, happy)}</g></svg>`;

/* ---------- soft tissue pictures ---------- */
function soft(cv, kind, mal, seed) {
  const r = rng(seed), S = window.NeoLab.micro.sprites(), g = cv.getContext("2d"), W = cv.width, H = cv.height, pick = a => a[r() * a.length | 0], F = 1 / 37;
  const nuc = (k, x, y, rx, ry, rot = r() * 3) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(rx * F, ry * F); g.drawImage(pick(S[k]), -44, -44); g.restore(); };
  const ell = (x, y, a, b, rot, f, s, w = 2) => { g.beginPath(); g.ellipse(x, y, a, b, rot, 0, TAU); if (f) { g.fillStyle = f; g.fill(); } if (s) { g.strokeStyle = s; g.lineWidth = w; g.stroke(); } };
  const odd = (x, y, q, st = 1) => r() < .045 ? (ell(x, y, q * 1.5, q * 1.4, 0, "rgba(252,232,240,.9)"), nuc(pick(["meta", "ana", "tri"]), x, y, q * 1.25, q * 1.25)) : nuc("aty", x, y, q * (1 + r() * .7) * st, q * (.7 + r() * .4));
  const grid = (sp, f) => { for (let y = -sp, j = 0; y < H + sp; y += sp * .86, j++) for (let x = -sp + (j % 2) * sp / 2; x < W + sp; x += sp) f(x + (r() - .5) * sp * .3, y + (r() - .5) * sp * .3); };
  if (kind === "fat") {
    g.fillStyle = mal ? "#EBB9CF" : "#EFC3D3"; g.fillRect(0, 0, W, H);
    if (!mal) grid(76, (x, y) => { ell(x, y, 39 + r() * 4, 36 + r() * 4, r() * 3, "#FFFBFB", "#DE9DB8", 2.4); if (r() < .3) { const a = r() * TAU; nuc("fib", x + Math.cos(a) * 38, y + Math.sin(a) * 36, 9, 2.6, a + Math.PI / 2); } });
    else grid(48, (x, y) => { const q = r(); if (q < .28) { const R = 15 + r() * 20; ell(x, y, R, R * .92, 0, "#FFFBFB", "#D98FB0"); } else if (q < .46) { ell(x, y, 25, 23, 0, "#F6DCE6", "#D08BAC"); for (let i = 0; i < 5; i++) { const a = i * 1.26 + r(); ell(x + Math.cos(a) * 14, y + Math.sin(a) * 13, 6.5, 6, 0, "#FFFDFD", "#D9A0BA", 1.2); } nuc("aty", x, y, 9, 7); } else odd(x, y, 9 + r() * 7); });
  } else if (kind === "smooth") {
    g.fillStyle = "#EFB4C8"; g.fillRect(0, 0, W, H); const p = r() * 6, A = (x, y) => .5 * Math.sin(x / 210 + p) + .7 * Math.sin(y / 170 + p * 2) + (x + y * .4 > W * .7 ? 1.1 : 0); g.lineCap = "round";
    for (let i = 0; i < 1500; i++) { const x = r() * W, y = r() * H, a = A(x, y), L = 30 + r() * 46; g.strokeStyle = pick(["rgba(226,132,164,.5)", "rgba(247,206,220,.7)", "rgba(208,110,148,.32)"]); g.lineWidth = 3 + r() * 6; g.beginPath(); g.moveTo(x - Math.cos(a) * L, y - Math.sin(a) * L); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); }
    grid(mal ? 33 : 50, (x, y) => { const a = A(x, y) + (r() - .5) * .25; if (!mal) nuc("norm", x, y, 15 + r() * 4, 3.7, a); else if (r() < .06) odd(x, y, 13); else nuc("aty", x, y, 12 + r() * 11, 4.5 + r() * 5, a); });
    if (mal) { const x = W * .16, y = H * .8; for (let i = 0; i < 420; i++) { const a = r() * TAU, d = Math.sqrt(r()); ell(x + Math.cos(a) * d * 150, y + Math.sin(a) * d * 105, 9 + r() * 9, 7 + r() * 6, r() * 3, pick(["rgba(246,190,204,.85)", "rgba(238,168,188,.7)"])); } for (let i = 0; i < 40; i++) ell(x + (r() - .5) * 230, y + (r() - .5) * 160, 2 + r() * 2, 2, 0, "rgba(92,56,120,.6)"); for (let k = 0; k < 3; k++) { const X = W * (.34 + .22 * k), Y = H * (.22 + .14 * k); ell(X, Y, 20, 19, 0, "rgba(252,232,240,.9)"); nuc(["meta", "ana", "tri"][k], X, Y, 16, 16); } }
  } else if (kind === "cart") {
    g.fillStyle = "#C9CFE8"; g.fillRect(0, 0, W, H); for (let i = 0; i < 260; i++) ell(r() * W, r() * H, 40 + r() * 70, 26 + r() * 50, r() * 3, pick(["rgba(214,204,236,.22)", "rgba(178,190,226,.2)"]));
    grid(mal ? 62 : 104, (x, y) => { const n = mal ? 1 + (r() * 3.4 | 0) : r() < .16 ? 2 : 1, R = mal ? 17 + r() * 9 : 14; for (let i = 0; i < n; i++) { const a = i / n * TAU + r(), X = x + (n > 1 ? Math.cos(a) * R * .85 : 0), Y = y + (n > 1 ? Math.sin(a) * R * .85 : 0); ell(X, Y, R * 1.3, R * 1.18, 0, "rgba(156,166,214,.5)"); ell(X, Y, R, R * .9, 0, "#F4F3FB", "#A9AEDA", 1.6); if (mal) odd(X, Y, 8 + r() * 5); else nuc("norm", X, Y, 5.6, 5.2); } });
  } else {
    if (!mal) { g.fillStyle = "#EFA3B8"; g.fillRect(0, 0, W, H); g.lineWidth = 2; for (let k = 0; k < 30; k++) { const x = (k % 6 + .5 + (r() - .5) * .5) * W / 6, y = ((k / 6 | 0) + .5 + (r() - .5) * .5) * H / 5; for (let R = 128 + r() * 40; R > 14; R -= 15) ell(x, y, R, R * .86, k, R % 2 ? "#F0A8BC" : "#EDA0B5", "rgba(196,98,134,.34)", 2); ell(x, y, 13, 11, 0, "#FDF4F6", "#C77896"); } for (let i = 0; i < 150; i++) { const x = r() * W, y = r() * H, a = r() * 3; ell(x, y, 9, 3.4, a, "#FBEFF3"); nuc("lym", x, y, 5.5, 2.6, a); } }
    else { g.fillStyle = "#EBC3D6"; g.fillRect(0, 0, W, H); grid(35, (x, y) => odd(x, y, 9 + r() * 7)); g.lineCap = "round"; for (let i = 0; i < 46; i++) { let x = r() * W, y = r() * H, a = r() * TAU; g.strokeStyle = "rgba(240,142,170,.93)"; g.lineWidth = 9 + r() * 15; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 4; j++) { const b = a + (r() - .5) * 1.5; x += Math.cos(b) * 34; y += Math.sin(b) * 34; g.lineTo(x, y); a = b; } g.stroke(); } grid(120, (x, y) => odd(x, y, 9)); }
  }
}

/* ---------- drawings that explain an answer ---------- */
const T5 = [["Tis", "limited to mucosa"], ["T1", "invades submucosa"], ["T2", "invades muscularis propria"], ["T3", "through muscularis propria into pericolic fat"], ["T4a", "penetrates visceral peritoneum"], ["T4b", "directly invades urinary bladder"]];
function wall(t, n, m) {
  const L = [["mucosa", 0, 34, "#E88B98"], ["submucosa", 34, 66, "#F3D6BC"], ["muscularis propria", 66, 112, "#C0605F"], ["ไขมัน", 112, 150, "#F2CE72"]], d = [26, 54, 92, 134, 154, 182][t];
  return `<svg class="cfig" viewBox="0 0 520 232" role="img" aria-label="ก้อนลึกถึงระดับ ${T5[t][0]} ต่อมน้ำเหลืองมีมะเร็ง ${n} ต่อม ${m ? "พบที่ตับ" : "ไม่พบที่ตับ"}">${L.map(l => `<rect x="0" y="${l[1] + 8}" width="350" height="${l[2] - l[1]}" fill="${l[3]}"/><text x="8" y="${(l[1] + l[2]) / 2 + 13}" fill="${INK}" font-size="14" font-weight="600">${l[0]}</text>`).join("")}<path d="M0 158H350" stroke="${INK}" stroke-width="2.5"/>${t === 5 ? `<rect x="150" y="172" width="190" height="48" rx="22" fill="#F3B98F" stroke="${INK}" stroke-width="3"/><text x="286" y="201" font-size="13" fill="${INK}">bladder</text>` : ""}
  <path d="M176 10C186 ${10 + d * .5} 200 ${8 + d} 226 ${10 + d}S262 ${10 + d * .5} 276 10C258 0 194 0 176 10Z" fill="#7B4AA8" stroke="${INK}" stroke-width="3"/>
  ${Array.from({ length: 10 }, (_, i) => `<ellipse cx="${386 + (i % 5) * 28}" cy="${34 + (i / 5 | 0) * 30}" rx="${i < n ? 12 : 9}" ry="${i < n ? 10 : 7}" fill="${i < n ? "#7B4AA8" : "#DCD8A6"}" stroke="${INK}" stroke-width="2.4"/>`).join("")}<text x="372" y="98" font-size="14" fill="currentColor">ต่อมน้ำเหลือง ${n} ต่อม</text>
  <path d="M376 128C420 104 508 112 508 146C508 182 440 190 412 206C384 206 366 150 376 128Z" fill="#8E4A38" stroke="${INK}" stroke-width="3"/>${m ? [[410, 146, 11], [446, 138, 8], [470, 156, 10], [424, 174, 8]].map(q => `<circle cx="${q[0]}" cy="${q[1]}" r="${q[2]}" fill="#C9A3E6" stroke="${INK}" stroke-width="2"/>`).join("") : ""}<text x="372" y="226" font-size="14" fill="currentColor">ตับ ${m ? "พบก้อน" : "ปกติ"}</text></svg>`;
}
function pathw(bad) {
  const N = ["EGFR", "KRAS", "BRAF", "แบ่งตัว"], b = N.indexOf(bad), on = i => b > 0 && i >= b;
  return `<svg class="cfig" viewBox="0 0 520 126" role="img" aria-label="${b > 0 ? `${bad} เปิดค้าง สัญญาณยังไปต่อแม้ปิด EGFR` : "ปิด EGFR แล้วสัญญาณหยุดทั้งสาย"}">${N.map((t, i) => `${i ? `<path d="M${i * 132 - 22} 72h34m-10 -8l10 8l-10 8" fill="none" stroke="${on(i - 1) ? "#D3324A" : "#9A97A6"}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` : ""}<rect x="${i * 132 + 6}" y="46" width="98" height="52" rx="${i === 3 ? 26 : 12}" fill="${i === 0 ? "#E4E1EC" : on(i) ? "#FFD9D3" : "#F1EFF6"}" stroke="${i === b ? "#D3324A" : INK}" stroke-width="${i === b ? 5 : 3}"/><text x="${i * 132 + 55}" y="78" text-anchor="middle" font-size="17" font-weight="700" fill="${INK}">${t}</text>`).join("")}<path d="M55 12V38M36 38H74" stroke="#2F6FDB" stroke-width="7" stroke-linecap="round"/><text x="84" y="24" font-size="14" fill="currentColor">ยาปิด EGFR</text>${b > 0 ? `<text x="${b * 132 + 55}" y="118" text-anchor="middle" font-size="14" fill="currentColor">เปิดค้างเอง</text>` : `<text x="253" y="118" text-anchor="middle" font-size="14" fill="currentColor">เงียบตามไปด้วย</text>`}</svg>`;
}

/* ---------- cases ---------- */
const G = ["", "", "well", "moderately", "poorly"];
/* key, tissue, [benign, malignant] each: name, age range, chief complaint, exam, report, why it leans that way */
const SOFT = [
  ["fat", "ไขมัน", ["Lipoma", [35, 58], "มีก้อนนิ่มที่ไหล่มา 6 ปี ไม่เจ็บเลย", "Shoulder, subcutaneous mass 3 cm, soft, mobile, stable in size", "Mature adipocytes of uniform size, thin capsule, no atypia, no mitosis", "โตช้าและขยับได้"], ["Liposarcoma", [55, 72], "ก้อนในต้นขาโตขึ้นเร็วมากใน 4 เดือน", "Deep thigh mass 14 cm, firm, fixed to muscle", "Lipoblasts with scalloped nuclei, marked pleomorphism, mitoses 14/10 HPF", "โตเร็ว อยู่ลึก และยึดติด"]],
  ["smooth", "กล้ามเนื้อเรียบ", ["Leiomyoma", [32, 46], "ประจำเดือนมามาก คลำได้ก้อนที่ท้องน้อย", "Uterus: well-circumscribed firm nodule 5 cm, stable for 3 years", "Interlacing bundles of uniform spindle cells with cigar-shaped nuclei, mitoses 1/10 HPF", "ขอบชัดและขนาดคงที่"], ["Leiomyosarcoma", [52, 68], "ท้องน้อยโตเร็ว ปวดหน่วงมา 3 เดือน", "Uterus: single soft mass 12 cm, irregular margin, hemorrhage and necrosis", "Spindle cells with marked atypia, tumor necrosis, mitoses 18/10 HPF", "โตเร็ว ขอบไม่ชัด และมีเนื้อตาย"]],
  ["cart", "กระดูกอ่อน", ["Chondroma", [24, 45], "คลำได้ก้อนแข็งเล็กๆ ที่นิ้วมือมาหลายปี", "X-ray, finger: well-defined lucent lesion 1.2 cm, cortex intact", "Lobules of hyaline cartilage, small uniform chondrocytes, one nucleus per lacuna", "ขอบชัดและผิวกระดูกยังครบ"], ["Chondrosarcoma", [48, 70], "ปวดสะโพกมากขึ้นเรื่อยๆ โดยเฉพาะกลางคืน", "X-ray, pelvis: destructive mass 9 cm with ring-like calcification", "Cellular cartilage, atypical chondrocytes, several nuclei per lacuna, invades bone", "ปวดมากขึ้นและทำลายกระดูก"]],
  ["bone", "กระดูก", ["Osteoma", [30, 55], "มีปุ่มแข็งที่หน้าผากมานาน ไม่เจ็บ", "CT, skull: smooth dense bony nodule 1.5 cm, no destruction", "Dense mature lamellar bone, small osteocytes, no atypia", "โตช้าและผิวเรียบ"], ["Osteosarcoma", [12, 19], "ปวดเข่ามา 2 เดือน บวมขึ้นและปวดตอนกลางคืน", "X-ray, distal femur: ill-defined destructive lesion, periosteal reaction", "Pleomorphic cells producing lace-like osteoid, many atypical mitoses", "โตเร็ว ขอบไม่ชัด และทำลายกระดูก"]]
];
function build(seed) {
  const r = rng(seed), pick = a => a[r() * a.length | 0], int = (a, b) => a + (r() * (b - a + 1) | 0), sh = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const M = window.NeoLab.micro, ST = window.NeoLab.stage, who = r() * WHO.length | 0, kind = r() < .4 ? "colon" : r() < .42 ? "cervix" : "soft", c = { seed, who, kind, steps: [] };
  const step = (t, q, o, why, x = {}) => c.steps.push({ t, q, o: x.fix ? o : sh(o), why, ...x });
  if (kind === "colon") {
    const g = r() < .28 ? 1 : int(2, 4), sl = M.make("gland", g, int(1, 1e6)); c.age = g === 1 ? int(46, 62) : int(54, 78);
    const small = int(7, 14), big = (3 + r() * 4).toFixed(1); c.say = g === 1 ? pick(["สบายดีนะ แค่มาส่องกล้องตามนัด", "ที่บ้านมีคนเป็นมะเร็งลำไส้ เลยมาตรวจ"]) : pick(["ถ่ายมีเลือดปนมา 2 เดือนแล้ว", "น้ำหนักลดไป 6 กิโล ท้องผูกสลับถ่ายเหลว", "เหนื่อยง่าย หมอบอกว่าซีดเพราะขาดธาตุเหล็ก"]);
    c.exam = g === 1 ? `Colonoscopy: pedunculated polyp ${small} mm, smooth surface, no ulcer` : `Colonoscopy: ulcerated mass ${big} cm, raised irregular edge, bleeds on touch`;
    step("ดูครั้งแรก", "จากผลส่องกล้อง ก้อนนี้เอียงไปทางไหน", [["เอียงไปทางธรรมดา ผิวเรียบและมีก้าน", g === 1], ["เอียงไปทางร้าย มีแผลและขอบไม่เรียบ", g > 1], ["เป็นมะเร็งแน่นอน ไม่ต้องตัดชิ้นเนื้อ", 0], ["ไม่ต้องตรวจต่อ เพราะเห็นก้อนชัดแล้ว", 0]], `${g === 1 ? "ผิวเรียบ มีก้าน และไม่มีแผล เป็นลักษณะที่มักไม่ร้าย" : "แผล ขอบไม่เรียบ และเลือดออกง่าย เป็นลักษณะที่น่าสงสัยว่าร้าย"} แต่ตาเปล่าบอกได้แค่แนวโน้ม ต้องดูชิ้นเนื้อเสมอ`);
    step("ใต้กล้อง", "ชิ้นเนื้อนี้คืออะไร", M.LONG.gland.map((t, i) => [t, i === g]), M.why(sl), { fix: 1, sl });
    if (g === 1) {
      step("เรียกว่าอะไร", "ตอนนี้ก้อนนี้เป็นมะเร็งหรือยัง", [["ยังไม่เป็น แต่กลายเป็นมะเร็งได้", 1], ["เป็นมะเร็ง Stage I แล้ว", 0], ["ยังไม่เป็น และไม่มีทางกลายเป็น", 0], ["เป็นมะเร็งที่แพร่แล้ว", 0]], "เซลล์ผิดปกติ (dysplasia) แต่ทุกต่อมยังอยู่เหนือ muscularis mucosae จึงเป็น adenoma ซึ่งเป็นรอยโรคก่อนมะเร็ง ตัดออกได้ก่อนที่จะลุกลาม", { rep: ["Polypectomy: tubular adenoma, low-grade dysplasia", "Muscularis mucosae: intact", "Stalk margin: free of dysplasia"] });
      step("ยีนไหนก่อน", "ในเส้นทาง adenoma ไปเป็น carcinoma ยีนใดมักเสียเป็นตัวแรก", [["APC", 1], ["TP53", 0], ["ยีนบน 18q", 0], ["KRAS", 0]], "ลำดับที่เรียนใน Genome บทที่ 15 (P60) คือ APC แล้ว KRAS แล้วยีนบน 18q และ TP53 เป็นตัวท้ายก่อนเป็น carcinoma");
      c.end = "Tubular adenoma ตัดออกแล้ว นัดส่องกล้องซ้ำ";
    } else {
      const t = pick([2, 2, 3, 3, 4, 5]), n = pick([0, 0, 1, 2, 4, 7]), m = r() < .24 ? 1 : 0, tot = Math.max(12, n + int(5, 12)), S = ["0", "I", "II", "III", "IV"], a = ST.group(t, n, m), bad = pick(["", "KRAS", "BRAF"]);
      step("ไปถึงไหนแล้ว", "Stage เท่าไร", S.map(x => ["Stage " + x, x === a]), ST.whyS(t, n, m), { fix: 1, five: 1, rep: [`Colon, resection: Adenocarcinoma, ${G[g]} differentiated`, `Depth: ${T5[t][1]}`, `Lymph nodes: metastasis in ${n} of ${tot}`, `CT: ${m ? "multiple liver metastases" : "no distant metastasis"}`], fig: () => wall(t, n, m) });
      step("ยาจะหยุดสัญญาณได้ไหม", (m ? "" : "สมมติว่าภายหลังโรคแพร่ไปตับ ") + "ถ้าให้ยาต้าน EGFR ผลน่าจะเป็นอย่างไร", [["มีโอกาสได้ผล สัญญาณยังต้องผ่าน EGFR", !bad], ["ไม่ได้ผล KRAS เปิดค้างอยู่ใต้ EGFR", bad === "KRAS"], ["ไม่ได้ผล BRAF เปิดค้างอยู่ใต้ EGFR", bad === "BRAF"], ["ได้ผลดี เพราะ APC เสียไปแล้ว", 0]], (bad ? `${bad} อยู่ถัดจาก EGFR และเปิดค้างเอง ปิดข้างบนแล้วสัญญาณข้างล่างยังไปต่อ ส่วน APC อยู่คนละสาย จึงไม่ใช่ตัวตัดสินยานี้` : "KRAS และ BRAF ปกติ สัญญาณสายนี้จึงยังพึ่ง EGFR ยาจึงมีโอกาสได้ผล ส่วน APC อยู่คนละสาย จึงไม่ใช่ตัวตัดสินยานี้") + " ยาต้าน EGFR ใช้ในระยะแพร่กระจาย ไม่ใช้เป็นยาเสริมหลังผ่าตัด stage I–III และต้องตรวจ NRAS ด้วย", { rep: ["Tumor gene panel", `KRAS: ${bad === "KRAS" ? "p.G12D mutated" : "wild type"}`, "NRAS: wild type", `BRAF: ${bad === "BRAF" ? "p.V600E mutated" : "wild type"}`, "APC: truncating mutation", `TP53: ${pick(["p.R175H mutated", "p.R273H mutated"])}`], fig: () => pathw(bad) });
      c.end = `Adenocarcinoma ของลำไส้ใหญ่ G${g - 1}, ${T5[t][0]} ${ST.nOf(n)} M${m}, Stage ${a}`;
    }
  } else if (kind === "cervix") {
    const g = int(1, 4), sl = M.make("squam", g, int(1, 1e6)), v = r() < .5, e = r() < .5; c.age = g < 3 ? int(27, 38) : int(36, 58); c.say = g === 4 ? "มีเลือดออกผิดปกติมา 2 เดือน" : "ผลตรวจคัดกรองผิดปกติ แต่ไม่มีอาการเลย"; c.exam = g === 4 ? "Cervix: friable mass 2 cm at the transformation zone, biopsy taken" : "Colposcopy: acetowhite area at the transformation zone, biopsy taken";
    if (v) step("ดูครั้งแรก", "เชื้อใดเกี่ยวข้องกับรอยโรคที่ปากมดลูกมากที่สุด", [["HPV ชนิด 16", 1], ["EBV", 0], ["Hepatitis B virus", 0], ["Helicobacter pylori", 0]], "HPV สายพันธุ์เสี่ยงสูง เช่น 16 และ 18 พบในมะเร็งปากมดลูกเกือบทั้งหมด ส่วน EBV เกี่ยวกับ Burkitt lymphoma และมะเร็งหลังโพรงจมูก HBV กับตับ และ H. pylori กับกระเพาะ");
    else step("ดูครั้งแรก", "ทำไมรอยโรคจึงมักเริ่มที่ transformation zone", [["เยื่อบุตรงนั้นกำลังเปลี่ยนชนิด ไวรัสเข้าถึงเซลล์ฐานง่าย", 1], ["ตรงนั้นไม่มี basement membrane", 0], ["ตรงนั้นไม่มีเซลล์ที่แบ่งตัว", 0], ["ตรงนั้นมีกล้ามเนื้อหนาที่สุด", 0]], "บริเวณนี้เยื่อบุแบบต่อมเปลี่ยนเป็น squamous (metaplasia) เซลล์ฐานที่ยังไม่โตเต็มที่จึงติด HPV ได้ง่าย");
    step("ใต้กล้อง", "ชิ้นเนื้อนี้อยู่ระดับไหน", M.DX.squam.d.map((t, i) => [t, i === g]), M.why(sl), { fix: 1, sl });
    step("แพร่ได้หรือยัง", "รอยโรคนี้ไปต่อมน้ำเหลืองได้หรือยัง", [["ยังไม่ได้ เพราะยังอยู่เหนือ basement membrane", g < 4], ["ได้ เพราะลงถึง stroma ที่มีหลอดน้ำเหลืองแล้ว", g === 4], ["ยังไม่ได้ เพราะชนิดนี้ไปทางเลือดเท่านั้น", 0], ["ได้ เพราะเซลล์ผิดปกติแพร่ได้ทุกระยะ", 0]], g < 4 ? "ในเยื่อบุไม่มีหลอดเลือดหรือหลอดน้ำเหลือง ตราบใดที่ basement membrane ยังครบ เซลล์จึงยังไม่มีทางไป นี่คือความหมายของ in situ" : "basement membrane ขาดแล้ว เซลล์อยู่ใน stroma ซึ่งมีทั้งหลอดเลือดและหลอดน้ำเหลือง carcinoma มักไปต่อมน้ำเหลืองก่อน", { rep: [`Cervix, biopsy: ${["", "mild dysplasia (CIN 1)", "moderate dysplasia (CIN 2)", "severe dysplasia / carcinoma in situ (CIN 3)", "invasive squamous cell carcinoma"][g]}`, `Basement membrane: ${g < 4 ? "intact" : "breached"}`, `Stromal invasion: ${g < 4 ? "not identified" : "present"}`] });
    step("ไวรัสทำอะไร", `โปรตีน ${e ? "E6" : "E7"} ของ HPV ทำอะไรกับเซลล์`, [["ทำให้ p53 ถูกทำลาย", e], ["จับ RB จน E2F หลุดออกมา", !e], ["ทำให้ KRAS ค้างที่ GTP", 0], ["เพิ่มจำนวนยีน HER2", 0]], "E6 พา p53 ไปทำลาย ส่วน E7 จับ RB ทำให้ E2F หลุด เซลล์จึงเสียเบรกสองตัวพร้อมกันโดยที่ยีนไม่ต้องกลายพันธุ์");
    c.end = ["", "Mild dysplasia (CIN 1) ติดตามต่อ", "Moderate dysplasia (CIN 2)", "Severe dysplasia / CIS (CIN 3) ยังไม่ลุกลาม", "Squamous cell carcinoma ลุกลามแล้ว"][g];
  } else {
    const i = r() * 4 | 0, T = SOFT[i], mal = r() < .55 ? 1 : 0, [name, ag, say, exam, rep, lean] = T[2 + mal], other = SOFT.filter((_, j) => j !== i), L = (b, q) => `เอียงไปทาง${b ? "ร้าย" : "ธรรมดา"} เพราะ${q}`, sd = int(1, 1e6); c.age = int(...ag); c.say = say; c.exam = exam;
    step("ดูครั้งแรก", "จากประวัติและภาพ ก้อนนี้เอียงไปทางไหน", [[L(mal, lean), 1], [L(1 - mal, T[3 - mal][5]), 0], [mal ? "ธรรมดาแน่นอน เพราะยังเดินไหว" : "ร้ายแน่นอน เพราะคลำได้เป็นก้อน", 0], ["บอกชนิดเซลล์ได้เลย ไม่ต้องตัดชิ้นเนื้อ", 0]], `จุดที่ดูคือความเร็วที่โต ขอบ และการยึดติดหรือทำลายข้างเคียง รายนี้${lean} จึงเอียงไปทาง${mal ? "ร้าย" : "ธรรมดา"} แต่ต้องยืนยันด้วยชิ้นเนื้อ`);
    step("ใต้กล้อง", "เนื้องอกนี้มาจากเนื้อเยื่อใด", sh(SOFT).map(x => [x[1], x === T]), { fat: "ช่องว่างใสขนาดใหญ่คือหยดไขมันในเซลล์", smooth: "เซลล์รูปกระสวยเรียงเป็นมัด นิวเคลียสยาวปลายมน", cart: "เซลล์อยู่ในช่อง (lacuna) ล้อมด้วยเนื้อพื้นสีม่วงฟ้าของกระดูกอ่อน", bone: mal ? "เส้นสีชมพูที่เซลล์สร้างคือ osteoid พบแบบนี้แปลว่าเนื้องอกสร้างกระดูก" : "เนื้อสีชมพูเรียงเป็นชั้นคือกระดูกที่โตเต็มที่" }[T[0]] + (mal ? " เซลล์ขนาดต่างกันมาก นิวเคลียสเข้ม และมี mitosis จึงเป็นฝั่งร้าย" : " เซลล์หน้าตาใกล้เคียงเซลล์ปกติ จึงเป็นฝั่งธรรมดา"), { soft: [T[0], mal, sd] });
    const o2 = pick(other); step("ตั้งชื่อ", "เรียกเนื้องอกนี้ว่าอะไร", [[name, 1], [T[3 - mal][0], 0], [o2[2 + mal][0], 0], [mal ? "Adenocarcinoma" : "Adenoma", 0]], mal ? `ร้ายและมาจาก${T[1]} ซึ่งเป็นเนื้อเยื่อเกี่ยวพันหรือกล้ามเนื้อ จึงลงท้าย -sarcoma ถ้ามาจากเยื่อบุจึงจะลงท้าย -carcinoma` : `ธรรมดาและมาจาก${T[1]} จึงใช้ชื่อเนื้อเยื่อแล้วลงท้าย -oma ส่วน Adenoma ใช้กับเยื่อบุแบบต่อม`, { rep: ["Microscopic description", rep], soft: [T[0], mal, sd] });
    if (mal) step("ถ้าแพร่จะไปไหน", "ถ้าเนื้องอกนี้แพร่ มักไปทางไหนก่อน", [["ทางเลือด ไปที่ปอด", 1], ["ทางน้ำเหลือง ไปต่อมใกล้ก้อน", 0], ["ทาง portal vein ไปที่ตับ", 0], ["แพร่ไม่ได้ โตอยู่ที่เดิม", 0]], "sarcoma ส่วนใหญ่ไปทางหลอดเลือดดำแล้วไปติดที่ปอดก่อน ส่วน carcinoma มักไปทางน้ำเหลืองก่อน มีข้อยกเว้นอยู่บ้างทั้งสองฝั่ง");
    else step("แล้วจะเป็นอย่างไรต่อ", "ถ้าตัดก้อนนี้ออกได้หมด มักเป็นอย่างไร", [["มักหายขาด เพราะไม่ลุกลามและไม่แพร่", 1], ["มักไปโผล่ที่ปอดภายหลัง", 0], ["ต้องจัด TNM ก่อนตัดเสมอ", 0], ["ต้องให้ยาเคมีบำบัดทุกราย", 0]], "เนื้องอกธรรมดาโตอยู่ที่เดิม ไม่แทรกเข้าเนื้อเยื่อข้างเคียงและไม่แพร่ จึงไม่ต้องจัด stage");
    c.end = `${name} จาก${T[1]}`;
  }
  return c;
}

/* ---------- the room ---------- */
const dayNo = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5), daySeed = d => d * 7717 + 3;
function mount(host, api) {
  const DAY = dayNo(), st = Object.assign({ n: 0, ok: 0, full: 0, done: 0, day: null }, api.load("cases")); let c, i = 0, pick = null, res = [], daily = false, view = null, dead = false;
  host.innerHTML = `<div class="casetop" id="kt"></div><div class="labg"><div class="scr" id="ka"></div><div class="labp" id="kp" tabindex="-1"></div></div>`; const $ = q => host.querySelector(q), drop = () => { if (view) { view.destroy(); view = null; } };
  const open = d => { daily = d; c = build(d ? daySeed(DAY) : Math.random() * 1e9 | 0); i = 0; pick = null; res = []; ui(); };
  const rep = L => `<div class="clip"><i></i><div lang="en">${L.map((t, k) => `<p>${k || !/panel|description/i.test(t) ? t.replace(/^([^:]{2,24}:)/, "<b>$1</b>") : `<b>${t}</b>`}</p>`).join("")}</div></div>`;
  const bub = t => `<div class="cbub">${t}</div>`;
  function art() {
    const a = $("#ka"), s = c.steps[i]; drop(); a.className = "scr kart";
    if (!s) { const all = res.every(Boolean); a.innerHTML = room(c.who, true) + bub(all ? "ขอบคุณนะหมอ! ตอบถูกหมดเลย" : "ขอบคุณนะหมอ!"); return; }
    if (s.sl) { a.className = "scr"; view = window.NeoLab.micro.view(a, s.sl); if (pick !== null) view.marks(true); return; }
    if (s.soft && !s.rep) { a.className = "scr"; a.innerHTML = `<canvas width="1080" height="712" role="img" aria-label="ภาพชิ้นเนื้อจำลอง" style="cursor:default;touch-action:auto"></canvas>`; soft(a.firstChild, ...s.soft); return; }
    if (s.rep) { a.className = "scr kpaper"; a.innerHTML = `${rep(s.rep)}${pick !== null && s.fig ? s.fig() : s.soft ? '<canvas width="1080" height="420" aria-hidden="true"></canvas>' : `<div class="kmini"><svg viewBox="0 -30 260 300" aria-hidden="true">${patient(c.who, pick !== null && s.o[pick][1])}</svg></div>`}`; if (s.soft) soft(a.querySelector("canvas"), ...s.soft); return; }
    a.innerHTML = room(c.who, pick !== null && !!s.o[pick][1]) + bub(i ? pick === null ? "หมอคิดว่ายังไง" : s.o[pick][1] ? "เข้าใจแล้ว!" : "อ๋อ เป็นแบบนี้เอง" : c.say);
  }
  function ui() {
    const s = c.steps[i], d = pick !== null; $("#kt").innerHTML = `<b>${daily ? "เคสวันนี้" : "เคสสุ่ม"}</b><ol>${c.steps.map((x, k) => `<li class="${k < res.length ? res[k] ? "ok" : "bad" : ""}" ${k === i ? 'aria-current="step"' : ""}><i></i><span>${x.t}</span></li>`).join("")}</ol>`;
    const who = `<div class="kwho"><b>${WHO[c.who][0]}</b> <span class="mut">อายุ ${c.age} ปี</span></div>`;
    if (!s) {
      const ok = res.filter(Boolean).length; $("#kp").innerHTML = `${who}<div class="kscore"><b>${ok}</b> จาก 4</div><p style="margin:0"><b>สรุป</b> ${c.end}</p>${ok < 4 ? `<ul class="why">${c.steps.map((x, k) => res[k] ? "" : `<li><b>${x.t}</b> คำตอบคือ ${x.o.find(q => q[1])[0]}</li>`).join("")}</ul>` : ""}<button class="btn pri" data-a="rand">เคสต่อไป</button>${daily ? `<button class="btn" data-a="copy">คัดลอกผลไปอวดเพื่อน</button>` : ""}<p class="smp">ครบ 4 ข้อแล้ว ${Math.min(st.full, 3)} จาก 3 เคส ${st.full >= 3 ? "ได้ตราแล้ว" : "จะได้ตราห้องเคส"}</p>`;
    } else {
      const why = d ? Array.isArray(s.why) ? `<ul class="why">${s.why.map(t => `<li>${t}</li>`).join("")}</ul>` : `<p style="margin:4px 0 0">${s.why}</p>` : "";
      $("#kp").innerHTML = `${who}${i ? "" : `<div class="rep" lang="en"><p>${c.exam}</p></div>`}<h3 class="kq">${s.q}</h3><div class="opts" style="margin:0">${s.o.map((x, k) => `<button class="opt ${d ? x[1] ? "right" : k === pick ? "wrong" : "" : ""}" data-o="${k}" ${d ? "disabled" : ""}><span class="L">${"ABCDE"[k]}</span><span>${x[0]}</span></button>`).join("")}</div>${d ? `<div class="reveal" style="margin:0"><b>${s.o[pick][1] ? "ถูกแล้ว" : `คำตอบคือ ${"ABCDE"[s.o.findIndex(q => q[1])]}`}</b>${why}</div><button class="btn pri" data-a="next">${i < 3 ? "ไปต่อ" : "ดูสรุปเคส"}</button>` : ""}${!i && !d ? `<button class="btn ghost" data-a="${daily ? "rand" : "day"}">${daily ? "ข้ามไปเคสสุ่ม" : "กลับไปเคสวันนี้"}</button>` : ""}`;
    }
    art();
  }
  const onClick = e => {
    const b = e.target.closest("button"); if (!b || b.disabled) return; const d = b.dataset;
    if (d.o && pick === null) { pick = +d.o; const ok = !!c.steps[i].o[pick][1]; res.push(ok); st.n++; if (ok) st.ok++; if (res.length === 4 && !(daily && st.day && st.day[0] === DAY)) { st.done++; if (res.every(Boolean)) st.full++; if (daily) st.day = [DAY, res]; } api.save("cases", st); api.did("cases", ok); ui(); const v = host.querySelector(".reveal"); if (v) v.parentNode.lastElementChild.scrollIntoView({ block: "nearest" }); }
    else if (d.a === "next") { i++; pick = null; ui(); const t = $("#kt").getBoundingClientRect(); if (t.top < 60) scrollBy({ top: t.top - 80, behavior: "instant" }); }
    else if (d.a === "rand") { open(false); if ($("#kt").getBoundingClientRect().top < 60) $("#kt").scrollIntoView({ block: "center" }); } else if (d.a === "day") open(true);
    else if (d.a === "copy") { const t = `ห้องเคสเนโกะเซนเซ ${new Date().toLocaleDateString("th-TH", { day: "numeric", month: "short" })} ได้ ${res.filter(Boolean).length}/4\n${res.map(x => x ? "🟩" : "🟥").join("")}`, say = m => { b.textContent = m; }; navigator.clipboard ? navigator.clipboard.writeText(t).then(() => say("คัดลอกแล้ว"), () => say("คัดลอกไม่ได้ ลองใหม่")) : say("เบราว์เซอร์นี้คัดลอกไม่ได้"); }
  };
  host.addEventListener("click", onClick); open(!(st.day && st.day[0] === DAY));
  return { destroy() { dead = true; drop(); }, dbg: { build, get c() { return c; }, load(seed) { daily = false; c = build(seed); i = 0; pick = null; res = []; ui(); }, soft } };
}
(window.NeoLab = window.NeoLab || {}).cases = { mount, build, patient, today: h => patient(rng(daySeed(dayNo()))() * WHO.length | 0, !!h) };
})();
