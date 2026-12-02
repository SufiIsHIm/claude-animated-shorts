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

// ---------------- shots
type Shot = { id: string; a: number; b: number; draw: (g: G, t: number, T: number, f: number) => void };
const SH: Shot[] = [
  { id: "arrive", a: 0, b: 4.6, draw: (g, t, T) => {
    if (t < 1.4) { hqScene(g, W, H, { t: T, shot: "wide", zoom: 1 + 0.15 * ease(t / 1.4) }); return; }
    hqScene(g, W, H, { t: T, shot: "plaza" });
    const tt = t - 1.4, out = ease(tt / 1.0);
    // Akainu in the gate (far, small, glowing fist)
    drawAkainu(g, 540, 1360, AK * 0.55, { t: T, magma: clamp((tt - 1.6) / 0.5), scowl: 1 });
    // Obito un-spirals out of a Kamui swirl in the foreground
    if (out > 0.02) drawObito(g, 300, 1880, OBS * 1.5, { t: T, arms: "down" });
    if (tt < 1.4) kamuiWarp(g, 300, 1500, 520, 1 - ease(tt / 1.2), T, -1);
    kamuiEyeGlow(g, 300, 1880 - 990 * OBS * 1.5 * 0.9, 10, clamp(1 - tt / 1.2));
  } },
  { id: "vs", a: 4.6, b: 6.0, draw: (g, t, T, f) => {
    const k = back(t / 0.25, 2.2);
    g.save(); g.beginPath(); g.moveTo(0, 0); g.lineTo(600, 0); g.lineTo(480, H); g.lineTo(0, H); g.closePath(); g.clip();
    g.fillStyle = "#2a2450"; g.fillRect(0, 0, W, H); drawObito(g, 300 - (1 - k) * 300, 2600, 2.6, { t: T }); g.restore();
    g.save(); g.beginPath(); g.moveTo(600, 0); g.lineTo(W, 0); g.lineTo(W, H); g.lineTo(480, H); g.closePath(); g.clip();
    g.fillStyle = "#4a1010"; g.fillRect(0, 0, W, H); drawAkainu(g, 800 + (1 - k) * 300, 2500, 2.2, { t: T, magma: 1 }); g.restore();
    g.save(); g.strokeStyle = "#fff4c0"; g.lineWidth = 14; g.beginPath(); g.moveTo(600, 0); for (let i = 1; i <= 10; i++) g.lineTo(600 - 12 * i + (i % 2 ? 30 : -30), (H * i) / 10); g.stroke(); g.restore();
    label(g, "VS", 540, 960, back((t - 0.1) / 0.2, 2.6), "#ffd040", 200);
    label(g, "OBITO UCHIHA", 280, 300, k, "#c8b8ff", 58); label(g, "FLEET ADMIRAL", 800, 1560, k, "#ffb0a0", 52); label(g, "AKAINU", 800, 1640, k, "#ff6a4a", 72);
    void f;
  } },
  { id: "obito", a: 6.0, b: 14.0, draw: (g, t, T) => {
    if (t < 1.6) { // push into the mask eye-hole
      const z = 1 + 9 * Math.pow(ease(t / 1.6), 2.2); g.save(); g.translate(540, 760); g.scale(z, z); g.translate(-540, -760);
      g.fillStyle = "#30285a"; g.fillRect(0, 0, W, H); drawObito(g, 540, 760 + (990 - 96) * 3.2, 3.2, { t: T }); g.restore();
      kamuiEyeGlow(g, 540, 760, 20 * (1 + t * 2), clamp(t / 0.6));
      if (t > 1.3) { const strobe = Math.floor(t * 30) % 2; g.fillStyle = strobe ? "#c8101a" : "#000"; g.globalAlpha = clamp((t - 1.3) / 0.3); g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
      return; }
    if (t < 4.8) { // inside the Kamui dimension
      const u = (t - 1.6) / 3.2; kamuiDimension(g, W, H, { t: T, camY: lerp(30, 14, ease(u)), camZ: lerp(-30, -6, ease(u)), pitch: lerp(0.65, 0.38, ease(u)) });
      if (t < 1.75) { const strobe = Math.floor(t * 30) % 2; g.fillStyle = strobe ? "#c8101a" : "#000"; g.globalAlpha = 1 - (t - 1.6) / 0.15; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
      vignette(g, 0.5, "#000000"); return; }
    // rubble passes through him + stats
    hqScene(g, W, H, { t: T, shot: "plaza" });
    const u = clamp((t - 5.0) / 0.9); drawObito(g, 540, 1860, OBS * 1.7, { t: T, arms: "down" });
    if (u > 0 && u < 1) { const x = lerp(-100, 1180, u), y = 1180; g.save(); g.translate(x, y); g.rotate(u * 9); g.fillStyle = "#9aa0a0"; g.strokeStyle = "#1e1a1a"; g.lineWidth = 5; g.beginPath(); g.moveTo(-60, -30); g.lineTo(50, -44); g.lineTo(70, 26); g.lineTo(-40, 40); g.closePath(); g.fill(); g.stroke(); g.restore();
      phaseRipple(g, 540, 1180, Math.sin(u * Math.PI), T); }
    const sk = clamp((t - 5.6) / 0.6); bar(g, 120, 360, 840, 0.98 * sk, "HAX", "#c84aff"); bar(g, 120, 470, 840, 0.86 * sk, "SPEED", "#4ac8ff"); bar(g, 120, 580, 840, 0.8 * sk, "DURABILITY", "#ffd040");
  } },
  { id: "akainu", a: 14.0, b: 21.5, draw: (g, t, T) => {
    if (t < 2.6) { hqScene(g, W, H, { t: T, shot: "plaza" }); const z = 1.6 + 0.3 * ease(t / 2.6); drawAkainu(g, 540, 1700 + 900 * z * 0.4, AK * z, { t: T, magma: clamp((t - 0.6) / 0.8) }); return; }
    // flashback silhouettes on a magma wash
    const k = t - 2.6, panel = Math.min(2, Math.floor(k / 1.6)), pk = (k % 1.6) / 1.6;
    const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#3a0804"); bg.addColorStop(1, "#c8501a"); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.fillStyle = "#0a0204";
    if (panel === 0) { // punch through a silhouette
      g.beginPath(); g.ellipse(620, 900, 150, 320, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(620, 520, 90, 0, Math.PI * 2); g.fill();
      const pts: [number, number][] = []; for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2; pts.push([lerp(200, 640, ease(pk * 2)) + Math.cos(a) * 90, 920 + Math.sin(a) * 70]); } magmaBlob(g, pts, T);
      if (pk > 0.5) { glow(g, 640, 920, 160, "#fff0a0", 0.9); } label(g, "ACE · ONE PUNCH", 540, 1500, back((pk - 0.1) / 0.2, 2), "#ffd8a0", 56); }
    else if (panel === 1) { // half of a giant face glowing
      g.beginPath(); g.ellipse(540, 900, 300, 380, 0, 0, Math.PI * 2); g.fill(); g.save(); g.beginPath(); g.rect(540, 400, 400, 900); g.clip(); glow(g, 640, 800, 320, "#ffb040", 0.9 * pk); g.restore();
      g.strokeStyle = "#e8e0d0"; g.lineWidth = 30; g.beginPath(); g.moveTo(340, 640); g.quadraticCurveTo(220, 520, 260, 420); g.moveTo(740, 640); g.quadraticCurveTo(860, 520, 820, 420); g.stroke();
      label(g, "WHITEBEARD", 540, 1500, back((pk - 0.1) / 0.2, 2), "#ffd8a0", 64); }
    else { // Punk Hazard: fire half / ice half
      g.fillStyle = "#c8401a"; g.fillRect(0, 0, 540, H); g.fillStyle = "#5ab8e8"; g.fillRect(540, 0, 540, H);
      g.fillStyle = "#0a0204"; g.beginPath(); g.moveTo(0, 1300); g.lineTo(300, 1000); g.lineTo(540, 1100); g.lineTo(800, 960); g.lineTo(W, 1250); g.lineTo(W, H); g.lineTo(0, H); g.fill();
      label(g, "10 DAYS vs AOKIJI", 540, 1500, back((pk - 0.1) / 0.2, 2), "#ffffff", 56); }
    if (k > 4.4) { const sk = clamp((k - 4.4) / 0.5); bar(g, 120, 360, 840, 0.95 * sk, "POWER", "#ff5a2a"); bar(g, 120, 470, 840, 0.9 * sk, "DURABILITY", "#ffd040"); }
  } },
  { id: "fight", a: 21.5, b: 22.6, draw: (g, t, T, f) => {
    g.save(); shake(g, 10 * (1 - t), f); g.translate(540, 960); g.rotate((1 - ease(t / 0.8)) * 0.4); g.translate(-540, -960); hqScene(g, W, H, { t: T, shot: "plaza" });
    drawObito(g, 260, 1880, OBS * 1.3, { t: T }); drawAkainu(g, 800, 1880, AK * 1.0, { t: T, magma: 1 }); g.restore();
    label(g, "FIGHT", 540, 760, back(t / 0.2, 2.6), "#ff4a3a", 190);
  } },
  { id: "eruption", a: 22.6, b: 27.6, draw: (g, t, T, f) => {
    const u = clamp((t - 1.4) / 1.2), hit = t > 2.7;
    g.save(); if (hit && t < 3.3) shake(g, 16, f);
    hqScene(g, W, H, { t: T, shot: "plaza", damage: hit ? 0.5 : 0 });
    drawAkainu(g, 860, 1880, AK, { t: T, magma: 1 });
    drawObito(g, 240, 1880, OBS * 1.25, { t: T });
    magmaShot(g, 760, 1380, -200, 1260, u, 200, T);
    phaseRipple(g, 240, 1500, u > 0.45 && u < 0.85 ? 1 : 0, T);
    if (hit) { steam(g, 60, 1300, 700, T, clamp((3.8 - t) / 1.2), "#ffb070", 14); debris(g, 40, 1300, clamp((t - 2.7) / 1.2), 20, 16, "#a8a8a8", 3); }
    g.restore();
    if (t > 1.4 && t < 2.6) speedLines(g, W, H, 760, 1380, 0.35, Math.floor(T * 20));
    label(g, "GREAT ERUPTION", 540, 380, back((t - 0.6) / 0.25, 2.2) * clamp((4.4 - t) / 0.3), "#ffb040", 70);
  } },
  { id: "fireball", a: 27.6, b: 32.6, draw: (g, t, T) => {
    hqScene(g, W, H, { t: T, shot: "plaza", damage: 0.5 });
    const walk = clamp((t - 2.4) / 2.0);
    drawAkainu(g, lerp(840, 640, walk), 1880, AK, { t: T, magma: 1 + 0.3 * walk, glow: 1 });
    drawObito(g, 240, 1880, OBS * 1.25, { t: T, arms: t < 0.8 ? "down" : "out" });
    fireball(g, lerp(380, 700, ease((t - 0.8) / 0.7)), 1300, 260 * clamp((t - 0.8) / 0.4) * (1 - clamp((t - 3.6) / 1.0)), T, 1);
    label(g, "GREAT FIREBALL", 540, 380, back((t - 0.7) / 0.25, 2.2) * clamp((3.0 - t) / 0.3), "#ff8a2a", 70);
    label(g, "MAGMA > FIRE", 540, 520, back((t - 2.4) / 0.25, 2.2), "#ffd040", 70);
  } },
  { id: "meteor", a: 32.6, b: 38.2, draw: (g, t, T, f) => {
    hqScene(g, W, H, { t: T, shot: "plaza", damage: 0.6 });
    drawAkainu(g, 840, 1880, AK, { t: T, magma: 1 }); drawObito(g, 240, 1880, OBS * 1.25, { t: T, arms: "out" });
    const back2 = t > 3.4;
    for (let k = 0; k < 10; k++) { const t0 = 0.8 + k * 0.14, u = clamp((t - t0) / 0.9); if (u <= 0) continue;
      const tx = 120 + rnd(k, 1) * 500, ty = 1200 + rnd(k, 2) * 300, sx = tx + 200, sy = -200;
      if (u < 0.75 || back2) { const uu = back2 ? clamp((t - 3.4 - k * 0.06) / 0.6) : u / 0.75; if (back2) { if (uu > 0 && uu < 1) magmaShot(g, tx, ty - 200, 840, 1300, uu, 46, T); }
        else magmaShot(g, sx, sy, tx, ty - 200, uu, 46, T); }
      if (!back2 && u >= 0.75 && u < 1) kamuiWarp(g, tx, ty - 200, 120, 1 - (u - 0.75) / 0.25, T, 1); }
    if (t > 4.0 && t < 4.6) { g.save(); shake(g, 8, f); g.restore(); steam(g, 840, 1300, 500, T, 0.8, "#ffc080", 12); }
    label(g, "METEOR VOLCANO", 540, 380, back((t - 0.5) / 0.25, 2.2) * clamp((3.2 - t) / 0.3), "#ffb040", 70);
  } },
  { id: "weakness", a: 38.2, b: 44.0, draw: (g, t, T, f) => {
    const slow = t > 1.6 && t < 3.8, hit = t >= 3.8, fly = clamp((t - 3.8) / 0.9);
    g.save(); if (hit && t < 4.6) shake(g, 26 * (1 - (t - 3.8) / 0.8), f);
    hqScene(g, W, H, { t: T, shot: "plaza", damage: 0.7 });
    if (slow) { g.fillStyle = "rgba(40,60,90,0.35)"; g.fillRect(0, 0, W, H); }
    drawAkainu(g, 640, 1880, AK, { t: T, magma: 1 });
    // Obito materialises behind-left of Akainu (ghost → solid), then is blasted away
    const solid = clamp((t - 1.6) / 1.4), ox = hit ? lerp(330, -300, ease(fly)) : 330, oy = hit ? 1880 - Math.sin(fly * Math.PI) * 300 : 1880;
    g.save(); g.globalAlpha = hit ? 1 : 0.35 + 0.65 * solid; drawObito(g, ox, oy, OBS * 1.25, { t: T, arms: "out", crack: hit ? 0.6 : 0 }); g.restore();
    if (t > 3.2) magmaShot(g, 760, 1380, 340, 1360, clamp((t - 3.2) / 0.6), 120, T);
    g.restore();
    if (t >= 3.8 && t < 3.9) impactFrame(g);
    if (slow) label(g, "SOLID = HITTABLE", 540, 380, back((t - 1.8) / 0.25, 2.2), "#ffd040", 64);
  } },
  { id: "down", a: 44.0, b: 46.0, draw: (g, t, T) => {
    hqScene(g, W, H, { t: T, shot: "plaza", damage: 0.8 }); g.fillStyle = "rgba(10,10,20,0.35)"; g.fillRect(0, 0, W, H);
    drawObito(g, 540, 2400, 2.2, { t: T, masked: t < 1.0, crack: 1, arms: "down", mouth: 0.6 });
    steam(g, 540, 1500, 800, T, 0.5, "#b8b0a8", 10);
  } },
  { id: "awaken", a: 46.0, b: 50.0, draw: (g, t, T, f) => {
    const k = ease(t / 3.0);
    g.save(); shake(g, 6 * k, f); hqScene(g, W, H, { t: T, shot: "plaza", damage: 0.8, dusk: 1 });
    g.fillStyle = `rgba(30,10,60,${0.5 * k})`; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 40; i++) { const a = rnd(i, 1) * Math.PI * 2 + T * (1 + rnd(i, 2)), r = 200 + 500 * rnd(i, 3); g.strokeStyle = `rgba(200,170,255,${0.4 * k})`; g.lineWidth = 6; g.beginPath(); g.arc(540, 1200, r, a, a + 0.8); g.stroke(); }
    if (t < 2.2) drawObito(g, 540, 1880, OBS * 1.6, { t: T, masked: false, arms: "down", blink: t < 1.2 ? 1 : 0 });
    else drawSixPaths(g, 540, 1880, OBS * 1.6, { t: T, orbs: Math.floor(clamp((t - 2.4) / 1.2) * 6.99), aura: k });
    g.restore(); if (t > 2.1 && t < 2.3) flash(g, "#ffffff", 1);
  } },
  { id: "sixpaths", a: 50.0, b: 53.4, draw: (g, t, T) => {
    hqScene(g, W, H, { t: T, shot: "plaza", damage: 0.8, dusk: 1 }); g.fillStyle = "rgba(30,10,60,0.4)"; g.fillRect(0, 0, W, H);
    const z = 1.9 + 0.3 * ease(t / 3.4); drawSixPaths(g, 540, 1880 + 700 * (z - 1.9), OBS * z, { t: T, float: 1, aura: 0.8 });
    label(g, "SIX PATHS OBITO", 540, 330, back((t - 0.3) / 0.25, 2.2), "#e8e0ff", 76);
  } },
  { id: "laststand", a: 53.4, b: 58.6, draw: (g, t, T, f) => {
    hqScene(g, W, H, { t: T, shot: "plaza", damage: 0.9, dusk: 1 });
    drawAkainu(g, 860, 1880, AK, { t: T, magma: 1 });
    // three attacks, each stopped by an orb shield that spreads in front of Obito
    const atk = [[0.4, true, 110], [2.0, false, 200], [3.4, false, 300]] as [number, boolean, number][];
    const shieldUp = Math.max(...atk.map(([t0]) => clamp((t - t0 - 0.5) / 0.25) * clamp((t0 + 1.5 - t) / 0.3)));
    const orbPos: [number, number][] = [];
    for (let k = 0; k < 6; k++) { const home: [number, number] = [[230, 96], [370, 96], [132, 180], [468, 180], [92, 300], [508, 300]][k] as [number, number]; const wall: [number, number] = [470, 240 + k * 70]; orbPos.push([lerp(home[0], wall[0], shieldUp), lerp(home[1], wall[1], shieldUp)]); }
    drawSixPaths(g, 240, 1880, OBS * 1.3, { t: T, orbPos, aura: 0.5 });
    if (shieldUp > 0.5) { g.save(); g.fillStyle = `rgba(8,6,10,${0.85 * shieldUp})`; g.beginPath(); g.ellipse(240 + (470 - 300) * OBS * 1.3, 1880 - (990 - 400) * OBS * 1.3, 70, 260, 0, 0, Math.PI * 2); g.fill(); g.restore(); }
    for (const [t0, hound, r] of atk) { const u = clamp((t - t0) / 0.6); if (u > 0 && u < 1) magmaShot(g, 760, 1380, 420, 1380, u, r * 0.6, T, hound); if (t > t0 + 0.6 && t < t0 + 1.6) steam(g, 430, 1380, 400, T, 0.7, "#ffc080", 10); }
    if (t > 3.4 && t < 4.4) { g.fillStyle = `rgba(255,140,40,${0.3 * Math.sin((t - 3.4) * Math.PI)})`; g.fillRect(0, 1500, W, 420); }
    const names = ["HOUND BLAZE", "GREAT ERUPTION", "MAGMA FLOOD"]; atk.forEach(([t0], i) => label(g, names[i], 540, 380, back((t - t0) / 0.2, 2.2) * clamp((t0 + 1.3 - t) / 0.3), "#ffb040", 66));
    void f;
  } },
  { id: "finish", a: 58.6, b: 61.6, draw: (g, t, T, f) => {
    g.save(); if (t > 1.5 && t < 2.2) shake(g, 24, f);
    hqScene(g, W, H, { t: T, shot: "plaza", damage: 1, dusk: 1 });
    if (t < 1.0) { drawAkainu(g, 860, 1880, AK, { t: T, magma: 1 }); drawSixPaths(g, 240, 1880, OBS * 1.3, { t: T, staff: t > 0.6 }); if (t < 0.6) { const k = t / 0.6; tsb(g, 300, 1280 - k * 120, 36); staff(g, 300 - 60 * k, 1100, 300 - 60 * k, 1100 + 400 * k, k); } }
    else { drawSixPaths(g, 920, 1880, OBS * 1.3, { t: T }); drawAkainu(g, 620, 1880 + clamp((t - 1.6) / 0.4) * 60, AK, { t: T, magma: 1 - clamp((t - 1.6) / 0.6), scowl: 1, mouth: t > 1.6 ? 0.6 : 0 }); }
    g.restore();
    if (t > 1.5 && t < 1.62) flash(g, "#ffffff", 1); if (t > 1.62 && t < 1.7) impactFrame(g);
    if (t > 1.5) { const u = clamp((t - 1.5) / 0.8); g.strokeStyle = `rgba(255,255,255,${1 - u})`; g.lineWidth = 40 * (1 - u); g.beginPath(); g.arc(640, 1300, 100 + 900 * u, 0, Math.PI * 2); g.stroke(); }
  } },
  { id: "aura", a: 61.6, b: 66.0, draw: (g, t, T) => {
    hqScene(g, W, H, { t: T, shot: "plaza", damage: 1, dusk: 1 }); g.fillStyle = "rgba(30,10,40,0.35)"; g.fillRect(0, 0, W, H);
    drawAkainu(g, 760, 1500, AK * 0.6, { t: T, magma: 0, scowl: 1 }); steam(g, 760, 1300, 400, T, 0.6, "#d8c8c0", 10);
    const walk = ease(t / 4.4), s = OBS * lerp(1.4, 2.4, walk); drawSixPaths(g, 440, lerp(1700, 2300, walk), s, { t: T, aura: 0.6, float: 0 });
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
