// Captain Levi, drawn as a detailed anime illustration in "reference space" (a 500 x 750 frame, feet at y 725, head top at y 59).
// Proportions and landmarks were measured from the owner's reference; every shape is drawn here by hand: hard cel shadows,
// variable line weight (thick silhouette, thin inner lines), and real costume details.
// Callers place him with drawLevi(g, x, feetY, scale): scale 1 = 1 ref px per canvas px (~666 px tall).
import { smoothC } from "./chars";

type P = [number, number];
const INK = "#1a1214";
const L = {
  skin: "#f7e2cc", skinS: "#ebc6ae", skinL: "#fff3e6",
  hair: "#1b1916", hairS: "#0d0c0b", hairL: "#4e4a40", hairShine: "#8a8576", under: "#3c3833",
  cape: "#3f5e3d", capeS: "#283d27", capeL: "#5f7f59", capeIn: "#2a3f29",
  jacket: "#ad6d3b", jacketS: "#80492288", jacketD: "#7d4a24", jacketL: "#c98a52",
  shirt: "#d9dbde", shirtS: "#b3b6bd", cravat: "#f6f6f4", cravatS: "#d2d4d6",
  strap: "#6b2a25", strapS: "#4a1714", strapL: "#93453c", belt: "#6a4128", beltS: "#4a2a18", buckle: "#c9b98e",
  cloth: "#6a3e26", clothS: "#4a2818",
  pants: "#eef0f2", pantsS: "#c9ccd3",
  boot: "#5d1f1d", bootS: "#3d1010", bootL: "#83392f",
  metal: "#a4a294", metalS: "#6e6c62", metalD: "#3c3b37", metalL: "#d6d4c8", dark: "#2c2c2e",
  iris: "#8e9298",
};

// ---------- drawing helpers ----------
const sm = (pts: P[], n = 6) => smoothC(pts, n);
const path = (g: CanvasRenderingContext2D, pts: P[], close = true) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (close) g.closePath(); };
/** filled shape with optional hand-placed shadow / light polygons (clipped) and an ink outline */
const fillShape = (g: CanvasRenderingContext2D, pts: P[], fill: string, ow = 1.6, shadows: [P[], string][] = []) => {
  path(g, pts); g.fillStyle = fill; g.fill();
  if (shadows.length) { g.save(); path(g, pts); g.clip(); for (const [sp, col] of shadows) { path(g, sp); g.fillStyle = col; g.fill(); } g.restore(); }
  if (ow > 0) { path(g, pts); g.lineJoin = "round"; g.lineWidth = ow; g.strokeStyle = INK; g.stroke(); }
};
/** tapered ink line (thick in the middle, pointed ends) */
const taper = (g: CanvasRenderingContext2D, pts: P[], w: number, col = INK) => {
  const n = pts.length; if (n < 2) return;
  const Lp: P[] = [], Rp: P[] = [];
  pts.forEach(([x, y], i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, t = i / (n - 1), ww = w * Math.sin(Math.PI * (0.08 + 0.84 * t)) / 2;
    Lp.push([x - (dy / l) * ww, y + (dx / l) * ww]); Rp.push([x + (dy / l) * ww, y - (dx / l) * ww]); });
  path(g, [...Lp, ...Rp.reverse()]); g.fillStyle = col; g.fill();
};
const curve = (a: P, c: P, b: P, n = 10): P[] => { const o: P[] = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; o.push([u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]); } return o; };
const line = (g: CanvasRenderingContext2D, pts: P[], w: number, col = INK) => { path(g, pts, false); g.lineCap = "round"; g.lineJoin = "round"; g.lineWidth = w; g.strokeStyle = col; g.stroke(); };
const mir = (pts: P[], cx = 237.5): P[] => pts.map(([x, y]) => [2 * cx - x, y] as P);

export type LeviOpt = { t?: number; wind?: number; blink?: number; mouth?: number; brow?: number; look?: number; armR?: number; who?: "levi" | "you"; cape?: boolean; shock?: number; smile?: number };

