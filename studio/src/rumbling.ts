// Video 5: the Rumbling (from the owner's references) + Kaido's Azure Dragon.
//  • drawWallTitan: a Colossal-type Wall Titan, full body, front view (400×1000 space, soles at y=1000). Skinless red-brown
//    muscle with fibre striations, huge trapezius and shoulders, small bald skull-like head with lidless eyes and bared teeth
//    (no lips), long thick legs. walk = stride phase; steam = 0..1.
//  • drawFounding: the Founding Titan's Rumbling form (1000×700 space, ground at y=700): a colossal arched ribcage on a spine,
//    the long-haired hanging head with green eyes beneath it, thin skeletal legs.
//  • drawDragon: the Azure Dragon (Uo Uo no Mi, Model: Seiryu) along any path: blue-scaled serpent body, golden belly plates,
//    black flame-like mane along the back, clawed legs, horned head with whiskers, open jaws (+ Bolo Breath glow).
import { P, Ctx, INK, sm, fillShape, taper, curve, line, mirX, dot, rnd } from "./ink";
import { drawColossalRef } from "./colossal";
import { flameTongue } from "./flashback";

const TT = { mus: "#b4503a", musS: "#7a2a1e", musD: "#4e160e", musL: "#e0866a", fib: "rgba(80,20,12,0.55)", bone: "#efe2c8", boneS: "#b8a888", teeth: "#f4eedc", eye: "#f2e6c8" };
const TCX = 200; const MT = (p: P[]) => mirX(p, TCX);
const fibres = (g: Ctx, pts: P[], n: number, col = TT.fib, w = 1.4) => { // muscle striations clipped inside a shape
  g.save(); g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip();
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, x = x0 + (x1 - x0) * u; taper(g, curve([x, y0], [x + (x1 - x0) * 0.08 * Math.sin(i), (y0 + y1) / 2], [x - (x1 - x0) * 0.04, y1]), w, col); }
  g.restore(); };
export type WTOpt = { t?: number; walk?: number; steam?: number; jaw?: number; crumble?: number };

/** Colossal / Wall Titan, front view, rebuilt from colossal_full.png (720×900 space, centre x=360, soles y=900, head top y=8).
 *  Skinless red muscle with ink fibre striations; pale tendon sheets: sternum diamond, the inguinal V from hips to groin,
 *  strips down the arms and shins, knee caps, wrist and ankle bands; tiny Colossal head on a huge sloping trapezius. */
const CT = { red: "#c8322c", redS: "#8e1c1a", redD: "#5c0c0c", redL: "#e2574a", ten: "#f4d4cc", tenS: "#d8a8a0", fib: "rgba(70,6,8,0.75)" };
const CC = 360; const MC = (p: P[]) => mirX(p, CC);
export const drawWallTitanRef = (g: Ctx, o: WTOpt = {}) => {
  const t = o.t ?? 0, wk = o.walk ?? 0; g.save(); g.lineJoin = "round"; g.lineCap = "round";
  const mus = (pts: P[], shade: P[] | null, nf: number, ow = 2.2) => { const p = sm(pts, 4); fillShape(g, p, CT.red, ow, shade ? [[sm(shade, 3), CT.redS]] : []); fibres(g, p, nf, CT.fib, 1.1); };
  const ten = (pts: P[], shade: P[] | null = null) => fillShape(g, sm(pts, 3), CT.ten, 1.8, shade ? [[sm(shade, 2), CT.tenS]] : []);
  // ---------- LEGS (each leg lifts / bends with the stride)
  for (const s of [-1, 1]) { const M = (p: P[]) => (s < 0 ? p : MC(p)); const ph = wk + (s > 0 ? Math.PI : 0), lift = Math.max(0, Math.sin(ph)) * 60, fwd = Math.cos(ph) * 8;
    const LY = (p: P[]): P[] => p.map(([x, y]) => { const k = Math.max(0, Math.min(1, (y - 400) / 500)); return [x + fwd * k, y - lift * k * (0.6 + 0.4 * k)] as P; });
    const L = (p: P[]) => M(LY(p));
    mus(L([[250, 385], [290, 392], [345, 440], [352, 470], [348, 540], [335, 580], [300, 600], [262, 590], [245, 540], [240, 460]]), L([[240, 460], [250, 385], [268, 390], [262, 500], [262, 590], [245, 540]]), 14);
    taper(g, L(curve([290, 400], [300, 480], [296, 570])), 9, CT.ten); taper(g, L(curve([290, 400], [300, 480], [296, 570])), 2, CT.tenS);
    for (const [a1, c, b1] of [[[262, 520], [274, 560], [270, 586]], [[330, 520], [322, 560], [330, 580]]] as [P, P, P][]) taper(g, L(curve(a1, c, b1)), 2.4, CT.redD);
    mus(L([[255, 606], [275, 636], [310, 642], [334, 620], [340, 680], [332, 760], [326, 830], [258, 832], [250, 760], [244, 680]]), L([[244, 680], [255, 606], [272, 636], [268, 760], [262, 832], [250, 760]]), 12);
    ten(L([[296, 640], [312, 640], [316, 720], [310, 820], [300, 820], [298, 720]]));
    ten(L([[266, 566], [304, 572], [332, 580], [336, 618], [312, 646], [278, 638], [264, 606]]), L([[304, 572], [332, 580], [336, 618], [312, 646], [316, 600]]));
    ten(L([[254, 816], [330, 816], [334, 848], [250, 848]]), L([[300, 816], [330, 816], [334, 848], [300, 848]]));
    mus(L([[250, 846], [332, 846], [338, 878], [332, 900], [244, 900], [238, 878]]), L([[300, 846], [332, 846], [338, 878], [332, 900], [300, 900]]), 6);
    for (let k = 1; k < 5; k++) line(g, L([[246 + k * 18, 870], [246 + k * 18, 899]]), 1.8, CT.redD); }
  // ---------- TORSO
  mus([[258, 200], [300, 214], [322, 210], [322, 342], [300, 382], [255, 382], [246, 300]], [[246, 300], [258, 200], [276, 210], [270, 382], [255, 382]], 0);
  mus(MC([[258, 200], [300, 214], [322, 210], [322, 342], [300, 382], [255, 382], [246, 300]]), MC([[300, 214], [322, 210], [322, 342], [300, 382], [290, 300]]), 0);
  for (const s of [-1, 1]) { const M = (p: P[]) => (s < 0 ? p : MC(p)); for (let k = 0; k < 6; k++) taper(g, M(curve([252, 226 + k * 24], [280, 236 + k * 24], [316, 228 + k * 24])), 2.2, CT.redD); } // serratus / oblique ribs
  mus([[322, 340], [398, 340], [394, 410], [372, 442], [348, 442], [326, 410]], [[360, 340], [398, 340], [394, 410], [372, 442], [360, 442]], 10);
  for (const s of [-1, 1]) { const M = (p: P[]) => (s < 0 ? p : MC(p)); for (let r = 0; r < 4; r++) { const y0 = 206 + r * 33; mus(M([[318, y0], [356, y0 + 2], [356, y0 + 30], [320, y0 + 30], [314, y0 + 14]]), M([[318, y0 + 18], [356, y0 + 20], [356, y0 + 30], [320, y0 + 30]]), 3, 2); } }
  ten([[356, 140], [364, 140], [364, 440], [356, 440]]);                                                                    // linea alba
  for (const s of [-1, 1]) { const M = (p: P[]) => (s < 0 ? p : MC(p)); ten(M([[252, 376], [290, 384], [340, 430], [360, 446], [360, 456], [332, 440], [282, 398], [248, 390]])); } // inguinal V
  // pecs + sternum diamond
  for (const s of [-1, 1]) { const M = (p: P[]) => (s < 0 ? p : MC(p)); mus(M([[262, 128], [358, 138], [358, 206], [300, 216], [264, 202], [252, 166]]), M([[262, 186], [300, 200], [358, 196], [358, 206], [300, 216], [264, 202]]), 12, 2.4);
    taper(g, M(curve([270, 170], [310, 186], [350, 180])), 2.4, CT.redD); }
  ten([[360, 120], [384, 132], [376, 146], [360, 156], [344, 146], [336, 132]]);
  // ---------- ARMS (deltoid, upper arm, forearm, wrist band, hand) — swing slightly with the stride
  for (const s of [-1, 1]) { const M = (p: P[]) => (s < 0 ? p : MC(p)); const sw = Math.sin(wk + (s > 0 ? 0 : Math.PI)) * 8;
    const A = (p: P[]) => M(p.map(([x, y]) => [x + sw * Math.max(0, (y - 140) / 440), y] as P));
    mus(A([[210, 210], [202, 280], [204, 350], [214, 382], [240, 376], [248, 300], [250, 236], [228, 246]]), A([[210, 210], [202, 280], [204, 350], [214, 382], [222, 380], [218, 280]]), 8);
    taper(g, A(curve([236, 250], [238, 310], [230, 372])), 7, CT.ten);
    mus(A([[212, 370], [206, 420], [208, 488], [238, 488], [244, 420], [240, 374]]), A([[212, 370], [206, 420], [208, 488], [218, 488], [218, 420]]), 7);
    ten(A([[206, 484], [240, 484], [241, 498], [206, 498]]));
    mus(A([[208, 496], [240, 496], [246, 540], [240, 578], [222, 582], [210, 560], [204, 530]]), A([[222, 496], [240, 496], [246, 540], [240, 578], [228, 580]]), 0);
    for (let k = 0; k < 3; k++) line(g, A([[214 + k * 8, 548], [214 + k * 8, 576]]), 1.4, CT.redD);
    mus(M([[262, 118], [236, 120], [214, 136], [203, 174], [206, 222], [226, 252], [250, 232], [262, 184]]), M([[203, 174], [214, 136], [226, 160], [226, 252], [206, 222]]), 10, 2.6); }
  // ---------- NECK / TRAPEZIUS sloping from the tiny head out to the shoulders
  mus([[344, 46], [376, 46], [384, 86], [430, 106], [494, 122], [440, 128], [360, 132], [280, 128], [226, 122], [290, 106], [336, 86]], [[376, 46], [384, 86], [430, 106], [494, 122], [440, 128], [380, 128], [372, 80]], 18, 2.4);
  for (const s of [-1, 1]) { const M = (p: P[]) => (s < 0 ? p : MC(p)); ten(M([[346, 60], [354, 60], [356, 126], [344, 126]])); }   // neck tendons
  // ---------- HEAD: the Colossal Titan's skull face (AoT video asset) scaled to the reference
  g.save(); g.translate(CC, 8); g.scale(0.165, 0.165); g.translate(-245, -58); drawColossalRef(g as unknown as CanvasRenderingContext2D, { T: t, jaw: o.jaw ?? 0.1, shoulders: false, glow: 0.3 }); g.restore();
  // steam rising off the hot muscle
  const st = o.steam ?? 0.5; if (st > 0) for (let i = 0; i < 10; i++) { const u = (t * 0.4 + i / 10) % 1, x = 230 + rnd(i, 1) * 260 + Math.sin(t + i) * 10, y = 200 - u * 300, r = 20 + 44 * u; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = `rgba(236,232,228,${0.3 * st * (1 - u)})`; g.fill(); }
  g.restore(); };
