// Shared hand-drawing helpers for reference-accurate characters (same method as levi.ts):
// filled shapes with clipped cel shadows, tapered ink strokes, quadratic curves, Catmull-Rom smoothing.
import { smoothC } from "./chars";

export type P = [number, number];
export type Ctx = CanvasRenderingContext2D;
export const INK = "#1a1214";
export const sm = (pts: P[], n = 6) => smoothC(pts, n);
export const path = (g: Ctx, pts: P[], close = true) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (close) g.closePath(); };
export const fillShape = (g: Ctx, pts: P[], fill: string | CanvasGradient, ow = 1.8, shadows: [P[], string | CanvasGradient][] = [], ink = INK) => {
  path(g, pts); g.fillStyle = fill; g.fill();
  if (shadows.length) { g.save(); path(g, pts); g.clip(); for (const [sp, col] of shadows) { path(g, sp); g.fillStyle = col; g.fill(); } g.restore(); }
  if (ow > 0) { path(g, pts); g.lineJoin = "round"; g.lineWidth = ow; g.strokeStyle = ink; g.stroke(); }
};
export const taper = (g: Ctx, pts: P[], w: number, col = INK) => {
  const n = pts.length; if (n < 2) return; const Lp: P[] = [], Rp: P[] = [];
  pts.forEach(([x, y], i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, ww = (w * Math.sin(Math.PI * (0.08 + 0.84 * (i / (n - 1))))) / 2;
    Lp.push([x - (dy / l) * ww, y + (dx / l) * ww]); Rp.push([x + (dy / l) * ww, y - (dx / l) * ww]); });
  path(g, [...Lp, ...Rp.reverse()]); g.fillStyle = col; g.fill();
};
export const curve = (a: P, c: P, b: P, n = 10): P[] => { const o: P[] = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; o.push([u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]); } return o; };
export const line = (g: Ctx, pts: P[], w: number, col = INK) => { path(g, pts, false); g.lineCap = "round"; g.lineJoin = "round"; g.lineWidth = w; g.strokeStyle = col; g.stroke(); };
export const mirX = (pts: P[], cx: number): P[] => pts.map(([x, y]) => [2 * cx - x, y] as P);
export const dot = (g: Ctx, x: number, y: number, r: number, col: string, ow = 0) => { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = col; g.fill(); if (ow) { g.lineWidth = ow; g.strokeStyle = INK; g.stroke(); } };
export const rnd = (k: number, j = 0) => { const x = Math.sin(k * 127.1 + j * 311.7) * 43758.5453; return x - Math.floor(x); };
