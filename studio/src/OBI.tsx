// Video 4: "Obito vs Akainu" — animated to the target timeline in videos/obito-vs-akainu/SCRIPT.md.
// Voice comes last: BEATS holds each beat's narration + window; when the WAV arrives, replace the windows with real word timings.
import React, { useEffect, useRef } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { G, W, H, clamp, lerp, ease, back, rnd, layer, grain, glow, vignette } from "./paint";
import { hqScene } from "./marineHQ";
import { drawObito, drawObitoBack, obitoScaleFor, eye } from "./obito";
import { drawAkainu, drawAkainuBack } from "./akainu";
import { magmaBillow, magmaFist, burnSpot } from "./magma";
import { acePunch, luffyAce, wbFace, punkHazard } from "./flashback";
import { drawSixPaths, tsb, staff } from "./sixpaths";
import { kamuiWarp, kamuiEyeGlow, kamuiDimension, kamuiProj } from "./kamui";
import { steam, debris, speedLines } from "./aotExtra";

const FPS = 30;
export const OBI_END = 66.0;
type Beat = { a: number; b: number; text: string };
const BEATS: Beat[] = [
  { a: 0.0, b: 4.6, text: "Obito Uchiha warps straight into Marine Headquarters… and Fleet Admiral Akainu is waiting. Only one walks away." },
  { a: 6.0, b: 14.0, text: "Obito declared the Fourth Shinobi World War. His Sharingan can warp things into another dimension, and most attacks pass right through him." },
  { a: 14.0, b: 21.5, text: "Akainu is made of magma. He killed Fire Fist Ace with one punch, melted half of Whitebeard's face, and fought Aokiji for ten straight days." },
  { a: 21.5, b: 22.6, text: "Fight!" },
  { a: 22.6, b: 27.6, text: "Akainu opens with Great Eruption, a fist of magma… straight through nothing. Obito phases right through it." },
  { a: 27.6, b: 32.6, text: "Obito fires back with a massive fire jutsu. But magma ranks above fire. Akainu wipes it away with one hand… and walks through." },
  { a: 32.6, b: 38.2, text: "Meteor Volcano. Magma rains from the sky. Obito warps some away… but there are too many." },
  { a: 38.2, b: 44.0, text: "But Akainu finds the same weakness Minato found. Obito has to turn solid to attack… and in that moment, a magma fist hits him clean." },
  { a: 44.0, b: 47.0, text: "Obito hits the wall. His mask shatters." },
  { a: 47.0, b: 51.0, text: "Then he stands up… with the Ten-Tails inside him." },
  { a: 51.0, b: 54.0, text: "Six Paths Obito. And now he warps Akainu… into his dimension." },
  { a: 54.0, b: 58.0, text: "Akainu falls from the sky of the Kamui dimension…" },
  { a: 58.0, b: 62.5, text: "He looks up… and sees the sky filling with giant shuriken. Thousands of them." },
  { a: 62.5, b: 66.0, text: "Akainu looks down… and accepts it. Winner: Obito." },
];
// estimated per-word timings (evenly spread inside each beat) until the real voice replaces them
const WORDS: { w: string; s: number; e: number }[] = BEATS.flatMap((b) => { const ws = b.text.split(" "); const d = (b.b - b.a - 0.3) / ws.length; return ws.map((w, i) => ({ w, s: b.a + i * d, e: b.a + (i + 1) * d })); });

