// Side-view horses (facing right) with a gallop cycle, manga cel shading + hatching, full tack.
// kinds: "valkyrie" (Gyro: brown, purple face mask, white forelock, light-blue bridle, #636)
//        "slowdancer" (Johnny: white appaloosa, grey spots/mane/tail, teal bridle & harness, dark hooves, #939)
//        "yours" (our rider's chubby brown horse, red saddle blanket, number 3852)
type P = [number, number];
const INK = "#1e1418";
const smoothC = (pts: P[], n = 8, closed = true): P[] => {
  const out: P[] = [], m = pts.length;
  for (let i = 0; i < (closed ? m : m - 1); i++) {
    const p0 = pts[closed ? (i - 1 + m) % m : Math.max(0, i - 1)], p1 = pts[i], p2 = pts[(i + 1) % m], p3 = pts[closed ? (i + 2) % m : Math.min(m - 1, i + 2)];
    for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t;
      out.push([0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]); }
  }
  if (!closed) out.push(pts[m - 1]);
  return out;
};
const rnd = (k: number, j = 0) => { const x = Math.sin(k * 127.1 + j * 311.7) * 43758.5453; return x - Math.floor(x); };

export type HorseKind = "valkyrie" | "slowdancer" | "yours";
const PAL: Record<HorseKind, { coat: string; coatD: string; coatL: string; mane: string; maneD: string; hoof: string; tack: string; tackD: string; num: string; cloth: string; muzzle: string }> = {
  valkyrie: { coat: "#8a4a2a", coatD: "#5a2a16", coatL: "#b8724a", mane: "#efeaf2", maneD: "#b8b0c8", hoof: "#3a2a24", tack: "#8fd8f0", tackD: "#4aa8c8", num: "636", cloth: "#8fe0e8", muzzle: "#5a2e1e" },
  slowdancer: { coat: "#ece6dc", coatD: "#b8b0a2", coatL: "#ffffff", mane: "#b8b4ae", maneD: "#7a766e", hoof: "#1f3a4a", tack: "#3ac0b8", tackD: "#1f8a84", num: "939", cloth: "#f4f2ee", muzzle: "#9a948a" },
  yours: { coat: "#a8683a", coatD: "#6e3e1e", coatL: "#d09060", mane: "#3a2418", maneD: "#1e120c", hoof: "#2a1e18", tack: "#8a3a2a", tackD: "#5a2016", num: "3852", cloth: "#d8343a", muzzle: "#6a3a22" },
};

const fillPath = (g: CanvasRenderingContext2D, pts: P[]) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
/** filled shape + hard cel shadow (offset) with hatching + rim light + ink outline */
const part = (g: CanvasRenderingContext2D, pts: P[], col: string, shadow: string, ol = 7, so: P = [-14, -16], hatch = false) => {
  fillPath(g, pts); g.fillStyle = col; g.fill();
  g.save(); fillPath(g, pts); g.clip();
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  g.fillStyle = shadow; g.beginPath(); g.rect(x0 - 300, y0 - 300, x1 - x0 + 600, y1 - y0 + 600);
  pts.forEach(([x, y], i) => (i ? g.lineTo(x + so[0], y + so[1]) : g.moveTo(x + so[0], y + so[1]))); g.closePath(); g.fill("evenodd");
  if (hatch) { g.strokeStyle = shadow; g.globalAlpha = 0.8; g.lineWidth = 1.4; for (let k = 0; k < (x1 - x0) / 6 + 40; k++) { const xx = x0 - 60 + k * 6; g.beginPath(); g.moveTo(xx, y1 - (y1 - y0) * 0.45); g.lineTo(xx - 26, y1 + 4); g.stroke(); } g.globalAlpha = 1; }
  g.strokeStyle = "rgba(255,255,255,0.35)"; g.lineWidth = 3; fillPath(g, pts.map(([x, y]) => [x - so[0] * 0.12, y - so[1] * 0.12] as P)); g.stroke();
  g.restore();
  fillPath(g, pts); g.lineWidth = ol; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke();
};
const strokeLine = (g: CanvasRenderingContext2D, pts: P[], w: number, col: string, ink = true) => {
  g.lineCap = "round"; g.lineJoin = "round";
  const sp = smoothC(pts, 6, false);
  if (ink) { g.beginPath(); sp.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.lineWidth = w + 7; g.strokeStyle = INK; g.stroke(); }
  g.beginPath(); sp.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.lineWidth = w; g.strokeStyle = col; g.stroke();
};