/** s keeps the old meaning: 1000 units = the titan's 60 m height (the ref is 900 tall, so scale by 1000/900) */
export const drawWallTitan = (g: Ctx, x: number, y: number, s: number, o: WTOpt = {}) => {
  g.save(); g.translate(x, y); g.scale(s * 1000 / 900, s * 1000 / 900); g.translate(-CC, -900);
  const cr = o.crumble ?? 0;
  if (cr > 0) { g.globalAlpha = Math.max(0, 1 - cr * 0.9); for (let i = 0; i < 6; i++) { g.save(); g.beginPath(); g.rect(100, i * 150, 520, 150); g.clip(); g.translate((rnd(i, 3) - 0.5) * 160 * cr, cr * cr * 240 * (1 + i * 0.2)); g.rotate((rnd(i, 4) - 0.5) * 0.5 * cr); drawWallTitanRef(g, o); g.restore(); }
    g.globalAlpha = 1; for (let i = 0; i < 14; i++) { const x0 = 200 + rnd(i, 5) * 320, y0 = rnd(i, 6) * 900 - cr * 300, r = 60 + 160 * cr; g.beginPath(); g.arc(x0, y0, r, 0, Math.PI * 2); g.fillStyle = `rgba(240,236,232,${0.5 * Math.sin(cr * Math.PI)})`; g.fill(); }
  } else drawWallTitanRef(g, o);
  g.restore(); };

