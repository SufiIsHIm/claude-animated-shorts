// Our bean cast, drawn on a 2D canvas (later used as textures on flat cards in the 3D world).
// Style from analysis/railroad_breakdown.md: pure white heads ~half the body height, thick plum-black outline,
// dot eyes + eyebrows carry emotion, stick limbs with bent knees, identity from hat + one costume colour.
// Design space: 600 x 1000 units, soles at y = 975.

export const INK = "#22161f";
const WHITE = "#ffffff";
const MOUTH = "#5a1e28";
const TONGUE = "#e8707a";
type P = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;

export type Eyes = "dot" | "half" | "happy" | "closed" | "ring" | "wink" | "side" | "squint" | "o" | "x" | "spiral";
export type Mouth = "line" | "smile" | "grin" | "bigGrin" | "o" | "O" | "frown" | "teeth" | "wave" | "smirk";
export type Brows = "flat" | "up" | "angry" | "worried" | "raised1" | "none";
export type Face = { eyes: Eyes; mouth: Mouth; brows: Brows; sweat?: boolean; look?: number };

export const FACES: Record<string, Face> = {
  neutral: { eyes: "dot", mouth: "line", brows: "flat" },
  grin: { eyes: "happy", mouth: "bigGrin", brows: "up" },
  smug: { eyes: "half", mouth: "smirk", brows: "raised1", look: 0.6 },
  shock: { eyes: "ring", mouth: "O", brows: "up" },
  wink: { eyes: "wink", mouth: "grin", brows: "up" },
  blink: { eyes: "closed", mouth: "line", brows: "flat" },
  worried: { eyes: "dot", mouth: "wave", brows: "worried", sweat: true },
  angry: { eyes: "squint", mouth: "teeth", brows: "angry" },
  confident: { eyes: "dot", mouth: "grin", brows: "flat" },
  talk: { eyes: "dot", mouth: "o", brows: "up" },
  ko: { eyes: "x", mouth: "wave", brows: "none" },
  dazed: { eyes: "spiral", mouth: "wave", brows: "worried" },
};

export class Pen {
  g: CanvasRenderingContext2D;
  constructor(g: CanvasRenderingContext2D) { this.g = g; }
  path(pts: P[], close: boolean) {
    const g = this.g; g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    if (close) g.closePath();
  }
  shape(pts: P[], fill: string | null, ol = 14) {
    const g = this.g; this.path(pts, true);
    g.lineJoin = "round";
    if (ol) { g.lineWidth = ol; g.strokeStyle = INK; g.stroke(); }
    if (fill) { g.fillStyle = fill; g.fill(); }
  }
  ell(cx: number, cy: number, rx: number, ry: number, fill: string | null, ol = 14, a0 = 0, a1 = 360, rot = 0) {
    this.shape(ellPts(cx, cy, rx, ry, a0, a1, rot), fill, ol);
  }
  stroke(pts: P[], w: number, col = INK) {
    const g = this.g; g.lineCap = "round"; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = col; g.lineWidth = w; g.stroke();
  }
  arc(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, w: number, col = INK) {
    const pts: P[] = [];
    for (let i = 0; i <= 24; i++) { const a = rad(a0 + ((a1 - a0) * i) / 24); pts.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); }
    this.stroke(pts, w, col);
  }
  dot(x: number, y: number, r: number, col = INK) { const g = this.g; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = col; g.fill(); }
  clip(pts: P[], fn: () => void) { const g = this.g; g.save(); this.path(pts, true); g.clip(); fn(); g.restore(); }
  /** soft painted shadow crescent on the side away from the light (upper-left light) */
  crescent(pts: P[], col: string, alpha = 0.22) {
    this.clip(pts, () => {
      const g = this.g; let cx = 0, cy = 0, r = 0;
      pts.forEach(([x, y]) => { cx += x / pts.length; cy += y / pts.length; });
      pts.forEach(([x, y]) => (r = Math.max(r, Math.hypot(x - cx, y - cy))));
      const gr = g.createRadialGradient(cx - 0.35 * r, cy - 0.4 * r, 0.6 * r, cx - 0.35 * r, cy - 0.4 * r, 1.45 * r);
      gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, col);
      g.globalAlpha = alpha; g.fillStyle = gr; g.fillRect(cx - 2 * r, cy - 2 * r, 4 * r, 4 * r); g.globalAlpha = 1;
    });
  }
}

