// Video 5: the Rumbling (from the owner's references) + Kaido's Azure Dragon.
//  • drawWallTitan: a Colossal-type Wall Titan, full body, front view (400×1000 space, soles at y=1000). Skinless red-brown
//    muscle with fibre striations, huge trapezius and shoulders, small bald skull-like head with lidless eyes and bared teeth
//    (no lips), long thick legs. walk = stride phase; steam = 0..1.
//  • drawFounding: the Founding Titan's Rumbling form (1000×700 space, ground at y=700): a colossal arched ribcage on a spine,
//    the long-haired hanging head with green eyes beneath it, thin skeletal legs.
//  • drawDragon: the Azure Dragon (Uo Uo no Mi, Model: Seiryu) along any path: blue-scaled serpent body, golden belly plates,
//    black flame-like mane along the back, clawed legs, horned head with whiskers, open jaws (+ Bolo Breath glow).
import { P, Ctx, INK, sm, fillShape, taper, curve, line, mirX, dot, rnd } from "./ink";

const TT = { mus: "#b4503a", musS: "#7a2a1e", musD: "#4e160e", musL: "#e0866a", fib: "rgba(80,20,12,0.55)", bone: "#efe2c8", boneS: "#b8a888", teeth: "#f4eedc", eye: "#f2e6c8" };
const TCX = 200; const MT = (p: P[]) => mirX(p, TCX);
const fibres = (g: Ctx, pts: P[], n: number, col = TT.fib, w = 1.4) => { // muscle striations clipped inside a shape
  g.save(); g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip();
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, x = x0 + (x1 - x0) * u; taper(g, curve([x, y0], [x + (x1 - x0) * 0.08 * Math.sin(i), (y0 + y1) / 2], [x - (x1 - x0) * 0.04, y1]), w, col); }
  g.restore(); };
export type WTOpt = { t?: number; walk?: number; steam?: number; jaw?: number; crumble?: number };

