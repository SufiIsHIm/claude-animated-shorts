// Fleet Admiral Akainu, drawn in the reference's space (641 x 1042, centre x ≈ 320, cap top y 5, soles y 1030).
// Every landmark measured from the owner's reference: MARINE cap, shadowed scowl, open floral collar, neck tattoo,
// double-breasted dark-red suit with five gold buttons and a pink rose, the huge white coat with gold epaulettes,
// red cuffs, gold buttons and lavender lining, black gloves and shoes. Optional magma right arm.
import { magmaBillow } from "./magma";
import { P, Ctx, INK, sm, path, fillShape, taper, curve, line, mirX, dot, rnd } from "./ink";

const K = {
  skin: "#e0a868", skinS: "#b87a40", skinD: "#8a5228", skinL: "#f4c890",
  suit: "#5e1418", suitS: "#3e0a0e", suitL: "#7a2026", suitD: "#2a0608",
  shirt: "#c43a3a", shirtS: "#8e2228", flower: "#f0942a", flowerS: "#c46a12",
  coat: "#f2f2f4", coatS: "#c8c8d2", coatD: "#a8a8b8", lining: "#6e7092", liningS: "#4e5070",
  cuff: "#c8344a", cuffS: "#962234", gold: "#e8c440", goldS: "#b08a1a", goldL: "#fff09a",
  fringe: "#f0dc7a", fringeS: "#c8a83a", glove: "#22202a", gloveL: "#4a4856", shoe: "#1c1a22", shoeL: "#44424e",
  cap: "#f4f4f2", capS: "#c8c8cc", band: "#6ad0b8", bandS: "#3a9a88", stripe: "#3a4aa0",
  rose: "#f0b4d0", roseS: "#c87aa0", tattoo: "#5a4a9a", hair: "#3a2a20",
  magma: "#ff6a1a", magmaL: "#ffd040", magmaD: "#a82008", magmaC: "#3a0a04",
};
const CX = 320;
const lerpP = (a: number, b: number, t: number) => a + (b - a) * t;
const M = (pts: P[]) => mirX(pts, CX);

export type AkOpt = { look?: number; walk?: number; crouch?: number; punch?: number; punchSide?: 1 | -1; t?: number; magma?: number; wind?: number; scowl?: number; mouth?: number; glow?: number };

/** Akainu's magma as drawn in the anime: a bright golden-orange glowing mass with a lighter rose-like swirl inside,
 *  soft darker-orange rim and flame-like wisps licking upward; a few heavy drips. */
export const magmaBlob = (g: Ctx, pts: P[], t: number, k = 1) => {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]); const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, R = Math.max(x1 - x0, y1 - y0) / 2;
  // outer glow
  const gl = g.createRadialGradient(cx, cy, R * 0.3, cx, cy, R * 2.2); gl.addColorStop(0, `rgba(255,190,60,${0.5 * k})`); gl.addColorStop(1, "rgba(255,120,20,0)"); g.fillStyle = gl; g.fillRect(cx - R * 2.4, cy - R * 2.4, R * 4.8, R * 4.8);
  // flame wisps rising off the top
  for (let i = 0; i < 5; i++) { const u = (i + 0.5) / 5, bx = x0 + (x1 - x0) * u, h = R * (0.7 + 0.6 * rnd(i, 3)) * (0.85 + 0.15 * Math.sin(t * 6 + i)), sway = Math.sin(t * 4 + i * 1.7) * R * 0.15;
    const w: P[] = [[bx - R * 0.22, y0 + R * 0.3], [bx - R * 0.1 + sway * 0.5, y0 - h * 0.5], [bx + sway, y0 - h], [bx + R * 0.12 + sway * 0.4, y0 - h * 0.45], [bx + R * 0.22, y0 + R * 0.3]];
    path(g, sm(w, 4)); const wg = g.createLinearGradient(0, y0 - h, 0, y0 + R * 0.3); wg.addColorStop(0, "rgba(255,236,140,0.9)"); wg.addColorStop(1, "#ffb43a"); g.fillStyle = wg; g.fill(); }
  // body
  path(g, pts); const gr = g.createRadialGradient(cx - R * 0.2, cy - R * 0.2, R * 0.1, cx, cy, R * 1.1); gr.addColorStop(0, "#fff2a0"); gr.addColorStop(0.45, "#ffc848"); gr.addColorStop(1, "#f08a1e"); g.fillStyle = gr; g.fill();
  g.save(); path(g, pts); g.clip();
  // the rose swirl: two or three nested spiral strokes, lighter than the body
  g.translate(cx + R * 0.05, cy + R * 0.1); g.rotate(t * 0.8);
  for (let r2 = 0; r2 < 3; r2++) { g.beginPath(); for (let i = 0; i <= 40; i++) { const a = (i / 40) * Math.PI * 1.6 + r2 * 2.1, rr = R * (0.15 + 0.45 * (i / 40)); const X = Math.cos(a) * rr, Y = Math.sin(a) * rr * 0.85; if (i) g.lineTo(X, Y); else g.moveTo(X, Y); }
    g.lineWidth = R * 0.12; g.strokeStyle = "rgba(255,248,200,0.8)"; g.stroke(); g.lineWidth = R * 0.04; g.strokeStyle = "rgba(230,120,30,0.7)"; g.stroke(); }
  g.restore();
  path(g, pts); g.lineWidth = 2; g.strokeStyle = "#c8601a"; g.stroke();
  // heavy drips
  for (let i = 0; i < 3; i++) { const x = x0 + (0.25 + 0.25 * i) * (x1 - x0), len = 10 + 26 * ((t * 0.6 + rnd(i, 12)) % 1); line(g, [[x, y1 - 6], [x + 1, y1 + len]], 5 - len * 0.08, "#ffb43a"); dot(g, x + 1, y1 + len + 3, 3, "#ff9a2a"); }
  void k;
};