const ellPts = (cx: number, cy: number, rx: number, ry: number, a0 = 0, a1 = 360, rot = 0, n = 56): P[] => {
  const r = rad(rot), pts: P[] = [];
  for (let i = 0; i <= n; i++) {
    const a = rad(a0 + ((a1 - a0) * i) / n), x = rx * Math.cos(a), y = ry * Math.sin(a);
    pts.push([cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)]);
  }
  return pts;
};

/** bean head: slightly wider at the cheeks, flatter jaw */
const headPts = (cx: number, cy: number, R: number): P[] => {
  const pts: P[] = [];
  for (let i = 0; i < 72; i++) {
    const t = (i / 72) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), e = 2 / (s < 0 ? 2.0 : 2.4);
    pts.push([cx + R * Math.sign(c) * Math.abs(c) ** e * (1 + 0.03 * s), cy + R * 0.95 * Math.sign(s) * Math.abs(s) ** e]);
  }
  return pts;
};

// ---------------- face ----------------
export const drawFace = (p: Pen, cx: number, cy: number, R: number, f: Face, tilt = 0) => {
  const u = R / 50, look = (f.look ?? 0) * 4 * u, ey = cy - 2 * u, ex = 15 * u;
  for (const s of [-1, 1]) {
    const x = cx + s * ex + look;
    let kind = f.eyes;
    if (kind === "wink") kind = s < 0 ? "happy" : "dot";
    switch (kind) {
      case "dot": p.ell(x, ey, 4.2 * u, 6 * u, INK, 0); break;
      case "o": p.ell(x, ey, 7 * u, 7 * u, WHITE, 2.6 * u); p.dot(x, ey, 3 * u); break;
      case "side": p.ell(x, ey, 4.2 * u, 6 * u, INK, 0); break;
      case "half": p.ell(x + 1.5 * u, ey + u, 7.5 * u, 6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey + u], [x + 9 * u, ey + u]], 3.6 * u); break;
      case "squint": p.ell(x, ey + u, 7 * u, 3 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey + u], [x + 9 * u, ey + u]], 3.6 * u); break;
      case "happy": p.arc(x, ey + 4 * u, 8 * u, 6.5 * u, 200, 340, 3.8 * u); break;
      case "closed": p.stroke([[x - 8 * u, ey + u], [x + 8 * u, ey + u]], 3.6 * u); break;
      case "ring": p.ell(x, ey, 11 * u, 11 * u, WHITE, 3 * u); p.dot(x + look * 0.5, ey, 3.2 * u); break;
      case "x": p.stroke([[x - 7 * u, ey - 7 * u], [x + 7 * u, ey + 7 * u]], 3.8 * u); p.stroke([[x + 7 * u, ey - 7 * u], [x - 7 * u, ey + 7 * u]], 3.8 * u); break;
      case "spiral": { const sp: P[] = []; for (let k = 0; k < 40; k++) { const a = k * 0.45 * s, rr = k * 0.28 * u; sp.push([x + Math.cos(a) * rr, ey + Math.sin(a) * rr]); } p.stroke(sp, 2.6 * u); break; }
    }
    // brows
    const by = ey - 15 * u, bw = 4.4 * u;
    switch (f.brows) {
      case "flat": p.stroke([[x - 7 * u, by], [x + 7 * u, by]], bw); break;
      case "up": p.arc(x, by - 1 * u, 8 * u, 3 * u, 200, 340, bw); break;
      case "angry": p.stroke([[x - s * 8 * u, by + 5 * u * 1], [x + s * 7 * u, by - 3 * u]].map(([a, b]) => [a, b]) as P[], bw); break;
      case "worried": p.stroke([[x - s * 7 * u, by - 3 * u], [x + s * 8 * u, by + 3 * u]], bw); break;
      case "raised1": p.stroke(s > 0 ? [[x - 7 * u, by - 6 * u], [x + 7 * u, by - 8 * u]] : [[x - 7 * u, by + 1 * u], [x + 7 * u, by + 1 * u]], bw); break;
      case "none": break;
    }
  }
  const mx = cx + look * 0.6, my = cy + 20 * u, mw = 3.8 * u;
  switch (f.mouth) {
    case "line": p.stroke([[mx - 6 * u, my], [mx + 6 * u, my]], mw); break;
    case "smile": p.arc(mx, my - 4 * u, 9 * u, 5 * u, 20, 160, mw); break;
    case "smirk": p.arc(mx + 4 * u, my - 4 * u, 8 * u, 4 * u, 10, 140, mw); break;
    case "frown": p.arc(mx, my + 4 * u, 7 * u, 4 * u, 200, 340, mw); break;
    case "o": p.ell(mx, my, 4 * u, 5 * u, MOUTH, 2.6 * u); break;
    case "O": p.ell(mx, my + 2 * u, 8 * u, 10 * u, MOUTH, 3 * u); break;
    case "wave": { const s: P[] = []; for (let i = 0; i <= 12; i++) s.push([mx - 9 * u + i * 1.5 * u, my + 1.6 * u * Math.sin(i * 1.4)]); p.stroke(s, 3 * u); break; }
    case "teeth": {
      const box: P[] = [[mx - 12 * u, my - 5 * u], [mx + 12 * u, my - 5 * u], [mx + 11 * u, my + 5 * u], [mx - 11 * u, my + 5 * u]];
      p.shape(box, WHITE, 3 * u); p.stroke([[mx - 12 * u, my], [mx + 12 * u, my]], 1.6 * u);
      for (const j of [-1, 0, 1]) p.stroke([[mx + j * 6 * u, my - 5 * u], [mx + j * 6 * u, my + 5 * u]], 1.6 * u);
      break;
    }
    case "grin": case "bigGrin": {
      const big = f.mouth === "bigGrin", rx = (big ? 19 : 12) * u, ry = (big ? 13 : 8) * u, y0 = my - (big ? 5 : 2) * u;
      const d = ellPts(mx, y0, rx, ry, 0, 180);
      p.shape(d, MOUTH, 0);
      p.clip(d, () => { p.ell(mx, y0, rx, 3.6 * u, WHITE, 0); if (big) p.ell(mx + 3 * u, y0 + ry * 0.75, rx * 0.45, ry * 0.35, TONGUE, 0); });
      p.shape(d, null, 3 * u);
      break;
    }
  }
  if (f.sweat) p.shape(sweatPts(cx + 38 * u, cy - 22 * u, 6 * u), "#9fd8ff", 2.4 * u);
};
const sweatPts = (x: number, y: number, r: number): P[] => [[x, y - 2 * r], ...ellPts(x, y, r, r, -30, 210).slice(0)];

