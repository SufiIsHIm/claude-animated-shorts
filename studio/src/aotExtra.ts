// Video 3 extras: the open field outside the walls (rolling hills, pines, giant trees), Reiner with a parachute,
// the Marleyan airship, and effects (titan lightning, steam bursts, debris, slash arcs, wires, speed lines).
import { sky, Light } from "./aotSets";
import { smoothC } from "./chars";

type G = CanvasRenderingContext2D;
type P = [number, number];
const INK = "#1e1412";
const rnd = (k: number, j = 0) => { const x = Math.sin(k * 127.1 + j * 311.7) * 43758.5453; return x - Math.floor(x); };
const path = (g: G, pts: P[], close = true) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (close) g.closePath(); };
const fill = (g: G, pts: P[], col: string, ow = 3, sh: [P[], string][] = []) => {
  path(g, pts); g.fillStyle = col; g.fill();
  if (sh.length) { g.save(); path(g, pts); g.clip(); for (const [s, c] of sh) { path(g, s); g.fillStyle = c; g.fill(); } g.restore(); }
  if (ow) { path(g, pts); g.lineJoin = "round"; g.lineWidth = ow; g.strokeStyle = INK; g.stroke(); }
};
const sm = (pts: P[], n = 6) => smoothC(pts, n);
const mixHex = (a: string, b: string, t: number) => { const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16); const ch = (s2: number) => Math.round(((pa >> s2) & 255) * (1 - t) + ((pb >> s2) & 255) * t); return `rgb(${ch(16)},${ch(8)},${ch(0)})`; };