/** one leg: hip/shoulder → knee → fetlock → hoof, angles driven by the gallop phase */
const leg = (g: CanvasRenderingContext2D, top: P, ph: number, front: boolean, c: typeof PAL["yours"], far: boolean, run: number) => {
  const a = Math.sin(ph) * run, b = Math.cos(ph) * run, sw = front ? 1 : -1;
  const knee: P = [top[0] + 18 * sw + a * 55, top[1] + 120 - Math.max(0, b) * 25];
  const fet: P = [knee[0] + (front ? -6 : 14) + a * 50 - (front ? Math.max(0, -b) * 40 : 0), knee[1] + 110 - Math.max(0, b) * 55];
  const hoof: P = [fet[0] + 14 + a * 14, fet[1] + 34 - Math.max(0, b) * 18];
  const col = far ? c.coatD : c.coat, sh = far ? shade(c.coatD, 0.75) : c.coatD;
  const thick = (p0: P, p1: P, w0: number, w1: number): P[] => { const dx = p1[0] - p0[0], dy = p1[1] - p0[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l; return [[p0[0] + nx * w0, p0[1] + ny * w0], [p1[0] + nx * w1, p1[1] + ny * w1], [p1[0] - nx * w1, p1[1] - ny * w1], [p0[0] - nx * w0, p0[1] - ny * w0]]; };
  part(g, smoothC(thick(top, knee, 30, 16), 3), col, sh, 6, [-8, -6], false);
  part(g, smoothC(thick(knee, fet, 15, 11), 3), col, sh, 6, [-6, -4], false);
  part(g, smoothC(thick(fet, hoof, 11, 13), 3), col, sh, 5, [-4, -4], false);
  if (c === PAL.slowdancer && !far) { g.fillStyle = "#6a6058"; for (const [u, k] of [[0.3, 1], [0.6, 2]]) { const x = knee[0] + (fet[0] - knee[0]) * u, y = knee[1] + (fet[1] - knee[1]) * u; g.beginPath(); g.ellipse(x, y, 6, 4, 0.4, 0, Math.PI * 2); g.fill(); } }
  const ang = Math.atan2(hoof[1] - fet[1], hoof[0] - fet[0]);
  g.save(); g.translate(hoof[0], hoof[1]); g.rotate(ang - Math.PI / 2);
  part(g, [[-17, -4], [17, -4], [21, 20], [-19, 20]], c.hoof, shade(c.hoof, 0.6), 6, [-4, -4], false);
  g.restore();
};
function shade(c: string, k: number) { const n = parseInt(c.slice(1), 16), f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, "0"); return `#${f((n >> 16) & 255)}${f((n >> 8) & 255)}${f(n & 255)}`; }

/** draw a horse; (x, y) = point on the ground under the belly. phase advances the gallop, run 0 (standing) .. 1 (full gallop).
 *  Returns the saddle seat point (for mounting a rider) in canvas coordinates. */
