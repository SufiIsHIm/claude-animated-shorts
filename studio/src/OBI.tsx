// Video 4: "Obito vs Akainu" — animated to the target timeline in videos/obito-vs-akainu/SCRIPT.md.
// Voice comes last: BEATS holds each beat's narration + window; when the WAV arrives, replace the windows with real word timings.
import React, { useEffect, useRef } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { G, W, H, clamp, lerp, ease, back, rnd, layer, grain, glow, vignette } from "./paint";
import { hqScene } from "./marineHQ";
import { drawObito, obitoScaleFor, eye } from "./obito";
import { drawAkainu, magmaBlob } from "./akainu";
import { drawSixPaths, tsb, staff } from "./sixpaths";
import { kamuiWarp, kamuiEyeGlow, kamuiDimension } from "./kamui";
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
  { a: 27.6, b: 32.6, text: "Obito fires back: Great Fireball Technique. But magma ranks above fire. Akainu walks straight through the flames." },
  { a: 32.6, b: 38.2, text: "Meteor Volcano. Magma rains from the sky. Obito warps the meteors into his dimension… and sends them right back." },
  { a: 38.2, b: 44.0, text: "But Akainu finds the same weakness Minato found. Obito has to turn solid to attack… and in that moment, a magma fist hits him clean." },
  { a: 44.0, b: 46.0, text: "Obito hits the ground." },
  { a: 46.0, b: 50.0, text: "Then he stands up… with the Ten-Tails inside him." },
  { a: 50.0, b: 53.4, text: "Six Paths Obito. Truth-Seeking Balls that cancel out any ninjutsu." },
  { a: 53.4, b: 58.6, text: "Akainu throws everything. Hound Blaze. Great Eruption. A flood of magma. The orb shield blocks all of it." },
  { a: 58.6, b: 61.6, text: "One orb becomes a staff. It's over." },
  { a: 61.6, b: 66.0, text: "Obito doesn't even look back. Winner… Obito." },
];
// estimated per-word timings (evenly spread inside each beat) until the real voice replaces them
const WORDS: { w: string; s: number; e: number }[] = BEATS.flatMap((b) => { const ws = b.text.split(" "); const d = (b.b - b.a - 0.3) / ws.length; return ws.map((w, i) => ({ w, s: b.a + i * d, e: b.a + (i + 1) * d })); });