// ------------------------------------------------------------------ the Founding Titan (Rumbling form), from founding_cage.png (825×413 → 825×700)
// A colossal ribcage seen from below: a bowl of horizontal rib bands either side of a central spine, long skeletal arms reaching
// out from the top corners, and — hanging beneath the cage — the head: a long curtain of straight black hair, two glowing green eyes.
const FB = { bone: "#d8cbb4", boneS: "#9a8a78", boneD: "#5a4c44", boneL: "#f2e8d6", hair: "#221c22", hairS: "#120e12", hairL: "#4a4048", arm: "#c8a27a", armS: "#8a6a4a" };
export const drawFoundingRef = (g: Ctx, o: { t?: number; crack?: number; eyes?: number } = {}) => {
  const t = o.t ?? 0, ck = o.crack ?? 0; g.save(); g.lineJoin = "round"; g.lineCap = "round";
  // long skeletal arms out of the top corners (humerus → forearm bones), tan, reaching off frame
  for (const s of [-1, 1]) { const M = (p: P[]) => (s < 0 ? p : mirX(p, 415)); const a = M([[190, 70], [90, 40], [-60, 10]]), b = M([[180, 96], [80, 72], [-60, 50]]);
    fillShape(g, [...a, ...b.reverse()], FB.arm, 3, [[M([[180, 90], [80, 66], [-60, 44], [-60, 50], [80, 72], [180, 96]]), FB.armS]]);
    const k = M([[90, 56]])[0]; dot(g, k[0], k[1], 16, FB.arm, 3); taper(g, M(curve([170, 80], [120, 66], [70, 56])), 2.4, FB.armS); }
  // the bowl of the cage (back half, dark through the gaps)
  const bowl: P[] = sm([[150, 40], [240, 0], [590, 0], [680, 40], [700, 110], [660, 190], [560, 248], [415, 262], [270, 248], [170, 190], [130, 110]], 6);
  fillShape(g, bowl, "rgba(70,56,72,0.55)", 0);
  // back ribs (seen through the cage): thin dark bands
  for (let k = 0; k < 8; k++) { const y = 18 + k * 30, w = 240 - Math.pow(k / 7, 2) * 120; for (const s of [-1, 1]) { const rib = curve([415, y - 8], [415 + s * w * 0.7, y - 22], [415 + s * w, y + 26], 14); taper(g, rib, 8, FB.boneD); } }
  // the spine down the middle: stacked vertebrae with spurs
  for (let k = 0; k < 9; k++) { const y = 4 + k * 17; fillShape(g, sm([[400, y], [430, y], [436, y + 8], [430, y + 15], [400, y + 15], [394, y + 8]], 2), FB.bone, 2, [[[[415, y], [430, y], [436, y + 8], [430, y + 15], [415, y + 15]], FB.boneS]], FB.boneD); line(g, [[395, y + 8], [384, y + 4]], 3, FB.boneS); line(g, [[435, y + 8], [446, y + 4]], 3, FB.boneS); }
  // front rib bands: each a thick curved band sweeping from the spine out and round the bowl, lit on top, shaded below
  for (let k = 0; k < 8; k++) { const y = 26 + k * 28, w = 262 - Math.pow(k / 7, 1.6) * 110, drop = 30 + k * 8;
    for (const s of [-1, 1]) { const rib = curve([415 + s * 22, y], [415 + s * w * 0.75, y - 16], [415 + s * w, y + drop], 16);
      taper(g, rib, 17, FB.boneD); taper(g, rib, 13, FB.bone); taper(g, curve([415 + s * 26, y - 3], [415 + s * w * 0.74, y - 19], [415 + s * w * 0.98, y + drop - 6], 12), 4, FB.boneL); } }
  // the lower rim of the bowl: heavy curved bones closing the cage
  for (const s of [-1, 1]) { const rim = curve([415, 258], [415 + s * 250, 250], [415 + s * 286, 80], 18); taper(g, rim, 22, FB.boneD); taper(g, rim, 16, FB.bone); taper(g, curve([415, 252], [415 + s * 240, 244], [415 + s * 278, 84], 14), 4, FB.boneL); }
  // the head hanging beneath: rounded crown, a long curtain of straight black hair, green eyes
  const hy = 120; fillShape(g, sm([[348, hy + 70], [356, hy + 26], [384, hy + 2], [415, hy - 6], [446, hy + 2], [474, hy + 26], [482, hy + 70], [486, 700], [346, 700]], 5), FB.hair, 3, [[[[415, hy - 6], [460, hy + 6], [482, hy + 40], [486, 700], [430, 700]], FB.hairS]]);
  for (let k = 0; k < 12; k++) { const x = 356 + k * 11; taper(g, curve([x, hy + 20], [x + Math.sin(t + k) * 3, 400], [x + Math.sin(t * 0.7 + k) * 4, 700]), 1.6, FB.hairL); }
  // the face just visible between the strands: dark sockets, teeth at the cheeks
  fillShape(g, sm([[388, 220], [442, 220], [452, 300], [436, 330], [394, 330], [378, 300]], 3), "#4a4048", 0);
  for (const s of [-1, 1]) for (let k = 0; k < 5; k++) { const x = 415 + s * (18 + k * 3), y = 286 + k * 7; fillShape(g, [[x - 3, y], [x + 3, y], [x + 2, y + 6], [x - 2, y + 6]], "#d8d0c0", 0.8); }
  const ey = o.eyes ?? 1; for (const s of [-1, 1]) { const ex = 415 + s * 28, eyy = 236; const gl = g.createRadialGradient(ex, eyy, 0, ex, eyy, 26); gl.addColorStop(0, `rgba(140,255,190,${0.9 * ey})`); gl.addColorStop(1, "rgba(60,255,140,0)"); g.fillStyle = gl; g.beginPath(); g.arc(ex, eyy, 26, 0, Math.PI * 2); g.fill(); dot(g, ex, eyy, 5, "#b8ffd8"); }
  for (let k = 0; k < 6; k++) { const x = 392 + k * 9; taper(g, curve([x, 200], [x + 2, 260], [x - 1, 340]), 3, FB.hair); }
  // cracks spreading down the spine when struck
  if (ck > 0) { g.strokeStyle = "#140c0a"; g.lineWidth = 5; for (let i = 0; i < 7; i++) { let x = 415 + (rnd(i, 1) - 0.5) * 30, y = 0; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 10 * ck; j++) { x += (rnd(i * 9 + j, 2) - 0.5) * 60; y += 22 + 10 * rnd(j, i); g.lineTo(x, y); } g.stroke(); } }
  g.restore(); };
/** Founding Titan at (x, y) = the centre of its hanging head's eyes; s = scale of the 825-wide reference */
export const drawFounding = (g: Ctx, x: number, y: number, s: number, o: { t?: number; crack?: number; eyes?: number } = {}) => { g.save(); g.translate(x, y); g.scale(s, s); g.translate(-415, -236); drawFoundingRef(g, o); g.restore(); };

/** close-up of the Founding Titan's face (founding_head1.png, 600×375, measured): pointed ears; long black hair falling in a few
 *  giant clumped strands, mostly framing the face; the face clearly visible — heavy furrowed brow, glowing green eyes, long thin
 *  nose, hollow cheeks, torn cheeks baring upper and lower teeth, open mouth with a red throat, cleft chin. */
