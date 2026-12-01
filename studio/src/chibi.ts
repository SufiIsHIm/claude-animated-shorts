// Chibi-style faces (Luffy & Chopper): glossy black eyes with highlights, happy arcs, blush, cat mouth with tongue.
// Every expression is a set of NUMBERS so two expressions can be blended smoothly (no snapping between faces).
import type { Face } from "./chars";

export type FP = {
  open: number;      // 1 open eyes .. 0 closed (blink line) ; happy arcs use `happy`
  happy: number;     // 0..1 closed "^ ^" smile arcs
  size: number;      // eye size multiplier
  pupil: number;     // 1 = big glossy black eyes, <0.6 = small pupils in white (shock)
  lookX: number; lookY: number;
  brow: number;      // -1 angry (inner down) .. +1 worried (inner up)
  browY: number;     // raise (+) / lower (-)
  mouthOpen: number; // 0 closed line .. 1 wide open
  mouthW: number;    // width multiplier
  smile: number;     // -1 frown .. +1 big smile curve
  tongue: number;    // 0..1
  teeth: number;     // 0..1 gritted teeth band
  blush: number;     // 0..1
  sweat: number;     // 0..1
  wavy: number;      // 0..1 nervous wavy mouth
  ko: number;        // 0..1 X eyes
  dizzy: number;     // 0..1 spiral eyes
  wink: number;      // 0..1 right eye closes into an arc
};
const BASE: FP = { open: 1, happy: 0, size: 1, pupil: 1, lookX: 0, lookY: 0, brow: 0, browY: 0, mouthOpen: 0, mouthW: 1, smile: 0.4, tongue: 0, teeth: 0, blush: 0.6, sweat: 0, wavy: 0, ko: 0, dizzy: 0, wink: 0 };
const F = (o: Partial<FP>): FP => ({ ...BASE, ...o });
export const CHIBI: Record<string, FP> = {
  neutral: F({}),
  grin: F({ happy: 1, open: 0, mouthOpen: 0.9, mouthW: 1.25, smile: 1, tongue: 0.8, blush: 0.9 }),
  confident: F({ mouthOpen: 0.55, mouthW: 1.2, smile: 1, tongue: 0.5, brow: -0.2, blush: 0.7 }),
  smug: F({ open: 0.6, lookX: 0.5, mouthOpen: 0.15, smile: 0.9, brow: -0.3, blush: 0.6 }),
  wink: F({ wink: 1, mouthOpen: 0.7, mouthW: 1.2, smile: 1, tongue: 0.7, blush: 0.9 }),
  shock: F({ size: 1.18, pupil: 0.45, mouthOpen: 1, mouthW: 0.75, smile: -0.1, brow: 0.6, browY: 0.6, blush: 0.3 }),
  worried: F({ brow: 1, browY: 0.3, mouthOpen: 0, smile: -0.3, wavy: 1, sweat: 1, lookX: -0.3, blush: 0.4 }),
  angry: F({ open: 0.75, brow: -1, browY: -0.3, mouthOpen: 0.5, smile: -0.2, teeth: 1, blush: 0.3 }),
  talk: F({ mouthOpen: 0.55, mouthW: 0.9, smile: 0.5, tongue: 0.4, browY: 0.3 }),
  blink: F({ open: 0 }),
  ko: F({ ko: 1, open: 0, mouthOpen: 0.4, wavy: 1, smile: -0.2, tongue: 0.9, blush: 0.2 }),
  dazed: F({ dizzy: 1, open: 0, mouthOpen: 0.4, wavy: 1, smile: 0, tongue: 0.6, blush: 0.3 }),
  happyTalk: F({ happy: 1, open: 0, mouthOpen: 0.6, smile: 1, tongue: 0.5, blush: 0.9 }),
};
export const mixFP = (a: FP, b: FP, k: number): FP => {
  const o = {} as FP; for (const key of Object.keys(a) as (keyof FP)[]) o[key] = a[key] + (b[key] - a[key]) * k; return o;
};
/** map an old Face preset object to the closest chibi expression */
export const fromFace = (f: Face): FP => {
  const name = Object.entries(CHIBI).find(([n]) => n === (f as any).__name)?.[0];
  if (name) return CHIBI[name];
  if (f.eyes === "x") return CHIBI.ko; if (f.eyes === "spiral") return CHIBI.dazed; if (f.eyes === "ring") return CHIBI.shock;
  if (f.eyes === "closed") return CHIBI.blink; if (f.eyes === "wink") return CHIBI.wink;
  if (f.eyes === "happy") return CHIBI.grin; if (f.mouth === "teeth") return CHIBI.angry; if (f.mouth === "wave") return CHIBI.worried;
  if (f.eyes === "half") return CHIBI.smug; if (f.mouth === "o") return CHIBI.talk; if (f.mouth === "grin") return CHIBI.confident;
  return CHIBI.neutral;
};

