// Video 4: "Obito vs Akainu" — animated to the target timeline in videos/obito-vs-akainu/SCRIPT.md.
// Voice comes last: BEATS holds each beat's narration + window; when the WAV arrives, replace the windows with real word timings.
import React, { useEffect, useRef } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import TIMING from "./obi_timing.json";
import { G, W, H, clamp, lerp, ease, back, rnd, layer, grain, glow, vignette } from "./paint";
import { hqScene } from "./marineHQ";
import { drawObito, drawObitoBack, obitoScaleFor, eye } from "./obito";
import { drawAkainu, drawAkainuBack } from "./akainu";
import { magmaBillow, magmaFist, burnSpot } from "./magma";
import { acePunch, luffyAce, wbFace, punkHazard, flameTongue } from "./flashback";
import { fillShape, sm, taper, curve, line } from "./ink";
import { lit, bent, DAY, KAMUI, Light } from "./light";
import { drawSixPaths, tsb, staff } from "./sixpaths";
import { kamuiWarp, kamuiEyeGlow, kamuiDimension, kamuiProj } from "./kamui";
import { steam, debris, speedLines } from "./aotExtra";

const FPS = 30;
export const OBI_END = TIMING.end;
/** the voice-locked timeline → the animation's original timeline (piecewise linear between scene anchors) */
const toAnim = (t: number) => { const R = TIMING.remap as number[][]; for (let i = 1; i < R.length; i++) if (t <= R[i][0]) { const u = (t - R[i - 1][0]) / (R[i][0] - R[i - 1][0]); return R[i - 1][1] + u * (R[i][1] - R[i - 1][1]); } return R[R.length - 1][1]; };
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
  { a: 58.0, b: 62.5, text: "He looks up… and sees the sky filling with giant shuriken. Thousands of them. And for the first time… Akainu gives up." },
  { a: 62.5, b: 66.0, text: "Obito wins." },
];
// real word timings from the recorded voice (tightened + sped up), in the final timeline
const WORDS: { w: string; s: number; e: number }[] = TIMING.words;
void BEATS;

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
const FIRES: [number, number, number][] = [[120, 760, 1], [330, 610, 0.8], [770, 680, 0.9], [960, 820, 1.1], [560, 470, 0.7], [440, 900, 0.9]];
const HQ = (g: G, T: number, damage = 0, dusk = 0) => { hqScene(g, W, H, { t: T, shot: "plaza", damage, dusk }); if (damage >= 0.85) for (const [x, y, sc] of FIRES) facadeFire(g, x, y, sc, T, (damage - 0.8) * 5); };
const tint = (g: G, col: string) => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = col; g.fillRect(0, 0, W, H); g.restore(); };
/** where Akainu's fist is on screen (drawn at x, y, scale s, punch pk, side) */
const akFist = (x: number, y: number, s: number, pk: number, side: 1 | -1): Pt => { const px = side < 0 ? 214 : 426, vx = side < 0 ? -59 : 59, vy = 320, th = side < 0 ? 1.45 * pk : -1.45 * pk;
  const rx = vx * Math.cos(th) - vy * Math.sin(th), ry = vx * Math.sin(th) + vy * Math.cos(th); return [x + (px + rx - 320) * s, y - (1030 - (190 + ry)) * s]; };
/** Obito's mask eye-hole / right eye on screen */
const obEye = (x: number, y: number, s: number): Pt => [x + (290 - 300) * s, y - (990 - 100) * s];

/** flowing magma along a path, width w0 at the source and w1 at the head (perspective), head at u = progress */
const flow = (g: G, path: Pt[], progress: number, w0: number, w1: number, t: number, seed = 0, n = 20, tail = 0.9) => {
  if (progress <= 0) return; const at = (u: number): Pt => { const x = clamp(u) * (path.length - 1), i = Math.min(path.length - 2, Math.floor(x)), f = x - i; return [lerp(path[i][0], path[i + 1][0], f), lerp(path[i][1], path[i + 1][1], f)]; };
  for (let k = n; k >= 0; k--) { const u = progress - (k / n) * tail; if (u < 0 || u > 1.02) continue; const [x, y] = at(u), w = lerp(w0, w1, clamp(u)) * (0.55 + 0.45 * (1 - k / n)) * (1 + 0.1 * Math.sin(t * 6 + k)), wob = Math.sin(t * 4 + k * 1.3) * w * 0.15;
    magmaBillow(g, x + wob, y - wob, w, t + k * 0.27, { heat: 0.7 + 0.3 * (1 - k / n), smoke: k > n * 0.55 ? 0.8 : 0.25, seed: seed + k * 13 }); }
};
/** anime fire jutsu: a travelling mass of ink-outlined flame tongues (dark-red rim, orange, yellow, pale core) streaming
 *  from (ax, ay) to (bx, by). u = progress; r0/r1 = size at source/head; swept(x, y) 0..1 = wiped away by a hand */
const fireWave = (g: G, ax: number, ay: number, bx: number, by: number, u: number, r0: number, r1: number, t: number, fade = 1, swept?: (x: number, y: number) => number) => {
  if (u <= 0 || fade <= 0) return; const dir = Math.atan2(by - ay, bx - ax);
  const items: { x: number; y: number; r: number; a: number; k: number; w: number }[] = [];
  for (let k = 0; k < 90; k++) { const v = clamp(u - rnd(k, 1) * 0.55 * u - ((t * 0.9 + rnd(k, 2)) % 1) * 0.07); if (v <= 0) continue; const sp = (rnd(k, 3) - 0.5) * 2, r = lerp(r0, r1, v) * (0.45 + 0.6 * rnd(k, 4));
    let x = lerp(ax, bx, v) + sp * lerp(r0 * 0.25, r1 * 0.85, v) * Math.sin(dir + Math.PI / 2) * -1, y = lerp(ay, by, v) + sp * lerp(r0 * 0.25, r1 * 0.7, v) * Math.cos(dir) + (rnd(k, 5) - 0.5) * r * 0.5;
    let w = 0; if (swept) { w = swept(x, y); x += w * 320 * (rnd(k, 6) - 0.1); y -= w * 200 * (0.3 + rnd(k, 7)); }
    items.push({ x, y, r, a: fade * (1 - w), k, w }); }
  // glow underneath
  g.save(); for (const it of items) { if (it.a <= 0.05) continue; const gr = g.createRadialGradient(it.x, it.y, 0, it.x, it.y, it.r * 1.3); gr.addColorStop(0, `rgba(255,170,60,${0.22 * it.a})`); gr.addColorStop(1, "rgba(255,90,20,0)"); g.fillStyle = gr; g.beginPath(); g.arc(it.x, it.y, it.r * 1.3, 0, Math.PI * 2); g.fill(); }
  // tongues: biggest/darkest at the back, pointing back along the path and up (the flames trail as the wave travels)
  items.sort((p, q) => q.r - p.r);
  for (const it of items) { if (it.a <= 0.05) continue; g.save(); g.globalAlpha = Math.min(1, it.a * 1.4); g.translate(it.x, it.y); g.rotate(dir - Math.PI / 2 - 0.9 * Math.cos(dir) * 0 + (rnd(it.k, 8) - 0.5) * 0.9 + (it.w > 0 ? -it.w * 1.2 : 0) + Math.PI);
    flameTongue(g, 0, it.r * 0.4, it.r * 1.5, it.r * 0.45, 0.1, t, it.k); g.restore(); }
  g.restore(); };
/** burning building spot: scorched glowing hole, outlined flame cluster, dark smoke column rising */
const facadeFire = (g: G, x: number, y: number, s: number, t: number, k = 1) => {
  if (k <= 0) return; g.save(); g.globalAlpha = Math.min(1, k);
  for (let i = 0; i < 7; i++) { const u = (t * 0.25 + i / 7) % 1, px = x + Math.sin(t * 0.8 + i) * 14 * s + u * 40 * s, py = y - 40 * s - u * 520 * s, r = (30 + 70 * u) * s;
    g.beginPath(); g.arc(px, py, r + 2, 0, Math.PI * 2); g.fillStyle = `rgba(20,16,18,${0.5 * (1 - u)})`; g.fill(); g.beginPath(); g.arc(px - r * 0.2, py - r * 0.2, r * 0.8, 0, Math.PI * 2); g.fillStyle = `rgba(74,66,66,${0.55 * (1 - u)})`; g.fill(); }
  const sc = g.createRadialGradient(x, y, 0, x, y, 90 * s); sc.addColorStop(0, "rgba(30,8,4,0.9)"); sc.addColorStop(0.5, "rgba(60,20,10,0.6)"); sc.addColorStop(1, "rgba(40,20,10,0)"); g.fillStyle = sc; g.beginPath(); g.arc(x, y, 90 * s, 0, Math.PI * 2); g.fill();
  const gl = g.createRadialGradient(x, y, 0, x, y, 120 * s); gl.addColorStop(0, "rgba(255,150,50,0.5)"); gl.addColorStop(1, "rgba(255,90,20,0)"); g.fillStyle = gl; g.beginPath(); g.arc(x, y, 120 * s, 0, Math.PI * 2); g.fill();
  for (let i = 0; i < 9; i++) { const fx = x + (rnd(i, 70) - 0.5) * 110 * s, h = (50 + 70 * rnd(i, 71)) * s; flameTongue(g, fx, y + 20 * s, h, h * 0.3, (rnd(i, 72) - 0.5) * 0.3, t, i + Math.round(x)); }
  g.restore(); };
/** a 3D fuma shuriken: four hooked blades + hub, seen at a tilt (foreshortened disc with edge thickness), spinning in its plane.
 *  Detailed when large: per-blade steel gradient, bright bevel along the cutting edge, dark spine, bolted hub, scratches, optional blood. */
