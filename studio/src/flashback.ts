// Flashback panels for Obito vs Akainu, redrawn by hand from the owner's references at the same angle and pose
// (measured on grid overlays). Each draws in its reference's own pixel space; the caller scales it into a panel.
// `t` drives the small motion (flames, magma churn, smoke drift, tears, trembling).
//  • acePunch  (825×413): Akainu's magma fist through Ace's chest as Ace shields Luffy (Marineford).
//  • luffyAce  (500×250): Luffy screaming over Ace's burnt back on the ice.
//  • wbFace    (640×568): the magma fist melting half of Whitebeard's head (coloured-manga look).
//  • punkHazard(140×138): Aokiji (ice) vs Akainu (magma), the ten-day fight.
import { P, Ctx, INK, sm, fillShape, taper, curve, line, dot, rnd } from "./ink";

const flick = (t: number, k: number) => Math.abs(Math.sin(t * 9 + k * 1.7)) * 0.6 + Math.abs(Math.sin(t * 5.3 + k * 2.9)) * 0.4;
const polyFill = (g: Ctx, pts: P[], col: string | CanvasGradient) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = col; g.fill(); };
/** a body part: smooth fill, cel shadow, optional rim light, ink outline with weight */
const part = (g: Ctx, pts: P[], base: string, shade: [P[], string][] = [], ow = 1.6, ink = INK, n = 5) => fillShape(g, sm(pts, n), base, ow, shade.map(([p, c]) => [sm(p, 3), c] as [P[], string]), ink);
/** muscle / fold line: tapered ink stroke along a quadratic curve */
const crease = (g: Ctx, a: P, c: P, b: P, w = 1.2, col = "rgba(80,36,20,0.85)") => taper(g, curve(a, c, b, 12), w, col);

/** anime fire tongue: outlined flame (dark-red outline, orange body, yellow core) — reused for flame auras */
export const flameTongue = (g: Ctx, x: number, y: number, h: number, w: number, lean: number, t: number, k: number, pal: [string, string, string, string] = ["#5a0e06", "#f2661c", "#ffc83a", "#fff3b8"]) => {
  const sway = Math.sin(t * 8 + k * 1.3) * w * 0.5 + lean * h, hh = h * (0.75 + 0.35 * flick(t, k));
  const tip: P = [x + sway, y - hh], c1: P = [x - w * 1.1 + sway * 0.3, y - hh * 0.45], c2: P = [x + w * 1.1 + sway * 0.5, y - hh * 0.5];
  const shp = (s: number): P[] => [[x - w * s, y], [c1[0] * s + x * (1 - s), c1[1] * s + y * (1 - s)], [tip[0] * s + x * (1 - s), (tip[1] - y) * s + y], [c2[0] * s + x * (1 - s), c2[1] * s + y * (1 - s)], [x + w * s, y]];
  const draw = (pts: P[], col: string, ow = 0) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); g.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]); g.quadraticCurveTo(pts[3][0], pts[3][1], pts[4][0], pts[4][1]); g.closePath(); g.fillStyle = col; g.fill(); if (ow) { g.lineWidth = ow; g.strokeStyle = pal[0]; g.stroke(); } };
  draw(shp(1), pal[1], Math.max(1, w * 0.16)); draw(shp(0.66), pal[2]); draw(shp(0.32), pal[3]);
};

/** Ace's pale-yellow flame body: soft glow + many wispy licks hugging an outline */
const flameRim = (g: Ctx, pts: P[], t: number, len: number, n: number) => {
  let cx = 0, cy = 0; for (const [x, y] of pts) { cx += x; cy += y; } cx /= pts.length; cy /= pts.length;
  for (const [col, sc, wsc] of [["rgba(255,214,90,0.55)", 1.25, 1.4], ["rgba(255,240,150,0.9)", 1, 1], ["rgba(255,253,228,0.95)", 0.55, 0.55]] as [string, number, number][])
    for (let k = 0; k < n; k++) { const u = (k + rnd(k, 3) * 0.5) / n, f = u * pts.length, i = Math.floor(f) % pts.length, fr = f - Math.floor(f), a = pts[i], b = pts[(i + 1) % pts.length];
      const px = a[0] + (b[0] - a[0]) * fr, py = a[1] + (b[1] - a[1]) * fr; let nx = px - cx, ny = py - cy; const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
      const L = len * sc * (0.45 + 0.9 * flick(t, k)) * (ny < 0.2 ? 1.15 : 0.7), dx = nx * 0.5, dy = ny * 0.5 - 0.8, dl = Math.hypot(dx, dy), w = len * 0.2 * wsc;
      const tx = px + (dx / dl) * L + Math.sin(t * 13 + k) * w, ty = py + (dy / dl) * L, mx = (px + tx) / 2 + Math.sin(t * 8 + k * 2) * w * 1.6, my = (py + ty) / 2;
      g.beginPath(); g.moveTo(px - ny * w, py + nx * w); g.quadraticCurveTo(mx - w * 0.4, my, tx, ty); g.quadraticCurveTo(mx + w * 0.8, my + w * 0.5, px + ny * w, py - nx * w); g.closePath(); g.fillStyle = col; g.fill();
      if (k % 3 === 0 && sc === 1) { g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(tx + Math.sin(t * 9 + k) * w * 2, ty - L * 0.3, tx + Math.sin(t * 6 + k) * w * 3, ty - L * 0.55); g.lineWidth = w * 0.5; g.strokeStyle = col; g.stroke(); } }
};
/** soft anime smoke cloud: overlapping puffs, light tops, shaded bottoms, crisp grey outline */
const cloud = (g: Ctx, x: number, y: number, r: number, t: number, base: string, lite: string, seed: number, n = 7, outline = "rgba(70,76,86,0.6)") => {
  const pf: [number, number, number][] = []; for (let i = 0; i < n; i++) { const a = rnd(seed + i, 1) * Math.PI * 2, d = r * 0.7 * rnd(seed + i, 2), rr = r * (0.45 + 0.35 * rnd(seed + i, 3)) * (1 + 0.04 * Math.sin(t * 1.3 + i)); pf.push([x + Math.cos(a) * d + Math.sin(t * 0.6 + i) * r * 0.04, y + Math.sin(a) * d * 0.6, rr]); }
  for (const [px, py, rr] of pf) { g.beginPath(); g.arc(px, py, rr + 1.5, 0, Math.PI * 2); g.fillStyle = outline; g.fill(); }
  for (const [px, py, rr] of pf) { const gr = g.createLinearGradient(0, py - rr, 0, py + rr); gr.addColorStop(0, lite); gr.addColorStop(0.55, base); gr.addColorStop(1, base); g.fillStyle = gr; g.beginPath(); g.arc(px, py, rr, 0, Math.PI * 2); g.fill(); }
  for (const [px, py, rr] of pf) { g.beginPath(); g.arc(px - rr * 0.2, py - rr * 0.25, rr * 0.55, Math.PI * 1.1, Math.PI * 1.7); g.lineWidth = rr * 0.12; g.strokeStyle = "rgba(255,255,255,0.35)"; g.stroke(); }
};
/** one curled anime magma flame in the black smoke (red body, orange swirl, yellow crescent) */
const magmaLick = (g: Ctx, x: number, y: number, r: number, a: number, t: number, k: number) => {
  g.save(); g.translate(x, y); g.rotate(a + Math.sin(t * 1.6 + k) * 0.12); const s = 1 + 0.08 * Math.sin(t * 4 + k); g.scale(s * (0.8 + 0.4 * rnd(k, 9)), s);
  g.beginPath(); g.moveTo(-r, r * 0.3); g.bezierCurveTo(-r * 1.2, -r * 0.7, -r * 0.1, -r * 1.3, r * 0.7, -r * 1.4); g.bezierCurveTo(r * 0.15, -r * 0.95, r * 1.2, -r * 0.55, r * 0.95, r * 0.3); g.bezierCurveTo(r * 0.6, r * 0.95, -r * 0.6, r * 0.95, -r, r * 0.3); g.closePath();
  g.fillStyle = "#c41e10"; g.fill();
  g.beginPath(); g.moveTo(-r * 0.7, r * 0.2); g.bezierCurveTo(-r * 0.6, -r * 0.4, 0, -r * 0.7, r * 0.4, -r * 0.85); g.bezierCurveTo(r * 0.05, -r * 0.35, r * 0.7, -r * 0.15, r * 0.55, r * 0.3); g.bezierCurveTo(r * 0.2, r * 0.55, -r * 0.4, r * 0.55, -r * 0.7, r * 0.2); g.closePath(); g.fillStyle = "#ee5a16"; g.fill();
  g.beginPath(); g.moveTo(-r * 0.45, r * 0.15); g.quadraticCurveTo(-r * 0.2, -r * 0.35, r * 0.25, -r * 0.45); g.quadraticCurveTo(0, -r * 0.1, r * 0.3, r * 0.2); g.quadraticCurveTo(-r * 0.05, r * 0.32, -r * 0.45, r * 0.15); g.fillStyle = "#ffa628"; g.fill();
  g.beginPath(); g.ellipse(-r * 0.05, r * 0.05, r * 0.22, r * 0.09, -0.6, 0, Math.PI * 2); g.fillStyle = "#ffe07a"; g.fill(); g.restore();
};
/** spiky anime hair: n locks fanned along an arc from angle a0 to a1 around (cx, cy); each lock is a curved, tapered spike */
const spikyHair = (g: Ctx, cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, n: number, len: number, t: number, seed: number, col = "#141016", hi = "#3a3448", wind = 0) => {
  const out: P[] = [];
  for (let i = 0; i <= n; i++) { const u = i / n, a = a0 + (a1 - a0) * u, bx = cx + Math.cos(a) * rx, by = cy + Math.sin(a) * ry;
    if (i > 0) { const am = a0 + (a1 - a0) * (u - 0.5 / n), L = len * (0.6 + 0.6 * rnd(seed + i, 1)), bend = (rnd(seed + i, 2) - 0.5) * 0.7 + Math.sin(t * 5 + i) * 0.06 * wind;
      out.push([cx + Math.cos(am + bend * 0.4) * (rx + L * 0.55), cy + Math.sin(am + bend * 0.4) * (ry + L * 0.55)]); out.push([cx + Math.cos(am + bend) * (rx + L), cy + Math.sin(am + bend) * (ry + L)]); }
    out.push([bx, by]); }
  out.push([cx, cy]);
  g.beginPath(); out.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = 1.6; g.lineJoin = "miter"; g.strokeStyle = "#050406"; g.stroke(); g.lineJoin = "round";
  for (let i = 1; i <= n; i += 2) { const a = a0 + (a1 - a0) * ((i - 0.5) / n); taper(g, curve([cx + Math.cos(a) * rx * 0.5, cy + Math.sin(a) * ry * 0.5], [cx + Math.cos(a) * rx * 0.9, cy + Math.sin(a) * ry * 0.9], [cx + Math.cos(a) * (rx + len * 0.4), cy + Math.sin(a) * (ry + len * 0.4)]), 1.4, hi); }
};