// ------------------------------------------------------------------ field set (screen space, px = horizontal parallax offset)
const pine = (g: G, x: number, y: number, h: number, col: string, colS: string, ow: number) => {
  const w = h * 0.36;
  fill(g, [[x - w * 0.06, y], [x + w * 0.06, y], [x + w * 0.06, y - h * 0.15], [x - w * 0.06, y - h * 0.15]], "#4a3020", ow);
  for (let k = 0; k < 4; k++) { const yy = y - h * (0.12 + k * 0.21), ww = w * (1 - k * 0.2);
    fill(g, [[x - ww, yy], [x, yy - h * 0.38], [x + ww, yy], [x + ww * 0.4, yy - h * 0.04], [x, yy + h * 0.02], [x - ww * 0.4, yy - h * 0.04]], col, ow, [[[[x, yy - h * 0.38], [x + ww, yy], [x + ww * 0.4, yy - h * 0.04], [x, yy + h * 0.02]], colS]]); }
};
/** a giant tree (forest of giant trees): huge trunk with roots and a canopy above the frame */
const giantTree = (g: G, x: number, ground: number, w: number, top: number, L: Light) => {
  const bark = L === "sunset" ? "#6a3a2a" : "#6a4a32", barkS = L === "sunset" ? "#3a1a14" : "#3e2a1c";
  const tr: P[] = sm([[x - w * 0.5, top], [x + w * 0.5, top], [x + w * 0.56, ground - w * 0.6], [x + w * 1.1, ground], [x - w * 1.1, ground], [x - w * 0.56, ground - w * 0.6]], 5);
  fill(g, tr, bark, 4, [[sm([[x + w * 0.1, top], [x + w * 0.5, top], [x + w * 0.56, ground - w * 0.6], [x + w * 1.1, ground], [x + w * 0.2, ground]], 4), barkS]]);
  g.save(); path(g, tr); g.clip(); g.strokeStyle = barkS; g.lineWidth = 3; for (let k = 0; k < 9; k++) { const xx = x - w * 0.45 + k * w * 0.11; g.beginPath(); g.moveTo(xx, top); g.bezierCurveTo(xx + 8, (top + ground) / 2, xx - 8, ground - 60, xx + (xx - x) * 0.8, ground); g.stroke(); } g.restore();
  for (let k = 0; k < 7; k++) { const a = -0.3 + k * 0.6, cx = x + Math.sin(a + k) * w * 1.4, cy = top - w * 0.3 - rnd(k, 3) * w; g.fillStyle = k % 2 ? "#2e5a2e" : "#3e7038"; g.beginPath(); g.arc(cx, cy, w * (0.9 + 0.5 * rnd(k, 4)), 0, Math.PI * 2); g.fill(); }
};
export const fieldSet = (g: G, W: number, H: number, o: { light?: Light; t?: number; px?: number; trees?: boolean; horizon?: number; details?: boolean } = {}) => {
  const L = o.light ?? "day", t = o.t ?? 0, px = o.px ?? 0, hy = o.horizon ?? H * 0.5;
  sky(g, W, hy + 40, hy, L, t);
  // distant mountain range
  if (o.details) for (const [col, amp, base, f2, par] of [["#9ab0c8", 170, 0, 0.0035, 0.02], ["#7e98b0", 110, 10, 0.006, 0.04]] as [string, number, number, number, number][]) {
    g.fillStyle = L === "sunset" ? mixHex(col, "#b06a5a", 0.5) : col; g.beginPath(); g.moveTo(0, hy); for (let x = 0; x <= W; x += 12) { const xx = x + px * par; const v = Math.abs(Math.sin(xx * f2 + base)) * 0.7 + Math.abs(Math.sin(xx * f2 * 2.3 + 1)) * 0.3; g.lineTo(x, hy - 30 - amp * v); } g.lineTo(W, hy); g.closePath(); g.fill();
    g.fillStyle = "rgba(255,255,255,0.55)"; for (let x = 0; x <= W; x += 12) { const xx = x + px * par; const v = Math.abs(Math.sin(xx * f2 + base)) * 0.7 + Math.abs(Math.sin(xx * f2 * 2.3 + 1)) * 0.3; if (v > 0.8) g.fillRect(x, hy - 30 - amp * v, 12, 10); } }
  // distant wall on the horizon (we are outside it)
  g.fillStyle = L === "sunset" ? "#b07858" : "#c8b49a"; g.fillRect(0, hy - 34, W, 34); g.fillStyle = "rgba(255,255,255,0.25)"; g.fillRect(0, hy - 34, W, 4);
  for (let x = ((-px * 0.05) % 60) - 60; x < W; x += 60) { g.fillStyle = "rgba(90,60,40,0.25)"; g.fillRect(x, hy - 34, 6, 34); }
  // hill bands far → near
  const bands: [string, string, number, number][] = L === "sunset" ? [["#6a7a4a", "#4a5a3a", 0.1, 30], ["#5a7a3a", "#3e5a2a", 0.3, 50], ["#4a6e2e", "#2e4a1e", 0.6, 80]] : [["#8ab07a", "#6a9060", 0.1, 30], ["#6aa050", "#4a7a3a", 0.3, 50], ["#5a9440", "#3a6a2a", 0.6, 80]];
  bands.forEach(([c, cS, par, amp], i) => {
    const y0 = hy + i * (H - hy) * 0.22, off = px * par;
    const pts: P[] = [[0, H]]; for (let x = 0; x <= W; x += 20) pts.push([x, y0 + amp * Math.sin((x + off) * 0.004 + i * 2) + amp * 0.5 * Math.sin((x + off) * 0.011 + i)]); pts.push([W, H]);
    const gr = g.createLinearGradient(0, y0 - amp, 0, H); gr.addColorStop(0, c); gr.addColorStop(1, cS); path(g, pts); g.fillStyle = gr; g.fill();
    // pines along each band
    for (let k = 0; k < 14; k++) { const xx = ((rnd(k, i + 1) * W * 1.6 - off) % (W * 1.6) + W * 1.6) % (W * 1.6) - W * 0.3, yy = y0 + amp * Math.sin((xx + off) * 0.004 + i * 2) + amp * 0.5 * Math.sin((xx + off) * 0.011 + i) + 6;
      const h = (40 + 50 * rnd(k, i + 5)) * (1 + i * 0.9); pine(g, xx, yy, h, L === "sunset" ? "#2a4a2a" : "#2e6a34", L === "sunset" ? "#1a2e1a" : "#1e4a24", 1 + i); }
    // grass flicks on the nearest band
    if (i === 2) { g.strokeStyle = "rgba(30,60,20,0.55)"; g.lineWidth = 3; for (let k = 0; k < 90; k++) { const xx = ((rnd(k, 9) * W * 1.4 - off * 1.2) % (W * 1.4) + W * 1.4) % (W * 1.4) - W * 0.2, yy = y0 + 60 + rnd(k, 10) * (H - y0); g.beginPath(); g.moveTo(xx, yy); g.quadraticCurveTo(xx + 4 + Math.sin(t * 2 + k) * 4, yy - 14, xx + 8 + Math.sin(t * 2 + k) * 6, yy - 26); g.stroke(); } }
  });
  if (o.details) {
    // winding dirt road from the foreground to the horizon
    g.save(); g.beginPath(); for (let i = 0; i <= 30; i++) { const u = i / 30, y = H - u * (H - hy), w = 160 * (1 - u) + 6, x = W * 0.55 + Math.sin(u * 5 + 0.5) * 160 * (1 - u) - px * (1 - u) * 0.5; if (i) g.lineTo(x - w, y); else g.moveTo(x - w, y); }
    for (let i = 30; i >= 0; i--) { const u = i / 30, y = H - u * (H - hy), w = 160 * (1 - u) + 6, x = W * 0.55 + Math.sin(u * 5 + 0.5) * 160 * (1 - u) - px * (1 - u) * 0.5; g.lineTo(x + w, y); }
    g.closePath(); const rg = g.createLinearGradient(0, hy, 0, H); rg.addColorStop(0, "#c8b08a"); rg.addColorStop(1, "#a88a5e"); g.fillStyle = rg; g.fill(); g.strokeStyle = "rgba(90,60,30,0.35)"; g.lineWidth = 2; g.stroke(); g.restore();
    // Survey Corps riders galloping along the road (tiny, green capes), plus a fired green flare trail
    for (let k = 0; k < 5; k++) { const u = 0.55 + k * 0.035, y = H - u * (H - hy), x = W * 0.55 + Math.sin(u * 5 + 0.5) * 160 * (1 - u) - px * (1 - u) * 0.5 + (k % 2 ? 18 : -18), sc = (1 - u) * 1.1, gal = Math.sin(t * 14 + k) * 2;
      g.save(); g.translate(x, y + gal); g.scale(sc, sc); g.fillStyle = "#4a3022"; g.beginPath(); g.ellipse(0, -22, 26, 10, 0, 0, Math.PI * 2); g.fill(); g.fillRect(14, -40, 7, 20); g.beginPath(); g.ellipse(24, -42, 9, 6, -0.4, 0, Math.PI * 2); g.fill();
      for (const lx of [-18, -10, 12, 20]) g.fillRect(lx, -16, 3.5, 16 + Math.sin(t * 14 + lx) * 3); g.fillStyle = "#2f5c3c"; g.beginPath(); g.moveTo(-4, -50); g.lineTo(-24, -30); g.lineTo(6, -30); g.fill(); g.fillStyle = "#e8d0b0"; g.beginPath(); g.arc(-2, -54, 5, 0, Math.PI * 2); g.fill(); g.restore(); }
    for (const [fx, col, t0] of [[0.28, "#5ad06a", 0], [0.72, "#5ad06a", 0.6]] as [number, string, number][]) { const u = Math.min(1, ((t + t0) % 6) / 1.6); const x0 = W * fx - px * 0.3, y0 = hy + 30, x1 = x0 + 60 * u, y1 = y0 - 560 * u;
      g.save(); g.strokeStyle = "rgba(220,235,220,0.55)"; g.lineWidth = 16; g.lineCap = "round"; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 + 10, (y0 + y1) / 2, x1, y1); g.stroke(); g.fillStyle = col; g.shadowColor = col; g.shadowBlur = 30; g.beginPath(); g.arc(x1, y1, 11, 0, Math.PI * 2); g.fill(); g.restore(); }
    // stone ruins on the middle hill
    { const rx = W * 0.18 - px * 0.3, ry = hy + (H - hy) * 0.24; g.save(); g.translate(rx, ry); g.fillStyle = "#b8ae98"; g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -70); g.lineTo(20, -84); g.lineTo(34, -60); g.lineTo(60, -66); g.lineTo(70, -30); g.lineTo(96, -40); g.lineTo(100, 0); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = "#3a3026"; g.fillRect(14, -46, 12, 18); g.fillRect(70, -26, 12, 16); g.strokeStyle = "rgba(90,80,60,0.5)"; for (let k = 1; k < 5; k++) { g.beginPath(); g.moveTo(0, -k * 15); g.lineTo(100, -k * 15 + 2); g.stroke(); } g.restore(); }
    // birds
    for (let k = 0; k < 6; k++) { const bx = ((k * 140 + t * 60) % (W + 200)) - 100, by = hy * 0.45 + Math.sin(k * 2.1) * 60, fl = Math.sin(t * 12 + k) * 0.6; g.strokeStyle = "#2a2a34"; g.lineWidth = 3; g.beginPath(); g.moveTo(bx - 14, by - 5 * fl); g.quadraticCurveTo(bx - 5, by - 10 - 5 * fl, bx, by); g.quadraticCurveTo(bx + 5, by - 10 - 5 * fl, bx + 14, by - 5 * fl); g.stroke(); }
    // wildflowers and rocks in the near grass
    for (let k = 0; k < 120; k++) { const x = ((rnd(k, 21) * W * 1.4 - px * 1.2) % (W * 1.4) + W * 1.4) % (W * 1.4) - W * 0.2, y = H * 0.78 + rnd(k, 22) * H * 0.22, r = 3 + 5 * rnd(k, 23) * (y / H);
      g.fillStyle = ["#f0e060", "#ffffff", "#e070a0", "#a080e0"][k % 4]; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.fillStyle = "#f8c030"; g.beginPath(); g.arc(x, y, r * 0.35, 0, Math.PI * 2); g.fill(); }
    for (let k = 0; k < 8; k++) { const x = ((rnd(k, 31) * W * 1.4 - px * 1.1) % (W * 1.4) + W * 1.4) % (W * 1.4) - W * 0.2, y = H * 0.8 + rnd(k, 32) * H * 0.18, r = 14 + 26 * rnd(k, 33);
      fill(g, sm([[x - r, y], [x - r * 0.7, y - r * 0.6], [x + r * 0.2, y - r * 0.8], [x + r, y - r * 0.2], [x + r * 0.9, y]], 3), "#9a948a", 2.5, [[[[x, y - r], [x + r, y - r], [x + r, y], [x, y]], "#6a6458"]]); }
  }
  if (o.trees) { giantTree(g, W * 0.12 - px * 0.8, H * 0.92, 120, -50, L); giantTree(g, W * 0.95 - px * 0.8, H * 0.86, 90, -50, L); }
};