// ---------------- costumes ----------------
export type Who = "hero" | "doctor" | "enel" | "gear5";
export type Hand = "fist" | "open" | "point" | "thumb" | "grip";
/** sh: shoulder angle in degrees (0 = hanging down, 90 = straight out sideways, 180 = straight up);
 *  el: elbow bend added on top (same direction); reach 0..1 = punching toward the camera (foreshortened, bigger fist) */
export type Arm = { sh: number; el: number; hand?: Hand; reach?: number };
export type Arms = [Arm, Arm];
type Legacy = "down" | "wave" | "thumb" | "point" | "punch" | "hips";
type Pose = { face: Face; arm?: Legacy; arms?: Arms; blink?: boolean; bob?: number; noHat?: boolean };
const LEGACY: Record<Legacy, Arm> = {
  down: { sh: 12, el: 8, hand: "open" }, wave: { sh: 130, el: 35, hand: "open" }, thumb: { sh: 55, el: 85, hand: "thumb" },
  point: { sh: 150, el: 10, hand: "point" }, punch: { sh: 85, el: 0, hand: "fist" }, hips: { sh: 40, el: -95, hand: "fist" },
};
const legacyArm = (k: Legacy, side: number, who: string): Arm => (who === "enel" && side < 0 ? { sh: 32, el: -22, hand: "grip" } : LEGACY[k]);
const UPPER = 92, FORE = 92;
/** canvas direction for an angle measured from "down", mirrored per side */
const adir = (deg: number, side: number): P => [side * Math.sin(rad(deg)), Math.cos(rad(deg))];
const armGeo = (a: Arm, side: number, x0: number, y0: number) => {
  const reach = a.reach ?? 0, fs = 1 - 0.55 * reach;
  const d1 = adir(a.sh, side), d2 = adir(a.sh + a.el, side);
  const elbow: P = [x0 + d1[0] * UPPER * fs, y0 + d1[1] * UPPER * fs];
  const wrist: P = [elbow[0] + d2[0] * FORE * fs, elbow[1] + d2[1] * FORE * fs];
  // quadratic through the elbow: soft noodle bend
  const c: P = [2 * elbow[0] - (x0 + wrist[0]) / 2, 2 * elbow[1] - (y0 + wrist[1]) / 2];
  const path: P[] = [];
  for (let i = 0; i <= 14; i++) { const t = i / 14, u = 1 - t; path.push([u * u * x0 + 2 * u * t * c[0] + t * t * wrist[0], u * u * y0 + 2 * u * t * c[1] + t * t * wrist[1]]); }
  return { path, wrist, dir: d2 };
};
const drawHand = (p: Pen, w: P, d: P, hand: Hand, sc: number, side: number) => {
  const ang = Math.atan2(d[1], d[0]), deg = (ang * 180) / Math.PI;
  const at = (fwd: number, sideOff: number): P => [w[0] + d[0] * fwd - d[1] * sideOff, w[1] + d[1] * fwd + d[0] * sideOff];
  if (hand === "open") {
    const c = at(12 * sc, 0);
    p.ell(c[0], c[1], 21 * sc, 15 * sc, INK, 0, 0, 360, deg);
    const th = at(4 * sc, -side * 15 * sc);
    p.ell(th[0], th[1], 9 * sc, 6 * sc, INK, 0, 0, 360, deg - side * 50);
    return;
  }
  const c = at(6 * sc, 0);
  p.ell(c[0], c[1], 19 * sc, 17 * sc, INK, 0, 0, 360, deg);
  if (hand === "point") { const tip = at(44 * sc, -side * 4 * sc); p.stroke([at(14 * sc, -side * 4 * sc), tip], 10 * sc); }
  if (hand === "thumb") p.stroke([[c[0], c[1] - 6 * sc], [c[0] + side * 2 * sc, c[1] - 36 * sc]], 12 * sc);
};