export const drawWallTitanRef = (g: Ctx, o: WTOpt = {}) => {
  const t = o.t ?? 0, wk = o.walk ?? 0; g.save(); g.lineJoin = "round"; g.lineCap = "round";
  // legs: long, thick; stride lifts one foot and bends its knee
  for (const s of [-1, 1]) { const M = (p: P[]) => (s < 0 ? p : MT(p)); const ph = wk + (s > 0 ? Math.PI : 0), lift = Math.max(0, Math.sin(ph)) * 70, fwd = Math.cos(ph) * 10;
    const L2 = (y: number) => y - lift * Math.max(0, (y - 600) / 360); const leg: P[] = M(sm([[106, 560], [198, 560], [202, 620], [196, 690], [182, L2(760)], [190, L2(820)], [184, L2(890)], [172, L2(950)], [128, L2(954)], [118 + fwd, L2(900)], [104, L2(830)], [112, L2(770)], [96, 690], [92, 620]], 5));
    fillShape(g, leg, TT.mus, 2.4, [[M(sm([[100, 650], [130, 640], [128, 760], [140, 900], [126, 964], [118, 880], [104, 760]], 3)), TT.musS]]);
    fibres(g, leg, 9);
    taper(g, M(curve([150, 740 - lift * 0.3], [140, 770 - lift * 0.35], [156, 800 - lift * 0.4])), 3, TT.musD);
    const foot: P[] = M(sm([[116, 950 - lift], [180, 950 - lift], [190, 990 - lift], [176, 1000 - lift], [104, 1000 - lift], [100, 984 - lift]], 3)); fillShape(g, foot, TT.mus, 2.2, [[M([[100, 990 - lift], [190, 990 - lift], [176, 1000 - lift], [104, 1000 - lift]]), TT.musS]]);
    for (let k = 0; k < 4; k++) line(g, M([[118 + k * 16, 970 - lift], [116 + k * 16, 998 - lift]]), 1.6, TT.musD); }
  // torso: massive chest, ribs showing at the sides, abs
  const torso: P[] = sm([[70, 230], [330, 230], [352, 320], [330, 430], [300, 520], [256, 580], [144, 580], [100, 520], [70, 430], [48, 320]], 5);
  fillShape(g, torso, TT.mus, 2.6, [[sm([[260, 240], [330, 230], [352, 320], [330, 430], [300, 520], [256, 580], [270, 400]], 4), TT.musS]]);
  fibres(g, torso, 26, "rgba(80,20,12,0.35)", 1.1);
  for (const [a, c, b, w] of [[[90, 330], [150, 362], [196, 340], 3], [[204, 340], [250, 362], [310, 330], 3], [[200, 360], [200, 460], [200, 570], 2.4], [[150, 400], [174, 410], [196, 404], 2], [[204, 404], [226, 410], [250, 400], 2], [[156, 450], [176, 460], [196, 454], 2], [[204, 454], [224, 460], [244, 450], 2], [[160, 500], [178, 508], [196, 502], 1.8], [[204, 502], [222, 508], [240, 500], 1.8]] as [P, P, P, number][]) taper(g, curve(a, c, b), w, TT.musD);
  for (const s of [-1, 1]) { const M = (p: P[]) => (s < 0 ? p : MT(p)); for (let k = 0; k < 4; k++) taper(g, M(curve([74, 380 + k * 26], [96, 392 + k * 26], [110, 384 + k * 26])), 2, TT.musD); }
  // arms hanging straight down, huge deltoids
  for (const s of [-1, 1]) { const M = (p: P[]) => (s < 0 ? p : MT(p)); const sw = Math.sin(wk + (s > 0 ? 0 : Math.PI)) * 6;
    const arm: P[] = M(sm([[70, 230], [16, 262], [-2, 340], [8 + sw, 430], [4 + sw, 520], [14 + sw, 610], [26 + sw, 660], [60 + sw, 664], [66 + sw, 600], [64 + sw, 520], [74 + sw, 440], [78, 340]], 5));
    fillShape(g, arm, TT.mus, 2.4, [[M(sm([[20, 260], [6, 360], [10, 480], [14, 600], [24, 660], [34, 660], [30, 480], [28, 360]], 3)), TT.musS]]); fibres(g, arm, 7);
    fillShape(g, M(sm([[16 + sw, 650], [64 + sw, 650], [70 + sw, 700], [56 + sw, 730], [24 + sw, 730], [12 + sw, 700]], 3)), TT.mus, 2.2, [[M([[16 + sw, 690], [70 + sw, 690], [56 + sw, 730], [24 + sw, 730]]), TT.musS]]); }
  // the huge trapezius / neck sloping up to a small skull head
  fillShape(g, sm([[60, 236], [140, 170], [170, 110], [230, 110], [260, 170], [340, 236], [200, 250]], 4), TT.mus, 2.6, [[sm([[230, 110], [260, 170], [340, 236], [250, 240]], 3), TT.musS]]);
  fibres(g, sm([[60, 236], [140, 170], [170, 110], [230, 110], [260, 170], [340, 236], [200, 250]], 4), 16, "rgba(80,20,12,0.45)", 1.2);
  const head: P[] = sm([[164, 20], [236, 20], [250, 60], [244, 110], [222, 140], [178, 140], [156, 110], [150, 60]], 5);
  fillShape(g, head, TT.mus, 2.4, [[sm([[216, 22], [236, 20], [250, 60], [244, 110], [222, 140], [214, 80]], 3), TT.musS]]);
  fibres(g, sm([[150, 60], [164, 20], [236, 20], [250, 60], [244, 110], [222, 140], [178, 140], [156, 110]], 4), 10, "rgba(80,20,12,0.35)", 1);
  // skull face: deep sockets with small pale eyes, nasal cavity, lipless jaws of teeth
  for (const s of [-1, 1]) { const M = (p: P[]) => (s < 0 ? p : MT(p)); fillShape(g, M(sm([[166, 62], [194, 60], [196, 82], [168, 84]], 3)), TT.musD, 1.6); g.beginPath(); const [[ex, ey]] = M([[182, 72]]); g.arc(ex, ey, 5, 0, Math.PI * 2); g.fillStyle = TT.eye; g.fill(); dot(g, ex, ey, 2, INK); }
  fillShape(g, [[194, 92], [206, 92], [204, 104], [196, 104]], TT.musD, 1.2);
  const jw = (o.jaw ?? 0.1) * 14;
  fillShape(g, sm([[172, 110], [228, 110], [226, 130 + jw], [174, 130 + jw]], 2), "#2a0a06", 1.6);
  for (let k = 0; k < 9; k++) { const x = 174 + k * 6; fillShape(g, [[x, 110], [x + 6, 110], [x + 5, 119], [x + 1, 119]], TT.teeth, 0.8); fillShape(g, [[x, 130 + jw], [x + 6, 130 + jw], [x + 5, 121 + jw], [x + 1, 121 + jw]], TT.teeth, 0.8); }
  for (const s of [-1, 1]) { const M = (p: P[]) => (s < 0 ? p : MT(p)); for (let k = 0; k < 4; k++) taper(g, M(curve([158 + k * 3, 90 + k * 8], [166 + k * 3, 104 + k * 8], [172, 116 + k * 6])), 1.4, TT.musD); }
  // steam rising off the hot muscle
  const st = o.steam ?? 0.5; if (st > 0) for (let i = 0; i < 10; i++) { const u = (t * 0.4 + i / 10) % 1, x = 60 + rnd(i, 1) * 280 + Math.sin(t + i) * 10, y = 300 - u * 380, r = 24 + 50 * u; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = `rgba(236,232,228,${0.32 * st * (1 - u)})`; g.fill(); }
  g.restore(); };
