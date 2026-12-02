// Obito Uchiha (Fourth Shinobi World War outfit), front view in his own space: 600 x 1000, centre x 300, soles y 990.
// Built from the owner's references: white war mask (ripple rings + three tomoe), hood, high collar, very wide sleeves
// with grey-green lining, double white belt with a metal plate, white-edged front panels, black gloves, gunbai on the back.
// Unmasked: spiky black hair, scarred right side of the face, Sharingan (right eye) + Rinnegan (left eye).
import { P, Ctx, INK, sm, path, fillShape, taper, curve, line, mirX, dot, rnd } from "./ink";

const O = {
  robe: "#4c3f8e", robeS: "#33286a", robeL: "#6a5cae", robeD: "#221a4a",
  lining: "#6c705a", liningS: "#4a4e3c", white: "#f2f0ec", whiteS: "#c4c0cc", metal: "#a8a8b2", metalS: "#6a6a76",
  glove: "#1e1c26", gloveL: "#4a4856", mask: "#f6f4f0", maskS: "#cfcbd4", maskLine: "#2a2228",
  skin: "#f2d4b4", skinS: "#d4a884", scar: "#8a5a4a", hair: "#16141c", hairL: "#3a3648",
  fan: "#6e7266", fanS: "#4c5046", fanL: "#9aa08e", tomoe: "#9a1a22", wood: "#c8b888", chain: "#2a2830",
  sharingan: "#d01a22", rinnegan: "#b8a8e0",
};
const CX = 300;
const M = (pts: P[]) => mirX(pts, CX);
export const OBITO_CM = 182, AKAINU_CM = 306;

export type ObOpt = { t?: number; masked?: boolean; crack?: number; arms?: "down" | "out" | "point" | "sign"; wind?: number; mouth?: number; blink?: number; gunbai?: boolean };


/** Obito's gunbai (owner's reference): pale gourd/peanut-shaped fan with a thick dark rim, a long pole running
 *  through its whole length, three small dark tomoe dots on the far lobe. Local coords: handle up (-y), far lobe at +y. */
export const gunbai = (g: Ctx) => {
  line(g, [[0, -430], [0, 250]], 13, INK); line(g, [[0, -430], [0, 250]], 8, "#d8d4c8"); for (let k = 0; k < 9; k++) line(g, [[-5, -420 + k * 12], [5, -416 + k * 12]], 1.6, "#5a5650");
  const fan: P[] = sm([[0, -176], [58, -164], [86, -116], [74, -54], [60, -10], [82, 50], [112, 130], [100, 206], [52, 244], [0, 250], [-52, 244], [-100, 206], [-112, 130], [-82, 50], [-60, -10], [-74, -54], [-86, -116], [-58, -164]], 6);
  fillShape(g, fan, "#34343c", 3);
  const inner: P[] = sm([[0, -152], [44, -142], [64, -110], [52, -56], [38, -8], [60, 56], [86, 130], [78, 190], [42, 222], [0, 228], [-42, 222], [-78, 190], [-86, 130], [-60, 56], [-38, -8], [-52, -56], [-64, -110], [-44, -142]], 6);
  fillShape(g, inner, "#d6d8d2", 1.6, [[sm([[0, -152], [44, -142], [64, -110], [52, -56], [38, -8], [60, 56], [86, 130], [78, 190], [42, 222], [0, 228], [14, 40]], 4), "#b4b8b0"]]);
  line(g, [[0, -176], [0, 250]], 4, "#8a8a84"); line(g, [[-3, -176], [-3, 250]], 1.4, "#f4f4ee");
  for (const [dx, dy] of [[-46, 120], [-36, 160], [-52, 182]] as P[]) { dot(g, dx, dy, 6, "#5a5a5e"); taper(g, [[dx, dy], [dx + 4, dy + 6], [dx + 9, dy + 8]], 4, "#5a5a5e"); }
};
/** Sharingan (3 tomoe) or Rinnegan (ripple rings) iris at (x, y), radius r */
export const eye = (g: Ctx, x: number, y: number, r: number, kind: "sharingan" | "rinnegan", t = 0) => {
  if (kind === "sharingan") { dot(g, x, y, r, O.sharingan); g.lineWidth = r * 0.12; g.strokeStyle = "#3a0a0a"; g.beginPath(); g.arc(x, y, r * 0.58, 0, Math.PI * 2); g.stroke(); dot(g, x, y, r * 0.2, "#120404");
    for (let k = 0; k < 3; k++) { const a = t * 0 + (k / 3) * Math.PI * 2 - Math.PI / 2, tx = x + Math.cos(a) * r * 0.58, ty = y + Math.sin(a) * r * 0.58; dot(g, tx, ty, r * 0.17, "#120404"); taper(g, [[tx, ty], [tx + Math.cos(a + 1.6) * r * 0.25, ty + Math.sin(a + 1.6) * r * 0.25], [tx + Math.cos(a + 2.2) * r * 0.36, ty + Math.sin(a + 2.2) * r * 0.36]], r * 0.16, "#120404"); } }
  else { dot(g, x, y, r, O.rinnegan); g.strokeStyle = "#5a4a8a"; for (let k = 1; k <= 4; k++) { g.lineWidth = r * 0.07; g.beginPath(); g.arc(x, y, (r * k) / 4.4, 0, Math.PI * 2); g.stroke(); } dot(g, x, y, r * 0.14, "#2a1a4a"); }
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.lineWidth = r * 0.1; g.strokeStyle = INK; g.stroke(); dot(g, x - r * 0.35, y - r * 0.4, r * 0.18, "rgba(255,255,255,0.85)");
};