const COL = {
  vest: "#d8343a", shorts: "#2f5fae", sandal: "#c9935a", straw: "#efc95a", strawDark: "#c99a32", band: "#d02c33", hair: "#1d1a22",
  coat: "#eef2f7", coatShade: "#b9c4d4", tie: "#3fa8a0", glass: "#bfe6ff",
  pants: "#e8892f", pantsShade: "#b9641c", sash: "#2c3f8f", gold: "#f0c03a", goldDark: "#b8861c", drum: "#c7363a", drumFace: "#f6ecd2", wrap: "#f4f1ea",
};

const shade = (c: string, k: number) => {
  const n = parseInt(c.slice(1), 16), f = (v: number) => Math.round(Math.min(255, v * k)).toString(16).padStart(2, "0");
  return `#${f((n >> 16) & 255)}${f((n >> 8) & 255)}${f(n & 255)}`;
};
/** three-comma tomoe swirl */
const tomoe = (p: Pen, x: number, y: number, r: number, rot: number) => {
  for (let k = 0; k < 3; k++) {
    const a = rot + (k * 2 * Math.PI) / 3, hx = x + Math.cos(a) * r * 0.45, hy = y + Math.sin(a) * r * 0.45;
    p.dot(hx, hy, r * 0.28);
    const tail: P[] = [];
    for (let i = 0; i <= 8; i++) { const t = i / 8, b = a + 1.6 * t; tail.push([x + Math.cos(b) * r * (0.45 + 0.35 * t), y + Math.sin(b) * r * (0.45 + 0.35 * t)]); }
    p.stroke(tail, r * 0.18 * 1.2);
  }
};
/** ring of drums worn on the back */
const drumRing = (p: Pen, x: number, y: number) => {
  const RR = 215;
  p.ell(x, y, RR, RR * 0.92, null, 22);
  p.g.save(); p.g.strokeStyle = COL.gold; p.g.lineWidth = 12; p.path(ellPts(x, y, RR, RR * 0.92), true); p.g.stroke(); p.g.restore();
  for (const deg of [-160, -120, -60, -20, 25, 155]) {
    const a = rad(deg), dx = x + Math.cos(a) * RR, dy = y + Math.sin(a) * RR * 0.92;
    p.ell(dx, dy + 10, 46, 38, shade(COL.drum, 0.75), 10);
    p.ell(dx, dy, 46, 38, COL.drum, 10);
    p.ell(dx, dy - 4, 34, 28, COL.drumFace, 8);
    tomoe(p, dx, dy - 4, 22, deg / 30);
  }
};
/** golden staff held vertically */
const staff = (p: Pen, x: number, y: number) => {
  p.stroke([[x, y - 330], [x, y + 300]], 22);
  p.stroke([[x, y - 330], [x, y + 300]], 12, COL.gold);
  p.stroke([[x - 3, y - 320], [x - 3, y + 290]], 3, "#fff3b0");
  // ornament on top
  p.ell(x, y - 352, 22, 22, COL.gold, 8);
  p.ell(x, y - 352, 9, 9, COL.goldDark, 0);
  for (const s of [-1, 1]) p.stroke([[x, y - 334], [x + s * 26, y - 372], [x + s * 14, y - 392]], 9, COL.goldDark);
};