export const drawHorse = (g: CanvasRenderingContext2D, kind: HorseKind, x: number, y: number, s: number, T: number, phase: number, run = 1, eye: "calm" | "betrayed" | "scared" | "tired" = "calm"): P => {
  const c = PAL[kind], bob = -Math.abs(Math.sin(phase)) * 22 * run;
  g.save(); g.translate(x, y + bob * s); g.scale(s, s);
  // far legs (darker), tail
  leg(g, [-150, -300], phase + 0.9, false, c, true, run); leg(g, [130, -300], phase + 2.6, true, c, true, run);
  const tw = Math.sin(T * 6 + phase) * 18 * (0.4 + run);
  const tail: P[] = smoothC([[-215, -330], [-275, -330 + tw * 0.3], [-330, -290 + tw], [-360, -230 + tw * 1.3], [-318, -258 + tw], [-270, -300 + tw * 0.5], [-220, -305]], 6);
  part(g, tail, c.mane, c.maneD, 6, [8, -10]);
  g.save(); fillPath(g, tail); g.clip(); g.strokeStyle = c.maneD; g.lineWidth = 2.5; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(-225, -318 + k * 3); g.quadraticCurveTo(-290, -300 + tw * 0.6 + k * 6, -345 + k * 6, -245 + tw * 1.2); g.stroke(); } g.restore();
  // barrel / body
  const body: P[] = smoothC([[-220, -380], [-120, -410], [40, -405], [150, -385], [210, -340], [195, -265], [120, -235], [-40, -232], [-170, -245], [-230, -300]], 7);
  part(g, body, c.coat, c.coatD, 9, [-16, -24]);
  if (kind === "slowdancer") { g.save(); fillPath(g, body); g.clip(); g.fillStyle = "#6a6058"; for (let k = 0; k < 26; k++) { const sx = -220 + rnd(k, 1) * 400, sy = -400 + rnd(k, 2) * 160, sr = 8 + 12 * rnd(k, 3); g.beginPath(); for (let j = 0; j < 7; j++) { const a = (j / 7) * Math.PI * 2, rr = sr * (0.7 + 0.5 * rnd(k, j + 9)); if (j) g.lineTo(sx + Math.cos(a) * rr, sy + Math.sin(a) * rr * 0.8); else g.moveTo(sx + Math.cos(a) * rr, sy + Math.sin(a) * rr * 0.8); } g.closePath(); g.fill(); } g.restore(); }
  // muscle lines
  g.strokeStyle = shade(c.coatD, 0.85); g.lineWidth = 3; g.lineCap = "round";
  for (const [p0, p1, p2] of [[[-150, -360], [-120, -300], [-150, -255]], [[120, -370], [150, -320], [130, -262]], [[-60, -395], [0, -380], [60, -396]]] as P[][]) { g.beginPath(); g.moveTo(p0[0], p0[1]); g.quadraticCurveTo(p1[0], p1[1], p2[0], p2[1]); g.stroke(); }
  // saddle blanket with race number + saddle + girth
  part(g, [[-90, -405], [40, -405], [52, -305], [-100, -305]], c.cloth, shade(c.cloth, 0.78), 6, [-6, -8], false);
  g.fillStyle = INK; g.font = "900 44px 'Arial Black', sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(c.num, -38, -350);
  part(g, smoothC([[-110, -400], [-60, -428], [10, -430], [60, -416], [40, -392], [-90, -388]], 5), "#7a4a2a", "#4a2a16", 6, [-4, -6], false);
  g.fillStyle = "#c9a060"; g.beginPath(); g.ellipse(-30, -424, 22, 6, 0, 0, Math.PI * 2); g.fill();
  strokeLine(g, [[34, -395], [38, -310], [30, -238]], 12, c.tack);
  if (kind === "slowdancer") { strokeLine(g, [[60, -400], [130, -340], [190, -320]], 10, c.tack); g.fillStyle = c.tack; g.beginPath(); g.ellipse(120, -330, 16, 24, -0.4, 0, Math.PI * 2); g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); }
  // neck + mane
  const neckSw = Math.sin(phase) * 8 * run;
  const neck: P[] = smoothC([[110, -390], [170, -470], [225, -545 + neckSw], [268, -560 + neckSw], [290, -515 + neckSw], [250, -430], [215, -330]], 6);
  part(g, neck, c.coat, c.coatD, 8, [-14, -12]);
  const mane: P[] = []; for (let k = 0; k <= 8; k++) { const u = k / 8; mane.push([110 + 150 * u + Math.sin(T * 7 + k) * 6 * run, -400 - 160 * u + neckSw * u]); }
  for (let k = 8; k >= 0; k--) { const u = k / 8; mane.push([80 + 150 * u - 30 + Math.sin(T * 7 + k + 1) * 14 * run, -370 - 150 * u + neckSw * u + (k % 2) * 18]); }
  part(g, smoothC(mane, 3), c.mane, c.maneD, 6, [10, 6]);
  // head
  g.save(); g.translate(262, -545 + neckSw); g.rotate(0.55 + Math.sin(phase) * 0.06 * run);
  const head: P[] = smoothC([[-40, -30], [10, -42], [80, -34], [150, -24], [178, 0], [170, 30], [120, 40], [40, 36], [-30, 34], [-55, 0]], 6);
  part(g, head, c.coat, c.coatD, 8, [-10, -10]);
  if (kind === "valkyrie") { // purple face mask with eye hole
    const mask: P[] = smoothC([[-30, -34], [60, -40], [120, -30], [118, 30], [40, 36], [-30, 30]], 5);
    part(g, mask, "#7a4ad0", "#4a2a8a", 6, [-6, -6], false);
    g.fillStyle = c.coat; g.beginPath(); g.ellipse(30, -6, 18, 13, 0, 0, Math.PI * 2); g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke();
    g.strokeStyle = "#4a2a8a"; g.lineWidth = 3; for (const k of [70, 95]) { g.beginPath(); g.moveTo(k, -30); g.lineTo(k - 6, 30); g.stroke(); }
  }
  g.fillStyle = c.muzzle; g.beginPath(); g.ellipse(160, 8, 22, 26, 0, 0, Math.PI * 2); g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  g.fillStyle = INK; g.beginPath(); g.ellipse(166, -4, 6, 8, 0.3, 0, Math.PI * 2); g.fill();                       // nostril
  g.lineWidth = 3; g.beginPath(); g.moveTo(150, 30); g.quadraticCurveTo(130, 38, 110, 32); g.stroke();                // mouth
  // eye with expression
  const ex = 30, ey = -6; g.fillStyle = "#fbf6ee"; g.beginPath(); g.ellipse(ex, ey, 13, eye === "scared" ? 13 : 10, 0, 0, Math.PI * 2); g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke();
  g.fillStyle = "#2a1a14"; g.beginPath(); g.arc(ex + 3, ey + 1, eye === "scared" ? 4 : 7, 0, Math.PI * 2); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(ex + 1, ey - 3, 2.4, 0, Math.PI * 2); g.fill();
  g.strokeStyle = INK; g.lineWidth = 4; g.beginPath();
  if (eye === "betrayed") { g.moveTo(ex - 16, ey - 14); g.lineTo(ex + 14, ey - 6); }                              // flat unimpressed lid
  else if (eye === "tired") { g.moveTo(ex - 15, ey - 2); g.quadraticCurveTo(ex, ey - 9, ex + 15, ey - 2); }
  else if (eye === "scared") { g.moveTo(ex - 12, ey - 18); g.quadraticCurveTo(ex, ey - 26, ex + 14, ey - 18); }
  else { g.moveTo(ex - 14, ey - 10); g.quadraticCurveTo(ex, ey - 16, ex + 14, ey - 10); }
  g.stroke();
  if (eye === "betrayed" || eye === "tired") { g.fillStyle = c.coatD; g.beginPath(); g.ellipse(ex, ey - 8, 15, eye === "tired" ? 7 : 5, eye === "betrayed" ? 0.25 : 0, 0, Math.PI * 2); g.fill(); }
  // ears (flatten when scared)
  const earA = eye === "scared" ? 1.1 : 0;
  for (const k of [0, 1]) { g.save(); g.translate(-20 + k * 16, -32); g.rotate(-0.4 - earA + k * 0.15); part(g, [[-10, 0], [0, -48], [10, 0]], k ? c.coat : c.coatD, c.coatD, 5, [-3, -3], false); g.restore(); }
  // forelock
  part(g, smoothC([[-30, -40], [10, -60], [40, -40], [55, -10], [30, -24], [10, -6], [-10, -28]], 4), c.mane, c.maneD, 5, [4, 4], false);
  // bridle: noseband, cheek strap, brow band, reins back toward the saddle
  strokeLine(g, [[120, -32], [130, 0], [118, 36]], 8, c.tack); strokeLine(g, [[-6, -36], [60, -38], [120, -30]], 8, c.tack); strokeLine(g, [[60, 34], [-10, 30]], 7, c.tack);
  g.fillStyle = "#d8dce6"; g.beginPath(); g.arc(126, 30, 9, 0, Math.PI * 2); g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke();
  g.restore();
  // reins (world space)
  g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.moveTo(330, -470 + neckSw); g.quadraticCurveTo(170, -380, 40, -440); g.stroke(); g.strokeStyle = c.tack; g.lineWidth = 5; g.stroke();
  // near legs
  leg(g, [-130, -290], phase, false, c, false, run); leg(g, [150, -290], phase + 1.7, true, c, false, run);
  g.restore();
  return [x + (-30) * s, y + (bob - 430) * s];
};