// ------------------------------------------------------------------ Ace punch (825×413)
export const acePunch = (g: Ctx, t: number) => {
  g.save(); g.lineJoin = "round"; g.lineCap = "round";
  const sky = g.createLinearGradient(0, 0, 0, 413); sky.addColorStop(0, "#82829c"); sky.addColorStop(0.6, "#9c9cb4"); sky.addColorStop(1, "#b4b4c6"); g.fillStyle = sky; g.fillRect(0, 0, 825, 413);
  for (let i = 0; i < 5; i++) { g.fillStyle = "rgba(255,255,255,0.05)"; g.beginPath(); g.ellipse(600 + i * 50, 60 + i * 30, 160, 30, -0.2, 0, Math.PI * 2); g.fill(); }
  // Akainu's coat sweeping out behind (white outside, blue-grey shadow, dark red lining), inked folds
  part(g, [[22, 244], [80, 222], [160, 204], [250, 196], [300, 226], [278, 290], [240, 350], [196, 413], [70, 413], [46, 320]], "#dcdee8", [[[[110, 300], [262, 250], [262, 320], [196, 413], [100, 413]], "#9ea0b6"], [[[22, 244], [80, 222], [60, 280], [46, 320]], "#b8bacc"]], 2);
  for (const [a, c, b] of [[[80, 240], [70, 300], [76, 380]], [[140, 222], [130, 290], [120, 360]], [[200, 212], [190, 260], [170, 330]]] as [P, P, P][]) crease(g, a, c, b, 1.4, "rgba(70,74,96,0.8)");
  part(g, [[128, 300], [190, 266], [236, 246], [270, 330], [236, 413], [120, 413]], "#6e1416", [[[[200, 330], [270, 330], [236, 413], [190, 413]], "#46090c"]], 2);
  part(g, [[628, 246], [680, 274], [700, 296], [690, 334], [612, 322]], "#585a6c", [], 2);
  // black magma smoke with curling red flames, slowly churning upward
  const smoke: P[] = [[0, 0], [336, 0], [348, 40], [340, 90], [322, 130], [300, 170], [262, 200], [200, 214], [150, 206], [100, 214], [60, 222], [0, 214]];
  part(g, smoke, "#120707", [], 0, INK, 6);
  for (let i = 0; i < 16; i++) { const x = 20 + rnd(i, 21) * 300, y = 20 + rnd(i, 22) * 180; const gl = g.createRadialGradient(x, y, 2, x, y, 40); gl.addColorStop(0, "rgba(200,40,16,0.35)"); gl.addColorStop(1, "rgba(200,40,16,0)"); g.fillStyle = gl; g.beginPath(); g.arc(x, y, 40, 0, Math.PI * 2); g.fill(); }
  const L: [number, number, number, number][] = [[30, 22, 26, -0.4], [96, 30, 30, 0.2], [170, 24, 22, -0.2], [240, 30, 24, 0.5], [306, 70, 18, 0.1], [60, 82, 28, 0.3], [140, 92, 24, -0.5], [222, 96, 30, 0.2], [290, 126, 20, -0.3], [30, 142, 22, 0.4], [100, 152, 28, -0.1], [180, 160, 24, 0.6], [250, 172, 18, -0.2], [70, 196, 16, 0.1], [150, 194, 14, -0.4], [318, 26, 14, 0.3], [118, 60, 14, 0.8], [200, 60, 16, -0.6], [264, 110, 12, 0.4], [16, 100, 14, 0.2]];
  L.forEach(([x, y, r, a], k) => magmaLick(g, x + Math.sin(t * 0.7 + k) * 3, y - ((t * 6 + k * 5) % 10), r, a, t, k));
  // ---- Akainu leaning in over Ace: white coat collar, flowered red shirt, shadowed scowling face, MARINE cap
  part(g, [[396, 0], [446, 0], [450, 40], [440, 110], [410, 124], [394, 60]], "#eceef4", [[[[424, 0], [446, 0], [450, 40], [440, 110], [424, 116]], "#b4b8cc"]], 1.8);
  crease(g, [410, 20], [404, 60], [414, 110], 1.4, "#7a7e96");
  part(g, [[380, 50], [412, 56], [410, 84], [404, 112], [384, 106]], "#981826", [[[[398, 56], [412, 56], [410, 84], [404, 112], [396, 110]], "#6a0c16"]], 1.6);
  for (let i = 0; i < 9; i++) { const fx = 386 + rnd(i, 1) * 20, fy = 62 + rnd(i, 2) * 44; for (let p = 0; p < 5; p++) { const a = (p / 5) * Math.PI * 2; dot(g, fx + Math.cos(a) * 2.4, fy + Math.sin(a) * 2.4, 1.6, "#f0a8b8"); } dot(g, fx, fy, 1.1, "#ffe08a"); }
  part(g, [[334, 42], [362, 44], [394, 46], [396, 70], [390, 92], [378, 112], [356, 120], [340, 104], [334, 76]], "#a87050", [[[[334, 42], [394, 46], [396, 66], [370, 74], [338, 70]], "#6a3c28"], [[[380, 80], [396, 70], [390, 92], [378, 112], [370, 112]], "#8a5638"]], 1.8);
  // heavy brow, eyes in shadow, nose, set jaw, sideburn
  taper(g, curve([340, 60], [352, 54], [366, 60]), 3, INK); taper(g, curve([372, 60], [384, 55], [394, 60]), 3, INK);
  line(g, [[346, 66], [360, 66]], 2.2, "#1a0e0a"); line(g, [[376, 66], [390, 66]], 2.2, "#1a0e0a"); dot(g, 356, 66, 1.4, "#e8d8c0"); dot(g, 384, 66, 1.4, "#e8d8c0");
  crease(g, [368, 70], [366, 84], [372, 90], 1.6, "#4a2414"); crease(g, [356, 102], [368, 100], [382, 102], 2, "#2a140c"); crease(g, [344, 78], [350, 92], [352, 106], 1.4, "#5a3020"); crease(g, [388, 84], [386, 96], [380, 106], 1.4, "#5a3020");
  part(g, [[332, 50], [338, 48], [340, 80], [334, 78]], "#1a1214", [], 0);
  // cap: white crown with fold shadows, green MARINE band, brim edge
  part(g, [[322, 34], [326, 14], [346, 2], [372, 0], [398, 4], [414, 18], [420, 40], [400, 48], [340, 50]], "#f2f4f8", [[[[384, 0], [408, 8], [420, 40], [396, 46]], "#c4c8d8"], [[[322, 34], [326, 14], [340, 30], [338, 48]], "#d4d8e4"]], 1.8);
  crease(g, [350, 6], [358, 14], [352, 22], 1.2, "#9aa0b4"); crease(g, [400, 8], [394, 18], [404, 22], 1.2, "#9aa0b4");
  part(g, [[336, 18], [372, 20], [406, 26], [404, 44], [370, 42], [338, 40]], "#2a8a76", [[[[336, 34], [404, 38], [404, 44], [338, 40]], "#1a6252"]], 1.6);
  g.save(); g.font = "900 13px 'Arial Black', sans-serif"; g.fillStyle = "#e8f6f0"; g.translate(371, 37); g.rotate(0.07); g.textAlign = "center"; g.fillText("MARINE", 0, 0); g.restore();
  line(g, [[334, 48], [372, 50], [404, 48]], 2.2, "#7a7e90");
  // ---- Ace: body wreathed in his own flames, gritting his teeth, shielding Luffy
  const sk = "#e0a47a", sks = "#b06a46", skd = "#8a4a30", skl = "#f4c8a0";
  const aceBody: P[] = [[300, 160], [352, 134], [420, 140], [482, 148], [522, 168], [548, 214], [566, 250], [500, 252], [490, 300], [440, 342], [300, 334], [286, 413], [236, 413], [246, 300], [256, 270], [238, 264], [270, 196]];
  const gl0 = g.createRadialGradient(420, 230, 40, 420, 230, 260); gl0.addColorStop(0, "rgba(255,238,150,0.45)"); gl0.addColorStop(1, "rgba(255,220,120,0)"); g.fillStyle = gl0; g.fillRect(150, 0, 550, 413);
  flameRim(g, aceBody, t, 36, 64);
  // shorts + belt (sash) + the ACE buckle
  part(g, [[300, 244], [400, 252], [482, 250], [492, 300], [442, 342], [370, 344], [300, 334], [270, 300]], "#1e1a22", [[[[400, 300], [492, 300], [442, 342], [400, 340]], "#0c0a10"]], 2);
  for (const [a, c, b] of [[[320, 270], [330, 300], [326, 330]], [[440, 270], [450, 300], [444, 336]]] as [P, P, P][]) crease(g, a, c, b, 1.4, "#4a4652");
  part(g, [[330, 240], [380, 246], [414, 250], [414, 266], [380, 262], [330, 256]], "#6a4022", [[[[330, 252], [414, 260], [414, 266], [330, 256]], "#4a2a14"]], 1.6);
  part(g, [[364, 260], [394, 261], [394, 280], [364, 279]], "#9a9ea8", [[[[380, 261], [394, 261], [394, 280], [380, 280]], "#6a6e7a"]], 1.4);
  g.save(); g.font = "900 9px 'Arial Black', sans-serif"; g.fillStyle = "#1a1214"; g.textAlign = "center"; g.fillText("ACE", 379, 275); g.restore();
  // his left leg folded down to the lower left
  part(g, [[250, 290], [292, 300], [290, 330], [286, 360], [272, 413], [236, 413], [242, 350]], sk, [[[[270, 300], [292, 300], [286, 360], [272, 413], [258, 413]], sks]], 2);
  crease(g, [256, 330], [262, 344], [258, 358], 1.2); for (let i = 0; i < 4; i++) crease(g, [248 + i * 5, 370 + i * 9], [252 + i * 5, 374 + i * 9], [256 + i * 5, 372 + i * 9], 0.9, "rgba(120,30,20,0.8)");
  // his right arm (viewer left): deltoid → bent elbow → fist low on the left
  part(g, [[300, 162], [316, 186], [320, 220], [296, 236], [276, 252], [262, 280], [242, 270], [250, 244], [262, 214], [282, 186]], sk, [[[[296, 200], [320, 220], [296, 236], [276, 252], [266, 250]], sks]], 2);
  crease(g, [282, 190], [292, 200], [300, 196], 1.1); crease(g, [262, 236], [270, 240], [280, 236], 1.1);
  part(g, [[236, 262], [258, 258], [270, 270], [266, 286], [244, 290], [232, 278]], sk, [[[[252, 276], [270, 270], [266, 286], [246, 290]], sks]], 1.8);
  for (let i = 0; i < 3; i++) crease(g, [240 + i * 7, 268], [242 + i * 7, 274], [240 + i * 7, 280], 1);
  // torso: shoulders, pecs, sternum, abs (the fist punches out of the middle)
  part(g, [[302, 168], [330, 148], [360, 138], [420, 146], [482, 150], [508, 160], [520, 176], [520, 212], [500, 242], [460, 256], [410, 258], [350, 252], [322, 224], [308, 196]], sk,
    [[[[440, 196], [520, 212], [500, 242], [460, 256], [430, 258]], sks], [[[302, 168], [330, 148], [336, 176], [316, 212], [308, 196]], sks], [[[360, 150], [400, 148], [404, 160], [366, 166]], skl]], 2);
  crease(g, [338, 180], [372, 196], [404, 186], 1.6); crease(g, [420, 186], [452, 198], [482, 186], 1.6); crease(g, [412, 160], [412, 180], [410, 194], 1.2);
  crease(g, [356, 212], [370, 218], [384, 216], 1.1); crease(g, [352, 230], [366, 236], [380, 234], 1.1); crease(g, [338, 160], [356, 156], [372, 158], 1, "rgba(120,60,30,0.7)");
  for (let i = 0; i < 7; i++) { const x = 340 + rnd(i, 31) * 150, y = 160 + rnd(i, 32) * 80; crease(g, [x, y], [x + 4, y + 2], [x + 8, y + 1], 0.9, "rgba(140,30,20,0.9)"); }
  // his left arm (viewer right) reaching down to Luffy, with the red-orange wristband
  part(g, [[496, 156], [514, 164], [530, 186], [538, 204], [550, 226], [568, 246], [560, 258], [540, 246], [524, 226], [510, 200], [498, 182]], sk, [[[[520, 200], [538, 204], [550, 226], [568, 246], [560, 258], [548, 250]], sks]], 2);
  part(g, [[522, 200], [540, 194], [548, 212], [530, 220]], "#c85a24", [[[[536, 204], [548, 212], [530, 220]], "#8a3414"]], 1.4); crease(g, [524, 206], [534, 202], [544, 204], 1, "#5a1a08");
  crease(g, [504, 172], [514, 180], [520, 178], 1);
  // Ace's head: black hair falling forward and to the right over his face; eyes squeezed shut, teeth clenched, freckles
  spikyHair(g, 452, 124, 34, 28, -3.0, 1.0, 16, 13, t, 7, "#141016", "#4a4458", 1);
  part(g, [[420, 132], [446, 124], [470, 126], [476, 150], [470, 166], [456, 180], [438, 176], [424, 160]], sk, [[[[460, 126], [476, 150], [470, 166], [456, 180], [460, 150]], sks]], 1.8);
  for (const [a, c, b] of [[[444, 112], [440, 140], [432, 162]], [[460, 112], [462, 136], [470, 156]], [[474, 116], [480, 140], [486, 168]], [[430, 116], [424, 132], [418, 148]]] as [P, P, P][]) { taper(g, curve(a, c, b, 10), 7, "#141016"); taper(g, curve(a, c, b, 10), 1.2, "#4a4458"); }
  taper(g, curve([430, 144], [438, 140], [446, 146]), 2.6, INK); taper(g, curve([452, 146], [460, 141], [468, 144]), 2.6, INK);
  crease(g, [434, 136], [440, 132], [446, 136], 1.4, "#5a2a18"); crease(g, [456, 136], [462, 133], [468, 138], 1.4, "#5a2a18");
  part(g, [[436, 160], [450, 156], [468, 154], [468, 166], [452, 170], [438, 170]], "#fbf8f0", [], 1.6); line(g, [[438, 164], [452, 162], [468, 160]], 1.1); for (let i = 0; i < 6; i++) line(g, [[440 + i * 5, 157], [440 + i * 5, 169]], 0.8, "#a0988a");
  for (let i = 0; i < 7; i++) dot(g, 438 + (i % 4) * 5, 148 + Math.floor(i / 4) * 3, 1.1, "#8a4a2c");
  crease(g, [430, 158], [434, 164], [438, 168], 1.2, "#7a3a20");
  // ---- the magma fist punching out through his chest, facing us, knuckles first (with a crown of flame)
  const fx = 441 + Math.sin(t * 3) * 1.2, fy = 232;
  const halo: P[] = []; for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2; halo.push([fx + Math.cos(a) * 46, fy + Math.sin(a) * 42]); }
  flameRim(g, halo, t + 2, 24, 30);
  const gl = g.createRadialGradient(fx, fy, 4, fx, fy, 80); gl.addColorStop(0, "rgba(255,244,180,0.95)"); gl.addColorStop(0.5, "rgba(255,220,100,0.5)"); gl.addColorStop(1, "rgba(255,200,60,0)"); g.fillStyle = gl; g.beginPath(); g.arc(fx, fy, 80, 0, Math.PI * 2); g.fill();
  part(g, [[fx - 38, fy - 18], [fx - 22, fy - 32], [fx + 4, fy - 34], [fx + 28, fy - 28], [fx + 38, fy - 6], [fx + 36, fy + 22], [fx + 20, fy + 32], [fx - 8, fy + 34], [fx - 30, fy + 26], [fx - 40, fy + 6]], "#c0260f", [[[[fx + 6, fy + 10], [fx + 38, fy - 6], [fx + 36, fy + 22], [fx + 20, fy + 32], [fx - 8, fy + 34]], "#6e1008"]], 2.2, "#2a0404");
  // four curled fingers (rolls with hot knuckle tops and dark crevices between), then the thumb across
  for (let k = 0; k < 4; k++) { const kx = fx - 24 + k * 16, ky = fy - 22 + Math.abs(k - 1.5) * 2.5;
    part(g, [[kx - 8, ky - 7], [kx, ky - 10], [kx + 8, ky - 7], [kx + 9, ky + 6], [kx + 8, ky + 18], [kx - 7, ky + 19], [kx - 9, ky + 6]], "#e24e1a", [[[[kx - 9, ky + 6], [kx + 9, ky + 6], [kx + 8, ky + 18], [kx - 7, ky + 19]], "#9a1e0c"]], 1.6, "#2a0404");
    const kg = g.createRadialGradient(kx, ky - 3, 0.5, kx, ky - 2, 7); kg.addColorStop(0, "#fff6b0"); kg.addColorStop(1, "rgba(255,170,40,0)"); g.fillStyle = kg; g.beginPath(); g.arc(kx, ky - 2, 7, 0, Math.PI * 2); g.fill(); line(g, [[kx + 8.5, ky - 4], [kx + 8.5, ky + 16]], 1.6, "#2a0404"); }
  part(g, [[fx - 36, fy + 2], [fx - 16, fy + 8], [fx + 6, fy + 14], [fx + 18, fy + 22], [fx + 4, fy + 28], [fx - 22, fy + 24], [fx - 36, fy + 16]], "#d23c16", [[[[fx - 30, fy + 18], [fx + 4, fy + 24], [fx + 4, fy + 28], [fx - 22, fy + 24]], "#8a160a"]], 1.6, "#2a0404");
  dot(g, fx - 18, fy + 12, 3.2, "#ffc848");
  for (let k = 0; k < 6; k++) { const u = (t * 1.2 + k / 6) % 1; dot(g, fx - 30 + k * 12, fy + 34 + u * 26, 2.6 * (1 - u) + 0.6, "#ff8a28"); }
  // ---- Luffy: face buried against Ace's arm, straw hat on his back, red fur-trimmed shorts
  part(g, [[404, 300], [430, 296], [452, 294], [462, 330], [436, 338], [414, 342]], "#f2efe8", [[[[404, 320], [462, 330], [436, 338], [414, 342]], "#c8c4bc"]], 1.6);
  for (let i = 0; i < 9; i++) crease(g, [408 + i * 6, 298], [406 + i * 6, 320], [410 + i * 6, 338], 0.9, "#a8a49c");
  part(g, [[420, 320], [452, 314], [482, 310], [494, 372], [468, 386], [440, 392]], "#b42022", [[[[460, 340], [494, 372], [468, 386], [440, 392]], "#741214"]], 2);
  crease(g, [440, 330], [456, 352], [452, 380], 1.2, "#5a0a0c");
  part(g, [[406, 330], [440, 340], [424, 380], [404, 413], [368, 413], [388, 372]], sk, [[[[420, 340], [440, 340], [424, 380], [404, 413], [392, 413]], sks]], 2);
  part(g, [[540, 282], [600, 290], [640, 300], [654, 350], [632, 390], [610, 413], [520, 413], [530, 330]], "#ecc62c", [[[[600, 330], [654, 350], [632, 390], [610, 413], [570, 413]], "#b88a10"]], 2);
  for (const [a, c, b] of [[[560, 300], [556, 350], [548, 400]], [[620, 310], [630, 350], [612, 400]]] as [P, P, P][]) crease(g, a, c, b, 1.2, "#8a6408");
  part(g, [[514, 288], [540, 280], [564, 276], [584, 298], [566, 314], [546, 322], [524, 306]], sk, [[[[548, 300], [584, 298], [566, 314], [546, 322]], sks]], 1.8);
  for (let i = 0; i < 4; i++) line(g, [[560 + i * 5, 280], [558 + i * 5, 294]], 0.9, skd);
  // straw hat on his back: woven crown + brim, red band
  g.save(); g.translate(586, 372); g.rotate(-0.25);
  part(g, [[-76, 2], [-64, -40], [-30, -58], [0, -60], [36, -56], [64, -42], [76, 0], [60, 38], [0, 52], [-58, 40]], "#e8c870", [[[[20, -54], [64, -42], [76, 0], [60, 38], [10, 50]], "#c29a40"]], 2);
  for (let i = 0; i < 12; i++) { const a = Math.PI * (0.1 + 0.8 * (i / 11)); crease(g, [Math.cos(a) * -60, -Math.sin(a) * 40], [Math.cos(a) * -50, -Math.sin(a) * 30], [Math.cos(a) * -40, -Math.sin(a) * 20], 0.8, "#a8843a"); }
  g.beginPath(); g.ellipse(0, -2, 64, 34, 0, 0.2, Math.PI - 0.2); g.lineWidth = 13; g.strokeStyle = INK; g.stroke(); g.lineWidth = 10; g.strokeStyle = "#b41e1e"; g.stroke(); g.restore();
  // Luffy's head: messy black hair, the back of his face pressed in
  spikyHair(g, 612, 262, 34, 30, -2.7, 0.9, 12, 26, t, 31, "#141016", "#3e3a4c", 1);
  part(g, [[566, 262], [584, 254], [598, 258], [604, 280], [596, 298], [580, 302], [568, 286]], sk, [[[[590, 258], [604, 280], [596, 298], [588, 300]], sks]], 1.6);
  crease(g, [576, 272], [582, 276], [586, 272], 1.2, "#5a2a18");
  // ash flecks + grey battle smoke rolling in front
  for (let i = 0; i < 14; i++) { const x = (rnd(i, 1) * 825 + t * 30) % 825, y = 40 + rnd(i, 2) * 320 - t * 10; g.save(); g.translate(x, y); g.rotate(t + i); g.fillStyle = i % 2 ? "#fff0b0" : "#ffcc60"; g.fillRect(-3, -1.2, 6, 2.4); g.restore(); }
  cloud(g, 40, 330, 90, t, "#8a9098", "#b8bcc4", 3, 8); cloud(g, 130, 404, 70, t, "#8a9098", "#b8bcc4", 9); cloud(g, 760, 360, 90, t, "#8a9098", "#b8bcc4", 17, 8); cloud(g, 660, 412, 60, t, "#8a9098", "#b8bcc4", 23);
  g.restore();
};