// ------------------------------------------------------------------ Reiner (human, small figure) with parachute
/** Reiner hanging from a parachute: feet at (x, y), s = 1 → ~300 px tall figure; chute opens with `open` 0..1 */
export const drawReinerChute = (g: G, x: number, y: number, s: number, open: number, T: number) => {
  g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = "round"; g.lineCap = "round";
  const sway = Math.sin(T * 1.6) * 0.08 * open; g.rotate(sway);
  if (open > 0.02) { const cy = -520, cw = 260 * open, ch = 150 * (0.4 + 0.6 * open);
    for (const k of [-1, -0.5, 0, 0.5, 1]) { g.strokeStyle = "#5a4a3a"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(k * 26, -250); g.lineTo(k * cw * 0.95, cy + ch * 0.1); g.stroke(); }
    const can: P[] = []; for (let i = 0; i <= 20; i++) { const a = Math.PI + (i / 20) * Math.PI; can.push([Math.cos(a) * cw, cy + Math.sin(a) * ch]); } for (let i = 8; i >= 0; i--) { const u = -1 + i / 4; can.push([u * cw, cy + 18 * Math.abs(Math.sin(i * 1.4)) + 8]); }
    fill(g, can, "#e8e0cc", 4, [[[[0, cy - ch], [cw, cy], [0, cy + 30]], "#b8ae98"]]);
    g.strokeStyle = "#a89a80"; g.lineWidth = 2.5; for (const k of [-0.5, 0, 0.5]) { g.beginPath(); g.moveTo(k * cw, cy + 10); g.quadraticCurveTo(k * cw * 0.6, cy - ch * 0.8, 0, cy - ch); g.stroke(); } }
  // legs (dark trousers, boots)
  for (const sd of [-1, 1]) { fill(g, sm([[sd * 6, -150], [sd * 34, -150], [sd * 32 + Math.sin(T * 3 + sd) * 4, -40], [sd * 30, 0], [sd * 8, 0], [sd * 8, -40]], 3), "#3a4430", 3); fill(g, sm([[sd * 6, -36], [sd * 34, -36], [sd * 40, 0], [sd * 4, 0]], 2), "#2a1e16", 3); }
  // white coat
  const coat: P[] = sm([[-40, -255], [40, -255], [52, -200], [58, -120], [44, -100], [-44, -100], [-58, -120], [-52, -200]], 4);
  fill(g, coat, "#e8e4dc", 3.4, [[sm([[10, -255], [52, -200], [58, -120], [44, -100], [16, -100]], 3), "#b8b2a6"]]);
  g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -250); g.lineTo(0, -102); g.stroke();
  // arms raised to the risers; red armband
  for (const sd of [-1, 1]) { fill(g, sm([[sd * 34, -250], [sd * 54, -244], [sd * 40, -300], [sd * 28, -330], [sd * 14, -326], [sd * 26, -296]], 3), "#e8e4dc", 3); fill(g, [[sd * 48, -262], [sd * 56, -258], [sd * 48, -282], [sd * 40, -286]], "#c8282a", 2); g.fillStyle = "#e8c8a8"; g.beginPath(); g.arc(sd * 22, -334, 9, 0, Math.PI * 2); g.fill(); g.lineWidth = 2.4; g.strokeStyle = INK; g.stroke(); }
  // head: short blond hair, stern face
  const hc = -290; fill(g, sm([[-26, hc - 16], [26, hc - 16], [28, hc + 14], [16, hc + 34], [0, hc + 40], [-16, hc + 34], [-28, hc + 14]], 4), "#ecc8a6", 3, [[[[6, hc - 16], [30, hc - 16], [30, hc + 40], [6, hc + 40]], "#c89c7c"]]);
  fill(g, sm([[-30, hc - 2], [-28, hc - 30], [0, hc - 40], [28, hc - 30], [30, hc - 2], [18, hc - 16], [0, hc - 20], [-18, hc - 16]], 4), "#e8d48a", 3, [[[[4, hc - 40], [30, hc - 40], [30, hc], [4, hc]], "#b8a058"]]);
  for (const sd of [-1, 1]) { g.fillStyle = "#3a3020"; g.fillRect(sd * 12 - 6, hc + 4, 12, 3); g.fillStyle = "#c8a040"; g.beginPath(); g.arc(sd * 12, hc + 8, 2.2, 0, Math.PI * 2); g.fill(); }
  g.strokeStyle = INK; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-7, hc + 26); g.lineTo(7, hc + 26); g.stroke();
  g.restore();
};