export const drawFoundingFaceRef = (g: Ctx, o: { t?: number; eyes?: number; mouth?: number } = {}) => {
  const t = o.t ?? 0, ey = o.eyes ?? 1, mo = o.mouth ?? 0.5; g.save(); g.lineJoin = "round"; g.lineCap = "round";
  const sk = "#c4bcae", skS = "#8a8072", skD = "#4a423a", skL = "#e4ddd0";
  /** one giant clumped hair strand: a long ribbon from (x0, y0) to (x1, y1), width w, with a sheen line and split tip */
  const strand = (x0: number, y0: number, x1: number, y1: number, w: number, sway: number, k: number) => {
    const c: P = [(x0 + x1) / 2 + sway, (y0 + y1) / 2], L = curve([x0, y0], c, [x1, y1], 18), Lp: P[] = [], Rp: P[] = [];
    L.forEach(([x, y], i) => { const u = i / (L.length - 1), ww = w * (0.6 + 0.4 * Math.sin(Math.PI * Math.min(1, u * 1.3))) * (u > 0.9 ? (1 - u) * 8 : 1); Lp.push([x - ww / 2, y]); Rp.push([x + ww / 2, y]); });
    fillShape(g, [...Lp, ...Rp.reverse()], k % 3 ? FB.hair : "#2c242c", 1.6, [], "#060406");
    taper(g, curve([x0 - w * 0.15, y0 + 10], [c[0] - w * 0.15, c[1]], [x1 - w * 0.1, y1 - 20]), Math.max(1.5, w * 0.12), "rgba(150,140,160,0.5)");
    taper(g, curve([x0 + w * 0.2, y0 + 20], [c[0] + w * 0.2, c[1]], [x1 + w * 0.2, y1 - 30]), Math.max(1, w * 0.06), "#0a080a"); };
  // pointed ears with inner shading
  for (const s of [-1, 1]) { const M = (p: P[]) => (s < 0 ? p : mirX(p, 300)); fillShape(g, M(sm([[152, 92], [118, 50], [86, 6], [110, 16], [156, 46]], 3)), sk, 2.6, [[M([[150, 88], [116, 48], [96, 14], [130, 40], [152, 60]]), skS]]); taper(g, M(curve([146, 74], [120, 44], [100, 16])), 3, skD); }
  // the hair mass behind the head (dark, under everything)
  fillShape(g, sm([[228, 4], [300, -10], [372, 4], [430, 120], [470, 375], [130, 375], [170, 120]], 4), "#141014", 0);
  // the face: long, gaunt, pale; lit from the front with shadowed temples and jaw
  const face: P[] = sm([[250, 0], [350, 0], [374, 80], [378, 170], [372, 240], [350, 300], [326, 350], [300, 362], [274, 350], [250, 300], [228, 240], [222, 170], [226, 80]], 6);
  const fg = g.createLinearGradient(220, 0, 380, 0); fg.addColorStop(0, "#7a7266"); fg.addColorStop(0.3, sk); fg.addColorStop(0.5, skL); fg.addColorStop(0.7, sk); fg.addColorStop(1, "#7a7266");
  fillShape(g, face, fg as unknown as string, 2.6);
  g.save(); g.beginPath(); face.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip();
  // hollow cheeks + brow shadow + eye sockets
  for (const s of [-1, 1]) { const M = (p: P[]) => (s < 0 ? p : mirX(p, 300));
    const ch = g.createRadialGradient(M([[262, 170]])[0][0], 170, 2, M([[262, 170]])[0][0], 170, 40); ch.addColorStop(0, "rgba(50,44,38,0.6)"); ch.addColorStop(1, "rgba(50,44,38,0)"); g.fillStyle = ch; g.fillRect(200, 120, 200, 120);
    fillShape(g, M(sm([[224, 92], [256, 86], [288, 98], [284, 136], [256, 144], [226, 134]], 3)), "#2e2822", 0); }
  g.restore();
  // heavy furrowed brow: a ridge angling down to a deep crease between the eyes
  for (const s of [-1, 1]) { const M = (p: P[]) => (s < 0 ? p : mirX(p, 300)); fillShape(g, M(sm([[226, 86], [262, 80], [294, 96], [296, 104], [262, 94], [228, 98]], 3)), "#3a332c", 1.4); }
  for (let k = 0; k < 3; k++) taper(g, curve([292 + k * 8, 70], [294 + k * 8, 90], [292 + k * 8, 106]), 2, skD);
  // glowing green eyes
  for (const s of [-1, 1]) { const ex = s < 0 ? 252 : 348; const gl = g.createRadialGradient(ex, 117, 0, ex, 117, 70); gl.addColorStop(0, `rgba(190,255,220,${ey})`); gl.addColorStop(0.25, `rgba(70,240,160,${0.8 * ey})`); gl.addColorStop(1, "rgba(30,200,110,0)");
    g.save(); g.globalCompositeOperation = "lighter"; g.fillStyle = gl; g.beginPath(); g.arc(ex, 117, 70, 0, Math.PI * 2); g.fill(); g.restore();
    fillShape(g, sm([[ex - 18, 117], [ex, 108], [ex + 18, 116], [ex, 124]], 2), "#d8fff0", 1.4); dot(g, ex, 116, 5, "#ffffff"); }
  // long thin nose: bridge highlight, rounded tip, nostrils, the furrows down to the mouth
  fillShape(g, sm([[294, 70], [306, 70], [310, 170], [318, 200], [312, 214], [300, 218], [288, 214], [282, 200], [290, 170]], 3), skL, 2, [[sm([[300, 70], [306, 70], [310, 170], [318, 200], [312, 214], [300, 218]], 2), sk]]);
  dot(g, 290, 208, 3.4, skD); dot(g, 310, 208, 3.4, skD);
  for (const s of [-1, 1]) { const M = (p: P[]) => (s < 0 ? p : mirX(p, 300)); taper(g, M(curve([280, 214], [268, 228], [262, 248])), 2.4, skD); taper(g, M(curve([264, 140], [258, 170], [262, 196])), 2, skS); }
  // torn cheeks: the skin is gone at the jaw hinge, baring upper and lower molars; muscle strands around the tear
  for (const s of [-1, 1]) { const M = (p: P[]) => (s < 0 ? p : mirX(p, 300));
    fillShape(g, M(sm([[226, 182], [258, 178], [262, 214], [258, 248], [234, 252], [224, 220]], 3)), "#3a1012", 2.2);
    for (let r = 0; r < 2; r++) for (let k = 0; k < 4; k++) { const [[tx, ty]] = M([[232 + k * 6.6, r ? 220 : 186]]); fillShape(g, [[tx, ty], [tx + 6, ty], [tx + 5.4, ty + 26], [tx + 0.6, ty + 26]], "#efe8d6", 1, [[[[tx + 3, ty], [tx + 6, ty], [tx + 5.4, ty + 26], [tx + 3, ty + 26]], "#c8bea6"]]); }
    for (let k = 0; k < 3; k++) taper(g, M(curve([222 + k * 4, 178], [218 + k * 5, 214], [226 + k * 4, 256])), 1.8, "#7a2420"); }
  // open mouth: thin upper lip, dark cavity, red throat and tongue
  fillShape(g, sm([[270, 232], [300, 228], [330, 232], [334, 250 + 40 * mo], [318, 290 + 30 * mo], [300, 296 + 30 * mo], [282, 290 + 30 * mo], [266, 250 + 40 * mo]], 3), "#2a0608", 2.4,
    [[sm([[278, 256 + 30 * mo], [322, 256 + 30 * mo], [316, 290 + 26 * mo], [284, 290 + 26 * mo]], 2), "#9a1c1c"]]);
  taper(g, curve([268, 232], [300, 226], [332, 232]), 3, skD);
  // chin with a cleft
  taper(g, curve([284, 330], [300, 340], [316, 330]), 2, skS); taper(g, curve([300, 322], [300, 340], [300, 356]), 1.6, skD);
  // the hair: a few giant clumped strands — thick curtains at the sides, two narrower ones across the eyes, parted in the middle
  const sw = (k: number) => Math.sin(t * 0.8 + k) * 6;
  // strands leave the centre parting, curve out over the top of the forehead, then fall straight down the sides of the face
  const strand2 = (x0: number, cx: number, x1: number, w: number, k: number) => { const L = curve([x0, -6], [cx, 10], [x1, 375], 18), Lp: P[] = [], Rp: P[] = [];
    L.forEach(([x, y], i) => { const u = i / (L.length - 1), ww = w * (0.35 + 0.65 * Math.min(1, u * 4)) * (u > 0.92 ? (1 - u) * 12 : 1), wv = Math.sin(t * 0.8 + k + u * 3) * 3 * u; Lp.push([x - ww / 2 + wv, y]); Rp.push([x + ww / 2 + wv, y]); });
    fillShape(g, [...Lp, ...Rp.reverse()], k % 3 ? FB.hair : "#2c242c", 1.6, [], "#060406");
    taper(g, curve([x0, 0], [cx, 16], [x1 - w * 0.15, 360]), Math.max(1.5, w * 0.1), "rgba(150,140,160,0.5)"); taper(g, curve([x0 + 4, 4], [cx + w * 0.2, 20], [x1 + w * 0.25, 350]), Math.max(1, w * 0.05), "#0a080a"); };
  for (const sd of [-1, 1]) { const X = (x: number) => 300 + sd * (300 - x);
    strand2(X(282), X(150), X(150), 66, 1); strand2(X(288), X(184), X(190), 50, 2); strand2(X(294), X(214), X(220), 18, 3); strand2(X(298), X(244), X(244), 6, 4); }
  g.restore(); };
export const drawFoundingFace = (g: Ctx, x: number, y: number, s: number, o: { t?: number; eyes?: number; mouth?: number } = {}) => { g.save(); g.translate(x, y); g.scale(s, s); g.translate(-300, -187); drawFoundingFaceRef(g, o); g.restore(); };

// ------------------------------------------------------------------ Kaido's Azure Dragon
const DR = { scale: "#2f72b8", scaleS: "#163a70", scaleD: "#0e2850", scaleL: "#86cef2", belly: "#ecc654", bellyS: "#b08a2e", bellyD: "#7a5a1e", mane: "#0c0a10", maneL: "#3a3444",
  horn: "#cfa24c", hornS: "#8a6624", hornL: "#f2d88e", ruff: "#9ad8ea", ruffS: "#4a9ab8", face: "#2f72b8", faceL: "#6ab4e8", tooth: "#f8f4e6" };