// ------------------------------------------------------------------ Luffy over Ace (500×250)
export const luffyAce = (g: Ctx, t: number) => {
  g.save(); g.lineJoin = "round"; g.lineCap = "round";
  const bg = g.createLinearGradient(0, 0, 500, 250); bg.addColorStop(0, "#f0f8fc"); bg.addColorStop(1, "#c4e0ee"); g.fillStyle = bg; g.fillRect(0, 0, 500, 250);
  for (let i = 0; i < 8; i++) { g.fillStyle = "rgba(120,170,200,0.12)"; g.beginPath(); g.ellipse(rnd(i, 40) * 500, rnd(i, 41) * 250, 40 + 40 * rnd(i, 42), 18, rnd(i, 43) * 3, 0, Math.PI * 2); g.fill(); }
  // the frozen, cracked sea: big translucent ice domes with rims and specular arcs
  for (const [x, y, r] of [[60, 70, 60], [170, 160, 70], [300, 110, 50], [330, 20, 40], [420, 70, 50], [440, 200, 55], [100, 220, 50], [250, 220, 50], [370, 180, 40], [230, 40, 36], [20, 160, 40]] as [number, number, number][]) {
    const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r); gr.addColorStop(0, "rgba(255,255,255,0.45)"); gr.addColorStop(0.7, "rgba(150,196,220,0.3)"); gr.addColorStop(1, "rgba(90,140,176,0.55)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.lineWidth = 1.2; g.strokeStyle = "rgba(80,130,164,0.55)"; g.stroke();
    g.beginPath(); g.arc(x, y, r * 0.82, Math.PI * 1.1, Math.PI * 1.5); g.lineWidth = r * 0.06; g.strokeStyle = "rgba(255,255,255,0.6)"; g.stroke();
    g.beginPath(); g.arc(x, y, r * 0.9, Math.PI * 0.1, Math.PI * 0.6); g.lineWidth = 1; g.strokeStyle = "rgba(60,110,150,0.45)"; g.stroke(); }
  const sk = "#dcaa84", sks = "#a87252", skd = "#7a4a34", sh = Math.sin(t * 40) * 0.8;
  g.save(); g.translate(sh, 0);
  // Luffy kneeling, head thrown back: red shorts (knees forward), fists on his knees
  part(g, [[150, 114], [176, 106], [204, 100], [236, 108], [254, 120], [270, 150], [262, 166], [232, 176], [210, 156], [192, 176], [168, 188], [150, 196], [142, 160]], "#b84a40", [[[[206, 150], [254, 120], [270, 150], [262, 166], [232, 176]], "#8a2e26"], [[[142, 160], [150, 196], [168, 188], [158, 160]], "#8a2e26"]], 1.6);
  for (const [a, c, b] of [[[176, 120], [182, 150], [176, 176]], [[226, 122], [236, 140], [250, 150]], [[200, 130], [208, 140], [206, 152]]] as [P, P, P][]) crease(g, a, c, b, 1.1, "#5a1610");
  // vest (open yellow vest, ragged) over the chest, with scrapes
  part(g, [[148, 72], [180, 62], [210, 58], [232, 74], [238, 100], [236, 122], [200, 128], [172, 126], [154, 124], [146, 96]], "#e4c24a", [[[[204, 92], [238, 100], [236, 122], [200, 128]], "#b48c28"], [[[146, 96], [154, 124], [164, 122], [158, 92]], "#b48c28"]], 1.6);
  part(g, [[184, 70], [204, 66], [210, 96], [196, 112], [184, 100]], sk, [[[[196, 70], [204, 66], [210, 96], [200, 110]], sks]], 1.2);
  for (let i = 0; i < 6; i++) crease(g, [160 + i * 12, 84 + rnd(i, 5) * 30], [163 + i * 12, 86 + rnd(i, 5) * 30], [166 + i * 12, 85 + rnd(i, 5) * 30], 0.9, "#7a3a20");
  // straw hat hanging on his back (seen from the side), red band
  g.save(); g.translate(166, 56); g.rotate(-0.55);
  part(g, [[-28, 2], [-22, -20], [-6, -27], [8, -26], [22, -20], [28, 0], [18, 18], [0, 22], [-18, 18]], "#dcbc62", [[[[4, -26], [22, -20], [28, 0], [18, 18], [4, 20]], "#b0903c"]], 1.4);
  for (let i = 0; i < 7; i++) crease(g, [-20 + i * 6, -18], [-21 + i * 6, -8], [-19 + i * 6, 2], 0.6, "#9a7a34");
  g.beginPath(); g.ellipse(0, -2, 22, 10, 0, 0.1, Math.PI - 0.1); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.lineWidth = 4.4; g.strokeStyle = "#b02020"; g.stroke(); g.restore();
  // arms: shoulders tensed, arms straight down to fists clenched on the knees
  part(g, [[150, 84], [164, 76], [174, 90], [178, 130], [176, 160], [170, 186], [156, 184], [158, 150], [154, 116]], sk, [[[[166, 100], [178, 130], [176, 160], [170, 186], [164, 186]], sks]], 1.6);
  part(g, [[220, 62], [236, 66], [248, 92], [262, 130], [266, 152], [252, 156], [240, 120], [228, 90]], sk, [[[[240, 90], [262, 130], [266, 152], [258, 154]], sks]], 1.6);
  crease(g, [160, 120], [166, 126], [172, 122], 1); crease(g, [238, 104], [244, 110], [250, 108], 1);
  for (const [x, y] of [[164, 182], [258, 152]] as P[]) { part(g, [[x - 10, y - 7], [x, y - 9], [x + 10, y - 7], [x + 11, y + 6], [x + 4, y + 10], [x - 8, y + 9]], sk, [[[[x, y + 2], [x + 11, y + 6], [x + 4, y + 10], [x - 8, y + 9]], sks]], 1.4);
    for (let i = 0; i < 3; i++) line(g, [[x - 6 + i * 5, y - 6], [x - 5 + i * 5, y + 2]], 0.8, skd); for (let i = 0; i < 5; i++) dot(g, x - 12 + i * 6, y - 10 + (i % 2) * 3, 3, "#f4f2ee", 0.8); }
  // head thrown back: spiky hair, eyes squeezed shut with streaming tears, wide screaming mouth
  spikyHair(g, 198, 40, 24, 20, -3.2, 0.1, 13, 18, t, 61, "#141016", "#3a3448", 2);
  const mo = 1 + 0.05 * Math.sin(t * 22);
  part(g, [[172, 36], [196, 28], [222, 30], [230, 60], [226, 84], [214, 100], [196, 106], [180, 96], [170, 66]], sk, [[[[216, 30], [222, 30], [230, 60], [226, 84], [214, 100], [212, 70]], sks]], 1.6);
  part(g, [[182, 62], [198, 56], [214, 54], [220, 74 * mo], [212, 94 * mo], [198, 100 * mo], [186, 92 * mo], [180, 76]], "#4a1018", [], 1.8);
  part(g, [[190, 80 * mo], [212, 76 * mo], [210, 92 * mo], [198, 98 * mo], [190, 92 * mo]], "#e07a8a", [[[[190, 88 * mo], [210, 86 * mo], [210, 92 * mo], [198, 98 * mo]], "#b8505e"]], 0);
  part(g, [[184, 62], [198, 57], [214, 55], [214, 61], [200, 64], [186, 68]], "#faf8f2", [], 0.8);
  for (let i = 0; i < 4; i++) line(g, [[188 + i * 7, 58], [188 + i * 7, 64]], 0.6, "#a8a49c");
  taper(g, curve([178, 46], [186, 50], [194, 50]), 2.2, INK); taper(g, curve([204, 46], [212, 42], [220, 40]), 2.2, INK);
  for (const [a, c, b] of [[[178, 42], [184, 38], [192, 42]], [[206, 40], [212, 36], [218, 36]], [[190, 54], [194, 58], [198, 56]]] as [P, P, P][]) crease(g, a, c, b, 1, "#7a4030");
  for (const [x0, y0] of [[186, 52], [214, 46]] as P[]) { taper(g, curve([x0, y0], [x0 - 4, y0 + 20], [x0 - 2, y0 + 42]), 2.4, "rgba(150,210,240,0.9)"); for (let i = 0; i < 2; i++) { const u = (t * 1.4 + i / 2) % 1; dot(g, x0 - 3 + u * 2, y0 + 6 + u * 40, 2.2 * (1 - u * 0.4), "rgba(170,220,250,0.95)"); } }
  dot(g, 182, 70, 1.4, "#7a4a30"); dot(g, 196, 32, 1.4, "#a85a40"); crease(g, [174, 60], [178, 70], [176, 80], 1, "#8a4a30");
  g.restore();
  // Ace lying face down: messy black hair, the scarred back with the burnt-through hole, arm stretched on the ice
  part(g, [[232, 196], [264, 186], [300, 186], [340, 194], [372, 206], [404, 218], [432, 228], [436, 240], [404, 238], [372, 238], [340, 250], [244, 250]], sk, [[[[300, 232], [372, 238], [340, 250], [280, 250]], sks], [[[232, 196], [264, 186], [270, 200], [244, 220]], sks]], 1.6);
  crease(g, [262, 200], [290, 212], [314, 214], 1.2, "#7a4430"); crease(g, [240, 230], [270, 234], [290, 246], 1.2, "#7a4430"); crease(g, [300, 196], [306, 220], [304, 248], 1.4, "#7a4430");
  part(g, [[350, 208], [384, 214], [420, 222], [440, 232], [452, 238], [446, 246], [420, 244], [400, 236], [362, 228]], sk, [[[[380, 228], [440, 238], [446, 246], [404, 238]], sks]], 1.4);
  for (let i = 0; i < 4; i++) line(g, [[436 + i * 4, 236], [446 + i * 4, 246]], 0.8, skd);
  const bh = g.createRadialGradient(296, 230, 2, 296, 230, 28); bh.addColorStop(0, "#0e0408"); bh.addColorStop(0.5, "#2a0e1a"); bh.addColorStop(0.8, "#5a2a44"); bh.addColorStop(1, "rgba(110,60,100,0)"); g.fillStyle = bh; g.beginPath(); g.ellipse(296, 230, 28, 21, 0.2, 0, Math.PI * 2); g.fill();
  for (let i = 0; i < 12; i++) { const a = rnd(i, 4) * Math.PI * 2; dot(g, 296 + Math.cos(a) * (22 + 6 * rnd(i, 6)), 230 + Math.sin(a) * (16 + 5 * rnd(i, 7)), 1.6 + 2.4 * rnd(i, 5), i % 3 ? "#3a1628" : "#6a3050"); }
  for (let i = 0; i < 14; i++) { const x = 248 + rnd(i, 8) * 180, y = 206 + rnd(i, 9) * 34; crease(g, [x, y], [x + 4, y + 2], [x + 8, y + 1], 0.9, "#8a3a2a"); }
  spikyHair(g, 238, 190, 24, 18, -3.6, 0.3, 13, 18, t, 81, "#141016", "#3a3448");
  // blue ash flecks drifting
  for (let i = 0; i < 18; i++) { const x = (rnd(i, 1) * 500 + t * 14 * (1 + rnd(i, 2))) % 500, y = (rnd(i, 3) * 250 + t * 8) % 250; g.save(); g.translate(x, y); g.rotate(t * 2 + i); g.fillStyle = "#1e3a6a"; g.fillRect(-2.5, -1, 5, 2); g.restore(); }
  g.restore();
};