/** draw Levi in reference space (call inside a transform) */
export const drawLeviRef = (g: CanvasRenderingContext2D, o: LeviOpt = {}) => {
  const who = o.who ?? "levi", cape = o.cape ?? true;
  const T = o.t ?? 0, wind = o.wind ?? 0.4, fl = Math.sin(T * 2.3) * wind, fl2 = Math.sin(T * 3.1 + 1) * wind;
  g.save(); g.lineJoin = "round"; g.lineCap = "round";

  // ================= CAPE (back layer: blown-out wings, dark inside) =================
  const wingL: P[] = sm([[176, 260], [150, 290], [128, 300], [96 - 6 * fl, 322], [84 - 8 * fl, 352], [92 - 6 * fl, 376], [112, 380], [132, 356], [150, 320], [172, 290], [196, 262]]);
  const wingR: P[] = sm([[300, 250], [330, 270], [356, 278], [396 + 8 * fl2, 286], [426 + 10 * fl2, 306], [420 + 8 * fl2, 318], [392, 318], [356, 318], [326, 328], [300, 316], [282, 270]]);
  if (cape) {
  fillShape(g, wingL, L.capeIn, 2.2, [[sm([[150, 300], [96, 330], [86, 360], [104, 380], [140, 350]]), L.capeS]]);
  fillShape(g, wingR, L.capeIn, 2.2, [[sm([[330, 300], [400, 300], [426, 312], [380, 322], [326, 330]]), L.capeS]]);
  // fold lines inside the wings
  taper(g, curve([170, 262], [130, 300], [104, 360]), 2.2, L.capeS); taper(g, curve([300, 250], [350, 280], [410, 304]), 2.2, L.capeS);
  }

  // ================= LEGS: trousers, thigh straps, boots =================
  const legL: P[] = sm([[196, 378], [236, 384], [234, 440], [228, 500], [216, 528], [190, 528], [182, 470], [186, 420]]);
  const legR: P[] = sm([[240, 384], [284, 378], [290, 420], [292, 470], [284, 528], [258, 528], [248, 500], [242, 440]]);
  fillShape(g, legL, L.pants, 2, [[sm([[222, 384], [236, 386], [232, 470], [222, 528], [212, 528], [222, 460]]), L.pantsS]]);
  fillShape(g, legR, L.pants, 2, [[sm([[270, 384], [286, 380], [292, 470], [284, 528], [272, 528], [276, 460]]), L.pantsS]]);
  line(g, curve([238, 392], [239, 430], [238, 470]), 1.1);
  // knee creases
  for (const [a, b] of [[[198, 488], [220, 494]], [[258, 494], [280, 488]]] as [P, P][]) taper(g, [a, [(a[0] + b[0]) / 2, a[1] + 4], b], 1.6, L.pantsS);
  // thigh straps (double, with buckles) + diagonal straps down to the knee
  for (const [x0, x1, s] of [[186, 236, -1], [240, 290, 1]] as [number, number, number][]) {
    for (const y of [404, 420]) { const st: P[] = [[x0 - 2, y - 4], [x1 + 1, y - 4 + s * 1.5], [x1 + 1, y + 4 + s * 1.5], [x0 - 2, y + 4]]; fillShape(g, st, L.strap, 1.2, [[[[x0 - 2, y + 1], [x1 + 1, y + 1], [x1 + 1, y + 4], [x0 - 2, y + 4]], L.strapS]]); }
    const bx = s < 0 ? 228 : 248; for (const y of [404, 420]) { g.fillStyle = L.buckle; g.fillRect(bx - 3, y - 4, 6, 8); g.lineWidth = 0.9; g.strokeStyle = INK; g.strokeRect(bx - 3, y - 4, 6, 8); }
    const d: P[] = s < 0 ? [[204, 388], [198, 420], [192, 470], [194, 500]] : [[272, 388], [278, 420], [284, 470], [282, 500]];
    line(g, d, 5, INK); line(g, d, 3.4, L.strap);
  }
  // boots: tall, cuff over the knee, slightly flared, pointed toes turned out
  const bootL: P[] = sm([[180, 504], [232, 498], [232, 520], [226, 556], [222, 616], [222, 668], [226, 698], [226, 714], [216, 722], [190, 722], [172, 718], [170, 708], [184, 696], [192, 680], [192, 618], [188, 560], [182, 528]]);
  const bootR: P[] = mir(bootL, 243).reverse();
  for (const [bt, s] of [[bootL, -1], [bootR, 1]] as [P[], number][]) {
    const sh: P[] = s < 0 ? sm([[212, 500], [234, 500], [228, 620], [230, 716], [204, 720], [214, 640]]) : sm([[254, 500], [274, 500], [270, 640], [282, 720], [256, 716], [258, 620]]);
    fillShape(g, bt, L.boot, 2.4, [[sh, L.bootS]]);
    const hl: P[] = s < 0 ? sm([[188, 530], [195, 530], [198, 620], [196, 676], [191, 676], [192, 620]]) : sm([[291, 530], [298, 530], [294, 620], [295, 676], [290, 676], [288, 620]]);
    path(g, hl); g.fillStyle = L.bootL; g.globalAlpha = 0.7; g.fill(); g.globalAlpha = 1;
  }
  // cuff band + ankle creases + sole line
  for (const [a, b, s] of [[[180, 520], [232, 513], -1], [[254, 513], [306, 520], 1]] as [P, P, number][]) {
    taper(g, curve(a, [(a[0] + b[0]) / 2, a[1] + 8], b), 2.4); taper(g, curve([a[0] + (s < 0 ? 14 : 8), 670], [(a[0] + b[0]) / 2, 664], [b[0] - (s < 0 ? 8 : 14), 668]), 1.6, L.bootS);
    taper(g, curve([a[0] + (s < 0 ? 16 : 10), 640], [(a[0] + b[0]) / 2, 646], [b[0] - (s < 0 ? 10 : 16), 640]), 1.4, L.bootS);
  }
  for (const pts of [[[172, 712], [200, 716], [226, 710]], mir([[172, 712], [200, 716], [226, 710]], 243)] as P[][]) line(g, pts, 1.8, L.bootS); for (const hx of [222, 264]) { g.fillStyle = L.bootS; g.fillRect(hx - 4, 712, 10, 10); }

  // ================= WAIST: cloth, belt =================
  const cloth: P[] = sm([[184, 340], [292, 340], [300, 362], [296, 384], [270, 392], [246, 378], [238, 388], [228, 378], [204, 392], [180, 384], [178, 362]]);
  fillShape(g, cloth, L.cloth, 2, [[sm([[184, 366], [296, 366], [296, 392], [180, 392]]), L.clothS], [sm([[236, 340], [244, 340], [242, 392], [234, 392]]), L.clothS]]);
  taper(g, curve([200, 352], [206, 372], [204, 390]), 1.4, L.clothS); taper(g, curve([276, 352], [270, 372], [272, 390]), 1.4, L.clothS);

  // ================= TORSO: jacket sides, shirt, harness =================
  const jacketL: P[] = sm([[182, 230], [210, 226], [212, 340], [186, 342], [176, 300]]);
  const jacketR: P[] = sm([[262, 226], [292, 230], [300, 300], [292, 342], [262, 340]]);
  fillShape(g, jacketL, L.jacket, 1.8, [[sm([[178, 280], [196, 280], [196, 342], [184, 342]]), L.jacketD]]);
  fillShape(g, jacketR, L.jacket, 1.8, [[sm([[278, 260], [300, 280], [292, 342], [280, 342]]), L.jacketD]]);
  const shirt: P[] = sm([[208, 210], [264, 210], [264, 336], [210, 336]], 4);
  fillShape(g, shirt, L.shirt, 1.6, [[sm([[248, 212], [264, 212], [264, 336], [252, 336], [256, 270]]), L.shirtS], [sm([[208, 220], [216, 230], [218, 300], [210, 336]]), L.shirtS]]);
  line(g, [[234, 214], [236, 334]], 1); for (const y of [262, 288, 314]) { g.beginPath(); g.arc(231, y, 2.2, 0, Math.PI * 2); g.fillStyle = "#e9eaec"; g.fill(); g.lineWidth = 0.9; g.strokeStyle = INK; g.stroke(); }
  taper(g, curve([214, 250], [226, 262], [232, 258]), 1.2, L.shirtS); taper(g, curve([240, 300], [252, 306], [258, 296]), 1.2, L.shirtS); taper(g, curve([216, 310], [224, 320], [230, 318]), 1.1, L.shirtS);
  // chest harness straps (dark red) + the horizontal chest strap
  for (const x of [208, 262]) { const st: P[] = [[x - 4, 232], [x + 4, 232], [x + 4, 338], [x - 4, 338]]; fillShape(g, st, L.strap, 1.1, [[[[x + 1, 232], [x + 4, 232], [x + 4, 338], [x + 1, 338]], L.strapS]]); }
  for (const x of [208, 262]) { g.fillStyle = L.buckle; g.fillRect(x - 3, 300, 6, 7); g.lineWidth = 0.8; g.strokeStyle = INK; g.strokeRect(x - 3, 300, 6, 7); }
  // belt with three buckles
  const belt: P[] = [[184, 330], [292, 330], [292, 346], [184, 346]];
  fillShape(g, belt, L.belt, 1.6, [[[[184, 340], [292, 340], [292, 346], [184, 346]], L.beltS]]);
  for (const [bx, bw] of [[226, 20], [196, 10], [270, 10]] as [number, number][]) { g.lineWidth = 2.2; g.strokeStyle = L.buckle; g.strokeRect(bx - bw / 2, 331, bw, 14); g.lineWidth = 0.8; g.strokeStyle = INK; g.strokeRect(bx - bw / 2 - 1, 330, bw + 2, 16); g.fillStyle = L.buckle; g.fillRect(bx - 1, 334, 2, 8); }

  // ================= ODM: hip mechanisms + gas lines =================
  for (const s of [-1, 1]) {
    const mx = s < 0 ? 180 : 288;
    const house: P[] = sm([[mx - 12, 300], [mx + 12, 298], [mx + 14, 346], [mx - 12, 350]], 3);
    fillShape(g, house, L.metal, 1.6, [[[[mx + 3, 296], [mx + 16, 296], [mx + 16, 352], [mx + 3, 352]], L.metalS]]);
    for (const y of [308, 322, 336]) { line(g, [[mx - 12, y], [mx + 14, y - 1]], 1, L.metalD); }
    g.fillStyle = L.metalL; g.fillRect(mx - 9, 302, 3, 44);
    const reel: [number, number] = [mx + s * 2, 326]; g.beginPath(); g.arc(reel[0], reel[1], 7, 0, Math.PI * 2); g.fillStyle = L.dark; g.fill(); g.lineWidth = 1.2; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.arc(reel[0], reel[1], 3, 0, Math.PI * 2); g.fillStyle = L.metal; g.fill();
    line(g, curve([mx, 350], [mx + s * 6, 364], [mx + s * 4, 376]), 2.2, "#2a2a2c");
  }
  // ================= RIGHT ARM (viewer right): brown sleeve, cuff, fist =================
  const armR: P[] = cape ? sm([[300, 270], [326, 282], [346, 336], [354, 372], [334, 378], [322, 340], [304, 300]])
    : sm([[286, 186], [306, 194], [320, 228], [328, 280], [346, 336], [354, 372], [334, 378], [322, 340], [306, 300], [298, 250], [290, 214]]);
  if (!cape) { // open cropped jacket: halves with lapels, pockets, crest
    for (const s2 of [-1, 1]) { const M = (pts: P[]) => (s2 < 0 ? pts : mir(pts));
      const half = M(sm([[226, 176], [212, 172], [190, 182], [172, 200], [166, 232], [172, 272], [176, 304], [212, 308], [214, 252], [218, 212]], 4));
      fillShape(g, half, L.jacket, 2, [[M(sm([[166, 230], [184, 236], [190, 306], [176, 306]], 3)), L.jacketD], [M(sm([[176, 300], [212, 302], [212, 308], [176, 308]], 2)), L.jacketD]]);
      fillShape(g, M(sm([[226, 176], [212, 174], [204, 214], [214, 224]], 3)), L.jacketL, 1.4);                                   // lapel
      fillShape(g, M([[184, 236], [210, 236], [210, 244], [184, 244]]), L.jacketD, 1.2); fillShape(g, M([[184, 244], [210, 244], [210, 270], [184, 270]]), L.jacket, 1.2);   // pocket
      g.beginPath(); const bt = M([[197, 240]])[0]; g.arc(bt[0], bt[1], 1.6, 0, Math.PI * 2); g.fillStyle = L.buckle; g.fill();
      taper(g, M(curve([196, 196], [188, 232], [190, 290])), 1.2, L.jacketD); }
    const cr = mir([[197, 258]])[0]; drawCrest(g, cr[0], cr[1], 0.3);
  }
  fillShape(g, armR, L.jacket, 2, [[sm([[324, 290], [346, 336], [354, 372], [340, 376], [334, 330]]), L.jacketD]]);
  fillShape(g, sm([[332, 368], [356, 364], [358, 380], [334, 384]], 3), L.jacketD, 1.6);
  const fistR: P[] = sm([[334, 382], [358, 380], [366, 396], [362, 414], [346, 418], [336, 406]]);
  fillShape(g, fistR, L.skin, 1.8, [[sm([[352, 384], [366, 396], [362, 414], [354, 414]]), L.skinS]]);
  for (const y of [394, 402, 410]) line(g, [[348, y], [358, y + 1]], 0.9);
  if (cape) {
  fillShape(g, sm([[112, 352], [134, 356], [132, 384], [108, 386]], 3), L.jacket, 1.8, [[sm([[124, 356], [134, 356], [132, 384], [124, 386]], 3), L.jacketD]]);
  fillShape(g, sm([[106, 374], [132, 376], [132, 390], [106, 390]], 3), L.jacketD, 1.6);
  // left hand peeking under the cape (viewer left)
  const fistL: P[] = sm([[104, 386], [128, 388], [130, 410], [116, 418], [102, 410], [100, 396]]);
  fillShape(g, fistL, L.skin, 1.8, [[sm([[102, 398], [112, 404], [116, 418], [102, 410]]), L.skinS]]);
  for (const y of [396, 404]) line(g, [[106, y], [116, y + 1]], 0.9);
  } else { // mirrored left sleeve + fist
    fillShape(g, mir(armR), L.jacket, 2, [[mir(sm([[324, 290], [346, 336], [354, 372], [340, 376], [334, 330]])), L.jacketD]]);
    fillShape(g, mir(sm([[332, 368], [356, 364], [358, 380], [334, 384]], 3)), L.jacketD, 1.6);
    fillShape(g, mir(fistR), L.skin, 1.8, [[mir(sm([[352, 384], [366, 396], [362, 414], [354, 414]])), L.skinS]]);
    for (const y of [394, 402, 410]) line(g, mir([[348, y], [358, y + 1]]), 0.9);
  }

  // ================= BLADE BOXES (held at the hands) =================
  for (const s of [-1, 1]) {
    const bx = s < 0 ? (cape ? 120 : 136) : 292, w = 48;
    const box: P[] = [[bx, 372], [bx + w, 370], [bx + w + 2, 446], [bx + 2, 448]];
    fillShape(g, box, L.metal, 2, [[[[bx + w * 0.62, 370], [bx + w + 2, 370], [bx + w + 2, 448], [bx + w * 0.62, 448]], L.metalS]]);
    // blade slots + grips sticking out of the top
    for (let k = 0; k < 4; k++) { const sx = bx + 7 + k * 10; g.fillStyle = L.metalD; g.fillRect(sx, 380, 6, 58); g.fillStyle = L.metalL; g.fillRect(sx, 380, 1.5, 58); }
    for (let k = 0; k < 2; k++) { const gx = bx + 10 + k * 22; fillShape(g, [[gx, 352], [gx + 14, 352], [gx + 14, 372], [gx, 372]], L.dark, 1.4); g.fillStyle = L.metal; g.fillRect(gx + 2, 356, 10, 3); g.fillRect(gx + 2, 364, 10, 3); }
    line(g, [[bx + 2, 446], [bx + w + 2, 444]], 2, L.metalD);
  }

  // ================= CAPE (front capelet over the shoulders) =================
  if (cape) {
  const capelet: P[] = sm([[206, 168], [270, 168], [298, 184], [322, 216], [336, 262], [342, 310], [328, 336], [306, 326], [290, 292], [272, 246], [256, 216], [237, 226], [218, 216], [202, 246], [186, 292], [166, 330], [142, 338], [134, 306], [144, 254], [160, 214], [182, 186]]);
  fillShape(g, capelet, L.cape, 2.4, [
    [sm([[262, 176], [298, 190], [326, 228], [340, 290], [330, 334], [306, 320], [288, 276], [270, 230]]), L.capeS],
    [sm([[180, 196], [200, 188], [194, 222], [176, 270], [156, 318], [142, 320], [148, 262]]), L.capeL],
  ]);
  // heavy fabric folds (tapered ink + shadow strokes)
  taper(g, curve([214, 190], [190, 236], [168, 300]), 2.2); taper(g, curve([262, 190], [292, 240], [312, 300]), 2.2);
  taper(g, curve([228, 196], [212, 222], [200, 250]), 1.6); taper(g, curve([246, 196], [264, 220], [278, 250]), 1.6);
  taper(g, curve([196, 200], [172, 250], [152, 316]), 1.6, L.capeS); taper(g, curve([280, 196], [314, 250], [326, 316]), 1.6, L.capeS);
  taper(g, curve([186, 290], [176, 312], [160, 330]), 1.4); taper(g, curve([292, 290], [304, 312], [318, 328]), 1.4);
  // hood bunched around the neck
  const hood: P[] = sm([[200, 160], [236, 168], [276, 160], [290, 176], [272, 194], [237, 200], [202, 194], [186, 176]]);
  fillShape(g, hood, L.cape, 2.2, [[sm([[244, 180], [276, 166], [290, 178], [272, 196], [240, 200]]), L.capeS]]);
  taper(g, curve([204, 178], [236, 192], [270, 178]), 1.8); taper(g, curve([214, 168], [236, 178], [258, 168]), 1.4, L.capeS);
  // cape clasp
  g.beginPath(); g.arc(214, 192, 4.2, 0, Math.PI * 2); g.fillStyle = "#c9c6b6"; g.fill(); g.lineWidth = 1.2; g.strokeStyle = INK; g.stroke();
  g.beginPath(); g.arc(213, 191, 1.4, 0, Math.PI * 2); g.fillStyle = "#fff"; g.fill();
  }

  // ================= NECK, COLLAR, CRAVAT =================
  const neck: P[] = sm([[226, 150], [250, 150], [252, 172], [224, 172]], 3);
  fillShape(g, neck, L.skin, 1.6, [[[[224, 150], [252, 150], [252, 164], [224, 160]], L.skinS]]);
  for (const s of [-1, 1]) { const col: P[] = s < 0 ? [[222, 164], [234, 172], [228, 186], [214, 178]] : [[254, 164], [242, 172], [248, 186], [262, 178]]; fillShape(g, col, L.jacketL, 1.4); }
  if (who === "levi") {
  const cravat: P[] = sm([[228, 168], [248, 168], [252, 178], [244, 186], [232, 186], [224, 178]], 4);
  fillShape(g, cravat, L.cravat, 1.4, [[[[238, 168], [252, 168], [252, 186], [240, 186]], L.cravatS]]);
  for (let k = 0; k < 5; k++) line(g, curve([226 + k * 6, 180], [229 + k * 6, 184], [232 + k * 6, 180]), 0.8);
  } else { for (const s2 of [-1, 1]) fillShape(g, s2 < 0 ? [[226, 166], [236, 180], [228, 190], [220, 178]] : mir([[226, 166], [236, 180], [228, 190], [220, 178]]), L.shirt, 1.3); path(g, [[232, 172], [243, 172], [237.5, 190]]); g.fillStyle = L.skinS; g.fill(); }

  if (who === "you") headYou(g, o); else headLevi(g, o);
  g.restore();
};