/** a polygon ribbon along pts, width w0 at the start tapering to w1 at the end */
const ribbon = (pts: P[], w0: number, w1: number): P[] => { const n = pts.length, Lp: P[] = [], Rp: P[] = [];
  pts.forEach(([x, y], i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = (w0 + (w1 - w0) * (i / (n - 1))) / 2; Lp.push([x - (dy / l) * w, y + (dx / l) * w]); Rp.push([x + (dy / l) * w, y - (dx / l) * w]); });
  return [...Lp, ...Rp.reverse()]; };
/** black flame-like mane tuft from (x, y) along angle a: a wavy blade with a curled tip */
const maneTuft = (g: Ctx, x: number, y: number, a: number, len: number, wid: number, t: number, k: number) => {
  const ca = Math.cos(a), sa = Math.sin(a), px = -sa, py = ca, sw = Math.sin(t * 4 + k * 1.7) * len * 0.12, curl = (k % 2 ? 1 : -1) * len * 0.25;
  const tip: P = [x + ca * len + px * (sw + curl), y + sa * len + py * (sw + curl)], m1: P = [x + ca * len * 0.5 + px * (wid * 0.9 + sw * 0.5), y + sa * len * 0.5 + py * (wid * 0.9 + sw * 0.5)], m2: P = [x + ca * len * 0.55 + px * (-wid * 0.3 + sw * 0.5), y + sa * len * 0.55 + py * (-wid * 0.3 + sw * 0.5)];
  g.beginPath(); g.moveTo(x + px * wid, y + py * wid); g.quadraticCurveTo(m1[0], m1[1], tip[0], tip[1]); g.quadraticCurveTo(m2[0], m2[1], x - px * wid, y - py * wid); g.closePath(); g.fillStyle = DR.mane; g.fill(); g.lineWidth = Math.max(1, wid * 0.08); g.strokeStyle = "#000"; g.stroke();
  g.beginPath(); g.moveTo(x + px * wid * 0.3, y + py * wid * 0.3); g.quadraticCurveTo((m1[0] + m2[0]) / 2, (m1[1] + m2[1]) / 2, tip[0] * 0.85 + x * 0.15, tip[1] * 0.85 + y * 0.15); g.lineWidth = Math.max(1, wid * 0.12); g.strokeStyle = DR.maneL; g.stroke(); };

/** the Azure Dragon along path (head first), body width w at the neck. From the owner's refs: layered blue scallop scales on the
 *  back, a golden segmented belly with a row of dots along its edge, a black flame mane along the spine, four clawed hands with
 *  Kaido's spiked wristbands, Oden's X scar on the belly. t animates; mouth 0..1; breath 0..1 (Bolo Breath); fire 0..1 (Flame Bagua) */