export const drawWallTitan = (g: Ctx, x: number, y: number, s: number, o: WTOpt = {}) => {
  g.save(); g.translate(x, y); g.scale(s, s); g.translate(-TCX, -1000);
  const cr = o.crumble ?? 0;
  if (cr > 0) { // shattering: drawn into pieces that drift apart and fade into steam
    g.globalAlpha = Math.max(0, 1 - cr * 0.9); for (let i = 0; i < 6; i++) { g.save(); g.beginPath(); g.rect(-50, i * 170, 500, 170); g.clip(); g.translate((rnd(i, 3) - 0.5) * 160 * cr, cr * cr * 260 * (1 + i * 0.2)); g.rotate((rnd(i, 4) - 0.5) * 0.5 * cr); drawWallTitanRef(g, o); g.restore(); }
    g.globalAlpha = 1; for (let i = 0; i < 14; i++) { const x0 = rnd(i, 5) * 400, y0 = rnd(i, 6) * 1000 - cr * 300, r = 60 + 160 * cr; g.beginPath(); g.arc(x0, y0, r, 0, Math.PI * 2); g.fillStyle = `rgba(240,236,232,${0.5 * Math.sin(cr * Math.PI)})`; g.fill(); }
  } else drawWallTitanRef(g, o);
  g.restore(); };