// ------------------------------------------------------------------ Marleyan airship (cigar hull, fins, gondola)
export const drawAirship = (g: G, x: number, y: number, s: number, L: Light) => {
  g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = "round";
  const base = L === "sunset" ? "#5a5058" : "#8a8a90", shade = L === "sunset" ? "#2e2830" : "#5a5a62", lit = L === "sunset" ? "#d89a6a" : "#c8c8cc";
  const hull: P[] = []; for (let i = 0; i <= 40; i++) { const a = (i / 40) * Math.PI * 2; hull.push([Math.cos(a) * 420, Math.sin(a) * 90 * (Math.cos(a) < 0 ? 1 : 0.92)]); }
  fill(g, hull, base, 4, [[[[-430, 10], [430, 10], [430, 100], [-430, 100]], shade], [[[-300, -70], [300, -74], [300, -56], [-300, -52]], lit]]);
  g.strokeStyle = shade; g.lineWidth = 2; for (let k = -6; k <= 6; k++) { g.beginPath(); g.ellipse(k * 60, 0, 6, 86 - Math.abs(k) * 8, 0, 0, Math.PI * 2); g.stroke(); }
  for (const sd of [-1, 1]) fill(g, [[330, sd * 20], [470, sd * 120], [480, sd * 30], [400, sd * 10]], base, 3, [[[[400, 0], [480, sd * 120], [480, 0]], shade]]);
  fill(g, sm([[-120, 88], [100, 88], [90, 130], [-110, 130]], 3), shade, 3); for (let k = -4; k <= 3; k++) { g.fillStyle = L === "sunset" ? "#ffcf7a" : "#3a4a5a"; g.fillRect(k * 24 - 6, 100, 12, 12); }
  g.restore();
};

