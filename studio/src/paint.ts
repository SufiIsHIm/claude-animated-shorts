// Painting toolkit for polished 2D sets (style of analysis/harvest_breakdown_and_gaps.md):
// dark plum ink outlines, two-tone cel shading + soft gradient light, light rays, glows, vignette, bokeh, halftone,
// film grain, depth blur, drifting particles, and the white "sticker" halo around characters.
export type G = CanvasRenderingContext2D;
export type P = [number, number];
export const INK = "#2a1a2b";
export const W = 1080, H = 1920;

export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = (x: number) => { x = clamp(x); return x * x * (3 - 2 * x); };
export const back = (x: number, k = 1.7) => { x = clamp(x); const y = x - 1; return 1 + (k + 1) * y * y * y + k * y * y; };
export const rnd = (k: number, j = 0) => { const x = Math.sin(k * 127.1 + j * 311.7) * 43758.5453; return x - Math.floor(x); };

export const hex = (c: string) => { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
export const mix = (a: string, b: string, t: number) => {
  const A = hex(a), B = hex(b), c = (i: number) => Math.round(A[i] + (B[i] - A[i]) * t).toString(16).padStart(2, "0");
  return `#${c(0)}${c(1)}${c(2)}`;
};
export const rgba = (c: string, a: number) => { const [r, g, b] = hex(c); return `rgba(${r},${g},${b},${a})`; };
export const darken = (c: string, k: number) => mix(c, "#1a0f24", k);
export const lighten = (c: string, k: number) => mix(c, "#fff8ec", k);

// ---------------- paths ----------------
export const path = (g: G, pts: P[], close = true) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (close) g.closePath(); };
/** smooth closed curve through points (Catmull-Rom → Bézier) */
export const smoothPath = (g: G, pts: P[], close = true) => {
  const n = pts.length; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  const N = close ? n : n - 1;
  for (let i = 0; i < N; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const a0 = close || i > 0 ? p0 : p1, a3 = close || i < n - 2 ? p3 : p2;
    g.bezierCurveTo(p1[0] + (p2[0] - a0[0]) / 6, p1[1] + (p2[1] - a0[1]) / 6, p2[0] - (a3[0] - p1[0]) / 6, p2[1] - (a3[1] - p1[1]) / 6, p2[0], p2[1]);
  }
  if (close) g.closePath();
};

