// Our bean cast, drawn on a 2D canvas (later used as textures on flat cards in the 3D world).
// Style from analysis/railroad_breakdown.md: pure white heads ~half the body height, thick plum-black outline,
// dot eyes + eyebrows carry emotion, stick limbs with bent knees, identity from hat + one costume colour.
// Design space: 600 x 1000 units, soles at y = 975.

import { chibiFace, fromFace, FP } from "./chibi";
export const INK = "#22161f";
const WHITE = "#ffffff";
const MOUTH = "#5a1e28";
const TONGUE = "#e8707a";
type P = [number, number];
const rad = (d: number) => (d * Math.PI) / 180;

export type Eyes = "dot" | "half" | "happy" | "closed" | "ring" | "wink" | "side" | "squint" | "o" | "x" | "spiral" | "red";
export type Mouth = "line" | "smile" | "grin" | "bigGrin" | "o" | "O" | "frown" | "teeth" | "wave" | "smirk" | "toothy";
export type Brows = "flat" | "up" | "angry" | "worried" | "raised1" | "none";
export type Face = { __name?: string; eyes: Eyes; mouth: Mouth; brows: Brows; sweat?: boolean; look?: number; pupil?: number };

export const FACES: Record<string, Face> = {
  neutral: { __name: "neutral", eyes: "dot", mouth: "line", brows: "flat" },
  grin: { __name: "grin", eyes: "happy", mouth: "bigGrin", brows: "up" },
  smug: { __name: "smug", eyes: "half", mouth: "smirk", brows: "raised1", look: 0.6 },
  shock: { __name: "shock", eyes: "ring", mouth: "O", brows: "up" },
  wink: { __name: "wink", eyes: "wink", mouth: "grin", brows: "up" },
  blink: { __name: "blink", eyes: "closed", mouth: "line", brows: "flat" },
  worried: { __name: "worried", eyes: "dot", mouth: "wave", brows: "worried", sweat: true },
  angry: { __name: "angry", eyes: "squint", mouth: "teeth", brows: "angry" },
  confident: { __name: "confident", eyes: "dot", mouth: "grin", brows: "flat" },
  talk: { __name: "talk", eyes: "dot", mouth: "o", brows: "up" },
  ko: { __name: "ko", eyes: "x", mouth: "wave", brows: "none" },
  g5: { __name: "g5", eyes: "red", mouth: "toothy", brows: "none" },
  dazed: { __name: "dazed", eyes: "spiral", mouth: "wave", brows: "worried" },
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
/** reference-style eye: white sclera, outline, pupil with highlight, upper lid; lid 0 open .. 1 shut */
const realEye = (p: Pen, x: number, ey: number, u: number, look: number, lid: number, pupil = 1) => {
  const rx = 8.5 * u, ry = 10 * u, px = x + look * 0.55, py = ey + 1.5 * u;
  p.ell(x, ey, rx, ry, WHITE, 0);
  p.clip(ellPts(x, ey, rx, ry), () => {
    p.ell(px, py, 5.6 * u * pupil, 6.4 * u * pupil, INK, 0);
    p.dot(px + 1.8 * u, py - 2.4 * u, 1.7 * u, WHITE);
    if (lid > 0) p.ell(x, ey - ry, rx * 1.3, ry * 2 * lid, SKIN_LID, 0);
  });
  p.ell(x, ey, rx, ry, null, 2.4 * u);
  const ly = ey - ry + 2 * ry * lid;
  p.arc(x, lid > 0 ? ly : ey, rx + 0.5 * u, lid > 0 ? 1.5 * u : ry, lid > 0 ? 180 : 200, lid > 0 ? 360 : 340, 3.6 * u);
};
let SKIN_LID = "#ffd9b8";
export const drawFace = (p: Pen, cx: number, cy: number, R: number, f: Face, tilt = 0) => {
  const u = R / 50, look = (f.look ?? 0) * 4 * u, ey = cy - 2 * u, ex = 15 * u;
  for (const s of [-1, 1]) {
    const x = cx + s * ex + look;
    let kind = f.eyes;
    if (kind === "wink") kind = s < 0 ? "happy" : "dot";
    switch (kind) {
      case "dot": case "side": realEye(p, x, ey, u, look, 0, f.pupil); break;
      case "half": realEye(p, x, ey, u, look, 0.5, f.pupil); break;
      case "squint": realEye(p, x, ey, u, look, 0.7, f.pupil); break;
      case "o": p.ell(x, ey, 7 * u, 7 * u, WHITE, 2.6 * u); p.dot(x, ey, 3 * u); break;
      case "happy": p.arc(x, ey + 4 * u, 8 * u, 6.5 * u, 200, 340, 3.8 * u); break;
      case "closed": p.stroke([[x - 8 * u, ey + u], [x + 8 * u, ey + u]], 3.6 * u); break;
      case "ring": p.ell(x, ey, 11 * u, 12 * u, WHITE, 2.6 * u); p.dot(x + look * 0.5, ey, 2.4 * u); break;
      case "red": p.ell(x, ey, 10 * u, 9 * u, WHITE, 3 * u); p.ell(x + look * 0.4, ey + u, 6 * u, 6 * u, "#d23a4a", 0); p.dot(x + look * 0.4, ey + u, 2.6 * u); break;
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
  p.arc(cx + look * 0.8 + 2 * u, cy + 8 * u, 3 * u, 3.2 * u, -40, 120, 2.4 * u); // nose
  const mx = cx + look * 0.6, my = cy + 22 * u, mw = 3.6 * u;
  switch (f.mouth) {
    case "line": p.stroke([[mx - 6 * u, my], [mx + 6 * u, my]], mw); break;
    case "smile": p.arc(mx, my - 4 * u, 9 * u, 5 * u, 20, 160, mw); break;
    case "smirk": p.arc(mx + 4 * u, my - 4 * u, 8 * u, 4 * u, 10, 140, mw); break;
    case "frown": p.arc(mx, my + 4 * u, 7 * u, 4 * u, 200, 340, mw); break;
    case "o": p.ell(mx, my, 4 * u, 5 * u, MOUTH, 2.6 * u); break;
    case "O": p.ell(mx, my + 2 * u, 8 * u, 10 * u, MOUTH, 3 * u); break;
    case "wave": { const s: P[] = []; for (let i = 0; i <= 12; i++) s.push([mx - 9 * u + i * 1.5 * u, my + 1.6 * u * Math.sin(i * 1.4)]); p.stroke(s, 3 * u); break; }
    case "toothy": {
      const half = 26 * u, top = my - 10 * u, bot = my + 8 * u, mouthPts: P[] = [];
      for (let i = 0; i <= 20; i++) { const t = i / 20; mouthPts.push([mx - half + 2 * half * t, top + 3 * u * Math.sin(Math.PI * t)]); }
      for (let i = 20; i >= 0; i--) { const t = i / 20; mouthPts.push([mx - half + 2 * half * t, bot + 7 * u * Math.sin(Math.PI * t)]); }
      p.shape(mouthPts, WHITE, 3.2 * u);
      p.stroke([[mx - half + 2 * u, my - 0.5 * u], [mx + half - 2 * u, my - 0.5 * u]], 1.8 * u);
      for (let k = -3; k <= 3; k++) { p.stroke([[mx + k * 7 * u, top + 2 * u], [mx + k * 7 * u, my - 0.5 * u]], 1.4 * u); p.stroke([[mx + k * 7 * u + 3 * u, my], [mx + k * 7 * u + 3 * u, bot + 4 * u]], 1.4 * u); }
      break;
    }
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
export type Who = "hero" | "doctor" | "enel" | "gear5" | "chopper";
export type Hand = "fist" | "open" | "point" | "thumb" | "grip";
/** sh: shoulder angle in degrees (0 = hanging down, 90 = straight out sideways, 180 = straight up);
 *  el: elbow bend added on top (same direction); reach 0..1 = punching toward the camera (foreshortened, bigger fist) */
export type Arm = { sh: number; el: number; hand?: Hand; reach?: number };
export type Arms = [Arm, Arm];
type Legacy = "down" | "wave" | "thumb" | "point" | "punch" | "hips";
type Pose = { face: Face; arm?: Legacy; arms?: Arms; blink?: boolean; bob?: number; noHat?: boolean; skipArms?: boolean; handFill?: string; hideArm?: number; t?: number; fp?: FP };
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
/** white cartoon hands with an ink outline: knuckles, finger creases and a thumb (oriented along the forearm d) */
export const drawHand = (p: Pen, w: P, d: P, hand: Hand, sc: number, side: number, fill = WHITE) => {
  const WHITE_ = fill;
  const ang = Math.atan2(d[1], d[0]), deg = (ang * 180) / Math.PI, ol = 5 * Math.min(sc, 2.2);
  const at = (fwd: number, sideOff: number): P => [w[0] + d[0] * fwd - d[1] * sideOff, w[1] + d[1] * fwd + d[0] * sideOff];
  const capsule = (a0: P, a1: P, r: number) => { p.stroke([a0, a1], 2 * r + 2 * ol); p.stroke([a0, a1], 2 * r, WHITE_); };
  if (hand === "open") {
    const c = at(14 * sc, 0);
    for (const k of [-1.5, -0.5, 0.5, 1.5]) capsule(at(18 * sc, k * 7 * sc), at((30 - Math.abs(k) * 3) * sc, k * 9 * sc), 3.6 * sc);
    capsule(at(8 * sc, -side * 12 * sc), at(18 * sc, -side * 22 * sc), 4 * sc);
    p.ell(c[0], c[1], 17 * sc, 15 * sc, WHITE_, ol, 0, 360, deg);
    for (const k of [-1.5, -0.5, 0.5, 1.5]) capsule(at(18 * sc, k * 7 * sc), at((30 - Math.abs(k) * 3) * sc, k * 9 * sc), 3.6 * sc);
    return;
  }
  const c = at(8 * sc, 0);
  p.ell(c[0], c[1], 20 * sc, 18 * sc, WHITE_, ol, 0, 360, deg);
  // knuckle bumps across the front + finger creases
  for (const k of [-1.5, -0.5, 0.5, 1.5]) {
    const q = at(22 * sc, k * 8.5 * sc);
    p.ell(q[0], q[1], 5.2 * sc, 4.6 * sc, WHITE_, ol * 0.8, 0, 360, deg);
    if (k < 1.5) { const e0 = at(12 * sc, (k + 0.5) * 8.5 * sc), e1 = at(25 * sc, (k + 0.5) * 8.5 * sc); p.stroke([e0, e1], ol * 0.55); }
  }
  if (hand === "point") capsule(at(20 * sc, -side * 6 * sc), at(50 * sc, -side * 7 * sc), 4.4 * sc);
  if (hand === "thumb") capsule([c[0], c[1] - 4 * sc], [c[0] + side * 3 * sc, c[1] - 34 * sc], 5 * sc);
  else { const t0 = at(4 * sc, -side * 14 * sc), t1 = at(16 * sc, -side * 4 * sc); capsule(t0, t1, 4.4 * sc); }
};

const COL = {
  vest: "#d8343a", shorts: "#2f5fae", sandal: "#c9935a", straw: "#efc95a", strawDark: "#c99a32", band: "#d02c33", hair: "#1d1a22",
  sole: "#d6b26a", soleDark: "#a5823e", strap: "#3a3540", cuff: "#f4f6fb",
  g5shirt: "#e4e9f3", g5shorts: "#d7dbe7", g5sash: "#6a3a9c", g5sashDark: "#4c2675", g5eye: "#d23a4a",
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

/** iconic straw sandal: woven sole, white foot with toes, dark thong strap */
const sandal = (p: Pen, x: number, y: number, s: number) => {
  p.ell(x, y - 6, 42, 13, COL.sole, 7);
  for (let k = -3; k <= 3; k++) p.stroke([[x + k * 10 - 4, y - 14], [x + k * 10 + 4, y + 2]], 2.5, COL.soleDark);
  p.ell(x + s * 4, y - 15, 32, 11, WHITE, 6);
  for (let k = 0; k < 4; k++) p.ell(x + s * (24 + k * 0) + s * 2, y - 22 + k * 5, 5, 4, WHITE, 3);
  p.stroke([[x + s * 18, y - 18], [x - s * 6, y - 24], [x - s * 22, y - 10]], 6, COL.strap);
  p.stroke([[x + s * 18, y - 18], [x + s * 6, y - 6]], 6, COL.strap);
};
/** fluffy rolled cuff: a row of soft white bumps */
const fluff = (p: Pen, x: number, y: number, w: number, h: number) => {
  const pts: P[] = [];
  for (let i = 0; i <= 20; i++) { const t = i / 20, a = Math.PI * 2 * t; pts.push([x + Math.cos(a) * w * (1 + 0.06 * Math.sin(t * 40)), y + Math.sin(a) * h * (1 + 0.15 * Math.sin(t * 40))]); }
  p.shape(pts, COL.cuff, 7);
  for (let k = -2; k <= 2; k++) p.arc(x + k * w * 0.35, y, 6, 4, 200, 340, 2.5, "#c9cfdc");
};
/** tapered flowing white strand (hair / cloud wisp) along a cubic through pts, ending in a spiral curl. side = curl direction */
const flow = (p: Pen, pts: P[], w0: number, w1: number, side: number, curl = true) => {
  const [a, b, c, d] = pts.length === 4 ? pts : [pts[0], pts[1], pts[2], pts[pts.length - 1]];
  const n = 28, C: P[] = [];
  for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; C.push([u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]); }
  const L: P[] = [], Rr: P[] = [];
  C.forEach(([x, y], i) => { const q0 = C[Math.max(0, i - 1)], q1 = C[Math.min(n, i + 1)], dx = q1[0] - q0[0], dy = q1[1] - q0[1], l = Math.hypot(dx, dy) || 1, t = i / n;
    const w = (w0 * (1 - t) ** 0.8 + w1 * t) / 2 * (1 + 0.12 * Math.sin(t * 9)); L.push([x - (dy / l) * w, y + (dx / l) * w]); Rr.push([x + (dy / l) * w, y - (dx / l) * w]); });
  const tip = C[n], dirv = [C[n][0] - C[n - 2][0], C[n][1] - C[n - 2][1]], dl = Math.hypot(dirv[0], dirv[1]) || 1, cr = w1 * 1.2;
  const cc: P = [tip[0] - (dirv[1] / dl) * cr * side, tip[1] + (dirv[0] / dl) * cr * side];
  const outline: P[] = [...L, ...Rr.reverse()];
  p.shape(outline, "#ffffff", 9);
  if (curl) { p.ell(cc[0], cc[1], cr * 1.15, cr * 1.15, "#ffffff", 8); p.shape(outline, "#ffffff", 0); }
  p.g.save(); p.g.globalAlpha = 0.45; p.stroke(C.map(([x, y], i) => { const t = i / n; return [x + side * w0 * 0.18 * (1 - t), y + w0 * 0.12 * (1 - t)] as P; }), Math.max(3, w0 * 0.16), "#a99fd0"); p.g.restore();
  if (curl) swirl(p, cc[0], cc[1], cr * 0.95);
};
/** soft white mass behind Gear 5's strands so the hair reads as one big volume */
const cloudMass = (p: Pen, x: number, y: number, R: number) => {
  const pts: P[] = [];
  for (let i = 0; i < 26; i++) { const a = Math.PI * (0.9 + 1.2 * (i / 25)), r = R * (1.25 + 0.12 * Math.sin(i * 2.3)); pts.push([x + Math.cos(a) * r * 1.05, y + Math.sin(a) * r * 0.95 + R * 0.35]); }
  p.shape(pts, "#ffffff", 0); p.crescent(pts, "#b4aad6", 0.35);
};
/** curl mark used on Gear 5's hair and clouds */
const swirl = (p: Pen, x: number, y: number, r: number) => {
  const sp: P[] = [];
  for (let k = 0; k <= 30; k++) { const a = k * 0.32, rr = r * (1 - k / 34); sp.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); }
  p.stroke(sp, Math.max(3, r * 0.14), "#5b4f86");
};
/** puffy cartoon cloud made of overlapping bumps, with swirls; up=true makes it rise like flames */
const cloud = (p: Pen, x: number, y: number, r: number, seed: number, up = false) => {
  const bumps: [number, number, number][] = [];
  const n = up ? 11 : 6;
  for (let i = 0; i < n; i++) {
    const a = up ? Math.PI * (0.95 + 1.1 * (i / (n - 1))) : (i / n) * Math.PI * 2;
    const rr = up ? r * (0.55 + 0.45 * Math.abs(Math.sin(i * 1.7 + seed))) : r * 0.55;
    bumps.push([x + Math.cos(a) * r * (up ? 0.85 : 0.55), y + Math.sin(a) * r * (up ? 0.95 : 0.4) - (up ? r * 0.15 : 0), rr * (up ? 0.62 : 0.7)]);
  }
  bumps.push([x, y, r * (up ? 0.85 : 0.6)]);
  for (const [bx, by, br] of bumps) p.ell(bx, by, br, br, null, 14);           // outline pass
  for (const [bx, by, br] of bumps) p.ell(bx, by, br - 1, br - 1, "#ffffff", 0); // fill pass (hides inner outlines)
  p.g.save(); p.g.globalAlpha = 0.28; for (const [bx, by, br] of bumps) p.ell(bx + br * 0.25, by + br * 0.3, br * 0.6, br * 0.5, "#b4aed2", 0); p.g.restore();
  for (const [bx, by, br] of bumps.filter((_, i) => i % (up ? 3 : 2) === 1)) swirl(p, bx, by, br * 0.45);
};
/** detailed straw hat: frayed woven brim with underside shade, rounded crown, red band with highlight, weave texture */
export const strawHat = (p: Pen, cx: number, brimY: number, R: number) => {
  const brim: P[] = [];
  for (let i = 0; i < 90; i++) {
    const a = (i / 90) * Math.PI * 2, j = 1 + 0.035 * Math.sin(i * 7.3) + 0.025 * Math.sin(i * 13.1);
    brim.push([cx + Math.cos(a) * R * 1.45 * j, brimY + Math.sin(a) * R * 0.32 * j]);
  }
  p.shape(brim, COL.straw, 14);
  p.clip(brim, () => {
    p.ell(cx, brimY + R * 0.12, R * 1.5, R * 0.24, "#c9963a", 0);                      // underside shade
    for (let k = -14; k <= 14; k++) p.stroke([[cx + k * R * 0.1, brimY - R * 0.4], [cx + k * R * 0.1 + R * 0.08, brimY + R * 0.4]], 2, COL.strawDark);
    for (let k = -3; k <= 3; k++) p.arc(cx, brimY, R * (1.45 - 0.09 * Math.abs(k)), R * 0.32 * (1 - 0.08 * Math.abs(k)), 0, 360, 1.6, "#d9ac4c");
  });
  for (let i = 0; i < 90; i += 3) { const [bx, by] = brim[i]; p.stroke([[bx, by], [cx + (bx - cx) * 1.03, brimY + (by - brimY) * 1.12]], 2.5, COL.strawDark); } // frayed straw ends
  p.shape(brim, null, 14);
  const dome: P[] = [];
  for (let i = 0; i <= 40; i++) { const t = i / 40, a = Math.PI + t * Math.PI; dome.push([cx + Math.cos(a) * R * 0.84 * (1 - 0.06 * Math.sin(t * Math.PI)), brimY - 6 + Math.sin(a) * R * 0.74 * (1 + 0.04 * Math.sin(t * Math.PI * 2))]); }
  p.shape(dome, COL.straw, 14);
  p.clip(dome, () => {
    for (let k = 0; k < 9; k++) p.arc(cx, brimY - 6, R * 0.84 * (1 - k * 0.1), R * 0.74 * (1 - k * 0.1), 180, 360, 1.8, COL.strawDark);
    for (let k = -6; k <= 6; k++) p.stroke([[cx + k * R * 0.13, brimY - R * 0.8], [cx + k * R * 0.13 - R * 0.06, brimY]], 1.6, "#d9ac4c");
    p.g.fillStyle = COL.band; p.g.fillRect(cx - R, brimY - R * 0.36, 2 * R, R * 0.3);
    p.g.fillStyle = "#a81f27"; p.g.fillRect(cx - R, brimY - R * 0.1, 2 * R, R * 0.05);
    p.g.fillStyle = "rgba(255,255,255,0.25)"; p.g.fillRect(cx - R, brimY - R * 0.34, 2 * R, R * 0.05);
    p.ell(cx - R * 0.35, brimY - R * 0.55, R * 0.22, R * 0.1, "rgba(255,246,200,0.6)", 0, 0, 360, -20); // shine
  });
  p.shape(dome, null, 14);
};

const SKINS: Record<Who, string> = { hero: "#ffd2a8", doctor: "#ffe0c4", enel: "#ffe6cf", gear5: "#ffd2a8", chopper: "#e3b77a" };
const SLEEVE: Partial<Record<Who, string>> = { doctor: "#eef2f7" };
const LEGCOL: Partial<Record<Who, string>> = { doctor: "#3d4256" };
/** outlined coloured limb (ink rim + fill + soft shade line) */
const limb = (p: Pen, pts: P[], w: number, col: string) => {
  p.stroke(pts, w + 9); p.stroke(pts, w, col);
  p.g.save(); p.g.globalAlpha = 0.25; p.stroke(pts.map(([x, y]) => [x + w * 0.22, y + w * 0.1] as P), w * 0.35, "#5a2a3a"); p.g.restore();
};
export const drawChar = (p: Pen, who: Who, pose: Pose) => {
  if (who === "chopper") { drawChopper(p, pose); return; }
  const skin = SKINS[who]; SKIN_LID = skin;
  const sole = 975, R = 132, bob = pose.bob ?? 0;
  const legH = 230, torsoH = 230, torsoW = 150;
  const hip = sole - legH + bob, chest = hip - torsoH, hc = chest - R * 0.82, cx = 300;
  const limbW = 15;
  if (who === "enel") drumRing(p, cx, chest + 30);
  // legs (bent "noodle" knees)
  for (const s of [-1, 1]) {
    const x = cx + s * 38;
    limb(p, [[x, hip - 10], [x + s * 14, hip + legH * 0.5], [x + s * 4, sole - 12]], limbW + 3, LEGCOL[who] ?? skin);
    // feet
    if (who === "hero" || who === "gear5") sandal(p, x + s * 14, sole, s);
    else if (who === "enel") p.ell(x + s * 16, sole - 8, 30, 11, "#8a5a34", 8);
    else p.ell(x + s * 16, sole - 10, 32, 14, who === "doctor" ? "#3b3442" : "#2c2440", 8);
  }
  if (who === "hero" || who === "gear5") {
    const col = who === "gear5" ? COL.g5shorts : COL.shorts;
    for (const s of [-1, 1]) {
      const top = hip - 40, bot = hip + 62, x0 = cx + s * 8, x1 = cx + s * 76;
      p.shape([[x0, top], [x1, top], [x1 + s * 10, bot], [x0 - s * 2, bot]], col, 12);
      p.stroke([[cx + s * 42, top + 20], [cx + s * 46, bot - 10]], 4, shade(col, 0.75));
      fluff(p, (x0 + x1) / 2 + s * 4, bot + 4, Math.abs(x1 - x0) / 2 + 12, 14);
    }
  }
  // torso (bean)
  const torso = ellPts(cx, chest + torsoH * 0.5, torsoW * 0.5, torsoH * 0.56);
  if (who === "hero" || who === "gear5") {
    const g5 = who === "gear5";
    p.clip(torso, () => {
      p.g.fillStyle = g5 ? COL.g5shirt : COL.vest; p.g.fillRect(0, 0, 600, 1000);
      p.g.fillStyle = g5 ? COL.g5shorts : COL.shorts; p.g.fillRect(0, chest + torsoH * 0.68, 600, 400);
      // open vest: white chest V
      const op = g5 ? 1.6 : 1;
      p.shape([[cx - 24 * op, chest - 20], [cx + 24 * op, chest - 20], [cx + 40 * op, chest + torsoH * 0.62], [cx - 40 * op, chest + torsoH * 0.62]], SKINS.hero, 0);
      if (g5) { p.stroke([[cx - 30, chest + 40], [cx + 30, chest + 110]], 5, "#c0505a"); p.stroke([[cx + 30, chest + 40], [cx - 30, chest + 110]], 5, "#c0505a");
        p.arc(cx - 22, chest + 30, 22, 10, 20, 160, 3, "#c98a6a"); p.arc(cx + 22, chest + 30, 22, 10, 20, 160, 3, "#c98a6a"); }
      p.stroke([[cx - 24 * op, chest - 20], [cx - 40 * op, chest + torsoH * 0.62]], 7); p.stroke([[cx + 24 * op, chest - 20], [cx + 40 * op, chest + torsoH * 0.62]], 7);
      p.stroke([[0, chest + torsoH * 0.68], [600, chest + torsoH * 0.68]], 7);
      // sash: yellow (Luffy) / purple (Gear 5)
      p.g.fillStyle = g5 ? COL.g5sash : "#f2c230"; p.g.fillRect(0, chest + torsoH * 0.6, 600, g5 ? 30 : 22);
      if (!g5) for (const yb of [chest + 30, chest + 70]) p.ell(cx - 44, yb, 7, 7, "#f2c230", 3);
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
  if (who === "gear5") {
    const y0 = chest + torsoH * 0.62;
    p.shape([[cx + 50, y0], [cx + 78, y0 + 8], [cx + 104, y0 + 120], [cx + 96, y0 + 210], [cx + 70, y0 + 200], [cx + 74, y0 + 110], [cx + 46, y0 + 30]], COL.g5sash, 10);
    p.stroke([[cx + 66, y0 + 30], [cx + 86, y0 + 180]], 4, COL.g5sashDark);
  }
  // arms: two-joint rig (shoulder angle + elbow bend), noodle curve, oriented hands.
  // Raised arms are drawn after the head so a hand lifted above the face stays visible.
  const arms: Arms = pose.arms ?? [legacyArm("down", -1, who), legacyArm(pose.arm ?? "down", 1, who)];
  const shY = chest + 26;
  const geo = arms.map((a, i) => armGeo(a, i ? 1 : -1, cx + (i ? 1 : -1) * torsoW * 0.42, shY));
  const raised = (a: Arm) => a.sh + a.el > 125 || (a.reach ?? 0) > 0.45; // raised or punching at the lens -> in front of the head
  const drawArm = (i: number) => {
    const a = arms[i], gm = geo[i];
    limb(p, gm.path, limbW + 3, SLEEVE[who] ?? skin);
    if (who === "enel" && i === 0) staff(p, gm.wrist[0], gm.wrist[1]);
    drawHand(p, gm.wrist, gm.dir, a.hand ?? "fist", 1 + 2.2 * (a.reach ?? 0), i ? 1 : -1, pose.handFill ?? skin);
  };
  const showArm = (i: number) => !pose.skipArms && pose.hideArm !== i;
  [0, 1].forEach((i) => { if (showArm(i) && !raised(arms[i])) drawArm(i); });
  const lateArms = [0, 1].filter((i) => showArm(i) && raised(arms[i]));
  // head
  const head = headPts(cx, hc, R);
  if (who === "enel") {
    // head-wrap tails flowing behind, then long earlobes with gold rings
    p.shape([[cx + 0.7 * R, hc - 0.55 * R], [cx + 1.45 * R, hc - 0.2 * R], [cx + 1.35 * R, hc + 0.05 * R], [cx + 0.8 * R, hc - 0.25 * R]], COL.wrap, 10);
    p.shape([[cx + 0.75 * R, hc - 0.45 * R], [cx + 1.25 * R, hc + 0.35 * R], [cx + 1.08 * R, hc + 0.45 * R], [cx + 0.7 * R, hc - 0.1 * R]], shade(COL.wrap, 0.9), 10);
  }
  if (who === "gear5") {
    const T = pose.t ?? 0;
    strawHat(p, cx + 0.15 * R, hc + 0.05 * R, R * 0.95);                 // hat hanging on his back
    // big wavy hair: thick strands sweeping up and back, overlapping, each ending in a curl
    cloudMass(p, cx, hc - 0.5 * R, R * 1.1);
    const strands: [number, number, number, number][] = [
      [-168, 0.85, 0.62, 0], [-150, 1.05, 0.7, 1], [-132, 1.2, 0.74, 2], [-114, 1.3, 0.78, 3], [-97, 1.32, 0.8, 4], [-80, 1.3, 0.78, 5], [-89, 1.45, 0.85, 13],
      [-63, 1.2, 0.74, 6], [-46, 1.05, 0.7, 7], [-28, 0.88, 0.62, 8], [-122, 0.8, 0.6, 9], [-75, 0.82, 0.6, 10], [-12, 0.62, 0.5, 11], [-182, 0.62, 0.5, 12]];
    for (const [deg, len, wid, k] of strands) {
      const a0 = (deg * Math.PI) / 180, sw = 0.08 * Math.sin(T * 3.2 + k * 0.9), dir = Math.cos(a0) >= 0 ? 1 : -1;
      const P0: P = [cx + Math.cos(a0) * 0.55 * R, hc + Math.sin(a0) * 0.55 * R - 0.2 * R];
      const at = (u: number, wave: number): P => { const a = a0 + dir * Math.abs(Math.cos(a0)) * (0.45 * u) + sw * u + wave * Math.abs(Math.cos(a0) * 1.4 + 0.3); return [cx + Math.cos(a) * (0.55 + len * u) * R, hc + Math.sin(a) * (0.55 + len * u) * R - 0.2 * R - 0.35 * R * u]; };
      flow(p, [P0, at(0.4, -0.22 * dir), at(0.75, 0.2 * dir), at(1, 0.05 * dir)], wid * R, 0.16 * R, dir, true);
    }
    // cloud scarf wisps around the neck, trailing outward with curls
    for (const [sd, ph] of [[-1, 0], [1, 1.3]] as [number, number][]) {
      const wv = 0.08 * R * Math.sin(T * 3 + ph);
      flow(p, [[cx + sd * 0.25 * R, hc + 1.0 * R], [cx + sd * 1.05 * R, hc + 1.15 * R], [cx + sd * 1.25 * R + wv, hc + 0.55 * R], [cx + sd * 1.05 * R, hc + 0.05 * R]], 0.55 * R, 0.16 * R, -sd, true);
      flow(p, [[cx + sd * 0.6 * R, hc + 1.1 * R], [cx + sd * 1.5 * R, hc + 1.2 * R], [cx + sd * 1.65 * R + wv, hc + 0.6 * R], [cx + sd * 1.45 * R, hc + 0.2 * R]], 0.4 * R, 0.13 * R, sd, true);
    }
  }
  p.shape(head, skin, 16);
  p.clip(head, () => {                                  // cel shadow on the jaw side + soft cheek warmth
    p.g.save(); p.g.translate(R * 0.16, R * 0.2); p.shape(headPts(cx, hc, R), null, 0); p.g.restore();
    const gr = p.g.createRadialGradient(cx - R * 0.35, hc - R * 0.4, R * 0.2, cx, hc, R * 1.25);
    gr.addColorStop(0, "rgba(255,255,255,0.28)"); gr.addColorStop(0.55, "rgba(255,255,255,0)"); gr.addColorStop(1, "rgba(150,70,80,0.30)");
    p.g.fillStyle = gr; p.g.fillRect(cx - 2 * R, hc - 2 * R, 4 * R, 4 * R);
  });
  p.shape(head, null, 16);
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
    if (pose.noHat) {
      // no hat: full messy black hair over the crown, spikes sticking out past the head outline
      const crown: P[] = [];
      const n2 = 15;
      for (let i = 0; i <= n2; i++) {
        const a = Math.PI * (1.02 + 0.96 * (i / n2)), r = R * (i % 2 ? 1.02 : 1.2 + 0.08 * Math.sin(i * 2.1));
        crown.push([cx + Math.cos(a) * r, hc + Math.sin(a) * r * 0.95]);
      }
      crown.push([cx + 0.98 * R, hc - 0.15 * R]);
      for (let i = 8; i >= 0; i--) { const t = i / 8, x = cx - 0.98 * R + t * 1.96 * R; crown.push([x, hc - (0.42 + 0.1 * (i % 2)) * R]); }
      crown.push([cx - 0.98 * R, hc - 0.15 * R]);
      p.shape(crown, COL.hair, 14);
      p.g.save(); p.g.globalAlpha = 0.35; p.arc(cx - 0.25 * R, hc - 0.8 * R, 0.35 * R, 0.12 * R, 200, 330, 6, "#6a6a8a"); p.g.restore(); // hair shine
    }
  }
  if (who === "gear5") {
    const T = pose.t ?? 0;
    for (const [x0, x1, len, k] of [[-0.75, -0.95, 0.55, 0], [-0.4, -0.55, 0.7, 1], [-0.05, -0.1, 0.62, 2], [0.3, 0.45, 0.68, 3], [0.65, 0.95, 0.55, 4]] as [number, number, number, number][]) {
      const w = 0.04 * Math.sin(T * 3 + k);
      flow(p, [[cx + x0 * R, hc - 0.95 * R], [cx + (x0 + 0.1) * R, hc - 0.7 * R], [cx + (x1 + w) * R, hc - (0.95 - len) * R], [cx + (x1 + 0.12) * R, hc - (0.95 - len - 0.12) * R]], 0.24 * R, 0.07 * R, x1 < 0 ? -1 : 1, true);
    }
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
  if (who === "hero") {
    const fp = pose.fp ?? fromFace(pose.face);
    chibiFace(p, cx, hc + 10, R, pose.blink ? { ...fp, open: 0, happy: 0 } : fp, { eyeGap: 20, eyeY: 0, mouthY: 24 });
  } else drawFace(p, cx, hc + 8, R, pose.blink ? { ...pose.face, eyes: "closed" } : pose.face);
  if (who === "gear5") for (const sd of [-1, 1]) flow(p, [[cx + sd * 0.12 * R, hc - 0.12 * R], [cx + sd * 0.3 * R, hc - 0.3 * R], [cx + sd * 0.48 * R, hc - 0.26 * R], [cx + sd * 0.5 * R, hc - 0.38 * R]], 0.1 * R, 0.035 * R, sd, true);
  const finishArms = () => lateArms.forEach(drawArm);
  if (who === "hero" || who === "gear5") {
    // scar under the character's left eye (viewer's right): curved line + stitches
    const u = R / 50, sx = cx + (who === "hero" ? 21 : 17) * u, sy = hc + (who === "hero" ? 24 : 14.5) * u;
    p.arc(sx, sy - 2 * u, 6 * u, 3 * u, 20, 160, 2.4 * u, "#a33a44");
    for (const t of [-0.45, 0.45]) p.stroke([[sx + t * 8 * u, sy - 0.5 * u], [sx + t * 8 * u + 0.4 * u, sy + 3 * u]], 1.6 * u, "#a33a44");
  }
  if (who === "hero" && !pose.noHat) {
    strawHat(p, cx, hc - 0.62 * R, R);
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


// ======================= TONY TONY CHOPPER =======================
const CH = { fur: "#e3b77a", furD: "#c08a52", hat: "#4cc3e6", hatD: "#2a93bd", pink: "#ec7a86", pinkD: "#c4505e", antler: "#9a6440", antlerD: "#6e4226",
  hoof: "#5e5a66", hoofD: "#3e3a46", shirtY: "#f2c434", shirtW: "#fbf7ee", shorts: "#ec7a3e", shortsD: "#c45a24", pack: "#3e6fc4", packD: "#2a4e92", band: "#efe2c4" };
const antler = (p: Pen, x: number, y: number, s: number, bandage: boolean) => {
  const g = p.g; g.save(); g.translate(x, y); g.scale(s, 1);
  const tine = (pts: P[], w: number) => { p.stroke(pts, w + 12); p.stroke(pts, w, CH.antler); g.save(); g.globalAlpha = 0.35; p.stroke(pts.map(([a, b]) => [a + w * 0.2, b + w * 0.15] as P), w * 0.35, CH.antlerD); g.restore(); };
  tine([[0, 0], [110, 6], [205, -34]], 36);                        // main beam out sideways from the hat
  tine([[205, -34], [238, -112], [212, -182]], 32);                 // outer tine curling up
  tine([[160, -14], [168, -94], [142, -146]], 28);                  // middle tine
  tine([[110, 2], [112, -58], [92, -96]], 24);                      // inner tine
  if (bandage) { g.save(); g.translate(40, -12); g.rotate(-0.3); p.shape([[-22, -20], [22, -20], [22, 20], [-22, 20]], CH.band, 6); for (const [dx, dy] of [[-8, -6], [6, -6], [-8, 8], [6, 8], [-1, 1]]) p.dot(dx, dy, 2.4, "#9a8a6a"); g.restore(); }
  g.restore();
};
const hoofHand = (p: Pen, w: P, d: P, sc: number) => {
  const g = p.g, ang = Math.atan2(d[1], d[0]);
  g.save(); g.translate(w[0], w[1]); g.rotate(ang); g.scale(sc, sc);
  p.ell(10, 0, 17, 15, CH.fur, 6);
  p.shape([[14, -16], [36, -14], [42, 0], [36, 14], [14, 16]], CH.hoof, 6);
  p.stroke([[26, -2], [40, -1]], 3, CH.hoofD);
  g.restore();
};
const drawChopper = (p: Pen, pose: Pose) => {
  const g = p.g, cx = 300, sole = 975, bob = pose.bob ?? 0, T = pose.t ?? 0;
  const hipY = 860 + bob, chestY = 690 + bob, faceY = 600 + bob, R = 118;
  // backpack behind the body
  p.shape([[cx - 104, chestY + 4], [cx + 104, chestY + 4], [cx + 110, hipY - 30], [cx - 110, hipY - 30]], CH.pack, 10);
  p.crescent([[cx - 104, chestY + 4], [cx + 104, chestY + 4], [cx + 110, hipY - 30], [cx - 110, hipY - 30]], "#000", 0.3);
  // hat ear-flaps hanging down (behind the face), right one with the buckle
  for (const sd of [-1, 1]) {
    const sw = Math.sin(T * 2 + sd) * 6;
    const flap: P[] = [[cx + sd * 150, faceY - 70], [cx + sd * 205, faceY - 40], [cx + sd * 200 + sw, faceY + 90], [cx + sd * 175 + sw, faceY + 170], [cx + sd * 140 + sw, faceY + 150], [cx + sd * 140, faceY + 20]];
    p.shape(flap, CH.hat, 10); p.crescent(flap, CH.hatD, 0.4); p.shape(flap, null, 10);
    if (sd > 0) { p.shape([[cx + 150 + sw, faceY + 160], [cx + 186 + sw, faceY + 160], [cx + 186 + sw, faceY + 200], [cx + 150 + sw, faceY + 200]], "#f4f4f8", 6); p.shape([[cx + 160 + sw, faceY + 170], [cx + 176 + sw, faceY + 170], [cx + 176 + sw, faceY + 190], [cx + 160 + sw, faceY + 190]], CH.hat, 4); }
  }
  // antlers (behind the hat dome)
  antler(p, cx - 175, faceY - 115, -1, false); antler(p, cx + 175, faceY - 115, 1, true);
  // legs + hooves
  for (const sd of [-1, 1]) {
    limb(p, [[cx + sd * 40, hipY], [cx + sd * 44, sole - 30]], 30, CH.fur);
    p.shape([[cx + sd * 44 - 30, sole - 34], [cx + sd * 44 + 30, sole - 34], [cx + sd * 44 + 36, sole], [cx + sd * 44 - 36, sole]], CH.hoof, 7);
    p.stroke([[cx + sd * 44, sole - 30], [cx + sd * 44, sole - 2]], 4, CH.hoofD);
  }
  // shorts
  const sh: P[] = [[cx - 92, hipY - 30], [cx + 92, hipY - 30], [cx + 104, hipY + 40], [cx + 10, hipY + 44], [cx, hipY + 20], [cx - 10, hipY + 44], [cx - 104, hipY + 40]];
  p.shape(sh, CH.shorts, 10); p.crescent(sh, CH.shortsD, 0.5); p.shape(sh, null, 10);
  // striped shirt (rounded body)
  const body = ellPts(cx, chestY + 78, 96, 90);
  p.clip(body, () => {
    g.fillStyle = CH.shirtW; g.fillRect(cx - 130, chestY - 40, 260, 230);
    for (let k = -4; k <= 4; k++) { g.fillStyle = k % 2 ? CH.shirtY : CH.shirtW; g.fillRect(cx + k * 28 - 14, chestY - 40, 28, 230); }
    g.fillStyle = "#c9c4d0"; g.beginPath(); g.ellipse(cx, chestY - 10, 70, 34, 0, 0, Math.PI * 2); g.fill();   // grey collar
  });
  p.crescent(body, "#000", 0.25); p.shape(body, null, 10);
  // backpack straps
  for (const sd of [-1, 1]) p.stroke([[cx + sd * 58, chestY + 10], [cx + sd * 76, chestY + 125]], 16, CH.packD);
  // arms with hooves
  const arms: Arms = pose.arms ?? [legacyArm("down", -1, "chopper"), legacyArm(pose.arm ?? "down", 1, "chopper")];
  const geo = arms.map((a, i) => armGeo({ ...a }, i ? 1 : -1, cx + (i ? 1 : -1) * 82, chestY + 34));
  const drawArm = (i: number) => { const gm = geo[i]; limb(p, gm.path.map(([x, y]) => [x, y] as P), 22, CH.fur); hoofHand(p, gm.wrist, gm.dir, 1 + 1.2 * (arms[i].reach ?? 0)); };
  const up = (a: Arm) => a.sh + a.el > 125;
  [0, 1].forEach((i) => { if (!up(arms[i])) drawArm(i); });
  // face: furry, slightly fuzzy jaw, small ears under the brim
  for (const sd of [-1, 1]) { p.ell(cx + sd * 128, faceY - 20, 30, 18, CH.fur, 8, 0, 360, sd * 25); p.ell(cx + sd * 128, faceY - 20, 16, 8, "#f2a0a8", 0, 0, 360, sd * 25); }
  const face: P[] = [];
  for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2, fz = a > 0.2 && a < Math.PI - 0.2 ? 1 + 0.018 * Math.sin(i * 3.1) : 1; face.push([cx + Math.cos(a) * R * 1.08 * fz, faceY + Math.sin(a) * R * 0.82 * fz]); }
  p.shape(face, CH.fur, 12); p.crescent(face, CH.furD, 0.45); p.shape(face, null, 12);
  const fp = pose.fp ?? fromFace(pose.face);
  chibiFace(p, cx, faceY + 12, R * 0.92, pose.blink ? { ...fp, open: 0, happy: 0 } : fp, { eyeGap: 23, eyeY: -6, mouthY: 26, whiteEyes: true, nose: "#3a5fd0", freckles: true });
  // hat: big cyan dome with dots, emblem, fuzzy pink brim
  const dome: P[] = [];
  for (let i = 0; i <= 40; i++) { const a = Math.PI + (i / 40) * Math.PI; dome.push([cx + Math.cos(a) * 230, faceY - 70 + Math.sin(a) * 250]); }
  dome.push([cx + 230, faceY - 40], [cx - 230, faceY - 40]);
  p.shape(dome, CH.hat, 12);
  p.clip(dome, () => {
    const gr = g.createRadialGradient(cx - 80, faceY - 260, 30, cx, faceY - 120, 300); gr.addColorStop(0, "rgba(255,255,255,0.35)"); gr.addColorStop(0.6, "rgba(255,255,255,0)"); gr.addColorStop(1, "rgba(20,60,110,0.35)");
    g.fillStyle = gr; g.fillRect(cx - 240, faceY - 330, 480, 300);
    for (let k = 0; k < 13; k++) { const a = Math.PI * (1.08 + 0.84 * (k / 12)); p.ell(cx + Math.cos(a) * 195, faceY - 90 + Math.sin(a) * 210, 15, 11, "#ffffff", 4, 0, 360, (a * 180) / Math.PI + 90); }
  });
  p.shape(dome, null, 12);
  p.ell(cx, faceY - 175, 108, 104, "#ffffff", 9);
  p.ell(cx, faceY - 175, 86, 82, CH.pink, 7);
  g.save(); g.translate(cx, faceY - 175); g.rotate(0.05);
  const X = (w: number, col: string, ol: number) => { for (const r of [0.78, -0.78]) { g.save(); g.rotate(r); p.shape([[-58, -w], [58, -w], [58, w], [-58, w]], col, ol); g.restore(); } };
  X(19, "#1a0f24", 0); X(15, "#ffffff", 0); g.restore();
  const brim: P[] = [];
  for (let i = 0; i <= 44; i++) { const t = i / 44, x = cx - 215 + t * 430, fz = 5 * Math.sin(i * 2.3); brim.push([x, faceY - 92 - 18 * Math.sin(Math.PI * t) + fz]); }
  for (let i = 44; i >= 0; i--) { const t = i / 44, x = cx - 205 + t * 410, fz = 5 * Math.sin(i * 1.9 + 1); brim.push([x, faceY - 22 - 10 * Math.sin(Math.PI * t) + fz]); }
  p.shape(brim, CH.pink, 11); p.crescent(brim, CH.pinkD, 0.5); p.shape(brim, null, 11);
  g.save(); g.globalAlpha = 0.35; for (let k = 0; k < 14; k++) p.arc(cx - 180 + k * 27, faceY - 60, 7, 5, 200, 340, 2.5, "#ffffff"); g.restore();
  [0, 1].forEach((i) => { if (up(arms[i])) drawArm(i); });
};