// ------------------------------------------------------------------ Whitebeard's face (640×568), coloured-manga look
export const wbFace = (g: Ctx, t: number) => {
  g.save(); g.lineJoin = "round"; g.lineCap = "round";
  g.fillStyle = "#f6f2ea"; g.fillRect(0, 0, 640, 568);
  // ink-hatched storm clouds (scalloped tops, hatched undersides)
  const inkCloud = (x: number, y: number, r: number, seed: number) => { for (let i = 0; i < 7; i++) { const a = -Math.PI + rnd(seed + i, 1) * Math.PI, d = r * 0.6 * rnd(seed + i, 2), rr = r * (0.3 + 0.3 * rnd(seed + i, 3)), px = x + Math.cos(a) * d * 1.5 + Math.sin(t * 0.5 + i) * 3, py = y + Math.sin(a) * d * 0.6;
    g.beginPath(); g.arc(px, py, rr, Math.PI * 0.95, Math.PI * 2.05); g.fillStyle = "#ece8e2"; g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke();
    for (let k = 0; k < 9; k++) { const aa = Math.PI + (k + 1) * (Math.PI / 10); line(g, [[px + Math.cos(aa) * rr * 0.92, py + Math.sin(aa) * rr * 0.92], [px + Math.cos(aa) * rr * (0.5 + 0.2 * rnd(k, i)), py + Math.sin(aa) * rr * (0.5 + 0.2 * rnd(k, i))]], 1, "#4a4a4a"); } } };
  inkCloud(80, 80, 60, 1); inkCloud(170, 60, 50, 8); inkCloud(560, 130, 70, 15); inkCloud(540, 230, 60, 22); inkCloud(610, 290, 50, 29);
  for (let i = 0; i < 9; i++) line(g, [[10, 100 + i * 12], [200, 150 + i * 9]], 1.2, "#8a8a8a");
  for (let i = 0; i < 6; i++) dot(g, 260 + rnd(i, 50) * 120, 60 + rnd(i, 51) * 50, 2 + 2 * rnd(i, 52), INK);
  // ship rail lower left (wood planks)
  part(g, [[0, 240], [60, 232], [130, 290], [124, 330], [0, 400]], "#7a6a3a", [[[[0, 290], [112, 316], [0, 400]], "#4a3e1e"]], 2.4, INK, 2);
  for (let i = 0; i < 5; i++) line(g, [[0, 260 + i * 26], [100, 290 + i * 10]], 1.2, "#3a2e14");
  // Whitebeard's huge shoulders + chest (tan, hatched shadow)
  part(g, [[120, 262], [160, 230], [230, 220], [300, 240], [330, 290], [310, 568], [120, 568], [96, 400]], "#d8b48a", [[[[120, 262], [170, 270], [200, 568], [120, 568], [96, 400]], "#a88058"]], 2.6);
  for (let i = 0; i < 10; i++) line(g, [[130 + i * 8, 300], [124 + i * 8, 360]], 1, "rgba(60,40,20,0.6)");
  // head: black bandana on top, face below; burnt away on the magma side of the diagonal
  const melt = Math.min(1, t / 1.2);
  const head: P[] = [[176, 150], [196, 128], [230, 116], [262, 122], [282, 150], [284, 200], [270, 250], [240, 274], [200, 272], [170, 246], [160, 200]];
  part(g, head, "#e2c49a", [[[[160, 200], [184, 220], [206, 272], [170, 246]], "#b48a62"]], 2.6);
  part(g, [[166, 174], [178, 140], [210, 120], [250, 118], [278, 140], [284, 166], [250, 158], [210, 160]], "#141016", [], 2.4);
  for (let i = 0; i < 5; i++) crease(g, [190 + i * 16, 132], [192 + i * 16, 146], [190 + i * 16, 158], 1, "#4a4458");
  // brow + eye + nose (the visible left half of the face)
  taper(g, curve([182, 176], [200, 170], [218, 176]), 3.2, INK); line(g, [[188, 184], [212, 184]], 2.6, INK); dot(g, 204, 184, 2, "#fff");
  crease(g, [214, 188], [222, 208], [214, 218], 1.6, "#5a3a1a"); for (let i = 0; i < 6; i++) line(g, [[172, 190 + i * 6], [186, 188 + i * 6]], 1, "#9a7a5a");
  crease(g, [176, 230], [196, 244], [222, 240], 1.6, "#4a2a12");
  // the crescent moustache (pale blue-white, inked, shaded underside)
  const ms = Math.sin(t * 2) * 1.2;
  part(g, [[79, 179 + ms], [110, 214], [160, 246], [214, 250], [262, 228], [282, 212], [262, 222], [214, 238], [160, 234], [112, 206]], "#a8b6dc", [[[[112, 210], [160, 242], [214, 246], [262, 226], [214, 238], [160, 234]], "#7a8ab8"]], 2.6);
  for (let i = 0; i < 6; i++) crease(g, [100 + i * 28, 200 + i * 8], [110 + i * 28, 206 + i * 8], [118 + i * 28, 210 + i * 7], 0.9, "#5a6a9a");
  // burnt half: ragged diagonal (the owner's dashed line), seared dark red-black, glowing cracks, blood running down
  g.save(); g.beginPath(); sm(head, 4).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip();
  g.beginPath(); g.moveTo(207, 100); for (let i = 0; i <= 12; i++) { const u = i / 12; g.lineTo(207 + 60 * u + (i % 2 ? 6 : -4), 150 + 123 * u + (i % 2 ? -5 : 3)); } g.lineTo(330, 300); g.lineTo(330, 100); g.closePath(); g.clip();
  const bn = g.createLinearGradient(220, 130, 300, 260); bn.addColorStop(0, "#1a0606"); bn.addColorStop(0.5, "#5a0c0c"); bn.addColorStop(1, "#9a2410"); g.globalAlpha = melt; g.fillStyle = bn; g.fillRect(180, 100, 160, 200);
  for (let i = 0; i < 12; i++) dot(g, 226 + rnd(i, 1) * 56, 140 + rnd(i, 2) * 120, 3 + rnd(i, 3) * 6, rnd(i, 4) > 0.55 ? "#ff7a22" : "#2a0606");
  for (let i = 0; i < 5; i++) crease(g, [230 + i * 9, 150 + i * 20], [240 + i * 9, 160 + i * 20], [236 + i * 9, 176 + i * 20], 1.4, "#ffb040"); g.restore();
  for (let i = 0; i < 5; i++) { const u = (t * 0.7 + i * 0.2) % 1; line(g, [[208 + i * 7, 196 + i * 10], [206 + i * 7, 196 + i * 10 + u * 70]], 3 * (1 - u) + 1, "#7a0a0a"); }
  // bandana tail whipping up (ragged burnt edge)
  part(g, [[258, 124], [270, 110], [280, 84], [292, 72], [288, 96], [282, 120], [272, 140]], "#141016", [], 1.6, INK, 2);
  // Akainu's magma fist surging up from the lower right and splashing over the face
  const blob = (x: number, y: number, r: number, k: number) => { g.beginPath(); for (let i = 0; i <= 48; i++) { const a = (i / 48) * Math.PI * 2, rr = r * (1 + 0.07 * Math.sin(a * 4 + t * 3 + k)); i ? g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : g.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath();
    const gr = g.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r); gr.addColorStop(0, "#f8a842"); gr.addColorStop(0.45, "#cc4a1c"); gr.addColorStop(1, "#6a140a"); g.fillStyle = gr; g.fill(); g.lineWidth = 2; g.strokeStyle = "#2a0404"; g.stroke();
    g.beginPath(); g.arc(x - r * 0.3, y - r * 0.3, r * 0.35, Math.PI * 1.05, Math.PI * 1.6); g.lineWidth = r * 0.1; g.strokeStyle = "rgba(255,230,150,0.8)"; g.stroke(); };
  const blobs: [number, number, number][] = [[210, 480, 78], [290, 460, 74], [380, 500, 70], [250, 400, 60], [320, 380, 64], [380, 330, 52], [340, 300, 46], [400, 270, 42], [420, 230, 36], [436, 196, 28], [180, 540, 70], [300, 545, 70], [400, 560, 60]];
  blobs.forEach(([x, y, r], k) => blob(x + Math.sin(t * 1.5 + k) * 3, y + Math.cos(t * 1.2 + k) * 3, r, k));
  for (let k = 0; k < 18; k++) { const x = 230 + rnd(k, 1) * 200, y = 230 + rnd(k, 2) * 300; g.beginPath(); g.ellipse(x, y, 5 + 6 * rnd(k, 3), 2.4 + 3 * rnd(k, 4), rnd(k, 5) * 3, 0, Math.PI * 2); g.fillStyle = "#ffd070"; g.fill(); }
  // the clawed fingertips of the fist + bursting flame curls, droplets flying
  for (let k = 0; k < 5; k++) { const x = 428 + k * 8, y = 184 - Math.abs(k - 2) * 5; taper(g, curve([x, y + 26], [x + 2, y + 8], [x + 4 + Math.sin(t * 6 + k) * 2, y - 14]), 6.5, "#2a0404"); taper(g, curve([x, y + 26], [x + 2, y + 8], [x + 4 + Math.sin(t * 6 + k) * 2, y - 14]), 4.6, "#c83a1a"); }
  for (const [x, y, r] of [[400, 126, 10], [452, 160, 12], [470, 200, 10], [384, 170, 11]] as [number, number, number][]) { g.beginPath(); g.arc(x, y + Math.sin(t * 4 + x) * 3, r, 0, Math.PI * 2); g.fillStyle = "#f6a032"; g.fill(); g.lineWidth = 1.6; g.strokeStyle = "#5a1a06"; g.stroke(); dot(g, x - r * 0.3, y - r * 0.3, r * 0.3, "#fff0b0"); }
  for (let k = 0; k < 22; k++) { const u = (t * 0.6 + rnd(k, 1)) % 1, x = 220 + rnd(k, 2) * 220 + u * 40 * (rnd(k, 3) - 0.3), y = 160 - u * 120 + rnd(k, 4) * 40; dot(g, x, y, 1.6 + 3.4 * rnd(k, 5) * (1 - u), k % 3 ? "#1a1214" : "#e8762a"); }
  // Akainu, lower right: cap with blue band, coat sleeve driving the punch (hatched shadow)
  part(g, [[413, 313], [480, 300], [560, 290], [640, 330], [640, 470], [520, 450], [450, 420]], "#ece8e0", [[[[450, 400], [640, 420], [640, 470], [520, 450]], "#bcb8b0"]], 2.6);
  for (let i = 0; i < 12; i++) line(g, [[520 + i * 8, 350], [512 + i * 8, 410]], 1, "#7a7a8a");
  part(g, [[480, 330], [488, 306], [516, 293], [546, 298], [556, 322]], "#f2f2f4", [[[[530, 294], [546, 298], [556, 322], [530, 324]], "#c8c8d0"]], 2.2);
  part(g, [[482, 318], [554, 308], [556, 322], [484, 332]], "#5a7ab8", [], 1.4);
  for (let i = 0; i < 5; i++) dot(g, 494 + i * 13, 320 - i * 2, 2.2, "#f2f2f4");
  g.restore();
};