// ------------------------------------------------------------------ the Founding Titan (Rumbling form)
export const drawFoundingRef = (g: Ctx, o: { t?: number; crack?: number; eyes?: number } = {}) => {
  const t = o.t ?? 0, ck = o.crack ?? 0; g.save(); g.lineJoin = "round"; g.lineCap = "round";
  // thin skeletal legs (columns) down to the ground
  for (const x of [250, 750]) { line(g, [[x, 380], [x - 20, 540], [x + 10, 700]], 26, INK); line(g, [[x, 380], [x - 20, 540], [x + 10, 700]], 20, TT.bone); dot(g, x - 20, 540, 18, TT.bone, 2); }
  // the giant ribcage dome: ribs arching from the spine down and out, back ribs darker
  const spineY = 40;
  for (let pass = 0; pass < 2; pass++) for (let i = 0; i < 26; i++) { const u = i / 25, sx = 120 + u * 760, back = pass === 0;
    const sp = (back ? 0.75 : 1) * (240 + 60 * Math.sin(u * Math.PI)), ey = 420 + 60 * Math.sin(u * Math.PI);
    for (const s of [-1, 1]) { if (back && s > 0) continue; const rib = curve([sx, spineY + 10], [sx + s * sp * 0.15 + (u - 0.5) * 120, spineY - 20 + (back ? 30 : 0)], [sx + (u - 0.5) * 300 + s * 10, ey - (back ? 60 : 0)], 16);
      taper(g, rib, back ? 9 : 13, INK); taper(g, rib, back ? 6 : 9, back ? TT.boneS : TT.bone); } }
  // the spine running along the top
  for (let i = 0; i < 30; i++) { const x = 100 + i * 28; dot(g, x, spineY + Math.sin(i * 0.4) * 2, 13, TT.bone, 2); line(g, [[x, spineY - 14], [x + 4, spineY - 26]], 6, TT.boneS); }
  // the long dark hanging head: hair falling in sheets, green eyes glowing
  const hx = 500, hy0 = 120, hy1 = 560;
  fillShape(g, sm([[440, hy0], [560, hy0], [576, 260], [568, 440], [556, hy1], [444, hy1], [432, 440], [424, 260]], 4), "#2a2228", 2.6, [[sm([[500, hy0], [560, hy0], [576, 260], [568, 440], [556, hy1], [500, hy1]], 3), "#1a1418"]]);
  for (let k = 0; k < 9; k++) taper(g, curve([444 + k * 14, hy0 + 20], [440 + k * 15 + Math.sin(t + k) * 3, 340], [446 + k * 14, hy1 - 10]), 2, "#4a4048");
  fillShape(g, sm([[464, 240], [536, 240], [540, 300], [500, 330], [460, 300]], 3), "#3a3036", 2);
  const ey = o.eyes ?? 1; for (const s of [-1, 1]) { const ex = hx + s * 22; const gl = g.createRadialGradient(ex, 270, 0, ex, 270, 26); gl.addColorStop(0, `rgba(120,255,180,${0.8 * ey})`); gl.addColorStop(1, "rgba(60,255,140,0)"); g.fillStyle = gl; g.beginPath(); g.arc(ex, 270, 26, 0, Math.PI * 2); g.fill(); dot(g, ex, 270, 6, "#9affc8"); }
  // cracks spreading down the spine when struck
  if (ck > 0) { g.strokeStyle = "#140c0a"; g.lineWidth = 7; for (let i = 0; i < 9; i++) { let x = 500 + (rnd(i, 1) - 0.5) * 60, y = spineY; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 8 * ck; j++) { x += (rnd(i * 9 + j, 2) - 0.5) * 70; y += 40 + 20 * rnd(j, i); g.lineTo(x, y); } g.stroke(); } }
  g.restore(); };
export const drawFounding = (g: Ctx, x: number, y: number, s: number, o: { t?: number; crack?: number; eyes?: number } = {}) => { g.save(); g.translate(x, y); g.scale(s, s); g.translate(-500, -700); drawFoundingRef(g, o); g.restore(); };