export const drawObitoRef = (g: Ctx, o: ObOpt = {}) => {
  const t = o.t ?? 0, wind = o.wind ?? 0.3, sw = Math.sin(t * 1.9) * 10 * wind, arms = o.arms ?? "down";
  g.save(); g.lineJoin = "round"; g.lineCap = "round";

  // ================= BACK: chained staff + gunbai =================
  if (o.gunbai ?? true) {
    // staff with a chain hanging from its top (behind the left shoulder)
    line(g, [[150, 60], [262, 300]], 11, INK); line(g, [[150, 60], [262, 300]], 7, O.wood); for (let k = 0; k < 12; k++) { const u = k / 12; line(g, [[150 + 112 * u - 4, 60 + 240 * u], [150 + 112 * u + 4, 60 + 240 * u - 2]], 1.4, "#8a7a4a"); }
    dot(g, 150, 58, 7, O.metal, 1.4);
    const ch: P[] = []; for (let k = 0; k <= 24; k++) { const u = k / 24; ch.push([150 - 22 * Math.sin(u * Math.PI) + sw * 0.4 * u, 64 + u * 520]); }
    for (let k = 0; k < ch.length - 1; k++) { const [x, y] = ch[k]; g.beginPath(); g.ellipse(x, y + 10, 4, 9, 0, 0, Math.PI * 2); g.lineWidth = 2.6; g.strokeStyle = O.chain; g.stroke(); }
    dot(g, ch[24][0], ch[24][1] + 10, 6, O.chain);
    // gunbai (war fan): grey-green paddle with a white crescent and three red tomoe, handle behind the right side
    g.save(); g.translate(400, 470); g.rotate(-0.18 + Math.sin(t * 1.2) * 0.01); g.scale(0.92, 0.92);
    gunbai(g);
    g.restore();
  }

  // ================= HOOD (behind the head) =================
  const hood: P[] = sm([[228, 118], [236, 52], [266, 22], [300, 14], [334, 22], [364, 52], [372, 118], [360, 176], [240, 176]], 5);
  fillShape(g, hood, O.robe, 2.4, [[sm([[320, 20], [364, 52], [372, 118], [360, 176], [326, 176], [340, 90]], 4), O.robeS], [sm([[244, 60], [270, 30], [280, 60], [256, 120]], 3), O.robeL]]);

  // ================= ROBE: lower body, panels, sleeves =================
  const robe: P[] = sm([[236, 200], [364, 200], [384, 300], [386, 480], [398, 700], [414, 930], [396, 966], [356, 972], [318, 960], [300, 966], [282, 960], [244, 972], [204, 966], [186, 930], [202, 700], [214, 480], [216, 300]], 6);
  fillShape(g, robe, O.robe, 2.6, [[sm([[336, 210], [384, 300], [386, 480], [398, 700], [414, 930], [396, 966], [356, 972], [340, 700], [350, 480]], 4), O.robeS], [sm([[220, 300], [240, 300], [230, 700], [204, 960], [190, 940], [206, 700]], 3), O.robeL]]);
  // fold lines that sway a little
  for (const [a, c, b] of [[[230, 540], [218 + sw * 0.3, 760], [206 + sw * 0.5, 950]], [[370, 540], [384 + sw * 0.3, 760], [396 + sw * 0.5, 950]], [[260, 560], [254, 760], [248 + sw * 0.3, 950]]] as [P, P, P][]) taper(g, curve(a, c, b), 2, O.robeD);
  // front split with white-edged panels down the middle
  for (const s of [-1, 1]) { const MM = (p: P[]) => (s < 0 ? p : M(p)); const pnl: P[] = MM([[286, 520], [296, 520], [294 + sw * 0.1, 966], [280 + sw * 0.1, 962]]); fillShape(g, pnl, O.white, 1.6, [[MM([[290, 520], [296, 520], [294, 966], [290, 966]]), O.whiteS]]); }
  fillShape(g, [[296, 520], [304, 520], [302, 966], [298, 966]], O.robeD, 0);
  // sandals / feet peeking out
  for (const s of [-1, 1]) { const MM = (p: P[]) => (s < 0 ? p : M(p)); fillShape(g, MM(sm([[234, 962], [282, 962], [286, 986], [228, 990]], 3)), O.glove, 2, [[MM([[228, 978], [286, 978], [286, 990], [228, 990]]), "#0a0810"]]); }

  // ================= SLEEVES + HANDS =================
  for (const s of [-1, 1]) {
    const MM = (p: P[]) => (s < 0 ? p : M(p));
    if (arms === "down") {
      const slv: P[] = MM(sm([[220, 212], [246, 230], [232, 330], [222, 440], [218, 520], [150, 536], [140, 500], [158, 380], [184, 270]], 5));
      fillShape(g, slv, O.robe, 2.6, [[MM(sm([[184, 270], [204, 300], [186, 440], [168, 530], [150, 536], [140, 500], [158, 380]], 3)), O.robeS]]);
      fillShape(g, MM(sm([[150, 524], [218, 510], [220, 526], [182, 544], [152, 542]], 3)), O.lining, 1.8, [[MM([[152, 534], [218, 522], [220, 544], [152, 544]]), O.liningS]]);
      const hand: P[] = MM(sm([[166, 538], [194, 534], [198, 566], [190, 594], [172, 598], [162, 574]], 4));
      fillShape(g, hand, O.glove, 2, [[MM([[182, 534], [200, 534], [200, 600], [182, 600]]), "#0c0a12"]]);
      for (const x of [170, 178, 186]) taper(g, MM(curve([x, 572], [x + 1, 586], [x, 594])), 1.4, O.gloveL);
    } else if (arms === "out") {
      // the reference pose: forearms raised, open palms up, huge sleeves hanging
      const slv: P[] = MM(sm([[206, 216], [240, 236], [204, 330], [150, 400], [98, 404], [60, 520], [30, 560], [10, 470], [50, 380], [120, 300], [166, 250]], 5));
      fillShape(g, slv, O.robe, 2.6, [[MM(sm([[50, 380], [120, 330], [98, 404], [60, 520], [30, 560], [10, 470]], 3)), O.robeS]]);
      fillShape(g, MM(sm([[10, 470], [60, 420], [98, 404], [76, 480], [30, 560]], 3)), O.lining, 2, [[MM([[30, 470], [98, 404], [98, 560], [30, 560]]), O.liningS]]);
      const hand: P[] = MM(sm([[96, 404], [84, 370], [70, 330], [80, 324], [92, 356], [96, 320], [106, 318], [106, 352], [114, 322], [124, 324], [118, 360], [132, 340], [140, 348], [124, 392], [112, 412]], 3));
      fillShape(g, hand, O.glove, 2, [[MM([[112, 330], [140, 330], [140, 414], [112, 414]]), "#0c0a12"]]);
    } else if (arms === "sign") {
      // hands brought together in front of the chest (tiger seal), sleeves folding inward
      const slv: P[] = MM(sm([[220, 212], [246, 232], [262, 290], [286, 330], [292, 360], [262, 372], [230, 350], [196, 300], [184, 260]], 4));
      fillShape(g, slv, O.robe, 2.6, [[MM(sm([[196, 300], [230, 350], [262, 372], [240, 380], [200, 340]], 3)), O.robeS]]);
      fillShape(g, MM(sm([[248, 352], [292, 344], [296, 372], [256, 380]], 2)), O.lining, 1.6);
      if (s > 0) { const hs: P[] = sm([[284, 300], [316, 300], [320, 344], [300, 356], [280, 344]], 3); fillShape(g, hs, O.glove, 2); for (const x of [292, 300, 308]) line(g, [[x, 304], [x, 330]], 1.2, O.gloveL); }
    } else {
      const slv: P[] = MM(sm([[206, 216], [240, 230], [226, 330], [210, 440], [204, 520], [122, 540], [112, 500], [134, 380], [166, 270]], 5));
      fillShape(g, slv, O.robe, 2.6, [[MM(sm([[166, 270], [190, 300], [170, 440], [146, 532], [122, 540], [112, 500], [134, 380]], 3)), O.robeS]]);
    }
  }

  // ================= BELT: two white bands, grey stripe, metal plate =================
  const belt: P[] = [[212, 470], [388, 470], [390, 526], [210, 526]];
  fillShape(g, belt, O.white, 2.4, [[[[210, 486], [390, 486], [390, 504], [210, 504]], O.robeL], [[[330, 470], [390, 470], [390, 524], [330, 524]], "rgba(120,110,150,0.25)"]]);
  line(g, [[212, 486], [388, 486]], 1.4); line(g, [[212, 504], [388, 504]], 1.4);
  fillShape(g, [[286, 482], [314, 482], [314, 512], [286, 512]], O.metal, 1.8, [[[[302, 482], [314, 482], [314, 512], [302, 512]], O.metalS]]);
  line(g, [[294, 488], [294, 506]], 2, O.metalS); line(g, [[306, 488], [306, 506]], 2, O.metalS); line(g, [[294, 497], [306, 497]], 2, O.metalS);

  // ================= HIGH COLLAR =================
  const col: P[] = sm([[236, 150], [364, 150], [376, 196], [368, 232], [300, 246], [232, 232], [224, 196]], 4);
  fillShape(g, col, O.robe, 2.6, [[sm([[320, 150], [374, 150], [388, 196], [380, 236], [330, 246]], 3), O.robeS]]);
  taper(g, curve([240, 200], [300, 214], [360, 200]), 1.8, O.robeD);

  // ================= HEAD =================
  if (o.masked ?? true) {
    const ck = o.crack ?? 0;
    const mask: P[] = sm([[300, 40], [336, 50], [352, 92], [350, 140], [332, 172], [300, 180], [268, 172], [250, 140], [248, 92], [264, 50]], 6);
    fillShape(g, mask, O.mask, 2.6, [[sm([[318, 44], [336, 50], [352, 92], [350, 140], [332, 172], [312, 178], [330, 110]], 4), O.maskS]]);
    g.save(); path(g, mask); g.clip();
    // ripple rings centred on the right-eye hole + three tomoe on the inner ring, lower curved bands
    const ex = 290, ey = 100, rx = 300, ry = 104; // rings sit symmetric in the middle of the mask; the eye-hole is a little off-centre over his right eye
    for (const r of [17, 30, 46]) { g.beginPath(); g.arc(rx, ry, r, 0, Math.PI * 2); g.lineWidth = r === 30 ? 3.2 : 2.2; g.strokeStyle = O.maskLine; g.stroke(); }
    for (let k = 0; k < 3; k++) { const a = -Math.PI / 2 + (k / 3) * Math.PI * 2, tx = rx + Math.cos(a) * 30, ty = ry + Math.sin(a) * 30; dot(g, tx, ty, 5.4, O.maskLine); taper(g, [[tx, ty], [tx + Math.cos(a + 1.6) * 6, ty + Math.sin(a + 1.6) * 6], [tx + Math.cos(a + 2.1) * 10, ty + Math.sin(a + 2.1) * 10]], 4.4, O.maskLine); }
    dot(g, ex, ey, 7.6, "#0a0608"); eye(g, ex, ey, 5.8, "sharingan", t); const gl = g.createRadialGradient(ex, ey, 0, ex, ey, 16); gl.addColorStop(0, "rgba(255,60,50,0.35)"); gl.addColorStop(1, "rgba(255,60,50,0)"); g.fillStyle = gl; g.beginPath(); g.arc(ex, ey, 16, 0, Math.PI * 2); g.fill();
    // cracks
    if (ck > 0) { g.strokeStyle = O.maskLine; g.lineWidth = 2.2; for (const [a, b] of [[[300, 40], [292, 70]], [[292, 70], [304, 96]], [[304, 96], [288, 128]], [[288, 128], [298, 160]], [[292, 70], [270, 80]], [[288, 128], [262, 140]]] as [P, P][]) { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(a[0] + (b[0] - a[0]) * Math.min(1, ck * 1.5), a[1] + (b[1] - a[1]) * Math.min(1, ck * 1.5)); g.stroke(); } }
    g.restore();
  } else {
    // spiky black hair mass behind
    const spikes: P[] = []; for (let i = 0; i <= 22; i++) { const a = Math.PI * (0.92 + 1.16 * (i / 22)), r = i % 2 ? 62 : 86 + 10 * rnd(i, 3); spikes.push([300 + Math.cos(a) * r * 1.02, 92 + Math.sin(a) * r]); }
    fillShape(g, sm(spikes, 1), O.hair, 2.4, [[sm([[320, 20], [380, 60], [384, 120], [340, 110]], 3), "#08060c"]]);
    // face
    const face: P[] = sm([[256, 70], [344, 70], [350, 110], [344, 140], [326, 166], [300, 176], [274, 166], [256, 140], [250, 110]], 5);
    fillShape(g, face, O.skin, 2.4, [[sm([[324, 70], [344, 70], [350, 110], [344, 140], [326, 166], [312, 174], [330, 120]], 4), O.skinS]]);
    // scars on his right side (viewer left): curved ridges around the eye and cheek
    g.save(); path(g, face); g.clip();
    for (const [a, c, b, w] of [[[256, 84], [270, 76], [286, 82], 2], [[256, 96], [262, 104], [258, 116], 2], [[262, 120], [276, 128], [286, 120], 2.2], [[256, 130], [270, 140], [290, 136], 2], [[262, 146], [276, 154], [292, 150], 1.8], [[266, 100], [278, 112], [290, 106], 1.6], [[250, 108], [266, 96], [282, 94], 1.4]] as [P, P, P, number][]) taper(g, curve(a, c, b), w, O.scar);
    g.restore();
    // bangs falling over the forehead
    const bangs: P[] = sm([[248, 92], [252, 60], [276, 48], [300, 44], [326, 48], [348, 60], [352, 92], [344, 80], [336, 96], [326, 78], [314, 94], [302, 76], [290, 92], [280, 76], [268, 96], [258, 80]], 2);
    fillShape(g, bangs, O.hair, 2, [[sm([[310, 46], [348, 60], [352, 92], [336, 90]], 3), "#08060c"]]);
    for (const [a, c, b] of [[[280, 54], [284, 66], [282, 80]], [[316, 54], [318, 66], [316, 82]]] as [P, P, P][]) taper(g, curve(a, c, b), 1.6, O.hairL);
    // brows + eyes: right eye Sharingan, left eye Rinnegan
    const bl = o.blink ?? 0;
    for (const s of [-1, 1]) { const ex2 = 300 + s * 22, ey2 = 112;
      taper(g, [[ex2 - s * 12, 100 + 2], [ex2, 98], [ex2 + s * 12, 101]], 3);
      if (bl < 0.8) { const eyeP: P[] = [[ex2 - 12, ey2], [ex2 - 4, ey2 - 7 * (1 - bl)], [ex2 + 8, ey2 - 6 * (1 - bl)], [ex2 + 13, ey2], [ex2 + 4, ey2 + 4], [ex2 - 8, ey2 + 4]];
        fillShape(g, eyeP, "#fbfaf6", 0); g.save(); path(g, eyeP); g.clip(); eye(g, ex2 + s * 0.5, ey2 - 1, 5.6, s < 0 ? "sharingan" : "rinnegan", t); g.restore();
        taper(g, [[ex2 - 13, ey2 + 0.5], [ex2 - 4, ey2 - 7.4 * (1 - bl)], [ex2 + 8, ey2 - 6.4 * (1 - bl)], [ex2 + 14, ey2 - 1]], 2.8); line(g, curve([ex2 - 8, ey2 + 4.6], [ex2, ey2 + 6], [ex2 + 8, ey2 + 4.6]), 1); }
      else line(g, curve([ex2 - 12, ey2], [ex2, ey2 + 2], [ex2 + 12, ey2]), 2.2); }
    // nose + gritted mouth
    taper(g, curve([302, 112], [306, 126], [302, 134]), 1.6, O.scar); line(g, curve([294, 136], [300, 139], [306, 136]), 1.4);
    const mo = o.mouth ?? 0.4; const mw = 14, my = 152;
    path(g, [[300 - mw, my - 2], [300 + mw, my - 3], [300 + mw - 2, my + 6 * mo + 3], [300 - mw + 2, my + 6 * mo + 3]]); g.fillStyle = "#3a1416"; g.fill();
    g.fillStyle = "#f6f0e2"; g.fillRect(300 - mw + 1, my - 2, (mw - 1) * 2, 3 + 3 * mo); for (let k = -3; k <= 3; k++) line(g, [[300 + k * 3.8, my - 2], [300 + k * 3.8, my + 1 + 3 * mo]], 0.7, "#8a7a6a");
    path(g, [[300 - mw, my - 2], [300 + mw, my - 3], [300 + mw - 2, my + 6 * mo + 3], [300 - mw + 2, my + 6 * mo + 3]]); g.lineWidth = 1.6; g.strokeStyle = INK; g.stroke();
  }
  g.restore();
};

