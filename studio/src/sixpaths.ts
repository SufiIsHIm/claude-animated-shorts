// Six Paths Obito (Ten-Tails jinchūriki), same space as obito.ts: 600 x 1000, centre x 300, soles y 990 (182 cm).
// From the owner's references: spiky white hair with two short horns, cracked skin on his right side, pale skin with a
// hexagonal pattern on the shoulders, open white cloak with four tall blade-like collar points and a row of black magatama,
// bare muscular torso, black trousers, the shakujō staff (ring head with hanging loops), and Truth-Seeking Balls floating behind.
import { P, Ctx, INK, sm, path, fillShape, taper, curve, line, mirX, dot, rnd } from "./ink";
import { eye } from "./obito";

const S = { skin: "#c6cfbd", skinS: "#97a28f", skinD: "#6a7464", hair: "#e6ebe0", hairS: "#b4bcae", cloak: "#eef1ea", cloakS: "#c4cbbd", cloakD: "#8f988a",
  pants: "#121016", pantsL: "#2c2a34", orb: "#08060a", orbL: "#3a3448", crack: "#4a5446", magatama: "#0a080c" };
const CX = 300;
const M = (pts: P[]) => mirX(pts, CX);

export type SPOpt = { t?: number; staff?: boolean; orbs?: number; orbSpin?: number; glow?: number; blink?: number; look?: number; float?: number; aura?: number };

/** one Truth-Seeking Ball: matte black sphere with a faint rim and a dim purple sheen */
export const tsb = (g: Ctx, x: number, y: number, r: number) => {
  const gr = g.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r); gr.addColorStop(0, S.orbL); gr.addColorStop(0.55, S.orb); gr.addColorStop(1, "#000");
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = gr; g.fill(); g.lineWidth = Math.max(1.5, r * 0.06); g.strokeStyle = "#000"; g.stroke();
  g.beginPath(); g.arc(x, y, r * 0.92, Math.PI * 1.1, Math.PI * 1.45); g.lineWidth = r * 0.07; g.strokeStyle = "rgba(200,180,255,0.35)"; g.stroke();
};
/** the shakujō: black staff, ring head with drooping loops, spear tip */
export const staff = (g: Ctx, x0: number, y0: number, x1: number, y1: number, k = 1) => {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, ex = x0 + dx * k, ey = y0 + dy * k;
  line(g, [[x0, y0], [ex, ey]], 9, S.orb); line(g, [[x0 + uy * 2, y0 - ux * 2], [ex + uy * 2, ey - ux * 2]], 1.6, "#3a3448");
  if (k < 1) return;
  // spear tip (bottom end)
  path(g, [[x1 + ux * 4, y1 + uy * 4], [x1 + ux * 40 - uy * 8, y1 + uy * 40 + ux * 8], [x1 + ux * 54, y1 + uy * 54], [x1 + ux * 40 + uy * 8, y1 + uy * 40 - ux * 8]]); g.fillStyle = S.orb; g.fill();
  // ring head at the top end
  const hx = x0 - ux * 50, hy = y0 - uy * 50, R = 46;
  g.beginPath(); g.arc(hx, hy, R, 0, Math.PI * 2); g.lineWidth = 9; g.strokeStyle = S.orb; g.stroke();
  for (let k2 = 0; k2 < 8; k2++) { const a = Math.PI * (0.08 + 0.84 * (k2 / 7)), px = hx + Math.cos(a) * R, py = hy + Math.sin(a) * R; g.beginPath(); g.ellipse(px + Math.cos(a) * 18, py + Math.sin(a) * 22, 8, 20, a - Math.PI / 2, 0, Math.PI * 2); g.lineWidth = 4; g.strokeStyle = S.orb; g.stroke(); }
  line(g, [[x0, y0], [hx + ux * R, hy + uy * R]], 9, S.orb);
};