// ------------------------------------------------------------------ Kaido's Azure Dragon
const DR = { scale: "#2f7fb8", scaleS: "#1c5684", scaleL: "#7cc4e8", belly: "#e6c46a", bellyS: "#b8923a", mane: "#141016", horn: "#d8c49a", hornS: "#a08a5e" };
/** the dragon along path (head first), body width w at the neck. t animates; mouth 0..1 opens the jaws; breath 0..1 charges Bolo Breath */
export const drawDragon = (g: Ctx, path: P[], w: number, t: number, o: { mouth?: number; breath?: number } = {}) => {
  const pts = sm(path, 8), n = pts.length; if (n < 3) return; g.save(); g.lineJoin = "round"; g.lineCap = "round";
  const W = (i: number) => w * (i < n * 0.08 ? 0.75 + 3 * (i / n) : Math.max(0.15, 1 - Math.pow((i - n * 0.08) / (n * 0.92), 1.4) * 0.85));
  const nrm = (i: number): P => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; };
  const top: P[] = [], bot: P[] = []; for (let i = 0; i < n; i++) { const [nx, ny] = nrm(i), h = W(i) / 2; top.push([pts[i][0] + nx * h, pts[i][1] + ny * h]); bot.push([pts[i][0] - nx * h, pts[i][1] - ny * h]); }
  // black flame-like mane / dorsal fin along the top
  for (let i = 6; i < n - 2; i += 2) { const [nx, ny] = nrm(i), h = W(i) * (0.5 + 0.3 * Math.sin(t * 6 + i * 0.7)); g.beginPath(); g.moveTo(top[i][0], top[i][1]); g.quadraticCurveTo(top[i][0] + nx * h * 0.6 - ny * h * 0.3, top[i][1] + ny * h * 0.6 + nx * h * 0.3, top[i + 2][0] + nx * h, top[i + 2][1] + ny * h); g.lineTo(top[Math.min(n - 1, i + 2)][0], top[Math.min(n - 1, i + 2)][1]); g.closePath(); g.fillStyle = DR.mane; g.fill(); }
  // body: blue scaled back, golden ridged belly
  const body: P[] = [...top, ...bot.reverse()]; bot.reverse();
  fillShape(g, body, DR.scale, Math.max(2, w * 0.03), [], INK);
  g.save(); g.beginPath(); body.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip();
  for (let i = 3; i < n - 1; i++) { const [nx, ny] = nrm(i), h = W(i) / 2; // belly band on the lower side
    const a: P = [pts[i][0] - nx * h * 0.45, pts[i][1] - ny * h * 0.45], b: P = [pts[i][0] - nx * h, pts[i][1] - ny * h];
    line(g, [a, b], Math.max(3, Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]) * 1.2), DR.belly); if (i % 2) line(g, [a, b], Math.max(1, w * 0.02), DR.bellyS); }
  for (let i = 3; i < n - 1; i++) for (let k = 0; k < 3; k++) { const [nx, ny] = nrm(i), h = W(i) / 2, u = 0.2 + k * 0.28, cx = pts[i][0] + nx * h * u, cy = pts[i][1] + ny * h * u, r = Math.max(2, W(i) * 0.09);
    g.beginPath(); g.arc(cx, cy, r, Math.atan2(ny, nx) + 0.3, Math.atan2(ny, nx) + Math.PI - 0.3); g.lineWidth = Math.max(1, r * 0.3); g.strokeStyle = DR.scaleS; g.stroke(); g.beginPath(); g.arc(cx, cy, r * 0.55, Math.atan2(ny, nx) + 0.6, Math.atan2(ny, nx) + Math.PI - 0.6); g.lineWidth = Math.max(0.8, r * 0.2); g.strokeStyle = DR.scaleL; g.stroke(); }
  g.restore();
  // four clawed legs
  for (const f of [0.16, 0.24, 0.55, 0.63]) { const i = Math.floor(f * n), [nx, ny] = nrm(i), h = W(i) / 2, base: P = [pts[i][0] - nx * h * 0.8, pts[i][1] - ny * h * 0.8], sw = Math.sin(t * 4 + f * 20) * w * 0.15, knee: P = [base[0] - nx * w * 0.45 + sw, base[1] - ny * w * 0.45 + w * 0.1], paw: P = [knee[0] - nx * w * 0.25 + w * 0.12, knee[1] - ny * w * 0.25 + w * 0.15];
    line(g, [base, knee, paw], w * 0.24, INK); line(g, [base, knee, paw], w * 0.18, DR.scale); for (let k = 0; k < 3; k++) taper(g, curve(paw, [paw[0] + (k - 1) * w * 0.08, paw[1] + w * 0.08], [paw[0] + (k - 1) * w * 0.14, paw[1] + w * 0.16]), w * 0.05, DR.horn); }
  // head at pts[0], facing away from the body
  const [hx, hy] = pts[0], dir = Math.atan2(pts[0][1] - pts[3][1], pts[0][0] - pts[3][0]), hw = w * 1.15, mo = o.mouth ?? 0.3;
  g.save(); g.translate(hx, hy); g.rotate(dir); g.scale(hw / 100, hw / 100);
  // horns (branching, swept back), long whiskers, mane tufts
  for (const s of [-1, 1]) { taper(g, curve([-10, s * 26], [-70, s * 50], [-130, s * 40]), 12, INK); taper(g, curve([-10, s * 26], [-70, s * 50], [-130, s * 40]), 8, DR.horn); taper(g, curve([-60, s * 46], [-80, s * 70], [-90, s * 80]), 6, DR.hornS);
    taper(g, curve([60, s * 14], [20 + Math.sin(t * 3) * 10, s * 90], [-60 + Math.sin(t * 2 + s) * 20, s * 130]), 3, INK); }
  for (let k = 0; k < 6; k++) { const a = Math.PI * (0.7 + k * 0.12); g.beginPath(); g.moveTo(-20, 0); g.lineTo(-20 + Math.cos(a) * 80, Math.sin(a) * 70 * (k % 2 ? 1 : -1)); g.lineTo(-40, 0); g.fillStyle = DR.mane; g.fill(); }
  // upper head + snout
  fillShape(g, sm([[-30, -34], [20, -40], [70, -26], [96, -12], [100, -2], [60, 0], [0, 6], [-34, 10]], 3), DR.scale, 3, [[sm([[-30, -34], [20, -40], [70, -26], [96, -12], [60, -14], [0, -24]], 2), DR.scaleL]]);
  // lower jaw (opens), teeth, tongue glow
  g.save(); g.translate(-20, 6); g.rotate(mo * 0.5); fillShape(g, sm([[-14, 0], [40, 0], [96, 8], [90, 22], [40, 26], [-14, 22]], 3), DR.scale, 3, [[[[-14, 14], [90, 14], [90, 22], [-14, 22]], DR.belly]]); for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(20 + k * 12, 2); g.lineTo(26 + k * 12, -8); g.lineTo(32 + k * 12, 2); g.fillStyle = "#f8f4e8"; g.fill(); } g.restore();
  for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(20 + k * 12, 0); g.lineTo(26 + k * 12, 10); g.lineTo(32 + k * 12, 0); g.fillStyle = "#f8f4e8"; g.fill(); }
  // eye: fierce, glowing
  fillShape(g, sm([[24, -26], [44, -28], [48, -20], [28, -18]], 2), "#fff2a0", 2); dot(g, 38, -23, 3, INK); taper(g, curve([18, -34], [36, -38], [54, -30]), 4, INK);
  dot(g, 92, -10, 3, INK);
  const br = o.breath ?? 0; if (br > 0) { const gl = g.createRadialGradient(100, 10, 0, 100, 10, 80); gl.addColorStop(0, `rgba(255,250,220,${br})`); gl.addColorStop(0.4, `rgba(255,170,60,${0.8 * br})`); gl.addColorStop(1, "rgba(255,90,20,0)"); g.fillStyle = gl; g.beginPath(); g.arc(100, 10, 80, 0, Math.PI * 2); g.fill(); }
  g.restore(); g.restore(); };
