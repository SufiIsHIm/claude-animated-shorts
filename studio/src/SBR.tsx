// Video 2: "What if YOU entered the Steel Ball Run?" — every shot timed to videos/sbr-you-entered/voice/words_locked.json
import React, { useEffect, useRef } from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { Pen, drawChar, drawSteelBall, drawTusk, FACES, Who } from "./chars";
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
  if (ex.flat) { g.save(); if (ex.clipY !== undefined) { g.beginPath(); g.rect(-5000, -5000, 10000, ex.clipY + 5000); g.clip(); } draw(g); g.restore(); return; }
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
const ride = (g: G, horse: HorseKind, who: Who, x: number, y: number, hs: number, phase: number, run: number, faces: [number, string][], arms: Arms, eye: "calm" | "betrayed" | "scared" | "tired" = "calm", cheap = false) => {
  const seat = drawHorse(g, horse, x, y, hs, CUR_T, phase, run, eye);
  const rs = hs * 0.62, feetY = seat[1] + 270 * rs + 18 * hs - Math.abs(Math.sin(phase * 2)) * 9 * hs * run;
  put(g, who, seat[0], feetY, rs, faces, arms, { noShadow: true, clipY: seat[1] + 14 * hs, halo: 6, sit: 0, flat: cheap });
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
/** detailed sun: white core, layered corona, slowly turning ray wedges, flare dots */
const bigSun = (g: G, x: number, y: number, r: number, t: number) => {
  glow(g, x, y, r * 5.5, "#ffe8a0", 0.75); glow(g, x, y, r * 2.6, "#fff4c8", 0.9);
  g.save(); g.translate(x, y); g.rotate(t * 0.05); g.globalCompositeOperation = "lighter";
  for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2, L = r * (2.6 + 0.8 * Math.sin(t * 1.3 + k * 2.1)), w = 0.07 + 0.04 * (k % 2);
    const gr = g.createLinearGradient(0, 0, Math.cos(a) * L, Math.sin(a) * L); gr.addColorStop(0, "rgba(255,240,190,0.45)"); gr.addColorStop(1, "rgba(255,240,190,0)");
    g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a - w) * L, Math.sin(a - w) * L); g.lineTo(Math.cos(a + w) * L, Math.sin(a + w) * L); g.closePath(); g.fill(); }
  g.restore();
  const core = g.createRadialGradient(x - r * 0.2, y - r * 0.2, r * 0.1, x, y, r); core.addColorStop(0, "#ffffff"); core.addColorStop(0.55, "#fff6c0"); core.addColorStop(1, "#ffd25a");
  g.fillStyle = core; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  g.strokeStyle = "rgba(255,210,90,0.8)"; g.lineWidth = 6; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(x, y, r * (1.15 + k * 0.18) + Math.sin(t * 2 + k) * 4, 0, Math.PI * 2); g.globalAlpha = 0.35 - k * 0.1; g.stroke(); } g.globalAlpha = 1;
  for (const [k, sz] of [[0.6, 26], [1.2, 14], [1.9, 40], [2.5, 18]] as [number, number][]) { g.fillStyle = "rgba(255,220,160,0.18)"; g.beginPath(); g.arc(x + (540 - x) * k, y + (1300 - y) * k, sz, 0, Math.PI * 2); g.fill(); }
};
/** flat-topped butte with strata bands and a shaded side */
const butte = (g: G, x: number, base: number, w: number, h: number, col: string, shade: string, seed: number) => {
  const top = base - h, tw = w * (0.55 + 0.2 * rnd(seed, 1));
  const pts: [number, number][] = [[x - w / 2, base], [x - tw / 2 - w * 0.06, top + h * 0.18], [x - tw / 2, top], [x + tw / 2, top], [x + tw / 2 + w * 0.05, top + h * 0.22], [x + w / 2, base]];
  g.save(); g.beginPath(); pts.forEach(([a2, b2], i) => (i ? g.lineTo(a2, b2) : g.moveTo(a2, b2))); g.closePath(); g.fillStyle = col; g.fill(); g.clip();
  for (let k = 0; k < 7; k++) { g.fillStyle = k % 2 ? "rgba(120,50,30,0.14)" : "rgba(255,220,180,0.10)"; g.fillRect(x - w, top + h * (0.08 + k * 0.13), w * 2, h * 0.06); }
  g.fillStyle = shade; g.beginPath(); g.moveTo(x + tw * 0.15, top); g.lineTo(x + tw / 2, top); g.lineTo(x + tw / 2 + w * 0.05, top + h * 0.22); g.lineTo(x + w / 2, base); g.lineTo(x + w * 0.1, base); g.closePath(); g.fill();
  g.strokeStyle = "rgba(90,40,30,0.35)"; g.lineWidth = 3; for (let k = 0; k < 6; k++) { const cx = x - tw / 2 + rnd(seed, k + 3) * tw; g.beginPath(); g.moveTo(cx, top + 6); g.lineTo(cx + (rnd(seed, k + 9) - 0.5) * 20, base); g.stroke(); }
  g.restore();
  g.beginPath(); pts.forEach(([a2, b2], i) => (i ? g.lineTo(a2, b2) : g.moveTo(a2, b2))); g.closePath(); g.lineWidth = 5; g.strokeStyle = "rgba(60,25,20,0.55)"; g.stroke();
};
const desertSBR = (g: G, t: number, px = 0, heat = 1) => {
  vgrad(g, [[0, "#ff7a3a"], [0.32, "#ffa85a"], [0.62, "#ffd690"], [1, "#fff1c8"]], 0, 1060);
  bigSun(g, 540, 470, 120, t);
  // high wispy clouds + vultures circling
  g.save(); g.globalAlpha = 0.55; for (let k = 0; k < 5; k++) { const cx = ((k * 330 - px * 0.05 + t * 8) % 1500 + 1500) % 1500 - 200, cy = 180 + 70 * (k % 3); g.fillStyle = "#fff2dc"; g.beginPath(); g.ellipse(cx, cy, 170, 18, 0, 0, Math.PI * 2); g.ellipse(cx + 80, cy - 12, 110, 14, 0, 0, Math.PI * 2); g.fill(); } g.restore();
  for (let k = 0; k < 3; k++) { const a = t * 0.6 + k * 2.1, vx = 760 + Math.cos(a) * 150, vy = 300 + Math.sin(a) * 45, fl = Math.sin(t * 5 + k) * 0.3; g.save(); g.translate(vx, vy); g.strokeStyle = "#2a1a1e"; g.lineWidth = 5; g.lineCap = "round"; g.beginPath(); g.moveTo(-34, -8 * fl); g.quadraticCurveTo(-14, -16 - 10 * fl, 0, 0); g.quadraticCurveTo(14, -16 - 10 * fl, 34, -8 * fl); g.stroke(); g.restore(); }
  // three depths of buttes (parallax)
  for (let k = 0; k < 6; k++) { const x = ((k * 360 + 120 - px * 0.08) % 2160 + 2160) % 2160 - 300; butte(g, x, 1000, 300 + 120 * rnd(k, 2), 210 + 110 * rnd(k, 3), "#e9a882", "rgba(170,80,60,0.35)", k); }
  for (let k = 0; k < 5; k++) { const x = ((k * 470 + 300 - px * 0.2) % 2350 + 2350) % 2350 - 400; butte(g, x, 1050, 360 + 160 * rnd(k, 5), 260 + 120 * rnd(k, 6), "#d9805a", "rgba(140,50,40,0.4)", k + 20); }
  // ground: warm gradient, dunes with light/shadow, heat shimmer
  vgrad(g, [[0, "#f2b46e"], [0.5, "#e8a25c"], [1, "#c9803e"]], 1040, H);
  for (let k = 0; k < 5; k++) { const yy = 1080 + k * 70, off = px * (0.3 + k * 0.12); g.fillStyle = k % 2 ? "rgba(255,225,170,0.28)" : "rgba(170,90,40,0.18)"; g.beginPath(); g.moveTo(-50, yy + 60); for (let x = -50; x <= W + 50; x += 30) g.lineTo(x, yy + 30 * Math.sin((x + off) * 0.006 + k)); g.lineTo(W + 50, yy + 60); g.closePath(); g.fill(); }
  if (heat > 0) { g.save(); g.globalAlpha = 0.1 * heat; g.fillStyle = "#ffffff"; for (let k = 0; k < 5; k++) { const yy = 1010 + k * 16 + Math.sin(t * 3 + k) * 5; g.fillRect(0, yy, W, 4); } g.restore(); }
  // cracked earth (foreground, moves fastest)
  g.save(); g.strokeStyle = "rgba(120,60,25,0.45)"; g.lineWidth = 3; g.lineJoin = "round";
  for (let k = 0; k < 26; k++) { const cx = ((rnd(k, 1) * 1600 - px * 1.0) % 1600 + 1600) % 1600 - 260, cy = 1420 + rnd(k, 2) * 480, r = 50 + 40 * rnd(k, 3);
    g.beginPath(); for (let j = 0; j <= 6; j++) { const a = (j / 6) * Math.PI * 2 + rnd(k, j), rr = r * (0.75 + 0.4 * rnd(k, j + 10)); const X = cx + Math.cos(a) * rr * 1.5, Y = cy + Math.sin(a) * rr * 0.5; if (j) g.lineTo(X, Y); else g.moveTo(X, Y); } g.closePath(); g.stroke(); }
  g.restore();
  // pebbles with shadows + dry grass tufts
  for (let k = 0; k < 30; k++) { const x = ((rnd(k, 4) * 1400 - px * (0.6 + 0.6 * rnd(k, 5))) % 1400 + 1400) % 1400 - 160, y = 1160 + rnd(k, 6) * 740, r = 6 + 14 * rnd(k, 7) * (y / 1900);
    g.fillStyle = "rgba(90,40,20,0.3)"; g.beginPath(); g.ellipse(x + r * 0.4, y + r * 0.5, r * 1.1, r * 0.45, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = "#b98a62"; g.beginPath(); g.ellipse(x, y, r, r * 0.7, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = "#5a3a26"; g.lineWidth = 2; g.stroke(); g.fillStyle = "rgba(255,240,210,0.5)"; g.beginPath(); g.ellipse(x - r * 0.3, y - r * 0.25, r * 0.35, r * 0.2, 0, 0, Math.PI * 2); g.fill(); }
  for (let k = 0; k < 10; k++) { const x = ((rnd(k, 8) * 1500 - px * 0.9) % 1500 + 1500) % 1500 - 200, y = 1250 + rnd(k, 9) * 600; g.strokeStyle = "#8a7a3a"; g.lineWidth = 3; for (let j = -3; j <= 3; j++) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + j * 6, y - 20, x + j * 12 + Math.sin(t * 3 + k) * 3, y - 34 - 6 * rnd(k, j + 20)); g.stroke(); } }
  // saguaro cacti (mid) + skull (fg)
  for (const [cx0, cy, s2] of [[160, 1230, 1.1], [930, 1300, 1.4], [520, 1130, 0.6]] as [number, number, number][]) { const x = ((cx0 - px * 0.8) % 1500 + 1500) % 1500 - 200; g.save(); g.translate(x, cy); g.scale(s2, s2); g.fillStyle = "rgba(90,40,20,0.3)"; g.beginPath(); g.ellipse(30, 4, 70, 12, 0, 0, Math.PI * 2); g.fill(); g.lineCap = "round"; for (const pts of [[[0, 0], [0, -170]], [[0, -80], [-46, -80], [-46, -130]], [[0, -110], [42, -110], [42, -150]]]) { g.beginPath(); (pts as number[][]).forEach(([a2, b2], i) => (i ? g.lineTo(a2, b2) : g.moveTo(a2, b2))); g.lineWidth = 40; g.strokeStyle = "#1e1418"; g.stroke(); g.lineWidth = 28; g.strokeStyle = "#4f8a3e"; g.stroke(); g.lineWidth = 10; g.strokeStyle = "#7dbb5e"; g.stroke(); g.lineWidth = 2; g.strokeStyle = "#2f5a26"; g.stroke(); } g.restore(); }
  // tumbleweed rolling through
  { const u = ((t * 0.22) % 1), x = W + 150 - u * (W + 400), y = 1560 - Math.abs(Math.sin(u * 18)) * 50; g.save(); g.translate(x, y); g.rotate(-u * 30); g.strokeStyle = "#8a6a3a"; g.lineWidth = 4; for (let j = 0; j < 9; j++) { g.beginPath(); g.ellipse(0, 0, 50, 22 + 4 * j, j * 0.7, 0, Math.PI * 2); g.stroke(); } g.restore(); }
  motes(g, t, "#fff2c8", 26, [0, 900, W, 1000], 14); vignette(g, 0.4, "#5a1a10");
};
const nightCamp = (g: G, t: number, fire = 1, empty = 0) => {
  vgrad(g, [[0, "#0a0a24"], [0.6, "#1a1840"], [1, "#2a1e3a"]], 0, 1100);
  for (let i = 0; i < 120; i++) { const tw = 0.5 + 0.5 * Math.sin(t * 2 + i); g.fillStyle = `rgba(255,255,240,${0.4 + 0.5 * tw})`; g.beginPath(); g.arc(rnd(i, 3) * W, rnd(i, 4) * 900, 1 + 2 * rnd(i, 5), 0, Math.PI * 2); g.fill(); }
  // milky way band
  g.save(); g.translate(540, 450); g.rotate(-0.5); const mw = g.createLinearGradient(0, -160, 0, 160); mw.addColorStop(0, "rgba(140,120,220,0)"); mw.addColorStop(0.5, "rgba(170,150,240,0.22)"); mw.addColorStop(1, "rgba(140,120,220,0)"); g.fillStyle = mw; g.fillRect(-1200, -160, 2400, 320); g.restore();
  glow(g, 860, 240, 320, "#cfd8ff", 0.45); g.fillStyle = "#f4f0dc"; g.beginPath(); g.arc(860, 240, 78, 0, Math.PI * 2); g.fill();
  g.fillStyle = "rgba(180,175,150,0.55)"; for (const [cx, cy, cr] of [[835, 220, 14], [885, 265, 10], [870, 210, 7], [840, 270, 6]]) { g.beginPath(); g.arc(cx, cy, cr, 0, Math.PI * 2); g.fill(); }
  for (let k = 0; k < 4; k++) { const cx = ((k * 420 + t * 14) % 1600) - 260, cy = 200 + k * 70; g.fillStyle = `rgba(40,36,80,${0.75 - k * 0.1})`; g.beginPath(); g.ellipse(cx, cy, 200, 26, 0, 0, Math.PI * 2); g.ellipse(cx + 90, cy - 16, 120, 22, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = "rgba(200,210,255,0.25)"; g.lineWidth = 3; g.beginPath(); g.ellipse(cx + 90, cy - 16, 120, 22, 0, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
  for (const [base, col, amp, f2] of [[960, "#221c44", 120, 0.004], [1010, "#18143a", 80, 0.007]] as [number, string, number, number][]) { g.fillStyle = col; g.beginPath(); g.moveTo(-50, 1100); for (let x = -50; x <= W + 50; x += 30) { const v = Math.sin(x * f2 + base); g.lineTo(x, base - amp * (v > 0.2 ? 1 : Math.max(0, v + 0.8))); } g.lineTo(W + 50, 1100); g.fill(); }
  vgrad(g, [[0, "#2a2032"], [1, "#120c18"]], 1050, H);
  // dead tree (left) + saguaro silhouettes + rocks
  g.save(); g.strokeStyle = "#0c0814"; g.lineCap = "round"; const br = (x: number, y: number, a: number, L: number, w: number, d: number): void => { const x2 = x + Math.cos(a) * L, y2 = y + Math.sin(a) * L; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke(); if (d > 0) { br(x2, y2, a - 0.45 + 0.03 * Math.sin(t + d), L * 0.7, w * 0.65, d - 1); br(x2, y2, a + 0.4, L * 0.65, w * 0.6, d - 1); } };
  br(90, 1160, -Math.PI / 2 - 0.1, 200, 34, 4); g.restore();
  for (const [cx, cy, sc] of [[980, 1110, 0.8], [700, 1075, 0.45]] as [number, number, number][]) { g.save(); g.translate(cx, cy); g.scale(sc, sc); g.strokeStyle = "#0c0814"; g.lineCap = "round"; g.lineWidth = 34; for (const pts of [[[0, 0], [0, -170]], [[0, -80], [-46, -80], [-46, -130]], [[0, -110], [42, -110], [42, -150]]]) { g.beginPath(); (pts as number[][]).forEach(([a2, b2], i) => (i ? g.lineTo(a2, b2) : g.moveTo(a2, b2))); g.stroke(); } g.restore(); }
  for (let k = 0; k < 7; k++) { const x = rnd(k, 31) * W, y = 1180 + rnd(k, 32) * 640, r = 18 + 30 * rnd(k, 33); g.fillStyle = "#1a1424"; g.beginPath(); g.ellipse(x, y, r * 1.4, r * 0.7, 0, Math.PI, 0); g.fill(); g.fillStyle = "rgba(160,150,220,0.18)"; g.beginPath(); g.ellipse(x - r * 0.3, y - r * 0.4, r * 0.6, r * 0.18, 0, 0, Math.PI * 2); g.fill(); }
  // bedroll + coffee pot by the fire
  g.fillStyle = "#6a3a2a"; g.strokeStyle = "#0c0814"; g.lineWidth = 5; g.beginPath(); g.roundRect(160, 1560, 200, 60, 30); g.fill(); g.stroke(); g.fillStyle = "#8a5a3a"; g.beginPath(); g.ellipse(360, 1590, 22, 30, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = "#5a5a6a"; g.beginPath(); g.moveTo(690, 1500); g.lineTo(730, 1500); g.lineTo(740, 1560); g.lineTo(680, 1560); g.closePath(); g.fill(); g.stroke();
  if (empty) { g.save(); for (let k = 0; k < 4; k++) { const y = 1050 + k * 110, off = (t * (20 + k * 8)) % 600; const fg = g.createLinearGradient(0, y - 60, 0, y + 60); fg.addColorStop(0, "rgba(120,110,170,0)"); fg.addColorStop(0.5, "rgba(120,110,170,0.22)"); fg.addColorStop(1, "rgba(120,110,170,0)"); g.fillStyle = fg; g.beginPath(); g.moveTo(-600 + off, y + 60); for (let x = -600; x <= W + 600; x += 60) g.lineTo(x + off, y + 25 * Math.sin(x * 0.01 + k)); g.lineTo(W + 600, y + 60); g.closePath(); g.fill(); } g.restore(); }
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
  // desk under the map
  vgrad(g, [[0, "#4a3020"], [1, "#2a1a10"]]);
  g.strokeStyle = "rgba(0,0,0,0.25)"; g.lineWidth = 3; for (let y = 0; y < H; y += 90) { g.beginPath(); g.moveTo(0, y + 20 * Math.sin(y)); g.lineTo(W, y); g.stroke(); }
  const pan = ease(draw) * 120;
  g.save(); g.translate(540 - pan * 0.4, 900); g.rotate(-0.03); const sc = 1.05 + 0.05 * draw; g.scale(sc, sc);
  // parchment with burnt, wavy edges + stains
  const edge: [number, number][] = []; for (let i = 0; i < 80; i++) { const a = (i / 80) * Math.PI * 2, c = Math.cos(a), s2 = Math.sin(a), sx = Math.sign(c) * Math.abs(c) ** 0.3, sy = Math.sign(s2) * Math.abs(s2) ** 0.3; edge.push([sx * 490 * (1 + 0.012 * Math.sin(i * 7)), sy * 470 * (1 + 0.015 * Math.sin(i * 5))]); }
  g.fillStyle = "rgba(0,0,0,0.45)"; g.beginPath(); edge.forEach(([x, y], i) => (i ? g.lineTo(x + 18, y + 22) : g.moveTo(x + 18, y + 22))); g.fill();
  const pg = g.createRadialGradient(-80, -60, 60, 0, 0, 640); pg.addColorStop(0, "#fbefcf"); pg.addColorStop(0.7, "#ecd3a0"); pg.addColorStop(1, "#b98a52");
  g.fillStyle = pg; g.beginPath(); edge.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); g.lineWidth = 6; g.strokeStyle = "#5a3a1e"; g.stroke();
  g.save(); g.clip(); for (let k = 0; k < 6; k++) { g.fillStyle = "rgba(150,100,50,0.08)"; g.beginPath(); g.arc(-400 + rnd(k, 1) * 800, -400 + rnd(k, 2) * 800, 60 + 80 * rnd(k, 3), 0, Math.PI * 2); g.fill(); } g.restore();
  // title cartouche
  g.fillStyle = "#3a2410"; g.font = "italic 900 40px Georgia, serif"; g.textAlign = "center"; g.fillText("The Steel Ball Run · 1890", 0, -395);
  g.strokeStyle = "#3a2410"; g.lineWidth = 3; g.beginPath(); g.moveTo(-230, -380); g.lineTo(230, -380); g.stroke();
  // USA landmass
  const us: [number, number][] = [[-410, -190], [-330, -250], [-200, -250], [-40, -235], [140, -245], [250, -290], [330, -300], [400, -250], [420, -170], [370, -110], [395, -20], [345, 70], [290, 150], [245, 240], [190, 175], [90, 190], [-20, 250], [-110, 220], [-180, 160], [-300, 130], [-395, 60], [-430, -60]];
  g.save(); g.beginPath(); us.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = "#e6c98c"; g.fill(); g.clip();
  // regions: desert tint (southwest), plains, forests (east)
  g.fillStyle = "rgba(220,140,70,0.35)"; g.beginPath(); g.ellipse(-280, 80, 200, 160, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = "rgba(120,160,80,0.28)"; g.beginPath(); g.ellipse(280, -60, 200, 220, 0, 0, Math.PI * 2); g.fill();
  // Rocky Mountains (little triangle peaks with snow caps)
  for (let k = 0; k < 14; k++) { const mx = -230 + (k % 5) * 30 + (k > 6 ? 24 : 0), my = -200 + Math.floor(k / 2) * 40 + (k % 2) * 16; g.fillStyle = "#9a7a5a"; g.beginPath(); g.moveTo(mx - 20, my + 16); g.lineTo(mx, my - 18); g.lineTo(mx + 20, my + 16); g.fill(); g.fillStyle = "#fffaf0"; g.beginPath(); g.moveTo(mx - 6, my - 6); g.lineTo(mx, my - 18); g.lineTo(mx + 6, my - 6); g.fill(); g.strokeStyle = "#5a3a1e"; g.lineWidth = 2; g.beginPath(); g.moveTo(mx - 20, my + 16); g.lineTo(mx, my - 18); g.lineTo(mx + 20, my + 16); g.stroke(); }
  // Mississippi river + tributaries
  g.strokeStyle = "#4a8ac0"; g.lineWidth = 5; g.beginPath(); g.moveTo(110, -230); for (let y = -230; y <= 200; y += 20) g.lineTo(110 + 14 * Math.sin(y * 0.05), y); g.stroke();
  g.lineWidth = 3; g.beginPath(); g.moveTo(110, -20); g.quadraticCurveTo(-20, -60, -120, -110); g.stroke(); g.beginPath(); g.moveTo(112, 60); g.quadraticCurveTo(200, 20, 280, 40); g.stroke();
  // great lakes
  g.fillStyle = "#6aa8d8"; for (const [lx, ly, rx, ry] of [[190, -205, 40, 14], [245, -190, 30, 22], [295, -170, 34, 12]] as number[][]) { g.beginPath(); g.ellipse(lx, ly, rx, ry, 0.3, 0, Math.PI * 2); g.fill(); }
  // dashed state lines
  g.setLineDash([8, 8]); g.strokeStyle = "rgba(90,60,30,0.35)"; g.lineWidth = 2; for (const xx of [-300, -180, -60, 60, 180, 300]) { g.beginPath(); g.moveTo(xx, -300); g.lineTo(xx + 20, 300); g.stroke(); } g.setLineDash([]);
  g.restore();
  g.beginPath(); us.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.lineWidth = 6; g.strokeStyle = "#6a4a2a"; g.stroke();
  // ocean waves
  g.strokeStyle = "rgba(60,110,160,0.5)"; g.lineWidth = 3; for (const [wx, wy] of [[-450, 120], [-440, 200], [430, 60], [440, 140], [-60, 330]]) { g.beginPath(); g.moveTo(wx - 20, wy); g.quadraticCurveTo(wx - 10, wy - 8, wx, wy); g.quadraticCurveTo(wx + 10, wy + 8, wx + 20, wy); g.stroke(); }
  // compass rose (spinning in slowly)
  g.save(); g.translate(330, 320); g.rotate((1 - ease(draw * 2)) * 2.5); g.fillStyle = "#c8342e"; g.strokeStyle = "#3a2410"; g.lineWidth = 3;
  for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 2); g.beginPath(); g.moveTo(0, -70); g.lineTo(14, 0); g.lineTo(-14, 0); g.closePath(); g.fillStyle = k % 2 ? "#f4e4c0" : "#c8342e"; g.fill(); g.stroke(); }
  g.beginPath(); g.arc(0, 0, 40, 0, Math.PI * 2); g.stroke(); g.fillStyle = "#3a2410"; g.font = "900 24px Georgia, serif"; g.textAlign = "center"; g.fillText("N", 0, -80); g.restore();
  // route San Diego → New York: glow + dashes drawing on; 9 stage flags pop as the line reaches them
  const route: [number, number][] = [[-380, 100], [-300, 40], [-210, 10], [-110, -20], [0, -40], [100, -50], [190, -100], [270, -150], [340, -180]];
  const pts: [number, number][] = []; for (let i = 0; i < route.length - 1; i++) for (let k = 0; k < 10; k++) { const u = k / 10; pts.push([lerp(route[i][0], route[i + 1][0], u), lerp(route[i][1], route[i + 1][1], u) - 18 * Math.sin(u * Math.PI)]); }
  pts.push(route[route.length - 1]);
  const n = Math.max(2, Math.floor(draw * (pts.length - 1)) + 1), seg = pts.slice(0, n);
  g.save(); g.globalCompositeOperation = "lighter"; g.strokeStyle = "rgba(255,120,80,0.35)"; g.lineWidth = 22; g.lineCap = "round"; g.beginPath(); seg.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); g.restore();
  g.setLineDash([20, 14]); g.lineDashOffset = -t * 40; g.lineWidth = 9; g.strokeStyle = "#c8342e"; g.beginPath(); seg.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); g.setLineDash([]);
  route.forEach(([x, y], i) => { const at = i / (route.length - 1), pop = back((draw - at) / 0.08, 2.4); if (pop <= 0) return;
    g.save(); g.translate(x, y); g.scale(pop, pop); g.strokeStyle = "#3a2410"; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -46); g.stroke();
    g.fillStyle = i === 0 || i === route.length - 1 ? "#c8342e" : "#2f5fae"; g.beginPath(); g.moveTo(0, -46); g.lineTo(34, -36); g.lineTo(0, -26); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "#fffaf0"; g.font = "900 16px sans-serif"; g.textAlign = "center"; if (i > 0 && i < route.length - 1) g.fillText(String(i), 13, -32);
    g.fillStyle = "#3a2410"; g.beginPath(); g.arc(0, 0, 7, 0, Math.PI * 2); g.fill(); g.restore(); });
  // little galloping horse icon riding the line
  const hp = seg[seg.length - 1]; g.save(); g.translate(hp[0], hp[1] - 30 - Math.abs(Math.sin(t * 14)) * 8); g.scale(0.16, 0.16); drawHorse(g, "yours", 0, 0, 1, t, t * 12, 1, "calm"); g.restore();
  g.fillStyle = "#1e1418"; g.font = "900 30px Georgia, serif"; g.textAlign = "center"; g.fillText("SAN DIEGO", -330, 160); if (draw > 0.95) g.fillText("NEW YORK", 330, -230);
  // live distance counter on a tag
  const km = Math.round(6000 * draw); g.save(); g.translate(-250, 330); g.rotate(-0.05); g.fillStyle = "#fbefcf"; g.strokeStyle = "#3a2410"; g.lineWidth = 5; g.beginPath(); g.roundRect(-150, -40, 300, 80, 12); g.fill(); g.stroke(); g.fillStyle = "#c8342e"; g.font = "900 46px 'Courier New', monospace"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(`${km.toLocaleString("en-US")} km`, 0, 3); g.restore();
  g.restore();
  for (let k = 0; k < 8; k++) sparkle(g, 200 + rnd(k, 1) * 700, 500 + rnd(k, 2) * 800, 6 + 10 * Math.abs(Math.sin(t * 3 + k)), "#fff6d0");
  vignette(g, 0.55, "#000000");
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
const nailShot = (g: G, x: number, y: number, r: number, T: number) => { g.save(); g.translate(x, y);
  g.strokeStyle = "rgba(255,180,220,0.6)"; g.lineWidth = r * 0.5; g.beginPath(); g.moveTo(-r * 6, 0); g.lineTo(-r, 0); g.stroke();
  for (let k = 0; k < 3; k++) { g.strokeStyle = `rgba(255,120,190,${0.7 - k * 0.2})`; g.lineWidth = 3; g.beginPath(); g.ellipse(-r * (1.5 + k * 1.4), 0, r * 0.5, r * (1.2 + k * 0.3), 0, 0, Math.PI * 2); g.stroke(); }
  g.rotate(T * 40); g.fillStyle = "#ffd8e8"; g.strokeStyle = "#1e1418"; g.lineWidth = 3; g.beginPath(); g.ellipse(0, 0, r, r * 0.8, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  g.strokeStyle = "#e0508a"; g.lineWidth = 3; g.beginPath(); for (let a = 0; a < 9; a += 0.3) { const rr = r * 0.9 * (a / 9); if (a) g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr * 0.8); else g.moveTo(0, 0); } g.stroke(); g.restore(); };