export const drawAkainuRef = (g: Ctx, o: AkOpt = {}) => {
  const t = o.t ?? 0, mg = o.magma ?? 0, wind = o.wind ?? 0.3, sw = Math.sin(t * 1.7) * 8 * wind, sw2 = Math.sin(t * 2.3 + 1) * 6 * wind;
  g.save(); g.lineJoin = "round"; g.lineCap = "round";
  const wk = o.walk, cr = o.crouch ?? 0, bob = wk !== undefined ? 16 * Math.abs(Math.sin(wk)) : 0, drop = cr * 150 + bob, sway = wk !== undefined ? Math.sin(wk) * 10 : 0, dyn = wk !== undefined || cr > 0;
  g.translate(sway, drop);

  // ================= COAT: back panel + lavender lining (behind the body) =================
  const coatBack: P[] = sm([[200, 210], [440, 210], [540, 260], [575, 520], [590 + sw, 760], [610 + sw, 955], [560, 948], [500, 930], [445, 955], [395, 920], [320, 935], [245, 920], [195, 955], [140, 930], [80, 948], [30 - sw2, 955], [50 - sw2, 760], [66, 520], [100, 260]]);
  fillShape(g, coatBack, K.lining, 2.4, [[sm([[380, 300], [575, 520], [610 + sw, 955], [445, 955], [395, 700]]), K.liningS], [sm([[100, 260], [200, 300], [160, 600], [90, 948], [30, 955], [66, 520]]), K.liningS]]);
  // lining folds
  for (const [a, c, b] of [[[150, 400], [130, 650], [110, 930]], [[480, 400], [510, 650], [540, 930]], [[220, 600], [210, 780], [195, 940]], [[420, 600], [430, 780], [445, 940]]] as [P, P, P][]) taper(g, curve(a, c, b), 2.2, K.liningS);

  // ================= LEGS: dark-red trousers, shoes (static stance, or bent knees for walking / landing) =================
  if (!dyn) {
    const legL: P[] = sm([[222, 470], [312, 470], [302, 600], [298, 760], [296, 900], [292, 990], [236, 992], [232, 900], [224, 760], [218, 600]]);
    const legR = M(legL).reverse();
    fillShape(g, legL, K.suit, 2.2, [[sm([[280, 470], [312, 470], [300, 760], [292, 990], [270, 990], [282, 760]]), K.suitS]]);
    fillShape(g, legR, K.suit, 2.2, [[sm([[400, 470], [418, 470], [422, 760], [410, 990], [390, 990], [396, 760]]), K.suitS]]);
    // trouser creases + fly
    line(g, curve([320, 470], [321, 520], [320, 560]), 1.2, K.suitD);
    for (const [a, c, b] of [[[262, 520], [258, 700], [262, 980]], [[378, 520], [382, 700], [378, 980]], [[300, 820], [290, 860], [298, 900]], [[340, 820], [350, 860], [342, 900]]] as [P, P, P][]) taper(g, curve(a, c, b), 1.6, K.suitS);
    for (const s of [-1, 1]) { const sh: P[] = s < 0 ? sm([[236, 980], [296, 980], [300, 1000], [262, 1030], [160, 1030], [156, 1014], [200, 998]], 4) : M(sm([[236, 980], [296, 980], [300, 1000], [262, 1030], [160, 1030], [156, 1014], [200, 998]], 4)).reverse();
      fillShape(g, sh, K.shoe, 2.2, [[s < 0 ? [[150, 1018], [300, 1018], [300, 1034], [150, 1034]] : M([[150, 1018], [300, 1018], [300, 1034], [150, 1034]]), "#0a080e"]]);
      const hl: P[] = s < 0 ? curve([170, 1004], [210, 996], [250, 994]) : M(curve([170, 1004], [210, 996], [250, 994])); line(g, hl, 2.2, K.shoeL); }

  } else {
    g.translate(-sway, -drop);
    for (const s of [-1, 1]) { const ph = (wk ?? 0) + (s > 0 ? Math.PI : 0), lift = wk !== undefined ? Math.max(0, Math.sin(ph)) : 0;
      const hx = 320 + s * 54 + sway, hy = 470 + drop, ax = 320 + s * (62 + 30 * cr) + sway * 0.3, ay = 990 - 80 * lift;
      const d = Math.hypot(ax - hx, ay - hy), L = 262, bend = Math.sqrt(Math.max(0, L * L - (d / 2) * (d / 2))), kx = (hx + ax) / 2 + s * bend * 0.55, ky = (hy + ay) / 2;
      const nx = (p: P, q: P, w: number): P[] => { const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; return [[p[0] - dy / l * w, p[1] + dx / l * w], [p[0] + dy / l * w, p[1] - dx / l * w]]; };
      const [t1, t2] = nx([hx, hy], [kx, ky], 46), [k1, k2] = nx([kx, ky], [ax, ay], 38), [a1, a2] = nx([ax, ay], [kx, ky], 32);
      fillShape(g, sm([t1, k1, a2, a1, k2, t2], 2), K.suit, 2.2, [[sm([[hx, hy], [kx + s * 20, ky], [ax + s * 16, ay], [ax + s * 30, ay], [kx + s * 40, ky], [hx + s * 44, hy]], 2), K.suitS]]);
      taper(g, curve([kx - s * 10, ky - 20], [kx, ky], [kx + s * 6, ky + 24]), 1.8, K.suitD);
      const sh: P[] = sm([[ax - 34, ay - 14], [ax + 34, ay - 14], [ax + 38, ay + 8], [ax + s * 30, ay + 40 - 10 * lift], [ax - s * 70, ay + 40 - 10 * lift], [ax - s * 74, ay + 24]], 3);
      fillShape(g, sh, K.shoe, 2.2); line(g, curve([ax - s * 50, ay + 14], [ax - s * 20, ay + 4], [ax + s * 10, ay + 2]), 2.2, K.shoeL); }
    g.translate(sway, drop);
  }

  // ================= TORSO: double-breasted jacket =================
  const jacket: P[] = sm([[230, 150], [410, 150], [440, 200], [450, 300], [448, 420], [440, 470], [320, 478], [200, 470], [192, 420], [190, 300], [200, 200]]);
  fillShape(g, jacket, K.suit, 2.4, [[sm([[370, 160], [440, 200], [450, 300], [440, 470], [380, 476], [400, 330]]), K.suitS], [sm([[200, 300], [240, 300], [236, 470], [200, 470], [190, 420]]), K.suitS]]);
  // wrap-over front edge (left panel over right), lapel lines, waist seam
  taper(g, curve([360, 200], [300, 300], [262, 470]), 2.4, K.suitD);
  for (const [a, c, b] of [[[244, 170], [262, 205], [320, 230]], [[396, 170], [380, 205], [330, 232]]] as [P, P, P][]) taper(g, curve(a, c, b), 2.6, K.suitD);
  taper(g, curve([205, 395], [320, 410], [440, 392]), 1.6, K.suitS);
  for (const [a, c, b] of [[[220, 250], [240, 300], [232, 380]], [[420, 250], [400, 300], [410, 380]], [[300, 420], [312, 445], [330, 460]]] as [P, P, P][]) taper(g, curve(a, c, b), 1.4, K.suitS);
  // gold buttons (measured) with highlight
  for (const [bx, by] of [[252, 215], [258, 280], [396, 280], [262, 362], [382, 362]] as P[]) { dot(g, bx, by, 6.6, K.gold, 1.4); dot(g, bx - 1.6, by - 1.8, 2.2, K.goldL); g.beginPath(); g.arc(bx, by, 6.6, 0.3, 1.6); g.strokeStyle = K.goldS; g.lineWidth = 1.4; g.stroke(); }

  // ================= ARMS: dark-red sleeves, red cuff band, black gloved fists =================
  const pk = o.punch ?? 0, pside = o.punchSide ?? -1;
  const drawArm = (s: number, magmaK: number) => {
    const MM = (p: P[]) => (s < 0 ? p : M(p));
    const sleeve: P[] = MM(sm([[200, 176], [238, 182], [222, 300], [196, 420], [174, 470], [124, 466], [140, 410], [160, 300], [176, 220]], 4));
    const isMagma = magmaK > 0;
    fillShape(g, sleeve, K.suit, 2.2, [[MM(sm([[124, 466], [150, 460], [180, 330], [176, 220], [160, 300], [140, 410]], 3)), K.suitS]]);
    for (const [a, c, b] of [[[200, 300], [190, 340], [192, 380]], [[180, 400], [168, 430], [170, 450]]] as [P, P, P][]) taper(g, MM(curve(a, c, b)), 1.4, K.suitS);
    fillShape(g, MM(sm([[122, 456], [176, 462], [174, 476], [120, 472]], 2)), K.cuff, 1.6);
    const fist: P[] = MM(sm([[126, 472], [176, 476], [190, 500], [186, 534], [160, 544], [134, 538], [122, 510]], 4));
    if (isMagma) { g.save(); g.globalAlpha = 1 - magmaK; fillShape(g, fist, K.glove, 2); g.restore(); g.save(); g.globalAlpha = magmaK; const [mfx, mfy] = MM([[154, 512]])[0]; magmaBillow(g, mfx, mfy, 44, t, { heat: 1, smoke: 0.3, seed: s > 0 ? 3 : 11, ly: -0.8 }); g.restore(); }
    else { fillShape(g, fist, K.glove, 2, [[MM(sm([[156, 476], [190, 500], [186, 534], [160, 544]], 3)), "#0e0c14"]]);
      for (const y of [500, 512, 524]) taper(g, MM(curve([136, y], [150, y + 2], [166, y])), 1.2, K.gloveL);
      taper(g, MM(curve([130, 484], [150, 480], [170, 486])), 1.6, K.gloveL); }
  };
  for (const s of [-1, 1]) { if (pk > 0 && s === pside) continue; drawArm(s, s > 0 ? mg : 0); }

  // ================= THE COAT (front): shoulders, cape-like fronts with gold buttons, red cuffs, epaulettes =================
  for (const s of [-1, 1]) {
    const MM = (p: P[]) => (s < 0 ? p : M(p));
    const front: P[] = MM(sm([[236, 166], [196, 168], [150, 176], [112, 214], [92, 290], [78, 440], [60, 600], [44 - sw2, 780], [30 - sw2, 955], [92, 950], [110, 780], [120, 600], [126, 440], [150, 300], [180, 226], [222, 196]]));
    fillShape(g, front, K.coat, 2.6, [[MM(sm([[92, 290], [126, 320], [118, 600], [104, 780], [92, 950], [30, 955], [44, 780], [60, 600], [78, 440]], 4)), K.coatS], [MM(sm([[150, 176], [180, 190], [164, 240], [122, 246], [112, 214]], 3)), K.coatS]]);
    // fold lines + inner edge shading
    for (const [a, c, b, w] of [[[100, 320], [88, 560], [70, 900], 2.2], [[118, 420], [112, 640], [96, 930], 1.6], [[130, 250], [150, 220], [170, 200], 1.4]] as [P, P, P, number][]) taper(g, MM(curve(a, c, b)), w, K.coatD);
    // gold buttons down the front edge
    for (let k = 0; k < 6; k++) { const y = 345 + k * 87, x = 118 - k * 5.6; const [bx, by] = MM([[x, y]])[0]; g.beginPath(); g.ellipse(bx, by, 4.4, 7, -0.08 * s, 0, Math.PI * 2); g.fillStyle = K.gold; g.fill(); g.lineWidth = 1.2; g.strokeStyle = INK; g.stroke(); dot(g, bx - 1, by - 2.4, 1.4, K.goldL); }
    const slv: P[] = MM(sm([[118, 214], [146, 236], [104, 360], [80, 456], [24, 460], [44, 360], [80, 250]], 4));
    fillShape(g, slv, K.coat, 2.4, [[MM(sm([[40, 380], [80, 360], [80, 456], [24, 460]], 3)), K.coatS]]);
    for (const [a2, c2, b2] of [[[110, 250], [90, 330], [70, 440]], [[90, 300], [70, 360], [50, 440]]] as [P, P, P][]) taper(g, MM(curve(a2, c2, b2)), 1.6, K.coatD);
    // the empty sleeve: red cuff hanging at the side, with a gold button
    const cuff: P[] = MM(sm([[28, 452], [62, 448], [78, 470], [76, 540], [64, 586], [34, 588], [16, 560], [14, 490]], 4));
    fillShape(g, cuff, K.cuff, 2.2, [[MM(sm([[48, 450], [78, 470], [76, 540], [64, 586], [48, 586]], 3)), K.cuffS]]);
    fillShape(g, MM(sm([[22, 470], [70, 466], [72, 486], [24, 492]], 2)), K.coat, 1.6);
    const [cbx, cby] = MM([[60, 510]])[0]; dot(g, cbx, cby, 5, K.gold, 1.2); dot(g, cbx - 1.2, cby - 1.6, 1.6, K.goldL);
    // gold epaulette: plate on the shoulder + fringe of separate tapered cords that sway
    const plate: P[] = MM(sm([[232, 156], [200, 156], [150, 180], [106, 216], [98, 234], [108, 240], [152, 206], [202, 176], [234, 166]], 4));
    for (let k = 0; k < 22; k++) { const u = k / 21, x0 = lerpP(100, 226, u), y0 = lerpP(242, 172, u), len = 38 + 34 * Math.sin(Math.PI * Math.min(1, u * 1.2)) + rnd(k, s + 20) * 10, swy = Math.sin(t * 2.6 + k * 0.4) * 3 * wind;
      const cord = MM(curve([x0, y0], [x0 - 5 + swy * 0.5, y0 + len * 0.5], [x0 - 12 + swy, y0 + len], 6));
      taper(g, cord, 6.2, INK); taper(g, cord, 4.4, k % 3 ? K.fringe : K.fringeS); }
    fillShape(g, plate, K.gold, 2, [[MM(sm([[94, 236], [154, 204], [236, 164], [236, 172], [108, 248]], 2)), K.goldS], [MM(sm([[130, 196], [200, 156], [206, 160], [136, 202]], 2)), K.goldL]]);
  }
  if (pk > 0) { const sx = pside < 0 ? 214 : 426, sy = 190; g.save(); g.translate(sx, sy); g.rotate(pside * (-1.45 * pk)); g.translate(-sx, -sy); drawArm(pside, Math.max(mg, pk)); g.restore(); }
  // tall stand-up coat collar rising beside the face (white outside, grey shaded inside)
  for (const s2 of [-1, 1]) { const MM = (p: P[]) => (s2 < 0 ? p : M(p));
    const col: P[] = MM(sm([[232, 172], [236, 104], [246, 74], [264, 64], [282, 74], [288, 104], [286, 150], [270, 168]], 4));
    fillShape(g, col, K.coat, 2.4, [[MM(sm([[264, 66], [282, 74], [288, 104], [286, 150], [270, 168], [268, 110]], 3)), K.coatS]]);
    taper(g, MM(curve([248, 90], [244, 130], [246, 166])), 1.4, K.coatD); }
  // ================= OPEN HAWAIIAN COLLAR + NECK =================
  const neck: P[] = sm([[294, 86], [348, 86], [362, 140], [346, 192], [322, 210], [298, 192], [284, 140]], 4);
  fillShape(g, neck, K.skin, 2, [[sm([[296, 88], [348, 88], [346, 116], [320, 122], [296, 112]], 3), K.skinS], [sm([[336, 120], [352, 140], [338, 190], [322, 206], [328, 160]], 3), K.skinS]]);
  // sternocleidomastoid + collarbones + chest V lines
  for (const [a, c, b, w] of [[[302, 100], [310, 130], [318, 160], 1.4], [[342, 100], [334, 130], [326, 160], 1.4], [[290, 150], [306, 158], [318, 156], 1.6], [[354, 150], [338, 158], [326, 156], 1.6], [[320, 165], [321, 185], [322, 204], 1.2]] as [P, P, P, number][]) taper(g, curve(a, c, b), w, K.skinD);
  // collar points
  for (const s of [-1, 1]) { const col: P[] = s < 0 ? sm([[300, 100], [282, 106], [246, 170], [262, 186], [290, 196], [312, 208]], 3) : M(sm([[300, 100], [282, 106], [246, 170], [262, 186], [290, 196], [312, 208]], 3));
    fillShape(g, col, K.shirt, 1.8, [[s < 0 ? sm([[246, 168], [290, 194], [262, 186]], 2) : M(sm([[246, 168], [290, 194], [262, 186]], 2)), K.shirtS]]);
    g.save(); path(g, col); g.clip();
    for (let k = 0; k < 6; k++) { const fx = (s < 0 ? 262 : 378) + (rnd(k, s + 3) - 0.5) * 34, fy = 118 + k * 15 + (rnd(k, s + 5) - 0.5) * 6;
      for (let p = 0; p < 5; p++) { const a = (p / 5) * Math.PI * 2 + k; g.beginPath(); g.ellipse(fx + Math.cos(a) * 3.4, fy + Math.sin(a) * 3.4, 3.2, 2, a, 0, Math.PI * 2); g.fillStyle = K.flower; g.fill(); }
      dot(g, fx, fy, 1.4, K.flowerS); }
    g.restore(); }
  // tattoo: a flame / swirl motif on the right side of the neck (purple), as in the reference
  for (const [a, c, b, w] of [[[352, 118], [344, 132], [356, 146], 4.4], [[356, 128], [348, 142], [360, 158], 4], [[350, 146], [344, 160], [354, 172], 3.6], [[360, 112], [366, 124], [358, 136], 3]] as [P, P, P, number][]) taper(g, curve(a, c, b, 8), w, K.tattoo);
  // jacket lapels over the collar
  for (const s of [-1, 1]) { const lap: P[] = s < 0 ? [[246, 168], [258, 160], [262, 176], [282, 186], [318, 228], [306, 232], [270, 200], [246, 186]] : M([[246, 168], [258, 160], [262, 176], [282, 186], [318, 228], [306, 232], [270, 200], [246, 186]]);
    fillShape(g, lap, K.suitL, 1.6, [[s < 0 ? [[262, 178], [318, 230], [306, 232]] : M([[262, 178], [318, 230], [306, 232]]), K.suit]]); }
  // pink rose on the left breast (viewer right): spiral petals
  { const rx = 400, ry = 212; const outer: P[] = sm([[376, 200], [392, 186], [414, 188], [428, 204], [424, 226], [404, 238], [384, 232], [372, 218]], 4);
    fillShape(g, outer, K.rose, 1.4, [[sm([[404, 214], [428, 204], [424, 226], [404, 238]], 3), K.roseS]]);
    for (let k = 0; k < 4; k++) { const r = 18 - k * 4; taper(g, curve([rx - r, ry + 2], [rx, ry - r - 2], [rx + r * 0.9, ry + r * 0.2], 8), 1.4, K.roseS); }
    dot(g, rx, ry, 3, K.roseS); for (const [a, c, b] of [[[380, 230], [372, 240], [376, 250]], [[420, 228], [430, 238], [426, 248]]] as [P, P, P][]) fillShape(g, sm([a, c, b, [a[0] + 4, a[1] + 6]], 2), "#6a9a5a", 1); }

  // ================= HEAD =================
  // ears
  for (const s of [-1, 1]) { const MM = (p: P[]) => (s < 0 ? p : M(p)); fillShape(g, MM(sm([[295, 58], [289, 57], [287, 66], [289, 76], [295, 79]], 3)), K.skin, 1.4, [[MM([[284, 56], [290, 56], [290, 80], [284, 80]]), K.skinS]]); }
  // long, hard face
  const face: P[] = sm([[296, 38], [344, 38], [348, 56], [347, 74], [342, 88], [334, 98], [322, 103], [310, 98], [300, 88], [294, 74], [293, 56]], 4);
  fillShape(g, face, K.skin, 2.2, [
    [sm([[290, 36], [350, 36], [350, 58], [320, 62], [290, 58]], 3), "#6a4220"],                                   // deep cap shadow over the eyes
    [sm([[332, 60], [348, 60], [346, 80], [336, 98], [324, 102], [334, 84]], 3), K.skinS],                        // cheek/jaw shade
  ]);
  // scowling eyes inside the shadow: hard horizontal slits under heavy brows
  const sc = o.scowl ?? 1;
  for (const s of [-1, 1]) { const MM = (p: P[]) => (s < 0 ? p : M(p));
    taper(g, MM([[300, 50 + sc], [308, 48], [316, 52 + sc * 1.6]]), 3.4);                                         // brow
    fillShape(g, MM(sm([[302, 56], [316, 55], [314, 59], [303, 59]], 2)), "#e8d8b8", 0);
    taper(g, MM([[301, 56], [309, 54.6], [317, 56]]), 2.2); dot(g, MM([[309, 57]])[0][0], 57, 1.3, "#1a0e08");
    taper(g, MM(curve([302, 61], [308, 63], [314, 61])), 1, K.skinD); }
  // deep frown lines, nose, nasolabial folds, set mouth, chin cleft
  taper(g, curve([318, 46], [319, 50], [318, 55]), 1.6, K.skinD); taper(g, curve([322, 46], [321, 50], [322, 55]), 1.6, K.skinD);
  taper(g, curve([320, 58], [324, 70], [322, 78]), 1.6, K.skinD); path(g, [[314, 78], [320, 75], [327, 79], [320, 81]]); g.fillStyle = K.skinS; g.fill();
  line(g, curve([314, 79], [320, 81.5], [327, 79]), 1.2);
  for (const s of [-1, 1]) taper(g, (s < 0 ? (x: P[]) => x : M)(curve([310, 74], [306, 84], [308, 92])), 1.8, K.skinD);
  const mo = o.mouth ?? 0;
  if (mo < 0.1) { taper(g, [[311, 89], [316, 88], [324, 88], [329, 89.6]], 2.2); taper(g, curve([314, 93], [320, 94.4], [326, 93]), 1, K.skinD); }
  else { path(g, [[311, 88], [329, 88], [326, 88 + 8 * mo], [314, 88 + 8 * mo]]); g.fillStyle = "#3a0e0e"; g.fill(); g.lineWidth = 1.4; g.strokeStyle = INK; g.stroke(); g.fillStyle = "#f2ead6"; g.fillRect(312, 88, 16, 2.2); }
  taper(g, curve([318, 98], [320, 100], [322, 98]), 1, K.skinD);
  // short dark hair at the temples under the cap
  for (const s of [-1, 1]) fillShape(g, (s < 0 ? (x: P[]) => x : M)(sm([[293, 40], [300, 40], [298, 54], [292, 58]], 2)), K.hair, 0);
  // MARINE cap: crown, mint band with lettering, blue stripes, brim
  const crown: P[] = sm([[290, 42], [292, 14], [304, 4], [320, 2], [336, 4], [348, 14], [350, 42]], 4);
  fillShape(g, crown, K.cap, 2.2, [[sm([[334, 4], [348, 14], [350, 42], [336, 42]], 3), K.capS]]);
  for (const x of [316, 320, 324]) line(g, [[x, 3], [x, 14]], 2.4, K.stripe);
  const band: P[] = [[291, 18], [349, 18], [350, 38], [290, 38]];
  fillShape(g, band, K.band, 1.6, [[[[336, 18], [350, 18], [350, 38], [336, 38]], K.bandS]]);
  g.save(); path(g, band); g.clip(); g.font = "900 13px 'Arial Black', sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 2.4; g.strokeStyle = "#0e2a24"; g.strokeText("MARINE", 320, 28.6); g.fillStyle = "#123a32"; g.fillText("MARINE", 320, 28.6); g.restore();
  fillShape(g, sm([[288, 38], [352, 38], [356, 44], [320, 48], [284, 44]], 3), K.cap, 1.8, [[[[284, 42], [356, 42], [356, 48], [284, 48]], K.capS]]);

  if (mg > 0 && (o.glow ?? 1) > 0) { const gl = g.createRadialGradient(480, 510, 4, 480, 510, 160); gl.addColorStop(0, `rgba(255,140,40,${0.45 * mg})`); gl.addColorStop(1, "rgba(255,80,20,0)"); g.fillStyle = gl; g.fillRect(300, 340, 360, 340); }
  g.restore();
};