// ---------------- helpers
type Pt = [number, number];
const AK = 0.95, OBS = obitoScaleFor(AK);           // canon scale: Akainu 306 cm, Obito 182 cm
const label = (g: G, txt: string, x: number, y: number, k: number, col = "#f4ead6", size = 72) => {
  if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); g.font = `900 ${size}px 'Arial Black', Impact, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  g.lineWidth = size * 0.24; g.strokeStyle = "#ffffff"; g.strokeText(txt, 0, 0); g.lineWidth = size * 0.13; g.strokeStyle = "#140a0a"; g.strokeText(txt, 0, 0); g.fillStyle = col; g.fillText(txt, 0, 0); g.restore(); };
const flash = (g: G, col: string, a: number) => { if (a <= 0) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = Math.min(1, a); g.fillStyle = col; g.fillRect(0, 0, W, H); g.restore(); };
const shake = (g: G, amt: number, f: number) => g.translate(Math.sin(f * 2.1) * amt, Math.cos(f * 1.7) * amt);
const impactFrame = (g: G, inv = true) => { const { c, g: lg } = layer("obiImpact"); lg.drawImage(g.canvas, 0, 0); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = inv ? "grayscale(1) contrast(9) invert(1)" : "grayscale(1) contrast(9)"; g.drawImage(c, 0, 0); g.filter = "none"; g.restore(); };
const cam = (g: G, z: number, fx: number, fy: number, sx: number, sy: number, draw: () => void, rot = 0) => { g.save(); g.translate(sx, sy); g.rotate(rot); g.scale(z, z); g.translate(-fx, -fy); draw(); g.restore(); };
const tilted = (g: G, x: number, y: number, a: number, draw: () => void) => { g.save(); g.translate(x, y); g.rotate(a); g.translate(-x, -y); draw(); g.restore(); };
const HQ = (g: G, T: number, damage = 0, dusk = 0) => hqScene(g, W, H, { t: T, shot: "plaza", damage, dusk });
const tint = (g: G, col: string) => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = col; g.fillRect(0, 0, W, H); g.restore(); };
/** where Akainu's fist is on screen (drawn at x, y, scale s, punch pk, side) */
const akFist = (x: number, y: number, s: number, pk: number, side: 1 | -1): Pt => { const px = side < 0 ? 214 : 426, vx = side < 0 ? -59 : 59, vy = 320, th = side < 0 ? 1.45 * pk : -1.45 * pk;
  const rx = vx * Math.cos(th) - vy * Math.sin(th), ry = vx * Math.sin(th) + vy * Math.cos(th); return [x + (px + rx - 320) * s, y - (1030 - (190 + ry)) * s]; };
/** Obito's mask eye-hole / right eye on screen */
const obEye = (x: number, y: number, s: number): Pt => [x + (284 - 300) * s, y - (990 - 100) * s];

/** flowing magma along a path, width w0 at the source and w1 at the head (perspective), head at u = progress */
const flow = (g: G, path: Pt[], progress: number, w0: number, w1: number, t: number, seed = 0, n = 20, tail = 0.9) => {
  if (progress <= 0) return; const at = (u: number): Pt => { const x = clamp(u) * (path.length - 1), i = Math.min(path.length - 2, Math.floor(x)), f = x - i; return [lerp(path[i][0], path[i + 1][0], f), lerp(path[i][1], path[i + 1][1], f)]; };
  for (let k = n; k >= 0; k--) { const u = progress - (k / n) * tail; if (u < 0 || u > 1.02) continue; const [x, y] = at(u), w = lerp(w0, w1, clamp(u)) * (0.55 + 0.45 * (1 - k / n)) * (1 + 0.1 * Math.sin(t * 6 + k)), wob = Math.sin(t * 4 + k * 1.3) * w * 0.15;
    magmaBillow(g, x + wob, y - wob, w, t + k * 0.27, { heat: 0.7 + 0.3 * (1 - k / n), smoke: k > n * 0.55 ? 0.8 : 0.25, seed: seed + k * 13 }); }
};
/** one fire billow (Great Fire Destruction style: bright yellow-white core → orange → red, soft and additive) */
const fireLobe = (g: G, x: number, y: number, r: number, a: number) => { if (a <= 0 || r <= 1) return; const gr = g.createRadialGradient(x, y - r * 0.2, r * 0.05, x, y, r); gr.addColorStop(0, `rgba(255,236,150,${a})`); gr.addColorStop(0.3, `rgba(255,160,40,${a * 0.95})`); gr.addColorStop(0.7, `rgba(226,70,18,${a * 0.7})`); gr.addColorStop(1, "rgba(180,30,10,0)"); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); };
/** a wave of fire travelling from (ax, ay) toward (bx, by): an expanding cone of churning billows; u 0..1 progress, swept(x, y) returns 0..1 how much a hand has wiped it away */
const fireWave = (g: G, ax: number, ay: number, bx: number, by: number, u: number, r0: number, r1: number, t: number, fade = 1, swept?: (x: number, y: number) => number) => {
  if (u <= 0 || fade <= 0) return; g.save();
  for (let k = 0; k < 70; k++) { const v = clamp(u - rnd(k, 1) * 0.5 * u - ((t * 0.6 + rnd(k, 2)) % 1) * 0.08); if (v <= 0) continue; const sp = (rnd(k, 3) - 0.5) * 2, r = lerp(r0, r1, v) * (0.5 + 0.6 * rnd(k, 4));
    let x = lerp(ax, bx, v) + sp * lerp(r0 * 0.3, r1 * 0.9, v) + Math.sin(t * 5 + k) * r * 0.12, y = lerp(ay, by, v) + (rnd(k, 5) - 0.5) * lerp(r0 * 0.3, r1 * 0.8, v) - Math.abs(Math.sin(t * 3 + k)) * r * 0.2;
    let a = 0.42 * fade * (1 - 0.3 * v); if (swept) { const w = swept(x, y); x += w * 260 * (rnd(k, 6) - 0.2); y -= w * 160 * rnd(k, 7); a *= 1 - w; }
    fireLobe(g, x, y, r, a); }
  g.restore(); };
/** a fuma shuriken (four curved blades, central ring), radius r, rotation a */
const shuriken = (g: G, x: number, y: number, r: number, a: number, shade = 1) => {
  g.save(); g.translate(x, y); g.rotate(a); const c = Math.round(58 * shade), l = Math.round(150 * shade);
  g.beginPath(); for (let i = 0; i < 4; i++) { const b = (i * Math.PI) / 2; g.moveTo(Math.cos(b - 0.5) * r * 0.22, Math.sin(b - 0.5) * r * 0.22); g.quadraticCurveTo(Math.cos(b - 0.15) * r * 0.7, Math.sin(b - 0.15) * r * 0.7, Math.cos(b + 0.32) * r, Math.sin(b + 0.32) * r); g.quadraticCurveTo(Math.cos(b + 0.25) * r * 0.45, Math.sin(b + 0.25) * r * 0.45, Math.cos(b + 0.5) * r * 0.22, Math.sin(b + 0.5) * r * 0.22); }
  g.fillStyle = `rgb(${c},${c + 4},${c + 12})`; g.fill(); if (r > 14) { g.lineWidth = Math.max(1, r * 0.03); g.strokeStyle = `rgb(${l},${l + 6},${l + 14})`; g.stroke(); g.beginPath(); g.arc(0, 0, r * 0.14, 0, Math.PI * 2); g.fillStyle = "#050608"; g.fill(); g.lineWidth = r * 0.05; g.strokeStyle = `rgb(${l},${l},${l + 10})`; g.stroke(); }
  g.restore(); };
/** a kunai pointing along +x */
const kunai = (g: G, x: number, y: number, s: number, a: number) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s);
  g.beginPath(); g.moveTo(60, 0); g.lineTo(10, -12); g.lineTo(0, -4); g.lineTo(0, 4); g.lineTo(10, 12); g.closePath(); g.fillStyle = "#3a3e48"; g.fill(); g.lineWidth = 2; g.strokeStyle = "#0e0e12"; g.stroke(); g.beginPath(); g.moveTo(58, 0); g.lineTo(10, -2); g.strokeStyle = "#c8ccd8"; g.stroke();
  g.fillStyle = "#1e1a1c"; g.fillRect(-34, -4, 34, 8); for (let i = 0; i < 5; i++) { g.strokeStyle = "#5a5050"; g.beginPath(); g.moveTo(-32 + i * 7, -4); g.lineTo(-28 + i * 7, 4); g.stroke(); }
  g.beginPath(); g.arc(-42, 0, 8, 0, Math.PI * 2); g.lineWidth = 4; g.strokeStyle = "#2a2e36"; g.stroke(); g.restore(); };
/** a Marine soldier seen from behind (over-the-shoulder foreground), throwing arm progress k */
const marineBack = (g: G, x: number, y: number, s: number, k: number) => { g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = "round";
  const P = (pts: Pt[], col: string) => { g.beginPath(); pts.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = 5; g.strokeStyle = "#141016"; g.stroke(); };
  const ax = lerp(-40, 220, ease(k)), ay = lerp(-120, -260, ease(k));
  P([[60, -150], [90, -170], [ax + 20, ay - 20], [ax + 30, ay + 20], [110, -90]], "#e8ecf4"); g.beginPath(); g.arc(ax + 30, ay, 22, 0, Math.PI * 2); g.fillStyle = "#e2b48a"; g.fill(); g.stroke();
  P([[-200, 200], [-180, -120], [-120, -180], [80, -180], [140, -120], [170, 200]], "#eef0f6"); P([[-120, -180], [80, -180], [60, -150], [-100, -150]], "#2a4a8a");
  P([[-70, -190], [40, -190], [44, -260], [-74, -260]], "#d8a880"); P([[-84, -250], [-70, -330], [40, -334], [56, -250]], "#f4f6fa"); P([[-84, -262], [56, -262], [56, -248], [-84, -248]], "#3a62b0");
  g.restore(); };
/** an HQ stone wall filling the frame, cratered + cracked from (cx, cy) by k 0..1 */
const crackedWall = (g: G, cx: number, cy: number, k: number, t: number) => {
  g.fillStyle = "#d4d8dc"; g.fillRect(0, 0, W, H);
  g.strokeStyle = "rgba(120,128,136,0.6)"; g.lineWidth = 3; for (let r = 0; r < 14; r++) { const y = r * 150 - 40; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); for (let c = 0; c < 5; c++) { const x = c * 260 + (r % 2) * 130; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 150); g.stroke(); } }
  const sh = g.createLinearGradient(0, 0, W, 0); sh.addColorStop(0, "rgba(60,70,90,0.25)"); sh.addColorStop(1, "rgba(60,70,90,0)"); g.fillStyle = sh; g.fillRect(0, 0, W, H);
  if (k <= 0) return;
  const cr = g.createRadialGradient(cx, cy, 10, cx, cy, 260 * k); cr.addColorStop(0, "rgba(40,40,46,0.9)"); cr.addColorStop(0.6, "rgba(90,94,100,0.5)"); cr.addColorStop(1, "rgba(120,124,130,0)"); g.fillStyle = cr; g.beginPath(); g.arc(cx, cy, 260 * k, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "#1a1a20"; g.lineCap = "round";
  for (let i = 0; i < 16; i++) { let a = (i / 16) * Math.PI * 2 + rnd(i, 1) * 0.3, x = cx + Math.cos(a) * 60, y = cy + Math.sin(a) * 60; const L = (300 + 500 * rnd(i, 2)) * ease(k);
    g.lineWidth = 9; g.beginPath(); g.moveTo(x, y); let d = 0; while (d < L) { const st = 40 + 30 * rnd(i, d); a += (rnd(i * 7, d) - 0.5) * 0.7; x += Math.cos(a) * st; y += Math.sin(a) * st; d += st; g.lineWidth = Math.max(2, 9 * (1 - d / L)); g.lineTo(x, y);
      if (rnd(i, d + 3) > 0.7) { g.moveTo(x, y); g.lineTo(x + Math.cos(a + 1) * 60, y + Math.sin(a + 1) * 60); g.moveTo(x, y); } } g.stroke(); }
  for (let r = 1; r <= 3; r++) { g.lineWidth = 5; g.beginPath(); for (let i = 0; i <= 20; i++) { const a = (i / 20) * Math.PI * 2, rr = r * 90 * ease(k) * (1 + 0.15 * rnd(i, r)); i ? g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr) : g.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.stroke(); }
  void t; };
const rubble = (g: G, x: number, y: number, w: number, seed: number) => { for (let i = 0; i < 18; i++) { const px = x + (rnd(seed + i, 1) - 0.5) * w, py = y + rnd(seed + i, 2) * 80, r = 30 + 60 * rnd(seed + i, 3);
  g.beginPath(); for (let j = 0; j < 6; j++) { const a = (j / 6) * Math.PI * 2 + rnd(seed + i, j + 4); g.lineTo(px + Math.cos(a) * r, py + Math.sin(a) * r * 0.7); } g.closePath(); g.fillStyle = i % 3 ? "#9ea4aa" : "#7a8088"; g.fill(); g.lineWidth = 4; g.strokeStyle = "#1e1c20"; g.stroke(); } };
/** a magma meteor falling from (sx, sy) to (tx, ty), u 0..1 */
const meteor = (g: G, sx: number, sy: number, tx: number, ty: number, u: number, r: number, t: number, seed: number) => {
  if (u <= 0 || u >= 1) return; for (let k = 5; k >= 0; k--) { const v = clamp(u - k * 0.02); magmaBillow(g, lerp(sx, tx, v), lerp(sy, ty, v), r * (1 - k * 0.14), t + k * 0.3, { heat: 1 - k * 0.12, smoke: k > 2 ? 0.9 : 0.15, seed: seed + k * 7 }); } };
/** comic panel: draws fn (in its own ref space w×h) into a framed rect with a slow push; k = slide-in */
const panel = (g: G, x: number, y: number, pw: number, ph: number, rw: number, rh: number, fn: (g: G, t: number) => void, t: number, k: number, push = 0.06, from: Pt = [0, 0]) => {
  if (k <= 0) return; const ox = (1 - ease(k)) * from[0], oy = (1 - ease(k)) * from[1];
  g.save(); g.translate(x + ox, y + oy); g.fillStyle = "#f6f2ea"; g.fillRect(-12, -12, pw + 24, ph + 24); g.beginPath(); g.rect(0, 0, pw, ph); g.clip();
  const sc = Math.max(pw / rw, ph / rh) * (1 + push * t); g.translate(pw / 2, ph / 2); g.scale(sc, sc); g.translate(-rw / 2, -rh / 2); fn(g, t); g.restore();
  g.save(); g.translate(x + ox, y + oy); g.lineWidth = 6; g.strokeStyle = "#140a0a"; g.strokeRect(0, 0, pw, ph); g.restore(); };
const halftoneBg = (g: G, a: string, b: string) => { const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, a); bg.addColorStop(1, b); g.fillStyle = bg; g.fillRect(0, 0, W, H); g.save(); g.globalAlpha = 0.18; g.fillStyle = "#000"; for (let y = 0; y < H; y += 20) for (let x = (y / 20) % 2 ? 10 : 0; x < W; x += 20) { g.beginPath(); g.arc(x, y, 3, 0, Math.PI * 2); g.fill(); } g.restore(); };
const phaseRipple = (g: G, x: number, y: number, k: number, t: number) => { if (k <= 0) return; g.save(); for (let i = 0; i < 6; i++) { const r = 30 + i * 46 + ((t * 300) % 46); g.strokeStyle = `rgba(170,200,214,${0.55 * k * (1 - i / 6)})`; g.lineWidth = 5; g.beginPath(); g.ellipse(x, y, r, r * 0.55, 0, 0, Math.PI * 2); g.stroke(); } g.restore(); };

// ---------------- shots
type Shot = { id: string; a: number; b: number; draw: (g: G, t: number, T: number, f: number) => void };
const SH: Shot[] = [
  // 1 ── arrival
  { id: "arrive", a: 0, b: 4.6, draw: (g, t, T) => {
    if (t < 1.4) { hqScene(g, W, H, { t: T, shot: "wide", zoom: 1 + 0.25 * ease(t / 1.4) }); return; }
    if (t < 3.0) { const tt = t - 1.4; cam(g, 1.15, 540, 1300, 540, 1260, () => { HQ(g, T); drawObito(g, 540, 1900, OBS * 1.6, { t: T, arms: "down" }); });
      kamuiWarp(g, 540, 1320, 620, 1 - ease(tt / 1.1), T, -1); const [ex, ey] = obEye(540, 1900, OBS * 1.6); kamuiEyeGlow(g, 540 + (ex - 540) * 1.15, 1260 + (ey - 1300) * 1.15, 12, clamp(1 - tt / 1.3)); return; }
    const tt = t - 3.0; cam(g, 1.0 + 0.08 * ease(tt / 1.6), 540, 1300, 540, 1300, () => { HQ(g, T); drawAkainu(g, 560, 2050, AK * 1.45, { t: T, magma: clamp((tt - 0.3) / 0.6), scowl: 1 }); });
  } },
  // 2 ── VS card
  { id: "vs", a: 4.6, b: 6.0, draw: (g, t, T) => {
    const k = back(t / 0.25, 2.2);
    g.save(); g.beginPath(); g.moveTo(0, 0); g.lineTo(600, 0); g.lineTo(480, H); g.lineTo(0, H); g.closePath(); g.clip();
    g.fillStyle = "#2a2450"; g.fillRect(0, 0, W, H); for (let i = 0; i < 20; i++) { g.strokeStyle = "rgba(160,140,255,0.25)"; g.lineWidth = 8; g.beginPath(); g.arc(260, 760, 80 + i * 40 + (T * 80) % 40, 0, Math.PI * 2); g.stroke(); }
    drawObito(g, 300 - (1 - k) * 300, 2600, 2.6, { t: T }); g.restore();
    g.save(); g.beginPath(); g.moveTo(600, 0); g.lineTo(W, 0); g.lineTo(W, H); g.lineTo(480, H); g.closePath(); g.clip();
    g.fillStyle = "#3a0c0a"; g.fillRect(0, 0, W, H); glow(g, 840, 1300, 500, "#ff8a2a", 0.5); drawAkainu(g, 800 + (1 - k) * 300, 2500, 2.2, { t: T, magma: 1 }); g.restore();
    g.save(); g.strokeStyle = "#fff4c0"; g.lineWidth = 14; g.beginPath(); g.moveTo(600, 0); for (let i = 1; i <= 10; i++) g.lineTo(600 - 12 * i + (i % 2 ? 30 : -30), (H * i) / 10); g.stroke(); g.restore();
    label(g, "VS", 540, 960, back((t - 0.1) / 0.2, 2.6), "#ffd040", 200);
    label(g, "OBITO UCHIHA", 280, 300, k, "#c8b8ff", 58); label(g, "FLEET ADMIRAL", 800, 1560, k, "#ffb0a0", 52); label(g, "AKAINU", 800, 1640, k, "#ff6a4a", 72);
  } },
  // 3 ── Obito: push into the eye-hole → Kamui dimension → a kunai passes through his head
  { id: "obito", a: 6.0, b: 14.0, draw: (g, t, T, f) => {
    if (t < 1.6) { const z = 1 + 9 * Math.pow(ease(t / 1.6), 2.2), [ex, ey] = obEye(540, 760 + 890 * 3.2, 3.2);
      cam(g, z, ex, ey, 540, 760, () => { g.fillStyle = "#30285a"; g.fillRect(-W, -H, 3 * W, 3 * H); drawObito(g, 540, 760 + 890 * 3.2, 3.2, { t: T }); });
      kamuiEyeGlow(g, 540, 760, 8 * (1 + t * 2), clamp(t / 0.6));
      if (t > 1.3) { const strobe = Math.floor(t * 30) % 2; g.fillStyle = strobe ? "#c8101a" : "#000"; g.globalAlpha = clamp((t - 1.3) / 0.3); g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
      return; }
    if (t < 4.6) { const u = (t - 1.6) / 3.0; kamuiDimension(g, W, H, { t: T, camY: lerp(30, 14, ease(u)), camZ: lerp(-30, -6, ease(u)), pitch: lerp(0.65, 0.38, ease(u)), yaw: 0.2 * Math.sin(u * 2) });
      if (t < 1.75) { const strobe = Math.floor(t * 30) % 2; g.fillStyle = strobe ? "#c8101a" : "#000"; g.globalAlpha = 1 - (t - 1.6) / 0.15; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
      vignette(g, 0.5, "#000000"); return; }
    // over the shoulder of a Marine: he throws, the kunai goes clean through Obito's head (slow motion as it passes)
    const tt = t - 4.6, thr = clamp(tt / 0.5), ox = 600, oy = 1640, os = OBS * 1.9, [hx, hy] = obEye(ox, oy, os);
    cam(g, 1.0 + 0.04 * tt, 540, 1200, 540, 1200, () => { hqScene(g, W, H, { t: T, shot: "plaza", zoom: 0.9, py: -80 }); drawObito(g, ox, oy, os, { t: T, arms: "down" }); });
    let ku = 0; if (tt > 0.45) { const s1 = tt - 0.45; ku = s1 < 0.35 ? s1 / 0.35 * 0.45 : s1 < 1.55 ? 0.45 + (s1 - 0.35) / 1.2 * 0.12 : 0.57 + (s1 - 1.55) / 0.3 * 0.5; }
    const sx = 260, sy = 1420, kx = lerp(sx, hx + 700, ku), ky = lerp(sy, hy - 150, ku), near = Math.abs(kx - hx) < 90;
    if (ku > 0 && ku < 1) { g.save(); if (near) { g.beginPath(); g.rect(0, 0, W, H); g.arc(hx, hy + 20, 70, 0, Math.PI * 2, true); g.clip("evenodd"); } kunai(g, kx, ky, 1.4 - ku * 0.6, Math.atan2(hy - 150 - sy, hx + 700 - sx)); g.restore();
      if (near) { g.save(); g.globalAlpha = 0.35; kunai(g, kx, ky, 1.4 - ku * 0.6, Math.atan2(hy - 150 - sy, hx + 700 - sx)); g.restore(); } }
    phaseRipple(g, hx, hy + 10, near ? 1 : clamp(1 - Math.abs(kx - hx) / 200) * 0.6, T); kamuiEyeGlow(g, hx, hy, 6, near ? 1 : 0.3);
    if (near) tint(g, "rgba(30,40,70,0.18)");
    marineBack(g, 220, 1980, 1.5, thr);
    if (tt > 2.6) label(g, "INTANGIBLE", 540, 360, back((tt - 2.6) / 0.25, 2.2), "#c8d8ff", 76);
    void f;
  } },
  // 4 ── Akainu's feats: intro + four reference flashbacks
  { id: "akainu", a: 14.0, b: 21.5, draw: (g, t, T) => {
    if (t < 1.5) { const z = 1.3 + 0.3 * ease(t / 1.5); cam(g, z, 540, 1000, 540, 1100, () => { HQ(g, T); drawAkainu(g, 540, 2080, AK * 1.4, { t: T, magma: clamp((t - 0.3) / 0.6), punch: 0.3 * clamp((t - 0.7) / 0.6), punchSide: 1 }); }); return; }
    const k = t - 1.5;
    if (k < 2.2) { halftoneBg(g, "#3a0804", "#8a2a10");
      panel(g, 40, 250, 1000, 500, 825, 413, acePunch, k, k / 0.3, 0.05, [-1100, 0]);
      panel(g, 40, 820, 1000, 500, 500, 250, luffyAce, Math.max(0, k - 0.7), (k - 0.7) / 0.3, 0.05, [1100, 0]);
      label(g, "FIRE FIST ACE", 540, 1480, back((k - 0.3) / 0.25, 2), "#ffd8a0", 64); return; }
    if (k < 4.0) { const u = k - 2.2; halftoneBg(g, "#2a0a06", "#6a1a0c");
      panel(g, 40, 300, 1000, 888, 640, 568, wbFace, u * 0.9, u / 0.25, 0.08, [0, -1400]); label(g, "WHITEBEARD", 540, 1380, back((u - 0.3) / 0.25, 2), "#ffd8a0", 70); return; }
    const u = k - 4.0; g.fillStyle = "#0a0a10"; g.fillRect(0, 0, W, H);
    panel(g, 40, 300, 1000, 988, 140, 138, punkHazard, u, u / 0.25, 0.08, [0, 1400]); label(g, "10 DAYS vs AOKIJI", 540, 1440, back((u - 0.3) / 0.25, 2), "#ffffff", 60);
  } },
  // 5 ── FIGHT
  { id: "fight", a: 21.5, b: 22.6, draw: (g, t, T, f) => {
    g.save(); shake(g, 10 * (1 - t), f); cam(g, 1, 540, 960, 540, 960, () => { HQ(g, T); drawObito(g, 250, 1890, OBS * 1.3, { t: T, arms: "out" }); drawAkainu(g, 800, 1890, AK, { t: T, magma: 1 }); }, (1 - ease(t / 0.8)) * 0.35); g.restore();
    label(g, "FIGHT", 540, 760, back(t / 0.2, 2.6), "#ff4a3a", 190);
  } },
  // 6 ── Great Eruption: from behind Akainu, then wide as it passes through Obito and blasts the wall
  { id: "eruption", a: 22.6, b: 27.6, draw: (g, t, T, f) => {
    if (t < 1.7) { const build = ease(t / 1.2), rel = clamp((t - 1.15) / 0.55);
      cam(g, 1.0, 540, 1100, 540, 1100, () => { hqScene(g, W, H, { t: T, shot: "plaza", zoom: 0.85, py: -60 }); drawObito(g, 330, 1480, OBS * 0.75, { t: T, arms: "down" }); });
      drawAkainuBack(g, 830, 2500, 1.6, { t: T }); const fx = 0, fy = 2500 - (1030 - 512) * 1.6; // his right fist (viewer right from behind)
      magmaBillow(g, 830 + (485 - 320) * 1.6, fy, 50 + 70 * build, T, { heat: 1, smoke: 0.5, seed: 5 }); void fx;
      flow(g, [[830 + (485 - 320) * 1.6, fy], [600, 1500], [350, 1330]], rel, 170, 60, T, 3, 18, 1.0);
      label(g, "GREAT ERUPTION", 540, 360, back((t - 0.3) / 0.25, 2.2), "#ffb040", 76); return; }
    const tt = t - 1.7, u = clamp(tt / 1.1), hit = tt > 1.0;
    g.save(); if (hit && tt < 1.7) shake(g, 18 * (1 - (tt - 1.0) / 0.7), f);
    HQ(g, T, hit ? 0.5 : 0.1);
    const [fx, fy] = akFist(860, 1890, AK, 1, -1);
    drawAkainu(g, 860, 1890, AK, { t: T, magma: 1, punch: clamp(1.2 - tt / 3), punchSide: -1 });
    flow(g, [[fx, fy], [500, fy - 10], [60, fy + 30], [-160, fy + 40]], u * 1.08, 90, 230, T, 9, 22, 0.95);
    // Obito, intangible: drawn over the magma translucent, ripples where it passes
    const passing = u > 0.35 && u < 0.95; g.save(); g.globalAlpha = passing ? 0.55 : 1; drawObito(g, 240, 1890, OBS * 1.25, { t: T, arms: "down" }); g.restore();
    phaseRipple(g, 240, fy, passing ? 1 : 0, T); if (passing) kamuiEyeGlow(g, ...obEye(240, 1890, OBS * 1.25), 6, 1);
    if (hit) { burnSpot(g, 40, fy + 20, 220, T, clamp((tt - 1.0) / 0.3)); debris(g, 40, fy, clamp((tt - 1.0) / 1.2), 22, 18, "#a8a8a8", 3); steam(g, 80, fy - 100, 600, T, clamp((3.3 - tt) / 1.2), "#9a7a6a", 14); }
    g.restore();
    if (tt < 0.8) speedLines(g, W, H, fx, fy, 0.3, Math.floor(T * 20));
  } },
  // 7 ── fire jutsu: Obito's POV → Akainu wipes it with one hand → behind Obito, Akainu walks at us
  { id: "fireball", a: 27.6, b: 32.6, draw: (g, t, T) => {
    if (t < 0.9) { const [ex, ey] = obEye(300, 1890, OBS * 1.3); cam(g, 2.4, ex, ey + 120, 540, 960, () => { HQ(g, T, 0.5); drawObito(g, 300, 1890, OBS * 1.3, { t: T, arms: "sign" }); });
      kamuiEyeGlow(g, 540, 960 - 120 * 2.4, 10, 0.6 + 0.4 * Math.sin(t * 20)); label(g, "FIRE STYLE", 540, 360, back((t - 0.2) / 0.25, 2.2), "#ff8a2a", 80); return; }
    if (t < 2.3) { const u = clamp((t - 0.9) / 1.2);
      // behind Obito: the fire leaves him and floods toward Akainu
      cam(g, 1, 540, 1100, 540, 1100, () => { hqScene(g, W, H, { t: T, shot: "plaza", zoom: 0.85, py: -60, damage: 0.5 }); drawAkainu(g, 620, 1500, AK * 0.55, { t: T, magma: 1, scowl: 1 }); });
      fireWave(g, 400, 1180, 620, 1260, u, 90, 520, T);
      drawObitoBack(g, 360, 2500, 1.45, { t: T, wind: 1 }); return; }
    if (t < 3.6) { const tt = t - 2.3, sw = clamp((tt - 0.35) / 0.45), pk = lerp(0.15, 1.25, ease(sw));
      // Akainu inside the blaze: one hand sweeps it aside (magma outranks fire)
      cam(g, 1.5, 540, 1350, 540, 1150, () => { HQ(g, T, 0.5); });
      const ax = 540, ay = 2080, s = AK * 1.35, [fx, fy] = akFist(ax, ay, s, pk, 1), sa = Math.atan2(fy - (ay - 840 * s), fx - (ax + 106 * s));
      fireWave(g, -200, 900, 900, 1200, 1, 200, 600, T, 1 - clamp((tt - 0.9) / 0.4) * 0.6, (x, y) => { const a = Math.atan2(y - (ay - 840 * s), x - (ax + 106 * s)); return sw <= 0 ? 0 : clamp((sa - a + 0.3) * 1.4) * ease(sw) * (x < ax - 60 ? 0.2 : 1); });
      drawAkainu(g, ax, ay, s, { t: T, magma: 1, punch: pk, punchSide: 1, scowl: 1 });
      magmaBillow(g, fx, fy, 70, T, { heat: 1, smoke: 0.3, seed: 21 });
      label(g, "MAGMA > FIRE", 540, 360, back((tt - 0.7) / 0.25, 2.2), "#ffd040", 76); return; }
    // behind Obito: Akainu walks forward through the dying flames, coldly
    const tt = t - 3.6, w = ease(tt / 1.4);
    cam(g, 1, 540, 1100, 540, 1100, () => { hqScene(g, W, H, { t: T, shot: "plaza", zoom: 0.85, py: -60, damage: 0.6 });
      for (let k = 0; k < 8; k++) burnSpot(g, 120 + k * 120 + rnd(k, 1) * 60, 1400 + rnd(k, 2) * 300, 60 + 50 * rnd(k, 3), T, 0.8);
      const step = Math.sin(T * 6) * 8; drawAkainu(g, 600, lerp(1560, 1760, w) + Math.abs(step), AK * lerp(0.6, 0.95, w), { t: T, magma: 1, scowl: 1, glow: 1 }); });
    g.save(); g.globalAlpha = 0.6; fireWave(g, 300, 1700, 900, 1650, 1, 80, 200, T, 0.5 * (1 - w)); g.restore();
    drawObitoBack(g, 300, 2560, 1.45, { t: T, wind: 0.6 });
  } },
  // 8 ── Meteor Volcano: magma into the sky, then a storm that wrecks the plaza; Obito dodges, warps some, gets clipped
  { id: "meteor", a: 32.6, b: 38.2, draw: (g, t, T, f) => {
    if (t < 1.1) { cam(g, 1.25, 540, 1300, 540, 1350, () => { HQ(g, T, 0.6); const pk = 2 * ease(t / 0.4); drawAkainu(g, 600, 2000, AK * 1.3, { t: T, magma: 1, punch: pk, punchSide: 1, scowl: 1 });
        const [fx, fy] = akFist(600, 2000, AK * 1.3, pk, 1); flow(g, [[fx, fy], [fx + 20, fy - 600], [fx - 40, fy - 1600]], clamp((t - 0.25) / 0.7), 90, 160, T, 31, 18, 0.9); });
      label(g, "METEOR VOLCANO", 540, 360, back((t - 0.3) / 0.25, 2.2), "#ffb040", 72); return; }
    const tt = t - 1.1;
    const M: { t0: number; x: number; y: number; r: number; warp: boolean }[] = []; for (let k = 0; k < 26; k++) M.push({ t0: k * 0.13 + rnd(k, 1) * 0.1, x: 60 + rnd(k, 2) * 960, y: 1180 + rnd(k, 3) * 600, r: 40 + 40 * rnd(k, 4), warp: k % 5 === 2 });
    if (tt < 2.4) { // high wide: the plaza being shelled
      g.save(); shake(g, 6, f);
      cam(g, 1, 540, 1200, 540, 1200, () => { hqScene(g, W, H, { t: T, shot: "plaza", zoom: 0.85, py: -60, damage: 0.6 + 0.4 * ease(tt / 2.4) });
        // buildings hit: burning windows + fire on the HQ facade
        for (let k = 0; k < 6; k++) { const hx = 100 + k * 180, hy = 700 + rnd(k, 9) * 300, on = clamp((tt - k * 0.3) / 0.3); burnSpot(g, hx, hy, 90, T, on); if (on > 0) steam(g, hx, hy - 60, 160, T, 0.5 * on, "#4a3a36", 6); }
        const ox = 540 + Math.sin(tt * 2.6) * 260, oy = 1640; drawObito(g, ox, oy, OBS * 1.0, { t: T, arms: "out" });
        for (const m of M) { const u = clamp((tt - m.t0) / 0.7), cx = m.warp ? ox : m.x, cy = m.warp ? oy - 200 : m.y;
          if (u < 1) { if (!(m.warp && u > 0.8)) meteor(g, cx + 300, cy - 1700, cx, cy, u, m.r, T, m.t0 * 10); }
          else if (!m.warp) { burnSpot(g, m.x, m.y, m.r * 1.6, T, 1); const cr = clamp((tt - m.t0 - 0.7) / 0.3); g.strokeStyle = "#ff8a2a"; g.lineWidth = 6; for (let j = 0; j < 4; j++) { const a = rnd(j, m.x) * 6.28; g.beginPath(); g.moveTo(m.x, m.y); g.lineTo(m.x + Math.cos(a) * 140 * cr, m.y + Math.sin(a) * 50 * cr); g.stroke(); } } }
      });
      for (const m of M) if (m.warp) { const u = (tt - m.t0) / 0.7; if (u > 0.8 && u < 1.05) { const ox = 540 + Math.sin(tt * 2.6) * 260; kamuiWarp(g, ox, 1640 - 200, 150, 1 - Math.abs(u - 0.92) / 0.13, T, 1); } }
      g.restore(); return; }
    if (tt < 3.6) { // behind Obito running between impacts
      const u = (tt - 2.4) / 1.2; g.save(); shake(g, 8, f);
      hqScene(g, W, H, { t: T, shot: "plaza", zoom: 1.0 + 0.2 * u, damage: 1 });
      for (let k = 0; k < 5; k++) { const v = clamp((u - k * 0.18) / 0.4); const x = 200 + k * 170; meteor(g, x + 200, -300, x, 1300 + k * 40, v, 70, T, 50 + k); if (v >= 1) burnSpot(g, x, 1300 + k * 40, 120, T, 1); }
      tilted(g, 540, 2400, Math.sin(T * 12) * 0.05, () => drawObitoBack(g, 540 + Math.sin(T * 6) * 60, 2500, 1.35, { t: T, wind: 1 })); g.restore(); return; }
    // clipped by accident: a meteor glances his shoulder and knocks him sideways
    const u = tt - 3.6, hit = u > 0.35, fl = ease(clamp((u - 0.35) / 0.6));
    g.save(); if (hit && u < 0.9) shake(g, 20, f);
    cam(g, 1.5, 540, 1500, 540, 1300, () => { HQ(g, T, 1); meteor(g, 900, 300, 560, 1350, clamp(u / 0.38), 80, T, 77);
      tilted(g, lerp(540, 300, fl), 1700, -0.5 * fl, () => drawObito(g, lerp(540, 300, fl), 1890, OBS * 1.25, { t: T, arms: "out", crack: 0.2 * fl }));
      if (hit) { burnSpot(g, 560, 1890, 140, T, 1); debris(g, 560, 1500, fl, 16, 14, "#a8a8a8", 7); } });
    g.restore(); if (u > 0.35 && u < 0.42) impactFrame(g, false);
  } },
  // 9 ── the solid moment: Akainu's POV as Obito solidifies → impact → flight → wall
  { id: "weakness", a: 38.2, b: 44.0, draw: (g, t, T, f) => {
    if (t < 1.5) { // Obito charges, intangible (side wide, slow motion)
      const u = ease(t / 1.5); HQ(g, T, 0.9); drawAkainu(g, 860, 1890, AK, { t: T, magma: 1, scowl: 1 });
      g.save(); g.globalAlpha = 0.45 + 0.1 * Math.sin(T * 20); drawObito(g, lerp(200, 520, u), 1890, OBS * 1.25, { t: T, arms: "out", wind: 1 }); g.restore(); tint(g, "rgba(30,50,90,0.2)"); return; }
    if (t < 2.8) { // Akainu's view: Obito turns solid to strike, the magma fist enters from the bottom-right
      const u = (t - 1.5) / 1.3, solid = clamp(u / 0.7), z = 1.6 + 0.5 * u;
      cam(g, z, 540, 1350, 540, 1150, () => { HQ(g, T, 0.9); g.save(); g.globalAlpha = 0.35 + 0.65 * solid; drawObito(g, 540, 1880, OBS * 1.25, { t: T, arms: "out", wind: 1 }); g.restore(); });
      tint(g, "rgba(30,50,90,0.25)"); if (solid >= 1) label(g, "SOLID", 540, 360, back((u - 0.7) / 0.15, 2.2), "#ffd040", 90);
      magmaFist(g, lerp(1400, 640, ease(clamp((u - 0.55) / 0.45))), lerp(1900, 1180, ease(clamp((u - 0.55) / 0.45))), 380, T, -1); return; }
    if (t < 3.0) { cam(g, 2.4, 540, 1300, 540, 1000, () => { HQ(g, T, 0.9); drawObito(g, 540, 1880, OBS * 1.25, { t: T, arms: "out", crack: 0.5 }); }); magmaFist(g, 600, 1050, 420, T, -1); flash(g, "#fff4d0", 0.3); impactFrame(g, Math.floor(t * 30) % 2 === 0); return; }
    if (t < 4.1) { // tracking the flight across the plaza
      const u = ease((t - 3.0) / 1.1); g.save(); shake(g, 10, f); cam(g, 1.1, lerp(700, 100, u), 1400, 540, 1300, () => { HQ(g, T, 0.9); drawAkainu(g, 900, 1890, AK, { t: T, magma: 1, punch: 1, punchSide: -1 }); }); g.restore();
      speedLines(g, W, H, 540, 1150, 0.4, Math.floor(T * 20)); tilted(g, 540, 1150, -1.3 - u * 0.6, () => drawObito(g, 540, 1150 + 500, OBS * 1.4, { t: T, arms: "out", wind: 1, crack: 0.6 })); return; }
    // the wall: cracks web out behind him, he slides down and sits recovering
    const u = t - 4.1, slide = ease(clamp((u - 0.15) / 0.8));
    g.save(); if (u < 0.4) shake(g, 26 * (1 - u / 0.4), f); crackedWall(g, 540, 820 + slide * 200, clamp(u / 0.25), T);
    tilted(g, 540, 1300, -0.08 - 0.08 * slide, () => drawObito(g, 540, lerp(1900, 2480, slide), OBS * 2.2, { t: T, arms: "down", crack: 0.75, mouth: 0.4 }));
    rubble(g, 540, 1560, 1300, 4); rubble(g, 540, 1720, 1300, 12); steam(g, 540, 1500, 900, T, 0.5 * clamp(1 - u / 1.6), "#c8c4be", 14); g.restore();
  } },
  // 10 ── the mask shatters; he stands up slowly
  { id: "mask", a: 44.0, b: 47.0, draw: (g, t, T) => {
    const ox = 540, oy = 2900, os = 2.6, [ex, ey] = obEye(ox, oy, os), mx = ox + (300 - 300) * os, my = oy - (990 - 110) * os;
    if (t < 1.4) { g.fillStyle = "#c8ccd2"; g.fillRect(0, 0, W, H); crackedWall(g, 540, 500, 1, T); tint(g, "rgba(20,20,30,0.35)");
      drawObito(g, ox, oy, os, { t: T, masked: false, mouth: 0.3, blink: t < 0.6 ? 1 : 0 });
      const { c, g: lg } = layer("obiMask"); lg.setTransform(1, 0, 0, 1, 0, 0); lg.clearRect(0, 0, W, H); drawObito(lg, ox, oy, os, { t: T, masked: true, crack: 1 });
      const br = clamp((t - 0.35) / 1.0);
      for (let i = 0; i < 7; i++) { const a0 = (i / 7) * Math.PI * 2, a1 = ((i + 1) / 7) * Math.PI * 2, fall = br * br * (900 + 300 * rnd(i, 1)), dx = (rnd(i, 2) - 0.5) * 300 * br, rot = (rnd(i, 3) - 0.5) * 3 * br;
        g.save(); g.translate(mx + dx, my + fall); g.rotate(rot); g.translate(-mx, -my); g.beginPath(); g.moveTo(mx, my); g.arc(mx, my, 260, a0, a1); g.closePath(); g.clip(); g.drawImage(c, 0, 0);
        g.lineWidth = 5; g.strokeStyle = "#140a0a"; g.beginPath(); g.moveTo(mx, my); g.lineTo(mx + Math.cos(a0) * 260, my + Math.sin(a0) * 260); g.stroke(); g.restore(); }
      void ex; void ey; return; }
    // low angle: the slow stand — hand pushing off the wall, then straightening
    const u = (t - 1.4) / 1.6, rise = ease(clamp(u / 0.85));
    cam(g, 1.15, 540, 1500, 540, 1450, () => { crackedWall(g, 540, 900, 1, T); rubble(g, 540, 1880, 1300, 9);
      tilted(g, 540, 1890, lerp(-0.22, 0, rise), () => drawObito(g, 540, lerp(2150, 1890, rise), OBS * 1.6, { t: T, masked: false, arms: rise < 0.6 ? "out" : "down", mouth: 0.2 })); });
    tint(g, "rgba(20,10,30,0.25)");
  } },
  // 11 ── Kamui flare → impact frames → Six Paths
  { id: "awaken", a: 47.0, b: 51.0, draw: (g, t, T, f) => {
    if (t < 1.2) { const [ex, ey] = obEye(540, 760 + 890 * 4, 4); cam(g, 1 + 0.4 * t, ex, ey, 540, 800, () => { g.fillStyle = "#1a1424"; g.fillRect(-W, -H, 3 * W, 3 * H); drawObito(g, 540, 760 + 890 * 4, 4, { t: T, masked: false }); });
      kamuiEyeGlow(g, 540, 800, 14 + 30 * t, clamp(t / 0.4)); if (t > 0.6) kamuiWarp(g, 540, 800, 700, ease((t - 0.6) / 0.6) * 0.7, T, 1); return; }
    const tt = t - 1.2, cut = Math.floor(tt / 0.2);
    if (tt < 1.2) { // rapid impact cuts: silhouettes flipping between Obito and the Ten-Tails form
      g.save(); shake(g, 14, f); g.fillStyle = cut % 2 ? "#f4f0ff" : "#0a0810"; g.fillRect(0, 0, W, H);
      const s = [1.6, 2.4, 1.3, 3.0, 1.8, 2.2][cut % 6], x = 540 + (cut % 3 - 1) * 80;
      if (cut < 3) drawObito(g, x, 1890 + (s - 1.6) * 600, OBS * s, { t: T, masked: false, arms: "out", wind: 1 }); else drawSixPaths(g, x, 1890 + (s - 1.6) * 600, OBS * s, { t: T, orbs: 6, aura: 1 });
      g.restore(); impactFrame(g, cut % 2 === 0); for (let i = 0; i < 30; i++) { const a = rnd(i, cut) * 6.28; g.strokeStyle = cut % 2 ? "#0a0810" : "#f4f0ff"; g.lineWidth = 6; g.beginPath(); g.moveTo(540 + Math.cos(a) * 300, 960 + Math.sin(a) * 300); g.lineTo(540 + Math.cos(a) * 1400, 960 + Math.sin(a) * 1400); g.stroke(); } return; }
    const u = tt - 1.2, z = 1.7 + 0.25 * ease(u / 1.6);
    cam(g, z, 540, lerp(1450, 1150, ease(u / 1.6)), 540, 1100, () => { HQ(g, T, 0.9, 1); g.fillStyle = "rgba(30,10,60,0.45)"; g.fillRect(-W, -H, 3 * W, 3 * H); drawSixPaths(g, 540, 1890, OBS * 1.6, { t: T, float: 1, aura: 0.9 }); });
    if (u < 0.12) flash(g, "#ffffff", 1 - u / 0.12); label(g, "SIX PATHS OBITO", 540, 330, back((u - 0.2) / 0.25, 2.2), "#e8e0ff", 76);
  } },
  // 12 ── Kamui drags Akainu in
  { id: "drag", a: 51.0, b: 54.0, draw: (g, t, T) => {
    if (t < 0.9) { cam(g, 3.0, 540 - 16 * OBS * 1.6, 1890 - 890 * OBS * 1.6, 540, 900, () => { HQ(g, T, 0.9, 1); drawSixPaths(g, 540, 1890, OBS * 1.6, { t: T, float: 1, aura: 0.6 }); });
      kamuiEyeGlow(g, 540, 900, 16, 0.5 + 0.5 * Math.sin(t * 9)); return; }
    const u = (t - 0.9) / 2.1, k = ease(clamp(u / 0.85));
    cam(g, 1.3, 540, 1350, 540, 1250, () => { HQ(g, T, 0.9, 1); drawAkainu(g, 540, 1890, AK * 1.2, { t: T, magma: 1, scowl: 1, mouth: 0.5, wind: 2 }); });
    kamuiWarp(g, 540, 1050, 760, k, T, 1); if (u > 0.92) { g.fillStyle = `rgba(0,0,0,${(u - 0.92) / 0.08})`; g.fillRect(0, 0, W, H); }
  } },
  // 13 ── the Kamui dimension: Akainu falls from its sky; Obito watches from high above; Akainu lands
  { id: "fall", a: 54.0, b: 58.0, draw: (g, t, T, f) => {
    if (t < 2.2) { const u = t / 2.2, c = kamuiDimension(g, W, H, { t: T, camY: 22, camZ: 4, pitch: 1.2, zoom: 1.0 });
      const yy = lerp(19, 4, ease(u)), p = kamuiProj(c, [0, yy, 12]), p2 = kamuiProj(c, [0, yy + 3, 12]);
      if (p && p2) { const s = Math.max(0.05, Math.hypot(p2[0] - p[0], p2[1] - p[1]) / 1030); tilted(g, p[0], p[1] - 500 * s, T * 3, () => drawAkainu(g, p[0], p[1], s, { t: T, magma: 0.4, mouth: 0.6, wind: 2 })); }
      // Obito floating high above in the foreground, looking down
      drawSixPaths(g, 900, 640, OBS * 1.0, { t: T, float: 1, aura: 0.5 }); vignette(g, 0.55, "#000000"); return; }
    const u = (t - 2.2) / 1.8, c = kamuiDimension(g, W, H, { t: T, camY: 3.0, camZ: 4, pitch: 0.1, zoom: 1.0 }), land = 0.35;
    const yy = u < land ? lerp(14, 1.2, Math.pow(u / land, 2)) : 1.2, p = kamuiProj(c, [0, yy, 12]), p2 = kamuiProj(c, [0, yy + 3.06, 12]);
    g.save(); if (u > land && u < land + 0.2) shake(g, 16, f);
    if (p && p2) { const s = Math.hypot(p2[0] - p[0], p2[1] - p[1]) / 1030, sq = u > land ? 1 - 0.12 * Math.sin(clamp((u - land) / 0.25) * Math.PI) : 1;
      g.save(); g.translate(p[0], p[1]); g.scale(1 / sq, sq); g.translate(-p[0], -p[1]); drawAkainu(g, p[0], p[1], s, { t: T, magma: 0.3, scowl: 1 }); g.restore();
      if (u > land) steam(g, p[0], p[1] - 40, 700, T, 0.7 * clamp(1 - (u - land) / 0.6), "#8a9094", 12); }
    g.restore(); vignette(g, 0.5, "#000000");
  } },
  // 14 ── he looks up: thousands of giant shuriken released from Kamui
  { id: "shuriken", a: 58.0, b: 62.5, draw: (g, t, T) => {
    const rain = (u: number, up: boolean) => { const n = 700; for (let i = 0; i < n; i++) { const d = Math.pow(rnd(i, 1), 2.2), sp = 0.25 + 0.5 * rnd(i, 2), v = (u * sp + rnd(i, 3)) % 1;
      const x = rnd(i, 4) * (W + 400) - 200, y = up ? lerp(H * 0.5, -200, 1 - v) * 0 + lerp(960 + (x - 540) * 0, 960, 0) : lerp(-300, H + 300, v), r = 6 + 150 * d;
      if (up) { const g2 = 1 - v, px = 540 + (x - 540) * (0.2 + 1.3 * v), py = 760 + (rnd(i, 5) * 1600 - 800) * (0.2 + 1.3 * v); shuriken(g, px, py, r * (0.2 + 1.3 * v), T * (6 + 6 * rnd(i, 6)) + i, 0.5 + 0.6 * v); void g2; }
      else shuriken(g, x, y, r, T * (6 + 6 * rnd(i, 6)) + i, 0.4 + 0.8 * d); } };
    if (t < 2.2) { // Akainu's view, looking up: the black sky opens and pours shuriken
      g.fillStyle = "#020304"; g.fillRect(0, 0, W, H); const k = clamp(t / 0.5);
      for (let i = 0; i < 5; i++) { const r = 80 + i * 90 + ((T * 160) % 90); g.strokeStyle = `rgba(70,90,100,${0.5 * k * (1 - i / 5)})`; g.lineWidth = 14; g.beginPath(); g.arc(540, 760, r, T * 2 + i, T * 2 + i + 4); g.stroke(); }
      g.save(); g.globalAlpha = k; rain(t * 0.45 + 0.02, true); g.restore();
      drawAkainuBack(g, 540, 3500, 3.0, { t: T }); vignette(g, 0.6, "#000000"); return; }
    // wide: the rain fills the void around the tiny figure on the platform; blades stab into the blocks
    const u = (t - 2.2) / 2.3, c = kamuiDimension(g, W, H, { t: T, camY: 9, camZ: -6, pitch: 0.42, zoom: 1.0 });
    const p = kamuiProj(c, [0, 1.2, 12]), p2 = kamuiProj(c, [0, 4.26, 12]);
    for (let i = 0; i < 120; i++) { const q = kamuiProj(c, [(rnd(i, 7) - 0.5) * 50, 0.5 + 6 * rnd(i, 8), 4 + rnd(i, 9) * 40]); if (q && rnd(i, 10) < u * 1.2) { g.save(); g.translate(q[0], q[1]); g.rotate(rnd(i, 11) * 6); g.fillStyle = "#2a2e36"; g.beginPath(); g.moveTo(-3, 0); g.lineTo(0, -28 * (1 - rnd(i, 12) * 0.5)); g.lineTo(3, 0); g.fill(); g.restore(); } }
    if (p && p2) drawAkainu(g, p[0], p[1], Math.hypot(p2[0] - p[0], p2[1] - p[1]) / 1030, { t: T, magma: 0.3, scowl: 1 });
    rain(T * 0.35, false); vignette(g, 0.5, "#000000");
  } },
  // 15 ── he looks down and accepts it; Obito floats above
  { id: "defeat", a: 62.5, b: 66.0, draw: (g, t, T) => {
    if (t < 1.6) { const fy = 2600 - (1030 - 110) * 2.8, dn = ease(clamp((t - 0.3) / 0.9));
      cam(g, 1, 540, fy, 540, 820, () => { g.fillStyle = "#06070a"; g.fillRect(-W, -H, 3 * W, 4 * H); for (let i = 0; i < 40; i++) shuriken(g, rnd(i, 1) * W, (rnd(i, 2) * H * 1.4 + T * 600) % (H * 1.6) - 300 + fy - 820, 10 + 40 * rnd(i, 3), T * 8 + i, 0.5);
        tilted(g, 540, fy + 300, 0, () => drawAkainu(g, 540, 2600 + dn * 60, 2.8, { t: T, magma: 1 - dn, scowl: 1 })); });
      // shadow falls over his eyes as the head lowers
      const sh = g.createLinearGradient(0, 560, 0, 860); sh.addColorStop(0, `rgba(0,0,0,${0.75 * dn})`); sh.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = sh; g.fillRect(0, 500, W, 360); return; }
    const u = (t - 1.6) / 1.9, c = kamuiDimension(g, W, H, { t: T, camY: 6, camZ: -2, pitch: 0.2, zoom: 1.0 });
    for (let i = 0; i < 160; i++) { const q = kamuiProj(c, [(rnd(i, 7) - 0.5) * 40, 0.4 + 5 * rnd(i, 8), 6 + rnd(i, 9) * 34]); if (q) { g.save(); g.translate(q[0], q[1]); g.rotate(rnd(i, 11) * 6 - 3); shuriken(g, 0, 0, 10 + 30 * rnd(i, 12), rnd(i, 13) * 6, 0.45); g.restore(); } }
    const p = kamuiProj(c, [0, 1.2, 12]), p2 = kamuiProj(c, [0, 4.26, 12]);
    if (p && p2) drawAkainu(g, p[0], p[1] + 10, Math.hypot(p2[0] - p[0], p2[1] - p[1]) / 1030, { t: T, magma: 0, scowl: 1 });
    drawSixPaths(g, 540, lerp(760, 720, ease(u)), OBS * 0.9, { t: T, float: 1, aura: 0.5 });
    vignette(g, 0.5, "#000000"); label(g, "WINNER: OBITO", 540, 1560, back((u - 0.25) / 0.2, 2.2), "#e8e0ff", 90);
  } },
];

// ---------------- captions (estimated timings until the voice arrives)
const caption = (g: G, T: number) => {
  let i = -1; for (let k = 0; k < WORDS.length; k++) if (WORDS[k].s <= T + 0.02) i = k; if (i < 0 || T > WORDS[i].e + 0.4) return;
  let a = i; while (a > 0 && i - a < 2 && !/[.,?!…]$/.test(WORDS[a - 1].w) && WORDS[a].s - WORDS[a - 1].e < 0.35) a--;
  const show = WORDS.slice(a, i + 1).map((x) => x.w); g.save(); g.font = "900 56px 'Arial Rounded MT Bold','Arial Black', sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  const txt = show.join(" "); g.lineWidth = 13; g.strokeStyle = "#140a0a"; g.strokeText(txt, 540, H * 0.86); g.fillStyle = "#ffffff"; g.fillText(txt, 540, H * 0.86); g.restore();
};

export const OBI_FRAMES = Math.ceil(OBI_END * FPS);
export const OBIVideo: React.FC = () => {
  const f = useCurrentFrame(), ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = ref.current!.getContext("2d", { willReadFrequently: true })! as G, T = f / FPS;
    const s = SH.find((x) => T >= x.a && T < x.b) ?? SH[SH.length - 1];
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = "#000"; g.fillRect(0, 0, W, H); s.draw(g, T - s.a, T, f); g.restore();
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); caption(g, T); grain(g, f, 0.025); g.restore();
    void eye;
  }, [f]);
  return (<AbsoluteFill style={{ background: "#000" }}><canvas ref={ref} width={W} height={H} /></AbsoluteFill>);
};