export const drawChar = (p: Pen, who: Who, pose: Pose) => {
  const sole = 975, R = 132, bob = pose.bob ?? 0;
  const legH = 230, torsoH = 230, torsoW = 150;
  const hip = sole - legH + bob, chest = hip - torsoH, hc = chest - R * 0.82, cx = 300;
  const limbW = 15;
  if (who === "enel") drumRing(p, cx, chest + 30);
  // legs (bent "noodle" knees)
  for (const s of [-1, 1]) {
    const x = cx + s * 38;
    p.stroke([[x, hip - 10], [x + s * 14, hip + legH * 0.5], [x + s * 4, sole - 12]], limbW);
    // feet
    if (who === "hero" || who === "gear5") p.ell(x + s * 16, sole - 8, 34, 12, who === "gear5" ? "#f4f2fa" : COL.sandal, 8);
    else if (who === "enel") p.ell(x + s * 16, sole - 8, 30, 11, "#8a5a34", 8);
    else p.ell(x + s * 16, sole - 10, 32, 14, who === "doctor" ? "#3b3442" : "#2c2440", 8);
  }
  // torso (bean)
  const torso = ellPts(cx, chest + torsoH * 0.5, torsoW * 0.5, torsoH * 0.56);
  if (who === "hero" || who === "gear5") {
    const g5 = who === "gear5";
    p.clip(torso, () => {
      p.g.fillStyle = g5 ? "#f6f4fb" : COL.vest; p.g.fillRect(0, 0, 600, 1000);
      p.g.fillStyle = g5 ? "#e7e3f2" : COL.shorts; p.g.fillRect(0, chest + torsoH * 0.68, 600, 400);
      // open vest: white chest V
      p.shape([[cx - 26, chest - 20], [cx + 26, chest - 20], [cx + 14, chest + torsoH * 0.62], [cx - 14, chest + torsoH * 0.62]], WHITE, 0);
      p.stroke([[cx - 26, chest - 20], [cx - 14, chest + torsoH * 0.62]], 7); p.stroke([[cx + 26, chest - 20], [cx + 14, chest + torsoH * 0.62]], 7);
      p.stroke([[0, chest + torsoH * 0.68], [600, chest + torsoH * 0.68]], 7);
      // yellow sash
      p.g.fillStyle = g5 ? "#b9a8e6" : "#f2c230"; p.g.fillRect(0, chest + torsoH * 0.62, 600, 22);
    });
  } else if (who === "doctor") {
    p.clip(torso, () => {
      p.g.fillStyle = COL.coat; p.g.fillRect(0, 0, 600, 1000);
      p.shape([[cx - 22, chest - 20], [cx + 22, chest - 20], [cx, chest + 70]], "#7fb0e0", 0);
      p.shape([[cx - 7, chest + 4], [cx + 7, chest + 4], [cx + 9, chest + 90], [cx, chest + 104], [cx - 9, chest + 90]], COL.tie, 4);
      p.stroke([[cx - 22, chest - 20], [cx, chest + 70], [cx + 22, chest - 20]], 6);
      p.stroke([[cx, chest + 70], [cx, chest + torsoH + 30]], 5);
      // pocket + pen
      p.shape([[cx + 30, chest + 70], [cx + 62, chest + 70], [cx + 60, chest + 104], [cx + 32, chest + 104]], null, 5);
      p.stroke([[cx + 40, chest + 60], [cx + 40, chest + 80]], 6, "#d8343a");
    });
    p.crescent(torso, COL.coatShade, 0.6);
  } else {
    // baggy trousers ballooning over the upper legs (drawn under the torso)
    for (const s of [-1, 1]) {
      const leg = [[cx + s * 6, hip - 30], [cx + s * 78, hip - 20], [cx + s * 92, hip + 90], [cx + s * 70, hip + 150], [cx + s * 20, hip + 150], [cx + s * 8, hip + 60]] as P[];
      p.shape(leg, COL.pants, 12);
      p.stroke([[cx + s * 30, hip + 10], [cx + s * 44, hip + 120]], 5, COL.pantsShade);
    }
    // bare chest + trousers top + dark sash
    p.clip(torso, () => {
      p.g.fillStyle = WHITE; p.g.fillRect(0, 0, 600, 1000);
      p.arc(cx - 32, chest + 66, 30, 14, 20, 160, 5); p.arc(cx + 32, chest + 66, 30, 14, 20, 160, 5);
      p.stroke([[cx, chest + 120], [cx, chest + 140]], 4);
      p.g.fillStyle = COL.pants; p.g.fillRect(0, chest + torsoH * 0.7, 600, 400);
      p.g.fillStyle = COL.sash; p.g.fillRect(0, chest + torsoH * 0.66, 600, 30);
      p.stroke([[0, chest + torsoH * 0.66], [600, chest + torsoH * 0.66]], 6);
      p.stroke([[0, chest + torsoH * 0.66 + 30], [600, chest + torsoH * 0.66 + 30]], 6);
    });
  }
  if (who !== "doctor") p.crescent(torso, "#000", 0.28);
  p.shape(torso, null, 14);
  // arms: two-joint rig (shoulder angle + elbow bend), noodle curve, oriented hands.
  // Raised arms are drawn after the head so a hand lifted above the face stays visible.
  const arms: Arms = pose.arms ?? [legacyArm("down", -1, who), legacyArm(pose.arm ?? "down", 1, who)];
  const shY = chest + 26;
  const geo = arms.map((a, i) => armGeo(a, i ? 1 : -1, cx + (i ? 1 : -1) * torsoW * 0.42, shY));
  const raised = (a: Arm) => a.sh + a.el > 125 || (a.reach ?? 0) > 0.45; // raised or punching at the lens -> in front of the head
  const drawArm = (i: number) => {
    const a = arms[i], gm = geo[i];
    p.stroke(gm.path, limbW);
    if (who === "enel" && i === 0) staff(p, gm.wrist[0], gm.wrist[1]);
    drawHand(p, gm.wrist, gm.dir, a.hand ?? "fist", 1 + 2.2 * (a.reach ?? 0), i ? 1 : -1);
  };
  [0, 1].forEach((i) => { if (!raised(arms[i])) drawArm(i); });
  const lateArms = [0, 1].filter((i) => raised(arms[i]));
  // head
  const head = headPts(cx, hc, R);
  if (who === "enel") {
    // head-wrap tails flowing behind, then long earlobes with gold rings
    p.shape([[cx + 0.7 * R, hc - 0.55 * R], [cx + 1.45 * R, hc - 0.2 * R], [cx + 1.35 * R, hc + 0.05 * R], [cx + 0.8 * R, hc - 0.25 * R]], COL.wrap, 10);
    p.shape([[cx + 0.75 * R, hc - 0.45 * R], [cx + 1.25 * R, hc + 0.35 * R], [cx + 1.08 * R, hc + 0.45 * R], [cx + 0.7 * R, hc - 0.1 * R]], shade(COL.wrap, 0.9), 10);
  }
  if (who === "gear5") {
    // white flame hair licking upward and outward, plus a cloud scarf around the neck
    const fl: P[] = [];
    const n = 13;
    for (let i = 0; i <= n; i++) {
      const a = Math.PI * (1.05 + 0.9 * (i / n)), r = R * (i % 2 ? 1.0 : 1.75 + 0.25 * Math.sin(i * 2.3));
      fl.push([cx + Math.cos(a) * r * 1.05, hc + 0.1 * R + Math.sin(a) * r]);
    }
    p.shape(fl, "#ffffff", 12);
    p.crescent(fl, "#b8b0d8", 0.4); p.shape(fl, null, 12);
    for (const [dx, r] of [[-0.75, 0.38], [-0.3, 0.42], [0.2, 0.4], [0.7, 0.36]] as [number, number][]) p.ell(cx + dx * R, hc + 1.02 * R, r * R, r * R * 0.8, "#ffffff", 10);
  }
  p.shape(head, WHITE, 16);
  p.crescent(head, "#8a7f9a", 0.16);
  if (who === "hero") {
    // messy black hair: spiky fringe under the brim + side tufts
    const by = hc - 0.6 * R, spikes: P[] = [[cx - 0.98 * R, by - 4]];
    const n = 9;
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = cx - 0.98 * R + t * 1.96 * R;
      const side = Math.abs(t - 0.5) > 0.38;
      spikes.push([x, by + (side ? 0.8 : 0.3 + 0.06 * (i % 2)) * R]);
      if (i < n) spikes.push([x + 0.98 * R / n, by + 0.04 * R]);
    }
    spikes.push([cx + 0.98 * R, by - 4]);
    p.clip(head, () => p.shape(spikes, COL.hair, 0));
    p.shape(head, null, 16);
  }
  if (who === "enel") {
    // long earlobes hanging beside the jaw, gold rings at the ends
    for (const s of [-1, 1]) {
      const ex = cx + s * 0.97 * R;
      p.shape([[ex - s * 0.12 * R, hc - 0.15 * R], [ex + s * 0.14 * R, hc - 0.1 * R], [ex + s * 0.2 * R, hc + 0.5 * R], [ex + s * 0.1 * R, hc + 1.05 * R], [ex - s * 0.08 * R, hc + 1.0 * R], [ex - s * 0.12 * R, hc + 0.4 * R]], WHITE, 12);
      p.ell(ex + s * 0.03 * R, hc + 1.17 * R, 0.13 * R, 0.13 * R, null, 16);
      p.g.save(); p.g.strokeStyle = COL.gold; p.g.lineWidth = 7; p.path(ellPts(ex + s * 0.03 * R, hc + 1.17 * R, 0.13 * R, 0.13 * R), true); p.g.stroke(); p.g.restore();
    }
    // white head wrap covering the crown, with a fold line and knot
    const cap = headPts(cx, hc, R).filter(([, y]) => y < hc - 0.28 * R);
    cap.push([cx + 0.96 * R, hc - 0.2 * R], [cx - 0.96 * R, hc - 0.2 * R]);
    const capPts: P[] = cap.map(([x, y]) => [cx + (x - cx) * 1.04, hc + (y - hc) * 1.04 - 4]);
    p.shape(capPts, COL.wrap, 14);
    p.crescent(capPts, "#7d8aa6", 0.35);
    p.shape(capPts, null, 14);
    p.stroke([[cx - 0.6 * R, hc - 0.55 * R], [cx + 0.3 * R, hc - 0.75 * R]], 5, "#c9ccd6");
    p.ell(cx + 0.82 * R, hc - 0.42 * R, 0.16 * R, 0.13 * R, COL.wrap, 10);
  }
  drawFace(p, cx, hc + 8, R, pose.blink ? { ...pose.face, eyes: "closed" } : pose.face);
  const finishArms = () => lateArms.forEach(drawArm);
  if (who === "hero" || who === "gear5") {
    // scar under the character's left eye (viewer's right): curved line + stitches
    const u = R / 50, sx = cx + 17 * u, sy = hc + 8 + 6.5 * u;
    p.arc(sx, sy - 2 * u, 6 * u, 3 * u, 20, 160, 2.4 * u, "#a33a44");
    for (const t of [-0.45, 0.45]) p.stroke([[sx + t * 8 * u, sy - 0.5 * u], [sx + t * 8 * u + 0.4 * u, sy + 3 * u]], 1.6 * u, "#a33a44");
  }
  if (who === "hero" && !pose.noHat) {
    // straw hat: dome + wide brim + red band
    const brimY = hc - 0.62 * R;
    p.ell(cx, brimY, R * 1.42, R * 0.3, COL.straw, 14);
    const dome = ellPts(cx, brimY - 6, R * 0.82, R * 0.72, 180, 360);
    p.shape(dome, COL.straw, 14);
    p.clip(dome, () => { p.g.fillStyle = COL.band; p.g.fillRect(cx - R, brimY - 52, 2 * R, 44); });
    p.shape(dome, null, 14);
    // straw weave ticks
    for (let i = -5; i <= 5; i++) p.stroke([[cx + i * R * 0.24, brimY + 2], [cx + i * R * 0.24 + 10, brimY + 18]], 3, COL.strawDark);
  }
  if (who === "doctor") {
    // round glasses + grey hair tuft
    const u = R / 50, ey = hc + 6 - 2 * u;
    for (const s of [-1, 1]) p.ell(cx + s * 15 * u, ey, 12 * u, 11 * u, null, 3.2 * u);
    p.stroke([[cx - 3 * u, ey], [cx + 3 * u, ey]], 3 * u);
    p.shape([[cx - 40 * u, hc - 30 * u], [cx - 10 * u, hc - 49 * u], [cx + 20 * u, hc - 50 * u], [cx + 8 * u, hc - 38 * u]], "#9aa0ad", 6);
    // stethoscope
    p.arc(cx, chest + 36, 46, 50, 10, 170, 7, "#3a3a46");
    p.dot(cx + 40, chest + 92, 11, "#c0c4cc");
  }
  finishArms();
};