const SH: Shot[] = [
  { id: "start", a: 0, b: 5.34, draw: (g, t, T) => {
    const zin = 1.55 - 0.53 * ease(t / 0.9);  // crash in on the BANG, then pull back
    g.save(); if (t < 0.5) shake(g, 22 * (1 - t / 0.5), Math.floor(t * 30)); g.translate(540, 1500); g.scale(zin, zin); g.translate(-540, -1500);
    BG(g, (lg) => beachSet(lg, T, t * 20));
    ride(g, "valkyrie", "gyro", 210, 1400, 0.5, T * 5, 0.22, [[0, "cool"], [2.0, "smug"], [3.6, "smirk"]], M.idle(T, 1));
    ride(g, "slowdancer", "johnny", 860, 1420, 0.5, T * 5 + 1, 0.2, [[0, "intense"], [3.0, "cool"]], M.idle(T, 2));
    ride(g, "yours", "you", 560, 1790, 0.92, T * 5, 0.2, [[0, "shock"], [0.7, "intense"], [1.18, "talk"], [2.2, "shock"], [2.9, "worried"], [4.4, "grin"]], M.idle(T), T < 0.8 ? "scared" : "calm");
    // hats & confetti flying up from the crowd
    for (let k = 0; k < 26; k++) { const u = clamp((t - 0.05) / 2.2), x = 60 + rnd(k, 1) * 960, y = 900 - u * (500 + 500 * rnd(k, 2)) + u * u * 600, r = u * (6 + 8 * rnd(k, 3));
      if (u <= 0 || u >= 1) continue; g.save(); g.translate(x + Math.sin(t * 4 + k) * 30, y); g.rotate(t * 6 + k); g.fillStyle = ["#c8342e", "#f4ead0", "#2f5fae", "#f2c034"][k % 4]; g.fillRect(-r, -r * 0.5, r * 2, r); g.restore(); }
    g.restore();
    // BANG! — starting pistol burst + smoke puffs (first 0.9 s)
    if (t < 0.9) { const k = back(t / 0.12, 2.5) * (1 - clamp((t - 0.55) / 0.35)), x0 = 300, y0 = 560;
      for (let j = 0; j < 7; j++) { const u = clamp(t / 0.9), a = j * 0.9; g.fillStyle = `rgba(240,236,228,${0.8 * (1 - u)})`; g.beginPath(); g.arc(x0 + Math.cos(a) * 120 * u + 40 * u, y0 - 60 * u + Math.sin(a) * 60 * u, 40 + 70 * u, 0, Math.PI * 2); g.fill(); }
      if (k > 0) { g.save(); g.translate(x0, y0); g.scale(k, k); g.rotate(-0.12);
        g.beginPath(); for (let j = 0; j < 24; j++) { const a = (j / 24) * Math.PI * 2, r = j % 2 ? 150 : 250 + 30 * Math.sin(j * 3); if (j) g.lineTo(Math.cos(a) * r * 1.3, Math.sin(a) * r); else g.moveTo(Math.cos(a) * r * 1.3, Math.sin(a) * r); } g.closePath();
        g.fillStyle = "#ffd23a"; g.fill(); g.lineWidth = 12; g.strokeStyle = "#c8342e"; g.stroke();
        g.font = "900 120px 'Arial Black', Impact, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 22; g.strokeStyle = "#1e1418"; g.strokeText("BANG!", 0, 6); g.fillStyle = "#ffffff"; g.fillText("BANG!", 0, 6); g.restore(); } }
    if (t < 0.12) flashOver(g, "#ffffff", 0.9 * (1 - t / 0.12));
    stamp(g, "1890", 540, 760, back((t - 0.22) / 0.25, 2.4) * (1 - clamp((t - 1.0) / 0.25)), "#f2c034", -0.08, 190);
  } },
  { id: "prize", a: 5.34, b: 8.16, draw: (g, t, T, f) => {
    BG(g, (lg) => beachSet(lg, T, 0), 6);
    if (T > 6.0 && T < 6.34) { const k = (T - 6.0) / 0.34; g.save(); g.strokeStyle = `rgba(255,240,170,${0.8 * (1 - k)})`; g.lineWidth = 8; g.setLineDash([24, 18]); g.beginPath(); g.arc(540, 520, 80 + 260 * (1 - k), 0, Math.PI * 2); g.stroke(); g.restore(); }   // anticipation ring
    const drop = back((T - 6.3) / 0.35, 2), on = clamp((T - 6.3) / 0.2);
    // rotating gold sunburst behind the sign
    if (on > 0) { g.save(); g.translate(540, 520); g.rotate(T * 0.5); g.globalAlpha = on; for (let k = 0; k < 24; k++) { g.rotate(Math.PI / 12); g.fillStyle = k % 2 ? "rgba(255,214,80,0.55)" : "rgba(255,245,190,0.35)"; g.beginPath(); g.moveTo(0, 0); g.lineTo(-90, -1500); g.lineTo(90, -1500); g.closePath(); g.fill(); } g.restore(); glow(g, 540, 520, 600, "#fff2b0", 0.7 * on); }
    // the sign: embossed gold plate, rivets, shine sweep
    g.save(); g.translate(540, lerp(-300, 520, drop)); g.rotate(Math.sin(T * 5) * 0.04 * Math.exp(-(T - 6.3)));
    const pl = g.createLinearGradient(0, -130, 0, 130); pl.addColorStop(0, "#fff2a0"); pl.addColorStop(0.45, "#f2c034"); pl.addColorStop(1, "#b8801a");
    g.fillStyle = "rgba(40,20,0,0.35)"; g.beginPath(); g.roundRect(-430, -118, 880, 260, 34); g.fill();
    g.fillStyle = pl; g.strokeStyle = "#1e1418"; g.lineWidth = 10; g.beginPath(); g.roundRect(-440, -130, 880, 260, 34); g.fill(); g.stroke();
    g.strokeStyle = "#a8701a"; g.lineWidth = 6; g.beginPath(); g.roundRect(-410, -102, 820, 204, 22); g.stroke();
    for (const [rx, ry] of [[-400, -92], [400, -92], [-400, 92], [400, 92]]) { g.fillStyle = "#fff4c0"; g.beginPath(); g.arc(rx, ry, 10, 0, Math.PI * 2); g.fill(); g.lineWidth = 3; g.strokeStyle = "#8a5a10"; g.stroke(); }
    g.font = "900 128px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#6a4210"; g.fillText("$50,000,000", 4, 22); g.fillStyle = "#fff6c8"; g.fillText("$50,000,000", 0, 14);
    g.lineWidth = 3; g.strokeStyle = "#8a5a10"; g.strokeText("$50,000,000", 0, 14);
    g.save(); g.beginPath(); g.roundRect(-440, -130, 880, 260, 34); g.clip(); const sw = ((T - 6.4) * 900) % 2400 - 700; g.fillStyle = "rgba(255,255,255,0.55)"; g.beginPath(); g.moveTo(sw, -140); g.lineTo(sw + 90, -140); g.lineTo(sw - 30, 140); g.lineTo(sw - 120, 140); g.closePath(); g.fill(); g.restore();
    g.restore();
    // coin shower + fluttering bills
    if (T > 6.34) for (let k = 0; k < 34; k++) { const u = ((T - 6.34) * (0.5 + 0.3 * rnd(k, 1)) + rnd(k, 2)) % 1, x = rnd(k, 3) * W, y = -80 + u * (H + 160), sp = Math.cos((T * 6 + k) * 1.3);
      g.save(); g.translate(x + Math.sin(T * 2 + k) * 30, y); if (k % 4 === 0) { g.rotate(Math.sin(T * 3 + k) * 0.6); g.fillStyle = "#6ab86a"; g.strokeStyle = "#1e4a1e"; g.lineWidth = 3; g.fillRect(-36, -18, 72, 36); g.strokeRect(-36, -18, 72, 36); g.fillStyle = "#1e4a1e"; g.font = "900 22px Georgia"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("$", 0, 1); }
      else { g.scale(sp, 1); g.fillStyle = "#f2c034"; g.strokeStyle = "#8a5a10"; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 22, 0, Math.PI * 2); g.fill(); g.stroke(); g.fillStyle = "#fff4b0"; g.beginPath(); g.arc(-6, -6, 7, 0, Math.PI * 2); g.fill(); } g.restore(); }
    for (let k = 0; k < 16; k++) sparkle(g, 140 + rnd(k, 1) * 800, 300 + rnd(k, 2) * 900, 12 + 18 * Math.abs(Math.sin(T * 4 + k)), "#fff6c0");
    put(g, "you", 540, 2400, 1.5, [[5.34, "talk"], [5.9, "neutral"], [6.34, "shock"], [6.9, "laugh"], [7.6, "grin"]], M.wave(T, clamp((T - 6.5) / 0.3)));
    if (T > 6.34) for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * 0.42 + Math.sin(T * 2 + k) * 0.05, r = 330 + 30 * Math.sin(T * 4 + k * 1.7), pop = back((T - 6.34 - k * 0.05) / 0.25, 2.4);
      stamp(g, "$", 540 + Math.cos(a) * r, 1430 + Math.sin(a) * r * 0.9, pop * (0.85 + 0.25 * (k % 2)), "#f2c034", Math.sin(T * 3 + k) * 0.2, 150); }
  } },
  { id: "crowd", a: 8.16, b: 14.44, draw: (g, t, T) => {
    const k = ease((T - 10.6) / 2.4), zoom = lerp(1.3, 0.96, k);
    vgrad(g, [[0, "#ff9e6a"], [0.3, "#ffd39a"], [0.46, "#d8b47a"], [1, "#c8a068"]]);
    g.save(); g.translate(540, 1300); g.scale(zoom, zoom); g.translate(-540, -1300);
    BG(g, (lg) => beachSet(lg, T, 0), 2.5 + 3 * k);
    // depth rows: far = small & dense, near = bigger & sparse; jittered positions; every horse has a rider; gap kept around you
    const riders: Who[] = ["gyro", "johnny", "diego", "you"], kinds: HorseKind[] = ["valkyrie", "slowdancer", "yours"];
    const crowd: [number, number, number, number][] = [];
    for (let row = 0; row < 6; row++) { const y = 1080 + row * 95, hs = 0.22 + row * 0.055, step = 230 + row * 45; for (let i = -6; i < 14; i++) {
      const x = i * step + (row % 2) * step * 0.5 + (rnd(i + 50, row) - 0.5) * step * 0.5, yy = y + (rnd(i + 70, row) - 0.5) * 40;
      if (Math.abs(x - 560) < 330 && yy > 1350) continue; if (row < 2 && k < 0.15 && Math.abs(x - 540) > 700) continue; crowd.push([x, yy, hs, (i + 6) * 7 + row]); } }
    crowd.sort((p, q) => p[1] - q[1]).forEach(([x, y, hs, id]) => ride(g, kinds[id % 3], riders[id % 4], x, y, hs, T * (4 + (id % 3)) + id, 0.16, [[0, ["cool", "intense", "smug", "neutral"][id % 4]]], M.idle(T, id), "calm", true));
    ride(g, "yours", "you", 560, 1790, 0.92, T * 5, 0.18, [[8.16, "cool"], [9.2, "smug"], [11.0, "shock"], [12.6, "fear"]], M.idle(T), T > 11 ? "scared" : "calm");
    g.restore();
    stamp(g, "500", 540, 420, back((T - 9.2) / 0.25, 2) * (T < 10.94 ? 1 : Math.max(0, 1 - (T - 10.94) * 6)), "#2f5fae");
    stamp(g, "3,852", 540, 420, back((T - 11.0) / 0.3, 2), "#c8342e", -0.08, 150);
    if (T > 10.94) { g.save(); g.strokeStyle = "#c8342e"; g.lineWidth = 16; g.globalAlpha = clamp((T - 10.94) / 0.1) * (T < 11.05 ? 1 : 0); g.beginPath(); g.moveTo(380, 470); g.lineTo(700, 370); g.stroke(); g.restore(); }
  } },
  { id: "map", a: 14.44, b: 18.54, draw: (g, t, T) => {
    parchmentMap(g, T, ease((T - 14.6) / 2.6));
    stamp(g, "≈ 6,000 KM", 540, 300, back((T - 16.4) / 0.3, 2), "#c8342e", -0.06, 110);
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
    // a detective-board desk: old photo pinned, flash-powder pop, map scrap with a red string, calendar ticking off 14 days
    vgrad(g, [[0, "#3a2416"], [1, "#1a0e08"]]); g.strokeStyle = "rgba(0,0,0,0.3)"; g.lineWidth = 4; for (let y = 0; y < H; y += 70) { g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(300, y + 20, 700, y - 20, W, y + 8); g.stroke(); }
    const push = 1 + 0.08 * ease(t / 5);
    g.save(); g.translate(540, 760); g.scale(push, push); g.rotate(-0.035 + 0.01 * Math.sin(t)); const pop = back(t / 0.3, 2); g.scale(pop, pop);
    // photo content (drawn in colour into a layer, then aged to sepia)
    const ph = layer("photo1893"), pg = ph.g as G;
    pg.save(); vgrad(pg, [[0, "#c9d2d8"], [0.45, "#e8e2d0"], [0.5, "#b8a070"], [1, "#8a6a40"]]);
    for (let k = 0; k < 4; k++) butte(pg, 160 + k * 300, 880, 360, 160 + 60 * rnd(k, 3), "#a88a6a", "rgba(60,40,20,0.3)", k + 40);
    pg.fillStyle = "#f2ead6"; pg.strokeStyle = "#2a1a10"; pg.lineWidth = 6; pg.fillRect(230, 520, 620, 110); pg.strokeRect(230, 520, 620, 110); pg.fillStyle = "#2a1a10"; pg.font = "900 54px Georgia, serif"; pg.textAlign = "center"; pg.fillText("CHADRON → CHICAGO", 540, 595);
    for (const [x, y] of [[220, 520], [860, 520]]) { pg.fillRect(x - 8, y, 16, 420); }
    const cast: Who[] = ["you", "gyro", "diego", "johnny", "you", "gyro", "you", "diego", "johnny"], kinds: HorseKind[] = ["yours", "valkyrie", "slowdancer"];
    for (let i = 0; i < 9; i++) { const row = i % 2, x = 80 + i * 115, y = 1180 + row * 60; ride(pg, kinds[i % 3], cast[i], x, y, 0.34 + row * 0.04, i * 1.7, 0, [[0, ["cool", "smug", "neutral"][i % 3]]], M.idle(0, i), "calm", true); }
    pg.restore();
    g.save(); g.fillStyle = "rgba(0,0,0,0.5)"; g.fillRect(-420, -500, 880, 1010); g.fillStyle = "#f4ead2"; g.fillRect(-440, -520, 880, 1010);
    g.beginPath(); g.rect(-400, -480, 800, 800); g.clip(); g.filter = "sepia(1) contrast(1.15) brightness(0.92) saturate(0.8)"; g.drawImage(ph.c, 0, 380, W, 1000, -400 - t * 12, -480, 860, 800); g.filter = "none";
    // grain, scratches, burnt corners, flicker
    for (let k = 0; k < 160; k++) { g.fillStyle = `rgba(40,25,10,${0.25 * rnd(k, Math.floor(T * 12))})`; g.fillRect(-400 + rnd(k, 7 + Math.floor(T * 12)) * 800, -480 + rnd(k, 9 + Math.floor(T * 12)) * 800, 3, 3); }
    g.strokeStyle = "rgba(250,240,220,0.5)"; g.lineWidth = 2; for (let k = 0; k < 3; k++) { const x = -400 + rnd(k, Math.floor(T * 8)) * 800; g.beginPath(); g.moveTo(x, -480); g.lineTo(x + 20, 320); g.stroke(); }
    const vg = g.createRadialGradient(0, -80, 200, 0, -80, 640); vg.addColorStop(0, "rgba(60,30,10,0)"); vg.addColorStop(1, "rgba(60,30,10,0.75)"); g.fillStyle = vg; g.fillRect(-400, -480, 800, 800);
    g.fillStyle = `rgba(255,240,210,${0.05 + 0.05 * Math.sin(T * 30)})`; g.fillRect(-400, -480, 800, 800);
    g.restore();
    g.fillStyle = "#3a2a1a"; g.font = "italic 900 40px Georgia, serif"; g.textAlign = "center"; g.fillText("The Great Cowboy Race, 1893", 0, 410);
    for (const [px2, py2] of [[-380, -500], [380, -500]]) { g.fillStyle = "#c8342e"; g.beginPath(); g.arc(px2, py2, 16, 0, Math.PI * 2); g.fill(); g.strokeStyle = "#1e1418"; g.lineWidth = 4; g.stroke(); g.fillStyle = "#ff9a9a"; g.beginPath(); g.arc(px2 - 5, py2 - 5, 5, 0, Math.PI * 2); g.fill(); }
    g.restore();
    // old box camera + flash powder burst (start)
    if (t < 1.2) { const u = clamp(t / 1.2); g.save(); g.translate(170, 1640); g.rotate(-0.1); g.fillStyle = "#3a2a20"; g.strokeStyle = "#0c0806"; g.lineWidth = 6; g.fillRect(-90, -70, 180, 140); g.strokeRect(-90, -70, 180, 140); g.fillStyle = "#1e1418"; g.beginPath(); g.arc(0, 0, 44, 0, Math.PI * 2); g.fill(); g.fillStyle = "#8ab8e8"; g.beginPath(); g.arc(-10, -10, 14, 0, Math.PI * 2); g.fill();
      for (let k = 0; k < 6; k++) { g.fillStyle = `rgba(240,236,228,${0.7 * (1 - u)})`; g.beginPath(); g.arc(-40 + k * 20, -120 - u * 200 - k * 15, 30 + 60 * u, 0, Math.PI * 2); g.fill(); } g.restore(); }
    // red string route scrap + calendar
    const mp = back((T - 34.6) / 0.3, 2); if (mp > 0) { g.save(); g.translate(250, 1420); g.rotate(0.06); g.scale(mp, mp); g.fillStyle = "#f2e2b8"; g.strokeStyle = "#5a3a1e"; g.lineWidth = 4; g.fillRect(-170, -120, 340, 240); g.strokeRect(-170, -120, 340, 240);
      const dr = clamp((T - 34.8) / 0.6); g.strokeStyle = "#c8342e"; g.lineWidth = 7; g.setLineDash([14, 10]); g.beginPath(); g.moveTo(-120, 60); g.quadraticCurveTo(0, -60 * dr, -120 + 240 * dr, 60 - 120 * dr); g.stroke(); g.setLineDash([]);
      g.fillStyle = "#1e1418"; g.font = "900 26px Georgia"; g.textAlign = "center"; g.fillText("Chadron", -100, 100); if (dr > 0.9) g.fillText("Chicago", 100, -80); g.restore(); }
    const cal = back((T - 35.75) / 0.3, 2); if (cal > 0) { g.save(); g.translate(800, 1420); g.rotate(-0.05); g.scale(cal, cal); g.fillStyle = "#f6f2e8"; g.strokeStyle = "#1e1418"; g.lineWidth = 6; g.fillRect(-190, -150, 380, 300); g.strokeRect(-190, -150, 380, 300); g.fillStyle = "#c8342e"; g.fillRect(-190, -150, 380, 60); g.fillStyle = "#fff"; g.font = "900 34px sans-serif"; g.textAlign = "center"; g.fillText("14 DAYS", 0, -108);
      const nx = Math.floor(clamp((T - 35.9) / 1.0) * 14); for (let d = 0; d < 14; d++) { const cx = -150 + (d % 7) * 50, cy = -50 + Math.floor(d / 7) * 100; g.fillStyle = "#1e1418"; g.font = "900 30px sans-serif"; g.fillText(String(d + 1), cx, cy + 10); if (d < nx) { g.strokeStyle = "#c8342e"; g.lineWidth = 6; g.beginPath(); g.moveTo(cx - 18, cy - 18); g.lineTo(cx + 18, cy + 18); g.moveTo(cx + 18, cy - 18); g.lineTo(cx - 18, cy + 18); g.stroke(); } } g.restore(); }
    stamp(g, "1,000 MILES", 540, 1110, back((T - 35.1) / 0.3, 2), "#c8342e", -0.08, 96);
    if (t < 0.15) flashOver(g, "#ffffff", 1 - t / 0.15);
    vignette(g, 0.5, "#000000");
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
    // JoJo-style stand intro: pink/purple star backdrop, Johnny pops in, Tusk rises behind him, then spinning nail bullets blast a row of tin cans
    vgrad(g, [[0, "#2a0e3a"], [0.5, "#5a1a5a"], [1, "#1a0820"]]);
    g.save(); g.translate(400, 900); g.rotate(T * 0.15); for (let k = 0; k < 20; k++) { g.rotate(Math.PI / 10); g.fillStyle = k % 2 ? "rgba(255,120,190,0.16)" : "rgba(120,60,200,0.12)"; g.beginPath(); g.moveTo(0, 0); g.lineTo(-120, -1600); g.lineTo(120, -1600); g.closePath(); g.fill(); } g.restore();
    for (let k = 0; k < 16; k++) { const x = (rnd(k, 1) * W + T * 30 * (k % 3 + 1)) % W, y = rnd(k, 2) * H; g.save(); g.globalAlpha = 0.25; g.translate(x, y); g.rotate(T + k); g.fillStyle = "#ffd0e8"; g.beginPath(); for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5, rr = i % 2 ? 8 : 20; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.fill(); g.restore(); }
    // fence post with tin cans on the right
    const hitAt = [43.12, 43.3, 43.48, 43.66];
    g.fillStyle = "#4a2a1a"; g.strokeStyle = "#1e1418"; g.lineWidth = 6; g.fillRect(780, 1180, 300, 34); g.strokeRect(780, 1180, 300, 34); for (const px2 of [800, 1040]) { g.fillRect(px2, 1180, 26, 500); g.strokeRect(px2, 1180, 26, 500); }
    for (let k = 0; k < 4; k++) { const ht = hitAt[k], u = clamp((T - ht) / 0.8), x = 810 + k * 68 + u * (120 + 40 * k), y = 1130 - u * 500 + u * u * 900; g.save(); g.translate(x, y); g.rotate(u * (6 + k)); g.fillStyle = ["#c8c8d0", "#c8342e", "#3a8ac8", "#e8b030"][k]; g.strokeStyle = "#1e1418"; g.lineWidth = 5; g.fillRect(-24, -48, 48, 96); g.strokeRect(-24, -48, 48, 96); g.fillStyle = "rgba(255,255,255,0.45)"; g.fillRect(-16, -44, 8, 88);
      if (T > ht) { g.fillStyle = "#1e1418"; g.beginPath(); g.arc(0, 0, 9, 0, Math.PI * 2); g.fill(); g.strokeStyle = "#ff7ab8"; g.lineWidth = 3; g.beginPath(); for (let a = 0; a < 12; a += 0.4) g.lineTo(Math.cos(a) * a * 2.2, Math.sin(a) * a * 2.2); g.stroke(); } g.restore(); }
    // Tusk rises behind Johnny (anticipation ring → flash ring → pop with overshoot)
    const tp = back((T - 42.45) / 0.3, 2.2);
    if (T > 42.2 && T < 42.5) { g.save(); g.setLineDash([18, 14]); g.lineDashOffset = -T * 200; g.strokeStyle = "#ff9ad0"; g.lineWidth = 8; g.beginPath(); g.arc(560, 900, 160 * (1 + 0.1 * Math.sin(T * 40)), 0, Math.PI * 2); g.stroke(); g.restore(); }
    if (T > 42.45 && T < 42.75) { const u = (T - 42.45) / 0.3; g.strokeStyle = `rgba(255,240,250,${1 - u})`; g.lineWidth = 30 * (1 - u); g.beginPath(); g.arc(560, 900, 160 + 400 * u, 0, Math.PI * 2); g.stroke(); }
    if (tp > 0) { g.save(); glow(g, 560, 900, 360, "#ff7ab8", 0.5 * clamp(tp)); g.translate(560, 900); g.scale(tp, tp); drawTusk(g, 0, 0, 1.9, T); g.restore(); }
    // Johnny (seated, never standing) — points and fires from his fingertips
    const aim = clamp((T - 42.85) / 0.18), recoil = hitAt.reduce((m, h) => Math.max(m, Math.exp(-Math.max(0, T - h + 0.12) * 18) * (T > h - 0.12 ? 1 : 0)), 0);
    const arms: Arms = M.mixArms(M.idle(T, 2), [M.idle(T, 2)[0], M.A(92 + 8 * recoil, 4, "point")], aim);
    const pin = back((T - 41.91) / 0.3, 2);
    g.save(); g.translate(300, 1700); g.scale(pin, pin); g.translate(-300, -1700);
    put(g, "johnny", 300, 1700, 1.05, [[41.91, "cool"], [42.4, "intense"], [42.9, "menacing"], [43.7, "smirk"]], arms, { sit: 1 });
    g.restore();
    const fx = 300 + 360 * 1.05 * 0.62, fy = 1700 - 600 * 1.05;
    for (const ht of hitAt) { const u = (T - (ht - 0.12)) / 0.12; if (u > 0 && u < 1) nailShot(g, lerp(fx, 830 + hitAt.indexOf(ht) * 68, u), lerp(fy, 1130, u), 16, T); if (u >= 0 && u < 0.35) { glow(g, fx, fy, 120, "#ff9ad0", 0.8 * (1 - u / 0.35)); } if (T > ht && T < ht + 0.12) flashOver(g, "#ffe0f0", 0.25 * (1 - (T - ht) / 0.12)); }
    if (T > 43.05 && T < 43.8) { g.save(); g.globalAlpha = 0.5; for (let k = 0; k < 14; k++) { const y = 900 + rnd(k, Math.floor(T * 20)) * 500; g.strokeStyle = "#ffffff"; g.lineWidth = 3; g.beginPath(); g.moveTo(fx + 100, y); g.lineTo(fx + 100 + 300 + 200 * rnd(k, 5), y); g.stroke(); } g.restore(); }
    stamp(g, "TUSK", 760, 470, back((T - 42.5) / 0.25, 2.4), "#ff5aa8", -0.1, 150);
    if (T > 43.1) { g.save(); g.globalAlpha = clamp((T - 43.1) / 0.2); g.font = "900 44px 'Arial Black', Impact, sans-serif"; g.textAlign = "center"; g.lineWidth = 10; g.strokeStyle = "#1e1418"; g.fillStyle = "#ffd8ec"; g.strokeText("SPINNING NAIL BULLETS", 560, 620); g.fillText("SPINNING NAIL BULLETS", 560, 620); g.restore(); }
    menacing(g, T, clamp((T - 42.9) / 0.4));
  } },
  { id: "ball", a: 44.41, b: 48.27, draw: (g, t, T, f) => {
    // phases: Gyro readies → push-in on the ball as it spins up (golden spiral, aura, ripples) → impact frame + throw → ball drills a boulder and KEEPS spinning
    const zin = T < 46.6 ? 1 + 1.3 * ease((T - 45.05) / 0.45) : 1 + 1.3 * (1 - ease((T - 46.6) / 0.15)), spinK = clamp((T - 45.1) / 0.4);
    const BX = 900, BY = 880;
    const zk = clamp((zin - 1) / 1.3);
    // background stays full-frame (gentle zoom of its own) so the push-in never reveals empty canvas edges
    g.save(); const bz = 1 + 0.25 * zk; g.translate(540, 960); g.scale(bz, bz); g.translate(-540, -960); BG(g, (lg) => nightCamp(lg, T, 1), 3); g.restore();
    g.save(); g.translate(lerp(BX, 540, zk), lerp(BY, 860, zk)); g.scale(zin, zin); g.translate(-BX, -BY);
    if (spinK > 0) { g.save(); g.translate(BX, BY); g.rotate(-T * 2); for (let k = 0; k < 24; k++) { g.rotate(Math.PI / 12); g.fillStyle = k % 2 ? `rgba(120,255,140,${0.12 * spinK})` : `rgba(255,230,120,${0.08 * spinK})`; g.beginPath(); g.moveTo(0, 0); g.lineTo(-70, -1400); g.lineTo(70, -1400); g.closePath(); g.fill(); } g.restore(); }
    // boulder (left) that the ball will drill into
    const hit = T > 47.05, hu = clamp((T - 47.05) / 0.3);
    g.save(); g.translate(170, 1230); g.fillStyle = "#7a6a7a"; g.strokeStyle = "#1e1418"; g.lineWidth = 8; g.beginPath(); g.moveTo(-170, 120); g.lineTo(-150, -60); g.lineTo(-60, -150); g.lineTo(80, -140); g.lineTo(170, -30); g.lineTo(150, 120); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "rgba(0,0,0,0.25)"; g.beginPath(); g.moveTo(40, -140); g.lineTo(170, -30); g.lineTo(150, 120); g.lineTo(20, 120); g.fill();
    if (hit) { g.strokeStyle = "#1e1418"; g.lineWidth = 5; for (let k = 0; k < 7; k++) { const a = k * 0.9; g.beginPath(); g.moveTo(0, 0); for (let j = 1; j <= 5; j++) { const rr = j * 32 * hu; g.lineTo(Math.cos(a + j * 0.35) * rr, Math.sin(a + j * 0.35) * rr); } g.stroke(); } g.fillStyle = "#2a1e2a"; g.beginPath(); g.arc(0, 0, 50, 0, Math.PI * 2); g.fill(); }
    g.restore();
    put(g, "gyro", 760, 1620, 1.05, [[44.41, "smug"], [45.2, "intense"], [46.0, "grin"], [46.6, "rage"], [47.1, "smirk"]], T < 46.45 ? [M.idle(T)[0], M.A(70 + 15 * Math.sin(T * 3), 60, "open")] : [M.idle(T)[0], M.A(150, -10, "open")], { sit: 1 });
    // ball: in hand → flying with afterimages → embedded and still spinning
    if (T < 46.6) { const r = 46; if (spinK > 0) { for (let k = 0; k < 5; k++) { const u = ((T * 2.2 + k / 5) % 1); g.strokeStyle = `rgba(160,255,160,${0.7 * (1 - u) * spinK})`; g.lineWidth = 4; g.beginPath(); g.ellipse(BX, BY + Math.sin(T * 5) * 8, r * (1.2 + u * 2.6), r * (0.4 + u * 0.9), -0.3, 0, Math.PI * 2); g.stroke(); } glow(g, BX, BY, 200, "#9aff9a", 0.5 * spinK); }
      drawSteelBall(g, BX, BY + Math.sin(T * 5) * 8, r, T * (1 + 3 * spinK), spinK);
      if (spinK > 0.3) { g.save(); g.translate(BX, BY); g.rotate(T * 6); g.strokeStyle = `rgba(255,220,90,${0.9 * spinK})`; g.lineWidth = 3; g.beginPath(); let a0 = 0; for (let k = 0; k < 120; k++) { const a = k * 0.12, rr = 4 * Math.exp(0.306 * a * 0.5); if (rr > 120) break; const X = Math.cos(a) * rr, Y = Math.sin(a) * rr; if (k) g.lineTo(X, Y); else g.moveTo(X, Y); a0 = a; } g.stroke(); g.restore(); }
    } else if (!hit) { const u = ease((T - 46.6) / 0.45), x = lerp(BX, 170, u), y = lerp(BY, 1230, u) - Math.sin(u * Math.PI) * 80;
      for (let k = 6; k >= 1; k--) { const uu = Math.max(0, u - k * 0.05); g.globalAlpha = 0.12 * (7 - k); drawSteelBall(g, lerp(BX, 170, uu), lerp(BY, 1230, uu) - Math.sin(uu * Math.PI) * 80, 50, T, 1); } g.globalAlpha = 1;
      drawSteelBall(g, x, y, 56, T * 3, 1);
    } else { g.save(); g.translate(170, 1230); for (let k = 0; k < 10; k++) { const a = T * 18 + k * 0.63; g.strokeStyle = "#f6ffb0"; g.lineWidth = 4; g.beginPath(); g.moveTo(Math.cos(a) * 54, Math.sin(a) * 54); g.lineTo(Math.cos(a) * (80 + 30 * rnd(k, Math.floor(T * 20))), Math.sin(a) * (80 + 30 * rnd(k, Math.floor(T * 20)))); g.stroke(); } g.restore(); drawSteelBall(g, 170, 1230, 46, T * 3, 1);
      for (let k = 0; k < 14; k++) { const u = clamp((T - 47.05) / 0.9), a = rnd(k, 3) * Math.PI * 2; g.fillStyle = "#6a5a6a"; g.beginPath(); g.arc(170 + Math.cos(a) * 400 * u, 1230 + Math.sin(a) * 300 * u + 600 * u * u, 10 + 10 * rnd(k, 4), 0, Math.PI * 2); g.fill(); } }
    g.restore();
    if (T < 45.1 || T > 46.65) put(g, "you", 300, 1960, 1.15, [[44.41, "worried"], [46.8, "shock"], [47.3, "fear"]], M.idle(T), { sit: 1 });
    // screen-space anime FX: speed lines while spinning up, katakana spin sound, impact frame
    if (spinK > 0 && T < 46.6) { g.save(); for (let k = 0; k < 40; k++) { const a = rnd(k, Math.floor(T * 15)) * Math.PI * 2, r0 = 380 + 160 * rnd(k, 2); g.strokeStyle = "rgba(255,255,255,0.55)"; g.lineWidth = 2 + 4 * rnd(k, 3); g.beginPath(); g.moveTo(540 + Math.cos(a) * r0, 900 + Math.sin(a) * r0); g.lineTo(540 + Math.cos(a) * 1400, 900 + Math.sin(a) * 1400); g.stroke(); } g.restore();
      for (let k = 0; k < 4; k++) { g.save(); g.translate(170 + k * 70 + Math.sin(T * 30 + k) * 4, 520 + k * 40); g.rotate(-0.2); g.font = "900 96px serif"; g.lineWidth = 12; g.strokeStyle = "#1e1418"; g.fillStyle = "#7aff8a"; const ch = k ? "ル" : "ギュ"; g.globalAlpha = clamp((T - 45.3 - k * 0.12) / 0.15); g.strokeText(ch, 0, 0); g.fillText(ch, 0, 0); g.restore(); } }
    if (T > 46.6 && T < 46.67) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "difference"; g.fillStyle = "#ffffff"; g.fillRect(0, 0, W, H); g.restore(); }
    if (hit && T < 47.2) { const u = (T - 47.05) / 0.15; g.strokeStyle = `rgba(255,255,220,${1 - u})`; g.lineWidth = 24 * (1 - u); g.beginPath(); g.arc(170, 1230, 60 + 300 * u, 0, Math.PI * 2); g.stroke(); }
    if (T > 45.15) stamp(g, "SPIN", 300, 420, back((T - 45.15) / 0.3, 2) * (T < 46.6 ? 1 : 0), "#3aa84a", -0.1, 110);
    if (hit) stamp(g, "NEVER STOPS", 620, 420, back((T - 47.25) / 0.3, 2), "#3aa84a", -0.06, 90);
  } },
  { id: "alone", a: 48.27, b: 50.806, draw: (g, t, T, f) => {
    const dim = clamp((T - 48.27) / 0.8);
    BG(g, (lg) => nightCamp(lg, T, 1 - 0.5 * dim, 1), 3);
    const turn = T > 50.15;
    g.save(); g.translate(540, 1300); g.scale(1 + 0.25 * ease((T - 48.3) / 2.4), 1 + 0.25 * ease((T - 48.3) / 2.4)); g.translate(-540, -1300);
    // Diego's silhouette fades in out of the fog (with a hint of a tail), then his reptile eyes open in it
    const sil = turn ? 0 : clamp((T - 48.9) / 0.55);
    if (sil > 0) { const sl = layer("diegoSil"), sg = sl.g as G; put(sg, "diego", 850, 1560, 0.75, [[0, "menacing"]], M.idle(T, 4), { hybrid: 0.6, flat: true, noShadow: true });
      sg.setTransform(1, 0, 0, 1, 0, 0); sg.globalCompositeOperation = "source-in"; const sgr = sg.createLinearGradient(0, 900, 0, 1600); sgr.addColorStop(0, "#07040c"); sgr.addColorStop(1, "#140a22"); sg.fillStyle = sgr; sg.fillRect(0, 0, W, H); sg.globalCompositeOperation = "source-over";
      g.save(); g.setTransform(g.getTransform()); g.globalAlpha = sil; g.shadowColor = "#9a4aff"; g.shadowBlur = 40; g.drawImage(sl.c, 0, 0); g.shadowBlur = 0; g.restore(); }
    if (T > 49.45 && !turn) { const o = clamp((T - 49.45) / 0.25); for (const sd of [-1, 1]) { g.save(); g.translate(850 + sd * 46, 1080); g.scale(1, o); glow(g, 0, 0, 60, "#ffd23a", 0.5); g.fillStyle = "#ffd23a"; g.beginPath(); g.ellipse(0, 0, 26, 14, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = "#000"; g.beginPath(); g.ellipse(0, 0, 4, 13, 0, 0, Math.PI * 2); g.fill(); g.restore(); } }
    put(g, "you", 540, 1950, 1.3, [[48.27, "worried"], [49.25, "fear"], [50.15, "neutral"], [50.5, "cool"]], M.idle(T), { sit: 1 });
    g.restore();
  } },
  { id: "SCARE", a: 50.806, b: 51.706, hard: true, draw: (g, t, T, f) => {
    // Diego's face fills the screen and transforms in one push: scales spread, slit pupils, fangs grow, then he lunges
    const grow = ease(t / 0.42), lunge = back((t - 0.3) / 0.25, 1.4), u = clamp(t / 0.9);
    // JoJo palette: acid yellow / deep purple sunburst with halftone, swapping (colour inversion) on the lunge
    const inv = t > 0.3 && t < 0.42, cA = inv ? "#2a0a3a" : "#ffe03a", cB = inv ? "#ffe03a" : "#5a12a0";
    g.fillStyle = cB; g.fillRect(0, 0, W, H);
    g.save(); g.translate(540, 900); g.rotate(t * 0.8); for (let k = 0; k < 28; k++) { g.rotate((Math.PI * 2) / 28); if (k % 2) continue; g.fillStyle = cA; g.beginPath(); g.moveTo(0, 0); g.lineTo(-140, -1800); g.lineTo(140, -1800); g.closePath(); g.fill(); } g.restore();
    g.fillStyle = inv ? "rgba(255,224,58,0.35)" : "rgba(30,0,40,0.35)"; for (let y = 0; y < H; y += 34) for (let x = (y / 34) % 2 ? 17 : 0; x < W; x += 34) { const d = Math.hypot(x - 540, y - 900) / 1100; g.beginPath(); g.arc(x, y, 3 + 9 * d, 0, Math.PI * 2); g.fill(); }
    glow(g, 540, 900, 700, "#ff2a3a", 0.25 + 0.2 * Math.sin(t * 40));
    g.save(); shake(g, 34 * (1 - u * 0.5), f);
    const s = lerp(3.4, 4.2, grow) + 2.2 * Math.max(0, lunge);
    put(g, "diego", 540, 1000 + 585 * s, s, [[50.806, "intense"], [50.9, "rage"], [51.08, "roar"]], M.idle(T), { hybrid: 0.15 + 0.85 * grow, flat: true });
    g.restore();
    const { c } = layer("scareCopy"); const lc = c.getContext("2d")!; lc.setTransform(1, 0, 0, 1, 0, 0); lc.clearRect(0, 0, W, H); lc.drawImage(g.canvas, 0, 0);
    g.save(); g.globalCompositeOperation = "screen"; g.globalAlpha = 0.3 + 0.2 * Math.sin(t * 50); g.filter = "hue-rotate(-40deg)"; g.drawImage(c, 10 + 10 * Math.sin(t * 60), 0); g.restore();
    // giant purple ゴゴゴ slamming in around the face
    for (let k = 0; k < 6; k++) { const sd = k % 2 ? 1 : -1, row = Math.floor(k / 2), k2 = back((t - 0.04 - k * 0.04) / 0.12, 2.6); if (k2 <= 0) continue;
      g.save(); g.translate(540 + sd * 400 + Math.sin(t * 70 + k) * 8, 330 + row * 560 + Math.cos(t * 60 + k) * 8); g.rotate(sd * 0.12 - 0.1); g.scale(k2 * (1 + 0.15 * Math.sin(t * 30 + k)), k2 * (1 + 0.15 * Math.sin(t * 30 + k)));
      g.font = "900 260px serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.lineWidth = 40; g.strokeStyle = "#ffffff"; g.strokeText("ゴ", 0, 0); g.lineWidth = 24; g.strokeStyle = "#12001e"; g.strokeText("ゴ", 0, 0);
      const lg2 = g.createLinearGradient(0, -120, 0, 120); lg2.addColorStop(0, "#e07aff"); lg2.addColorStop(0.5, "#9a2ad8"); lg2.addColorStop(1, "#4a0a8a"); g.fillStyle = lg2; g.fillText("ゴ", 0, 0); g.restore(); }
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
const RIBBONS: [number, number, string][] = [[1.25, 5.34, "STEEL BALL RUN · 1890"], [5.34, 8.16, "GRAND PRIZE"], [8.16, 14.44, "ENTRANTS"], [14.44, 18.54, "THE ROUTE"],
  [25.52, 30.68, "REAL HORSES"], [30.68, 32.04, "NO REST"], [32.04, 37.02, "REAL HISTORY"], [41.91, 44.41, "JOHNNY JOESTAR"], [44.41, 48.27, "GYRO ZEPPELI"]];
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

// ---------------- thumbnail / cover ----------------
const thumbText = (g: G, txt: string, x: number, y: number, size: number, fill: string | CanvasGradient, rot = 0, out = 26) => {
  g.save(); g.translate(x, y); g.rotate(rot); g.font = `900 ${size}px 'Arial Black', Impact, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  g.lineWidth = out + 14; g.strokeStyle = "#ffffff"; g.strokeText(txt, 0, 0); g.lineWidth = out; g.strokeStyle = "#140a10"; g.strokeText(txt, 0, 0);
  g.fillStyle = "rgba(0,0,0,0.35)"; g.fillText(txt, 6, 8); g.fillStyle = fill; g.fillText(txt, 0, 0); g.restore();
};
/** the art (no text): sunset desert, giant Diego silhouette with glowing reptile eyes looming over the horizon, you on your horse in shock */
const thumbArt = (g: G) => {
  const T = 3.3; CUR_T = T;
  BG(g, (lg) => desertSBR(lg, T, 0, 1), 2.5);
  // red-purple dread gradient over the sky
  const dg = g.createLinearGradient(0, 300, 0, 1250); dg.addColorStop(0, "rgba(90,10,120,0.55)"); dg.addColorStop(1, "rgba(200,40,40,0)"); g.fillStyle = dg; g.fillRect(0, 0, W, 1300);
  // looming silhouette
  const sl = layer("thumbSil"), sg = sl.g as G; put(sg, "diego", 540, 1870, 1.6, [[0, "menacing"]], [M.A(30, 40, "open"), M.A(30, 40, "open")], { hybrid: 0.7, flat: true, noShadow: true });
  sg.setTransform(1, 0, 0, 1, 0, 0); sg.globalCompositeOperation = "source-in"; sg.fillStyle = "#0a0410"; sg.fillRect(0, 0, W, H); sg.globalCompositeOperation = "source-over";
  g.save(); g.shadowColor = "#b04aff"; g.shadowBlur = 60; g.drawImage(sl.c, 0, 0); g.shadowBlur = 30; g.drawImage(sl.c, 0, 0); g.restore();
  for (const sd of [-1, 1]) { g.save(); g.translate(540 + sd * 98, 846); glow(g, 0, 0, 95, "#ffd23a", 0.55); g.fillStyle = "#ffd23a"; g.beginPath(); g.ellipse(0, 0, 58, 30, sd * 0.12, 0, Math.PI * 2); g.fill(); g.fillStyle = "#ff7a1a"; g.beginPath(); g.ellipse(0, 4, 50, 20, sd * 0.12, 0, Math.PI * 2); g.fill(); g.fillStyle = "#000"; g.beginPath(); g.ellipse(0, 0, 8, 28, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(-18, -10, 7, 0, Math.PI * 2); g.fill(); g.restore(); }
  // purple ゴゴゴ
  for (const [x, y, r] of [[120, 780, -0.2], [960, 720, 0.15], [150, 1010, -0.1], [950, 980, 0.2]] as number[][]) { g.save(); g.translate(x, y); g.rotate(r); g.font = "900 150px serif"; g.textAlign = "center"; g.lineJoin = "round"; g.lineWidth = 26; g.strokeStyle = "#ffffff"; g.strokeText("ゴ", 0, 0); g.lineWidth = 14; g.strokeStyle = "#12001e"; g.strokeText("ゴ", 0, 0); g.fillStyle = "#a83ae0"; g.fillText("ゴ", 0, 0); g.restore(); }
  // you, shocked, on your horse
  ride(g, "yours", "you", 560, 1900, 1.02, 1.3, 0.5, [[0, "shock"]], [M.A(150, 60, "open"), M.A(150, 60, "open")], "scared");
  // sweat drops + shock lines
  for (const [x, y] of [[425, 1215], [655, 1205]]) { g.fillStyle = "#bfe6ff"; g.strokeStyle = "#140a10"; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y - 30); g.quadraticCurveTo(x + 18, y, x, y + 14); g.quadraticCurveTo(x - 18, y, x, y - 30); g.fill(); g.stroke(); }
  g.strokeStyle = "#ffffff"; g.lineWidth = 9; g.lineCap = "round"; for (const [a, b, c, d] of [[400, 1195, 345, 1160], [415, 1160, 390, 1100], [680, 1195, 735, 1160], [665, 1160, 690, 1100]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }
  vignette(g, 0.45, "#1a0010");
};
const thumbVertical = (g: G) => {
  thumbArt(g);
  const gold = g.createLinearGradient(0, 380, 0, 560); gold.addColorStop(0, "#fff2a0"); gold.addColorStop(0.5, "#f2c034"); gold.addColorStop(1, "#c8801a");
  thumbText(g, "WHAT IF YOU", 540, 200, 118, "#ffffff", -0.04);
  thumbText(g, "ENTERED THE", 540, 330, 104, "#ffffff", -0.04);
  thumbText(g, "STEEL BALL RUN?", 540, 470, 112, gold, -0.04, 30);
  // $50M badge
  g.save(); g.translate(830, 620); g.rotate(0.12); g.fillStyle = "#2f9a4a"; g.strokeStyle = "#140a10"; g.lineWidth = 10; g.beginPath(); g.roundRect(-180, -50, 360, 100, 22); g.fill(); g.stroke(); g.font = "900 64px 'Arial Black', Impact, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#fff6c8"; g.fillText("$50M", 0, 4); g.restore();
};
const thumbLandscape = (g: G) => {
  // build the vertical art, then lay it out 16:9 on the same 1080x1920 canvas scaled to 1080x608
  const art = layer("thumbArtFull"); thumbArt(art.g as G);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = "blur(10px) brightness(0.7)"; g.drawImage(art.c, 0, 700, W, 608, 0, 0, W, 608); g.filter = "none";
  g.drawImage(art.c, 40, 560, 1000, 1360, 560, 0, 1000 * 608 / 1360, 608);
  g.scale(0.5, 0.5);
  const gold = g.createLinearGradient(0, 640, 0, 820); gold.addColorStop(0, "#fff2a0"); gold.addColorStop(0.5, "#f2c034"); gold.addColorStop(1, "#c8801a");
  thumbText(g, "WHAT IF YOU", 560, 260, 130, "#ffffff", -0.04);
  thumbText(g, "ENTERED THE", 560, 420, 118, "#ffffff", -0.04);
  thumbText(g, "STEEL BALL", 560, 600, 140, gold, -0.04, 30);
  thumbText(g, "RUN?", 560, 780, 160, gold, -0.04, 30);
  g.save(); g.translate(560, 1010); g.rotate(-0.05); g.fillStyle = "#2f9a4a"; g.strokeStyle = "#140a10"; g.lineWidth = 12; g.beginPath(); g.roundRect(-250, -70, 500, 140, 30); g.fill(); g.stroke(); g.font = "900 90px 'Arial Black', Impact, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#fff6c8"; g.fillText("$50,000,000", 0, 6); g.restore();
  g.restore();
};
export const SBRThumb: React.FC<{ format: "vertical" | "landscape" }> = ({ format }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { const g = ref.current!.getContext("2d")! as G; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); if (format === "vertical") thumbVertical(g); else thumbLandscape(g); }, [format]);
  return <AbsoluteFill><canvas ref={ref} width={W} height={format === "vertical" ? H : 608} style={{ width: "100%", height: "100%" }} /></AbsoluteFill>;
};
