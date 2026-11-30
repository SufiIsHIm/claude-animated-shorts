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

export type Eyes = "dot" | "half" | "happy" | "closed" | "ring" | "wink" | "side" | "squint" | "o";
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
export type Who = "hero" | "doctor" | "volt";
type Pose = { face: Face; arm?: "down" | "wave" | "thumb" | "point" | "punch" | "hips"; blink?: boolean; bob?: number };

const COL = {
  vest: "#d8343a", shorts: "#2f5fae", sandal: "#c9935a", straw: "#efc95a", strawDark: "#c99a32", band: "#d02c33", hair: "#1d1a22",
  coat: "#eef2f7", coatShade: "#b9c4d4", tie: "#3fa8a0", glass: "#bfe6ff",
  robe: "#6b4bc9", robeTrim: "#f3d35a", bolt: "#7fe7ff",
};

export const drawChar = (p: Pen, who: Who, pose: Pose) => {
  const sole = 975, R = 132, bob = pose.bob ?? 0;
  const legH = 230, torsoH = 230, torsoW = 150;
  const hip = sole - legH + bob, chest = hip - torsoH, hc = chest - R * 0.82, cx = 300;
  const limbW = 15;
  // legs (bent "noodle" knees)
  for (const s of [-1, 1]) {
    const x = cx + s * 38;
    p.stroke([[x, hip - 10], [x + s * 14, hip + legH * 0.5], [x + s * 4, sole - 12]], limbW);
    // feet
    if (who === "hero") p.ell(x + s * 16, sole - 8, 34, 12, COL.sandal, 8);
    else p.ell(x + s * 16, sole - 10, 32, 14, who === "doctor" ? "#3b3442" : "#2c2440", 8);
  }
  // torso (bean)
  const torso = ellPts(cx, chest + torsoH * 0.5, torsoW * 0.5, torsoH * 0.56);
  if (who === "hero") {
    p.clip(torso, () => {
      p.g.fillStyle = COL.vest; p.g.fillRect(0, 0, 600, 1000);
      p.g.fillStyle = COL.shorts; p.g.fillRect(0, chest + torsoH * 0.68, 600, 400);
      // open vest: white chest V
      p.shape([[cx - 26, chest - 20], [cx + 26, chest - 20], [cx + 14, chest + torsoH * 0.62], [cx - 14, chest + torsoH * 0.62]], WHITE, 0);
      p.stroke([[cx - 26, chest - 20], [cx - 14, chest + torsoH * 0.62]], 7); p.stroke([[cx + 26, chest - 20], [cx + 14, chest + torsoH * 0.62]], 7);
      p.stroke([[0, chest + torsoH * 0.68], [600, chest + torsoH * 0.68]], 7);
      // yellow sash
      p.g.fillStyle = "#f2c230"; p.g.fillRect(0, chest + torsoH * 0.62, 600, 22);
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
    p.clip(torso, () => {
      p.g.fillStyle = COL.robe; p.g.fillRect(0, 0, 600, 1000);
      p.g.fillStyle = COL.robeTrim; p.g.fillRect(cx - 12, 0, 24, 1000);
      p.g.fillRect(0, chest + torsoH * 0.7, 600, 18);
    });
  }
  if (who !== "doctor") p.crescent(torso, "#000", 0.28);
  p.shape(torso, null, 14);
  // arms
  const sh: P = [cx, chest + 26];
  for (const s of [-1, 1]) {
    const a0: P = [sh[0] + s * torsoW * 0.42, sh[1]];
    let pts: P[];
    const arm = s > 0 ? pose.arm ?? "down" : "down";
    if (arm === "wave") pts = [a0, [a0[0] + 70, a0[1] - 40], [a0[0] + 90, a0[1] - 140]];
    else if (arm === "thumb") pts = [a0, [a0[0] + 80, a0[1] + 30], [a0[0] + 110, a0[1] - 30]];
    else if (arm === "point") pts = [a0, [a0[0] + 70, a0[1] - 50], [a0[0] + 120, a0[1] - 150]];
    else if (arm === "punch") pts = [a0, [a0[0] + 120, a0[1] - 10], [a0[0] + 230, a0[1] - 20]];
    else if (arm === "hips") pts = [a0, [a0[0] + s * 60, a0[1] + 70], [a0[0] + s * 10, a0[1] + 130]];
    else pts = [a0, [a0[0] + s * 34, a0[1] + 90], [a0[0] + s * 30, a0[1] + 170]];
    p.stroke(pts, limbW);
    const hand = pts[pts.length - 1];
    p.dot(hand[0], hand[1], arm === "punch" ? 22 : 15);
    if (arm === "thumb") p.stroke([[hand[0], hand[1]], [hand[0] - 2, hand[1] - 30]], 12);
    if (arm === "point") p.stroke([[hand[0], hand[1]], [hand[0] + 10, hand[1] - 34]], 10);
  }
  // head
  const head = headPts(cx, hc, R);
  if (who === "volt") {
    // glowing aura
    const g = p.g; g.save(); g.shadowColor = COL.bolt; g.shadowBlur = 60; p.shape(head, WHITE, 0); g.restore();
    // jagged lightning hair
    const hair: P[] = [];
    for (let i = 0; i <= 8; i++) { const t = i / 8, x = cx - R * 0.95 + t * R * 1.9; hair.push([x, hc - R * (0.62 + 0.05 * Math.sin(t * 9))], [x + R * 0.12, hc - R * (1.25 + (i % 2) * 0.18)]); }
    hair.pop(); hair.push([cx + R * 0.95, hc - R * 0.6]);
    p.shape(hair, "#ffe45a", 12);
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
  drawFace(p, cx, hc + 8, R, pose.blink ? { ...pose.face, eyes: "closed" } : pose.face);
  if (who === "hero") {
    // scar under the character's left eye (viewer's right): curved line + stitches
    const u = R / 50, sx = cx + 17 * u, sy = hc + 8 + 6.5 * u;
    p.arc(sx, sy - 2 * u, 6 * u, 3 * u, 20, 160, 2.4 * u, "#a33a44");
    for (const t of [-0.45, 0.45]) p.stroke([[sx + t * 8 * u, sy - 0.5 * u], [sx + t * 8 * u + 0.4 * u, sy + 3 * u]], 1.6 * u, "#a33a44");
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
};
