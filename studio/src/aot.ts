// Video 3 cast: Survey Corps scouts (Levi, Eren, Mikasa, Armin, "you", recruits, instructor) in an AoT-like anime style,
// plus the Smiling Titan and the Colossal Titan. Same 600x1000 character space as chars.ts (cx 300, sole 975).
import { Pen, INK, drawHand, armGeo, limb, smoothC, longHair } from "./chars";
import type { Arms, Pt } from "./chars";
import type { FP } from "./chibi";
import { JOJO } from "./jojoface";

type P = Pt;
export type Scout = "levi" | "eren" | "mikasa" | "armin" | "you" | "recruit" | "instructor";
export type SPose = { fp?: FP; face?: string; arms?: Arms; t?: number; bob?: number; cape?: number; hood?: number; gear?: number; blades?: number; seed?: number; capeWind?: number };

const C = {
  skin: "#f7d9bd", skinD: "#d9a68a", jacket: "#b9824c", jacketD: "#87582f", jacketL: "#d8a46a", shirt: "#eeece6", erenShirt: "#d8c49a",
  strap: "#6e3a22", strapL: "#9a5a36", pants: "#ebe8e0", pantsD: "#c2bcae", boot: "#5c2c20", bootD: "#3a1a12", bootL: "#7e4434",
  skirt: "#4c2818", cape: "#2f5c3c", capeD: "#1d3c26", capeL: "#4a7a56", metal: "#a6acb6", metalD: "#626a76", metalL: "#e4e8ee",
  scarf: "#9a1e26", scarfD: "#6a1018", wingW: "#f4f6fa", wingB: "#2a4a9a",
};
const HAIR: Record<Scout, [string, string]> = { levi: ["#1c1820", "#3a3440"], eren: ["#4a2e1e", "#6e4a32"], mikasa: ["#16141c", "#34323e"], armin: ["#ecc96a", "#c49a3a"], you: ["#6a4228", "#3e2414"], recruit: ["#7a5a3a", "#5a3a22"], instructor: ["#f7d9bd", "#d9a68a"] };
const IRIS: Record<Scout, string> = { levi: "#6a6e78", eren: "#2f9a78", mikasa: "#4a4e5e", armin: "#3e7ac8", you: "#7a5a3a", recruit: "#5a6a8a", instructor: "#5a4a3a" };
// hairline: bottom edge of the front hair, x in head half-widths, y in head half-widths from the head centre (eyes sit at ~+0.04)
const FRINGE: Record<Scout, [number, number][]> = {
  levi: [[-1.05, -0.3], [-0.98, 0.06], [-0.86, -0.06], [-0.78, 0.12], [-0.64, -0.12], [-0.52, -0.26], [-0.38, -0.28], [-0.24, -0.1], [-0.12, -0.42], [0, -0.56], [0.1, -0.4], [0.18, -0.04], [0.3, -0.3], [0.44, -0.27], [0.58, -0.16], [0.72, 0.1], [0.84, -0.06], [0.96, 0.06], [1.05, -0.3]],
  eren: [[-1.06, -0.25], [-0.98, 0.3], [-0.84, 0.0], [-0.72, 0.18], [-0.62, -0.22], [-0.48, -0.27], [-0.36, -0.42], [-0.24, -0.25], [-0.12, -0.4], [0, 0.0], [0.1, -0.36], [0.24, -0.27], [0.36, -0.42], [0.5, -0.26], [0.62, -0.3], [0.74, 0.15], [0.86, -0.02], [0.98, 0.28], [1.06, -0.25]],
  mikasa: [[-1.12, -0.2], [-1.1, 0.95], [-0.94, 0.86], [-0.84, 0.2], [-0.74, -0.06], [-0.62, -0.23], [-0.45, -0.25], [-0.3, -0.21], [-0.18, -0.31], [-0.05, -0.23], [0.1, -0.27], [0.25, -0.21], [0.4, -0.27], [0.55, -0.21], [0.68, -0.1], [0.8, 0.2], [0.88, 0.86], [1.08, 0.95], [1.12, -0.2]],
  armin: [[-1.12, -0.2], [-1.12, 0.82], [-0.96, 0.88], [-0.86, 0.3], [-0.72, -0.1], [-0.55, -0.23], [-0.35, -0.21], [-0.15, -0.25], [0.05, -0.21], [0.25, -0.25], [0.45, -0.21], [0.62, -0.19], [0.76, -0.05], [0.86, 0.3], [0.96, 0.88], [1.12, 0.82], [1.12, -0.2]],
  you: [[-1.05, -0.2], [-0.96, 0.2], [-0.8, -0.05], [-0.64, -0.3], [-0.5, -0.24], [-0.36, -0.36], [-0.2, -0.25], [-0.05, -0.38], [0.1, -0.25], [0.25, -0.38], [0.4, -0.26], [0.55, -0.34], [0.7, -0.1], [0.82, 0.12], [0.95, 0.2], [1.05, -0.2]],
  recruit: [[-1.04, -0.25], [-0.9, 0.05], [-0.7, -0.3], [-0.5, -0.36], [-0.3, -0.3], [-0.1, -0.4], [0.1, -0.32], [0.3, -0.4], [0.5, -0.32], [0.7, -0.3], [0.9, 0.05], [1.04, -0.25]],
  instructor: [],
};

const rnd = (k: number, j = 0) => { const x = Math.sin(k * 127.1 + j * 311.7) * 43758.5453; return x - Math.floor(x); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const quad = (g: CanvasRenderingContext2D, a: P, c: P, b: P) => { g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(c[0], c[1], b[0], b[1]); };
const shadeHex = (c: string, k: number) => { const n = parseInt(c.slice(1), 16), f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, "0"); return `#${f((n >> 16) & 255)}${f((n >> 8) & 255)}${f(n & 255)}`; };

/** AoT-style head: narrower, longer, pointed chin */
export const aotHeadPts = (cx: number, hc: number, R: number): P[] =>
  smoothC(([[-1, -0.2], [-0.96, -0.7], [-0.62, -1.06], [0, -1.15], [0.62, -1.06], [0.96, -0.7], [1, -0.2], [0.94, 0.32], [0.74, 0.74], [0.4, 1.06], [0, 1.2], [-0.4, 1.06], [-0.74, 0.74], [-0.94, 0.32]] as P[]).map(([x, y]) => [cx + x * R, hc + y * R] as P), 6);