const shuriken = (g: G, x: number, y: number, r: number, spin: number, tilt = 0.4, yaw = 0, shade = 1, blood = 0) => {
  if (r < 1) return; g.save(); g.translate(x, y); g.rotate(yaw); const cs = Math.max(0.12, Math.cos(tilt));
  const blade = (i: number): void => { const b = (i * Math.PI) / 2; g.beginPath(); g.moveTo(Math.cos(b - 0.55) * r * 0.24, Math.sin(b - 0.55) * r * 0.24); g.quadraticCurveTo(Math.cos(b - 0.1) * r * 0.72, Math.sin(b - 0.1) * r * 0.72, Math.cos(b + 0.34) * r, Math.sin(b + 0.34) * r);
    g.quadraticCurveTo(Math.cos(b + 0.2) * r * 0.5, Math.sin(b + 0.2) * r * 0.5, Math.cos(b + 0.55) * r * 0.24, Math.sin(b + 0.55) * r * 0.24); g.closePath(); };
  const c = Math.round(54 * shade);
  if (r > 6) { g.save(); g.translate(0, r * 0.07 * Math.sin(tilt)); g.scale(1, cs); g.rotate(spin); for (let i = 0; i < 4; i++) { blade(i); g.fillStyle = `rgb(${Math.round(c * 0.35)},${Math.round(c * 0.35)},${Math.round(c * 0.45)})`; g.fill(); } g.restore(); }
  g.save(); g.scale(1, cs); g.rotate(spin);
  for (let i = 0; i < 4; i++) { const b = (i * Math.PI) / 2; blade(i);
    if (r > 14) { const gr = g.createLinearGradient(Math.cos(b - 0.6) * r * 0.3, Math.sin(b - 0.6) * r * 0.3, Math.cos(b + 0.6) * r * 0.8, Math.sin(b + 0.6) * r * 0.8); const lv = (0.55 + 0.45 * Math.abs(Math.sin(spin + b + yaw))) * shade;
      gr.addColorStop(0, `rgb(${Math.round(150 * lv)},${Math.round(158 * lv)},${Math.round(172 * lv)})`); gr.addColorStop(0.55, `rgb(${Math.round(70 * lv)},${Math.round(74 * lv)},${Math.round(86 * lv)})`); gr.addColorStop(1, `rgb(${Math.round(26 * lv)},${Math.round(28 * lv)},${Math.round(36 * lv)})`); g.fillStyle = gr; }
    else g.fillStyle = `rgb(${c},${c + 4},${c + 12})`;
    g.fill(); if (r > 10) { g.lineWidth = Math.max(0.8, r * 0.018); g.strokeStyle = "#0a0a10"; g.stroke(); } }
  if (r > 14) for (let i = 0; i < 4; i++) { const b = (i * Math.PI) / 2;
    g.beginPath(); g.moveTo(Math.cos(b - 0.45) * r * 0.3, Math.sin(b - 0.45) * r * 0.3); g.quadraticCurveTo(Math.cos(b - 0.08) * r * 0.7, Math.sin(b - 0.08) * r * 0.7, Math.cos(b + 0.3) * r * 0.95, Math.sin(b + 0.3) * r * 0.95); g.lineWidth = r * 0.025; g.strokeStyle = `rgba(240,246,255,${0.85 * shade})`; g.stroke();
    g.beginPath(); g.moveTo(Math.cos(b + 0.1) * r * 0.3, Math.sin(b + 0.1) * r * 0.3); g.quadraticCurveTo(Math.cos(b + 0.25) * r * 0.55, Math.sin(b + 0.25) * r * 0.55, Math.cos(b + 0.32) * r * 0.85, Math.sin(b + 0.32) * r * 0.85); g.lineWidth = r * 0.012; g.strokeStyle = "rgba(10,10,16,0.7)"; g.stroke();
    for (let k = 0; k < 3; k++) { const a0 = b + 0.05 * k, rr = r * (0.45 + 0.12 * k); g.beginPath(); g.moveTo(Math.cos(a0) * rr, Math.sin(a0) * rr); g.lineTo(Math.cos(a0 + 0.06) * (rr + r * 0.06), Math.sin(a0 + 0.06) * (rr + r * 0.06)); g.lineWidth = r * 0.005; g.strokeStyle = "rgba(220,226,236,0.5)"; g.stroke(); }
    if (blood > 0) { g.save(); blade(i); g.clip(); const bx2 = Math.cos(b + 0.1) * r * 0.3, by2 = Math.sin(b + 0.1) * r * 0.3, bg = g.createRadialGradient(bx2, by2, 0, bx2, by2, r * 0.26 * blood); bg.addColorStop(0, "rgba(120,6,10,0.95)"); bg.addColorStop(0.7, "rgba(150,10,14,0.7)"); bg.addColorStop(1, "rgba(150,10,14,0)"); g.fillStyle = bg; g.fillRect(-r, -r, 2 * r, 2 * r); g.restore(); } }
  if (r > 10) { g.beginPath(); g.arc(0, 0, r * 0.16, 0, Math.PI * 2); const hg = g.createRadialGradient(-r * 0.05, -r * 0.05, 0, 0, 0, r * 0.16); hg.addColorStop(0, "#b8bcc8"); hg.addColorStop(1, "#2a2c34"); g.fillStyle = hg; g.fill(); g.lineWidth = r * 0.02; g.strokeStyle = "#0a0a10"; g.stroke();
    g.beginPath(); g.arc(0, 0, r * 0.07, 0, Math.PI * 2); g.fillStyle = "#050608"; g.fill(); for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + Math.PI / 4; g.beginPath(); g.arc(Math.cos(a) * r * 0.115, Math.sin(a) * r * 0.115, r * 0.018, 0, Math.PI * 2); g.fillStyle = "#d8dce6"; g.fill(); } }
  g.restore(); g.restore(); };
/** a Marine rifleman seen from behind (foreground). Havelock cloth hanging from the cap over the neck, blue sailor collar
 *  with white stripes on the back, white shirt with folds, rifle raised toward the target. o.seed varies build/pose so no two match. */
const marineBack = (g: G, x: number, y: number, s: number, o: { seed: number; aim: Pt; recoil?: number; t: number }) => {
  const sd = o.seed, wide = 0.88 + 0.24 * rnd(sd, 1), tall = 0.92 + 0.16 * rnd(sd, 2), lean = (rnd(sd, 3) - 0.5) * 0.12, rc = o.recoil ?? 0, skin = ["#e2b48a", "#c8946a", "#a87250", "#eac4a0"][Math.floor(rnd(sd, 4) * 4)], br = Math.sin(o.t * 2 + sd) * 2;
  g.save(); g.translate(x, y); g.rotate(lean); g.scale(s * wide, s * tall); g.lineJoin = "round"; g.lineCap = "round";
  const P = (pts: Pt[], col: string, sh: Pt[] | null = null, shc = "rgba(90,104,140,0.35)", ow = 4) => { fillShape(g, sm(pts, 4), col, ow, sh ? [[sm(sh, 3), shc]] : [], "#141016"); };
  // rifle: from the shoulder pocket toward the aim point (foreshortened), wooden stock, dark barrel, muzzle flash
  const ax = (o.aim[0] - x) / (s * wide), ay = (o.aim[1] - y) / (s * tall), ang = Math.atan2(ay - -250, ax - 60), L = 230;
  const mx = 60 + Math.cos(ang) * L - Math.cos(ang) * rc * 20, my = -250 + Math.sin(ang) * L - Math.sin(ang) * rc * 20;
  // arms: right elbow out to the side, left arm forward under the barrel
  P([[40, -300], [130, -280], [190, -230], [160, -200], [mx - 70, my + 30], [mx - 90, my + 10], [100, -250]], "#eef0f6", [[130, -260], [190, -230], [160, -200], [110, -230]]);
  P([[-120, -290], [-60, -300], [mx - 150, my + 40], [mx - 170, my + 64], [-100, -240]], "#e6e8f0", [[-120, -290], [-100, -240], [-60, -262]]);
  line(g, [[40 - Math.cos(ang) * 40, -250 - Math.sin(ang) * 40], [mx, my]], 22, "#141016"); line(g, [[40 - Math.cos(ang) * 40, -250 - Math.sin(ang) * 40], [lerp(40, mx, 0.55), lerp(-250, my, 0.55)]], 16, "#7a4a26"); line(g, [[lerp(40, mx, 0.55), lerp(-250, my, 0.55)], [mx, my]], 10, "#2a2c34");
  g.beginPath(); g.arc(mx - 160, my + 54, 18, 0, Math.PI * 2); g.fillStyle = skin; g.fill(); g.lineWidth = 4; g.strokeStyle = "#141016"; g.stroke();
  g.beginPath(); g.arc(mx - 76, my + 22, 17, 0, Math.PI * 2); g.fillStyle = skin; g.fill(); g.stroke();
  if (rc > 0.05) { g.save(); g.translate(mx, my); g.rotate(ang); g.globalAlpha = Math.min(1, rc * 1.5); for (let i = 0; i < 7; i++) { const a = (i / 7 - 0.5) * 1.3; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * (60 + 50 * rnd(i, sd)) * rc, Math.sin(a) * 26 * rc); g.lineTo(Math.cos(a + 0.2) * 20, Math.sin(a + 0.2) * 10); g.closePath(); g.fillStyle = i % 2 ? "#ffd860" : "#fff6c8"; g.fill(); }
    g.beginPath(); g.arc(0, 0, 22 * rc, 0, Math.PI * 2); g.fillStyle = "#ffffff"; g.fill(); g.restore(); }
  // torso: white shirt (folds), tucked into blue-grey trousers at the bottom edge
  P([[-200, 260], [-196, 60], [-176, -170], [-150, -250], [-40, -290 + br], [70, -290 + br], [170, -250], [196, -150], [210, 60], [214, 260]], "#f2f4f8", [[70, -290], [170, -250], [196, -150], [210, 60], [214, 260], [120, 260], [140, 0]]);
  for (const [a, c, b] of [[[-120, -100], [-110, 0], [-130, 120]], [[40, -60], [60, 40], [40, 160]], [[-30, 20], [-10, 80], [-30, 180]], [[130, -120], [150, -40], [140, 60]]] as [Pt, Pt, Pt][]) taper(g, curve(a, c, b), 3, "rgba(110,120,150,0.8)");
  P([[-200, 180], [214, 180], [216, 260], [-202, 260]], "#46608e", [[60, 180], [216, 180], [216, 260], [60, 260]], "rgba(20,30,60,0.4)");
  // sailor collar: blue square flap on the upper back, two white stripes along its edge
  P([[-110, -276 + br], [100, -276 + br], [112, -170], [-114, -170]], "#2e5a9e", [[30, -276], [100, -276], [112, -170], [30, -170]], "rgba(10,30,70,0.45)");
  for (const k of [10, 20]) { line(g, [[-114 + k, -180 + k * 0], [104 - k, -180]], 0, "#f6f6f8"); line(g, [[-112 + k * 0.5, -266 + br], [-112 + k * 0.5, -170 - k + 10]], 3, "#f6f6f8"); line(g, [[100 - k * 0.5, -266 + br], [110 - k * 0.5, -170 - k + 10]], 3, "#f6f6f8"); line(g, [[-112 + k * 0.5, -170 - k + 10], [110 - k * 0.5, -170 - k + 10]], 3, "#f6f6f8"); }
  // neck (just visible) + havelock cloth hanging from the cap, with folds swaying
  P([[-36, -330 + br], [36, -330 + br], [40, -284 + br], [-40, -284 + br]], skin);
  const sw = Math.sin(o.t * 3 + sd) * 4;
  P([[-66, -400 + br], [66, -400 + br], [74, -340 + br], [70 + sw, -282 + br], [-70 + sw, -282 + br], [-74, -340 + br]], "#f4f6fa", [[20, -400], [66, -400], [74, -340], [70, -282], [24, -282]], "rgba(120,130,160,0.4)");
  for (const dx of [-36, -8, 24, 48]) taper(g, curve([dx, -390 + br], [dx + 4, -340 + br], [dx + sw, -286 + br]), 2.2, "rgba(110,120,150,0.9)");
  // cap: white crown + blue band (seen from behind)
  P([[-70, -400 + br], [-68, -440 + br], [-40, -470 + br], [0, -478 + br], [40, -470 + br], [68, -440 + br], [70, -400 + br]], "#f6f7fb", [[20, -476], [40, -470], [68, -440], [70, -400], [24, -400]]);
  P([[-72, -414 + br], [72, -414 + br], [72, -398 + br], [-72, -398 + br]], "#3a62b0", null, "", 3);
  g.restore(); };
