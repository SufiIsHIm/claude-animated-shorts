// Video 2: "What if YOU entered the Steel Ball Run?" — every shot timed to videos/sbr-you-entered/voice/words_locked.json
import React, { useEffect, useRef } from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { Pen, drawChar, drawSteelBall, FACES, Who } from "./chars";
import type { Arms } from "./chars";
import { jojoTL } from "./jojoface";
import { drawHorse, HorseKind } from "./horse";
import * as M from "./motion";
import { G, W, H, vgrad, glow, rays, vignette, motes, sparkle, rgba, mix, lerp, clamp, ease, back, rnd, layer, grain, bokeh, blurred } from "./paint";
import WORDS from "./sbr_words.json";
import CUES from "./sbr_cues.json";

const FPS = 30;
type Word = { w: string; s: number; e: number };
const WS = WORDS as Word[];

// ---------------- character placement with JoJo face timelines + sticker halo + contact shadow ----------------
let CUR_T = 0;
type Extra = { sit?: number; hybrid?: number; flat?: boolean; noShadow?: boolean; clipY?: number; halo?: number };
const put = (g: G, who: Who, x: number, y: number, s: number, faces: [number, string][], arms: Arms, ex: Extra = {}) => {
  const fp = jojoTL(CUR_T, faces, 0.16, x * 0.01);
  const br = ex.flat ? 0 : Math.sin(CUR_T * 2.6 + x * 0.013) * 3 * s;
  const draw = (lg: G) => { lg.save(); lg.translate(x, y + br); lg.scale(s, 1 * s + 0.004 * Math.sin(CUR_T * 2.6 + x * 0.013) * s); lg.translate(-300, -975);
    drawChar(new Pen(lg), who, { face: FACES.neutral, fp, arms, t: CUR_T, sit: ex.sit, hybrid: ex.hybrid }); lg.restore(); };
  if (ex.flat) { draw(g); return; }
  if (!ex.noShadow) { g.save(); g.fillStyle = "rgba(30,12,30,0.32)"; g.filter = `blur(${Math.max(2, 7 * s)}px)`; g.beginPath(); g.ellipse(x, y - 4 * s, 170 * s, 24 * s, 0, 0, Math.PI * 2); g.fill(); g.restore(); }
  const m = g.getTransform(), { c, g: lg } = layer("chr"); lg.save(); lg.setTransform(m);
  if (ex.clipY !== undefined) { lg.beginPath(); lg.rect(-5000, -5000, 10000, ex.clipY + 5000); lg.clip(); }
  draw(lg); lg.restore();
  const { c: hc, g: hg } = layer("chrHalo"), hw = Math.max(3, (ex.halo ?? 7) * s * Math.hypot(m.a, m.b));
  for (let i = 0; i < 10; i++) { const an = (i / 10) * Math.PI * 2; hg.drawImage(c, Math.cos(an) * hw, Math.sin(an) * hw); }
  hg.globalCompositeOperation = "source-in"; hg.fillStyle = "#ffffff"; hg.fillRect(0, 0, W, H); hg.globalCompositeOperation = "source-over";
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(hc, 0, 0); g.drawImage(c, 0, 0); g.restore();
};
const LEG: Partial<Record<Who, [string, string]>> = { you: ["#4a5a8a", "#4a3a2a"], gyro: ["#b88a4a", "#6b4426"], johnny: ["#7fb6dd", "#8a7ad0"], diego: ["#d8c88a", "#5a3420"] };
/** horse + rider mounted on the saddle (rider clipped at the saddle, near leg drawn down the horse's side) */
const ride = (g: G, horse: HorseKind, who: Who, x: number, y: number, hs: number, phase: number, run: number, faces: [number, string][], arms: Arms, eye: "calm" | "betrayed" | "scared" | "tired" = "calm") => {
  const seat = drawHorse(g, horse, x, y, hs, CUR_T, phase, run, eye);
  const rs = hs * 0.62, feetY = seat[1] + 270 * rs + 18 * hs - Math.abs(Math.sin(phase * 2)) * 9 * hs * run;
  put(g, who, seat[0], feetY, rs, faces, arms, { noShadow: true, clipY: seat[1] + 14 * hs, halo: 6, sit: 0 });
  const [pc, bc] = LEG[who] ?? ["#4a5a8a", "#4a3a2a"];
  const hip: [number, number] = [seat[0] + 30 * hs, seat[1] + 4 * hs], knee: [number, number] = [hip[0] + 70 * hs, hip[1] + 70 * hs], foot: [number, number] = [hip[0] + 40 * hs, hip[1] + 175 * hs];
  g.save(); g.lineCap = "round"; g.lineJoin = "round";
  for (const [w2, col] of [[44 * hs, "#1e1418"], [34 * hs, pc]] as [number, string][]) { g.lineWidth = w2; g.strokeStyle = col; g.beginPath(); g.moveTo(hip[0], hip[1]); g.quadraticCurveTo(knee[0], knee[1], foot[0], foot[1]); g.stroke(); }
  g.fillStyle = bc; g.strokeStyle = "#1e1418"; g.lineWidth = 6 * hs; g.beginPath(); g.ellipse(foot[0] + 14 * hs, foot[1] + 8 * hs, 30 * hs, 14 * hs, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  g.restore();
};

// ---------------- sets ----------------
const beachSet = (g: G, t: number, px = 0) => {
  vgrad(g, [[0, "#ff9e6a"], [0.35, "#ffd39a"], [0.62, "#bfe6ff"], [1, "#e9f7ff"]], 0, 900);
  glow(g, 820 - px * 0.05, 520, 520, "#fff2c0", 0.9); rays(g, 820 - px * 0.05, 520, Math.PI * 0.85, 2.4, 1600, "#fff2c8", 0.12, 12, t);
  g.fillStyle = "#3f9ad8"; g.fillRect(0, 760, W, 120);                                                   // ocean
  g.strokeStyle = "rgba(255,255,255,0.6)"; g.lineWidth = 4; for (let i = 0; i < 14; i++) { const yy = 775 + i * 7, x0 = ((i * 137 + t * 30) % 1300) - 100 - px * 0.2; g.beginPath(); g.moveTo(x0, yy); g.lineTo(x0 + 80, yy); g.stroke(); }
  vgrad(g, [[0, "#f2d9a2"], [1, "#d8b47a"]], 880, H);                                                    // sand
  g.fillStyle = "rgba(140,100,50,0.18)"; for (let i = 0; i < 200; i++) g.fillRect(rnd(i, 1) * W, 880 + rnd(i, 2) * 1040, 3, 2);
  // start-line banner on two poles
  g.save(); g.translate(-px * 0.6, 0);
  for (const sx of [120, 960]) { g.fillStyle = "#6b4426"; g.fillRect(sx - 10, 420, 20, 520); g.strokeStyle = "#1e1418"; g.lineWidth = 5; g.strokeRect(sx - 10, 420, 20, 520); }
  g.fillStyle = "#f4ead0"; g.strokeStyle = "#1e1418"; g.lineWidth = 7; g.beginPath(); g.moveTo(130, 440); g.quadraticCurveTo(540, 480, 950, 440); g.lineTo(950, 540); g.quadraticCurveTo(540, 580, 130, 540); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#c8342e"; g.font = "900 64px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("STEEL BALL RUN", 540, 492);
  g.fillStyle = "#1e1418"; g.font = "900 26px Georgia, serif"; g.fillText("SAN DIEGO · 25 SEPT 1890", 540, 532);
  // bunting
  for (let k = 0; k < 14; k++) { const x0 = 140 + k * 58; g.fillStyle = ["#c8342e", "#f4ead0", "#2f5fae"][k % 3]; g.beginPath(); g.moveTo(x0, 420); g.lineTo(x0 + 50, 420); g.lineTo(x0 + 25, 465); g.closePath(); g.fill(); g.lineWidth = 3; g.stroke(); }
  // crowd behind a fence
  for (let i = 0; i < 40; i++) { const cx = (i * 29 + 10) % 1120 - 20, cy = 860 + (i % 3) * 14, col = ["#5a4a6a", "#8a5a3a", "#3a5a7a", "#6a3a3a", "#4a6a4a"][i % 5], bob = Math.sin(t * 8 + i) * 4;
    g.fillStyle = col; g.beginPath(); g.ellipse(cx, cy + 30 + bob, 22, 34, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = "#f0c8a0"; g.beginPath(); g.arc(cx, cy - 8 + bob, 13, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#2a1e1a"; g.fillRect(cx - 16, cy - 24 + bob, 32, 7); g.fillRect(cx - 10, cy - 36 + bob, 20, 14);
    if (i % 4 === 0) { g.strokeStyle = "#1e1418"; g.lineWidth = 4; g.beginPath(); g.moveTo(cx + 16, cy + 10 + bob); g.lineTo(cx + 26, cy - 40 + bob + Math.sin(t * 10 + i) * 10); g.stroke(); } }
  g.fillStyle = "#e8dcc0"; g.fillRect(-20, 900, W + 40, 18); g.strokeStyle = "#1e1418"; g.lineWidth = 4; g.strokeRect(-20, 900, W + 40, 18); for (let x = 0; x < W + 40; x += 60) { g.fillStyle = "#e8dcc0"; g.fillRect(x, 880, 12, 70); g.strokeRect(x, 880, 12, 70); }
  // US flags
  for (const fx of [70, 1010]) { g.fillStyle = "#4a3426"; g.fillRect(fx - 4, 600, 8, 300); const wv = Math.sin(t * 4 + fx) * 8; for (let k = 0; k < 7; k++) { g.fillStyle = k % 2 ? "#f4f2ee" : "#c8342e"; g.fillRect(fx + 4, 600 + k * 12 + Math.sin(t * 4 + k) * 3, 110 + wv, 12); } g.fillStyle = "#2f4f9e"; g.fillRect(fx + 4, 600, 46, 42); }
  g.restore();
  // start line chalk
  g.strokeStyle = "rgba(255,255,255,0.85)"; g.lineWidth = 14; g.setLineDash([40, 22]); g.beginPath(); g.moveTo(-50 - px, 1500); g.lineTo(W + 50 - px, 1440); g.stroke(); g.setLineDash([]);
  motes(g, t, "#fff6d8", 22, [0, 0, W, H], 10); vignette(g, 0.38, "#3a1a10");
};
const desertSBR = (g: G, t: number, px = 0, heat = 1) => {
  vgrad(g, [[0, "#ff8a4a"], [0.5, "#ffc477"], [1, "#fff0c0"]], 0, 1000);
  glow(g, 540, 520, 600, "#fff7c0", 1); g.fillStyle = "#fff3b0"; g.beginPath(); g.arc(540, 520, 150, 0, Math.PI * 2); g.fill();
  rays(g, 540, 520, Math.PI / 2, Math.PI * 2, 1500, "#fff0b0", 0.1, 18, t);
  const ridge = (base: number, col: string, k: number, amp: number, seed: number) => { g.fillStyle = col; g.beginPath(); g.moveTo(-50, H); for (let x = -50; x <= W + 50; x += 30) { const xx = x + px * k; g.lineTo(x, base - amp * (0.5 + 0.5 * Math.sin(xx * 0.004 + seed)) - amp * 0.3 * Math.sin(xx * 0.013 + seed * 3)); } g.lineTo(W + 50, H); g.closePath(); g.fill(); g.strokeStyle = "rgba(30,20,20,0.35)"; g.lineWidth = 4; g.stroke(); };
  ridge(980, "#e8a074", 0.1, 160, 1); ridge(1060, "#d98a5c", 0.25, 110, 4);
  vgrad(g, [[0, "#f0b878"], [1, "#d08a48"]], 1050, H);
  ridge(1180, "#e8b07a", 0.6, 60, 7);
  g.strokeStyle = "rgba(160,90,40,0.35)"; g.lineWidth = 3; for (let i = 0; i < 18; i++) { const yy = 1250 + i * 38, x0 = ((i * 211 - px * (0.8 + i * 0.03)) % 1300 + 1300) % 1300 - 100; g.beginPath(); g.moveTo(x0, yy); g.quadraticCurveTo(x0 + 60, yy - 10, x0 + 130, yy); g.stroke(); }
  // heat shimmer bands
  if (heat > 0) { g.save(); g.globalAlpha = 0.12 * heat; g.fillStyle = "#ffffff"; for (let k = 0; k < 4; k++) { const yy = 1000 + k * 22 + Math.sin(t * 3 + k) * 6; g.fillRect(0, yy, W, 5); } g.restore(); }
  // skull + cactus props
  for (const [cx, cy, s] of [[160, 1230, 1.1], [930, 1300, 1.4]] as [number, number, number][]) { const x = cx - px * 0.8; g.save(); g.translate(x, cy); g.scale(s, s); g.lineCap = "round"; for (const pts of [[[0, 0], [0, -170]], [[0, -80], [-46, -80], [-46, -130]], [[0, -110], [42, -110], [42, -150]]]) { g.beginPath(); (pts as number[][]).forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.lineWidth = 40; g.strokeStyle = "#1e1418"; g.stroke(); g.lineWidth = 28; g.strokeStyle = "#5a9a4a"; g.stroke(); g.lineWidth = 8; g.strokeStyle = "#7dbb5e"; g.stroke(); } g.restore(); }
  g.save(); g.translate(560 - px * 0.9, 1660); g.fillStyle = "#f4ecd8"; g.strokeStyle = "#1e1418"; g.lineWidth = 5; g.beginPath(); g.ellipse(0, 0, 46, 32, 0, 0, Math.PI * 2); g.fill(); g.stroke(); g.fillStyle = "#1e1418"; g.beginPath(); g.arc(-16, -4, 9, 0, Math.PI * 2); g.arc(16, -4, 9, 0, Math.PI * 2); g.fill();
  for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd * 40, -16); g.quadraticCurveTo(sd * 90, -50, sd * 110, -10); g.lineWidth = 12; g.strokeStyle = "#1e1418"; g.stroke(); g.lineWidth = 7; g.strokeStyle = "#f4ecd8"; g.stroke(); } g.restore();
  motes(g, t, "#fff2c8", 20, [0, 900, W, 1000], 14); vignette(g, 0.4, "#5a1a10");
};
const nightCamp = (g: G, t: number, fire = 1, empty = 0) => {
  vgrad(g, [[0, "#0a0a24"], [0.6, "#1a1840"], [1, "#2a1e3a"]], 0, 1100);
  for (let i = 0; i < 120; i++) { const tw = 0.5 + 0.5 * Math.sin(t * 2 + i); g.fillStyle = `rgba(255,255,240,${0.4 + 0.5 * tw})`; g.beginPath(); g.arc(rnd(i, 3) * W, rnd(i, 4) * 900, 1 + 2 * rnd(i, 5), 0, Math.PI * 2); g.fill(); }
  g.fillStyle = "#f4f0dc"; g.beginPath(); g.arc(860, 240, 70, 0, Math.PI * 2); g.fill(); glow(g, 860, 240, 260, "#cfd8ff", 0.4);
  g.fillStyle = "#14102a"; g.beginPath(); g.moveTo(-50, 1100); for (let x = -50; x <= W + 50; x += 40) g.lineTo(x, 980 - 80 * Math.abs(Math.sin(x * 0.006 + 1))); g.lineTo(W + 50, 1100); g.fill();
  vgrad(g, [[0, "#2a2032"], [1, "#120c18"]], 1050, H);
  // campfire light pool
  const fl = fire * (0.85 + 0.15 * Math.sin(t * 17) * Math.sin(t * 7.3));
  if (fire > 0) { glow(g, 540, 1420, 760 * fl, "#ff9a3a", 0.55 * fl); glow(g, 540, 1420, 260, "#ffd27a", 0.6 * fl); }
  // logs + flames
  g.save(); g.translate(540, 1480);
  for (const r of [-0.35, 0.35]) { g.save(); g.rotate(r); g.fillStyle = "#5a3420"; g.strokeStyle = "#1e1418"; g.lineWidth = 6; g.beginPath(); g.roundRect(-110, -18, 220, 36, 18); g.fill(); g.stroke(); g.restore(); }
  for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; g.fillStyle = "#6a6070"; g.beginPath(); g.ellipse(Math.cos(a) * 130, Math.sin(a) * 30 + 10, 26, 16, 0, 0, Math.PI * 2); g.fill(); g.stroke(); }
  if (fire > 0) for (let k = 0; k < 6; k++) { const h = (120 + 60 * Math.sin(t * 9 + k * 2)) * fire, w = 60 - k * 6, x0 = (k - 2.5) * 22;
    const gr = g.createLinearGradient(0, 0, 0, -h); gr.addColorStop(0, "#ff5a1a"); gr.addColorStop(0.6, "#ffb43a"); gr.addColorStop(1, "rgba(255,240,160,0)");
    g.fillStyle = gr; g.beginPath(); g.moveTo(x0 - w / 2, 0); g.quadraticCurveTo(x0 - w / 2 + Math.sin(t * 11 + k) * 10, -h * 0.5, x0 + Math.sin(t * 7 + k) * 14, -h); g.quadraticCurveTo(x0 + w / 2, -h * 0.5, x0 + w / 2, 0); g.fill(); }
  if (fire > 0) for (let k = 0; k < 10; k++) { const u = ((t * 0.6 + k / 10) % 1); g.fillStyle = `rgba(255,200,100,${1 - u})`; g.beginPath(); g.arc(Math.sin(k * 3 + t) * 40 * u, -60 - u * 320, 3, 0, Math.PI * 2); g.fill(); }
  g.restore();
  vignette(g, 0.7, "#000000");
};
const parchmentMap = (g: G, t: number, draw: number) => {
  g.fillStyle = "#3a2a1e"; g.fillRect(0, 0, W, H);
  g.save(); g.translate(540, 900); g.rotate(-0.03);
  const gr = g.createRadialGradient(0, 0, 100, 0, 0, 700); gr.addColorStop(0, "#f6e6c0"); gr.addColorStop(1, "#d8b880"); g.fillStyle = gr; g.strokeStyle = "#1e1418"; g.lineWidth = 8; g.beginPath(); g.roundRect(-480, -400, 960, 800, 24); g.fill(); g.stroke();
  // stylised USA outline
  const us: [number, number][] = [[-400, -170], [-300, -230], [-60, -220], [140, -230], [300, -260], [380, -230], [400, -150], [360, -80], [380, 40], [300, 120], [240, 200], [180, 160], [60, 190], [-60, 230], [-160, 160], [-300, 120], [-390, 40], [-420, -60]];
  g.fillStyle = "#e8cf98"; g.beginPath(); us.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); g.lineWidth = 6; g.strokeStyle = "#6a4a2a"; g.stroke();
  // route San Diego → New York with stage dots
  const route: [number, number][] = [[-380, 90], [-260, 40], [-120, 10], [0, -30], [120, -40], [220, -90], [300, -140], [350, -170]];
  g.setLineDash([22, 16]); g.lineWidth = 9; g.strokeStyle = "#c8342e"; g.beginPath();
  const n = Math.max(1, Math.floor(draw * (route.length - 1) * 10));
  for (let i = 0; i <= n; i++) { const u = i / 10, k = Math.min(route.length - 2, Math.floor(u)), f = u - k, x = lerp(route[k][0], route[k + 1][0], f), y = lerp(route[k][1], route[k + 1][1], f); if (i) g.lineTo(x, y); else g.moveTo(x, y); }
  g.stroke(); g.setLineDash([]);
  route.forEach(([x, y], i) => { if (i / (route.length - 1) <= draw + 0.01) { g.fillStyle = i === 0 || i === route.length - 1 ? "#c8342e" : "#1e1418"; g.beginPath(); g.arc(x, y, i === 0 || i === route.length - 1 ? 16 : 8, 0, Math.PI * 2); g.fill(); } });
  g.fillStyle = "#1e1418"; g.font = "900 34px Georgia, serif"; g.textAlign = "center"; g.fillText("SAN DIEGO", -330, 150); g.fillText("NEW YORK", 330, -210);
  g.restore();
  vignette(g, 0.5, "#000000");
};