/** Obito with his feet at (x, y). Pass s = (Akainu-scale px per cm) * 182 / 990 to keep canon heights, or any scale. */
export const drawObito = (g: Ctx, x: number, y: number, s: number, o: ObOpt = {}) => { g.save(); g.translate(x, y); g.scale(s, s); g.translate(-CX, -990); drawObitoRef(g, o); g.restore(); };
/** scale for Obito so that he stands at his canon height next to an Akainu drawn at scale akS (Akainu: 1030 units = 306 cm, Obito: 990 units = 182 cm) */
export const obitoScaleFor = (akS: number) => akS * (1030 / AKAINU_CM) * (OBITO_CM / 990);

/** Obito from behind (same space): hood, robe back, gunbai strapped diagonally, chained staff, sleeves; arms optional raised */
export const drawObitoBackRef = (g: Ctx, o: ObOpt = {}) => {
  const t = o.t ?? 0, sw = Math.sin(t * 1.9) * 10 * (o.wind ?? 0.3);
  g.save(); g.lineJoin = "round"; g.lineCap = "round";
  for (const s of [-1, 1]) { const MM = (p: P[]) => (s < 0 ? p : M(p)); const slv: P[] = MM(sm([[220, 212], [246, 230], [232, 330], [222, 440], [218, 520], [150, 536], [140, 500], [158, 380], [184, 270]], 5)); fillShape(g, slv, O.robe, 2.6, [[MM(sm([[184, 270], [204, 300], [186, 440], [168, 530], [150, 536], [140, 500], [158, 380]], 3)), O.robeS]]); fillShape(g, MM(sm([[166, 538], [194, 534], [198, 566], [190, 594], [172, 598], [162, 574]], 4)), O.glove, 2); }
  const robe: P[] = sm([[236, 200], [364, 200], [384, 300], [386, 480], [398, 700], [414, 930], [396, 966], [356, 972], [300, 968], [244, 972], [204, 966], [186, 930], [202, 700], [214, 480], [216, 300]], 6);
  fillShape(g, robe, O.robe, 2.6, [[sm([[320, 210], [384, 300], [386, 480], [398, 700], [414, 930], [356, 972], [330, 700], [340, 480]], 4), O.robeS]]);
  for (const [a, c, b] of [[[300, 260], [302, 600], [298 + sw * 0.4, 960]], [[250, 540], [240, 760], [232 + sw * 0.4, 950]], [[350, 540], [360, 760], [368 + sw * 0.4, 950]]] as [P, P, P][]) taper(g, curve(a, c, b), 2, O.robeD);
  fillShape(g, [[212, 470], [388, 470], [390, 526], [210, 526]], O.white, 2.4, [[[[210, 486], [390, 486], [390, 504], [210, 504]], O.robeL]]);
  // gunbai across the back + staff
  g.save(); g.translate(300, 420); g.rotate(0.5); g.translate(0, -40); gunbai(g); g.restore();
  line(g, [[440, 60], [330, 330]], 11, INK); line(g, [[440, 60], [330, 330]], 7, O.wood);
  // hood from behind + collar
  fillShape(g, sm([[236, 150], [364, 150], [376, 196], [368, 232], [300, 246], [232, 232], [224, 196]], 4), O.robe, 2.6, [[sm([[320, 150], [364, 150], [376, 196], [368, 232], [330, 246]], 3), O.robeS]]);
  fillShape(g, sm([[228, 160], [236, 52], [266, 22], [300, 14], [334, 22], [364, 52], [372, 160], [300, 176]], 5), O.robe, 2.4, [[sm([[320, 20], [364, 52], [372, 160], [330, 170], [340, 90]], 4), O.robeS]]);
  taper(g, curve([300, 20], [304, 90], [300, 170]), 2.2, O.robeD);
  g.restore();
};
export const drawObitoBack = (g: Ctx, x: number, y: number, s: number, o: ObOpt = {}) => { g.save(); g.translate(x, y); g.scale(s, s); g.translate(-CX, -990); drawObitoBackRef(g, o); g.restore(); };