type Pen = { g: CanvasRenderingContext2D };
const INK = "#22161f";
/** draw a chibi face centred at (cx, cy) on a head of radius R. eyeGap/eyeY tune per character. */
export const chibiFace = (p: Pen, cx: number, cy: number, R: number, f: FP, opt: { eyeGap?: number; eyeY?: number; mouthY?: number; blushCol?: string; tongueCol?: string; whiteEyes?: boolean; nose?: string; freckles?: boolean; lip?: string; goldTeeth?: boolean; lidded?: number; reptile?: number; fangs?: number } = {}) => {
  const g = p.g, u = R / 50;
  const ex = (opt.eyeGap ?? 19) * u, ey = cy + (opt.eyeY ?? -2) * u + f.lookY * 2 * u, lx = f.lookX * 4 * u;
  g.save(); g.lineCap = "round"; g.lineJoin = "round";
  // blush
  if (f.blush > 0.02) for (const s of [-1, 1]) {
    const bx = cx + s * (ex + 6 * u), by = ey + 13 * u;
    const gr = g.createRadialGradient(bx, by, 0, bx, by, 11 * u); gr.addColorStop(0, `rgba(255,110,120,${0.55 * f.blush})`); gr.addColorStop(1, "rgba(255,110,120,0)");
    g.fillStyle = gr; g.beginPath(); g.ellipse(bx, by, 12 * u, 7 * u, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = `rgba(220,80,90,${0.5 * f.blush})`; g.lineWidth = 1.4 * u;
    for (const k of [-1, 0, 1]) { g.beginPath(); g.moveTo(bx + k * 4 * u - 1.5 * u, by + 2 * u); g.lineTo(bx + k * 4 * u + 1.5 * u, by - 2 * u); g.stroke(); }
  }
  // eyes
  for (const s of [-1, 1]) {
    const x = cx + s * ex + lx;
    const happyK = Math.max(f.happy, s > 0 ? f.wink : 0);
    const rx = 9 * u * f.size, ry = 11 * u * f.size;
    if (f.ko > 0.5) { g.strokeStyle = INK; g.lineWidth = 3.6 * u; g.beginPath(); g.moveTo(x - 7 * u, ey - 7 * u); g.lineTo(x + 7 * u, ey + 7 * u); g.moveTo(x + 7 * u, ey - 7 * u); g.lineTo(x - 7 * u, ey + 7 * u); g.stroke(); continue; }
    if (f.dizzy > 0.5) { g.strokeStyle = INK; g.lineWidth = 2.6 * u; g.beginPath(); for (let k = 0; k < 40; k++) { const a = k * 0.45 * s, rr = k * 0.27 * u; const X = x + Math.cos(a) * rr, Y = ey + Math.sin(a) * rr; if (k) g.lineTo(X, Y); else g.moveTo(X, Y); } g.stroke(); continue; }
    const openK = Math.max(0, Math.min(1, f.open)) * (1 - happyK);
    if (openK > 0.04) {
      g.save(); g.translate(x, ey); g.scale(1, openK);
      if ((opt.reptile ?? 0) > 0.05) {
        const k = opt.reptile!;
        g.fillStyle = "#fff6c8"; g.strokeStyle = INK; g.lineWidth = 2.8 * u; g.beginPath(); g.ellipse(0, 0, rx * 1.2, ry * 0.9, 0, 0, Math.PI * 2); g.fill(); g.stroke();
        const gr = g.createRadialGradient(0, 0, 1, 0, 0, rx); gr.addColorStop(0, "#ffe04a"); gr.addColorStop(1, "#e0861a"); g.fillStyle = gr; g.beginPath(); g.ellipse(lx * 0.25, 0, rx * 0.85, ry * 0.85, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = INK; g.beginPath(); g.ellipse(lx * 0.25, 0, rx * (0.5 - 0.38 * k), ry * 0.8, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#ffffff"; g.beginPath(); g.arc(lx * 0.25 - rx * 0.35, -ry * 0.35, rx * 0.12, 0, Math.PI * 2); g.fill();
      } else if (f.pupil > 0.7 && opt.whiteEyes) {
        g.fillStyle = "#ffffff"; g.strokeStyle = INK; g.lineWidth = 2.6 * u; g.beginPath(); g.ellipse(0, 0, rx * 1.15, ry, 0, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = INK; g.beginPath(); g.ellipse(lx * 0.25, ry * 0.08, rx * 0.72, ry * 0.68, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#ffffff"; g.beginPath(); g.arc(lx * 0.25 - rx * 0.25, -ry * 0.25, rx * 0.2, 0, Math.PI * 2); g.fill();
      } else if (f.pupil > 0.7) {
        // glossy black eye with two highlights
        g.fillStyle = INK; g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); g.fill();
        const gr = g.createLinearGradient(0, -ry, 0, ry); gr.addColorStop(0, "rgba(90,70,120,0)"); gr.addColorStop(1, "rgba(120,90,160,0.55)");
        g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, rx * 0.86, ry * 0.86, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(-rx * 0.3 + lx * 0.2, -ry * 0.38, rx * 0.36, ry * 0.3, -0.4, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.arc(rx * 0.35, ry * 0.4, rx * 0.15, 0, Math.PI * 2); g.fill();
      } else {
        // shock: white eye, tiny pupil
        g.fillStyle = "#ffffff"; g.strokeStyle = INK; g.lineWidth = 2.6 * u; g.beginPath(); g.ellipse(0, 0, rx * 1.1, ry * 1.05, 0, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = INK; g.beginPath(); g.arc(lx * 0.3, 0, rx * f.pupil * 0.75, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#ffffff"; g.beginPath(); g.arc(lx * 0.3 - rx * 0.18, -rx * 0.2, rx * 0.15, 0, Math.PI * 2); g.fill();
      }
      g.restore();
      if (opt.lidded && f.pupil > 0.7) { g.fillStyle = opt.lip ? "#f0c9a0" : "#f0c9a0"; g.beginPath(); g.ellipse(x, ey - ry * 0.95 * openK, rx * 1.3, ry * opt.lidded * 1.1 * openK, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = INK; g.lineWidth = 3.2 * u; g.beginPath(); g.moveTo(x - rx * 1.1, ey - ry * (0.95 - opt.lidded * 1.05) * openK); g.lineTo(x + rx * 1.1, ey - ry * (0.95 - opt.lidded * 1.05) * openK); g.stroke(); }
    }
    if (happyK > 0.05) { g.strokeStyle = INK; g.lineWidth = 3.8 * u; g.globalAlpha = Math.min(1, happyK * 1.4); g.beginPath(); g.ellipse(x, ey + 3 * u, 8.5 * u, 6.5 * u, 0, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); g.globalAlpha = 1; }
    else if (openK <= 0.04) { g.strokeStyle = INK; g.lineWidth = 3.4 * u; g.beginPath(); g.ellipse(x, ey - 1 * u, 8 * u, 3 * u, 0, Math.PI * 0.08, Math.PI * 0.92); g.stroke(); }
    // brow
    const by = ey - (17 + 4 * f.browY) * u * f.size;
    g.strokeStyle = INK; g.lineWidth = 3.4 * u; g.beginPath();
    g.moveTo(x - s * 7 * u, by + (-f.brow * 3.5) * u); g.quadraticCurveTo(x, by - 2 * u, x + s * 7 * u, by + (f.brow * 2) * u); g.stroke();
  }
  if (opt.nose) { g.fillStyle = opt.nose; g.strokeStyle = INK; g.lineWidth = 2.4 * u; g.beginPath(); g.ellipse(cx + lx * 0.6, ey + 13 * u, 6.5 * u, 4.8 * u, 0, 0, Math.PI * 2); g.fill(); g.stroke(); g.fillStyle = "rgba(255,255,255,0.6)"; g.beginPath(); g.ellipse(cx + lx * 0.6 - 2 * u, ey + 11.5 * u, 2 * u, 1.2 * u, -0.3, 0, Math.PI * 2); g.fill(); }
  if (opt.freckles) { g.fillStyle = "rgba(120,70,40,0.7)"; for (const s2 of [-1, 1]) for (const [dx, dy] of [[0, 0], [4, 3], [-3, 4]]) { g.beginPath(); g.arc(cx + s2 * (ex + 10 * u) + dx * u, ey + 17 * u + dy * u, 1.3 * u, 0, Math.PI * 2); g.fill(); } }
  // mouth
  const mx = cx + lx * 0.5, my = cy + (opt.mouthY ?? 20) * u, w = 10 * u * f.mouthW, oh = 17 * u * f.mouthOpen;
  g.strokeStyle = INK; g.lineWidth = 3.2 * u;
  if (f.teeth > 0.5) {
    g.fillStyle = "#ffffff"; g.beginPath(); g.roundRect(mx - 11 * u, my - 5 * u, 22 * u, 10 * u, 3 * u); g.fill(); g.stroke();
    g.lineWidth = 1.5 * u; g.beginPath(); g.moveTo(mx - 11 * u, my); g.lineTo(mx + 11 * u, my); for (const k of [-1, 0, 1]) { g.moveTo(mx + k * 5.5 * u, my - 5 * u); g.lineTo(mx + k * 5.5 * u, my + 5 * u); } g.stroke();
  } else if (oh < 1.5 * u && opt.lip) {
    g.fillStyle = opt.lip; g.strokeStyle = INK; g.lineWidth = 2.4 * u; const c = f.smile * 3 * u;
    g.beginPath(); g.moveTo(mx - w, my); g.quadraticCurveTo(mx - w / 2, my - 4.5 * u, mx, my - 2.5 * u); g.quadraticCurveTo(mx + w / 2, my - 4.5 * u, mx + w, my);
    g.quadraticCurveTo(mx, my + 6 * u + c, mx - w, my); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(mx - w * 0.8, my + 0.2 * u); g.quadraticCurveTo(mx, my + 1.5 * u + c * 0.5, mx + w * 0.8, my + 0.2 * u); g.stroke();
    g.fillStyle = "rgba(255,255,255,0.45)"; g.beginPath(); g.ellipse(mx - w * 0.3, my + 2.4 * u, w * 0.18, 1 * u, 0, 0, Math.PI * 2); g.fill();
  } else if (oh < 1.5 * u) {
    if (f.wavy > 0.5) { g.beginPath(); for (let i = 0; i <= 12; i++) { const X = mx - 8 * u + i * 1.35 * u, Y = my + 1.6 * u * Math.sin(i * 1.4); if (i) g.lineTo(X, Y); else g.moveTo(X, Y); } g.stroke(); }
    else { // cat mouth ":3" curve, curved by smile
      const c = f.smile * 4 * u;
      g.beginPath(); g.moveTo(mx - w, my - c * 0.5); g.quadraticCurveTo(mx - w / 2, my + c, mx, my - 0.5 * u); g.quadraticCurveTo(mx + w / 2, my + c, mx + w, my - c * 0.5); g.stroke();
    }
  } else {
    // open mouth: D-shape when smiling, oval when shocked; dark red inside + tongue
    g.beginPath();
    if (f.smile > 0.2) { g.moveTo(mx - w, my - 2 * u); g.quadraticCurveTo(mx, my - 2 * u - f.smile * 2 * u, mx + w, my - 2 * u); g.quadraticCurveTo(mx + w * 0.9, my + oh, mx, my + oh); g.quadraticCurveTo(mx - w * 0.9, my + oh, mx - w, my - 2 * u); }
    else g.ellipse(mx, my + oh * 0.35, w * 0.8, oh * 0.6 + 2 * u, 0, 0, Math.PI * 2);
    g.closePath(); g.fillStyle = "#7a2030"; g.fill();
    if ((opt.fangs ?? 0) > 0.05) { g.save(); g.clip(); g.fillStyle = "#fffef4"; g.strokeStyle = INK; g.lineWidth = 1.4 * u;
      const fl = 6 * u * opt.fangs!; for (let k = -3; k <= 3; k++) { const fx = mx + k * w / 3.6; g.beginPath(); g.moveTo(fx - w / 8, my - 2.5 * u); g.lineTo(fx, my - 2.5 * u + fl * (k % 3 === 0 ? 1.6 : 1)); g.lineTo(fx + w / 8, my - 2.5 * u); g.fill(); g.stroke();
        g.beginPath(); g.moveTo(fx - w / 9, my + oh); g.lineTo(fx + w / 16, my + oh - fl * 0.9); g.lineTo(fx + w / 7, my + oh); g.fill(); g.stroke(); }
      g.restore(); g.beginPath(); }
    if (opt.goldTeeth) { g.save(); g.clip(); g.fillStyle = "#f2c034"; g.fillRect(mx - w, my - 4 * u, 2 * w, 5 * u); g.strokeStyle = "#a8781a"; g.lineWidth = 1.2 * u; for (let k = -3; k <= 3; k++) { g.beginPath(); g.moveTo(mx + k * w / 3.5, my - 4 * u); g.lineTo(mx + k * w / 3.5, my + 1 * u); g.stroke(); } g.fillStyle = "#7a4a10"; g.font = `900 ${2.6 * u}px sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("GO!GO!", mx, my - 1.5 * u); g.restore(); g.beginPath(); }
    if (f.tongue > 0.05 && !opt.goldTeeth && !(opt.fangs && opt.fangs > 0.3)) { g.save(); g.clip(); g.fillStyle = opt.tongueCol ?? "#f07a88"; g.beginPath(); g.ellipse(mx + 1 * u, my + oh * 0.9, w * 0.62, oh * 0.45 * f.tongue + 2 * u, 0, 0, Math.PI * 2); g.fill(); g.restore(); }
    g.strokeStyle = INK; g.lineWidth = 3.2 * u; g.stroke();
  }
  // sweat drop
  if (f.sweat > 0.05) { g.globalAlpha = f.sweat; const sx = cx + 40 * u, sy = cy - 22 * u; g.fillStyle = "#9fd8ff"; g.strokeStyle = INK; g.lineWidth = 2.2 * u; g.beginPath(); g.moveTo(sx, sy - 10 * u); g.quadraticCurveTo(sx + 7 * u, sy + 2 * u, sx, sy + 5 * u); g.quadraticCurveTo(sx - 7 * u, sy + 2 * u, sx, sy - 10 * u); g.fill(); g.stroke(); g.globalAlpha = 1; }
  g.restore();
};

/** smooth face timeline: keys [[time, name], ...] → blended FP at T (each change eases over `dur` s); adds soft blinks */
export const faceTL = (T: number, keys: [number, string][], dur = 0.14, blinkSeed = 0): FP => {
  let i = 0; for (let k = 0; k < keys.length; k++) if (keys[k][0] <= T) i = k;
  const cur = CHIBI[keys[i][1]] ?? CHIBI.neutral, prev = i > 0 ? CHIBI[keys[i - 1][1]] ?? CHIBI.neutral : cur;
  let k = Math.min(1, Math.max(0, (T - keys[i][0]) / dur)); k = k * k * (3 - 2 * k);
  const f = mixFP(prev, cur, k);
  // soft blink every ~3.2 s (6 frames: close-hold-open), skipped on closed/KO faces
  const ph = (T + blinkSeed * 1.37) % 3.2, b = ph < 0.2 ? Math.sin((ph / 0.2) * Math.PI) : 0;
  if (f.open > 0.3 && f.ko < 0.5 && f.dizzy < 0.5) f.open *= 1 - b;
  // gentle idle eye drift
  f.lookX += 0.15 * Math.sin(T * 0.9 + blinkSeed); f.lookY += 0.1 * Math.sin(T * 0.7 + blinkSeed * 2);
  return f;
};