// ------------------------------------------------------------------ effects
/** shifter / thunder-spear lightning: yellow branching bolt from the sky down to (x, y) */
export const lightning = (g: G, x: number, y: number, top: number, k: number, seed: number) => {
  if (k <= 0) return;
  const bolt = (x0: number, y0: number, x1: number, y1: number, w: number, depth: number, sd: number) => {
    const pts: P[] = [[x0, y0]]; const n = 9; for (let i = 1; i < n; i++) { const u = i / n; pts.push([x0 + (x1 - x0) * u + (rnd(sd, i) - 0.5) * 90 * (1 - u * 0.5), y0 + (y1 - y0) * u]); } pts.push([x1, y1]);
    for (const [ww, col] of [[w * 3.2, "rgba(255,220,80,0.35)"], [w * 1.6, "#ffd23a"], [w * 0.6, "#fffbe0"]] as [number, string][]) { g.beginPath(); pts.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.strokeStyle = col; g.lineWidth = ww; g.lineJoin = "miter"; g.stroke(); }
    if (depth > 0) for (let i = 2; i < n - 1; i += 3) { const [bx, by] = pts[i]; bolt(bx, by, bx + (rnd(sd, i + 20) - 0.5) * 300, by + 120 + rnd(sd, i + 30) * 200, w * 0.5, depth - 1, sd * 7 + i); }
  };
  g.save(); g.globalAlpha = Math.min(1, k); g.globalCompositeOperation = "lighter"; bolt(x + (rnd(seed, 1) - 0.5) * 120, top, x, y, 14, 2, seed); g.restore();
  const gl = g.createRadialGradient(x, y, 0, x, y, 520); gl.addColorStop(0, `rgba(255,240,170,${0.85 * k})`); gl.addColorStop(1, "rgba(255,220,120,0)"); g.fillStyle = gl; g.beginPath(); g.arc(x, y, 520, 0, Math.PI * 2); g.fill();
};
/** billowing steam / smoke puffs around (x, y) */
export const steam = (g: G, x: number, y: number, spread: number, t: number, a: number, col = "#fff6ee", n = 16) => {
  if (a <= 0) return; g.save();
  for (let k = 0; k < n; k++) { const u = ((t * 0.35 + k / n) % 1), sx = x + (rnd(k, 1) - 0.5) * spread * (0.6 + u), sy = y - u * spread * 0.9, r = spread * (0.12 + 0.28 * u);
    g.globalAlpha = a * 0.5 * Math.sin(u * Math.PI); const sg = g.createRadialGradient(sx, sy, 0, sx, sy, r); sg.addColorStop(0, col); sg.addColorStop(0.6, col); sg.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = sg; g.beginPath(); g.arc(sx, sy, r, 0, Math.PI * 2); g.fill(); }
  g.restore();
};
/** flying chunks of stone (wall / ground) from (x, y), u = 0..1 progress */
export const debris = (g: G, x: number, y: number, u: number, size: number, n = 22, col = "#b8a488", seed = 1) => {
  if (u <= 0 || u >= 1.4) return;
  for (let k = 0; k < n; k++) { const a = -Math.PI * (0.1 + 0.8 * rnd(k, seed)), v = 0.6 + rnd(k, seed + 1), r = size * (0.3 + 0.9 * rnd(k, seed + 2));
    const px = x + Math.cos(a) * v * 900 * u * (rnd(k, 3) > 0.5 ? 1 : -1), py = y + Math.sin(a) * v * 700 * u + 900 * u * u;
    g.save(); g.translate(px, py); g.rotate(u * 8 * (rnd(k, 4) - 0.5)); fill(g, [[-r, -r * 0.6], [r * 0.7, -r], [r, r * 0.4], [-r * 0.4, r * 0.8]], col, 2.5, [[[[0, 0], [r, -r], [r, r], [0, r]], "rgba(0,0,0,0.25)"]]); g.restore(); }
};
/** anime slash arc */
export const slash = (g: G, x: number, y: number, r: number, a0: number, a1: number, k: number) => {
  if (k <= 0 || k >= 1) return; const a = a0 + (a1 - a0) * Math.min(1, k * 1.6), fade = 1 - Math.max(0, (k - 0.6) / 0.4);
  g.save(); g.globalAlpha = fade; g.globalCompositeOperation = "lighter";
  for (const [w, col] of [[34, "rgba(160,220,255,0.35)"], [16, "#dff4ff"], [5, "#ffffff"]] as [number, string][]) { g.beginPath(); g.arc(x, y, r, a0, a); g.strokeStyle = col; g.lineWidth = w; g.lineCap = "round"; g.stroke(); }
  g.restore();
};
/** speed lines radiating from (cx, cy) */
export const speedLines = (g: G, W: number, H: number, cx: number, cy: number, a: number, seed: number, col = "rgba(255,255,255,0.7)") => {
  if (a <= 0) return; g.save(); g.globalAlpha = a; g.strokeStyle = col;
  for (let k = 0; k < 60; k++) { const ang = rnd(k, seed) * Math.PI * 2, r0 = 260 + 300 * rnd(k, seed + 1); g.lineWidth = 1.5 + 5 * rnd(k, seed + 2); g.beginPath(); g.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0); g.lineTo(cx + Math.cos(ang) * 1600, cy + Math.sin(ang) * 1600); g.stroke(); }
  g.restore(); void W; void H;
};
/** an ODM wire with the hook */
export const wire = (g: G, a: P, b: P, k: number) => {
  if (k <= 0) return; const e: P = [a[0] + (b[0] - a[0]) * Math.min(1, k), a[1] + (b[1] - a[1]) * Math.min(1, k)];
  g.save(); g.strokeStyle = "#2a2a2e"; g.lineWidth = 3; g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo((a[0] + e[0]) / 2, (a[1] + e[1]) / 2 + 20 * (1 - Math.min(1, k)), e[0], e[1]); g.stroke();
  g.fillStyle = "#9a9aa2"; g.beginPath(); g.moveTo(e[0], e[1]); g.lineTo(e[0] - 10, e[1] - 6); g.lineTo(e[0] - 10, e[1] + 6); g.closePath(); g.fill(); g.restore();
};
/** a gas puff from the ODM tanks */
export const gasPuff = (g: G, x: number, y: number, dx: number, t: number, a: number) => steam(g, x, y, 160, t * 3, a, "#f4f4f6", 8 + (dx > 0 ? 0 : 0));