/** Filled, cel-shaded, outlined shape. light: direction the light comes FROM (radians, canvas). */
export type Fill = { base: string; shade?: string; hi?: string; light?: number; ink?: number; inkCol?: string; smooth?: boolean; shadeAmt?: number };
export const shape = (g: G, pts: P[], f: Fill) => {
  const L = f.light ?? -2.3, mk = () => (f.smooth ? smoothPath(g, pts) : path(g, pts));
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, r = Math.hypot(x1 - x0, y1 - y0) / 2 || 1;
  mk(); g.fillStyle = f.base; g.fill();
  g.save(); mk(); g.clip();
  // soft gradient: lit side lighter, far side darker
  const dx = Math.cos(L), dy = Math.sin(L);
  const gr = g.createLinearGradient(cx + dx * r, cy + dy * r, cx - dx * r, cy - dy * r);
  gr.addColorStop(0, rgba(f.hi ?? lighten(f.base, 0.35), 0.55)); gr.addColorStop(0.45, rgba(f.base, 0)); gr.addColorStop(1, rgba(f.shade ?? darken(f.base, 0.35), 0.75 * (f.shadeAmt ?? 1)));
  g.fillStyle = gr; g.fillRect(x0 - 5, y0 - 5, x1 - x0 + 10, y1 - y0 + 10);
  // hard cel shadow band on the far side (offset copy of the silhouette)
  g.translate(-dx * r * 0.22, -dy * r * 0.22);
  g.globalCompositeOperation = "source-atop";
  g.restore();
  if ((f.ink ?? 6) > 0) { mk(); g.lineJoin = "round"; g.lineWidth = f.ink ?? 6; g.strokeStyle = f.inkCol ?? INK; g.stroke(); }
};
/** two-tone cel shadow inside a shape: fill the shape, then a darker copy offset away from the light, clipped */
export const celShape = (g: G, pts: P[], base: string, opts: { shade?: string; off?: number; light?: number; ink?: number; smooth?: boolean; hi?: boolean } = {}) => {
  const L = opts.light ?? -2.3, off = opts.off ?? 0.18, mk = () => (opts.smooth === false ? path(g, pts) : smoothPath(g, pts));
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  const r = Math.max(x1 - x0, y1 - y0);
  mk(); g.fillStyle = opts.shade ?? darken(base, 0.3); g.fill();
  g.save(); mk(); g.clip();
  g.translate(Math.cos(L) * r * off, Math.sin(L) * r * off);
  mk(); g.fillStyle = base; g.fill();
  if (opts.hi !== false) { g.translate(Math.cos(L) * r * off * 0.9, Math.sin(L) * r * off * 0.9); g.scale(1, 1); mk(); g.globalAlpha = 0.35; g.fillStyle = lighten(base, 0.55); g.fill(); g.globalAlpha = 1; }
  g.restore();
  if ((opts.ink ?? 6) > 0) { mk(); g.lineJoin = "round"; g.lineWidth = opts.ink ?? 6; g.strokeStyle = INK; g.stroke(); }
};
export const rect = (x: number, y: number, w: number, h: number): P[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
export const ellipsePts = (cx: number, cy: number, rx: number, ry: number, n = 40): P[] => Array.from({ length: n }, (_, i) => [cx + rx * Math.cos((i / n) * Math.PI * 2), cy + ry * Math.sin((i / n) * Math.PI * 2)] as P);

// ---------------- light & atmosphere ----------------
export const vgrad = (g: G, stops: [number, string][], y0 = 0, y1 = H, x = 0, w = W) => {
  const gr = g.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, c]) => gr.addColorStop(o, c)); g.fillStyle = gr; g.fillRect(x, y0, w, y1 - y0);
};
export const glow = (g: G, x: number, y: number, r: number, col: string, a = 1) => {
  const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgba(col, a)); gr.addColorStop(0.4, rgba(col, a * 0.45)); gr.addColorStop(1, rgba(col, 0));
  g.save(); g.globalCompositeOperation = "lighter"; g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore();
};
/** soft god rays fanning from (x,y) */
export const rays = (g: G, x: number, y: number, ang: number, spread: number, len: number, col: string, a: number, n = 9, t = 0) => {
  g.save(); g.globalCompositeOperation = "lighter";
  for (let i = 0; i < n; i++) {
    const c = ang + (i / (n - 1) - 0.5) * spread + Math.sin(t * 0.4 + i * 1.7) * 0.015, w = 0.02 + 0.035 * rnd(i, 3);
    const gr = g.createLinearGradient(x, y, x + Math.cos(c) * len, y + Math.sin(c) * len);
    const aa = a * (0.35 + 0.65 * rnd(i, 5)) * (0.85 + 0.15 * Math.sin(t * 0.8 + i));
    gr.addColorStop(0, rgba(col, aa)); gr.addColorStop(1, rgba(col, 0));
    g.fillStyle = gr; g.beginPath(); g.moveTo(x, y);
    g.lineTo(x + Math.cos(c - w) * len, y + Math.sin(c - w) * len); g.lineTo(x + Math.cos(c + w) * len, y + Math.sin(c + w) * len); g.closePath(); g.fill();
  }
  g.restore();
};
export const vignette = (g: G, a = 0.55, col = "#1a0f24", inner = 0.45) => {
  const gr = g.createRadialGradient(W / 2, H * 0.48, H * inner * 0.6, W / 2, H * 0.48, H * 0.78);
  gr.addColorStop(0, rgba(col, 0)); gr.addColorStop(1, rgba(col, a)); g.fillStyle = gr; g.fillRect(0, 0, W, H);
};
export const bokeh = (g: G, t: number, col: string, n = 14, a = 0.18, seed = 1) => {
  g.save(); g.globalCompositeOperation = "lighter";
  for (let i = 0; i < n; i++) {
    const x = ((rnd(i, seed) * W + t * (8 + 14 * rnd(i, seed + 1))) % (W + 200)) - 100, y = rnd(i, seed + 2) * H * 0.8, r = 30 + 90 * rnd(i, seed + 3);
    const gr = g.createRadialGradient(x, y, r * 0.6, x, y, r); gr.addColorStop(0, rgba(col, a)); gr.addColorStop(1, rgba(col, 0));
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  g.restore();
};
/** dust motes / sparkles drifting upward */
export const motes = (g: G, t: number, col = "#fff6d8", n = 40, area: [number, number, number, number] = [0, 0, W, H], speed = 30, seed = 7) => {
  g.save(); g.globalCompositeOperation = "lighter";
  for (let i = 0; i < n; i++) {
    const [ax, ay, aw, ah] = area, x = ax + ((rnd(i, seed) * aw + Math.sin(t * 0.7 + i) * 20) % aw), y = ay + ah - ((rnd(i, seed + 1) * ah + t * speed * (0.5 + rnd(i, seed + 2))) % ah);
    const r = 1.5 + 3.5 * rnd(i, seed + 3), tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i * 3.1));
    g.fillStyle = rgba(col, 0.75 * tw); g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    if (i % 6 === 0) sparkle(g, x, y, r * 4 * tw, col);
  }
  g.restore();
};
export const sparkle = (g: G, x: number, y: number, r: number, col = "#ffffff") => {
  g.save(); g.fillStyle = col; g.beginPath();
  g.moveTo(x, y - r); g.quadraticCurveTo(x, y, x + r, y); g.quadraticCurveTo(x, y, x, y + r); g.quadraticCurveTo(x, y, x - r, y); g.quadraticCurveTo(x, y, x, y - r); g.fill(); g.restore();
};
/** comic halftone dots fading toward the top */
export const halftone = (g: G, col: string, a = 0.12, step = 22, y0 = 0, y1 = H) => {
  g.save(); g.fillStyle = rgba(col, a);
  for (let y = y0; y < y1; y += step) for (let x = (y / step) % 2 ? step / 2 : 0; x < W; x += step) {
    const r = step * 0.32 * ((y - y0) / (y1 - y0)); if (r < 0.6) continue; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  g.restore();
};
/** paper-grain noise overlay (cheap, deterministic) */
export const grain = (g: G, f: number, a = 0.05) => {
  g.save(); g.globalAlpha = a;
  for (let i = 0; i < 900; i++) { const x = rnd(i, f) * W, y = rnd(i, f + 99) * H; g.fillStyle = rnd(i, f + 7) > 0.5 ? "#ffffff" : "#000000"; g.fillRect(x, y, 2, 2); }
  g.restore();
};

// ---------------- layers / depth ----------------
const offs: Record<string, OffscreenCanvas> = {};
export const layer = (key: string, w = W, h = H) => {
  if (!offs[key] || offs[key].width !== w) offs[key] = new OffscreenCanvas(w, h);
  const c = offs[key], g = c.getContext("2d")! as unknown as G; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); return { c, g };
};
/** draw fn into a layer and composite it blurred (depth of field) */
export const blurred = (g: G, px: number, fn: (lg: G) => void, alpha = 1) => {
  const { c, g: lg } = layer("blur" + px); fn(lg);
  g.save(); g.globalAlpha = alpha; g.filter = `blur(${px}px)`; g.drawImage(c, 0, 0); g.restore();
};
/** white sticker halo + soft contact shadow around anything drawn by fn (characters) */
export const sticker = (g: G, fn: (lg: G) => void, halo = 7, shadowY?: number, shadowX = W / 2, shadowW = 170) => {
  const { c, g: lg } = layer("sticker"); fn(lg);
  if (shadowY !== undefined) { g.save(); g.fillStyle = "rgba(30,15,40,0.28)"; g.filter = "blur(6px)"; g.beginPath(); g.ellipse(shadowX, shadowY, shadowW, shadowW * 0.16, 0, 0, Math.PI * 2); g.fill(); g.restore(); }
  const { c: hc, g: hg } = layer("halo");
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; hg.drawImage(c, Math.cos(a) * halo, Math.sin(a) * halo); }
  hg.globalCompositeOperation = "source-in"; hg.fillStyle = "#ffffff"; hg.fillRect(0, 0, W, H); hg.globalCompositeOperation = "source-over";
  g.drawImage(hc, 0, 0); g.drawImage(c, 0, 0);
};

// ---------------- camera ----------------
/** apply a camera: zoom k about (cx,cy) + pan; returns a restore fn */
export const camera = (g: G, k: number, cx: number, cy: number, px = 0, py = 0, rot = 0) => {
  g.save(); g.translate(W / 2 + px, H / 2 + py); g.rotate(rot); g.scale(k, k); g.translate(-cx, -cy);
  return () => g.restore();
};