// ------------------------------------------------------------------ Punk Hazard (140×138): ice vs magma
export const punkHazard = (g: Ctx, t: number) => {
  g.save(); g.lineJoin = "round"; g.lineCap = "round";
  const sky = g.createLinearGradient(0, 0, 0, 60); sky.addColorStop(0, "#3e4656"); sky.addColorStop(1, "#7a8494"); g.fillStyle = sky; g.fillRect(0, 0, 140, 70);
  for (let i = 0; i < 6; i++) { g.fillStyle = "rgba(30,36,48,0.35)"; g.beginPath(); g.ellipse(30 + i * 18, 10 + rnd(i, 1) * 20, 20, 6, 0, 0, Math.PI * 2); g.fill(); }
  // frozen slope on the left (ice ridges, streaks), magma smoke billowing on the right
  fillShape(g, [[0, 4], [24, 18], [44, 32], [70, 58], [0, 58]], "#eef6fa", 0.5, [[[[0, 30], [30, 40], [50, 58], [0, 58]], "#c8dcea"]]);
  for (let i = 0; i < 9; i++) line(g, [[2 + i * 6, 12 + i * 5], [16 + i * 6, 24 + i * 5]], 0.5, "#9ab0c4");
  for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(10 + i * 12, 40); g.lineTo(14 + i * 12, 30 - rnd(i, 2) * 6); g.lineTo(18 + i * 12, 40); g.fillStyle = "#dff0fa"; g.fill(); g.lineWidth = 0.4; g.strokeStyle = "#7a9ab4"; g.stroke(); }
  for (let i = 0; i < 10; i++) { const x = 84 + rnd(i, 2) * 56, y = 6 + rnd(i, 3) * 40 - ((t * 3) % 6), r = 7 + rnd(i, 4) * 8; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); const sg = g.createLinearGradient(0, y - r, 0, y + r); sg.addColorStop(0, "#a08078"); sg.addColorStop(1, "#6a4a44"); g.fillStyle = sg; g.fill(); g.lineWidth = 0.8; g.strokeStyle = "#2a1418"; g.stroke(); }
  for (let i = 0; i < 7; i++) { const x = 102 + rnd(i, 5) * 38, y = 40 + rnd(i, 6) * 18; g.beginPath(); g.arc(x, y, 5 + 4 * rnd(i, 7) + Math.sin(t * 4 + i), 0, Math.PI * 2); g.fillStyle = i % 2 ? "#d8281a" : "#f0601c"; g.fill(); g.lineWidth = 0.5; g.strokeStyle = "#4a0806"; g.stroke(); dot(g, x - 1.5, y - 1.5, 1.6, "#ffc040"); }
  // tiny Aokiji on the ice ridge, white coat whipping
  line(g, [[38, 54], [40, 44]], 1.2, "#3a3a4a"); fillShape(g, [[36, 46], [44, 44], [46 + Math.sin(t * 6) * 2, 52], [34, 52]], "#e8e8f0", 0.4); dot(g, 40, 42, 1.6, "#1a1a2a");
  // horizon: frozen blue sea left, boiling red right, steam where they meet
  const sea = g.createLinearGradient(0, 0, 140, 0); sea.addColorStop(0, "#8ac8ec"); sea.addColorStop(0.45, "#e8f6ff"); sea.addColorStop(0.55, "#e86050"); sea.addColorStop(1, "#b01818"); g.fillStyle = sea; g.fillRect(0, 56, 140, 14);
  for (let i = 0; i < 6; i++) line(g, [[i * 12, 60 + (i % 2) * 4], [i * 12 + 8, 60 + (i % 2) * 4]], 0.4, "rgba(255,255,255,0.7)");
  // close-up halves: Aokiji lit blue on the left, Akainu lit red on the right
  const ice = g.createLinearGradient(0, 70, 0, 138); ice.addColorStop(0, "#d8ecf8"); ice.addColorStop(1, "#9ccae6"); g.fillStyle = ice; g.fillRect(0, 70, 70, 68);
  const lava = g.createLinearGradient(0, 70, 0, 138); lava.addColorStop(0, "#c03424"); lava.addColorStop(1, "#6a0c0c"); g.fillStyle = lava; g.fillRect(70, 70, 70, 68);
  // Aokiji: curly dark hair, blue-lit profile facing right (brow, nose, lips, chin), high collar
  for (let i = 0; i < 10; i++) { g.beginPath(); g.arc(4 + i * 5, 74 + Math.sin(i * 1.7) * 3, 5 + rnd(i, 9) * 2, 0, Math.PI * 2); g.fillStyle = "#0c1230"; g.fill(); }
  fillShape(g, sm([[0, 78], [12, 70], [30, 68], [48, 72], [50, 84], [38, 88], [20, 92], [0, 94]], 3), "#0e1430", 0.5);
  fillShape(g, sm([[34, 80], [46, 78], [50, 84], [52, 88], [56, 92], [52, 94], [53, 98], [50, 100], [48, 104], [40, 106], [34, 100]], 2), "#4a80d0", 0.5, [[[[34, 88], [44, 88], [44, 106], [34, 100]], "#2a4aa0"]]);
  line(g, [[44, 86], [50, 85]], 0.7, "#0a1030"); dot(g, 46, 88, 0.8, "#0a1030"); line(g, [[50, 98], [53, 98]], 0.6, "#1a2a60");
  fillShape(g, sm([[0, 98], [30, 102], [44, 112], [64, 116], [64, 138], [0, 138]], 2), "#3a70c8", 0.5, [[[[30, 112], [64, 116], [64, 138], [40, 138]], "#1e3a90"]]);
  for (let i = 0; i < 10; i++) line(g, [[2 + i * 3.6, 112 + i * 2], [8 + i * 3.6, 136]], 0.6, "rgba(230,245,255,0.7)");
  // Akainu: cap (red-lit), stern profile facing left, magma body bubbling
  fillShape(g, sm([[90, 78], [96, 72], [116, 70], [128, 76], [128, 86], [92, 86]], 2), "#d84a3a", 0.5, [[[[110, 70], [128, 76], [128, 86], [110, 86]], "#9a2018"]]);
  line(g, [[88, 86], [128, 86]], 1, "#5a0c08");
  fillShape(g, sm([[94, 86], [110, 86], [112, 104], [104, 112], [94, 108], [92, 100], [88, 96], [92, 92]], 2), "#c83a2a", 0.5, [[[[100, 86], [112, 86], [112, 104], [104, 112]], "#7a1410"]]);
  line(g, [[92, 90], [98, 90]], 0.8, "#3a0606"); line(g, [[92, 102], [96, 102]], 0.6, "#3a0606");
  fillShape(g, sm([[86, 112], [104, 108], [140, 112], [140, 138], [84, 138], [90, 124]], 2), "#a82a1a", 0.5, [[[[110, 112], [140, 112], [140, 138], [110, 138]], "#6a0e0a"]]);
  for (let i = 0; i < 6; i++) { const x = 100 + rnd(i, 8) * 40, y = 120 + rnd(i, 9) * 18; dot(g, x, y, 1.4 + Math.abs(Math.sin(t * 3 + i)) * 1.2, "#ffb040"); }
  for (let i = 0; i < 16; i++) { const u = (t * 0.5 + rnd(i, 10)) % 1, x = 62 + rnd(i, 11) * 18 + Math.sin(t + i) * 3, y = 138 - u * 80, r = 3 + 8 * u; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = `rgba(${236 - i * 2},${222 - i * 3},230,${0.55 * (1 - u)})`; g.fill(); }
  g.restore();
};