// depth of field: sets are drawn into a layer and blurred so characters pop
const BG = (g: G, fn: (lg: G) => void, px = 3.5) => blurred(g, px, fn);
// ---------------- effects ----------------
const stamp = (g: G, txt: string, x: number, y: number, k: number, col = "#c8342e", rot = -0.12, size = 120) => {
  if (k <= 0) return; g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k);
  g.font = `900 ${size}px 'Arial Black', Impact, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  g.lineWidth = size * 0.26; g.strokeStyle = "#ffffff"; g.strokeText(txt, 0, 0); g.lineWidth = size * 0.14; g.strokeStyle = "#1e1418"; g.strokeText(txt, 0, 0);
  const gr = g.createLinearGradient(0, -size / 2, 0, size / 2); gr.addColorStop(0, mix(col, "#ffffff", 0.35)); gr.addColorStop(1, col); g.fillStyle = gr; g.fillText(txt, 0, 0); g.restore();
};
const dust = (g: G, x: number, y: number, t: number, a: number, spread = 260) => { if (a <= 0) return; for (let k = 0; k < 14; k++) { const u = ((t * 0.9 + k / 14) % 1), r = 40 + 110 * u; g.fillStyle = `rgba(210,180,130,${a * (1 - u) * 0.8})`; g.beginPath(); g.arc(x - u * spread + Math.sin(k * 7) * 50, y - u * 120 + Math.cos(k * 3) * 30, r, 0, Math.PI * 2); g.fill(); } };
const menacing = (g: G, t: number, a: number) => { if (a <= 0) return; for (let k = 0; k < 6; k++) { const x = (k % 2 ? 880 : 140) + Math.sin(t * 3 + k) * 6, y = 420 + k * 120; g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(-0.15); g.font = "900 110px serif"; g.fillStyle = "#b04ad8"; g.strokeStyle = "#1e1418"; g.lineWidth = 10; g.strokeText("ゴ", 0, 0); g.fillText("ゴ", 0, 0); g.restore(); } };
const flashOver = (g: G, col: string, a: number) => { if (a <= 0) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = rgba(col, a); g.fillRect(0, 0, W, H); g.restore(); };
const shake = (g: G, amt: number, f: number) => g.translate(Math.sin(f * 2.1) * amt, Math.cos(f * 1.7) * amt);

// ---------------- shots ----------------
type Shot = { id: string; a: number; b: number; draw: (g: G, t: number, T: number, f: number) => void; hard?: boolean };
const idle = (s = 0) => M.idle(CUR_T, s);
const SH: Shot[] = [
  { id: "start", a: 0, b: 5.34, draw: (g, t, T) => {
    const zin = 1.35 - 0.33 * ease(t / 0.6);  // open close on you, smooth pull-back
    g.save(); g.translate(540, 1500); g.scale(zin, zin); g.translate(-540, -1500);
    BG(g, (lg) => beachSet(lg, T, t * 20));
    ride(g, "valkyrie", "gyro", 210, 1400, 0.5, T * 5, 0.22, [[0, "cool"], [2.0, "smug"], [3.6, "smirk"]], M.idle(T, 1));
    ride(g, "slowdancer", "johnny", 860, 1420, 0.5, T * 5 + 1, 0.2, [[0, "intense"], [3.0, "cool"]], M.idle(T, 2));
    ride(g, "yours", "you", 560, 1790, 0.92, T * 5, 0.2, [[0, "cool"], [1.18, "talk"], [2.2, "shock"], [2.9, "worried"], [4.4, "grin"]], M.idle(T), "calm");
    g.restore();
  } },
  { id: "prize", a: 5.34, b: 8.16, draw: (g, t, T, f) => {
    BG(g, (lg) => beachSet(lg, T, 0), 6);
    if (T > 6.0 && T < 6.34) { const k = (T - 6.0) / 0.34; g.save(); g.strokeStyle = `rgba(255,240,170,${0.8 * (1 - k)})`; g.lineWidth = 8; g.setLineDash([24, 18]); g.beginPath(); g.arc(540, 520, 80 + 260 * (1 - k), 0, Math.PI * 2); g.stroke(); g.restore(); }   // anticipation ring
    const drop = back((T - 6.3) / 0.35, 2);
    g.save(); g.translate(540, lerp(-300, 520, drop)); g.rotate(Math.sin(T * 5) * 0.04 * Math.exp(-(T - 6.3)));
    g.fillStyle = "#f2c034"; g.strokeStyle = "#1e1418"; g.lineWidth = 10; g.beginPath(); g.roundRect(-420, -120, 840, 240, 30); g.fill(); g.stroke();
    g.fillStyle = "#fff4b0"; g.fillRect(-400, -104, 800, 20); g.font = "900 120px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#6a4a10"; g.fillText("$50,000,000", 0, 14); g.restore();
    for (let k = 0; k < 12; k++) sparkle(g, 140 + rnd(k, 1) * 800, 300 + rnd(k, 2) * 500, 10 + 14 * Math.abs(Math.sin(T * 4 + k)), "#fff6c0");
    put(g, "you", 540, 2400, 1.5, [[5.34, "talk"], [5.9, "neutral"], [6.34, "shock"], [6.9, "laugh"], [7.6, "grin"]], M.wave(T, clamp((T - 6.5) / 0.3)));
    if (T > 6.34) { for (const sd of [-1, 1]) stamp(g, "$", 540 + sd * 52, 1200 - 0, back((T - 6.34) / 0.2, 2) * 0.55, "#2f9a4a", 0, 120); }
  } },
  { id: "crowd", a: 8.16, b: 14.44, draw: (g, t, T) => {
    const k = ease((T - 10.6) / 2.4), zoom = lerp(1.3, 0.96, k);
    vgrad(g, [[0, "#ff9e6a"], [0.3, "#ffd39a"], [0.46, "#d8b47a"], [1, "#c8a068"]]);
    g.save(); g.translate(540, 1300); g.scale(zoom, zoom); g.translate(-540, -1300);
    BG(g, (lg) => beachSet(lg, T, 0), 2.5 + 3 * k);
    for (let row = 0; row < 8; row++) for (let i = 0; i < 11; i++) { const x = -1700 + i * 420 + (row % 2) * 210, y = 1200 + row * 180; if (row < 2 && i % 3 && k < 0.2) continue; drawHorse(g, (["valkyrie", "slowdancer", "yours"] as HorseKind[])[(i + row) % 3], x, y, 0.38, T, T * 4 + i * 1.3 + row, 0.18, "calm"); }
    ride(g, "yours", "you", 560, 1790, 0.92, T * 5, 0.18, [[8.16, "cool"], [9.2, "smug"], [11.0, "shock"], [12.6, "fear"]], M.idle(T), T > 11 ? "scared" : "calm");
    g.restore();
    stamp(g, "500", 540, 420, back((T - 9.2) / 0.25, 2) * (T < 10.94 ? 1 : Math.max(0, 1 - (T - 10.94) * 6)), "#2f5fae");
    stamp(g, "3,852", 540, 420, back((T - 11.0) / 0.3, 2), "#c8342e", -0.08, 150);
    if (T > 10.94) { g.save(); g.strokeStyle = "#c8342e"; g.lineWidth = 16; g.globalAlpha = clamp((T - 10.94) / 0.1) * (T < 11.05 ? 1 : 0); g.beginPath(); g.moveTo(380, 470); g.lineTo(700, 370); g.stroke(); g.restore(); }
  } },
  { id: "map", a: 14.44, b: 18.54, draw: (g, t, T) => {
    parchmentMap(g, T, ease((T - 14.6) / 2.6));
    stamp(g, "≈ 6,000 KM", 540, 1290, back((T - 16.4) / 0.3, 2), "#c8342e", -0.06, 110);
    g.save(); g.translate(880, 1820); g.scale(0.9, 0.9); drawHorse(g, "yours", 0, 0, 0.7, T, T * 3, 0.12, T > 16.8 ? "scared" : "calm"); g.restore();
    if (T > 16.85) { const u = clamp((T - 16.85) / 0.5); g.fillStyle = `rgba(160,220,255,${1 - u})`; g.beginPath(); g.ellipse(1010, 1420 + u * 60, 9, 14, 0, 0, Math.PI * 2); g.fill(); }   // sweat drop
  } },
  { id: "sprint", a: 18.54, b: 21.86, draw: (g, t, T, f) => {
    const go = T > 19.6, u = clamp((T - 19.6) / 1.2);
    BG(g, (lg) => beachSet(lg, T, go ? u * 600 : 0), go ? 5 : 3);
    if (T > 19.5 && T < 19.75) flashOver(g, "#ffffff", 0.5 * (1 - (T - 19.5) / 0.25));
    for (let i = 0; i < 6; i++) { const x = 300 + i * 160 + (go ? u * 1800 : 0), y = 1350 + (i % 3) * 120; ride(g, (["valkyrie", "slowdancer", "yours"] as HorseKind[])[i % 3], i % 3 === 0 ? "gyro" : i % 3 === 1 ? "johnny" : "diego", x, y, 0.42, T * 9 + i, go ? 1 : 0.1, [[0, "intense"]], M.idle(T, i)); }
    dust(g, 560, 1700, T, go ? 1 : 0, 400);
    ride(g, "yours", "you", 560 - (go ? 40 * u : 0), 1820, 0.9, T * 9, go ? 0.6 : 0.18, [[18.54, "confident"], [19.6, "shock"], [20.4, "fear"], [21.4, "cool"]], M.idle(T), go ? "tired" : "calm");
    if (T > 21.4) dust(g, 560, 1600, T, 0.6, 150);
    stamp(g, "STAGE 1 · 15 KM", 540, 300, back((T - 18.7) / 0.3, 2), "#2f5fae", -0.05, 80);
  } },
  { id: "desert", a: 21.86, b: 25.52, draw: (g, t, T, f) => {
    BG(g, (lg) => desertSBR(lg, T, t * 320));
    ride(g, "yours", "you", 540, 1720, 0.92, T * 7, 0.75, [[21.86, "worried"], [23.2, "disgust"], [24.6, "fear"]], M.idle(T), "tired");
    stamp(g, "STAGE 2 · 1,200 KM", 540, 300, back((T - 22.0) / 0.3, 2), "#d86a2a", -0.05, 72);
  } },
  { id: "endurance", a: 25.52, b: 30.68, draw: (g, t, T, f) => {
    BG(g, (lg) => desertSBR(lg, T, T > 30 ? 4.48 * 420 : t * 420));
    const sleep = T > 30.0;
    if (!sleep) ride(g, "yours", "you", 540, 1720, 0.92, T * 10, 1, [[25.52, "talk"], [26.9, "grin"], [28.3, "smug"], [29.7, "shock"]], M.idle(T), "calm");
    else { g.save(); g.translate(540, 1760); g.rotate(-0.06); drawHorse(g, "yours", 0, 0, 0.92, T, 0, 0, "tired"); g.restore(); put(g, "you", 300, 1760, 0.8, [[30.0, "shock"]], M.shrug(1, T)); stamp(g, "Z z z", 760, 1180, back((T - 30.1) / 0.3, 2), "#6a5ad8", 0.1, 70); }
    // odometer: 0 → 160 km
    const km = Math.round(160 * clamp((T - 26.6) / 2.4));
    g.save(); g.translate(540, 300); g.fillStyle = "#1e1418"; g.beginPath(); g.roundRect(-230, -70, 460, 140, 24); g.fill(); g.fillStyle = "#f6d94a"; g.font = "900 96px 'Courier New', monospace"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(`${km} KM`, 0, 8); g.restore();
    stamp(g, "1 DAY", 540, 470, back((T - 28.8) / 0.25, 2), "#2f9a4a", 0.06, 70);
  } },
  { id: "betrayal", a: 30.68, b: 32.04, draw: (g, t, T, f) => {
    BG(g, (lg) => desertSBR(lg, T, 0));
    g.save(); g.translate(560, 1800); drawHorse(g, "yours", 0, 0, 1.25, T, 0, 0, T > 31.2 ? "betrayed" : "tired"); g.restore();
    put(g, "you", 250, 1800, 1.0, [[30.68, "angry"], [31.4, "cool"]], [M.idle(T)[0], M.A(80 + 30 * Math.sin(T * 30), 20, "grip")]);
    if (T > 31.2) stamp(g, "…", 820, 900, back((T - 31.2) / 0.2, 2), "#1e1418", 0, 120);
  } },
  { id: "1893", a: 32.04, b: 37.02, draw: (g, t, T) => {
    g.fillStyle = "#2a1e16"; g.fillRect(0, 0, W, H);
    // sepia photograph of nine cowboys
    g.save(); g.translate(540, 900); g.rotate(-0.04);
    g.fillStyle = "#f2e8d0"; g.fillRect(-440, -360, 880, 700); g.fillStyle = "#b89a6a"; g.fillRect(-400, -320, 800, 560);
    const sp = g.createLinearGradient(0, -320, 0, 240); sp.addColorStop(0, "#d8c098"); sp.addColorStop(1, "#8a6a40"); g.fillStyle = sp; g.fillRect(-400, -320, 800, 560);
    for (let i = 0; i < 9; i++) { const x = -340 + i * 85, y = 120; g.fillStyle = "rgba(60,40,20,0.85)"; g.beginPath(); g.ellipse(x, y, 30, 70, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(x, y - 90, 20, 0, Math.PI * 2); g.fill(); g.fillRect(x - 32, y - 112, 64, 8); g.fillRect(x - 16, y - 132, 32, 22); }
    g.fillStyle = "#3a2a1a"; g.font = "italic 900 40px Georgia, serif"; g.textAlign = "center"; g.fillText("Chadron → Chicago, 1893", 0, 300);
    g.restore();
    stamp(g, "1,000 MILES", 540, 330, back((T - 35.1) / 0.3, 2), "#c8342e", -0.08, 96);
    stamp(g, "≈ 2 WEEKS", 540, 1330, back((T - 36.0) / 0.3, 2), "#2f5fae", 0.06, 90);
    vignette(g, 0.6, "#000000");
  } },
  { id: "x6", a: 37.02, b: 39.74, draw: (g, t, T, f) => {
    BG(g, (lg) => desertSBR(lg, T, t * 380, 0.5));
    for (let k = 0; k < 10; k++) { const u = ((T * 1.6 + k / 10) % 1); g.save(); g.translate(200 + k * 80 + u * 300, 1500 - u * 1300); g.rotate(u * 6 + k); g.fillStyle = "#f6f2e8"; g.strokeStyle = "#1e1418"; g.lineWidth = 5; g.fillRect(-60, -70, 120, 140); g.strokeRect(-60, -70, 120, 140); g.fillStyle = "#c8342e"; g.fillRect(-60, -70, 120, 30); g.fillStyle = "#1e1418"; g.font = "900 56px sans-serif"; g.textAlign = "center"; g.fillText(String(1 + ((k * 7) % 30)), 0, 40); g.restore(); }
    ride(g, "yours", "you", 540, 1760, 0.92, T * 8, 0.8, [[37.02, "worried"], [37.6, "shock"], [38.6, "fear"]], M.idle(T), "tired");
    stamp(g, "× 6", 540, 420, back((T - 37.6) / 0.25, 2.4), "#c8342e", -0.1, 200);
  } },
  { id: "camp", a: 39.74, b: 41.91, draw: (g, t, T) => {
    BG(g, (lg) => nightCamp(lg, T, 1), 3);
    put(g, "you", 330, 1640, 0.95, [[39.74, "cool"], [40.4, "talk"], [40.8, "worried"]], M.idle(T), { sit: 1 });
    g.save(); g.translate(820, 1580); drawHorse(g, "yours", 0, 0, 0.6, T, 0, 0, "tired"); g.restore();
  } },
  { id: "rivals", a: 41.91, b: 44.41, draw: (g, t, T, f) => {
    BG(g, (lg) => nightCamp(lg, T, 1), 3);
    put(g, "johnny", 220, 1560, 0.85, [[41.91, "cool"], [43.0, "menacing"]], M.idle(T, 2), { sit: 1 });
    put(g, "gyro", 860, 1560, 0.85, [[41.91, "smug"], [43.3, "menacing"]], M.idle(T, 1), { sit: 1 });
    put(g, "you", 540, 1960, 1.1, [[41.91, "worried"], [43.1, "fear"]], M.idle(T), { sit: 1 });
    // fire under-lighting on faces
    g.save(); g.globalCompositeOperation = "soft-light"; glow(g, 540, 1300, 900, "#ff7a2a", 0.45); g.restore();
    menacing(g, T, clamp((T - 42.9) / 0.4));
  } },
  { id: "ball", a: 44.41, b: 48.27, draw: (g, t, T, f) => {
    BG(g, (lg) => nightCamp(lg, T, 1), 3);
    put(g, "gyro", 760, 1620, 1.05, [[44.41, "smug"], [45.3, "grin"]], [M.idle(T)[0], M.A(70 + 15 * Math.sin(T * 3), 60, "open")], { sit: 1 });
    const fly = clamp((T - 46.6) / 0.5), bx = lerp(880, -150, ease(fly)), by = lerp(880, 820, fly) + Math.sin(fly * 3) * 30;
    if (T < 46.6) drawSteelBall(g, 900, 880 + Math.sin(T * 5) * 8, 46, T, clamp((T - 45.1) / 0.4)); else drawSteelBall(g, bx, by, 46 + 30 * fly, T, 1);
    put(g, "you", 300, 1960, 1.15, [[44.41, "worried"], [46.8, "shock"]], M.idle(T), { sit: 1 });
    if (T > 47.0 && T < 47.6) { for (let k = 0; k < 12; k++) { const a = rnd(k, Math.floor(T * 20)) * Math.PI * 2; g.strokeStyle = "#fff2a0"; g.lineWidth = 6; g.beginPath(); g.moveTo(80 + Math.cos(a) * 20, 1500 + Math.sin(a) * 20); g.lineTo(80 + Math.cos(a) * 90, 1500 + Math.sin(a) * 90); g.stroke(); } }
    if (T > 45.15) stamp(g, "SPIN", 300, 420, back((T - 45.15) / 0.3, 2), "#3aa84a", -0.1, 110);
  } },
  { id: "alone", a: 48.27, b: 50.806, draw: (g, t, T, f) => {
    const dim = clamp((T - 48.27) / 0.8);
    BG(g, (lg) => nightCamp(lg, T, 1 - 0.5 * dim, 1), 3);
    const turn = T > 50.15;
    g.save(); g.translate(540, 1300); g.scale(1 + 0.25 * ease((T - 48.3) / 2.4), 1 + 0.25 * ease((T - 48.3) / 2.4)); g.translate(-540, -1300);
    // reptile eyes in the dark behind (open at 49.5, gone when he turns)
    if (T > 49.45 && !turn) { const o = clamp((T - 49.45) / 0.25); for (const sd of [-1, 1]) { g.save(); g.translate(850 + sd * 46, 1080); g.scale(1, o); glow(g, 0, 0, 60, "#ffd23a", 0.5); g.fillStyle = "#ffd23a"; g.beginPath(); g.ellipse(0, 0, 26, 14, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = "#000"; g.beginPath(); g.ellipse(0, 0, 4, 13, 0, 0, Math.PI * 2); g.fill(); g.restore(); } }
    put(g, "you", 540, 1950, 1.3, [[48.27, "worried"], [49.25, "fear"], [50.15, "neutral"], [50.5, "cool"]], M.idle(T), { sit: 1 });
    g.restore();
  } },
  { id: "SCARE", a: 50.806, b: 51.706, hard: true, draw: (g, t, T, f) => {
    // Diego's face fills the screen and transforms in one push: scales spread, slit pupils, fangs grow, then he lunges
    const grow = ease(t / 0.42), lunge = back((t - 0.3) / 0.25, 1.4), u = clamp(t / 0.9);
    g.fillStyle = "#120408"; g.fillRect(0, 0, W, H);
    glow(g, 540, 900, 900, "#ff2a3a", 0.35 + 0.3 * Math.sin(t * 40));
    g.save(); shake(g, 34 * (1 - u * 0.5), f);
    for (let k = 0; k < 44; k++) { const a = (k / 44) * Math.PI * 2 + t * 0.6; g.strokeStyle = "rgba(255,40,60,0.32)"; g.lineWidth = 10 + (k % 3) * 8; g.beginPath(); g.moveTo(540 + Math.cos(a) * 260, 900 + Math.sin(a) * 260); g.lineTo(540 + Math.cos(a) * 1700, 900 + Math.sin(a) * 1700); g.stroke(); }
    const s = lerp(3.4, 4.2, grow) + 2.2 * Math.max(0, lunge);
    put(g, "diego", 540, 1000 + 585 * s, s, [[50.806, "intense"], [50.9, "rage"], [51.08, "roar"]], M.idle(T), { hybrid: 0.15 + 0.85 * grow, flat: true });
    g.restore();
    const { c } = layer("scareCopy"); const lc = c.getContext("2d")!; lc.setTransform(1, 0, 0, 1, 0, 0); lc.clearRect(0, 0, W, H); lc.drawImage(g.canvas, 0, 0);
    g.save(); g.globalCompositeOperation = "screen"; g.globalAlpha = 0.3 + 0.2 * Math.sin(t * 50); g.filter = "hue-rotate(-40deg)"; g.drawImage(c, 10 + 10 * Math.sin(t * 60), 0); g.restore();
    flashOver(g, "#ff1a2a", 0.5 * Math.max(0, 1 - t / 0.12) + 0.35 * Math.max(0, 1 - Math.abs(t - 0.32) / 0.08));
  } },
  { id: "black", a: 51.706, b: 60, hard: true, draw: (g) => { g.fillStyle = "#000"; g.fillRect(0, 0, W, H); } },
];

// ---------------- captions & banners ----------------
const KEY: Record<string, string> = { "1890": "#f2c034", eighteen: "#f2c034", ninety: "#f2c034", america: "#4a8ae0", fifty: "#3ac85a", million: "#3ac85a", dollars: "#3ac85a",
  five: "#4a8ae0", hundred: "#4a8ae0", three: "#ff4a4a", thousand: "#ff4a4a", two: "#ff4a4a", york: "#c9ccd6", six: "#ff8a3a", kilometres: "#ff8a3a", kilometer: "#ff8a3a",
  sprint: "#4a8ae0", easy: "#7fe0a0", desert: "#ff9a3a", rest: "#9a8ae0", cowboy: "#d8a060", "1893": "#d8a060", weeks: "#d8a060", far: "#ff4a4a", problem: "#ff4a4a",
  money: "#3ac85a", steel: "#3ac85a", balls: "#3ac85a", spinning: "#3ac85a" };
const keyCol = (w: string) => KEY[w.toLowerCase().replace(/[^a-z0-9]/g, "")];
const caption = (g: G, T: number) => {
  if (T > 49.3) return;
  let i = -1; for (let k = 0; k < WS.length; k++) if (WS[k].s <= T + 0.03) i = k;
  if (i < 0 || T > WS[i].e + 0.45) return;
  // phrase start: walk back to after the last punctuation, cap at 3 words, start fresh after a long gap
  let a = i; while (a > 0 && i - a < 2 && !/[.,?!…]$/.test(WS[a - 1].w) && WS[a].s - WS[a - 1].e < 0.35) a--;
  const show = WS.slice(a, i + 1).map((x) => x.w), pop = back((T - WS[i].s) / 0.12, 2.0);
  g.save(); g.textBaseline = "middle"; g.lineJoin = "round";
  const sizes = show.map((w) => (keyCol(w) ? 66 : 54)), font = (sz: number) => `900 ${sz}px 'Arial Rounded MT Bold','Arial Black', sans-serif`;
  const widths = show.map((w, j) => { g.font = font(sizes[j]); return g.measureText(keyCol(w) ? w.toUpperCase() : w.toLowerCase()).width; });
  let x = W / 2 - (widths.reduce((p, q) => p + q, 0) + 26 * (show.length - 1)) / 2; const y = H * 0.855;
  show.forEach((w, j) => { const k = keyCol(w), str = k ? w.toUpperCase() : w.toLowerCase(), sc = j === show.length - 1 ? pop : 1;
    g.save(); g.translate(x + widths[j] / 2, y); g.scale(sc, sc); g.font = font(sizes[j]); g.textAlign = "center";
    g.lineWidth = 13; g.strokeStyle = "#140a18"; g.strokeText(str, 0, 3); g.strokeText(str, 0, 0);
    g.fillStyle = k ?? "#ffffff"; g.fillText(str, 0, 0); g.restore(); x += widths[j] + 26; });
  g.restore();
};
const RIBBONS: [number, number, string][] = [[0.3, 5.34, "STEEL BALL RUN · 1890"], [5.34, 8.16, "GRAND PRIZE"], [8.16, 14.44, "ENTRANTS"], [14.44, 18.54, "THE ROUTE"],
  [25.52, 30.68, "REAL HORSES"], [30.68, 32.04, "NO REST"], [32.04, 37.02, "REAL HISTORY"], [41.91, 44.41, "RIVALS"], [44.41, 48.27, "GYRO ZEPPELI"]];
const ribbon = (g: G, T: number) => {
  const r = RIBBONS.find(([a, b]) => T >= a && T < b); if (!r) return;
  const [a, b, txt] = r, k = back((T - a) / 0.3, 2.2) * clamp((b - T) / 0.15), wob = Math.sin((T - a) * 7) * 0.05 * Math.exp(-(T - a) * 3);
  if (k <= 0) return;
  g.save(); g.translate(540, lerp(-60, 118, Math.min(1, k))); g.rotate(wob); g.font = "900 40px 'Arial Rounded MT Bold','Arial Black', sans-serif";
  const w = g.measureText(txt).width + 70;
  for (const sd of [-1, 1]) { g.fillStyle = "#2f6a6a"; g.beginPath(); g.moveTo(sd * (w / 2 - 10), -18); g.lineTo(sd * (w / 2 + 44), -18); g.lineTo(sd * (w / 2 + 28), 8); g.lineTo(sd * (w / 2 + 44), 34); g.lineTo(sd * (w / 2 - 10), 34); g.closePath(); g.fill(); g.lineWidth = 5; g.strokeStyle = "#140a18"; g.stroke(); }
  const gr = g.createLinearGradient(0, -30, 0, 30); gr.addColorStop(0, "#f4fbf6"); gr.addColorStop(1, "#c9e6da"); g.fillStyle = gr; g.beginPath(); g.roundRect(-w / 2, -30, w, 60, 10); g.fill(); g.lineWidth = 6; g.strokeStyle = "#140a18"; g.stroke();
  g.fillStyle = "#1e4a4a"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 0, 2); g.restore();
};

export const SBR_FRAMES = Math.ceil((CUES as any).video_end * FPS);
export const SBRVideo: React.FC = () => {
  const f = useCurrentFrame(), ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = ref.current!.getContext("2d", { willReadFrequently: true })! as G, T = f / FPS; CUR_T = T;
    const s = SH.find((x) => T >= x.a && T < x.b) ?? SH[SH.length - 1], idx = SH.indexOf(s);
    const cam = (gg: G, sh: Shot, Tt: number) => { if (sh.hard) return; const u = clamp((Tt - sh.a) / (sh.b - sh.a)), e = u * u * (3 - 2 * u), sd = SH.indexOf(sh) * 1.7;
      const push = 1.02 + 0.05 * e; gg.translate(W / 2 + 12 * Math.sin(sd + Tt * 0.6), H / 2 + 9 * Math.cos(sd * 1.3 + Tt * 0.5)); gg.rotate(0.005 * Math.sin(sd * 2.1 + Tt * 0.45)); gg.scale(push, push); gg.translate(-W / 2, -H / 2); };
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); cam(g, s, T); s.draw(g, T - s.a, T, f); g.restore();
    const TR: Record<string, "slide" | "flash" | "spin" | "glitch" | "fade"> = { prize: "flash", crowd: "slide", map: "spin", sprint: "glitch", desert: "flash", endurance: "slide", betrayal: "slide", "1893": "glitch", x6: "spin", camp: "fade", rivals: "slide", ball: "slide", alone: "fade" };
    const kind = TR[s.id] ?? "slide", XF = kind === "spin" ? 0.32 : kind === "fade" ? 0.4 : 0.24;
    if (idx > 0 && T - s.a < XF && !s.hard && !SH[idx - 1].hard) {
      const prev = SH[idx - 1], k = (T - s.a) / XF, e = k * k * (3 - 2 * k), dir = idx % 2 ? 1 : -1;
      const { c: pc, g: pg } = layer("xprev"); pg.save(); pg.setTransform(1, 0, 0, 1, 0, 0); pg.clearRect(0, 0, W, H); cam(pg, prev, prev.b - 0.001); CUR_T = prev.b - 0.001; prev.draw(pg, prev.b - prev.a - 0.001, prev.b - 0.001, f); CUR_T = T; pg.restore();
      const { c: cc, g: cg } = layer("xcur"); cg.drawImage(g.canvas, 0, 0);
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.fillStyle = "#000"; g.fillRect(0, 0, W, H);
      const ov = 1.1, ox = (W * (ov - 1)) / 2, oy = (H * (ov - 1)) / 2;
      const drawRot = (img: CanvasImageSource, rot: number, sc: number, blur: number, al: number) => { g.save(); g.globalAlpha = al; g.translate(W / 2, H / 2); g.rotate(rot); g.scale(sc, sc); if (blur > 0.3) g.filter = `blur(${blur}px)`; g.drawImage(img, -W * ov / 2, -H * ov / 2, W * ov, H * ov); g.restore(); };
      if (kind === "slide") { g.drawImage(pc, -ox - dir * 90 * e, -oy, W * ov, H * ov); g.globalAlpha = e; g.drawImage(cc, -ox * (1 - e) + dir * 90 * (1 - e), -oy * (1 - e), W * (1 + (ov - 1) * (1 - e)), H * (1 + (ov - 1) * (1 - e))); }
      else if (kind === "spin") { drawRot(pc, e * 0.9 * dir, 1 + e * 0.5, e * 14, 1); drawRot(cc, -(1 - e) * 0.9 * dir, 1 + (1 - e) * 0.5, (1 - e) * 14, e); }
      else if (kind === "flash") { g.drawImage(pc, 0, 0); g.globalAlpha = e; g.drawImage(cc, 0, 0); g.globalAlpha = 1; g.fillStyle = `rgba(255,255,255,${0.85 * (1 - Math.abs(2 * k - 1))})`; g.fillRect(0, 0, W, H); }
      else if (kind === "fade") { if (k < 0.5) { g.globalAlpha = 1 - 2 * k; g.drawImage(pc, 0, 0); } else { g.globalAlpha = 2 * k - 1; g.drawImage(cc, 0, 0); } }
      else { const src = k < 0.5 ? pc : cc, amt = 1 - Math.abs(2 * k - 1);       // glitch: band offsets + RGB split + scanlines
        for (let b = 0; b < 16; b++) { const y0 = Math.floor(rnd(b, Math.floor(T * 30)) * H), hb = 30 + rnd(b, 7) * 140, off = (rnd(b, Math.floor(T * 60) + 3) - 0.5) * 240 * amt; g.drawImage(src, 0, y0, W, hb, off, y0, W, hb); }
        g.globalAlpha = 1; g.drawImage(src, 0, 0); for (let b = 0; b < 16; b++) { const y0 = Math.floor(rnd(b, Math.floor(T * 30)) * H), hb = 30 + rnd(b, 7) * 140, off = (rnd(b, Math.floor(T * 60) + 3) - 0.5) * 240 * amt; g.drawImage(src, 0, y0, W, hb, off, y0, W, hb); }
        g.globalCompositeOperation = "screen"; g.globalAlpha = 0.45 * amt; g.filter = "hue-rotate(160deg)"; g.drawImage(src, 18 * amt, 0); g.filter = "none"; g.globalCompositeOperation = "source-over";
        g.globalAlpha = 0.25 * amt; g.fillStyle = "#7fffe8"; for (let yy = 0; yy < H; yy += 9) g.fillRect(0, yy, W, 2); }
      g.restore();
    }
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    if (!s.hard) { ribbon(g, T); caption(g, T); }
    if (!s.hard) grain(g, f, 0.03);
    g.restore();
  }, [f]);
  return (<AbsoluteFill style={{ background: "#000" }}><canvas ref={ref} width={W} height={H} /></AbsoluteFill>);
};