const headLevi = (g: CanvasRenderingContext2D, o: LeviOpt) => {
  // ================= HEAD =================
  const hairBack: P[] = sm([[196, 128], [191, 110], [192, 92], [200, 76], [214, 64], [232, 59], [250, 60], [266, 67], [278, 80], [284, 96], [283, 112], [279, 126], [270, 132], [262, 120], [214, 120], [205, 132]]);
  fillShape(g, hairBack, L.hair, 2.4);
  // undercut (shaved sides) behind the ears
  for (const pts of [[[203, 116], [213, 116], [211, 140], [204, 148], [199, 134]], mir([[203, 116], [213, 116], [211, 140], [204, 148], [199, 134]])] as P[][]) fillShape(g, sm(pts, 3), L.under, 0);
  // ears
  for (const s of [-1, 1]) { const ear: P[] = s < 0 ? sm([[208, 122], [201, 120], [197, 130], [200, 142], [208, 148]], 4) : mir(sm([[208, 122], [201, 120], [197, 130], [200, 142], [208, 148]], 4));
    fillShape(g, ear, L.skin, 1.5, [[s < 0 ? [[196, 120], [202, 120], [202, 150], [196, 150]] : mir([[196, 120], [202, 120], [202, 150], [196, 150]]), L.skinS]]);
    line(g, s < 0 ? curve([204, 126], [200, 132], [204, 140]) : mir(curve([204, 126], [200, 132], [204, 140])), 0.9); }
  // face
  const face: P[] = sm([[208, 98], [267, 98], [270, 124], [267, 140], [257, 155], [246, 165], [238, 170], [230, 165], [218, 155], [208, 140], [205, 124]]);
  fillShape(g, face, L.skin, 2, [
    [sm([[204, 98], [272, 98], [272, 112], [250, 118], [222, 116], [204, 114]]), L.skinS],          // hair shadow on the forehead
    [sm([[258, 128], [272, 126], [268, 144], [252, 160], [242, 164], [254, 148]]), L.skinS],        // right cheek / jaw shadow
  ]);
  // brows
  const br = o.brow ?? 0;
  taper(g, [[210, 117 + br], [220, 116 + br * 0.5], [231, 119 - br]], 1.8); taper(g, [[244, 119 - br], [255, 116 + br * 0.5], [265, 117 + br]], 1.8);
  // eyes: half-lidded, heavy straight upper lids, small grey irises tucked under them
  const bl = o.blink ?? 0, lk = (o.look ?? 0) * 2;
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? 214 : 245, x1 = s < 0 ? 232 : 263, ycl = 128, open = 3.6 * (1 - bl);
    if (open > 0.6) {
      const eye: P[] = [[x0, ycl], ...curve([x0 + 1, ycl - open * 0.9], [(x0 + x1) / 2, ycl - open * 1.05], [x1 - 1, ycl - open * 0.75], 6), [x1, ycl], ...curve([x1 - 2, ycl + 2.2], [(x0 + x1) / 2, ycl + 3.6], [x0 + 2, ycl + 2], 6)];
      path(g, eye); g.fillStyle = "#fbfbf8"; g.fill();
      g.save(); path(g, eye); g.clip();
      const ix = (s < 0 ? 223.5 : 254) + lk, iy = ycl + 0.4;
      g.beginPath(); g.arc(ix, iy, 3.3, 0, Math.PI * 2); g.fillStyle = L.iris; g.fill(); g.lineWidth = 0.7; g.strokeStyle = INK; g.stroke();
      g.beginPath(); g.arc(ix, iy, 1.4, 0, Math.PI * 2); g.fillStyle = "#3a3d44"; g.fill();
      g.fillStyle = "rgba(40,30,40,0.35)"; g.fillRect(x0, ycl - open - 2, x1 - x0, 2.6);
      g.beginPath(); g.arc(ix - 1.4, iy - 1.6, 0.9, 0, Math.PI * 2); g.fillStyle = "#fff"; g.fill();
      g.restore();
      // heavy upper lid line (thick, slightly extended at the outer corner)
      const lid = [[x0 - (s < 0 ? 1 : 0), ycl + 0.4], ...curve([x0 + 1, ycl - open * 0.95], [(x0 + x1) / 2, ycl - open * 1.1], [x1 - 1, ycl - open * 0.8], 8), [x1 + (s > 0 ? 2 : 0), ycl - 0.5]] as P[];
      if (s < 0) lid.unshift([x0 - 2.5, ycl - 0.5]);
      taper(g, lid, 2.6);
      line(g, curve([x0 + 3, ycl + 2.4], [(x0 + x1) / 2, ycl + 3.8], [x1 - 3, ycl + 2.2]), 0.8);
      line(g, curve([x0 + 2, ycl - open - 3.2], [(x0 + x1) / 2, ycl - open - 4.4], [x1 - 2, ycl - open - 2.8]), 0.7, "#8a6a64");     // lid crease
    } else line(g, curve([x0, ycl], [(x0 + x1) / 2, ycl + 1.5], [x1, ycl]), 1.8);
    line(g, curve([x0 + 4, ycl + 7], [(x0 + x1) / 2, ycl + 8.4], [x1 - 4, ycl + 6.6]), 0.7, "#b88a80");                                // tired under-eye line
  }
  // nose
  line(g, curve([236, 133], [238.5, 139], [237, 143]), 0.9, "#a87868");
  path(g, [[233.5, 144], [238, 142], [241, 145], [237, 146]]); g.fillStyle = L.skinS; g.fill(); line(g, curve([234, 144.5], [237, 146.2], [240.5, 144.5]), 1);
  // mouth: flat, slightly down-turned; opens with o.mouth
  const mo = o.mouth ?? 0;
  if (mo < 0.15) { taper(g, [[230.5, 154], [234, 153.2], [240, 153.2], [243.5, 154.4]], 1.6); line(g, curve([233.5, 158], [237, 159], [240.5, 158]), 0.8, "#b0786c"); }
  else { const h = 7 * mo; path(g, [[230, 151.5], ...curve([233, 150], [237, 149.6], [244, 151.5], 6), ...curve([242, 151.5 + h * 0.7], [237, 152 + h], [232, 151.5 + h * 0.7], 6)]); g.fillStyle = "#5a1e26"; g.fill(); g.lineWidth = 1.2; g.strokeStyle = INK; g.stroke(); g.fillStyle = "#fbf8f0"; g.fillRect(232, 151.6, 10, 1.6); }
  // chin shadow line under the jaw
  line(g, curve([228, 168], [238, 172], [248, 167]), 0.8, L.skinS);

  // ================= HAIR (Levi's centre-parted curtain, glossy black) =================
  // left curtain: from the part sweeping down past the left temple, strand tips at the brow
  const curtL: P[] = sm([[234, 64], [230, 80], [228, 94], [220, 95], [212, 99], [207, 110], [206, 126], [203, 118], [200, 130], [196, 124], [192, 108], [194, 88], [204, 72], [220, 62]], 4);
  // right curtain: heavier, strands dropping over the right brow
  const curtR: P[] = sm([[236, 62], [256, 62], [272, 70], [282, 86], [284, 104], [281, 122], [276, 128], [272, 117], [268, 122], [264, 112], [259, 118], [255, 108], [250, 115], [246, 104], [241, 98], [236, 95], [234, 80]], 4);
  fillShape(g, curtL, L.hair, 2, [[sm([[196, 100], [210, 100], [206, 128], [196, 124]]), L.hairS]]);
  fillShape(g, curtR, L.hair, 2, [[sm([[266, 96], [284, 100], [280, 130], [268, 124]]), L.hairS]]);
  // the part line + strand lines (lighter so they read on black)
  line(g, curve([235, 62], [233, 78], [232, 96]), 1.4, L.hairS);
  for (const cut of [curtL, curtR]) { g.save(); path(g, cut); g.clip();
    for (const [a, c, b] of [[[226, 70], [214, 84], [210, 112]], [[230, 72], [222, 90], [216, 104]], [[244, 68], [258, 82], [262, 116]], [[250, 66], [268, 80], [272, 120]], [[240, 72], [248, 88], [252, 110]]] as [P, P, P][]) taper(g, curve(a, c, b), 1.2, L.hairL);
    g.restore(); }
  // glossy shine band: smooth top edge, jagged irregular bottom edge (classic anime black-hair gloss)
  g.save(); path(g, hairBack); g.clip();
  const band: P[] = []; const yTop = (x: number) => 76 - 7 * Math.sin(((x - 204) / 70) * Math.PI);
  for (let x = 204; x <= 274; x += 3) band.push([x, yTop(x)]);
  for (let k = 0, x = 274; x >= 204; k++, x -= 4.4) band.push([x, yTop(x) + (k % 2 ? 4 : 7 + 5 * Math.abs(Math.sin(k * 2.7)))]);
  path(g, band); g.fillStyle = L.hairShine; g.globalAlpha = 0.6; g.fill(); g.globalAlpha = 1;
  g.restore();
  // strand tips over the forehead (thin wisps)
  for (const [a, b] of [[[243, 98], [245, 114]], [[250, 102], [252, 116]], [[226, 95], [221, 107]]] as [P, P][]) taper(g, [a, [(a[0] + b[0]) / 2 + 1, (a[1] + b[1]) / 2], b], 2, L.hair);
};