/** Akainu with his feet at (x, y); s = 1 → ~1030 px tall */
export const drawAkainu = (g: Ctx, x: number, y: number, s: number, o: AkOpt = {}) => { g.save(); g.translate(x, y); g.scale(s, s); g.translate(-CX, -1030); drawAkainuRef(g, o); g.restore(); };

/** Akainu from behind (same space): the coat's broad back with 正義, epaulettes, cap from behind, trouser legs and shoes; optional punching arm */
export const drawAkainuBackRef = (g: Ctx, o: AkOpt = {}) => {
  const t = o.t ?? 0, sw = Math.sin(t * 1.7) * 8 * (o.wind ?? 0.3);
  g.save(); g.lineJoin = "round"; g.lineCap = "round";
  // trousers + shoes under the coat hem
  for (const s of [-1, 1]) { const MM = (p: P[]) => (s < 0 ? p : M(p)); fillShape(g, MM(sm([[236, 900], [298, 900], [296, 992], [234, 992]], 2)), K.suit, 2); fillShape(g, MM(sm([[232, 984], [300, 984], [302, 1030], [228, 1030]], 2)), K.shoe, 2); }
  // punching arm (drawn first so the coat shoulder overlaps its root)
  if ((o.punch ?? 0) > 0) { const pk = o.punch!, side = o.punchSide ?? -1, sx = side < 0 ? 200 : 440; g.save(); g.translate(sx, 200); g.rotate(-side * 1.45 * pk);
    fillShape(g, sm([[-26, 0], [26, 0], [24, 220], [-24, 220]], 3), K.suit, 2.2); fillShape(g, [[-26, 214], [26, 214], [26, 232], [-26, 232]], K.cuff, 1.6); g.restore(); }
  // the coat: broad white back, shoulders, hem waving
  const coat: P[] = sm([[230, 150], [410, 150], [470, 200], [520, 330], [560, 600], [590 + sw, 955], [500, 945], [420, 960], [320, 950], [220, 960], [140, 945], [50 - sw, 955], [80, 600], [120, 330], [170, 200]], 6);
  fillShape(g, coat, K.coat, 2.8, [[sm([[400, 160], [470, 200], [520, 330], [560, 600], [590, 955], [470, 950], [430, 600], [420, 330]], 4), K.coatS]]);
  for (const [a2, c2, b2] of [[[220, 300], [200, 620], [180, 940]], [[420, 300], [440, 620], [460, 940]], [[320, 600], [322, 780], [320, 948]]] as [P, P, P][]) taper(g, curve(a2, c2, b2), 2, K.coatD);
  // 正義 (Justice) on the back
  g.save(); g.font = "900 132px 'Noto Serif JP', 'Hiragino Mincho ProN', serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#1a1418"; g.fillText("正", 320, 330); g.fillText("義", 320, 480); g.restore();
  // epaulettes from behind + fringe
  for (const s of [-1, 1]) { const MM = (p: P[]) => (s < 0 ? p : M(p)); for (let k = 0; k < 18; k++) { const x0 = 130 + k * 6, y0 = 196 + k * 0.6; const cord = MM(curve([x0, y0], [x0 - 4, y0 + 30], [x0 - 10, y0 + 66], 5)); taper(g, cord, 6, INK); taper(g, cord, 4.2, k % 3 ? K.fringe : K.fringeS); }
    fillShape(g, MM(sm([[232, 156], [180, 160], [128, 190], [118, 204], [180, 186], [236, 172]], 3)), K.gold, 2, [[MM([[118, 198], [236, 168], [236, 176], [118, 206]]), K.goldS]]); }
  // collar, thick neck (folds), short black hair under the cap, ears; `look` tilts the head back to look up
  const lk = o.look ?? 0, hy = -26 * lk;
  fillShape(g, sm([[256, 64], [384, 64], [392, 150], [248, 150]], 3), K.coat, 2.4, [[[[330, 64], [384, 64], [392, 150], [330, 150]], K.coatS]]);
  taper(g, curve([262, 120], [320, 112], [380, 120]), 1.6, K.coatD);
  fillShape(g, sm([[298, 40 + hy], [342, 40 + hy], [348, 80], [344, 104], [296, 104], [292, 80]], 3), K.skin, 2.2, [[[[324, 40 + hy], [342, 40 + hy], [348, 80], [344, 104], [326, 104]], K.skinS]]);
  for (let k = 0; k < 2; k++) taper(g, curve([300, 82 + k * 9 + lk * 4], [320, 86 + k * 9 + lk * 6], [340, 82 + k * 9 + lk * 4]), 1.4 + lk, K.skinS);
  for (const s of [-1, 1]) { const ex = 320 + s * 44; fillShape(g, sm([[ex, 6 + hy], [ex + s * 10, 12 + hy], [ex + s * 11, 34 + hy], [ex + s * 4, 44 + hy], [ex, 38 + hy]], 2), K.skin, 1.8, [[[[ex, 14 + hy], [ex + s * 8, 14 + hy], [ex + s * 6, 30 + hy], [ex, 30 + hy]], K.skinS]]); }
  // hair: short dark crop at the back of the head, strands pointing down, a hard fade line at the nape
  fillShape(g, sm([[276, -22 + hy], [364, -22 + hy], [368, 14 + hy], [358, 50 + hy], [340, 66 + hy], [320, 70 + hy], [300, 66 + hy], [282, 50 + hy], [272, 14 + hy]], 4), "#1a1416", 2.2, [[[[324, -22 + hy], [364, -22 + hy], [368, 14 + hy], [358, 50 + hy], [340, 66 + hy], [330, 68 + hy]], "#0a0808"]]);
  for (let k = 0; k < 10; k++) { const x = 284 + k * 8; taper(g, curve([x, -8 + hy], [x + 1, 22 + hy], [x - 1, 60 + hy - Math.abs(k - 4.5) * 4]), 1.2, "#3a3438"); }
  // cap from behind: white crown with seam + fold shadows, blue band, a sliver of brim when he looks up
  fillShape(g, sm([[272, -18 + hy], [276, -50 + hy], [298, -70 + hy], [320, -74 + hy], [342, -70 + hy], [364, -50 + hy], [368, -18 + hy]], 4), K.cap, 2.2, [[[[330, -74 + hy], [364, -50 + hy], [368, -18 + hy], [334, -18 + hy]], K.capS]]);
  taper(g, curve([320, -72 + hy], [322, -46 + hy], [320, -20 + hy]), 1.4, K.capS); taper(g, curve([290, -60 + hy], [300, -40 + hy], [296, -22 + hy]), 1.2, K.capS);
  fillShape(g, [[271, -26 + hy], [369, -26 + hy], [370, -16 + hy], [270, -16 + hy]], K.band, 1.4);
  if (lk > 0.2) fillShape(g, sm([[262, -74 + hy], [320, -96 + hy - 10 * lk], [378, -74 + hy], [320, -84 + hy]], 2), "#e8eaf0", 1.6);
  g.restore();
};
export const drawAkainuBack = (g: Ctx, x: number, y: number, s: number, o: AkOpt = {}) => { g.save(); g.translate(x, y); g.scale(s, s); g.translate(-CX, -1030); drawAkainuBackRef(g, o); g.restore(); };