/** a bullet streak from a to b at progress u (bright head, fading tail) */
const bullet = (g: G, a: Pt, b: Pt, u: number) => { if (u <= 0 || u >= 1) return; const x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u), tx = lerp(a[0], b[0], Math.max(0, u - 0.08)), ty = lerp(a[1], b[1], Math.max(0, u - 0.08));
  const gr = g.createLinearGradient(tx, ty, x, y); gr.addColorStop(0, "rgba(255,230,160,0)"); gr.addColorStop(1, "rgba(255,250,220,0.95)"); g.strokeStyle = gr; g.lineWidth = 5; g.lineCap = "round"; g.beginPath(); g.moveTo(tx, ty); g.lineTo(x, y); g.stroke(); dot(g, x, y, 3.4, "#fffbe8"); };
const dot = (g: G, x: number, y: number, r: number, col: string) => { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = col; g.fill(); };

/** a wall of anime fire filling the screen (rows of outlined tongues, deep red at the back to yellow at the front).
 *  k 0..1 grows it out from (ox, oy); hole parts it around (hx, hy) with radius hr (the hand-wipe) */
const fireWall = (g: G, k: number, t: number, ox = 540, oy = 1200, hole?: { x: number; y: number; r: number }) => {
  if (k <= 0) return; g.save(); const R = 2600 * ease(k); g.beginPath(); g.ellipse(ox, oy, R, R * 0.8, 0, 0, Math.PI * 2); g.clip();
  const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#5a0c06"); bg.addColorStop(0.45, "#c8320e"); bg.addColorStop(1, "#ff8a20"); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  const pal: [string, string, string, string][] = [["#3a0604", "#8a1a0a", "#c8420e", "#f07a20"], ["#4a0806", "#c8300e", "#f06a1a", "#ffb040"], ["#5a0e06", "#f2661c", "#ffc83a", "#fff3b8"]];
  for (let row = 0; row < 19; row++) { const y = -140 + row * 118, p = pal[Math.min(2, Math.floor(row / 6))];
    for (let i = 0; i < 12; i++) { let x = -60 + i * 100 + (row % 2) * 50 + Math.sin(t * 2 + row + i) * 12, yy = y, h = 240 + 120 * rnd(row * 13 + i, 1), w = 70 + 30 * rnd(row * 13 + i, 2);
      if (hole) { const dx = x - hole.x, dy = yy - hole.y, d = Math.hypot(dx, dy), push = clamp(1 - d / hole.r); if (push > 0) { x += (dx / (d || 1)) * push * hole.r * 0.9; yy += (dy / (d || 1)) * push * hole.r * 0.3; h *= 1 - push * 0.8; w *= 1 - push * 0.6; } }
      flameTongue(g, x, yy + h * 0.5, h, w, Math.sin(t + i) * 0.1, t, row * 12 + i, p); } }
  if (hole) { const gr = g.createRadialGradient(hole.x, hole.y, 0, hole.x, hole.y, hole.r); gr.addColorStop(0, "rgba(40,10,6,0.0)"); gr.addColorStop(1, "rgba(40,10,6,0)"); g.fillStyle = gr; }
  for (let i = 0; i < 40; i++) { const x = (rnd(i, 3) * W + t * 40) % W, y = (H - (rnd(i, 4) * H + t * 300) % H); g.fillStyle = i % 2 ? "#fff2b0" : "#ffb040"; g.fillRect(x, y, 4, 4); }
  g.restore(); };
/** a meteor impact that really breaks the plaza: blackened crater, upturned slabs round the rim, glowing magma pool,
 *  chunks of flagstone flung up (first 0.8 s), radial cracks, and ground fire that keeps burning. age = seconds since impact */
const crater = (g: G, x: number, y: number, r: number, t: number, age: number, seed: number) => {
  if (age < 0) return; const k = clamp(age / 0.25);
  g.save(); const sc = g.createRadialGradient(x, y, 0, x, y, r * 2.4); sc.addColorStop(0, "rgba(20,8,6,0.85)"); sc.addColorStop(1, "rgba(20,8,6,0)"); g.fillStyle = sc; g.beginPath(); g.ellipse(x, y, r * 2.4 * k, r * 0.9 * k, 0, 0, Math.PI * 2); g.fill();
  g.lineCap = "round"; for (let j = 0; j < 7; j++) { const a = rnd(j, seed) * 6.28, L = r * (1.6 + 1.4 * rnd(j, seed + 1)) * k; let px = x, py = y; g.beginPath(); g.moveTo(px, py); for (let q = 0; q < 4; q++) { px += Math.cos(a + (rnd(q, j + seed) - 0.5) * 0.6) * L / 4; py += Math.sin(a + (rnd(q, j + seed) - 0.5) * 0.6) * L * 0.35 / 4; g.lineTo(px, py); } g.strokeStyle = "#140806"; g.lineWidth = 10; g.stroke(); g.strokeStyle = "#ff7a22"; g.lineWidth = 3.5; g.stroke(); }
  g.beginPath(); g.ellipse(x, y, r * k, r * 0.38 * k, 0, 0, Math.PI * 2); g.fillStyle = "#1a0806"; g.fill();
  const mp = g.createRadialGradient(x, y, 0, x, y, r * 0.8); mp.addColorStop(0, "#ffe07a"); mp.addColorStop(0.4, "#ff7a1a"); mp.addColorStop(1, "rgba(160,30,10,0.9)"); g.fillStyle = mp; g.beginPath(); g.ellipse(x, y + r * 0.05, r * 0.75 * k, r * 0.26 * k, 0, 0, Math.PI * 2); g.fill();
  for (let j = 0; j < 9; j++) { const a = (j / 9) * Math.PI * 2 + rnd(j, seed) * 0.4, rx = x + Math.cos(a) * r * 1.05 * k, ry = y + Math.sin(a) * r * 0.4 * k, sz = r * (0.22 + 0.15 * rnd(j, seed + 2));
    g.save(); g.translate(rx, ry); g.rotate(a + Math.PI / 2 + (rnd(j, seed + 3) - 0.5)); g.beginPath(); g.moveTo(-sz, 0); g.lineTo(-sz * 0.7, -sz * 0.9); g.lineTo(sz * 0.8, -sz * 0.7); g.lineTo(sz, 0); g.closePath(); g.fillStyle = j % 2 ? "#a8aeb4" : "#8a9096"; g.fill(); g.lineWidth = 3; g.strokeStyle = "#1a1416"; g.stroke(); g.restore(); }
  if (age < 0.9) for (let j = 0; j < 12; j++) { const u = age / 0.9, a = -Math.PI / 2 + (rnd(j, seed + 4) - 0.5) * 2.4, sp = r * (2 + 3 * rnd(j, seed + 5)), px = x + Math.cos(a) * sp * u, py = y + Math.sin(a) * sp * u * 1.3 + 900 * u * u * 0.5, sz = r * (0.1 + 0.16 * rnd(j, seed + 6));
    g.save(); g.translate(px, py); g.rotate(u * 8 * (rnd(j, seed) - 0.5)); g.fillStyle = "#9aa0a6"; g.fillRect(-sz, -sz * 0.6, sz * 2, sz * 1.2); g.lineWidth = 2.5; g.strokeStyle = "#1a1416"; g.strokeRect(-sz, -sz * 0.6, sz * 2, sz * 1.2); g.restore(); }
  for (let j = 0; j < 6; j++) { const fx = x + (rnd(j, seed + 7) - 0.5) * r * 2, h = r * (0.6 + 0.8 * rnd(j, seed + 8)) * k; flameTongue(g, fx, y + (rnd(j, seed + 9) - 0.5) * r * 0.5, h, h * 0.28, 0, t, seed * 7 + j); }
  if (age < 1.2) { g.globalAlpha = 1 - age / 1.2; g.beginPath(); g.ellipse(x, y, r * (1 + age * 4), r * 0.4 * (1 + age * 4), 0, 0, Math.PI * 2); g.lineWidth = 14 * (1 - age); g.strokeStyle = "rgba(210,200,190,0.8)"; g.stroke(); }
  g.restore(); };