/** Levi with his feet at (x, y); s = scale (1 → ~666 px tall) */
export const drawLevi = (g: CanvasRenderingContext2D, x: number, y: number, s: number, o: LeviOpt = {}) => {
  g.save(); g.translate(x, y); g.scale(s, s); g.translate(-240, -722); drawLeviRef(g, o); g.restore();
};

// ================= "YOU": our hero's head in AoT style =================
const Y = { hair: "#5c3620", hairS: "#3a1f12", hairL: "#8c5c38", shine: "#b98a5e", iris: "#8a5a34", irisD: "#4a2a14" };
const headYou = (g: CanvasRenderingContext2D, o: LeviOpt) => {
  // shoulder-length back hair
  const back: P[] = sm([[192, 100], [194, 80], [206, 66], [224, 58], [246, 58], [264, 64], [278, 78], [284, 98], [286, 130], [290, 160], [292, 184], [278, 190], [268, 170], [207, 170], [198, 190], [184, 186], [186, 160], [188, 130]]);
  fillShape(g, back, Y.hair, 2.4, [[sm([[262, 120], [290, 130], [292, 186], [270, 186]]), Y.hairS], [sm([[186, 130], [200, 130], [202, 186], [184, 186]]), Y.hairS]]);
  // face
  const face: P[] = sm([[208, 98], [267, 98], [270, 124], [267, 140], [257, 154], [246, 163], [238, 167], [230, 163], [218, 154], [208, 140], [205, 124]]);
  fillShape(g, face, L.skin, 2, [[sm([[204, 98], [272, 98], [272, 116], [250, 120], [222, 118], [204, 116]]), L.skinS], [sm([[258, 128], [272, 126], [268, 144], [252, 158], [242, 162], [254, 146]]), L.skinS]]);
  // brows: thicker, expressive (brow <0 angry, >0 worried)
  const br = o.brow ?? 0, ang = Math.max(0, -br), wor = Math.max(0, br);
  for (const s of [-1, 1]) { const M = (p: P[]) => (s < 0 ? p : mir(p));
    const inner: P = [231, 118 + ang * 3 - wor * 3], mid: P = [221, 114.5 - wor * 0.5], outer: P = [210, 117 + wor * 1.5 - ang * 0.5];
    taper(g, M([outer, mid, inner]), 2.6); }
  // eyes: open anime protagonist eyes, brown iris with layered highlights
  const bl = o.blink ?? 0, sh = o.shock ?? 0, lk = (o.look ?? 0) * 2;
  for (const s of [-1, 1]) { const M = (p: P[]) => (s < 0 ? p : mir(p));
    const x0 = 213, x1 = 233, ycl = 129, open = (6.4 + sh * 1.6) * (1 - bl) - ang * 1.2;
    if (open > 0.8) {
      const eye = M([[x0, ycl], ...curve([x0 + 1, ycl - open * 0.8], [(x0 + x1) / 2 - 1, ycl - open * 1.15], [x1 - 1, ycl - open * 0.9 + ang * 1.5], 8), [x1, ycl], ...curve([x1 - 2, ycl + 2.6], [(x0 + x1) / 2, ycl + 4], [x0 + 2, ycl + 2.2], 6)]);
      path(g, eye); g.fillStyle = "#fcfcf8"; g.fill();
      g.save(); path(g, eye); g.clip();
      const ir = 4.8 * (1 - 0.45 * sh), c0 = M([[223.5, ycl - 1]])[0], ix = c0[0] + lk, iy = c0[1];
      const gr = g.createLinearGradient(ix, iy - ir, ix, iy + ir); gr.addColorStop(0, Y.irisD); gr.addColorStop(0.6, Y.iris); gr.addColorStop(1, "#c08a5a");
      g.beginPath(); g.ellipse(ix, iy, ir, ir * 1.15, 0, 0, Math.PI * 2); g.fillStyle = gr; g.fill(); g.lineWidth = 0.8; g.strokeStyle = INK; g.stroke();
      g.beginPath(); g.arc(ix, iy, ir * 0.42, 0, Math.PI * 2); g.fillStyle = "#2a160c"; g.fill();
      g.fillStyle = "rgba(40,30,40,0.3)"; g.fillRect(ix - 12, ycl - open - 2, 24, 2.8);
      g.beginPath(); g.arc(ix - 1.6, iy - 2, 1.3, 0, Math.PI * 2); g.fillStyle = "#fff"; g.fill(); g.beginPath(); g.arc(ix + 1.6, iy + 1.8, 0.7, 0, Math.PI * 2); g.fill();
      g.restore();
      const lid = M([[x0 - 2.5, ycl + 0.5], ...curve([x0 + 1, ycl - open * 0.85], [(x0 + x1) / 2 - 1, ycl - open * 1.2], [x1 - 1, ycl - open * 0.95 + ang * 1.5], 8), [x1 + 2.5, ycl - 2.5]]);
      taper(g, lid, 2.8); line(g, M(curve([x0 + 3, ycl + 2.8], [(x0 + x1) / 2, ycl + 4.4], [x1 - 3, ycl + 2.4])), 0.8);
      line(g, M(curve([x0 + 2, ycl - open - 3.4], [(x0 + x1) / 2, ycl - open - 4.8], [x1 - 2, ycl - open - 3])), 0.7, "#8a6a64");
      if (sh > 0.4) for (const k of [-1, 0, 1]) line(g, M([[223.5 + k * 4, ycl + 7], [223.5 + k * 4.6, ycl + 10]]), 0.8);
    } else line(g, M(curve([x0, ycl], [(x0 + x1) / 2, ycl + 2], [x1, ycl])), 1.8);
  }
  // nose
  line(g, curve([236, 134], [238.5, 140], [237, 144]), 0.9, "#a87868");
  path(g, [[234, 145], [238, 143], [241, 146], [237, 147]]); g.fillStyle = L.skinS; g.fill(); line(g, curve([234.5, 145.5], [237, 147], [240.5, 145.5]), 1);
  // mouth
  const mo = o.mouth ?? 0, sm2 = (o.smile ?? 0) * 2.2;
  if (mo < 0.12) { taper(g, [[231, 154 - sm2], [235, 154.6], [240, 154.6], [244, 154 - sm2]], 1.6); line(g, curve([234, 158.5], [237.5, 159.4], [241, 158.5]), 0.8, "#b0786c"); }
  else { const h = 9 * mo; const m: P[] = [[230, 153], ...curve([233, 151.5], [237.5, 151], [245, 153], 6), ...curve([243, 153 + h * 0.8], [237.5, 154 + h], [232, 153 + h * 0.8], 6)];
    path(g, m); g.fillStyle = "#5a1e26"; g.fill(); g.save(); path(g, m); g.clip(); g.fillStyle = "#fbf8f0"; g.fillRect(229, 151, 18, 2.6); g.fillStyle = "#c8505e"; g.beginPath(); g.ellipse(237.5, 154 + h, 5, 2.2, 0, 0, Math.PI * 2); g.fill(); g.restore(); g.lineWidth = 1.2; g.strokeStyle = INK; path(g, m); g.stroke(); }
  line(g, curve([228, 166], [238, 170], [248, 165]), 0.8, L.skinS);
  // fringe: side part at x 224, strands sweeping right across the forehead + face-framing side locks over the ears
  // crown arc (smooth) + a sharp strand edge: pointed tips of uneven length, not bumps
  const crown: P[] = []; for (let i = 0; i <= 24; i++) { const a2 = Math.PI * (1.02 + 0.96 * (i / 24)); crown.push([238 + Math.cos(a2) * 46, 104 + Math.sin(a2) * 46]); }
  const tips: P[] = [[284, 102], [283, 116], [276, 104], [271, 117], [266, 101], [259, 112], [254, 98], [247, 114], [242, 99], [235, 107], [229, 95], [222, 104], [216, 96], [209, 110], [204, 100], [198, 112], [192, 104]];
  const fringe: P[] = [...crown, ...tips];
  const lockL: P[] = [...sm([[206, 100], [214, 110], [212, 134]], 3).slice(0, 7), [210, 150], [206, 166], [203, 178], [199, 162], [195, 140], [194, 118], [198, 104]], lockR = mir(lockL);
  for (const [sh2, k] of [[lockL, 1], [lockR, -1]] as [P[], number][]) fillShape(g, sh2, Y.hair, 2, [[k > 0 ? sm([[194, 120], [202, 120], [202, 172], [194, 168]]) : mir(sm([[194, 120], [202, 120], [202, 172], [194, 168]])), Y.hairS]]);
  fillShape(g, fringe, Y.hair, 2.2, [[sm([[260, 70], [282, 86], [284, 104], [272, 112], [262, 92]]), Y.hairS]]);
  for (const cut of [fringe, lockL, lockR]) { g.save(); path(g, cut); g.clip();
    for (const [a, c, b] of [[[226, 62], [212, 80], [204, 108]], [[232, 62], [246, 82], [252, 108]], [[238, 60], [258, 80], [268, 114]], [[244, 60], [270, 76], [280, 110]], [[218, 66], [206, 90], [198, 150]], [[256, 64], [278, 96], [278, 160]]] as [P, P, P][]) taper(g, curve(a, c, b), 1.2, Y.hairS);
    g.restore(); }
  g.save(); path(g, fringe); g.clip();
  path(g, [...curve([204, 84], [238, 56], [274, 84], 12), ...curve([268, 80], [238, 64], [210, 80], 12)]); g.fillStyle = Y.shine; g.globalAlpha = 0.55; g.fill(); g.globalAlpha = 1;
  for (const [a2, c2, b2] of [[[216, 74], [222, 70], [226, 82]], [[246, 66], [252, 68], [256, 80]]] as [P, P, P][]) taper(g, curve(a2, c2, b2), 1.6, Y.shine);
  g.restore();
};

/** the Wings of Freedom crest (shield, white + blue overlapping wings) */
export const drawCrest = (g: CanvasRenderingContext2D, x: number, y: number, s: number) => {
  g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = "round";
  path(g, [[-30, -34], [30, -34], [30, 6], ...curve([30, 20], [16, 36], [0, 42], 6), ...curve([-16, 36], [-30, 20], [-30, 6], 6)]); g.fillStyle = "#e8dcc2"; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke();
  const wing = (sd: number, col: string) => { g.save(); g.scale(sd, 1);
    path(g, [[2, 26], ...curve([-6, 0], [6, -20], [24, -28], 6), ...curve([16, -14], [22, -10], [24, -8], 3), ...curve([14, -2], [20, 2], [22, 6], 3), ...curve([12, 10], [18, 14], [18, 18], 3), [4, 26]]); g.fillStyle = col; g.fill(); g.lineWidth = 2.6; g.strokeStyle = INK; g.stroke(); g.restore(); };
  wing(-1, "#f6f7fa"); g.translate(4, 0); wing(1, "#2c4c9c");
  g.restore();
};