export type AOpt = { iris?: string; narrow?: number; bags?: number; lash?: number; fem?: number };
/** AoT anime face: sharp almond eyes with a heavy black upper lash line, tall iris with layered highlights, thin brows, line nose with shadow, thin-line mouth */
export const aotFace = (p: Pen, cx: number, hc: number, R: number, f: FP, o: AOpt = {}) => {
  const g = p.g, u = R / 50, lx = f.lookX * 3 * u, ly = f.lookY * 2 * u, ey = hc + 4 * u, ex = 19 * u, iris = o.iris ?? "#4a7ab0", narrow = o.narrow ?? 0, fem = o.fem ?? 0;
  g.save(); g.lineCap = "round"; g.lineJoin = "round";
  const angry = Math.max(0, -f.brow), sad = Math.max(0, f.brow);
  for (const s of [-1, 1]) {
    const x = cx + s * ex, ox = x + s * 12 * u, ix = x - s * 9 * u;
    const happy = Math.max(f.happy, s > 0 ? f.wink : 0);
    const op = Math.max(0, f.open) * (1 - happy) * (1 - 0.42 * narrow);
    const top = ey - (8.5 * op + 0.5) * u, bot = ey + (3.2 + 1.2 * op) * u * (1 - 0.3 * narrow);
    const tIn = top + angry * 3.2 * u * op - sad * 1.6 * u, tOut = top + 1.2 * u + angry * 0.6 * u - sad * 1.5 * u;
    if (op > 0.07) {
      const eye = () => { g.beginPath(); g.moveTo(ix, ey); g.bezierCurveTo(ix + s * 2 * u, tIn, ox - s * 6 * u, tOut, ox, ey - 1.5 * u); g.bezierCurveTo(ox - s * 3 * u, bot, ix + s * 4 * u, bot, ix, ey); g.closePath(); };
      eye(); g.fillStyle = "#fbfaf6"; g.fill();
      g.save(); eye(); g.clip();
      const irw = 6.2 * u * (0.55 + 0.45 * f.pupil) * (1 - 0.25 * narrow), irh = irw * 1.35, icx = x + lx + s * 0.6 * u, icy = ey - 1.6 * u + ly;
      const gr = g.createLinearGradient(icx, icy - irh, icx, icy + irh); gr.addColorStop(0, shadeHex(iris, 0.45)); gr.addColorStop(0.55, iris); gr.addColorStop(1, shadeHex(iris, 1.45));
      g.fillStyle = gr; g.beginPath(); g.ellipse(icx, icy, irw, irh, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.1 * u; g.stroke();
      g.fillStyle = shadeHex(iris, 0.35); g.beginPath(); g.ellipse(icx, icy, irw * 0.45, irh * 0.5, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "rgba(40,30,40,0.35)"; g.fillRect(icx - 20 * u, tIn - 3 * u, 40 * u, 4 * u);                                  // lid shadow
      g.fillStyle = "#fff"; g.beginPath(); g.ellipse(icx - s * 2 * u, icy - irh * 0.45, 1.6 * u, 1.2 * u, 0, 0, Math.PI * 2); g.fill();
      g.globalAlpha = 0.7; g.beginPath(); g.arc(icx + s * 2.2 * u, icy + irh * 0.4, 0.9 * u, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1;
      g.restore();
      // heavy upper lash line thickening to the outer corner + flick, short lower lid on the outer half
      g.fillStyle = INK; g.beginPath(); g.moveTo(ix, ey + 0.3 * u); g.bezierCurveTo(ix + s * 2 * u, tIn - 0.4 * u, ox - s * 6 * u, tOut - 1.6 * u, ox + s * (2 + 1.5 * fem) * u, ey - (3 + 1.5 * fem) * u);
      g.lineTo(ox, ey - 0.5 * u); g.bezierCurveTo(ox - s * 6 * u, tOut + 1.3 * u, ix + s * 2 * u, tIn + 1.6 * u, ix, ey + 0.3 * u); g.fill();
      g.strokeStyle = INK; g.lineWidth = 1.3 * u; g.beginPath(); g.moveTo(ox - s * 1 * u, ey + 0.4 * u); g.quadraticCurveTo(ox - s * 5 * u, bot + 0.6 * u, x - s * 2 * u, bot + 0.3 * u); g.stroke();
      g.lineWidth = 1 * u; quad(g, [ix + s * 3 * u, tIn - 2.6 * u], [x, top - 4 * u], [ox - s * 2 * u, tOut - 2.8 * u]); g.stroke();      // lid crease
      if ((o.bags ?? 0) > 0) { g.strokeStyle = `rgba(90,60,70,${0.55 * o.bags!})`; g.lineWidth = 1.1 * u; quad(g, [ix + s * 1 * u, bot + 2.6 * u], [x, bot + 4.4 * u], [ox - s * 3 * u, bot + 2.2 * u]); g.stroke(); }
      if (f.pupil < 0.6) { g.strokeStyle = INK; g.lineWidth = 0.9 * u; for (const k of [-1, 0, 1]) { g.beginPath(); g.moveTo(x + k * 4 * u, bot + 3 * u); g.lineTo(x + k * 4.6 * u, bot + 5 * u); g.stroke(); } }
    } else if (happy > 0.3) { g.strokeStyle = INK; g.lineWidth = 2.6 * u; quad(g, [ix, ey], [x, ey - 5 * u], [ox, ey]); g.stroke(); }
    else { g.strokeStyle = INK; g.lineWidth = 2.6 * u; quad(g, [ix, ey], [x, ey + 1.6 * u], [ox, ey - 1 * u]); g.stroke(); }
    // thin angled brow
    const by = ey - (12.5 + 3 * f.browY) * u + 2.5 * narrow * u, bi: P = [x - s * 9 * u, by + angry * 3.8 * u - sad * 3 * u], bo: P = [x + s * 12 * u, by - 1.2 * u + sad * 2.2 * u - angry * 0.8 * u];
    g.fillStyle = INK; g.beginPath(); g.moveTo(bi[0], bi[1] - 1.3 * u); g.quadraticCurveTo(x, by - 3 * u - angry * u, bo[0], bo[1]); g.quadraticCurveTo(x, by - 0.6 * u - angry * u, bi[0], bi[1] + 1.1 * u); g.closePath(); g.fill();
    if (angry > 0.4) { g.strokeStyle = "rgba(120,70,70,0.6)"; g.lineWidth = 1 * u; g.beginPath(); g.moveTo(cx + s * 2.5 * u, by - 1 * u); g.lineTo(cx + s * 1.2 * u, by - 5 * u); g.stroke(); }
  }
  // nose: side line + soft shadow wedge + tip
  g.strokeStyle = "rgba(120,70,70,0.85)"; g.lineWidth = 1.3 * u; quad(g, [cx + 2.5 * u, ey + 2 * u], [cx + 4.5 * u, ey + 10 * u], [cx + 1.5 * u, ey + 15 * u]); g.stroke();
  g.fillStyle = "rgba(190,120,110,0.35)"; g.beginPath(); g.moveTo(cx + 2.5 * u, ey + 3 * u); g.lineTo(cx + 6 * u, ey + 14 * u); g.lineTo(cx + 1.5 * u, ey + 15.5 * u); g.closePath(); g.fill();
  g.strokeStyle = INK; g.lineWidth = 1.4 * u; quad(g, [cx - 2.5 * u, ey + 16.5 * u], [cx, ey + 17.5 * u], [cx + 2.5 * u, ey + 16.5 * u]); g.stroke();
  // mouth
  const mx = cx + lx * 0.4, my = ey + 26 * u, w = 7.5 * u * f.mouthW, oh = 11 * u * f.mouthOpen, sm = f.smile * 2.6 * u;
  if (oh < 1.2 * u) {
    g.strokeStyle = INK; g.lineWidth = 1.9 * u; g.beginPath(); g.moveTo(mx - w, my - sm); g.quadraticCurveTo(mx, my + sm * 0.6 + 0.6 * u, mx + w, my - sm - (f.smile > 0.6 ? 1.5 * u : 0)); g.stroke();
    g.strokeStyle = "rgba(150,80,80,0.6)"; g.lineWidth = 1.2 * u; quad(g, [mx - w * 0.4, my + 4 * u], [mx, my + 4.8 * u], [mx + w * 0.4, my + 4 * u]); g.stroke();
  } else {
    const mouth = () => { g.beginPath(); g.moveTo(mx - w, my - 1 * u); g.quadraticCurveTo(mx, my - 2.5 * u - sm * 0.3, mx + w, my - 1 * u); g.quadraticCurveTo(mx + w * 0.8, my + oh, mx, my + oh + 1 * u); g.quadraticCurveTo(mx - w * 0.8, my + oh, mx - w, my - 1 * u); g.closePath(); };
    mouth(); g.fillStyle = "#5a1c24"; g.fill(); g.save(); mouth(); g.clip();
    g.fillStyle = "#fbf8f0"; g.fillRect(mx - w, my - 4 * u, 2 * w, f.teeth > 0.5 ? oh + 4 * u : 4.6 * u);
    if (f.teeth > 0.5) { g.strokeStyle = "rgba(60,40,40,0.6)"; g.lineWidth = 0.9 * u; g.beginPath(); g.moveTo(mx - w, my + oh * 0.5); g.lineTo(mx + w, my + oh * 0.5); g.stroke(); }
    g.fillStyle = "#c8505e"; g.beginPath(); g.ellipse(mx, my + oh, w * 0.6, 3 * u, 0, 0, Math.PI * 2); g.fill(); g.restore();
    mouth(); g.strokeStyle = INK; g.lineWidth = 1.6 * u; g.stroke();
  }
  if (f.sweat > 0.05) { g.globalAlpha = f.sweat; const sx = cx + 38 * u, sy = hc - 14 * u; g.fillStyle = "#bfe6ff"; g.strokeStyle = INK; g.lineWidth = 1.5 * u; g.beginPath(); g.moveTo(sx, sy - 8 * u); g.quadraticCurveTo(sx + 6 * u, sy + 2 * u, sx, sy + 4 * u); g.quadraticCurveTo(sx - 6 * u, sy + 2 * u, sx, sy - 8 * u); g.fill(); g.stroke(); g.globalAlpha = 1; }
  if (f.blush > 0.05) { g.globalAlpha = 0.35 * f.blush; g.fillStyle = "#ff8a8a"; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * 24 * u, ey + 12 * u, 7 * u, 3 * u, 0, 0, Math.PI * 2); g.fill(); } g.globalAlpha = 1; }
  g.restore();
};

/** Wings of Freedom crest: shield with an overlapping white and blue wing */
export const drawWings = (g: CanvasRenderingContext2D, x: number, y: number, s: number) => {
  g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = "round";
  g.beginPath(); g.moveTo(-30, -34); g.lineTo(30, -34); g.lineTo(30, 6); g.quadraticCurveTo(30, 30, 0, 42); g.quadraticCurveTo(-30, 30, -30, 6); g.closePath(); g.fillStyle = "#e6dcc6"; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke();
  const wing = (sd: number, col: string) => { g.save(); g.scale(sd, 1); g.beginPath(); g.moveTo(4, 24); g.quadraticCurveTo(-4, -2, 22, -26); g.quadraticCurveTo(12, -6, 20, -8); g.quadraticCurveTo(10, 4, 18, 6); g.quadraticCurveTo(8, 12, 14, 18); g.quadraticCurveTo(8, 22, 4, 24); g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = 2.5; g.strokeStyle = INK; g.stroke(); g.restore(); };
  wing(-1, C.wingW); wing(1, C.wingB); g.translate(-6, 0); wing(1, "rgba(42,74,154,0.0)");
  g.restore();
};

const hairCap = (p: Pen, who: Scout, cx: number, hc: number, R: number, T: number) => {
  const [hcCol, hcD] = HAIR[who], edge = FRINGE[who]; if (!edge.length) return;
  const dome = who === "mikasa" || who === "armin" ? 1.05 : 1.1; const top: P[] = []; for (let i = 0; i <= 24; i++) { const a = Math.PI * (0.06 + 0.88 * (1 - i / 24)); top.push([cx + Math.cos(a) * R * dome, hc - 0.18 * R - Math.sin(a) * R * 1.02 - (who === "eren" || who === "levi" ? 0.06 * R * Math.sin(i * 1.7) : 0)]); }
  const wob = (i: number) => Math.sin(T * 2 + i) * 0.012 * R;
  const pts: P[] = [...top.reverse(), ...edge.map(([x, y], i) => [cx + x * R + wob(i), hc + y * R] as P)];
  // order: dome from right→left was reversed so we go left-top → over → right; then edge left → right closes back
  const shape: P[] = [...top.slice().reverse(), ...edge.slice().reverse().map(([x, y], i) => [cx + x * R + wob(i), hc + y * R] as P)];
  void pts;
  p.shape(shape, hcCol, 9);
  p.clip(shape, () => {
    const g = p.g; p.crescent(shape, hcD, 0.55);
    g.save(); g.strokeStyle = shadeHex(hcCol, 0.65); g.lineWidth = 2.2;                                                  // strand lines from the crown
    edge.forEach(([x, y], i) => { if (i % 2) return; g.beginPath(); g.moveTo(cx + x * 0.25 * R, hc - 1.05 * R); g.quadraticCurveTo(cx + x * 0.9 * R, hc - 0.6 * R, cx + x * R, hc + y * R - 0.06 * R); g.stroke(); });
    g.globalAlpha = 0.5; g.strokeStyle = who === "armin" ? "#fff4c0" : who === "levi" || who === "mikasa" ? "#6a6a88" : shadeHex(hcCol, 1.6); g.lineWidth = 5;     // glossy band
    g.beginPath(); g.ellipse(cx - 0.1 * R, hc - 0.55 * R, R * 0.7, R * 0.3, -0.15, Math.PI * 1.1, Math.PI * 1.7); g.stroke(); g.restore();
  });
  p.shape(shape, null, 9);
};

/** one Survey Corps member, feet at (300, 975). Anime proportions (~6 heads). */
export const drawScout = (p: Pen, who: Scout, pose: SPose) => {
  const g = p.g, cx = 300, sole = 975, T = pose.t ?? 0, bob = pose.bob ?? 0, R = 60, slim = who === "mikasa" || who === "armin" ? 0.88 : 1;
  const legH = 440, torsoH = 240, hip = sole - legH + bob, chest = hip - torsoH, hc = chest - R * 1.55;
  const fp = pose.fp ?? JOJO[pose.face ?? "neutral"] ?? JOJO.neutral, cape = pose.cape ?? (who === "levi" ? 1 : 0), gear = pose.gear ?? 1;
  const capeW = (pose.capeWind ?? 0.3) * Math.sin(T * 2.2), shirtC = who === "eren" ? C.erenShirt : C.shirt;
  const X = (dx: number) => cx + dx * slim;
  // ---- cape behind (hood folded on the shoulders)
  if (cape > 0) for (const sd of [-1, 1]) {
    const sw = capeW * 30 * sd + (pose.capeWind ?? 0) * 50;
    const cp = smoothC([[X(sd * 20), chest - 24], [X(sd * 130), chest + 6], [X(sd * (170 + sw * 0.5)), hip - 20], [X(sd * (190 + sw * 1.3)), hip + 230 * cape], [X(sd * (80 + sw * 0.6)), hip + 250 * cape], [cx + sd * 6, hip + 240 * cape]], 6);
    p.shape(cp, C.cape, 10); p.clip(cp, () => { p.crescent(cp, C.capeD, 0.6); g.save(); g.strokeStyle = C.capeD; g.lineWidth = 4; for (const k of [0.3, 0.55, 0.8]) { g.beginPath(); g.moveTo(X(sd * (50 + 90 * k)), chest + 40); g.quadraticCurveTo(X(sd * (80 + 100 * k + sw * 0.5)), hip, X(sd * (60 + 120 * k + sw)), hip + 230 * cape); g.stroke(); } g.restore(); });
    p.shape(cp, null, 10);
  }
  // ---- back hair
  if (who === "you") longHair(p, cx, hc, R, 0.65, T, 0, HAIR.you[0], HAIR.you[1]);
  if (who === "mikasa" || who === "armin") { const [c1, c2] = HAIR[who]; const bk: P[] = smoothC([[cx - 1.02 * R, hc - 0.6 * R], [cx - 1.06 * R, hc + 0.5 * R], [cx - 0.98 * R, hc + 0.9 * R], [cx + 0.98 * R, hc + 0.9 * R], [cx + 1.06 * R, hc + 0.5 * R], [cx + 1.02 * R, hc - 0.6 * R]], 6); p.shape(bk, c1, 9); p.crescent(bk, c2, 0.5); p.shape(bk, null, 9); }
  // ---- ODM gas cylinders peeking out behind the hips
  if (gear > 0) for (const sd of [-1, 1]) { g.save(); g.translate(X(sd * 78), hip - 10); g.rotate(sd * 0.35); const cyl = smoothC([[-17, -60], [17, -60], [17, 60], [-17, 60]], 3); p.shape(cyl, C.metal, 7); p.clip(cyl, () => { g.fillStyle = C.metalD; g.fillRect(5, -70, 20, 140); g.fillStyle = C.metalL; g.fillRect(-12, -56, 5, 112); }); g.restore(); }
  // ---- legs: white trousers to the knee, thigh straps, tall boots over the knee
  for (const sd of [-1, 1]) {
    const x = X(sd * 34), knee: P = [x + sd * 6, hip + legH * 0.5], ankle: P = [x + sd * 4, sole - 40];
    limb(p, [[x, hip - 10], [x + sd * 9, hip + legH * 0.3], [knee[0], knee[1] + 20]], 36 * slim, C.pants);
    g.save(); g.globalAlpha = 0.45; p.stroke([[x - sd * 10, hip + 10], [knee[0] - sd * 12, knee[1]]], 7, C.pantsD); g.restore();
    for (const k of [0.1, 0.26]) { const yy = hip + legH * k; p.stroke([[x - 22, yy], [x + 22 + sd * 3, yy + 4]], 8, C.strap); p.stroke([[x - 22, yy - 2], [x + 22, yy + 2]], 2, C.strapL); }
    p.stroke([[x - sd * 8, hip + 4], [x + sd * 18, hip + legH * 0.38]], 6, C.strap);
    const bt: P[] = smoothC([[knee[0] - 25, knee[1] - 26], [knee[0] + 25, knee[1] - 32], [knee[0] + 18, knee[1] + 60], [ankle[0] + 16, ankle[1]], [ankle[0] + sd * 34 + 6, sole - 8], [ankle[0] + sd * 30, sole + 4], [ankle[0] - 22, sole + 4], [ankle[0] - 18, ankle[1] - 10], [knee[0] - 20, knee[1] + 60]], 4);
    p.shape(bt, C.boot, 8); p.clip(bt, () => { p.crescent(bt, C.bootD, 0.75); g.save(); g.globalAlpha = 0.45; g.fillStyle = C.bootL; g.fillRect(knee[0] - 16, knee[1] - 20, 7, 200); g.restore(); }); p.shape(bt, null, 8);
    p.stroke([[knee[0] - 25, knee[1] - 20], [knee[0] + 25, knee[1] - 25]], 4, C.bootD);
  }
  // ---- waist cloth over the hips
  const sk: P[] = smoothC([[X(-66), hip - 34], [X(66), hip - 34], [X(72), hip + 30], [X(40), hip + 56], [X(6), hip + 20], [X(-6), hip + 20], [X(-40), hip + 56], [X(-72), hip + 30]], 4);
  p.shape(sk, C.skirt, 8); p.crescent(sk, "#000", 0.3); p.shape(sk, null, 8);
  // ---- torso
  limb(p, [[cx, hc + 0.9 * R], [cx, chest + 6]], 30 * slim, C.skin);
  const torso: P[] = smoothC([[X(-30), chest - 12], [X(30), chest - 12], [X(78), chest + 4], [X(82), chest + 44], [X(66), chest + 118], [X(52), chest + 178], [X(60), chest + 234], [cx, chest + 240], [X(-60), chest + 234], [X(-52), chest + 178], [X(-66), chest + 118], [X(-82), chest + 44], [X(-78), chest + 4]], 6);
  p.clip(torso, () => {
    g.fillStyle = shirtC; g.fillRect(0, 0, 600, 1200);
    if (who === "eren") { g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.moveTo(cx - 12, chest - 10); g.lineTo(cx, chest + 36); g.lineTo(cx + 12, chest - 10); g.stroke(); for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(cx - 9 + k * 3, chest + k * 11); g.lineTo(cx + 9 - k * 3, chest + 5 + k * 11); g.stroke(); } }
    else { g.strokeStyle = "rgba(120,110,100,0.7)"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(cx, chest + 20); g.lineTo(cx, chest + 200); g.stroke(); for (let k = 0; k < 5; k++) p.dot(cx + 5, chest + 36 + k * 34, 3, "#bdb8ac"); }
    // cropped jacket halves, open in front
    for (const sd of [-1, 1]) { const jk: P[] = [[X(sd * 16), chest - 18], [X(sd * 110), chest - 18], [X(sd * 110), chest + 148], [X(sd * 30), chest + 156], [X(sd * 26), chest + 40]];
      g.beginPath(); jk.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.closePath(); g.fillStyle = C.jacket; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
      g.fillStyle = C.jacketD; g.beginPath(); g.moveTo(X(sd * 30), chest + 140); g.lineTo(X(sd * 110), chest + 132); g.lineTo(X(sd * 110), chest + 148); g.lineTo(X(sd * 30), chest + 156); g.fill();
      g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(X(sd * 62) - 20, chest + 50, 40, 15);
      g.strokeStyle = C.jacketD; g.lineWidth = 2.5; g.beginPath(); g.moveTo(X(sd * 40), chest + 18); g.lineTo(X(sd * 52), chest + 110); g.stroke(); }
    for (const sd of [-1, 1]) { p.stroke([[X(sd * 26), chest - 12], [X(sd * 30), chest + torsoH * 0.86]], 9, C.strap); p.stroke([[X(sd * 24), chest - 10], [X(sd * 28), chest + torsoH * 0.86]], 2, C.strapL); }
    p.stroke([[X(-36), chest + 92], [X(36), chest + 92]], 8, C.strap);
    g.fillStyle = C.strap; g.fillRect(0, chest + torsoH * 0.84, 600, 15); g.fillStyle = "#c9b27a"; g.fillRect(cx - 12, chest + torsoH * 0.84 - 2, 24, 19); g.strokeStyle = INK; g.lineWidth = 2.5; g.strokeRect(cx - 12, chest + torsoH * 0.84 - 2, 24, 19);
  });
  p.crescent(torso, "#000", 0.14); p.shape(torso, null, 11);
  drawWings(g, X(62), chest + 92, 0.45);
  for (const sd of [-1, 1]) p.shape([[X(sd * 18), chest - 20], [X(sd * 56), chest - 12], [X(sd * 34), chest + 26]], C.jacketL, 5);
  if (who === "levi") { p.shape(smoothC([[cx - 22, chest - 24], [cx + 22, chest - 24], [cx + 13, chest + 8], [cx + 17, chest + 46], [cx, chest + 54], [cx - 17, chest + 46], [cx - 13, chest + 8]], 4), "#f8f8f4", 5); p.stroke([[cx - 6, chest + 10], [cx + 6, chest + 40]], 2, "#c8c8c0"); }
  if (who === "mikasa") { const sc: P[] = smoothC([[cx - 50, chest - 34], [cx + 50, chest - 34], [cx + 54, chest - 6], [cx + 26, chest + 4], [cx + 34, chest + 80], [cx + 12, chest + 86], [cx + 4, chest + 8], [cx - 50, chest - 4]], 5); p.shape(sc, C.scarf, 8); p.clip(sc, () => { p.crescent(sc, C.scarfD, 0.6); g.save(); g.strokeStyle = C.scarfD; g.lineWidth = 2.5; for (const k of [-26, 0, 26]) { g.beginPath(); g.moveTo(cx + k, chest - 30); g.lineTo(cx + k + 5, chest - 4); g.stroke(); } g.restore(); }); p.shape(sc, null, 8); }
  // ---- arms: armGeo is built for short cartoon arms, so stretch it about the shoulder
  const arms: Arms = pose.arms ?? [{ sh: 10, el: 8, hand: "open" }, { sh: 10, el: 8, hand: "open" }];
  const AK = 1.48;
  const geo = arms.map((a, i) => { const sx = X((i ? 1 : -1) * 70), sy = chest + 22, gm = armGeo(a, i ? 1 : -1, sx, sy); const sc = (q: P): P => [sx + (q[0] - sx) * AK, sy + (q[1] - sy) * AK]; return { path: gm.path.map(sc), wrist: sc(gm.wrist), dir: gm.dir }; });
  const drawArm = (i: number) => {
    const gm = geo[i], n = gm.path.length, up = gm.path.slice(0, Math.ceil(n * 0.5)), fore = gm.path.slice(Math.floor(n * 0.45));
    limb(p, fore, 18 * slim, C.jacket); limb(p, up, 20 * slim, C.jacket); const cf = gm.path[n - 2]; p.ell(cf[0], cf[1], 12, 10, C.jacketD, 4);
    if ((pose.blades ?? 0) > 0) { const d = gm.dir, w = gm.wrist, L = 210 * pose.blades!; const tip: P = [w[0] + d[0] * L, w[1] + d[1] * L], nx = -d[1], ny = d[0];
      p.shape([[w[0] + nx * 6, w[1] + ny * 6], [tip[0] + nx * 4, tip[1] + ny * 4], [tip[0] + d[0] * 14, tip[1] + d[1] * 14], [tip[0] - nx * 6, tip[1] - ny * 6], [w[0] - nx * 8, w[1] - ny * 8]], C.metalL, 4);
      p.stroke([[w[0] + nx * 2, w[1] + ny * 2], [tip[0] + nx * 2, tip[1] + ny * 2]], 1.6, C.metalD); for (let k = 1; k < 5; k++) { const q: P = [w[0] + d[0] * L * k / 5, w[1] + d[1] * L * k / 5]; p.stroke([[q[0] + nx * 6, q[1] + ny * 6], [q[0] - nx * 6, q[1] - ny * 6]], 1.6, C.metalD); } }
    drawHand(p, gm.wrist, gm.dir, (pose.blades ?? 0) > 0 ? "fist" : arms[i].hand ?? "open", 0.72, i ? 1 : -1, C.skin);
  };
  const isUp = (a: { sh: number; el: number }) => a.sh + a.el > 125;
  [0, 1].forEach((i) => { if (!isUp(arms[i])) drawArm(i); });
  // ---- blade boxes hanging along the outer thighs
  if (gear > 0) for (const sd of [-1, 1]) { const bx = X(sd * 70), by = hip + 92; g.save(); g.translate(bx, by); g.rotate(-sd * 0.06); const box: P[] = [[-17, -62], [17, -62], [20, 62], [-20, 62]]; p.shape(box, C.metal, 6);
    p.clip(box, () => { g.fillStyle = C.metalD; g.fillRect(sd * 5, -70, 26 * sd, 140); g.strokeStyle = C.metalD; g.lineWidth = 2.5; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(-20, -46 + k * 19); g.lineTo(20, -46 + k * 19); g.stroke(); } g.fillStyle = C.metalL; g.fillRect(-13, -58, 4, 116); });
    p.shape(box, null, 6); g.restore(); p.stroke([[bx - sd * 10, by - 62], [X(sd * 40), hip - 4]], 5, "#3a3e48"); }
  // ---- head
  for (const sd of [-1, 1]) p.ell(cx + sd * 0.95 * R, hc + 0.08 * R, 0.13 * R, 0.22 * R, C.skin, 6);
  const head = aotHeadPts(cx, hc, R);
  p.shape(head, C.skin, 9);
  p.clip(head, () => { const gr = g.createRadialGradient(cx - R * 0.35, hc - R * 0.4, R * 0.2, cx, hc, R * 1.3); gr.addColorStop(0, "rgba(255,255,255,0.25)"); gr.addColorStop(0.55, "rgba(255,255,255,0)"); gr.addColorStop(1, "rgba(170,90,80,0.3)"); g.fillStyle = gr; g.fillRect(cx - 2 * R, hc - 2 * R, 4 * R, 4 * R);
    g.fillStyle = "rgba(170,100,90,0.22)"; g.beginPath(); g.ellipse(cx, hc - 0.3 * R, R * 1.1, R * 0.28, 0, 0, Math.PI * 2); g.fill();
    if (who === "levi") { g.fillStyle = "#4a4650"; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(cx + sd * 1.05 * R, hc - 0.7 * R); g.lineTo(cx + sd * 0.8 * R, hc - 0.55 * R); g.lineTo(cx + sd * 0.86 * R, hc + 0.05 * R); g.lineTo(cx + sd * 1.05 * R, hc + 0.1 * R); g.fill(); } }
    if (who === "instructor") { g.fillStyle = "rgba(255,255,255,0.35)"; g.beginPath(); g.ellipse(cx - 0.3 * R, hc - 0.8 * R, 0.35 * R, 0.14 * R, -0.3, 0, Math.PI * 2); g.fill(); }
  });
  p.shape(head, null, 9);
  aotFace(p, cx, hc, R, fp, { iris: IRIS[who], narrow: who === "levi" ? 1 : who === "instructor" ? 0.6 : 0, bags: who === "levi" || who === "instructor" ? 1 : 0, fem: who === "mikasa" ? 1 : 0 });
  if (who === "instructor") { const u = R / 50; g.save(); g.fillStyle = "#5a4a3a"; g.beginPath(); g.moveTo(cx - 8 * u, hc + 38 * u); g.lineTo(cx + 8 * u, hc + 38 * u); g.lineTo(cx, hc + 56 * u); g.closePath(); g.fill(); g.restore(); }
  hairCap(p, who, cx, hc, R, T);
  [0, 1].forEach((i) => { if (isUp(arms[i])) drawArm(i); });
};