// ---------------- helpers
const AK = 0.95, OBS = obitoScaleFor(AK);           // canon scale: Akainu 306 cm, Obito 182 cm
const flash = (g: G, col: string, a: number) => { if (a <= 0) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = Math.min(1, a); g.fillStyle = col; g.fillRect(0, 0, W, H); g.restore(); };
const shake = (g: G, amt: number, f: number) => g.translate(Math.sin(f * 2.1) * amt, Math.cos(f * 1.7) * amt);
const impactFrame = (g: G) => { const { c, g: lg } = layer("obiImpact"); lg.drawImage(g.canvas, 0, 0); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = "grayscale(1) contrast(9) invert(1)"; g.drawImage(c, 0, 0); g.filter = "none"; g.restore(); };
const label = (g: G, txt: string, x: number, y: number, k: number, col = "#f4ead6", size = 72) => {
  if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); g.font = `900 ${size}px 'Arial Black', Impact, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  g.lineWidth = size * 0.24; g.strokeStyle = "#ffffff"; g.strokeText(txt, 0, 0); g.lineWidth = size * 0.13; g.strokeStyle = "#140a0a"; g.strokeText(txt, 0, 0); g.fillStyle = col; g.fillText(txt, 0, 0); g.restore(); };
const bar = (g: G, x: number, y: number, w: number, k: number, name: string, col: string) => {
  g.save(); g.font = "900 34px 'Arial Black', sans-serif"; g.fillStyle = "#fff"; g.strokeStyle = "#140a0a"; g.lineWidth = 8; g.strokeText(name, x, y - 14); g.fillText(name, x, y - 14);
  g.fillStyle = "rgba(10,10,20,0.6)"; g.fillRect(x, y, w, 26); g.fillStyle = col; g.fillRect(x, y, w * k, 26); g.lineWidth = 4; g.strokeRect(x, y, w, 26); g.restore(); };
/** a big magma projectile (Great Eruption fist / hound head) travelling from a to b, u 0..1 */
const magmaShot = (g: G, ax: number, ay: number, bx: number, by: number, u: number, r: number, t: number, hound = false) => {
  if (u <= 0 || u > 1.2) return; const x = lerp(ax, bx, Math.min(1, u)), y = lerp(ay, by, Math.min(1, u)), rr = r * (0.6 + 0.4 * Math.min(1, u * 2));
  // trail
  for (let k = 6; k >= 1; k--) { const uu = Math.max(0, Math.min(1, u) - k * 0.05); const tx = lerp(ax, bx, uu), ty = lerp(ay, by, uu); g.save(); g.globalAlpha = 0.12 * (7 - k); glow(g, tx, ty, rr * 1.4, "#ffb040", 0.8); g.restore(); }
  const pts: [number, number][] = []; for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2; const bump = hound ? (Math.cos(a) > 0.3 ? 1.25 : 1) + (Math.abs(Math.sin(a * 3)) * 0.12) : 1 + 0.08 * Math.sin(a * 5 + t * 6); pts.push([x + Math.cos(a) * rr * bump, y + Math.sin(a) * rr * 0.85 * bump]); }
  magmaBlob(g, pts, t);
  if (hound) { // the hound's head: dark eye sockets and fangs on the leading edge
    g.save(); g.fillStyle = "#6a1a08"; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + rr * 0.35, y + s * rr * 0.28, rr * 0.14, rr * 0.08, 0, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = "#fff4c0"; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(x + rr * 0.8, y + k * rr * 0.12); g.lineTo(x + rr * 1.05, y + k * rr * 0.12 + rr * 0.05); g.lineTo(x + rr * 0.8, y + k * rr * 0.12 + rr * 0.1); g.fill(); } g.restore(); }
};
/** Obito phasing: draws him normally, then overlays a ripple distortion ring where something passes through */
const phaseRipple = (g: G, x: number, y: number, k: number, t: number) => { if (k <= 0) return; g.save(); for (let i = 0; i < 5; i++) { const r = 40 + i * 50 + ((t * 300) % 50); g.strokeStyle = `rgba(160,190,200,${0.5 * k * (1 - i / 5)})`; g.lineWidth = 6; g.beginPath(); g.ellipse(x, y, r, r * 0.4, 0, 0, Math.PI * 2); g.stroke(); } g.restore(); };
const fireball = (g: G, x: number, y: number, r: number, t: number, a: number) => {
  if (a <= 0) return; g.save(); g.globalAlpha = a; glow(g, x, y, r * 2.2, "#ff8a2a", 0.8);
  for (let k = 0; k < 30; k++) { const ang = rnd(k, 1) * Math.PI * 2, d = r * (0.2 + 0.8 * rnd(k, 2)), rr = r * (0.25 + 0.35 * rnd(k, 3)) * (0.9 + 0.1 * Math.sin(t * 10 + k)); const cx = x + Math.cos(ang) * d, cy = y + Math.sin(ang) * d;
    const gr = g.createRadialGradient(cx, cy, 0, cx, cy, rr); gr.addColorStop(0, "#fff6c0"); gr.addColorStop(0.5, "#ffa030"); gr.addColorStop(1, "rgba(220,60,20,0)"); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, rr, 0, Math.PI * 2); g.fill(); }
  g.restore(); };

// ---------------- camera + staging helpers
/** run draw() under a camera that zooms by z around world point (fx, fy) and places it at screen (sx, sy) */
const cam = (g: G, z: number, fx: number, fy: number, sx: number, sy: number, draw: () => void, rot = 0) => { g.save(); g.translate(sx, sy); g.rotate(rot); g.scale(z, z); g.translate(-fx, -fy); draw(); g.restore(); };
const tilted = (g: G, x: number, y: number, a: number, draw: () => void) => { g.save(); g.translate(x, y); g.rotate(a); g.translate(-x, -y); draw(); g.restore(); };
/** manga panel look: screentone dots + speed hatching + a thick white border */
const mangaPanel = (g: G, k: number) => { g.save(); g.globalAlpha = 0.35 * k; g.fillStyle = "#000"; for (let y = 0; y < H; y += 18) for (let x = (y / 18) % 2 ? 9 : 0; x < W; x += 18) { g.beginPath(); g.arc(x, y, 2.6, 0, Math.PI * 2); g.fill(); } g.restore();
  g.save(); g.strokeStyle = "#f6f2ea"; g.lineWidth = 36; g.strokeRect(18, 18, W - 36, H - 36); g.strokeStyle = "#140a0a"; g.lineWidth = 6; g.strokeRect(36, 36, W - 72, H - 72); g.restore(); };
const HQ = (g: G, T: number, damage = 0, dusk = 0) => hqScene(g, W, H, { t: T, shot: "plaza", damage, dusk });

// ---------------- shots
type Shot = { id: string; a: number; b: number; draw: (g: G, t: number, T: number, f: number) => void };
const SH: Shot[] = [
  { id: "arrive", a: 0, b: 4.6, draw: (g, t, T) => {
    if (t < 1.4) { hqScene(g, W, H, { t: T, shot: "wide", zoom: 1 + 0.25 * ease(t / 1.4) }); return; }
    if (t < 3.0) { // Obito un-spirals out of Kamui in the plaza (low angle)
      const tt = t - 1.4; cam(g, 1.15, 540, 1300, 540, 1260, () => { HQ(g, T); drawObito(g, 540, 1900, OBS * 1.6, { t: T, arms: "down" }); });
      kamuiWarp(g, 540, 1320, 620, 1 - ease(tt / 1.1), T, -1); kamuiEyeGlow(g, 540, 1900 - 990 * OBS * 1.6 * 1.15 * 0.88 + 40, 12, clamp(1 - tt / 1.3)); return; }
    // reverse: Akainu in the gate, low angle, fist igniting
    const tt = t - 3.0; cam(g, 1.0 + 0.08 * ease(tt / 1.6), 540, 1300, 540, 1300, () => { HQ(g, T); drawAkainu(g, 560, 2050, AK * 1.45, { t: T, magma: clamp((tt - 0.3) / 0.6), scowl: 1 }); });
  } },
  { id: "vs", a: 4.6, b: 6.0, draw: (g, t, T) => {
    const k = back(t / 0.25, 2.2);
    g.save(); g.beginPath(); g.moveTo(0, 0); g.lineTo(600, 0); g.lineTo(480, H); g.lineTo(0, H); g.closePath(); g.clip();
    g.fillStyle = "#2a2450"; g.fillRect(0, 0, W, H); for (let i = 0; i < 20; i++) { g.strokeStyle = "rgba(160,140,255,0.25)"; g.lineWidth = 8; g.beginPath(); g.arc(260, 760, 80 + i * 40 + (T * 80) % 40, 0, Math.PI * 2); g.stroke(); }
    drawObito(g, 300 - (1 - k) * 300, 2600, 2.6, { t: T }); g.restore();
    g.save(); g.beginPath(); g.moveTo(600, 0); g.lineTo(W, 0); g.lineTo(W, H); g.lineTo(480, H); g.closePath(); g.clip();
    g.fillStyle = "#4a1010"; g.fillRect(0, 0, W, H); glow(g, 840, 1300, 500, "#ff8a2a", 0.6); drawAkainu(g, 800 + (1 - k) * 300, 2500, 2.2, { t: T, magma: 1 }); g.restore();
    g.save(); g.strokeStyle = "#fff4c0"; g.lineWidth = 14; g.beginPath(); g.moveTo(600, 0); for (let i = 1; i <= 10; i++) g.lineTo(600 - 12 * i + (i % 2 ? 30 : -30), (H * i) / 10); g.stroke(); g.restore();
    label(g, "VS", 540, 960, back((t - 0.1) / 0.2, 2.6), "#ffd040", 200);
    label(g, "OBITO UCHIHA", 280, 300, k, "#c8b8ff", 58); label(g, "FLEET ADMIRAL", 800, 1560, k, "#ffb0a0", 52); label(g, "AKAINU", 800, 1640, k, "#ff6a4a", 72);
  } },
  { id: "obito", a: 6.0, b: 14.0, draw: (g, t, T) => {
    if (t < 1.6) { const z = 1 + 9 * Math.pow(ease(t / 1.6), 2.2);
      cam(g, z, 540, 760, 540, 760, () => { g.fillStyle = "#30285a"; g.fillRect(-W, -H, 3 * W, 3 * H); drawObito(g, 540, 760 + (990 - 96) * 3.2, 3.2, { t: T }); });
      kamuiEyeGlow(g, 540, 760, 20 * (1 + t * 2), clamp(t / 0.6));
      if (t > 1.3) { const strobe = Math.floor(t * 30) % 2; g.fillStyle = strobe ? "#c8101a" : "#000"; g.globalAlpha = clamp((t - 1.3) / 0.3); g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
      return; }
    if (t < 4.8) { const u = (t - 1.6) / 3.2; kamuiDimension(g, W, H, { t: T, camY: lerp(30, 14, ease(u)), camZ: lerp(-30, -6, ease(u)), pitch: lerp(0.65, 0.38, ease(u)), yaw: 0.2 * Math.sin(u * 2) });
      if (t < 1.75) { const strobe = Math.floor(t * 30) % 2; g.fillStyle = strobe ? "#c8101a" : "#000"; g.globalAlpha = 1 - (t - 1.6) / 0.15; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
      vignette(g, 0.5, "#000000"); return; }
    // three-quarter shot: a slab of rubble flung at him passes straight through
    cam(g, 1.25, 540, 1400, 540, 1300, () => { HQ(g, T); drawObito(g, 540, 1900, OBS * 1.7, { t: T, arms: "down" }); });
    const u = clamp((t - 5.0) / 0.9);
    if (u > 0 && u < 1) { const x = lerp(-150, 1230, u), y = 1180; g.save(); g.translate(x, y); g.rotate(u * 9); g.fillStyle = "#9aa0a0"; g.strokeStyle = "#1e1a1a"; g.lineWidth = 6; g.beginPath(); g.moveTo(-90, -40); g.lineTo(70, -60); g.lineTo(100, 36); g.lineTo(-60, 56); g.closePath(); g.fill(); g.stroke(); g.restore(); phaseRipple(g, 540, 1180, Math.sin(u * Math.PI), T); }
    const sk = clamp((t - 5.6) / 0.6); bar(g, 120, 360, 840, 0.98 * sk, "HAX", "#c84aff"); bar(g, 120, 470, 840, 0.86 * sk, "SPEED", "#4ac8ff"); bar(g, 120, 580, 840, 0.8 * sk, "DURABILITY", "#ffd040");
  } },
  { id: "akainu", a: 14.0, b: 21.5, draw: (g, t, T) => {
    if (t < 2.6) { const z = 1.3 + 0.35 * ease(t / 2.6); cam(g, z, 540, 1000, 540, 1100, () => { HQ(g, T); drawAkainu(g, 540, 2080, AK * 1.4, { t: T, magma: clamp((t - 0.6) / 0.8), punch: 0.35 * clamp((t - 1.2) / 0.8), punchSide: 1 }); }); return; }
    const k = t - 2.6, panel = Math.min(2, Math.floor(k / 1.6)), pk = (k % 1.6) / 1.6;
    const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#3a0804"); bg.addColorStop(1, "#c8501a"); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.fillStyle = "#0a0204";
    if (panel === 0) { // the punch through Ace (silhouettes): fist drives through, glow bursts out the back
      g.beginPath(); g.ellipse(640, 980, 150, 330, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(640, 600, 92, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.moveTo(60, 900); g.lineTo(lerp(200, 560, ease(pk * 2)), 900); g.lineTo(lerp(200, 560, ease(pk * 2)), 990); g.lineTo(60, 1020); g.fill();
      const pts: [number, number][] = []; for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2; pts.push([lerp(240, 660, ease(pk * 2)) + Math.cos(a) * 100, 950 + Math.sin(a) * 76]); } magmaBlob(g, pts, T);
      if (pk > 0.5) { glow(g, 800, 950, 240 * pk, "#fff0a0", 0.95); for (let i = 0; i < 12; i++) { const a = -0.6 + rnd(i, 1) * 1.2; g.strokeStyle = "#fff0a0"; g.lineWidth = 8; g.beginPath(); g.moveTo(780, 950); g.lineTo(780 + Math.cos(a) * 400 * pk, 950 + Math.sin(a) * 400 * pk); g.stroke(); } }
      label(g, "ACE · ONE PUNCH", 540, 1500, back((pk - 0.1) / 0.2, 2), "#ffd8a0", 56); }
    else if (panel === 1) { // Whitebeard's silhouette, the moustache, half the face glowing
      g.beginPath(); g.ellipse(540, 920, 320, 400, 0, 0, Math.PI * 2); g.fill(); g.save(); g.beginPath(); g.rect(540, 400, 400, 900); g.clip(); glow(g, 660, 800, 340, "#ffb040", 0.95 * pk); g.restore();
      g.strokeStyle = "#e8e0d0"; g.lineWidth = 34; g.lineCap = "round"; g.beginPath(); g.moveTo(420, 1020); g.quadraticCurveTo(260, 900, 300, 760); g.moveTo(660, 1020); g.quadraticCurveTo(820, 900, 780, 760); g.stroke();
      label(g, "WHITEBEARD", 540, 1500, back((pk - 0.1) / 0.2, 2), "#ffd8a0", 64); }
    else { g.fillStyle = "#c8401a"; g.fillRect(0, 0, 540, H); g.fillStyle = "#5ab8e8"; g.fillRect(540, 0, 540, H);
      for (let i = 0; i < 14; i++) { g.fillStyle = "rgba(255,200,80,0.5)"; g.beginPath(); g.arc(rnd(i, 1) * 540, rnd(i, 2) * 1200, 20 + 40 * rnd(i, 3), 0, Math.PI * 2); g.fill(); g.fillStyle = "rgba(230,250,255,0.6)"; g.beginPath(); g.moveTo(560 + rnd(i, 4) * 500, 200 + rnd(i, 5) * 1000); g.lineTo(590 + rnd(i, 4) * 500, 120 + rnd(i, 5) * 1000); g.lineTo(620 + rnd(i, 4) * 500, 200 + rnd(i, 5) * 1000); g.fill(); }
      g.fillStyle = "#0a0204"; g.beginPath(); g.moveTo(0, 1300); g.lineTo(300, 1000); g.lineTo(540, 1100); g.lineTo(800, 960); g.lineTo(W, 1250); g.lineTo(W, H); g.lineTo(0, H); g.fill();
      label(g, "10 DAYS vs AOKIJI", 540, 1500, back((pk - 0.1) / 0.2, 2), "#ffffff", 56); }
    mangaPanel(g, 1);
    if (k > 4.4) { const sk = clamp((k - 4.4) / 0.5); bar(g, 120, 360, 840, 0.95 * sk, "POWER", "#ff5a2a"); bar(g, 120, 470, 840, 0.9 * sk, "DURABILITY", "#ffd040"); }
  } },
  { id: "fight", a: 21.5, b: 22.6, draw: (g, t, T, f) => {
    g.save(); shake(g, 10 * (1 - t), f); cam(g, 1, 540, 960, 540, 960, () => { HQ(g, T); drawObito(g, 250, 1890, OBS * 1.3, { t: T, arms: "out" }); drawAkainu(g, 800, 1890, AK, { t: T, magma: 1 }); }, (1 - ease(t / 0.8)) * 0.35); g.restore();
    label(g, "FIGHT", 540, 760, back(t / 0.2, 2.6), "#ff4a3a", 190);
  } },
  { id: "eruption", a: 22.6, b: 27.6, draw: (g, t, T, f) => {
    if (t < 1.4) { // close on Akainu winding up, magma swelling
      const z = 1.7; cam(g, z, 760, 1150, 600, 1050, () => { HQ(g, T); drawAkainu(g, 860, 1890, AK, { t: T, magma: 1, punch: 0.25 * ease(t / 1.2), punchSide: -1 }); });
      glow(g, 300, 1100, 300 * ease(t), "#ffa040", 0.6); label(g, "GREAT ERUPTION", 540, 380, back((t - 0.4) / 0.25, 2.2), "#ffb040", 72); return; }
    const u = clamp((t - 1.4) / 1.2), hit = t > 2.7;
    g.save(); if (hit && t < 3.3) shake(g, 16, f);
    HQ(g, T, hit ? 0.5 : 0);
    drawAkainu(g, 860, 1890, AK, { t: T, magma: 1, punch: lerp(0.25, 1, ease((t - 1.4) / 0.25)) * clamp((4.2 - t) / 0.8), punchSide: -1 });
    drawObito(g, 240, 1890, OBS * 1.25, { t: T, arms: "down" });
    magmaShot(g, 640, 1270, -220, 1260, u, 210, T);
    phaseRipple(g, 240, 1500, u > 0.45 && u < 0.85 ? 1 : 0, T);
    if (hit) { steam(g, 60, 1300, 700, T, clamp((3.8 - t) / 1.2), "#ffb070", 14); debris(g, 40, 1300, clamp((t - 2.7) / 1.2), 20, 16, "#a8a8a8", 3); }
    g.restore();
    if (t > 1.4 && t < 2.6) speedLines(g, W, H, 640, 1270, 0.35, Math.floor(T * 20));
  } },
  { id: "fireball", a: 27.6, b: 32.6, draw: (g, t, T) => {
    if (t < 1.0) { cam(g, 1.9, 300, 1400, 540, 1150, () => { HQ(g, T, 0.5); drawObito(g, 300, 1890, OBS * 1.3, { t: T, arms: "sign" }); }); label(g, "GREAT FIREBALL", 540, 380, back((t - 0.3) / 0.25, 2.2), "#ff8a2a", 72); return; }
    HQ(g, T, 0.5);
    const walk = clamp((t - 2.4) / 2.0);
    drawAkainu(g, lerp(860, 660, walk), 1890, AK, { t: T, magma: 1, glow: 1 });
    drawObito(g, 240, 1890, OBS * 1.25, { t: T, arms: "out" });
    fireball(g, lerp(380, 700, ease((t - 1.0) / 0.7)), 1300, 300 * clamp((t - 1.0) / 0.4) * (1 - clamp((t - 3.8) / 1.0)), T, 1);
    label(g, "MAGMA > FIRE", 540, 380, back((t - 2.4) / 0.25, 2.2), "#ffd040", 72);
  } },
  { id: "meteor", a: 32.6, b: 38.2, draw: (g, t, T) => {
    const back2 = t > 3.4;
    cam(g, 1, 540, 960, 540, 960, () => {
      HQ(g, T, 0.6);
      drawAkainu(g, 840, 1890, AK, { t: T, magma: 1, punch: back2 ? 0 : 2 * ease(t / 0.5) * clamp((2.0 - t) / 0.6), punchSide: -1 });
      drawObito(g, 240, 1890, OBS * 1.25, { t: T, arms: "out" });
      for (let k = 0; k < 10; k++) { const t0 = 0.8 + k * 0.14, u = clamp((t - t0) / 0.9); if (u <= 0) continue;
        const tx = 120 + rnd(k, 1) * 500, ty = 1200 + rnd(k, 2) * 300, sx = tx + 200, sy = -200;
        if (back2) { const uu = clamp((t - 3.4 - k * 0.06) / 0.6); if (uu > 0 && uu < 1) magmaShot(g, tx, ty - 200, 840, 1300, uu, 46, T); }
        else if (u < 0.75) magmaShot(g, sx, sy, tx, ty - 200, u / 0.75, 46, T);
        if (!back2 && u >= 0.75 && u < 1) kamuiWarp(g, tx, ty - 200, 120, 1 - (u - 0.75) / 0.25, T, 1); }
      if (t > 4.0) steam(g, 840, 1300, 500, T, 0.8 * clamp((5.4 - t) / 1), "#ffc080", 12);
    }, 0);
    label(g, "METEOR VOLCANO", 540, 380, back((t - 0.5) / 0.25, 2.2) * clamp((3.2 - t) / 0.3), "#ffb040", 70);
  } },
  { id: "weakness", a: 38.2, b: 44.0, draw: (g, t, T, f) => {
    const slow = t > 1.6 && t < 3.8, hit = t >= 3.8, fly = clamp((t - 3.8) / 0.9);
    const z = slow ? 1.35 : 1;
    HQ(g, T, 0.7);
    g.save(); if (hit && t < 4.6) shake(g, 26 * (1 - (t - 3.8) / 0.8), f);
    cam(g, z, 480, 1350, 540, 1250, () => {
      HQ(g, T, 0.7);
      if (slow) { g.fillStyle = "rgba(40,60,90,0.35)"; g.fillRect(-W, -H, 3 * W, 3 * H); }
      drawAkainu(g, 640, 1890, AK, { t: T, magma: 1, punch: clamp((t - 3.1) / 0.6), punchSide: -1 });
      const solid = clamp((t - 1.6) / 1.4), ox = hit ? lerp(300, -380, ease(fly)) : 300, oy = hit ? 1890 - Math.sin(fly * Math.PI) * 300 : 1890;
      g.save(); g.globalAlpha = hit ? 1 : 0.35 + 0.65 * solid; tilted(g, ox, oy - 300, hit ? -fly * 1.2 : 0, () => drawObito(g, ox, oy, OBS * 1.25, { t: T, arms: "out", crack: hit ? 0.6 : 0 })); g.restore();
    });
    g.restore();
    if (t >= 3.8 && t < 3.9) impactFrame(g);
    if (slow) label(g, "SOLID = HITTABLE", 540, 380, back((t - 1.8) / 0.25, 2.2), "#ffd040", 64);
  } },
  { id: "down", a: 44.0, b: 46.0, draw: (g, t, T) => {
    cam(g, 1.2, 540, 1500, 540, 1400, () => { HQ(g, T, 0.8); });
    g.fillStyle = "rgba(10,10,20,0.4)"; g.fillRect(0, 0, W, H);
    tilted(g, 540, 2000, 0.12, () => drawObito(g, 540, 2500, 2.3, { t: T, masked: t < 1.0, crack: 1, arms: "down", mouth: 0.6, blink: t > 1.4 ? 1 : 0 }));
    steam(g, 540, 1500, 800, T, 0.5, "#b8b0a8", 10);
    if (t > 0.9 && t < 1.3) { const u = (t - 0.9) / 0.4; g.save(); g.translate(380 - 200 * u, 700 + 900 * u * u); g.rotate(u * 3); g.fillStyle = "#f6f4f0"; g.beginPath(); g.ellipse(0, 0, 60, 90, 0, -Math.PI / 2, Math.PI / 2); g.fill(); g.lineWidth = 5; g.strokeStyle = "#140a0a"; g.stroke(); g.restore(); }
  } },
  { id: "awaken", a: 46.0, b: 50.0, draw: (g, t, T, f) => {
    const k = ease(t / 3.0);
    g.save(); shake(g, 6 * k, f);
    cam(g, 1.1 + 0.15 * k, 540, 1300, 540, 1250, () => {
      HQ(g, T, 0.8, 1); g.fillStyle = `rgba(30,10,60,${0.5 * k})`; g.fillRect(-W, -H, 3 * W, 3 * H);
      for (let i = 0; i < 40; i++) { const a = rnd(i, 1) * Math.PI * 2 + T * (1 + rnd(i, 2)), r = 200 + 500 * rnd(i, 3); g.strokeStyle = `rgba(200,170,255,${0.4 * k})`; g.lineWidth = 6; g.beginPath(); g.arc(540, 1200, r, a, a + 0.8); g.stroke(); }
      if (t < 2.2) drawObito(g, 540, 1890, OBS * 1.6, { t: T, masked: false, arms: "down", blink: t < 1.2 ? 1 : 0 });
      else drawSixPaths(g, 540, 1890, OBS * 1.6, { t: T, orbs: Math.floor(clamp((t - 2.4) / 1.2) * 6.99), aura: k });
    });
    g.restore(); if (t > 2.1 && t < 2.3) flash(g, "#ffffff", 1);
  } },
  { id: "sixpaths", a: 50.0, b: 53.4, draw: (g, t, T) => {
    // low hero angle, slow push up the body
    const z = 1.9 + 0.35 * ease(t / 3.4); cam(g, z, 540, lerp(1500, 1100, ease(t / 3.4)), 540, 1100, () => { HQ(g, T, 0.8, 1); g.fillStyle = "rgba(30,10,60,0.4)"; g.fillRect(-W, -H, 3 * W, 3 * H); drawSixPaths(g, 540, 1890, OBS * 1.6, { t: T, float: 1, aura: 0.8 }); });
    label(g, "SIX PATHS OBITO", 540, 330, back((t - 0.3) / 0.25, 2.2), "#e8e0ff", 76);
  } },
  { id: "laststand", a: 53.4, b: 58.6, draw: (g, t, T) => {
    HQ(g, T, 0.9, 1);
    const atk = [[0.4, true, 110], [2.0, false, 200], [3.4, false, 300]] as [number, boolean, number][];
    const active = atk.filter(([t0]) => t > t0 - 0.3 && t < t0 + 0.9).length > 0;
    drawAkainu(g, 860, 1890, AK, { t: T, magma: 1, punch: active ? 1 : 0.2, punchSide: -1 });
    const shieldUp = Math.max(...atk.map(([t0]) => clamp((t - t0 - 0.35) / 0.2) * clamp((t0 + 1.5 - t) / 0.3)));
    const orbPos: [number, number][] = []; const HOME: [number, number][] = [[230, 96], [370, 96], [132, 180], [468, 180], [92, 300], [508, 300]];
    for (let k = 0; k < 6; k++) { const wall: [number, number] = [520, 200 + k * 90]; orbPos.push([lerp(HOME[k][0], wall[0], shieldUp), lerp(HOME[k][1], wall[1], shieldUp)]); }
    drawSixPaths(g, 240, 1890, OBS * 1.3, { t: T, orbPos, aura: 0.5 });
    if (shieldUp > 0.5) { const sx = 240 + (520 - 300) * OBS * 1.3, sy = 1890 - (990 - 425) * OBS * 1.3; g.save(); g.fillStyle = `rgba(8,6,10,${0.85 * shieldUp})`; g.beginPath(); g.ellipse(sx, sy, 60, 270, 0, 0, Math.PI * 2); g.fill(); g.restore(); }
    for (const [t0, hound, r] of atk) { const u = clamp((t - t0) / 0.6); if (u > 0 && u < 1) magmaShot(g, 760, 1380, 460, 1380, u, r * 0.6, T, hound); if (t > t0 + 0.6 && t < t0 + 1.6) steam(g, 470, 1380, 400, T, 0.7, "#ffc080", 10); }
    if (t > 3.4 && t < 4.4) { g.fillStyle = `rgba(255,140,40,${0.3 * Math.sin((t - 3.4) * Math.PI)})`; g.fillRect(0, 1500, W, 420); }
    const names = ["HOUND BLAZE", "GREAT ERUPTION", "MAGMA FLOOD"]; atk.forEach(([t0], i) => label(g, names[i], 540, 380, back((t - t0) / 0.2, 2.2) * clamp((t0 + 1.3 - t) / 0.3), "#ffb040", 66));
  } },
  { id: "finish", a: 58.6, b: 61.6, draw: (g, t, T, f) => {
    if (t < 1.0) { // close: one orb stretches into the staff
      cam(g, 2.0, 280, 1500, 540, 1150, () => { HQ(g, T, 1, 1); drawSixPaths(g, 240, 1890, OBS * 1.3, { t: T, staff: t > 0.7 }); });
      if (t < 0.7) { const k = t / 0.7; tsb(g, 540, 900, 60 * (1 - k) + 10); g.save(); g.fillStyle = "#08060a"; g.fillRect(530, 900 - 400 * k, 20, 800 * k); g.restore(); } return; }
    g.save(); if (t > 1.5 && t < 2.2) shake(g, 24, f);
    HQ(g, T, 1, 1);
    const swing = clamp((t - 1.3) / 0.25);
    tilted(g, 850, 1890, -0.35 * swing, () => drawSixPaths(g, 850, 1890, OBS * 1.3, { t: T }));
    drawAkainu(g, 500, 1890 + clamp((t - 1.6) / 0.4) * 60, AK, { t: T, magma: 1 - clamp((t - 1.6) / 0.6), scowl: 1, mouth: t > 1.6 ? 0.6 : 0 });
    g.restore();
    if (t > 1.5 && t < 1.62) flash(g, "#ffffff", 1); if (t > 1.62 && t < 1.7) impactFrame(g);
    if (t > 1.5) { const u = clamp((t - 1.5) / 0.8); g.strokeStyle = `rgba(255,255,255,${1 - u})`; g.lineWidth = 40 * (1 - u); g.beginPath(); g.arc(640, 1300, 100 + 900 * u, 0, Math.PI * 2); g.stroke(); }
  } },
  { id: "aura", a: 61.6, b: 66.0, draw: (g, t, T) => {
    // low angle tracking back as he walks toward camera; Akainu kneels in steam behind
    const walk = ease(t / 4.4);
    cam(g, 1.0 + 0.2 * walk, 540, 1400, 540, 1350, () => { HQ(g, T, 1, 1); g.fillStyle = "rgba(30,10,40,0.35)"; g.fillRect(-W, -H, 3 * W, 3 * H);
      drawAkainu(g, 760, 1560, AK * 0.6, { t: T, magma: 0, scowl: 1 }); steam(g, 760, 1300, 400, T, 0.6, "#d8c8c0", 10); });
    drawSixPaths(g, 440, lerp(1720, 2350, walk), OBS * lerp(1.4, 2.5, walk), { t: T, aura: 0.6 });
    label(g, "WINNER: OBITO", 540, 360, back((t - 2.6) / 0.3, 2.2), "#e8e0ff", 86);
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