export const drawDragon = (g: Ctx, path: P[], w: number, t: number, o: { mouth?: number; breath?: number; fire?: number } = {}) => {
  if (path.length < 3) return;
  // open Catmull-Rom (the shared sm() is a closed spline and would join the tail back to the head)
  const raw: P[] = []; for (let i = 0; i < path.length - 1; i++) { const p0 = path[Math.max(0, i - 1)], p1 = path[i], p2 = path[i + 1], p3 = path[Math.min(path.length - 1, i + 2)];
    for (let k = 0; k < 10; k++) { const u = k / 10, u2 = u * u, u3 = u2 * u; raw.push([0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * u + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * u2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * u3), 0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * u + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * u2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * u3)]); } }
  raw.push(path[path.length - 1]);
  const cum = [0]; for (let i = 1; i < raw.length; i++) cum.push(cum[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]));
  const TOT = cum[cum.length - 1], n = Math.max(50, Math.min(420, Math.round(TOT / (w * 0.08)))), pts: P[] = []; let j = 0;
  for (let i = 0; i < n; i++) { const d = (i / (n - 1)) * TOT; while (j < cum.length - 2 && cum[j + 1] < d) j++; const f = (d - cum[j]) / (cum[j + 1] - cum[j] || 1); pts.push([raw[j][0] + (raw[j + 1][0] - raw[j][0]) * f, raw[j][1] + (raw[j + 1][1] - raw[j][1]) * f]); }
  g.save(); g.lineJoin = "round"; g.lineCap = "round";
  const W = (i: number) => { const u = i / (n - 1); return w * (u < 0.05 ? 0.72 + 5.6 * u : u < 0.45 ? 1 : Math.max(0.12, 1 - Math.pow((u - 0.45) / 0.55, 1.2) * 0.88)); };
  const SG: number[] = []; { let prev: number[] | null = null; for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    const sg: number = prev ? (nx * prev[0] + ny * prev[1] >= 0 ? 1 : -1) : (ny > 0 ? -1 : 1); SG.push(sg); prev = [nx * sg, ny * sg]; } }
  const TN = (i: number) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return { tx: dx / l, ty: dy / l, nx: (-dy / l) * SG[i], ny: (dx / l) * SG[i] }; };
  const at = (i: number, off: number): P => { const { nx, ny } = TN(i), h = W(i) / 2; return [pts[i][0] + nx * h * off, pts[i][1] + ny * h * off]; };
  const line_ = (off: number, i0 = 0, i1 = n - 1): P[] => { const r: P[] = []; for (let i = i0; i <= i1; i++) r.push(at(i, off)); return r; };
  // ---------- far-side legs (behind)
  const leg = (f: number, far: boolean) => { const i = Math.floor(f * n), { nx, ny, tx, ty } = TN(i), h = W(i) / 2, base = at(i, -0.55), sw = Math.sin(t * 3 + f * 30) * w * 0.12, s = far ? 0.85 : 1, col = far ? DR.scaleS : DR.scale;
    const elbow: P = [base[0] - nx * w * 0.55 * s + tx * w * 0.25 + sw, base[1] - ny * w * 0.55 * s + ty * w * 0.25], wrist: P = [elbow[0] - nx * w * 0.35 * s - tx * w * 0.25, elbow[1] - ny * w * 0.35 * s - ty * w * 0.25 + w * 0.05];
    fillShape(g, ribbon(curve(base, [(base[0] + elbow[0]) / 2 - tx * w * 0.1, (base[1] + elbow[1]) / 2], elbow, 8), w * 0.34 * s, w * 0.24 * s), col, Math.max(1.5, w * 0.025));
    fillShape(g, ribbon([elbow, [(elbow[0] + wrist[0]) / 2, (elbow[1] + wrist[1]) / 2], wrist], w * 0.24 * s, w * 0.2 * s), col, Math.max(1.5, w * 0.025));
    for (let k = 0; k < 3; k++) { const u = (k + 1) / 4, c: P = [base[0] + (elbow[0] - base[0]) * u, base[1] + (elbow[1] - base[1]) * u]; g.beginPath(); g.arc(c[0], c[1], w * 0.07 * s, 0, Math.PI); g.lineWidth = Math.max(1, w * 0.02); g.strokeStyle = DR.scaleD; g.stroke(); }
    // spiked black wristband
    const bw = w * 0.13 * s; g.save(); g.translate(wrist[0], wrist[1]); g.rotate(Math.atan2(wrist[1] - elbow[1], wrist[0] - elbow[0])); fillShape(g, [[-bw * 0.6, -bw * 1.1], [bw * 0.6, -bw * 1.1], [bw * 0.6, bw * 1.1], [-bw * 0.6, bw * 1.1]], "#16121a", Math.max(1, w * 0.02));
    for (const sy of [-1, 1]) for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(k * bw * 0.4 - bw * 0.15, sy * bw * 1.1); g.lineTo(k * bw * 0.4, sy * bw * 1.7); g.lineTo(k * bw * 0.4 + bw * 0.15, sy * bw * 1.1); g.fillStyle = "#16121a"; g.fill(); }
    // hand: palm + four long clawed fingers curling forward
    fillShape(g, sm([[bw * 0.5, -bw * 1.2], [bw * 2.6, -bw * 1.3], [bw * 3.2, 0], [bw * 2.6, bw * 1.3], [bw * 0.5, bw * 1.2]], 2), col, Math.max(1.5, w * 0.025));
    for (let k = 0; k < 4; k++) { const fy = (k - 1.5) * bw * 0.85, curl = Math.sin(t * 2 + k + f * 9) * 0.2; const fing = curve([bw * 2.6, fy], [bw * 4.4, fy * 1.3 - bw * 0.3], [bw * (5.2 - curl * 2), fy * 1.5 + bw * (1 + curl * 3)], 8);
      fillShape(g, ribbon(fing, bw * 0.75, bw * 0.4), col, Math.max(1.2, w * 0.02)); const tp = fing[fing.length - 1], pv = fing[fing.length - 2]; const ang = Math.atan2(tp[1] - pv[1], tp[0] - pv[0]);
      g.beginPath(); g.moveTo(tp[0] - Math.sin(ang) * bw * 0.25, tp[1] + Math.cos(ang) * bw * 0.25); g.lineTo(tp[0] + Math.cos(ang + 0.6) * bw * 0.9, tp[1] + Math.sin(ang + 0.6) * bw * 0.9); g.lineTo(tp[0] + Math.sin(ang) * bw * 0.25, tp[1] - Math.cos(ang) * bw * 0.25); g.closePath(); g.fillStyle = "#f4ecd8"; g.fill(); g.lineWidth = 1; g.strokeStyle = INK; g.stroke(); }
    g.restore(); };
  // ---------- body, drawn in chunks from tail to head so coils that cross themselves overlap correctly
  const seg = (i0: number, i1: number) => {
    for (let i = Math.max(4, i0); i < Math.min(n - 3, i1); i++) if (i % 3 === 0) { const { nx, ny, tx, ty } = TN(i), [x, y] = at(i, 0.85), u = i / n, len = W(i) * (0.9 + 0.5 * Math.abs(Math.sin(i * 0.9))) * (1 - u * 0.5); maneTuft(g, x, y, Math.atan2(ny + ty * 0.7, nx + tx * 0.7), len, W(i) * 0.16, t, i); }
    const body: P[] = [...line_(1, i0, i1), ...line_(-1, i0, i1).reverse()];
    fillShape(g, body, DR.scale, 0);
    g.save(); g.beginPath(); body.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip();
    for (const [off, col, ww] of [[0.62, "rgba(134,206,242,0.45)", 0.3], [0.1, "rgba(14,40,80,0.45)", 0.25], [0.95, "rgba(14,40,80,0.5)", 0.1]] as [number, string, number][]) { g.beginPath(); line_(off, i0, i1).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.lineWidth = w * ww; g.strokeStyle = col; g.stroke(); }
    const sp = w * 0.17;
    for (let r = 0; r < 5; r++) { const off = 0.05 + r * 0.2; let acc = (r % 2) * sp * 0.5;
      for (let i = Math.max(1, i0); i <= Math.min(n - 2, i1); i++) { acc += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); const lsp = sp * W(i) / w; if (acc < lsp) continue; acc = 0;
        const [x, y] = at(i, off), { tx, ty } = TN(i), rr = lsp * 0.62, ang = Math.atan2(ty, tx);
        g.beginPath(); g.arc(x, y, rr, ang - Math.PI / 2, ang + Math.PI / 2); g.lineWidth = Math.max(1, rr * 0.28); g.strokeStyle = DR.scaleD; g.stroke();
        g.beginPath(); g.arc(x - tx * rr * 0.2, y - ty * rr * 0.2, rr * 0.6, ang - Math.PI / 2.6, ang + Math.PI / 2.6); g.lineWidth = Math.max(0.8, rr * 0.16); g.strokeStyle = DR.scaleL; g.stroke(); } }
    const bel: P[] = [...line_(-0.08, i0, i1), ...line_(-1.05, i0, i1).reverse()]; g.beginPath(); bel.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = DR.belly; g.fill();
    g.beginPath(); line_(-0.85, i0, i1).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.lineWidth = w * 0.18; g.strokeStyle = "rgba(160,120,40,0.65)"; g.stroke();
    g.beginPath(); line_(-0.3, i0, i1).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.lineWidth = w * 0.08; g.strokeStyle = "rgba(255,240,170,0.6)"; g.stroke();
    let acc = 0; for (let i = Math.max(1, i0); i <= Math.min(n - 2, i1); i++) { acc += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); const lsp = w * 0.2 * W(i) / w; if (acc < lsp) continue; acc = 0;
      const a1 = at(i, -0.1), m = at(i, -0.6), b1 = at(i, -1.05), { tx, ty } = TN(i); g.beginPath(); g.moveTo(a1[0], a1[1]); g.quadraticCurveTo(m[0] - tx * lsp * 0.25, m[1] - ty * lsp * 0.25, b1[0], b1[1]); g.lineWidth = Math.max(1, w * 0.022); g.strokeStyle = DR.bellyD; g.stroke();
      const d = at(i, -0.14); dot(g, d[0] + tx * lsp * 0.5, d[1] + ty * lsp * 0.5, Math.max(1, w * 0.022), DR.bellyD); }
    g.beginPath(); line_(-0.08, i0, i1).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.lineWidth = Math.max(1.5, w * 0.025); g.strokeStyle = INK; g.stroke();
    { const i = Math.floor(n * 0.33); if (i >= i0 && i <= i1) { const c = at(i, -0.55), { tx, ty } = TN(i), L = W(i) * 0.45; for (const sd of [-1, 1]) { const a1: P = [c[0] - tx * L, c[1] - ty * L - sd * L * 0.6], b1: P = [c[0] + tx * L, c[1] + ty * L + sd * L * 0.6]; taper(g, curve(a1, [(a1[0] + b1[0]) / 2 + 3, (a1[1] + b1[1]) / 2], b1), w * 0.06, "#8a1e18"); } } }
    if (fire > 0) { g.globalAlpha = 0.5 * fire; g.fillStyle = "#ff5a14"; g.globalCompositeOperation = "source-atop"; g.fillRect(-1e4, -1e4, 2e4, 2e4); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; }
    g.restore();
    // outline only along the two long edges (so chunk joins stay seamless)
    for (const off of [1, -1]) { g.beginPath(); line_(off, i0, i1).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.lineWidth = Math.max(2, w * 0.03); g.strokeStyle = INK; g.stroke(); }
    if (i1 >= n - 2) { const [x, y] = pts[n - 1]; dot(g, x, y, W(n - 1) / 2, DR.scale); }
    if (fire > 0) { g.save(); g.globalAlpha = Math.min(1, fire); for (let i = Math.max(2, i0); i < Math.min(n - 2, i1); i++) if (i % Math.max(2, Math.round(n / 40)) === 0) { const { nx, ny } = TN(i), h = W(i) * (0.7 + 0.5 * Math.abs(Math.sin(t * 7 + i))), [bx, by] = at(i, 1);
        g.save(); g.translate(bx, by); g.rotate(Math.atan2(-nx, ny) + Math.PI); flameTongue(g, 0, 0, h * 1.4, W(i) * 0.3, Math.sin(t * 3 + i) * 0.15, t, i, ["#5a0e06", "#ff6a1a", "#ffc23a", "#fff4c0"]); g.restore(); } g.restore(); }
  };
  const fire = o.fire ?? 0, CH = Math.max(6, Math.round(n / 24)), legAt = [[0.56, true], [0.5, false], [0.2, true], [0.14, false]] as [number, boolean][];
  for (let e = n - 1; e > 0; e -= CH) { const s0 = Math.max(0, e - CH);
    for (const [f, far] of legAt) if (far && Math.floor(f * n) >= s0 && Math.floor(f * n) < e) leg(f, true);
    seg(s0, e);
    for (const [f, far] of legAt) if (!far && Math.floor(f * n) >= s0 && Math.floor(f * n) < e) leg(f, false); }
  // ---------- head at pts[0], profile facing the direction of travel
  const [hx, hy] = pts[0], k6 = Math.min(n - 1, Math.max(6, Math.round(n * 0.04))), dir = Math.atan2(pts[0][1] - pts[k6][1], pts[0][0] - pts[k6][0]), hw = w * 1.3, mo = o.mouth ?? 0.3;
  g.save(); g.translate(hx, hy); g.rotate(dir); if (Math.cos(dir) < 0) g.scale(1, -1); g.scale(hw / 100, hw / 100); g.translate(-8, 0);
  dragonHeadSide(g, t, mo, o.breath ?? 0); g.restore(); g.restore(); };