// ======================= TITANS =======================
const TS = { skin: "#e3a98c", skinD: "#b87462", skinL: "#f6cdb2", hair: "#b8925a", hairD: "#80602f", mouth: "#4a1418", gum: "#9a3a3e" };
/** Smiling Titan, head centre at (x, y), head half-width 100*s. grin 0..1 opens the jaw; reach 0..1 lifts the arms toward camera */
export const drawSmilingTitan = (g: CanvasRenderingContext2D, x: number, y: number, s: number, T: number, grin = 0.2, reach = 0, body = 1) => {
  const p = new Pen(g); g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = "round"; g.lineCap = "round";
  const R = 100, bob = Math.sin(T * 1.6) * 4;
  if (body > 0) {
    // shoulders, chest (no detail below the ribs), arms
    const torso: P[] = smoothC([[-60, 120], [60, 120], [250, 190], [300, 330], [270, 620], [-270, 620], [-300, 330], [-250, 190]], 7);
    p.shape(torso, TS.skin, 12);
    p.clip(torso, () => { p.crescent(torso, TS.skinD, 0.65); g.strokeStyle = "rgba(120,60,50,0.55)"; g.lineWidth = 5;
      for (const sd of [-1, 1]) { quad(g, [sd * 20, 170], [sd * 140, 160], [sd * 240, 200]); g.stroke(); quad(g, [sd * 10, 260], [sd * 140, 380], [sd * 250, 300]); g.stroke(); quad(g, [sd * 60, 440], [sd * 120, 470], [sd * 200, 450]); g.stroke(); }
      g.beginPath(); g.moveTo(0, 200); g.lineTo(0, 600); g.stroke(); g.fillStyle = "rgba(255,240,220,0.3)"; g.beginPath(); g.ellipse(-120, 260, 80, 40, -0.3, 0, Math.PI * 2); g.fill(); });
    p.shape(torso, null, 12);
    for (const sd of [-1, 1]) { const a0: P = [sd * 270, 240], el: P = [sd * (330 - 120 * reach), 480 - 200 * reach], hand: P = [sd * (250 - 120 * reach), 620 - 380 * reach];
      limb(p, [a0, el, hand], 120, TS.skin); const hs = 1 + reach * 0.6; g.save(); g.translate(hand[0], hand[1]); g.scale(hs, hs); p.ell(0, 0, 70, 80, TS.skin, 10); for (let k = -1.5; k <= 1.5; k++) p.stroke([[k * 30, 40], [k * 34, 110]], 34); for (let k = -1.5; k <= 1.5; k++) p.stroke([[k * 30, 40], [k * 34, 108]], 24, TS.skin); g.restore(); }
    limb(p, [[0, 60], [0, 150]], 150, TS.skin);
  }
  g.translate(0, bob);
  // back hair
  const back: P[] = smoothC([[-120, -80], [-140, 60], [-130, 170], [130, 170], [140, 60], [120, -80]], 6); p.shape(back, TS.hair, 10); p.crescent(back, TS.hairD, 0.6); p.shape(back, null, 10);
  // head: long face, broad cheekbones, big chin
  const head: P[] = smoothC([[-95, -40], [-90, -110], [-50, -150], [0, -160], [50, -150], [90, -110], [95, -40], [100, 40], [80, 110], [40, 160], [0, 172], [-40, 160], [-80, 110], [-100, 40]], 6);
  for (const sd of [-1, 1]) p.ell(sd * 100, 10, 18, 32, TS.skin, 8);
  p.shape(head, TS.skin, 12);
  p.clip(head, () => { p.crescent(head, TS.skinD, 0.6); g.fillStyle = "rgba(255,235,215,0.35)"; g.beginPath(); g.ellipse(-40, -60, 50, 26, -0.3, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "rgba(120,60,50,0.55)"; g.lineWidth = 4; for (const sd of [-1, 1]) { quad(g, [sd * 70, 20], [sd * 80, 60], [sd * 60, 90]); g.stroke(); } });
  // eyes: half-closed, curved creepy squint with dark bags
  for (const sd of [-1, 1]) { const ex = sd * 40, ey = -18;
    g.fillStyle = "#fbf4ea"; g.beginPath(); g.moveTo(ex - 24, ey); g.quadraticCurveTo(ex, ey - 10, ex + 24, ey); g.quadraticCurveTo(ex, ey + 8, ex - 24, ey); g.fill();
    g.fillStyle = "#3a2a22"; g.beginPath(); g.ellipse(ex + sd * 2, ey - 1, 7, 5, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = INK; g.lineWidth = 6; quad(g, [ex - 26, ey + 1], [ex, ey - 16], [ex + 26, ey + 1]); g.stroke();
    g.lineWidth = 3; quad(g, [ex - 22, ey + 6], [ex, ey + 12], [ex + 22, ey + 4]); g.stroke();
    g.strokeStyle = "rgba(110,50,50,0.7)"; g.lineWidth = 3; quad(g, [ex - 20, ey + 16], [ex, ey + 22], [ex + 20, ey + 14]); g.stroke();
    g.strokeStyle = INK; g.lineWidth = 5; quad(g, [ex - 24, ey - 26], [ex, ey - 32 + sd * 0], [ex + 26, ey - 24]); g.stroke(); }
  // nose
  g.strokeStyle = "rgba(110,50,50,0.8)"; g.lineWidth = 4; quad(g, [4, -10], [10, 30], [2, 44]); g.stroke(); g.lineWidth = 3; quad(g, [-12, 46], [0, 50], [12, 46]); g.stroke();
  // the grin: ear-to-ear crescent, teeth rows, dark gap that opens with `grin`
  const mw = 82, my = 82, open = 10 + 50 * grin;
  const lipU = (k: number) => my + 4 - 30 * k * k - 10 * k * k * k * k, lipL = (k: number) => lipU(k) + (open + 14) * (1 - k * k);
  g.beginPath(); for (let i = 0; i <= 20; i++) { const k = -1 + i / 10; g.lineTo(k * mw, lipU(k)); } for (let i = 20; i >= 0; i--) { const k = -1 + i / 10; g.lineTo(k * mw, lipL(k)); } g.closePath();
  g.fillStyle = TS.mouth; g.fill(); g.save(); g.clip();
  
  for (let k = -9; k <= 9; k++) { const tx = k * 9, tw = 8.4; g.fillStyle = "#f6efd8"; g.strokeStyle = "#5a3a2a"; g.lineWidth = 1.5;
    const kk = k / 9.5, uy = lipU(kk), ly2 = lipL(kk);
    g.beginPath(); g.roundRect(tx - tw / 2, uy - 4, tw, 22, 2); g.fill(); g.stroke();
    g.beginPath(); g.roundRect(tx - tw / 2, ly2 - 18, tw, 22, 2); g.fill(); g.stroke(); }
  g.restore();
  g.beginPath(); for (let i = 0; i <= 20; i++) { const k = -1 + i / 10; g.lineTo(k * mw, lipU(k)); } for (let i = 20; i >= 0; i--) { const k = -1 + i / 10; g.lineTo(k * mw, lipL(k)); } g.closePath(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  for (const sd of [-1, 1]) { g.strokeStyle = "rgba(110,50,50,0.7)"; g.lineWidth = 3; quad(g, [sd * (mw + 4), my - 10], [sd * (mw + 14), my + 10], [sd * (mw + 2), my + 26]); g.stroke(); }
  p.shape(head, null, 12);
  // fringe: centre-parted strands falling down both sides to the jaw
  for (const sd of [-1, 1]) { const fr: P[] = smoothC([[sd * 4, -160], [sd * 70, -150], [sd * 112, -80], [sd * 118, 40], [sd * 108, 150], [sd * 90, 120], [sd * 86, 20], [sd * 70, -60], [sd * 40, -110], [sd * 12, -120]], 5);
    p.shape(fr, TS.hair, 9); p.clip(fr, () => { p.crescent(fr, TS.hairD, 0.6); g.strokeStyle = TS.hairD; g.lineWidth = 4; for (const k of [0.3, 0.6]) { g.beginPath(); g.moveTo(sd * 20, -140); g.quadraticCurveTo(sd * (60 + 50 * k), -90, sd * (90 + 20 * k), 60 + 60 * k); g.stroke(); } }); p.shape(fr, null, 9); }
  g.restore();
};

const COL = { muscle: "#c8342c", muscleD: "#8a1a18", muscleL: "#e86a54", fiber: "#6a0e10", tendon: "#f0d2b0", tendonD: "#c8a07a" };
/** Colossal Titan (skinless). Head centre at (x, y), head half-width 100*s. jaw 0..1, steam 0..1, body = show shoulders/chest */
export const drawColossal = (g: CanvasRenderingContext2D, x: number, y: number, s: number, T: number, jaw = 0.1, steam = 1, body = 1, glowEyes = 0.6) => {
  const p = new Pen(g); g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = "round"; g.lineCap = "round";
  const fibers = (pts: P[], dir: number, n = 26, col = COL.fiber) => p.clip(pts, () => { g.save(); g.strokeStyle = col; g.lineWidth = 2.5; g.globalAlpha = 0.55; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [a, b] of pts) { x0 = Math.min(x0, a); y0 = Math.min(y0, b); x1 = Math.max(x1, a); y1 = Math.max(y1, b); }
    for (let k = 0; k < n; k++) { const xx = x0 + (k / n) * (x1 - x0); g.beginPath(); g.moveTo(xx, y0); g.quadraticCurveTo(xx + dir * 30, (y0 + y1) / 2, xx + dir * 10, y1); g.stroke(); } g.restore(); });
  if (body > 0) {
    const sh: P[] = smoothC([[-90, 150], [90, 150], [330, 230], [420, 400], [430, 700], [-430, 700], [-420, 400], [-330, 230]], 7);
    p.shape(sh, COL.muscle, 12); fibers(sh, 1, 60); p.clip(sh, () => { p.crescent(sh, COL.muscleD, 0.7); g.fillStyle = COL.tendon; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd * 20, 170); g.lineTo(sd * 300, 260); g.lineTo(sd * 290, 280); g.lineTo(sd * 20, 200); g.fill(); }
      g.strokeStyle = COL.muscleD; g.lineWidth = 6; for (const sd of [-1, 1]) { quad(g, [sd * 10, 300], [sd * 180, 470], [sd * 330, 340]); g.stroke(); } g.fillStyle = COL.tendon; g.beginPath(); g.moveTo(-14, 200); g.lineTo(14, 200); g.lineTo(8, 700); g.lineTo(-8, 700); g.fill(); });
    p.shape(sh, null, 12);
    const neck: P[] = smoothC([[-80, 60], [80, 60], [110, 220], [-110, 220]], 5); p.shape(neck, COL.muscle, 10); fibers(neck, -1, 20); p.clip(neck, () => { g.fillStyle = COL.tendon; g.beginPath(); g.moveTo(-60, 80); g.lineTo(-20, 220); g.lineTo(-34, 220); g.lineTo(-72, 90); g.fill(); g.beginPath(); g.moveTo(60, 80); g.lineTo(20, 220); g.lineTo(34, 220); g.lineTo(72, 90); g.fill(); }); p.shape(neck, null, 10);
  }
  // skull: long, high, bald; tan skin strips over the crown, cheekbones and jaw; red muscle elsewhere
  const head: P[] = smoothC([[-95, -30], [-98, -140], [-60, -205], [0, -222], [60, -205], [98, -140], [95, -30], [100, 50], [80, 120], [44, 168], [0, 180], [-44, 168], [-80, 120], [-100, 50]], 6);
  for (const sd of [-1, 1]) { const ear: P[] = smoothC([[sd * 92, -40], [sd * 130, -60], [sd * 136, 20], [sd * 104, 50]], 4); p.shape(ear, COL.muscle, 8); fibers(ear, sd, 8); p.shape(ear, null, 8); }
  p.shape(head, COL.muscle, 12); fibers(head, 0.4, 50);
  p.clip(head, () => {
    p.crescent(head, COL.muscleD, 0.6);
    g.fillStyle = COL.tendon; g.strokeStyle = INK; g.lineWidth = 4;
    const strip = (pts: P[]) => { const sp = smoothC(pts, 5); g.beginPath(); sp.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.closePath(); g.fill(); g.stroke(); };
    strip([[-50, -215], [50, -215], [40, -120], [16, -60], [-16, -60], [-40, -120]]);                       // crown plate down to the brow
    for (const sd of [-1, 1]) { strip([[sd * 24, -70], [sd * 90, -60], [sd * 96, -36], [sd * 30, -40]]);            // brow ridge
      strip([[sd * 70, 10], [sd * 98, 0], [sd * 84, 120], [sd * 40, 168], [sd * 30, 150], [sd * 66, 100]]);       // cheekbone → jaw strip
      strip([[sd * 50, 40], [sd * 86, 30], [sd * 74, 60], [sd * 50, 64]]); }
    strip([[-10, -60], [10, -60], [16, 30], [6, 44], [-6, 44], [-16, 30]]);                                          // nose ridge
    g.globalAlpha = 0.35; g.fillStyle = "#fff4dc"; g.beginPath(); g.ellipse(-20, -170, 26, 40, 0, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1;
    // deep eye sockets with glint
    for (const sd of [-1, 1]) { g.fillStyle = "#2a0606"; g.beginPath(); g.ellipse(sd * 46, -14, 30, 16, sd * -0.1, 0, Math.PI * 2); g.fill();
      if (glowEyes > 0) { const gl = g.createRadialGradient(sd * 48, -14, 0, sd * 48, -14, 40); gl.addColorStop(0, `rgba(255,250,230,${glowEyes})`); gl.addColorStop(1, "rgba(255,250,230,0)"); g.fillStyle = gl; g.beginPath(); g.arc(sd * 48, -14, 40, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = "#f4f0e0"; g.beginPath(); g.ellipse(sd * 50, -14, 9, 5, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = "#2a2a30"; g.beginPath(); g.arc(sd * 50, -14, 3.5, 0, Math.PI * 2); g.fill(); }
    // lipless grimace: full rows of teeth, jaw drops with `jaw`
    const ty = 92, jd = jaw * 40;
    g.fillStyle = "#3a0606"; g.beginPath(); g.roundRect(-62, ty - 18, 124, 40 + jd, 10); g.fill();
    for (let k = -6; k <= 6; k++) { g.fillStyle = "#f6efd8"; g.strokeStyle = "#4a2a20"; g.lineWidth = 2; g.beginPath(); g.roundRect(k * 9.5 - 4.5, ty - 20, 9, 22, 2); g.fill(); g.stroke(); g.beginPath(); g.roundRect(k * 9.5 - 4.5, ty + 4 + jd, 9, 20, 2); g.fill(); g.stroke(); }
    g.strokeStyle = COL.muscleD; g.lineWidth = 5; for (const sd of [-1, 1]) { quad(g, [sd * 66, ty - 30], [sd * 80, ty + 6], [sd * 64, ty + 40 + jd]); g.stroke(); }
  });
  p.shape(head, null, 12);
  // steam
  if (steam > 0) { g.save(); for (let k = 0; k < 14; k++) { const u = ((T * 0.35 + k / 14) % 1), sx = (rnd(k, 1) - 0.5) * 520 + Math.sin(T + k) * 30, sy = 120 - u * 520; g.globalAlpha = steam * 0.18 * Math.sin(u * Math.PI); g.fillStyle = "#fff6ee"; g.beginPath(); g.arc(sx, sy, 50 + 90 * u, 0, Math.PI * 2); g.fill(); } g.restore(); }
  g.restore();
};
void lerp;