export const drawSixPathsRef = (g: Ctx, o: SPOpt = {}) => {
  const t = o.t ?? 0, fl = Math.sin(t * 1.4) * 4 * (o.float ?? 0), sw = Math.sin(t * 1.9) * 8;
  g.save(); g.lineJoin = "round"; g.lineCap = "round"; g.translate(0, -fl);

  // ================= Truth-Seeking Balls (behind, a slowly turning halo) =================
  // exactly six, placed as in the reference (measured), each bobbing gently; `orbs` can show fewer (e.g. while forming)
  const ORB6: P[] = [[290, -48], [150, 18], [406, 42], [90, 134], [430, 178], [470, 548]];
  const nOrbs = Math.min(6, o.orbs ?? 6), spin = o.orbSpin ?? 0;
  for (let k = 0; k < nOrbs; k++) { const [ox, oy] = ORB6[k]; const a = spin * t, dx = ox - CX, dy = oy - 330; const x = CX + dx * Math.cos(a) - dy * Math.sin(a), y = 330 + dx * Math.sin(a) + dy * Math.cos(a) + Math.sin(t * 2 + k * 1.3) * 6; tsb(g, x, y, 36); }
  if ((o.aura ?? 0) > 0) { const gr = g.createRadialGradient(CX, 400, 40, CX, 400, 520); gr.addColorStop(0, `rgba(190,160,255,${0.35 * o.aura!})`); gr.addColorStop(1, "rgba(120,80,200,0)"); g.fillStyle = gr; g.fillRect(-300, -200, 1200, 1300); }

  // ================= curved blades fanning behind the shoulders =================
  for (const s2 of [-1, 1]) for (let k = 0; k < 3; k++) { const MM = (p: P[]) => (s2 < 0 ? p : M(p)); const bx = 236 - k * 6, by = 250 + k * 30, ang = -2.2 + k * 0.42, L = 150 - k * 22;
    const tip: P = [bx + Math.cos(ang) * L, by + Math.sin(ang) * L], mid: P = [bx + Math.cos(ang + 0.18) * L * 0.55, by + Math.sin(ang + 0.18) * L * 0.55];
    fillShape(g, MM([[bx, by - 10], mid, tip, [bx + Math.cos(ang - 0.25) * L * 0.5, by + Math.sin(ang - 0.25) * L * 0.5], [bx + 6, by + 12]]), S.cloak, 2.2, [[MM([[bx, by], tip, [bx + 6, by + 12]]), S.cloakS]]); }
  // ================= CLOAK back + hem blades =================
  const back: P[] = sm([[196, 220], [404, 220], [430, 420], [470, 700], [520, 940], [470, 960], [420, 940], [380, 980], [220, 980], [180, 940], [130, 960], [80, 940], [130, 700], [170, 420]], 5);
  fillShape(g, back, S.cloakS, 2.4, [[sm([[300, 260], [404, 220], [430, 420], [470, 700], [520, 940], [380, 980], [320, 700]]), S.cloakD]]);
  // blade-like tails flaring at the hem (as in the reference)
  for (const s of [-1, 1]) { const MM = (p: P[]) => (s < 0 ? p : M(p)); fillShape(g, MM([[150, 780], [40 - sw * 0.3, 860], [130, 840]]), S.cloak, 2.2); fillShape(g, MM([[170, 900], [70 - sw * 0.3, 990], [160, 960]]), S.cloak, 2.2); }

  // ================= LEGS: black trousers =================
  const top: P[] = []; for (let i = 0; i <= 12; i++) { const x = 226 + (148 * i) / 12; top.push([x, 470 + (i % 2 ? 22 + 8 * rnd(i, 3) : 0)]); }
  const pants: P[] = [...top, [384, 520], [402, 700], [418, 960], [330, 984], [300, 760], [270, 984], [182, 960], [198, 700], [216, 520]];
  fillShape(g, pants, S.pants, 2.2, [[sm([[230, 500], [262, 500], [240, 700], [226, 960], [196, 960], [210, 700]], 3), S.pantsL]]);
  for (const [a2, c2, b2] of [[[340, 520], [356, 700], [370, 950]], [[250, 600], [240, 760], [236, 950]], [[300, 560], [300, 660], [300, 760]]] as [P, P, P][]) taper(g, curve(a2, c2, b2), 1.6, S.pantsL);
  // ragged hem of the trousers over bare feet
  for (const s of [-1, 1]) { const MM = (p: P[]) => (s < 0 ? p : M(p)); fillShape(g, MM(sm([[220, 950], [270, 952], [278, 988], [214, 990]], 3)), S.skin, 1.8, [[MM([[248, 950], [278, 950], [278, 990], [248, 990]]), S.skinS]]); }

  // ================= TORSO: bare, muscular, cracked =================
  const torso: P[] = sm([[234, 230], [366, 230], [386, 280], [380, 380], [368, 470], [300, 488], [232, 470], [220, 380], [214, 280]], 5);
  fillShape(g, torso, S.skin, 2.4, [[sm([[320, 236], [366, 230], [386, 280], [380, 380], [368, 470], [330, 482], [340, 360]], 4), S.skinS]]);
  // pecs, sternum, 8-pack, serratus, obliques
  for (const s of [-1, 1]) { const MM = (p: P[]) => (s < 0 ? p : M(p));
    taper(g, MM(curve([298, 300], [262, 318], [226, 292])), 2.4, S.skinD); taper(g, MM(curve([296, 250], [262, 256], [232, 246])), 1.6, S.skinD);
    for (let k = 0; k < 4; k++) taper(g, MM(curve([298, 340 + k * 30], [282, 344 + k * 30], [270, 336 + k * 30])), 1.8, S.skinD);
    taper(g, MM(curve([270, 330], [266, 400], [272, 466])), 1.6, S.skinD);
    for (let k = 0; k < 3; k++) taper(g, MM(curve([236, 320 + k * 20], [246, 326 + k * 20], [252, 322 + k * 20])), 1.4, S.skinD);
    taper(g, MM(curve([232, 420], [252, 446], [280, 470])), 1.6, S.skinD); }
  taper(g, curve([300, 296], [301, 400], [300, 476]), 1.8, S.skinD);
  // crack veins across his right side of the chest
  for (let k = 0; k < 7; k++) { let x = 232 + rnd(k, 1) * 40, y = 260 + rnd(k, 2) * 160; const pts: P[] = [[x, y]]; for (let j = 0; j < 5; j++) { x += 6 + rnd(k, j + 3) * 10; y += (rnd(k, j + 9) - 0.5) * 14; pts.push([x, y]); } line(g, pts, 1.1, S.crack); }

  // ================= CLOAK FRONT: open panels + four tall collar blades + magatama row =================
  for (const s of [-1, 1]) { const MM = (p: P[]) => (s < 0 ? p : M(p));
    const front: P[] = MM(sm([[230, 230], [206, 240], [194, 300], [188, 460], [170, 700], [150 - sw * 0.4, 960], [206, 974], [222, 700], [232, 470], [228, 340], [244, 262]], 5));
    fillShape(g, front, S.cloak, 2.4, [[MM(sm([[186, 300], [204, 320], [196, 600], [180, 960], [140, 960], [160, 700], [176, 460]], 3)), S.cloakS]]);
    for (const [a, c, b] of [[[220, 300], [206, 560], [190, 940]], [[236, 400], [228, 640], [208, 950]]] as [P, P, P][]) taper(g, MM(curve(a, c, b)), 1.8, S.cloakD);
    // collar blades: tall, sharp, slightly curved outward
    for (const [bx, top, w, lean] of [[258, 150, 16, -70], [224, 176, 15, -74]] as [number, number, number, number][]) { const bl: P[] = MM([[bx - w, 262], [bx - w + lean * 0.5, top + 40], [bx + lean, top], [bx + lean * 0.5 + w, top + 50], [bx + w, 258]]);
      fillShape(g, bl, S.cloak, 2.4, [[MM([[bx + lean, top], [bx + w * 0.4 + lean * 0.4, top + 70], [bx + w, 250], [bx + 2, 250]]), S.cloakS]]); taper(g, MM(curve([bx + lean * 0.8, top + 30], [bx + lean * 0.4, 180], [bx - 4, 244])), 1.4, S.cloakD); } }
  // magatama row around the collar
  for (let k = 0; k < 9; k++) { const u = (k - 4) / 4, x = CX + u * 92, y = 268 + Math.abs(u) * -14 + u * u * 10; dot(g, x, y, 8.4, S.magatama); taper(g, [[x + 4, y + 3], [x + 2, y + 12], [x - 4, y + 18]], 6, S.magatama); }

  // ================= ARMS =================
  // right arm (viewer left) raised to grip the staff; left arm hanging relaxed
  const armR: P[] = sm([[226, 250], [196, 270], [164, 330], [138, 380], [112, 420], [134, 444], [168, 404], [204, 350], [232, 300]], 4);
  fillShape(g, armR, S.skin, 2.2, [[sm([[178, 404], [206, 350], [232, 300], [214, 320], [186, 380]], 3), S.skinS]]);
  for (const [a, c, b] of [[[210, 280], [190, 320], [178, 350]], [[170, 360], [156, 390], [146, 410]]] as [P, P, P][]) taper(g, curve(a, c, b), 1.6, S.skinD);
  const armL: P[] = sm([[374, 250], [400, 272], [412, 360], [418, 470], [430, 560], [442, 640], [420, 650], [404, 566], [388, 470], [374, 360], [366, 290]], 4);
  fillShape(g, armL, S.skin, 2.2, [[sm([[400, 272], [412, 360], [418, 470], [430, 560], [442, 640], [430, 644], [416, 560], [404, 470]], 3), S.skinS]]);
  for (const [a, c, b] of [[[392, 300], [402, 360], [400, 420]], [[408, 480], [418, 540], [428, 600]]] as [P, P, P][]) taper(g, curve(a, c, b), 1.6, S.skinD);
  const handL: P[] = sm([[420, 640], [446, 636], [452, 680], [446, 712], [430, 716], [420, 690]], 3); fillShape(g, handL, S.skin, 2, [[[[438, 636], [454, 636], [454, 716], [438, 716]], S.skinS]]);
  for (const x of [426, 434, 442]) line(g, [[x, 690], [x + 1, 714]], 1, S.skinD);
  // hexagon pattern on the shoulders/upper arms (as in the close-up)
  for (const s of [-1, 1]) { const MM = (p: P[]) => (s < 0 ? p : M(p)); const zone = MM(sm([[200, 250], [236, 236], [244, 300], [210, 330], [186, 300]], 3));
    g.save(); path(g, zone); g.clip(); g.strokeStyle = S.skinD; g.lineWidth = 1.2;
    for (let i = -3; i < 8; i++) for (let j = -3; j < 8; j++) { const cx = (s < 0 ? 180 : 360) + i * 13 + (j % 2) * 6.5, cy = 230 + j * 11; g.beginPath(); for (let v = 0; v < 6; v++) { const a = (v / 6) * Math.PI * 2 + Math.PI / 6; const X = cx + Math.cos(a) * 7, Y = cy + Math.sin(a) * 7; if (v) g.lineTo(X, Y); else g.moveTo(X, Y); } g.closePath(); g.stroke(); }
    g.restore(); }

  // ================= NECK + HEAD =================
  fillShape(g, sm([[278, 190], [322, 190], [328, 236], [272, 236]], 3), S.skin, 2, [[[[306, 190], [328, 190], [328, 236], [306, 236]], S.skinS]]);
  // hair mass: spiky, white, standing up and out
  const spikes: P[] = []; for (let i = 0; i <= 18; i++) { const a = Math.PI * (0.96 + 1.08 * (i / 18)) + (rnd(i, 7) - 0.5) * 0.08, r = i % 2 ? 56 + 6 * rnd(i, 2) : 70 + 26 * rnd(i, 4); spikes.push([CX + Math.cos(a) * r * 1.04, 116 + Math.sin(a) * r * 0.92]); }
  fillShape(g, spikes, S.hair, 2.2, [[sm([[318, 40], [384, 80], [388, 130], [346, 120]], 3), S.hairS]]);
  for (let i = 0; i < 8; i++) { const a = Math.PI * (1.1 + 0.8 * (i / 7)); taper(g, curve([CX + Math.cos(a) * 30, 112 + Math.sin(a) * 30], [CX + Math.cos(a) * 52, 112 + Math.sin(a) * 52], [CX + Math.cos(a) * 70, 112 + Math.sin(a) * 70], 5), 1.4, S.hairS); }
  // face
  const face: P[] = sm([[258, 92], [342, 92], [348, 130], [342, 160], [324, 184], [300, 194], [276, 184], [258, 160], [252, 130]], 5);
  fillShape(g, face, S.skin, 2.4, [[sm([[324, 92], [342, 92], [348, 130], [342, 160], [324, 184], [310, 192], [328, 140]], 4), S.skinS]]);
  g.save(); path(g, face); g.clip();
  // the cracks over his right side (viewer left), radiating like broken porcelain
  for (let k = 0; k < 16; k++) { let x = 252 + rnd(k, 5) * 30, y = 96 + rnd(k, 6) * 90; const pts: P[] = [[x, y]]; for (let j = 0; j < 4; j++) { x += 4 + rnd(k, j + 7) * 9; y += (rnd(k, j + 11) - 0.5) * 12; pts.push([x, y]); } line(g, pts, 1, S.crack); }
  g.restore();
  // horns at the temples
  for (const s of [-1, 1]) { const MM = (p: P[]) => (s < 0 ? p : M(p)); fillShape(g, MM(sm([[262, 84], [252, 60], [254, 30], [262, 52], [276, 78]], 2)), S.hair, 2.2, [[MM([[262, 84], [254, 30], [262, 80]]), S.hairS]]); }
  // bangs
  const bangs: P[] = [[250, 104], [256, 72], [278, 60], [300, 56], [326, 60], [348, 72], [354, 102], [342, 90], [336, 118], [324, 88], [306, 124], [298, 90], [280, 116], [276, 88], [258, 112]];
  fillShape(g, bangs, S.hair, 2, [[[[316, 60], [348, 74], [352, 108], [338, 100]], S.hairS]]);
  // eyes: calm, half-lidded; Sharingan (right) and Rinnegan (left)
  const bl = o.blink ?? 0, lk = (o.look ?? 0) * 2;
  for (const s of [-1, 1]) { const ex = CX + s * 22 + lk, ey = 134;
    taper(g, [[ex - s * 12, 122], [ex, 120], [ex + s * 12, 123]], 2.6);
    const open = 4.6 * (1 - bl);
    if (open > 0.6) { const eyeP: P[] = [[ex - 12, ey], [ex - 4, ey - open], [ex + 8, ey - open * 0.9], [ex + 13, ey], [ex + 4, ey + 3.4], [ex - 8, ey + 3.4]];
      fillShape(g, eyeP, "#fbfaf8", 0); g.save(); path(g, eyeP); g.clip(); eye(g, ex + s * 0.5, ey, 5.2, s < 0 ? "sharingan" : "rinnegan", t); g.restore();
      taper(g, [[ex - 13, ey + 0.5], [ex - 4, ey - open - 0.6], [ex + 8, ey - open * 0.9 - 0.6], [ex + 14, ey - 1]], 2.8); }
    else line(g, curve([ex - 12, ey], [ex, ey + 2], [ex + 12, ey]), 2.2); }
  taper(g, curve([302, 134], [306, 150], [302, 158]), 1.6, S.skinD); line(g, curve([296, 160], [300, 162], [304, 160]), 1.2);
  taper(g, [[288, 174], [296, 173], [304, 173], [312, 174.6]], 2); line(g, curve([292, 179], [300, 180], [308, 179]), 0.9, S.skinD);

  // ================= STAFF in his right hand =================
  if (o.staff ?? true) { staff(g, 128, 210, 86, 920); }
  // right fist over the staff
  const fist: P[] = sm([[96, 400], [134, 392], [144, 430], [134, 456], [102, 458], [88, 432]], 3); fillShape(g, fist, S.skin, 2, [[[[136, 392], [162, 392], [162, 460], [136, 460]], S.skinS]]);
  for (const y of [414, 428, 442]) line(g, [[96, y], [130, y - 2]], 1, S.skinD);
  g.restore();
};

/** Six Paths Obito with feet at (x, y), same scale convention as drawObito */
export const drawSixPaths = (g: Ctx, x: number, y: number, s: number, o: SPOpt = {}) => { g.save(); g.translate(x, y); g.scale(s, s); g.translate(-CX, -990); drawSixPathsRef(g, o); g.restore(); };