/** profile head (snout toward +x, origin at the back of the skull, up = -y), 100 units ≈ body width */
const dragonHeadSide = (g: Ctx, t: number, mo: number, br: number) => {
  // mane exploding behind the head
  for (let k = 0; k < 9; k++) maneTuft(g, 2, -6 + k * 3, Math.PI * (0.62 + k * 0.1), 70 + 30 * Math.abs(Math.sin(k * 1.9)), 12, t, k + 50);
  // horns: two gold antlers rising up and back from the crown, each with an upward branch (far one darker)
  const horn = (dx: number, dy: number, sc: number, far: boolean) => { const main = sm([[14 + dx, -38 + dy], [-6 + dx, -80 * sc + dy], [-30 + dx, -122 * sc + dy], [-26 + dx, -160 * sc + dy], [-12 + dx, -178 * sc + dy]], 4);
    fillShape(g, ribbon(main, 22 * sc, 3), far ? DR.hornS : DR.horn, 2.4);
    if (!far) { taper(g, main.map(([x, y]) => [x + 3, y] as P), 7 * sc, DR.hornS); taper(g, main.map(([x, y]) => [x - 4, y] as P), 3.5 * sc, DR.hornL); }
    const br2 = sm([[-22 + dx, -108 * sc + dy], [-6 + dx, -126 * sc + dy], [6 + dx, -150 * sc + dy]], 3); fillShape(g, ribbon(br2, 12 * sc, 2), far ? DR.hornS : DR.horn, 2);
    for (let k = 0; k < 4; k++) { const p = main[Math.floor((k + 1) * main.length / 6)]; line(g, [[p[0] - 8 * sc, p[1]], [p[0] + 8 * sc, p[1] - 2]], 1.4, DR.hornS); } };
  horn(-16, -4, 0.92, true); horn(0, 0, 1, false);
  // back of the head + cheek ruff (pale teal spikes sweeping back)
  for (let k = 0; k < 7; k++) { const a = Math.PI * (0.78 + k * 0.07), r = 44 + 6 * Math.sin(t * 5 + k); fillShape(g, [[6, 2 + k * 2], [6 + Math.cos(a) * r, 8 + Math.sin(a) * r * 0.6 + k * 4], [16, 10 + k * 2]], k % 2 ? DR.ruff : DR.ruffS, 1.4); }
  // upper head: crown, heavy brow ridge, long snout tapering to a blunt nose
  const up: P[] = sm([[-8, -26], [6, -44], [30, -52], [52, -44], [72, -34], [98, -28], [120, -24], [134, -18], [136, -8], [126, 0], [70, 2], [20, 6], [-8, 6]], 4);
  fillShape(g, up, DR.face, 3, [[sm([[-8, -26], [6, -44], [30, -52], [52, -44], [72, -34], [98, -28], [120, -24], [134, -18], [110, -20], [60, -32], [20, -38]], 3), DR.faceL], [sm([[-8, 0], [60, -4], [126, -4], [126, 0], [70, 2], [20, 6], [-8, 6]], 2), DR.scaleS]], INK);
  for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(4 + k * 12, -24 + Math.abs(k - 2) * 2, 5, -0.2, Math.PI + 0.2); g.lineWidth = 1.6; g.strokeStyle = DR.scaleD; g.stroke(); }
  for (let k = 0; k < 4; k++) taper(g, curve([78 + k * 12, -26], [82 + k * 12, -18], [80 + k * 12, -10]), 1.6, DR.scaleD);
  // nostril curl + snout ridges
  g.beginPath(); g.arc(124, -14, 6, Math.PI * 0.2, Math.PI * 1.7); g.lineWidth = 2.6; g.strokeStyle = INK; g.stroke(); dot(g, 126, -12, 2.4, INK);
  // brow + angry yellow eye
  fillShape(g, sm([[30, -36], [44, -40], [58, -34], [56, -28], [42, -28], [32, -30]], 2), "#ffd23a", 2); fillShape(g, [[45, -38], [48, -38], [47, -28], [44, -28]], INK, 0);
  fillShape(g, sm([[20, -46], [44, -52], [70, -40], [66, -34], [44, -42], [24, -38]], 2), DR.scaleD, 1.6);
  // mouth interior + upper teeth + fangs
  const R = (x: number, y: number): P => { const a = mo * 0.6, c = Math.cos(a), sn = Math.sin(a); return [x * c - (y - 6) * sn, x * sn + (y - 6) * c + 6]; };
  fillShape(g, [[8, 2], [128, 0], R(120, 10), R(8, 10)], "#3a0608", 1.6); fillShape(g, [R(20, 12), R(60, 14), R(90, 12), [90, 6], [30, 6]], "#c83a3a", 0);
  for (let k = 0; k < 9; k++) { const x = 22 + k * 12, L = k === 7 || k === 3 ? 18 : 10; fillShape(g, [[x, 1], [x + 9, 0], [x + 4, L]], DR.tooth, 1.2); }
  // lower jaw (opens), lower teeth, spiky dark beard underneath
  g.save(); g.translate(0, 6); g.rotate(mo * 0.6); g.translate(0, -6);
  for (let k = 0; k < 7; k++) { const a = Math.PI * (0.35 + k * 0.08), x0 = 20 + k * 12; maneTuft(g, x0, 22, a, 30 + 8 * Math.sin(k), 6, t, k + 80); }
  fillShape(g, sm([[-4, 6], [50, 8], [100, 10], [122, 12], [118, 24], [80, 28], [30, 30], [-4, 24]], 3), DR.face, 3, [[sm([[-4, 18], [60, 20], [118, 20], [118, 24], [80, 28], [30, 30], [-4, 24]], 2), DR.belly]], INK);
  for (let k = 0; k < 8; k++) { const x = 26 + k * 12, L = k === 6 ? 16 : 9; fillShape(g, [[x, 11], [x + 8, 11], [x + 4, 11 - L]], DR.tooth, 1.2); }
  g.restore();
  // long black whisker cords trailing back
  for (const [x0, y0, ph] of [[128, -8, 0], [118, -2, 1.7]] as [number, number, number][]) { const c = curve([x0, y0], [40 + Math.sin(t * 2 + ph) * 20, 60 + Math.sin(t * 1.6 + ph) * 20], [-160 + Math.sin(t * 1.3 + ph) * 30, 40 + Math.cos(t * 1.1 + ph) * 40], 24); taper(g, c, 5, DR.mane); }
  if (mo > 0.2) { const gl = g.createRadialGradient(70, 10, 0, 70, 10, 50); gl.addColorStop(0, `rgba(255,${br > 0 ? 220 : 90},${br > 0 ? 120 : 60},${0.4 + 0.5 * br})`); gl.addColorStop(1, "rgba(120,20,20,0)"); g.fillStyle = gl; g.beginPath(); g.arc(70, 10, 50, 0, Math.PI * 2); g.fill(); }
  if (br > 0) { const fb = g.createRadialGradient(140, 8, 0, 140, 8, 70 * br); fb.addColorStop(0, "rgba(255,255,230,1)"); fb.addColorStop(0.35, "rgba(255,200,60,0.95)"); fb.addColorStop(1, "rgba(255,90,20,0)"); g.fillStyle = fb; g.beginPath(); g.arc(140, 8, 70 * br, 0, Math.PI * 2); g.fill(); }
};