/** Bolo Breath: a thick beam of fire-heat from (x0, y0) along angle a, length L, width w */
export const boloBreath = (g: Ctx, x0: number, y0: number, a: number, L: number, w: number, k: number, t: number) => {
  if (k <= 0) return; g.save(); g.translate(x0, y0); g.rotate(a); g.globalAlpha = Math.min(1, k);
  for (const [col, ww] of [["rgba(255,80,20,0.35)", 1.6], ["rgba(255,150,40,0.8)", 1.0], ["rgba(255,236,150,0.95)", 0.55], ["rgba(255,255,240,1)", 0.25]] as [string, number][]) {
    g.beginPath(); g.moveTo(0, -w * ww * 0.3); for (let i = 0; i <= 20; i++) { const u = i / 20; g.lineTo(L * u, -w * ww * (0.3 + 0.7 * Math.min(1, u * 3)) / 2 + Math.sin(t * 20 + u * 12) * w * 0.05); } for (let i = 20; i >= 0; i--) { const u = i / 20; g.lineTo(L * u, w * ww * (0.3 + 0.7 * Math.min(1, u * 3)) / 2 + Math.sin(t * 18 + u * 10) * w * 0.05); } g.closePath(); g.fillStyle = col; g.fill(); }
  g.restore(); };