/** Akainu's punching arm reaching into frame: dark-red suit sleeve (folds, shading) → red cuff → magma fist */
const akArm = (g: G, from: Pt, to: Pt, w: number, t: number) => {
  const dx = to[0] - from[0], dy = to[1] - from[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, w0 = w * 1.25, w1 = w * 0.8;
  const pts: Pt[] = [[from[0] + nx * w0, from[1] + ny * w0], [to[0] + nx * w1, to[1] + ny * w1], [to[0] - nx * w1, to[1] - ny * w1], [from[0] - nx * w0, from[1] - ny * w0]];
  fillShape(g, pts, "#6a1418", 5, [[[[from[0] - nx * w0 * 0.1, from[1] - ny * w0 * 0.1], [to[0] - nx * w1 * 0.1, to[1] - ny * w1 * 0.1], [to[0] - nx * w1, to[1] - ny * w1], [from[0] - nx * w0, from[1] - ny * w0]], "#46090e"]], "#140a0c");
  for (let i = 1; i < 5; i++) { const u = i / 5, cx = lerp(from[0], to[0], u), cy = lerp(from[1], to[1], u), ww = lerp(w0, w1, u) * 0.7; taper(g, curve([cx + nx * ww, cy + ny * ww], [cx + dx / L * 20, cy + dy / L * 20], [cx - nx * ww * 0.4, cy - ny * ww * 0.4]), 3, "#2a0608"); }
  line(g, [[from[0] + nx * w0 * 0.6, from[1] + ny * w0 * 0.6], [to[0] + nx * w1 * 0.6, to[1] + ny * w1 * 0.6]], w * 0.12, "rgba(255,150,90,0.35)");
  const cu: Pt = [lerp(from[0], to[0], 0.9), lerp(from[1], to[1], 0.9)]; fillShape(g, [[cu[0] + nx * w1 * 1.05 - dx / L * 18, cu[1] + ny * w1 * 1.05 - dy / L * 18], [cu[0] + nx * w1 * 1.05 + dx / L * 18, cu[1] + ny * w1 * 1.05 + dy / L * 18], [cu[0] - nx * w1 * 1.05 + dx / L * 18, cu[1] - ny * w1 * 1.05 + dy / L * 18], [cu[0] - nx * w1 * 1.05 - dx / L * 18, cu[1] - ny * w1 * 1.05 - dy / L * 18]], "#c4282a", 4, [], "#140a0c");
  void t; };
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


// ---------------- lit characters (see light.ts)
type AkO = Parameters<typeof drawAkainu>[4]; type ObO = Parameters<typeof drawObito>[4]; type SpO = Parameters<typeof drawSixPaths>[4];
const MAG: Light = { ...DAY, tint: "rgba(255,120,40,A)", tintA: 0.35 };
const akL = (g: G, x: number, y: number, s: number, o: AkO = {}, Lt: Light = DAY) => lit(g, (c) => drawAkainu(c, x, y, s, o), y, x, 330 * s, (o?.magma ?? 0) > 0.5 && !Lt.tint ? { ...Lt, tint: "rgba(255,120,40,A)", tintA: 0.22, tintX: undefined } : Lt);
const obL = (g: G, x: number, y: number, s: number, o: ObO = {}, Lt: Light = DAY) => lit(g, (c) => drawObito(c, x, y, s, o), y, x, 300 * s, Lt);
const spL = (g: G, x: number, y: number, s: number, o: SpO = {}, Lt: Light = { ...DAY, rim: "#e8e0ff" }) => lit(g, (c) => drawSixPaths(c, x, y, s, o), y + (o?.float ? 0 : 0), x, 300 * s, Lt);
const obbL = (g: G, x: number, y: number, s: number, o: ObO = {}, Lt: Light = DAY) => lit(g, (c) => drawObitoBack(c, x, y, s, o), y, x, 300 * s, Lt);
const akbL = (g: G, x: number, y: number, s: number, o: AkO = {}, Lt: Light = DAY) => lit(g, (c) => drawAkainuBack(c, x, y, s, o), y, x, 330 * s, Lt);
const AIR: Light = { ...DAY, noShadow: true };

// ---------------- shots
type Shot = { id: string; a: number; b: number; draw: (g: G, t: number, T: number, f: number) => void };
const SH: Shot[] = [
  // 1 ── arrival
  { id: "arrive", a: 0, b: 4.6, draw: (g, t, T) => {
    if (t < 1.4) { hqScene(g, W, H, { t: T, shot: "wide", zoom: 1 + 0.25 * ease(t / 1.4) }); return; }
    if (t < 3.0) { const tt = t - 1.4; cam(g, 1.15, 540, 1300, 540, 1260, () => { HQ(g, T); obL(g, 540, 1900, OBS * 1.6, { t: T, arms: "down" }); });
      kamuiWarp(g, 540, 1320, 620, 1 - ease(tt / 1.1), T, -1); const [ex, ey] = obEye(540, 1900, OBS * 1.6); kamuiEyeGlow(g, 540 + (ex - 540) * 1.15, 1260 + (ey - 1300) * 1.15, 12, clamp(1 - tt / 1.3)); return; }
    const tt = t - 3.0; cam(g, 1.0 + 0.08 * ease(tt / 1.6), 540, 1300, 540, 1300, () => { HQ(g, T); akL(g, 560, 2050, AK * 1.45, { t: T, magma: clamp((tt - 0.3) / 0.6), scowl: 1 }); });
  } },
  // 2 ── VS card
  { id: "vs", a: 4.6, b: 6.0, draw: (g, t, T) => {
    const k = back(t / 0.25, 2.2);
    g.save(); g.beginPath(); g.moveTo(0, 0); g.lineTo(600, 0); g.lineTo(480, H); g.lineTo(0, H); g.closePath(); g.clip();
    g.fillStyle = "#2a2450"; g.fillRect(0, 0, W, H); for (let i = 0; i < 20; i++) { g.strokeStyle = "rgba(160,140,255,0.25)"; g.lineWidth = 8; g.beginPath(); g.arc(260, 760, 80 + i * 40 + (T * 80) % 40, 0, Math.PI * 2); g.stroke(); }
    obL(g, 300 - (1 - k) * 300, 2600, 2.6, { t: T }); g.restore();
    g.save(); g.beginPath(); g.moveTo(600, 0); g.lineTo(W, 0); g.lineTo(W, H); g.lineTo(480, H); g.closePath(); g.clip();
    g.fillStyle = "#3a0c0a"; g.fillRect(0, 0, W, H); glow(g, 840, 1300, 500, "#ff8a2a", 0.5); akL(g, 800 + (1 - k) * 300, 2500, 2.2, { t: T, magma: 1 }); g.restore();
    g.save(); g.strokeStyle = "#fff4c0"; g.lineWidth = 14; g.beginPath(); g.moveTo(600, 0); for (let i = 1; i <= 10; i++) g.lineTo(600 - 12 * i + (i % 2 ? 30 : -30), (H * i) / 10); g.stroke(); g.restore();
    label(g, "VS", 540, 960, back((t - 0.1) / 0.2, 2.6), "#ffd040", 200);
    label(g, "OBITO UCHIHA", 280, 300, k, "#c8b8ff", 58); label(g, "FLEET ADMIRAL", 800, 1560, k, "#ffb0a0", 52); label(g, "AKAINU", 800, 1640, k, "#ff6a4a", 72);
  } },
  // 3 ── Obito: push into the eye-hole → Kamui dimension → a kunai passes through his head
  // 3 ── Obito: push into the eye-hole → Kamui dimension → a squad of Marines open fire; every bullet passes through him
  { id: "obito", a: 6.0, b: 14.0, draw: (g, t, T, f) => {
    if (t < 1.6) { const z = 1 + 9 * Math.pow(ease(t / 1.6), 2.2), [ex, ey] = obEye(540, 760 + 890 * 3.2, 3.2);
      cam(g, z, ex, ey, 540, 760, () => { g.fillStyle = "#30285a"; g.fillRect(-W, -H, 3 * W, 3 * H); obL(g, 540, 760 + 890 * 3.2, 3.2, { t: T }); });
      kamuiEyeGlow(g, 540, 760, 8 * (1 + t * 2), clamp(t / 0.6));
      if (t > 1.3) { const strobe = Math.floor(t * 30) % 2; g.fillStyle = strobe ? "#c8101a" : "#000"; g.globalAlpha = clamp((t - 1.3) / 0.3); g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
      return; }
    if (t < 4.4) { const u = (t - 1.6) / 2.8; kamuiDimension(g, W, H, { t: T, camY: lerp(30, 14, ease(u)), camZ: lerp(-30, -6, ease(u)), pitch: lerp(0.65, 0.38, ease(u)), yaw: 0.2 * Math.sin(u * 2) });
      if (t < 1.75) { const strobe = Math.floor(t * 30) % 2; g.fillStyle = strobe ? "#c8101a" : "#000"; g.globalAlpha = 1 - (t - 1.6) / 0.15; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
      vignette(g, 0.5, "#000000"); return; }
    // over the shoulders of a Marine firing line: volleys go straight through him (slow motion on the head shot)
    const tt = t - 4.4, ox = 600, oy = 1600, os = OBS * 1.8, [hx, hy] = obEye(ox, oy, os), slow = tt > 1.6 && tt < 2.6;
    g.save(); if (!slow && tt > 0.5) shake(g, 3, f);
    hqScene(g, W, H, { t: T, shot: "plaza", zoom: 0.9, py: -80 }); obL(g, ox, oy, os, { t: T, arms: "down" });
    const squad: { x: number; y: number; s: number; seed: number }[] = [{ x: 330, y: 1540, s: 0.42, seed: 11 }, { x: 860, y: 1560, s: 0.45, seed: 23 }, { x: 140, y: 1880, s: 0.95, seed: 3 }, { x: 500, y: 1980, s: 1.1, seed: 7 }, { x: 900, y: 1920, s: 1.0, seed: 17 }];
    // targets spread over his body: chest, stomach, shoulder, head, legs
    const targets: Pt[] = [[hx, hy + 6], [ox - 30, oy - 620 * os], [ox + 40, oy - 470 * os], [ox - 50, oy - 300 * os], [ox + 20, oy - 700 * os]];
    let hits = 0;
    squad.forEach((m, i) => { for (let v = 0; v < 3; v++) { const t0 = 0.5 + i * 0.18 + v * 0.75, sp = slow ? 0.15 : 1, u = (tt - t0) * 2.2 * sp / (slow && v === 1 && i === 3 ? 0.2 : 1); const tg = targets[(i + v) % targets.length];
      const mzl: Pt = [m.x + (tg[0] - m.x) * 0.18, m.y - 300 * m.s + (tg[1] - m.y) * 0.1]; const far: Pt = [tg[0] + (tg[0] - mzl[0]) * 0.8, tg[1] + (tg[1] - mzl[1]) * 0.8];
      if (u > 0 && u < 1.8) { bullet(g, mzl, far, u / 1.8); if (Math.abs(u / 1.8 - 1 / 1.8) < 0.08) hits++; }
      if (u > 1.7 && u < 2.2) { g.save(); g.globalAlpha = 1 - (u - 1.7) / 0.5; for (let k = 0; k < 5; k++) dot(g, far[0] + (rnd(k, i) - 0.5) * 30, far[1] + (rnd(k, v) - 0.5) * 30, 3, "#fff0a0"); g.restore(); } } });
    phaseRipple(g, ox, oy - 520 * os, Math.min(1, hits * 0.6), T); kamuiEyeGlow(g, hx, hy, 6, 0.4 + Math.min(0.6, hits * 0.3));
    for (const m of squad) { const lastShot = Math.max(...[0, 1, 2].map((v) => { const t0 = 0.5 + squad.indexOf(m) * 0.18 + v * 0.75; return tt >= t0 ? t0 : -9; })), rc = clamp(1 - (tt - lastShot) / 0.15);
      marineBack(g, m.x, m.y, m.s, { seed: m.seed, aim: targets[squad.indexOf(m) % targets.length], recoil: rc, t: T }); }
    if (slow) tint(g, "rgba(30,40,70,0.18)");
    g.restore();
    if (tt > 2.8) label(g, "INTANGIBLE", 540, 360, back((tt - 2.8) / 0.25, 2.2), "#c8d8ff", 76);
  } },
  { id: "akainu", a: 14.0, b: 21.5, draw: (g, t, T) => {
    if (t < 1.5) { const z = 1.3 + 0.3 * ease(t / 1.5); cam(g, z, 540, 1000, 540, 1100, () => { HQ(g, T); akL(g, 540, 2080, AK * 1.4, { t: T, magma: clamp((t - 0.3) / 0.6), punch: 0.3 * clamp((t - 0.7) / 0.6), punchSide: 1 }); }); return; }
    const k = t - 1.5;
    if (k < 2.2) { halftoneBg(g, "#3a0804", "#8a2a10");
      panel(g, 40, 250, 1000, 500, 825, 413, acePunch, k, 0.45 + k / 0.3, 0.05, [-1100, 0]);
      panel(g, 40, 820, 1000, 500, 500, 250, luffyAce, Math.max(0, k - 0.5), 0.45 + (k - 0.5) / 0.3, 0.05, [1100, 0]);
      label(g, "FIRE FIST ACE", 540, 1480, back((k - 0.3) / 0.25, 2), "#ffd8a0", 64); return; }
    if (k < 4.0) { const u = k - 2.2; halftoneBg(g, "#2a0a06", "#6a1a0c");
      panel(g, 40, 300, 1000, 888, 640, 568, wbFace, u * 0.9, 0.45 + u / 0.25, 0.08, [0, -1400]); label(g, "WHITEBEARD", 540, 1380, back((u - 0.3) / 0.25, 2), "#ffd8a0", 70); return; }
    const u = k - 4.0; g.fillStyle = "#0a0a10"; g.fillRect(0, 0, W, H);
    panel(g, 40, 300, 1000, 988, 140, 138, punkHazard, u, 0.45 + u / 0.25, 0.08, [0, 1400]); label(g, "10 DAYS vs AOKIJI", 540, 1440, back((u - 0.3) / 0.25, 2), "#ffffff", 60);
  } },
  // 5 ── FIGHT
  // 5 ── FIGHT
  { id: "fight", a: 21.5, b: 22.6, draw: (g, t, T, f) => {
    g.save(); shake(g, 10 * (1 - t), f); cam(g, 1.12, 540, 960, 540, 960, () => { HQ(g, T); obL(g, 250, 1890, OBS * 1.3, { t: T, arms: "out" }); akL(g, 800, 1890, AK, { t: T, magma: 1 }); }, (1 - ease(t / 0.8)) * 0.35); g.restore();
    label(g, "FIGHT", 540, 760, back(t / 0.2, 2.6), "#ff4a3a", 190);
  } },
  // 6 ── Great Eruption: over Akainu's shoulder (the punch drives forward from his right hand), then wide as it goes clean through Obito's body
  { id: "eruption", a: 22.6, b: 27.6, draw: (g, t, T, f) => {
    if (t < 1.7) { const wind = ease(t / 0.9), rel = clamp((t - 0.95) / 0.7), ext = ease(clamp((t - 0.8) / 0.25));
      hqScene(g, W, H, { t: T, shot: "plaza", zoom: 0.85, py: -60 }); obL(g, 330, 1480, OBS * 0.75, { t: T, arms: "down" });
      const bx = 820, by = 2500, bs = 1.6; akbL(g, bx, by, bs, { t: T });
      // his right arm thrusts forward past the camera toward Obito: sleeve tapering into the distance, magma fist at its end
      const sh: Pt = [bx + (446 - 320) * bs, by - (1030 - 190) * bs], back0: Pt = [sh[0] + 60, sh[1] + 120], fist: Pt = [lerp(back0[0], 560, ext), lerp(back0[1], 1310, ext)];
      const fw = lerp(56, 36, ext); g.save(); g.lineCap = "round"; line(g, [sh, fist], fw * 2 + 8, "#141016"); line(g, [sh, fist], fw * 2, "#6a1418"); line(g, [[sh[0] + 6, sh[1] - 10], [fist[0] + 4, fist[1] - 8]], fw * 0.6, "#8a1e22");
      const cf: Pt = [lerp(sh[0], fist[0], 0.86), lerp(sh[1], fist[1], 0.86)]; line(g, [[cf[0] - 6, cf[1] - 30], [cf[0] + 6, cf[1] + 30]], 22, "#c4282a"); g.restore();
      magmaBillow(g, fist[0], fist[1], 40 + 60 * wind, T, { heat: 1, smoke: 0.4, seed: 5 });
      flow(g, [fist, [440, 1360], [330, 1330]], rel, 120, 60, T, 3, 18, 1.0);
      label(g, "GREAT ERUPTION", 540, 360, back((t - 0.3) / 0.25, 2.2), "#ffb040", 76); return; }
    const tt = t - 1.7, u = clamp(tt / 1.1), hit = tt > 1.0, pk = 0.8;
    g.save(); if (hit && tt < 1.7) shake(g, 18 * (1 - (tt - 1.0) / 0.7), f);
    cam(g, 1.08, 540, 960, 540, 960, () => {
      HQ(g, T, hit ? 0.5 : 0.1);
      const [fx, fy] = akFist(860, 1890, AK, pk, -1), chest = 1890 - (990 - 380) * OBS * 1.25;
      akL(g, 860, 1890, AK, { t: T, magma: 1, punch: pk * clamp(1.4 - tt / 3), punchSide: -1 });
      flow(g, [[fx, fy], [520, chest - 40], [240, chest], [-40, chest + 20], [-200, chest + 30]], u * 1.08, 100, 210, T, 9, 22, 0.95);
      const passing = u > 0.4 && u < 0.98; g.save(); g.globalAlpha = passing ? 0.55 : 1; obL(g, 240, 1890, OBS * 1.25, { t: T, arms: "down" }); g.restore();
      phaseRipple(g, 240, chest, passing ? 1 : 0, T); if (passing) kamuiEyeGlow(g, ...obEye(240, 1890, OBS * 1.25), 6, 1);
      if (hit) { burnSpot(g, 20, chest + 60, 220, T, clamp((tt - 1.0) / 0.3)); debris(g, 20, chest, clamp((tt - 1.0) / 1.2), 22, 18, "#a8a8a8", 3); steam(g, 60, chest - 120, 600, T, clamp((3.3 - tt) / 1.2), "#9a7a6a", 14); facadeFire(g, 60, chest - 40, 1.2, T, clamp((tt - 1.1) / 0.4)); }
      if (tt < 0.8) speedLines(g, W, H, fx, fy, 0.3, Math.floor(T * 20));
    });
    g.restore();
  } },
  // 7 ── fire jutsu: hand signs → behind Obito, the flames pour out → Akainu walks in and wipes them aside → behind Obito, he keeps walking
  // 7 ── fire jutsu: hand signs → the fire swallows everything ahead of Obito → inside the inferno Akainu walks out and parts it with one hand → he keeps walking
  { id: "fireball", a: 27.6, b: 32.6, draw: (g, t, T, f) => {
    if (t < 0.9) { const [ex, ey] = obEye(300, 1890, OBS * 1.3); cam(g, 2.4, ex, ey + 120, 540, 960, () => { HQ(g, T, 0.5); obL(g, 300, 1890, OBS * 1.3, { t: T, arms: "sign" }); });
      kamuiEyeGlow(g, 540, 960 - 120 * 2.4, 10, 0.6 + 0.4 * Math.sin(t * 20)); label(g, "FIRE STYLE", 540, 360, back((t - 0.2) / 0.25, 2.2), "#ff8a2a", 80); return; }
    if (t < 2.0) { const u = clamp((t - 0.9) / 1.0);
      g.save(); shake(g, 6 * u, f); hqScene(g, W, H, { t: T, shot: "plaza", zoom: 0.85, py: -60, damage: 0.5 }); akL(g, 640, 1500, AK * 0.55, { t: T, magma: 1, scowl: 1, walk: T * 4 });
      fireWave(g, 420, 1160, 660, 1290, clamp(u * 2), 70, 360, T); fireWall(g, clamp((u - 0.25) / 0.75), T, 480, 1200);
      obbL(g, 360, 2500, 1.45, { t: T, wind: 1.4 }, { ...DAY, noShadow: true, rim: "#ffb050", rimA: 0.9, side: 1, tint: "rgba(255,140,50,A)", tintA: 0.5, tintX: 540, tintY: 1200, tintR: 900 }); g.restore(); return; }
    if (t < 3.6) { const tt = t - 2.0, wk = ease(clamp(tt / 1.6)), sw = clamp((tt - 0.55) / 0.45), pk = lerp(0.15, 1.3, ease(sw));
      // inside the inferno: a dark shape strides out of the flames, then one sweep of his magma hand tears it open
      g.save(); shake(g, 4, f); fireWall(g, 1, T, 540, 960, sw > 0 ? { x: 560, y: 1200, r: 900 * ease(sw) } : undefined);
      const ax = 560, ay = lerp(1700, 2150, wk), s = AK * lerp(0.9, 1.4, wk), [fx, fy] = akFist(ax, ay, s, pk, 1);
      const sil = 1 - clamp((tt - 0.3) / 0.4) * 0.0; akL(g, ax, ay, s, { t: T, magma: 1, punch: pk, punchSide: 1, scowl: 1, walk: T * 4 }, { ...DAY, noShadow: true, side: 1, shade: 0.55, rim: "#ffd070", rimA: 1, rimW: 7, tint: "rgba(255,110,30,A)", tintA: 0.45, tintX: ax, tintY: ay - 400, tintR: 800 });
      if (sw <= 0) { g.save(); g.globalAlpha = 0.55 * sil; fireWall(g, 1, T + 0.5, 540, 960); g.restore(); }
      magmaBillow(g, fx, fy, 70, T, { heat: 1, smoke: 0.3, seed: 21 }); g.restore();
      label(g, "MAGMA > FIRE", 540, 360, back((tt - 0.8) / 0.25, 2.2), "#ffd040", 76); return; }
    // behind Obito: Akainu keeps walking through the parted fire, flames still burning on both sides
    const tt = t - 3.6, w = ease(tt / 1.4);
    hqScene(g, W, H, { t: T, shot: "plaza", zoom: 0.85, py: -60, damage: 0.6 });
    for (let k = 0; k < 8; k++) crater(g, 120 + k * 120 + rnd(k, 1) * 60, 1450 + rnd(k, 2) * 300, 40 + 30 * rnd(k, 3), T, 2, k * 5);
    for (let row = 0; row < 9; row++) for (let i = 0; i < 9; i++) { const sd = i < 5 ? -1 : 1, d = sd < 0 ? i : 8 - i, x = sd < 0 ? -40 + d * 85 : 1120 - d * 85, y = 1080 + row * 105 + (d % 2) * 30, h = (420 - d * 70) * (0.7 + 0.5 * rnd(row * 9 + i, 1)) * (1 - 0.35 * w); if (h > 30) flameTongue(g, x, y, h, h * 0.3, sd * -0.08, T, row * 9 + i); }
    akL(g, 560, lerp(1560, 1760, w), AK * lerp(0.6, 0.95, w), { t: T, magma: 1, scowl: 1, glow: 1, walk: T * 4.4 }, { ...DAY, rim: "#ffb050", rimA: 0.9, tint: "rgba(255,120,40,A)", tintA: 0.4 });
    obbL(g, 300, 2560, 1.45, { t: T, wind: 0.6 }, { ...DAY, noShadow: true, rim: "#ffb050", rimA: 0.8, tint: "rgba(255,130,50,A)", tintA: 0.35, tintX: 540, tintY: 1300 });
  } },
  { id: "meteor", a: 32.6, b: 38.2, draw: (g, t, T, f) => {
    if (t < 1.1) { cam(g, 1.25, 540, 1300, 540, 1350, () => { HQ(g, T, 0.6); const pk = 2 * ease(t / 0.4); akL(g, 600, 2000, AK * 1.3, { t: T, magma: 1, punch: pk, punchSide: 1, scowl: 1 });
        const [fx, fy] = akFist(600, 2000, AK * 1.3, pk, 1); flow(g, [[fx, fy], [fx + 20, fy - 600], [fx - 40, fy - 1600]], clamp((t - 0.25) / 0.7), 90, 160, T, 31, 18, 0.9); });
      label(g, "METEOR VOLCANO", 540, 360, back((t - 0.3) / 0.25, 2.2), "#ffb040", 72); return; }
    const tt = t - 1.1;
    if (tt < 2.4) { // high wide: buildings set alight, floor cracking open, Obito vanishing and reappearing as each meteor lands where he was
      g.save(); shake(g, 6, f);
      hqScene(g, W, H, { t: T, shot: "plaza", zoom: 0.85, py: -60, damage: 0.6 + 0.4 * ease(tt / 2.4) });
      for (let k = 0; k < FIRES.length; k++) { const [x, y, sc] = FIRES[k], on = clamp((tt - k * 0.32) / 0.3); if (on > 0 && on < 1) magmaBillow(g, x, y - 300 * (1 - on), 50, T, { heat: 1, smoke: 0.3, seed: k }); facadeFire(g, x * 0.92 + 40, y * 0.9 + 60, sc * 0.9, T, on); }
      const spots: Pt[] = [[540, 1640], [300, 1700], [780, 1620], [440, 1760], [680, 1700]], seg = 0.48, si = Math.min(spots.length - 1, Math.floor(tt / seg)), st = tt - si * seg;
      const [ox, oy] = spots[si]; const out = clamp((st - (seg - 0.16)) / 0.16), inn = si > 0 ? clamp(1 - st / 0.16) : 0;
      // meteors chase him: each targets his current spot and lands just after he warps out
      for (let k = 0; k < 18; k++) { const t0 = rnd(k, 3) * 2.2, u = clamp((tt - t0) / 0.6), tx = k < spots.length ? spots[k][0] : 80 + rnd(k, 2) * 920, ty = k < spots.length ? spots[k][1] : 1250 + rnd(k, 4) * 600, tk = k < spots.length ? k * seg + seg - 0.62 : t0;
        const uu = k < spots.length ? clamp((tt - tk) / 0.62) : u, r = 40 + 30 * rnd(k, 5);
        if (uu < 1) meteor(g, tx + 280, ty - 1700, tx, ty - 40, uu, r, T, k * 9);
        else crater(g, tx, ty, r * 1.3, T, tt - tk - 0.62, k * 11); }
      if (out < 1 && inn < 1) { g.save(); g.globalAlpha = 1 - Math.max(out, inn); obL(g, ox, oy, OBS * 1.0, { t: T, arms: "out", wind: 1 }); g.restore(); }
      const wk = Math.max(out, inn); if (wk > 0) kamuiWarp(g, ox, oy - 260, 220, wk, T, out > 0 ? 1 : -1);
      g.restore(); return; }
    if (tt < 3.6) { // behind Obito: a fluid sprint-and-sidestep between impacts (body leans into each dodge)
      const u = (tt - 2.4) / 1.2; g.save(); shake(g, 8, f);
      hqScene(g, W, H, { t: T, shot: "plaza", zoom: 1.0 + 0.2 * u, damage: 1 });
      for (const [x, y, sc] of FIRES) facadeFire(g, x, y, sc, T, 1);
      for (let k = 0; k < 5; k++) { const v = clamp((u - k * 0.18) / 0.4); const x = 200 + k * 170; meteor(g, x + 200, -300, x, 1300 + k * 40, v, 70, T, 50 + k); if (v >= 1) crater(g, x, 1300 + k * 40, 90, T, (u - k * 0.18 - 0.4) * 1.2, 50 + k); }
      const dodge = Math.sin(u * Math.PI * 2.5), dx = 540 + dodge * 170, lean = dodge * 0.18 + Math.cos(u * Math.PI * 2.5) * 0.08;
      tilted(g, dx, 2500, lean, () => obbL(g, dx, 2500 - Math.abs(Math.sin(u * Math.PI * 5)) * 40, 1.35, { t: T, wind: 1.4 })); g.restore(); return; }
    // clipped by accident: a meteor glances his shoulder and knocks him sideways
    const u = tt - 3.6, hit = u > 0.35, fl = ease(clamp((u - 0.35) / 0.6));
    g.save(); if (hit && u < 0.9) shake(g, 20, f);
    cam(g, 1.5, 540, 1500, 540, 1300, () => { HQ(g, T, 1); meteor(g, 900, 300, 560, 1350, clamp(u / 0.38), 80, T, 77);
      bent(g, (c) => drawObito(c, lerp(540, 300, fl), 1890, OBS * 1.25, { t: T, arms: "out", crack: 0.2 * fl, mouth: fl }), 1460, 420, -110 * Math.sin(fl * Math.PI), -0.5 * fl, lerp(540, 300, fl), 1700);
      if (hit) { crater(g, 600, 1900, 140, T, u - 0.35, 77); debris(g, 560, 1500, fl, 16, 14, "#a8a8a8", 7); } });
    g.restore(); if (u > 0.35 && u < 0.42) impactFrame(g, false);
  } },
  // 9 ── the solid moment: Akainu's POV as Obito solidifies → impact → flight → wall
  { id: "weakness", a: 38.2, b: 44.0, draw: (g, t, T, f) => {
    if (t < 1.5) { const u = ease(t / 1.5); HQ(g, T, 0.9); akL(g, 860, 1890, AK, { t: T, magma: 1, scowl: 1 });
      g.save(); g.globalAlpha = 0.45 + 0.1 * Math.sin(T * 20); obL(g, lerp(200, 520, u), 1890, OBS * 1.25, { t: T, arms: "out", wind: 1 }); g.restore(); tint(g, "rgba(30,50,90,0.2)"); return; }
    if (t < 2.8) { const u = (t - 1.5) / 1.3, solid = clamp(u / 0.7), z = 1.6 + 0.5 * u;
      cam(g, z, 540, 1350, 540, 1150, () => { HQ(g, T, 0.9); g.save(); g.globalAlpha = 0.35 + 0.65 * solid; obL(g, 540, 1880, OBS * 1.25, { t: T, arms: "out", wind: 1 }); g.restore(); });
      tint(g, "rgba(30,50,90,0.25)"); if (solid >= 1) label(g, "SOLID", 540, 360, back((u - 0.7) / 0.15, 2.2), "#ffd040", 90);
      { const e = ease(clamp((u - 0.55) / 0.45)), fx = lerp(1400, 640, e), fy = lerp(1900, 1180, e); akArm(g, [fx + 700, fy + 700], [fx + 120, fy + 60], 120, T); magmaFist(g, fx, fy, 380, T, -1); } return; }
    if (t < 3.0) { const u2 = (t - 2.8) / 0.2; cam(g, 2.4, 540, 1300, 540, 1000, () => { HQ(g, T, 0.9); bent(g, (c) => drawObito(c, 540 - 40 * u2, 1880, OBS * 1.25, { t: T, arms: "out", crack: 0.5, mouth: 1 }), 1360, 300, 70 * u2); }); akArm(g, [1300, 1800], [720, 1110], 130, T); magmaFist(g, 600, 1050, 420, T, -1); flash(g, "#fff4d0", 0.3); impactFrame(g, Math.floor(t * 30) % 2 === 0); return; }
    if (t < 4.1) { // tracking the flight across the plaza (the set pans; the camera never leaves the scene)
      const u = ease((t - 3.0) / 1.1); g.save(); shake(g, 10, f);
      cam(g, 1.1, 540, 960, 540, 960, () => { hqScene(g, W, H, { t: T, shot: "plaza", damage: 0.9, px: lerp(-200, 700, u) }); for (const [x, y, sc] of FIRES) facadeFire(g, x + lerp(-200, 700, u), y, sc, T, 1);
        akL(g, lerp(700, 1600, u), 1890, AK, { t: T, magma: 1, punch: 1, punchSide: -1 }); }); g.restore();
      speedLines(g, W, H, 540, 1150, 0.4, Math.floor(T * 20)); bent(g, (c) => drawObito(c, 540, 1150 + 500, OBS * 1.4, { t: T, arms: "out", wind: 1.6, crack: 0.6, mouth: 1 }), 1180, 330, 190 * (1 - 0.4 * u), -1.3 - u * 0.6, 540, 1150); return; }
    // the wall: cracks web out behind him, he slides down and sits recovering
    const u = t - 4.1, slide = ease(clamp((u - 0.15) / 0.8));
    g.save(); if (u < 0.4) shake(g, 26 * (1 - u / 0.4), f); g.translate(540, 960); g.scale(1.06, 1.06); g.translate(-540, -960);
    crackedWall(g, 540, 820 + slide * 200, clamp(u / 0.25), T);
    tilted(g, 540, 1300, -0.08 - 0.08 * slide, () => obL(g, 540, lerp(1900, 2480, slide), OBS * 2.2, { t: T, arms: "down", crack: 0.75, mouth: 0.4 }));
    rubble(g, 540, 1560, 1300, 4); rubble(g, 540, 1720, 1300, 12); steam(g, 540, 1500, 900, T, 0.5 * clamp(1 - u / 1.6), "#c8c4be", 14); g.restore();
  } },
  { id: "mask", a: 44.0, b: 47.0, draw: (g, t, T) => {
    const ox = 540, oy = 2900, os = 2.6, [ex, ey] = obEye(ox, oy, os), mx = ox + (300 - 300) * os, my = oy - (990 - 110) * os;
    if (t < 1.4) { g.fillStyle = "#c8ccd2"; g.fillRect(0, 0, W, H); crackedWall(g, 540, 500, 1, T); tint(g, "rgba(20,20,30,0.35)");
      obL(g, ox, oy, os, { t: T, masked: false, mouth: 0.3, blink: t < 0.6 ? 1 : 0 });
      const { c, g: lg } = layer("obiMask"); lg.setTransform(1, 0, 0, 1, 0, 0); lg.clearRect(0, 0, W, H); drawObito(lg, ox, oy, os, { t: T, masked: true, crack: 1 });
      const br = clamp((t - 0.35) / 1.0);
      for (let i = 0; i < 7; i++) { const a0 = (i / 7) * Math.PI * 2, a1 = ((i + 1) / 7) * Math.PI * 2, fall = br * br * (900 + 300 * rnd(i, 1)), dx = (rnd(i, 2) - 0.5) * 300 * br, rot = (rnd(i, 3) - 0.5) * 3 * br;
        g.save(); g.translate(mx + dx, my + fall); g.rotate(rot); g.translate(-mx, -my); g.beginPath(); g.moveTo(mx, my); g.arc(mx, my, 260, a0, a1); g.closePath(); g.clip(); g.drawImage(c, 0, 0);
        g.lineWidth = 5; g.strokeStyle = "#140a0a"; g.beginPath(); g.moveTo(mx, my); g.lineTo(mx + Math.cos(a0) * 260, my + Math.sin(a0) * 260); g.stroke(); g.restore(); }
      void ex; void ey; return; }
    // low angle: the slow stand — hand pushing off the wall, then straightening
    const u = (t - 1.4) / 1.6, rise = ease(clamp(u / 0.85));
    cam(g, 1.15, 540, 1500, 540, 1450, () => { crackedWall(g, 540, 900, 1, T); rubble(g, 540, 1880, 1300, 9);
      tilted(g, 540, 1890, lerp(-0.22, 0, rise), () => obL(g, 540, lerp(2150, 1890, rise), OBS * 1.6, { t: T, masked: false, arms: rise < 0.6 ? "out" : "down", mouth: 0.2 })); });
    tint(g, "rgba(20,10,30,0.25)");
  } },
  // 11 ── Kamui flare → impact frames → Six Paths
  // 11 ── Kamui flare → impact frames (inked close-ups, black/white flips) → Six Paths
  { id: "awaken", a: 47.0, b: 51.0, draw: (g, t, T, f) => {
    if (t < 1.2) { const [ex, ey] = obEye(540, 760 + 890 * 4, 4); cam(g, 1 + 0.4 * t, ex, ey, 540, 800, () => { g.fillStyle = "#1a1424"; g.fillRect(-W, -H, 3 * W, 3 * H); obL(g, 540, 760 + 890 * 4, 4, { t: T, masked: false }, AIR); });
      kamuiEyeGlow(g, 540, 800, 14 + 30 * t, clamp(t / 0.4)); if (t > 0.6) kamuiWarp(g, 540, 800, 700, ease((t - 0.6) / 0.6) * 0.7, T, 1); return; }
    const tt = t - 1.2, cut = Math.floor(tt / 0.17);
    if (tt < 1.2) { g.save(); shake(g, 12, f); g.fillStyle = "#0a0810"; g.fillRect(0, 0, W, H);
      const shotsC: [number, number, number, boolean][] = [[3.4, 540, 980, false], [2.2, 540, 1150, true], [4.2, 540, 900, false], [1.6, 540, 1450, true], [3.0, 540, 1000, true], [1.2, 540, 1650, true], [3.6, 540, 940, true]];
      const [z, x, y, six] = shotsC[cut % shotsC.length];
      cam(g, 1, 540, 960, 540, 960, () => { g.save(); g.translate(540, 960); g.scale(z / 2.4, z / 2.4); g.translate(-540, -960 - (z - 2) * 60);
        if (six) drawSixPaths(g, x, y + 990 * 0.6 * 2, 1.2, { t: T, orbs: 6, aura: 1 }); else drawObito(g, x, y + 990 * 0.6 * 2, 1.2, { t: T, masked: false, mouth: 0.4 }); g.restore(); });
      g.restore(); { const { c: ic, g: lg2 } = layer("obiImpact"); lg2.drawImage(g.canvas, 0, 0); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = six ? "grayscale(1) contrast(2.6) invert(1)" : "grayscale(1) contrast(2.2) brightness(1.05)"; g.drawImage(ic, 0, 0); g.filter = "none"; g.restore(); }
      g.save(); g.lineCap = "round"; for (let i = 0; i < 44; i++) { const a = rnd(i, cut) * 6.28, r0 = 380 + 200 * rnd(i, cut + 1); g.strokeStyle = cut % 2 ? "#0a0810" : "#f4f0ff"; g.lineWidth = 3 + 9 * rnd(i, cut + 2); g.beginPath(); g.moveTo(540 + Math.cos(a) * r0, 960 + Math.sin(a) * r0); g.lineTo(540 + Math.cos(a) * 1500, 960 + Math.sin(a) * 1500); g.stroke(); } g.restore(); return; }
    const u = tt - 1.2, z = 1.7 + 0.25 * ease(u / 1.6);
    cam(g, z, 540, lerp(1450, 1150, ease(u / 1.6)), 540, 1100, () => { HQ(g, T, 0.9, 1); g.fillStyle = "rgba(30,10,60,0.45)"; g.fillRect(-W, -H, 3 * W, 3 * H); spL(g, 540, 1890, OBS * 1.6, { t: T, float: 1, aura: 0.9 }, { ...DAY, rim: "#e8e0ff", rimA: 0.8, k: -0.4 }); });
    if (u < 0.12) flash(g, "#ffffff", 1 - u / 0.12); label(g, "SIX PATHS OBITO", 540, 330, back((u - 0.2) / 0.25, 2.2), "#e8e0ff", 76);
  } },
  { id: "drag", a: 51.0, b: 54.0, draw: (g, t, T) => {
    if (t < 0.9) { cam(g, 3.0, 540 - 16 * OBS * 1.6, 1890 - 890 * OBS * 1.6, 540, 900, () => { HQ(g, T, 0.9, 1); spL(g, 540, 1890, OBS * 1.6, { t: T, float: 1, aura: 0.6 }); });
      kamuiEyeGlow(g, 540, 900, 16, 0.5 + 0.5 * Math.sin(t * 9)); return; }
    const u = (t - 0.9) / 2.1, k = ease(clamp(u / 0.85));
    cam(g, 1.3, 540, 1350, 540, 1250, () => { HQ(g, T, 0.9, 1); akL(g, 540, 1890, AK * 1.2, { t: T, magma: 1, scowl: 1, mouth: 0.5, wind: 2 }); });
    kamuiWarp(g, 540, 1050, 760, k, T, 1); if (u > 0.92) { g.fillStyle = `rgba(0,0,0,${(u - 0.92) / 0.08})`; g.fillRect(0, 0, W, H); }
  } },
  // 13 ── the Kamui dimension: Akainu falls from its sky; Obito watches from high above; Akainu lands
  // 13 ── the Kamui dimension: Akainu tumbles out of its sky (tracking close), Obito watches from high above, Akainu lands with bent knees
  { id: "fall", a: 54.0, b: 58.0, draw: (g, t, T, f) => {
    if (t < 1.5) { // tracking alongside him as he falls: blocks rushing up below, coat thrashing, limbs flailing, slow tumble
      const u = t / 1.5; kamuiDimension(g, W, H, { t: T, camY: lerp(40, 22, u), camZ: 2, pitch: 1.1, zoom: 0.9 });
      g.save(); g.strokeStyle = "rgba(200,210,220,0.35)"; g.lineWidth = 3; for (let i = 0; i < 26; i++) { const x = rnd(i, 1) * W, y = (rnd(i, 2) * H - T * 2200) % H; const yy = y < 0 ? y + H : y; g.beginPath(); g.moveTo(x, yy); g.lineTo(x, yy + 160 + 120 * rnd(i, 3)); g.stroke(); } g.restore();
      const rot = Math.sin(T * 2.2) * 0.5 + t * 0.6, fl = Math.sin(T * 9);
      tilted(g, 540, 1000, rot, () => akL(g, 540, 1000 + 1030 * 0.62 / 2, 0.62, { t: T * 3, magma: 0.3, mouth: 0.7, wind: 3.5, punch: 1.2 + 0.4 * fl, punchSide: -1, crouch: 0.25 + 0.15 * Math.sin(T * 6) }, { ...KAMUI, noShadow: true }));
      vignette(g, 0.55, "#000000"); return; }
    if (t < 2.4) { // from high above (where Obito floats): Akainu dropping away toward the platform
      const u = (t - 1.5) / 0.9, c = kamuiDimension(g, W, H, { t: T, camY: 26, camZ: 4, pitch: 1.2, zoom: 1.0 });
      const yy = lerp(17, 6, ease(u)), p = kamuiProj(c, [0, yy, 12]), p2 = kamuiProj(c, [0, yy + 3, 12]);
      if (p && p2) { const s = Math.max(0.05, Math.hypot(p2[0] - p[0], p2[1] - p[1]) / 1030); tilted(g, p[0], p[1] - 500 * s, T * 2, () => akL(g, p[0], p[1], s, { t: T * 3, magma: 0.3, mouth: 0.6, wind: 3, punch: 1.3, punchSide: -1 }, { ...KAMUI, noShadow: true })); }
      spL(g, 880, 560, OBS * 1.0, { t: T, float: 1, aura: 0.5 }, { ...KAMUI, noShadow: true }); vignette(g, 0.55, "#000000"); return; }
    const u = (t - 2.4) / 1.6, c = kamuiDimension(g, W, H, { t: T, camY: 3.0, camZ: 7, pitch: 0.08, zoom: 1.0 }), land = 0.25;
    const yy = u < land ? lerp(9, 1.2, Math.pow(u / land, 2)) : 1.2, p = kamuiProj(c, [0, yy, 12]), p2 = kamuiProj(c, [0, yy + 3.06, 12]);
    const v = (u - land) / 0.6, crouch = u < land ? 0.1 : v < 0.22 ? 0.6 * ease(v / 0.22) : 0.6 * (1 - ease((v - 0.22) / 0.6));
    g.save(); if (u > land && u < land + 0.12) shake(g, 16, f);
    if (p && p2) { const s = Math.hypot(p2[0] - p[0], p2[1] - p[1]) / 1030; akL(g, p[0], p[1], s, { t: T, magma: 0.3, scowl: 1, crouch, wind: u < land ? 3 : 0.6, punch: u < land ? 1.1 : 0.3 * (1 - clamp(v)), punchSide: -1 }, u < land ? { ...KAMUI, sq: 0.2, alpha: 0.4 * clamp(u / land) } : KAMUI);
      if (u > land) { steam(g, p[0], p[1] - 40, 700, T, 0.7 * clamp(1 - (u - land) / 0.6), "#8a9094", 12); debris(g, p[0], p[1] - 20, clamp((u - land) / 0.4), 14, 10, "#8a9094", 5); } }
    g.restore(); vignette(g, 0.5, "#000000");
  } },
  // 14 ── he looks up: the black sky opens and pours out thousands of giant shuriken, tumbling toward him in perspective
  { id: "shuriken", a: 58.0, b: 62.5, draw: (g, t, T) => {
    const rainUp = (u: number, k: number) => { const n = 520, items: { x: number; y: number; r: number; sp: number; ti: number; yw: number; sh: number }[] = [];
      for (let i = 0; i < n; i++) { const v = clamp(u * (0.5 + 0.7 * rnd(i, 2)) - rnd(i, 3) * 0.4 + 0.15); if (v <= 0) continue; const a = rnd(i, 4) * Math.PI * 2, d = Math.sqrt(rnd(i, 5)), z = Math.pow(v, 2.2);
        items.push({ x: 540 + Math.cos(a) * d * (120 + 1100 * z), y: 700 + Math.sin(a) * d * (120 + 1300 * z), r: 4 + 260 * z * (0.6 + 0.6 * rnd(i, 6)), sp: T * (5 + 6 * rnd(i, 7)) + i, ti: 0.2 + 0.9 * rnd(i, 8), yw: rnd(i, 9) * 6.28, sh: 0.45 + 0.7 * z }); }
      items.sort((p, q) => p.r - q.r); g.save(); g.globalAlpha = k; for (const it of items) shuriken(g, it.x, it.y, it.r, it.sp, it.ti, it.yw, it.sh); g.restore(); };
    if (t < 2.4) { // Akainu's view, looking up past his shoulders
      g.fillStyle = "#020304"; g.fillRect(0, 0, W, H); const k = clamp(t / 0.5);
      for (let i = 0; i < 6; i++) { const r = 80 + i * 90 + ((T * 160) % 90); g.strokeStyle = `rgba(70,90,100,${0.5 * k * (1 - i / 6)})`; g.lineWidth = 14; g.beginPath(); g.arc(540, 700, r, T * 2 + i, T * 2 + i + 4); g.stroke(); }
      rainUp(t / 2.4, k);
      akbL(g, 540, 3300, 2.6, { t: T, look: 1 }, { ...KAMUI, noShadow: true, rim: "#dfe8f0", rimA: 0.7 }); vignette(g, 0.6, "#000000"); return; }
    // close on his face: he sees it, and the fight goes out of him (eyes drop, shadow falls, magma cools)
    const u = (t - 2.4) / 2.1, dn = ease(clamp((u - 0.2) / 0.6)), fy = 2650 - (1030 - 110) * 2.8;
    cam(g, 1, 540, fy + 60 * dn, 540, 820, () => { g.fillStyle = "#06070a"; g.fillRect(-W, -H, 3 * W, 5 * H);
      for (let i = 0; i < 26; i++) shuriken(g, rnd(i, 1) * W, fy - 700 + ((rnd(i, 2) * 1600 + T * 300) % 1600), 20 + 40 * rnd(i, 3), T * 6 + i, 0.3 + rnd(i, 4), rnd(i, 5) * 6, 0.35);
      akL(g, 540, 2650, 2.8, { t: T, magma: 1 - dn, scowl: 1, mouth: 0.15 * (1 - dn) }, { ...KAMUI, noShadow: true, side: 1, shade: 0.35 + 0.3 * dn, rim: "#dfe8f0", rimA: 0.6 }); });
    const sh = g.createLinearGradient(0, 520, 0, 900); sh.addColorStop(0, `rgba(0,0,0,${0.85 * dn})`); sh.addColorStop(0.6, `rgba(0,0,0,${0.5 * dn})`); sh.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = sh; g.fillRect(0, 440, W, 480);
    g.save(); g.globalAlpha = 0.35 * dn; g.fillStyle = "#000"; g.fillRect(0, 0, W, H); g.restore();
  } },
  // 15 ── aftermath: Akainu flat on his back on the stone, a giant shuriken driven through his body, magma gone cold
  // 15 ── aftermath: Akainu flat on his back on the stone, a giant shuriken driven through his chest, blood pooling, magma gone cold
  { id: "defeat", a: 62.5, b: 66.0, draw: (g, t, T) => {
    const u = t / 3.5; kamuiDimension(g, W, H, { t: T, camY: 7, camZ: 4, pitch: 0.85, zoom: 1.0 });
    g.save(); g.translate(540, 960); g.scale(1 + 0.12 * ease(u), 1 + 0.12 * ease(u)); g.translate(-540, -960);
    // the stone slab: lit from the upper right, worn texture, cracks from his landing
    const sl = g.createLinearGradient(0, 1060, 1080, 1620); sl.addColorStop(0, "#9ea2a6"); sl.addColorStop(1, "#6e7276"); g.fillStyle = sl; g.beginPath(); g.moveTo(40, 1060); g.lineTo(1040, 1060); g.lineTo(1080, 1620); g.lineTo(0, 1620); g.closePath(); g.fill(); g.fillStyle = "#4e5256"; g.fillRect(0, 1620, W, 140);
    for (let i = 0; i < 14; i++) { const x = 60 + rnd(i, 1) * 960, y = 1080 + rnd(i, 2) * 520; g.strokeStyle = "rgba(40,44,48,0.5)"; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd(i, 3) - 0.5) * 160, y + (rnd(i, 4) - 0.5) * 50); g.stroke(); }
    for (let i = 0; i < 10; i++) { const x = 80 + rnd(i, 7) * 920, y = 1100 + rnd(i, 8) * 480; if (Math.abs(x - 560) < 300 && Math.abs(y - 1330) < 120) continue; g.save(); g.fillStyle = "rgba(10,8,12,0.4)"; g.beginPath(); g.ellipse(x - 30, y + 4, 60, 12, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.rect(0, 0, W, y); g.clip(); shuriken(g, x, y, 50 + 60 * rnd(i, 3), rnd(i, 4) * 6, 1.15, Math.PI / 2 + (rnd(i, 5) - 0.5) * 0.8, 0.75); g.restore(); }
    const s = 0.8, cx = 600, cy = 1330, sx = cx - 110, sy = cy + 6, bl = ease(clamp(t / 2.6));
    // blood pool spreading out from under the wound, glossy edge
    g.save(); g.beginPath(); for (let i = 0; i <= 40; i++) { const a = (i / 40) * Math.PI * 2, rr = (120 + 90 * bl) * (1 + 0.22 * Math.sin(a * 5 + 1) + 0.12 * Math.sin(a * 9)); i ? g.lineTo(sx + 40 + Math.cos(a) * rr * 1.6, sy + 30 + Math.sin(a) * rr * 0.5) : g.moveTo(sx + 40 + Math.cos(a) * rr * 1.6, sy + 30 + Math.sin(a) * rr * 0.5); } g.closePath();
    const bp = g.createRadialGradient(sx, sy + 20, 10, sx, sy + 20, 360); bp.addColorStop(0, "#3a0306"); bp.addColorStop(0.7, "#6a060c"); bp.addColorStop(1, "#8a0a10"); g.fillStyle = bp; g.fill(); g.lineWidth = 3; g.strokeStyle = "rgba(255,120,120,0.35)"; g.stroke(); g.restore();
    // his shadow, then him flat on his back (head to the left), lit from the upper right
    g.save(); g.translate(cx + 20, cy + 26); g.scale(1, 0.72); g.rotate(-Math.PI / 2); g.globalAlpha = 0.35; g.filter = "brightness(0)"; drawAkainu(g, 0, 1030 * s / 2, s, { magma: 0, wind: 0 }); g.restore();
    g.save(); g.translate(cx, cy); g.scale(1, 0.72); g.rotate(-Math.PI / 2); drawAkainu(g, 0, 1030 * s / 2, s, { t: 0, magma: 0, scowl: 1, wind: 0 }); g.restore();
    // blood soaking his jacket around the wound + spatter across the coat
    g.save(); const bs = g.createRadialGradient(sx + 10, sy - 6, 4, sx + 10, sy - 6, 170); bs.addColorStop(0, "rgba(70,0,4,0.95)"); bs.addColorStop(0.5, "rgba(110,4,10,0.75)"); bs.addColorStop(1, "rgba(110,4,10,0)"); g.fillStyle = bs; g.beginPath(); g.ellipse(sx + 10, sy - 6, 170, 70, 0, 0, Math.PI * 2); g.fill();
    for (let i = 0; i < 30; i++) { const a = rnd(i, 21) * 6.28, d = 90 + 160 * rnd(i, 22); g.beginPath(); g.ellipse(sx + Math.cos(a) * d * 1.4, sy + Math.sin(a) * d * 0.45, 3 + 7 * rnd(i, 23), 2 + 4 * rnd(i, 24), a, 0, Math.PI * 2); g.fillStyle = rnd(i, 25) > 0.5 ? "#7a0408" : "#a00c12"; g.fill(); }
    for (let i = 0; i < 4; i++) { const u2 = clamp(t / 2 - i * 0.1); taper(g, curve([sx - 40 + i * 30, sy + 4], [sx - 46 + i * 30, sy + 30 * u2], [sx - 40 + i * 30, sy + 60 * u2]), 6, "#6a0408"); } g.restore();
    // the giant shuriken: steel, bevelled edges, blood on the buried blades, wound edge darkened around the blade
    g.save(); g.fillStyle = "rgba(30,2,4,0.85)"; g.beginPath(); g.ellipse(sx, sy, 70, 22, 0, 0, Math.PI * 2); g.fill(); g.restore();
    g.save(); g.fillStyle = "rgba(10,8,12,0.35)"; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx - 360, sy - 60); g.lineTo(sx - 300, sy + 20); g.closePath(); g.fill(); g.restore();
    g.save(); g.beginPath(); g.rect(0, 0, W, sy); g.clip(); shuriken(g, sx, sy, 470, 0.5, 1.12, Math.PI / 2, 1.0, 0.7); g.restore();
    steam(g, cx, cy - 60, 500, T, 0.4 * (1 - ease(u)), "#9a9ea2", 10);
    g.restore(); vignette(g, 0.6, "#000000"); if (t > 2.9) { g.fillStyle = `rgba(0,0,0,${clamp((t - 2.9) / 0.6)})`; g.fillRect(0, 0, W, H); }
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
    const g = ref.current!.getContext("2d", { willReadFrequently: true })! as G, TV = f / FPS, T = Math.min(65.99, toAnim(TV));
    const s = SH.find((x) => T >= x.a && T < x.b) ?? SH[SH.length - 1];
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = "#000"; g.fillRect(0, 0, W, H); s.draw(g, T - s.a, T, f); g.restore();
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); caption(g, TV); grain(g, f, 0.025); g.restore();
    void eye;
  }, [f]);
  return (<AbsoluteFill style={{ background: "#000" }}><canvas ref={ref} width={W} height={H} /></AbsoluteFill>);
};