/** front view of the dragon's head (kaido_dragon.png / Bolo Breath ref): tall branching horns, whiskers sweeping out sideways,
 *  a spiky pale-teal ruff framing the face, open jaws with a fireball charging in the mouth. Origin = centre of the face, size ≈ 200 */
export const dragonHeadFront = (g: Ctx, x: number, y: number, s: number, t: number, o: { mouth?: number; breath?: number } = {}) => {
  const mo = o.mouth ?? 0.6, br = o.breath ?? 0; g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = "round"; g.lineCap = "round";
  for (const sd of [-1, 1]) { // horns
    const h = curve([sd * 26, -60], [sd * 46, -150], [sd * 30, -250], 14); fillShape(g, ribbon(h, 26, 4), DR.horn, 2.4, [[ribbon(h.map(([x, y]) => [x + sd * 5, y] as P), 12, 2), DR.hornS]]); taper(g, curve([sd * 22, -64], [sd * 34, -150], [sd * 20, -246]), 4, "#f4e2b4");
    for (const [y0, L] of [[-120, 46], [-170, 40], [-210, 30]] as [number, number][]) { const b = curve([sd * 38, y0], [sd * (38 + L * 0.6), y0 - 10], [sd * (38 + L), y0 - 34], 8); fillShape(g, ribbon(b, 12, 2), DR.horn, 2); }
    const wk = curve([sd * 40, 20], [sd * 140, -10 + Math.sin(t * 3) * 8], [sd * 220, 40 + Math.sin(t * 2 + sd) * 16], 18); taper(g, wk, 6, INK); taper(g, wk, 4, DR.horn); }
  // black flame mane behind the head
  for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2; maneTuft(g, Math.cos(a) * 60, Math.sin(a) * 60, a, 90 + 30 * Math.abs(Math.sin(k * 1.3)), 16, t, k + 90); }
  // ruff: spiky pale-teal fringe all round the face
  for (let k = 0; k < 22; k++) { const a = (k / 22) * Math.PI * 2, r0 = 70, r1 = 112 + 10 * Math.sin(t * 6 + k); fillShape(g, [[Math.cos(a - 0.12) * r0, Math.sin(a - 0.12) * r0 * 1.1], [Math.cos(a) * r1, Math.sin(a) * r1 * 1.1], [Math.cos(a + 0.12) * r0, Math.sin(a + 0.12) * r0 * 1.1]], k % 2 ? DR.ruff : DR.ruffS, 1.4); }
  // face: brow, snout, nostrils
  fillShape(g, sm([[-62, -50], [0, -70], [62, -50], [70, 0], [44, 50], [0, 66], [-44, 50], [-70, 0]], 4), DR.face, 3, [[sm([[0, -70], [62, -50], [70, 0], [44, 50], [0, 66], [20, 0]], 3), DR.scale], [sm([[-40, -54], [0, -66], [20, -40], [-30, -30]], 2), DR.faceL]], INK);
  for (const sd of [-1, 1]) { fillShape(g, sm([[sd * 64, -40], [sd * 30, -50], [sd * 6, -30], [sd * 10, -26], [sd * 32, -38], [sd * 60, -32]], 2), DR.scaleD, 1.6); fillShape(g, sm([[sd * 14, -24], [sd * 44, -30], [sd * 52, -20], [sd * 24, -16]], 2), "#ffd23a", 2); fillShape(g, [[sd * 33, -28], [sd * 37, -28], [sd * 36, -17], [sd * 32, -17]], INK, 0); dot(g, sd * 12, 12, 5, INK); }
  // open jaws with fangs; the Bolo Breath fireball forming inside
  fillShape(g, sm([[-40, 24], [40, 24], [34, 60 + 50 * mo], [0, 74 + 60 * mo], [-34, 60 + 50 * mo]], 3), "#5a0a0e", 3, [[[[-30, 40], [30, 40], [26, 60 + 50 * mo], [-26, 60 + 50 * mo]], "#a82018"]], INK);
  for (let k = 0; k < 6; k++) { const xx = -34 + k * 13.6; g.beginPath(); g.moveTo(xx, 26); g.lineTo(xx + 6, 42); g.lineTo(xx + 12, 26); g.fillStyle = "#f8f2de"; g.fill(); g.beginPath(); g.moveTo(xx + 2, 60 + 48 * mo); g.lineTo(xx + 7, 46 + 48 * mo); g.lineTo(xx + 12, 60 + 48 * mo); g.fill(); }
  if (br > 0) { const cy = 50 + 30 * mo, fb = g.createRadialGradient(0, cy, 0, 0, cy, 90 * br); fb.addColorStop(0, "rgba(255,255,236,1)"); fb.addColorStop(0.3, "rgba(255,214,70,1)"); fb.addColorStop(0.7, "rgba(255,110,20,0.6)"); fb.addColorStop(1, "rgba(255,60,10,0)"); g.fillStyle = fb; g.beginPath(); g.arc(0, cy, 90 * br, 0, Math.PI * 2); g.fill();
    for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2 + t; line(g, [[Math.cos(a) * 40 * br, cy + Math.sin(a) * 40 * br], [Math.cos(a) * 130 * br, cy + Math.sin(a) * 130 * br]], 3, "rgba(255,230,140,0.7)"); } }
  g.restore(); };
/** Bolo Breath: a thick beam of fire-heat from (x0, y0) along angle a, length L, width w */
export const boloBreath = (g: Ctx, x0: number, y0: number, a: number, L: number, w: number, k: number, t: number) => {
  if (k <= 0) return; g.save(); g.translate(x0, y0); g.rotate(a); g.globalAlpha = Math.min(1, k);
  for (const [col, ww] of [["rgba(255,80,20,0.35)", 1.6], ["rgba(255,150,40,0.8)", 1.0], ["rgba(255,236,150,0.95)", 0.55], ["rgba(255,255,240,1)", 0.25]] as [string, number][]) {
    g.beginPath(); g.moveTo(0, -w * ww * 0.3); for (let i = 0; i <= 20; i++) { const u = i / 20; g.lineTo(L * u, -w * ww * (0.3 + 0.7 * Math.min(1, u * 3)) / 2 + Math.sin(t * 20 + u * 12) * w * 0.05); } for (let i = 20; i >= 0; i--) { const u = i / 20; g.lineTo(L * u, w * ww * (0.3 + 0.7 * Math.min(1, u * 3)) / 2 + Math.sin(t * 18 + u * 10) * w * 0.05); } g.closePath(); g.fillStyle = col; g.fill(); }
  g.restore(); };
