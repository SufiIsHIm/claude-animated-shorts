// Animatic: a rough moving storyboard of SHOTS.md with the locked voice, captions and timing.
// 2D only (no 3D world yet). Purpose: check pacing, gags and hook before building real scenes.
import React, { useEffect, useRef } from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Pen, drawChar, drawHand, strawHat, FACES, Who } from "./chars";
import type { Arms } from "./chars";
import * as M from "./motion";
import { deckSet, desertSet, clinicSet, skyIslandSet, stormSkySet, punchingBag } from "./sets";
import { layer as pLayer, grain, back as pBack } from "./paint";
import WORDS from "./words_locked.json";
import CUES from "./cues_locked.json";

const W = 1080, H = 1920, FPS = 30;
type G = CanvasRenderingContext2D;
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = (x: number) => { x = clamp(x); return x * x * (3 - 2 * x); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------- sets ----------
const sky = (g: G, top: string, bot: string) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, W, H); };
const clouds = (g: G, t: number, col = "rgba(255,255,255,0.85)") => {
  g.fillStyle = col;
  for (const [x, y, r] of [[200, 300, 90], [300, 280, 120], [420, 310, 80], [760, 420, 100], [880, 400, 70]]) {
    g.beginPath(); g.arc((x + t * 20) % (W + 200) - 100, y, r, 0, Math.PI * 2); g.fill();
  }
};
const deck = (g: G, t: number, storm = 0) => { deckSet(g, t, { storm, noBag: true }); };
const deckOld = (g: G, t: number, storm = 0) => {
  sky(g, storm > 0 ? lerpCol("#5aa6ef", "#3a2a5e", storm) : "#5aa6ef", storm > 0 ? lerpCol("#bfe3ff", "#7d6aa8", storm) : "#bfe3ff");
  clouds(g, t);
  if (storm > 0) { g.fillStyle = `rgba(40,30,70,${0.9 * storm})`; g.beginPath(); g.ellipse(W * 0.5, 260, 700 * storm, 220 * storm, 0, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = "#2f6fb0"; g.fillRect(0, 900, W, 140); // sea
  g.fillStyle = "#b9844f"; g.fillRect(0, 1040, W, H - 1040); // deck
  g.strokeStyle = "#7a5230"; g.lineWidth = 5;
  for (let i = -8; i <= 8; i++) { g.beginPath(); g.moveTo(W / 2 + i * 40, 1040); g.lineTo(W / 2 + i * 260, H); g.stroke(); }
  g.fillStyle = "#6b4426"; g.fillRect(860, 200, 34, 860); // mast
};
const desert = (g: G, t = 0) => { desertSet(g, t); };
const desertOld = (g: G) => {
  sky(g, "#3f8fe0", "#ffd9a0"); clouds(g, 0);
  g.fillStyle = "#c2503a"; for (const [x, w, h] of [[80, 220, 140], [700, 300, 180], [380, 140, 90]]) g.fillRect(x, 900 - h, w, h);
  g.fillStyle = "#f0a95a"; g.fillRect(0, 900, W, H - 900);
  g.fillStyle = "#5a5560"; g.beginPath(); g.moveTo(W / 2 - 20, 900); g.lineTo(W / 2 + 20, 900); g.lineTo(W + 300, H); g.lineTo(-300, H); g.fill();
  g.strokeStyle = "#f6e27a"; g.lineWidth = 10; g.setLineDash([60, 60]); g.beginPath(); g.moveTo(W / 2, 900); g.lineTo(W / 2, H); g.stroke(); g.setLineDash([]);
};
let CUR_T = 0;
const voidSet = (g: G, dark = 0) => { clinicSet(g, CUR_T, dark, dark > 0.5 ? Math.max(0, Math.sin(CUR_T * 9)) * 0.6 : 0); };
const voidSetOld = (g: G, dark = 0) => {
  g.fillStyle = dark ? lerpCol("#f4f1ea", "#2a1f4a", dark) : "#f4f1ea"; g.fillRect(0, 0, W, H);
  g.strokeStyle = dark ? `rgba(160,140,255,0.3)` : "rgba(90,140,220,0.25)"; g.lineWidth = 2;
  for (let x = 0; x < W; x += 60) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
  for (let y = 0; y < H; y += 60) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
};
const skyIsland = (g: G, t: number, purple = 0) => { skyIslandSet(g, t, purple); };
const skyIslandOld = (g: G, t: number, purple = 0) => {
  sky(g, lerpCol("#3b4fa8", "#2a0f4a", purple), lerpCol("#f3c46a", "#a03a9a", purple));
  g.fillStyle = "rgba(60,40,90,0.7)"; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(i * 220 + 40, 220 + (i % 2) * 60, 220, 90, 0, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = "#f6d77a"; g.beginPath(); g.ellipse(W / 2, 1500, 520, 170, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = "#fff0b8"; for (const [x, r] of [[300, 120], [540, 150], [780, 110]]) { g.beginPath(); g.arc(x, 1420, r, 0, Math.PI * 2); g.fill(); }
};
function lerpCol(a: string, b: string, t: number) {
  const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16), c = (s: number) => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t).toString(16).padStart(2, "0");
  return `#${c(16)}${c(8)}${c(0)}`;
}

// ---------- fx ----------
const speedLines = (g: G, cx: number, cy: number, col = "rgba(255,255,255,0.7)", n = 48, seed = 0) => {
  g.strokeStyle = col;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + Math.sin(i * 12.9898 + seed) * 0.05, r0 = 380 + ((i * 37 + seed * 13) % 200);
    g.lineWidth = 3 + (i % 4) * 2; g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.lineTo(cx + Math.cos(a) * 1500, cy + Math.sin(a) * 1500); g.stroke();
  }
};
const impact = (g: G) => { // inverted high-contrast frame
  const img = g.getImageData(0, 0, W, H), d = img.data;
  for (let i = 0; i < d.length; i += 4) { const l = 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2], v = l > 128 ? 0 : 255; d[i] = d[i + 1] = d[i + 2] = v; }
  g.putImageData(img, 0, 0);
};
const sfxCard = (g: G, text: string, x: number, y: number, s: number, col = "#ffe14a", rot = -0.12) => {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  g.font = "900 150px Impact, 'Arial Black', sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineJoin = "round"; g.lineWidth = 26; g.strokeStyle = "#22161f"; g.strokeText(text, 0, 0); g.fillStyle = col; g.fillText(text, 0, 0); g.restore();
};
const put = (g: G, who: Who, x: number, y: number, s: number, face: keyof typeof FACES, arm?: any, extra: { blink?: boolean; rot?: number; bob?: number; noHat?: boolean; skipArms?: boolean; handFill?: string; hideArm?: number; flat?: boolean } = {}) => {
  const draw = (lg: G) => { lg.save(); lg.translate(x, y); if (extra.rot) lg.rotate(extra.rot); lg.scale(s, s); lg.translate(-300, -975);
    drawChar(new Pen(lg), who, { face: FACES[face], ...(Array.isArray(arm) ? { arms: arm as Arms } : { arm }), blink: extra.blink, bob: extra.bob, noHat: extra.noHat, skipArms: extra.skipArms, handFill: extra.handFill, hideArm: extra.hideArm }); lg.restore(); };
  if (extra.flat) { draw(g); return; }
  if (!extra.rot) { g.save(); g.fillStyle = "rgba(40,15,45,0.28)"; g.filter = `blur(${Math.max(2, 7 * s)}px)`; g.beginPath(); g.ellipse(x, y - 4 * s, 175 * s, 26 * s, 0, 0, Math.PI * 2); g.fill(); g.restore(); }
  const m = g.getTransform(), { c, g: lg } = pLayer("chr"); lg.setTransform(m); draw(lg);
  const { c: hc, g: hg } = pLayer("chrHalo"), hw = Math.max(3, 8 * s * Math.hypot(m.a, m.b));
  for (let i = 0; i < 10; i++) { const an = (i / 10) * Math.PI * 2; hg.drawImage(c, Math.cos(an) * hw, Math.sin(an) * hw); }
  hg.globalCompositeOperation = "source-in"; hg.fillStyle = "#ffffff"; hg.fillRect(0, 0, W, H); hg.globalCompositeOperation = "source-over";
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(hc, 0, 0); g.drawImage(c, 0, 0); g.restore();
};
const zoom = (g: G, k: number, cx = W / 2, cy = H / 2, fn: () => void) => { g.save(); g.translate(cx, cy); g.scale(k, k); g.translate(-cx, -cy); fn(); g.restore(); };
const shake = (g: G, amt: number, f: number) => g.translate(Math.sin(f * 2.1) * amt, Math.cos(f * 1.7) * amt);
const glow = (g: G, x: number, y: number, r: number, col: string) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
const heatCol = (k: number) => k < 0.33 ? lerpCol("#ffffff", "#ff7ab8", k / 0.33) : k < 0.66 ? lerpCol("#ff7ab8", "#ff8a1e", (k - 0.33) / 0.33) : lerpCol("#ff8a1e", "#fff3a0", (k - 0.66) / 0.34);
const blinkAt = (T: number, seed = 0) => ((T + seed) % 3.1) < 0.07;

// ---------- Gatling: stretching rubber arms firing fists in a wide spray ----------
const rnd = (k: number, j: number) => { const x = Math.sin(k * 127.1 + j * 311.7) * 43758.5453; return x - Math.floor(x); };
/** front-view fist coming at the lens: knuckles on top, finger creases, thumb tucked across */
const fistFront = (g: G, x: number, y: number, r: number, fill: string, tilt: number) => {
  g.save(); g.translate(x, y); g.rotate(tilt); g.lineJoin = "round"; g.lineCap = "round";
  const lw = Math.max(3, r * 0.12), ink = "#22161f";
  const blob = (bx: number, by: number, w: number, h: number, rr: number) => { g.beginPath(); g.roundRect(bx - w / 2, by - h / 2, w, h, rr); g.fill(); g.stroke(); };
  g.fillStyle = fill; g.strokeStyle = ink; g.lineWidth = lw;
  blob(0, r * 0.15, r * 1.9, r * 1.5, r * 0.5);                                   // back of the hand / palm mass
  for (let k = 0; k < 4; k++) blob(-r * 0.69 + k * r * 0.46, -r * 0.28 + (k === 0 || k === 3 ? r * 0.06 : 0), r * 0.46, r * 0.95, r * 0.22); // four curled fingers
  g.lineWidth = lw * 0.55; for (let k = 0; k < 4; k++) { const fx = -r * 0.69 + k * r * 0.46; g.beginPath(); g.moveTo(fx - r * 0.13, -r * 0.08); g.lineTo(fx + r * 0.13, -r * 0.08); g.stroke(); } // middle knuckle creases
  g.lineWidth = lw; g.beginPath(); g.roundRect(-r * 0.95, r * 0.22, r * 1.25, r * 0.42, r * 0.21); g.fill(); g.stroke(); // thumb wrapped across
  g.restore();
};
/** px,py = character feet anchor, s = character scale (same as put); heat 0..1 tints the fists */
const gatlingSpray = (g: G, T: number, px: number, py: number, s: number, rate = 26, heat = 0) => {
  const sh = [[px - 63 * s, py - 434 * s], [px + 63 * s, py - 434 * s]], chest = [px, py - 380 * s];
  const life = 0.2, k1 = Math.floor(T * rate), items: { e: number; draw: () => void }[] = [];
  for (let k = k1 - Math.ceil(life * rate) - 2; k <= k1; k++) {
    const tk = k / rate;
    for (const [dt, al] of [[0.03, 0.18], [0.015, 0.35], [0, 1]] as [number, number][]) {
      const u = (T - dt - tk) / life; if (u < 0 || u > 1) continue;
      const e = Math.sin(Math.PI * Math.min(1, u * 1.25)) ** 0.7;        // fast out, snap back
      const side = k % 2 ? 1 : -1, s0 = sh[side > 0 ? 1 : 0];
      const th = (-200 + 220 * rnd(k, 1)) * Math.PI / 180, D = (240 + 420 * rnd(k, 2)) * s;   // wide fan around the upper body
      const tx = chest[0] + Math.cos(th) * D, ty = chest[1] + Math.sin(th) * D * 0.75 - 60 * s;
      const fx = s0[0] + (tx - s0[0]) * e, fy = s0[1] + (ty - s0[1]) * e, r = (26 + 70 * e) * s;
      const bend = (rnd(k, 3) - 0.5) * 120 * s * e;
      items.push({ e: e + (al < 1 ? -1 : 0), draw: () => {
        g.save(); g.globalAlpha = al;
        const mx = (s0[0] + fx) / 2 - (fy - s0[1]) * 0.002 * bend, my = (s0[1] + fy) / 2 + bend * 0.3;
        g.strokeStyle = "#22161f"; g.lineCap = "round"; g.lineWidth = (17 - 6 * e) * s;
        g.beginPath(); g.moveTo(s0[0], s0[1]); g.quadraticCurveTo(mx, my, fx, fy); g.stroke();
        fistFront(g, fx, fy, r, heat > 0 ? heatCol(heat * 0.75) : "#ffffff", (rnd(k, 4) - 0.5) * 0.6);
        g.restore();
      } });
    }
  }
  items.sort((a, b) => a.e - b.e).forEach((it) => it.draw());
};
/** anime steam: outlined puffy wisps that rise, curl and fade (x,y = source) */
const steam = (g: G, x: number, y: number, T: number, amount: number, spread = 80, scale = 1) => {
  if (amount <= 0) return;
  for (let k = 0; k < 7; k++) {
    const a = ((T * 0.85 + k / 7) % 1), sx = x + (rnd(k, 9) - 0.5) * spread + Math.sin(a * 5 + k) * 30 * a * scale;
    const sy = y - a * 320 * scale, r = (16 + 46 * a) * scale, al = amount * (1 - a) ** 1.2;
    g.save(); g.globalAlpha = al; g.lineWidth = 4 * scale; g.strokeStyle = "rgba(120,110,140,0.9)"; g.fillStyle = "#ffffff";
    const bumps: [number, number, number][] = [[0, 0, r], [-r * 0.7, r * 0.25, r * 0.65], [r * 0.7, r * 0.2, r * 0.6], [r * 0.2, -r * 0.55, r * 0.55]];
    for (const [bx, by, br] of bumps) { g.beginPath(); g.arc(sx + bx, sy + by, br, 0, Math.PI * 2); g.stroke(); }
    for (const [bx, by, br] of bumps) { g.beginPath(); g.arc(sx + bx, sy + by, br - 2, 0, Math.PI * 2); g.fill(); }
    g.beginPath(); for (let j = 0; j <= 20; j++) { const q = j * 0.42, rr = r * 0.55 * (1 - j / 24); const X = sx + Math.cos(q + a * 4) * rr, Y = sy + Math.sin(q + a * 4) * rr; if (j) g.lineTo(X, Y); else g.moveTo(X, Y); } g.stroke();
    g.restore();
  }
};


// ---------- rubber-arm helpers (S12–S14) ----------
/** screen position of a character's shoulder (side 1 = their left/our right) for put(x, y, s) */
const shoulderOf = (x: number, y: number, s: number, side: number): [number, number] => [x + side * 63 * s, y - 434 * s];
/** stretched rubber arm: ink outline + white skin + shade line; optional neck (thinning point) and sag */
const rubberArm = (g: G, a: [number, number], b: [number, number], w: number, T: number, neck?: { x: number; k: number }, sag = 0) => {
  const n = 60, pts: [number, number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, x = a[0] + (b[0] - a[0]) * u, wob = Math.sin(u * 18 - T * 20) * 2.5 + Math.sin(u * 7 + T * 13) * 2;
    const y = a[1] + (b[1] - a[1]) * u + wob + sag * Math.sin(Math.PI * u);
    let ww = w; if (neck) ww *= 1 - neck.k * Math.exp(-(((x - neck.x) / 160) ** 2));
    pts.push([x, y, Math.max(1.2, ww)]);
  }
  const side = (sgn: number, k = 1) => pts.map(([x, y, ww], i) => { const p0 = pts[Math.max(0, i - 1)], p1 = pts[Math.min(n, i + 1)]; const dx = p1[0] - p0[0], dy = p1[1] - p0[1], l = Math.hypot(dx, dy) || 1; return [x - (dy / l) * ww * sgn * k, y + (dx / l) * ww * sgn * k] as [number, number]; });
  const poly = (L: [number, number][], R: [number, number][]) => { g.beginPath(); L.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); [...R].reverse().forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); };
  g.save(); g.lineJoin = "round";
  poly(side(1, 1) .map(([x, y], i) => [x + (x - pts[i][0]) * 0, y]) as [number, number][], side(-1, 1)); g.fillStyle = "#fff"; g.fill(); g.lineWidth = 7; g.strokeStyle = "#22161f"; g.stroke();
  g.strokeStyle = "rgba(150,140,175,0.55)"; g.lineWidth = Math.max(2, w * 0.35); g.beginPath(); side(-1, 0.45).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
  g.restore();
};
/** jagged torn rubber end facing dir (-1 = torn edge faces right side of a left piece... i.e. the gap) */
const tornEnd = (g: G, p: [number, number], dir: number, w: number) => {
  g.save(); g.translate(p[0], p[1]); g.scale(dir, 1);
  g.fillStyle = "#fff"; g.strokeStyle = "#22161f"; g.lineWidth = 6; g.lineJoin = "miter";
  g.beginPath(); g.moveTo(-6, -w * 1.25); g.lineTo(16, -w * 0.9); g.lineTo(4, -w * 0.35); g.lineTo(22, 0); g.lineTo(6, w * 0.4); g.lineTo(18, w * 0.95); g.lineTo(-6, w * 1.25); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = "rgba(255,255,255,0.9)"; g.lineWidth = 4; for (const yy of [-w * 1.8, 0, w * 1.8]) { g.beginPath(); g.moveTo(30, yy); g.lineTo(70, yy * 1.6); g.stroke(); }
  g.restore();
};
/** anime stress lines around the thinning point */
const stressLines = (g: G, x: number, y: number, k: number, f: number) => {
  g.save(); g.strokeStyle = `rgba(34,22,31,${0.5 + 0.4 * k})`; g.lineWidth = 5;
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + f * 0.3, r0 = 50 + 20 * Math.sin(f + i), r1 = r0 + 40 + 50 * k; g.beginPath(); g.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0 * 0.7); g.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1 * 0.7); g.stroke(); }
  g.restore();
};
/** massive wooden ruler on the deck: 10 cm ticks, metre labels; origin at x0; lit = how far the arm has reached (m) */
const giantRuler = (g: G, x0: number, y: number, PX: number, lit: number, maxM = 6) => {
  g.save();
  const h = 120;
  g.fillStyle = "#f2cf6a"; g.strokeStyle = "#22161f"; g.lineWidth = 8;
  g.beginPath(); g.roundRect(x0 - 40, y, maxM * PX + 120, h, 14); g.fill(); g.stroke();
  g.fillStyle = "rgba(160,100,30,0.25)"; for (let k = 0; k < maxM * 4; k++) g.fillRect(x0 - 30 + k * PX / 4, y + 8, 3, h - 16); // wood grain
  g.fillStyle = "rgba(255,140,40,0.35)"; g.fillRect(x0, y + 4, Math.max(0, lit) * PX, h - 8);                      // reached part
  g.strokeStyle = "#22161f";
  for (let c = 0; c <= maxM * 10; c++) { const xx = x0 + (c / 10) * PX, big = c % 10 === 0, mid = c % 5 === 0; g.lineWidth = big ? 7 : 4; g.beginPath(); g.moveTo(xx, y); g.lineTo(xx, y + (big ? 70 : mid ? 46 : 28)); g.stroke(); }
  g.fillStyle = "#22161f"; g.textAlign = "center"; g.font = "900 54px 'Arial Black', sans-serif";
  for (let m = 0; m <= maxM; m++) { const pop = m <= lit ? 1 + 0.35 * Math.max(0, 1 - (lit - m) * 4) : 1; g.save(); g.translate(x0 + m * PX + (m ? 0 : 30), y + 108); g.scale(pop, pop); g.fillText(`${m} m`, 0, 0); g.restore(); }
  g.restore();
};
/** detailed tape measure: metal case in the doctor's hand + yellow tape with cm ticks */
const tape = (g: G, x0: number, y: number, len: number) => {
  g.save(); g.fillStyle = "#f6d94a"; g.strokeStyle = "#22161f"; g.lineWidth = 4;
  g.fillRect(x0, y, len, 26); g.strokeRect(x0, y, len, 26);
  for (let k = 0; k * 2.63 < len; k++) { const xx = x0 + k * 2.63, big = k % 10 === 0; g.lineWidth = big ? 3 : 1.5; g.beginPath(); g.moveTo(xx, y); g.lineTo(xx, y + (big ? 16 : 8)); g.stroke(); if (big && k) { g.font = "bold 12px sans-serif"; g.fillStyle = "#22161f"; g.fillText(String(k), xx + 2, y + 24); } }
  g.fillStyle = "#c9ccd6"; g.lineWidth = 6; g.beginPath(); g.roundRect(x0 + len - 4, y - 26, 78, 78, 16); g.fill(); g.stroke();
  g.fillStyle = "#d8343a"; g.beginPath(); g.arc(x0 + len + 35, y + 13, 18, 0, Math.PI * 2); g.fill(); g.stroke();
  g.restore();
};
const tag = (g: G, x: number, y: number, text: string, k: number) => {
  g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = "#fff"; g.strokeStyle = "#22161f"; g.lineWidth = 6;
  g.beginPath(); g.roundRect(-110, -50, 220, 96, 20); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-14, 46); g.lineTo(0, 76); g.lineTo(14, 46); g.fill(); g.stroke();
  g.fillStyle = "#22161f"; g.font = "900 56px 'Arial Black', sans-serif"; g.textAlign = "center"; g.fillText(text, 0, 18); g.restore();
};
/** anime face inset panel (top of screen) with crash zoom */
const faceInset = (g: G, T: number, k: number, face: keyof typeof FACES = "shock") => {
  g.save(); const x = 90, y = 160, w = 900, h = 640;
  g.translate(W / 2, y + h / 2); g.scale(k, k); g.translate(-W / 2, -(y + h / 2));
  g.fillStyle = "#fff"; g.strokeStyle = "#22161f"; g.lineWidth = 14; g.beginPath(); g.moveTo(x, y + 30); g.lineTo(x + w, y); g.lineTo(x + w, y + h - 30); g.lineTo(x, y + h); g.closePath(); g.fill();
  g.save(); g.clip(); g.fillStyle = "#6b3fb5"; g.fillRect(0, 0, W, H); speedLines(g, W / 2, y + h / 2, "rgba(255,200,255,0.4)", 50, 2);
  put(g, "hero", W / 2, y + h / 2 + 60 + 568 * 1.35, 1.35, face, M.idle(T), { blink: false }); g.restore();
  g.stroke(); g.restore();
};

// ---------- shots (from SHOTS.md) ----------
type Shot = { id: string; a: number; b: number; note: string; draw: (g: G, t: number, T: number, f: number) => void; impacts?: number[] };
const SH: Shot[] = [
  { id: "S1 HOOK", a: 0, b: 2.92, note: "Mid-Gatling on frame 1 · crash zoom · fists heat up on \"hotter\"", impacts: [0], draw: (g, t, T, f) => {
    const k = lerp(1.6, 1.0, ease(t / 0.5));
    zoom(g, k, W / 2, 1000, () => {
      deck(g, T); speedLines(g, W / 2, 900, "rgba(255,255,255,0.55)", 50, f % 3);
      const heat = clamp((T - 2.4) / 0.4);
      put(g, "hero", W / 2, 1700, 1.05, "angry", M.idle(T), { blink: blinkAt(T), skipArms: true });
      gatlingSpray(g, T, W / 2, 1700, 1.05, 44, heat);
      steam(g, W / 2 - 150, 1150, T, heat, 260, 1.2); steam(g, W / 2 + 170, 1120, T + 0.4, heat, 260, 1.2);
    });
    if (T < 0.45) sfxCard(g, "DON!", 300, 420, 1.2 + 0.2 * Math.sin(f));
  } },
  { id: "S2", a: 2.92, b: 4.26, note: "Camera rides along the stretching rubber arm", draw: (g, t, T, f) => {
    deck(g, T); g.save(); g.translate(-t * 500, 0);
    const len = lerp(200, 1400, ease(t / 0.6)), wob = Math.sin(f * 1.3) * 30 * (1 - t);
    g.strokeStyle = "#22161f"; g.lineWidth = 50; g.lineCap = "round"; g.beginPath(); g.moveTo(300, 1100); g.quadraticCurveTo(300 + len / 2, 1100 + wob, 300 + len, 1080); g.stroke();
    g.strokeStyle = "#fff"; g.lineWidth = 28; g.stroke();
    g.fillStyle = "#22161f"; g.beginPath(); g.arc(300 + len, 1080, 60, 0, Math.PI * 2); g.fill();
    put(g, "hero", 260, 1750, 0.9, "grin", [M.idle(T)[0], M.A(84, 4, "fist")]); g.restore();
  } },
  { id: "S3", a: 4.26, b: 6.06, note: "Arm snaps back · push-in · WINK on \"secret\"", draw: (g, t, T, f) => {
    g.fillStyle = "#6b3fb5"; g.fillRect(0, 0, W, H); speedLines(g, W / 2, 800, "rgba(255,180,255,0.35)", 60, 1);
    zoom(g, lerp(1, 1.5, ease(t / 1.8)), W / 2, 760, () => put(g, "hero", W / 2, 1800, 1.1, T > 5.7 ? "wink" : "grin", T < 5.4 ? M.to(T, 4.26, 0.35, [M.idle(T)[0], M.A(88, 0, "fist")], M.idle(T)) : M.to(T, 5.4, 0.3, M.idle(T), [M.idle(T)[0], M.A(32, 140, "point")]), { blink: blinkAt(T, 1) }));
    if (T > 5.72 && T < 6.0) sfxCard(g, "✦", 760, 600, 1, "#fff");
  } },
  { id: "S4", a: 6.06, b: 9.46, note: "Desert highway · car tyre squashes & glows on \"hot\" / \"bending\"", draw: (g, t, T, f) => {
    desert(g, T); const x = lerp(-300, 520, ease(t / 1.2));
    g.fillStyle = "#d8343a"; g.strokeStyle = "#22161f"; g.lineWidth = 12;
    g.beginPath(); g.roundRect(x - 330, 1150, 660, 230, 60); g.fill(); g.stroke();
    g.fillStyle = "#bfe6ff"; g.beginPath(); g.roundRect(x - 200, 1050, 380, 140, 40); g.fill(); g.stroke();
    put(g, "doctor", x + 40, 1500, 0.42, "neutral", M.steer(T));
    const heat = clamp((T - 7.3) / 0.8) * (0.6 + 0.4 * Math.sin(f * 0.5));
    for (const wx of [x - 200, x + 200]) {
      g.fillStyle = "#26222a"; g.beginPath(); g.ellipse(wx, 1420, 115, 100, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = heatCol(heat); g.beginPath(); g.ellipse(wx, 1505, 110 * (0.6 + heat * 0.4), 18, 0, 0, Math.PI * 2); g.fill();
      if (heat > 0.2) glow(g, wx, 1505, 160 * heat, "rgba(255,140,40,0.6)");
      g.fillStyle = "#9a9aa6"; g.beginPath(); g.arc(wx, 1420, 40, 0, Math.PI * 2); g.fill();
    }
  } },
  { id: "S5", a: 9.46, b: 12.08, note: "Science void · rubber band heats as it stretches · glow pop on \"heat\"", draw: (g, t, T, f) => {
    voidSet(g); const s = ease(t / 2.3), heat = clamp(s * 1.1);
    const L = 300 + 600 * s; g.strokeStyle = "#22161f"; g.lineWidth = 46; g.beginPath(); g.moveTo(W / 2 - L / 2, 960); g.lineTo(W / 2 + L / 2, 960); g.stroke();
    g.strokeStyle = heatCol(heat); g.lineWidth = 30; g.stroke();
    for (const sx of [-1, 1]) { g.fillStyle = "#fff"; g.strokeStyle = "#22161f"; g.lineWidth = 12; g.beginPath(); g.roundRect(W / 2 + sx * L / 2 - 40, 900, 80, 260, 40); g.fill(); g.stroke(); }
    if (T > 11.7) glow(g, W / 2, 960, 500, "rgba(255,170,60,0.5)");
  } },
  { id: "S6", a: 12.08, b: 13.58, note: "One lazy punch · deadpan shrug on \"Fine.\" (comedy beat)", draw: (g, t, T, f) => {
    deck(g, T); const sw = Math.sin(t * 6) * 0.15 * Math.exp(-t);
    punchingBag(g, 760, 520, T, sw);
    zoom(g, lerp(1, 1.12, t / 1.5), 400, 1000, () => put(g, "hero", 380, 1750, 0.95, T > 13.3 ? "smug" : "neutral", T < 13.2 ? M.punchOnce(T, 12.58, M.idle(T), true) : M.shrug(M.back((T - 13.25) / 0.25), T), { blink: blinkAt(T) }));
  } },
  { id: "S7", a: 13.58, b: 16.58, note: "Dutch angle · full Gatling · counter ×10 → ×100 → ×300 · impact on \"hundreds\"", impacts: [14.92], draw: (g, t, T, f) => {
    g.save(); g.translate(W / 2, H / 2); g.rotate(-0.12); g.translate(-W / 2, -H / 2); shake(g, 6, f);
    deck(g, T); speedLines(g, W / 2, 800, "rgba(255,255,255,0.6)", 64, f % 4);
    put(g, "hero", W / 2, 1760, 1.0, "angry", M.idle(T), { skipArms: true }); gatlingSpray(g, T, W / 2, 1760, 1.0, 52); g.restore();
    const c = T < 14.9 ? "×10" : T < 15.6 ? "×100" : "×300";
    sfxCard(g, c, 780, 380, 1 + 0.15 * Math.max(0, 1 - ((T - (T < 14.9 ? 13.6 : T < 15.6 ? 14.9 : 15.6)) * 6)), "#ffffff", 0.1);
  } },
  { id: "S8", a: 16.58, b: 19.64, note: "Manga split screen: tyre / odometer / fists in sync · panels slam on \"one fight\"", draw: (g, t, T, f) => {
    g.fillStyle = "#fff"; g.fillRect(0, 0, W, H);
    const slam = clamp((T - 19.1) / 0.15);
    const panels: [number, number][] = [[60, 600], [660, 1240], [1300, 1860]];
    panels.forEach(([y0, y1], i) => {
      const yy0 = lerp(y0, 60, slam), yy1 = lerp(y1, 1860, slam);
      if (slam > 0.99 && i < 2) return;
      g.save(); g.beginPath(); g.moveTo(40, yy0 + 30); g.lineTo(W - 40, yy0 - 30); g.lineTo(W - 40, yy1 - 30); g.lineTo(40, yy1 + 30); g.closePath(); g.clip();
      if (i === 0) { desert(g); g.fillStyle = "#26222a"; g.beginPath(); g.ellipse(W / 2, 1300, 230, 230, 0, 0, Math.PI * 2); g.fill(); g.save(); g.translate(W / 2, 1300); g.rotate(f * 0.8); g.strokeStyle = "#9a9aa6"; g.lineWidth = 30; for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 4); g.beginPath(); g.moveTo(-150, 0); g.lineTo(150, 0); g.stroke(); } g.restore(); }
      if (i === 1) { g.fillStyle = "#1d1b22"; g.fillRect(0, 0, W, H); g.font = "900 200px monospace"; g.fillStyle = "#f6e27a"; g.textAlign = "center"; g.fillText(String(10000 + Math.floor(f * 137) % 90000).padStart(6, "0"), W / 2, (yy0 + yy1) / 2 + 70); }
      if (i === 2 || slam > 0.99) { deck(g, T); speedLines(g, W / 2, (yy0 + yy1) / 2, "rgba(255,255,255,0.6)", 40, f % 3); gatlingSpray(g, T, W / 2, (yy0 + yy1) / 2 + 560, 0.85, 40); }
      g.restore();
      g.strokeStyle = "#22161f"; g.lineWidth = 14; g.beginPath(); g.moveTo(40, yy0 + 30); g.lineTo(W - 40, yy0 - 30); g.lineTo(W - 40, yy1 - 30); g.lineTo(40, yy1 + 30); g.closePath(); g.stroke();
    });
  } },
  { id: "S9", a: 19.64, b: 21.42, note: "Fists glowing & steaming · blows on knuckles · worried → grin", draw: (g, t, T, f) => {
    deck(g, T); zoom(g, 1.35, W / 2, 900, () => {
      const pulse = 0.85 + 0.15 * Math.sin(T * 14);
      put(g, "hero", W / 2, 1800, 1.0, T < 20.8 ? "worried" : "grin", M.blowKnuckles(T, M.ease((T - 20.7) / 0.2)), { blink: blinkAt(T), handFill: heatCol(0.8 * pulse) });
      const rf = T < 20.75 ? [667, 1320] : [760, 1450], lf = [344, 1464];
      glow(g, rf[0], rf[1], 120, `rgba(255,170,60,${0.5 * pulse})`); glow(g, lf[0], lf[1], 110, `rgba(255,170,60,${0.5 * pulse})`);
      steam(g, rf[0], rf[1] - 20, T, 1, 30, 0.75); steam(g, lf[0], lf[1] - 20, T + 0.5, 1, 30, 0.75);
      if (T > 20.3 && T < 20.8) { g.strokeStyle = "rgba(255,255,255,0.9)"; g.lineWidth = 6; for (let k = 0; k < 3; k++) { const yy = 1250 + k * 24; g.beginPath(); g.moveTo(590, yy); g.quadraticCurveTo(625, yy - 14, 650, yy); g.stroke(); } } // blowing puffs
    });
  } },
  { id: "S10", a: 21.42, b: 22.74, note: "Sudden quiet · fast pull-back · doctor enters with clipboard", draw: (g, t, T, f) => {
    zoom(g, lerp(1.3, 0.9, ease(t / 0.4)), W / 2, 1100, () => { deck(g, T); put(g, "hero", 420, 1700, 0.85, "neutral", M.idle(T, 1), { blink: T > 22.1 && T < 22.2 }); put(g, "doctor", lerp(1300, 820, ease((t - 0.2) / 0.5)), 1720, 0.8, "neutral", M.clipboard(T, t < 0.7 ? 1 : 0)); });
    g.fillStyle = "rgba(30,30,50,0.15)"; g.fillRect(0, 0, W, H);
  } },
  { id: "S11", a: 22.74, b: 25.36, note: "Rubber band on a ruler stretches 1× … 7× · SNAP on \"length\"", impacts: [25.14], draw: (g, t, T, f) => {
    voidSet(g); const s = ease(clamp((T - 22.8) / 2.3)), snapped = T > 25.14;
    g.fillStyle = "#f2d27a"; g.strokeStyle = "#22161f"; g.lineWidth = 8; g.fillRect(60, 1150, W - 120, 90); g.strokeRect(60, 1150, W - 120, 90);
    g.font = "bold 44px sans-serif"; g.fillStyle = "#22161f"; g.textAlign = "center"; for (let k = 1; k <= 7; k++) g.fillText(`${k}×`, 80 + (k - 1) * 150 + 60, 1215);
    if (!snapped) { const L = 140 + 900 * s; g.strokeStyle = "#22161f"; g.lineWidth = 40; g.beginPath(); g.moveTo(120, 1060); g.lineTo(120 + L, 1060); g.stroke(); g.strokeStyle = heatCol(s * 0.6); g.lineWidth = 24; g.stroke(); }
    else { const k = (T - 25.14) * 2000; g.strokeStyle = "#ff7ab8"; g.lineWidth = 24; g.beginPath(); g.moveTo(120 - k * 0.3, 1060 - k * 0.2); g.lineTo(400 - k * 0.3, 1000 - k * 0.4); g.stroke(); g.beginPath(); g.moveTo(1000 + k * 0.3, 1000 - k * 0.3); g.lineTo(700 + k * 0.3, 1060 + k * 0.1); g.stroke(); sfxCard(g, "SNAP!", W / 2, 700, 1.4); }
  } },
  { id: "S12", a: 25.36, b: 27.32, note: "Doctor stretches a tape measure along the bored T-posed arm · \"70 cm\" tag", draw: (g, t, T, f) => {
    deck(g, T);
    put(g, "hero", 380, 1750, 1.0, "neutral", M.tpose(M.back(t / 0.3), T), { blink: blinkAt(T, 2) });
    const sx = 380 + 63, sy = 1750 - 434, len = 184 * ease((t - 0.25) / 0.7);              // shoulder -> wrist ≈ 70 cm
    put(g, "doctor", 860, 1770, 0.85, "neutral", M.reachOut(T));
    tape(g, sx, sy + 26, len);
    if (t > 1.0) tag(g, sx + 92, sy - 90, "70 cm", M.back((t - 1.0) / 0.25));
  } },
  { id: "S13", a: 27.32, b: 29.54, note: "Arm stretches along a GIANT ruler: 1 m … 5 m · camera follows the fist", draw: (g, t, T, f) => {
    const s = 1.25, fx0 = 250, fy0 = 1560, sh = shoulderOf(fx0, fy0, s, 1);
    const L = lerp(0.7, 5.0, ease((T - 27.42) / 1.75)), PX = 520, fistX = sh[0] + L * PX;
    const cam = Math.max(0, fistX - W * 0.68);
    deck(g, T);
    g.save(); g.translate(-cam, 0);
    giantRuler(g, sh[0], sh[1] + 70, PX, L);
    put(g, "hero", fx0, fy0, s, "angry", [M.idle(T)[0], M.A(90, 0, "fist")], { hideArm: 1, blink: blinkAt(T) });
    rubberArm(g, sh, [fistX, sh[1] + Math.sin(T * 9) * 6], lerp(22, 15, (L - 0.7) / 4.3) * s, T);
    drawHand(new Pen(g), [fistX, sh[1] + Math.sin(T * 9) * 6], [1, 0], "fist", 2.4, 1);
    for (let k = 0; k < 6; k++) { g.strokeStyle = "rgba(255,255,255,0.75)"; g.lineWidth = 5; const yy = sh[1] - 60 + k * 24; g.beginPath(); g.moveTo(fistX - 80 - (k * 37) % 60, yy); g.lineTo(fistX - 260 - (k * 53) % 120, yy); g.stroke(); }
    g.restore();
  } },
  { id: "S14", a: 29.54, b: 31.62, note: "Arm at 5 m thins & trembles · face inset on \"further\" · silence · arm TEARS on \"snap\"", impacts: [31.16], draw: (g, t, T, f) => {
    const s = 1.25, neckX = W * 0.42, sh: [number, number] = [-700, 1000], end: [number, number] = [neckX + 0.5 * 520 + 40, 1000];
    const strain = clamp((T - 29.6) / 1.5);
    deck(g, T);
    if (T < 31.16) {
      g.save(); shake(g, T > 30.5 ? 7 : 2 + 3 * strain, f);
      giantRuler(g, neckX - 4.5 * 520, sh[1] + 70, 520, 5.0, 6);
      rubberArm(g, sh, end, lerp(16, 13, strain) * s, T, { x: neckX, k: 0.15 + 0.8 * strain }, 90 * strain);
      drawHand(new Pen(g), [end[0] + Math.sin(T * 70) * 3 * strain, end[1]], [1, 0], "fist", 2.4, 1);
      if (strain > 0.3) stressLines(g, neckX, sh[1], strain, f);
      g.restore();
      if (T > 30.12) faceInset(g, T, M.back((T - 30.12) / 0.15));
    } else {
      const u = T - 31.16, rec = M.back(u / 0.18);
      giantRuler(g, neckX - 4.5 * 520, sh[1] + 70, 520, 5.0, 6);
      const gap = 40 + 900 * rec;
      const lEnd: [number, number] = [neckX - gap * 0.35, sh[1] + 40 * Math.sin(u * 30) * Math.exp(-u * 6)];
      const rEnd: [number, number] = [neckX + gap * 0.65, sh[1] - 30 * Math.sin(u * 30) * Math.exp(-u * 6)];
      rubberArm(g, sh, lEnd, 14 * s, T); tornEnd(g, lEnd, -1, 15 * s);
      const rFist: [number, number] = [end[0] + gap * 0.65, end[1] - 30 * Math.sin(u * 30) * Math.exp(-u * 6)];
      rubberArm(g, rEnd, rFist, 14 * s, T); tornEnd(g, rEnd, 1, 15 * s); drawHand(new Pen(g), rFist, [1, 0], "fist", 2.4, 1);
      for (let k = 0; k < 10; k++) { const a = rnd(k, 5) * Math.PI * 2, d = 60 + 600 * ease(u / 0.4) * (0.4 + rnd(k, 6)); g.save(); g.translate(neckX + Math.cos(a) * d, sh[1] + Math.sin(a) * d * 0.6 + 400 * u * u); g.rotate(u * 12 + k); g.fillStyle = "#fff"; g.strokeStyle = "#22161f"; g.lineWidth = 4; g.beginPath(); g.moveTo(-14, -6); g.lineTo(12, -9); g.lineTo(8, 7); g.lineTo(-10, 5); g.closePath(); g.fill(); g.stroke(); g.restore(); }
      sfxCard(g, "SNAP!", W / 2, 620, 1.5 + 0.3 * Math.max(0, 1 - u * 6));
      if (u > 0.14) faceInset(g, T, 1, "shock");
    }
  } },
  { id: "S15", a: 31.62, b: 34.78, note: "Relieved doctor & thumbs up · storm cloud creeps in · flash on \"lightning\"", draw: (g, t, T, f) => {
    deck(g, T, ease(t / 3.1) * 0.8);
    if (T > 34.55 && T < 34.7) { g.fillStyle = "rgba(255,255,255,0.6)"; g.fillRect(0, 0, W, 700); }
    put(g, "hero", 300, 1700, 0.8, "grin", M.thumbsUp(M.back((T - 33.8) / 0.25), T)); put(g, "doctor", 720, 1780, 1.0, T < 33.6 ? "talk" : "grin", T < 32.3 ? M.talk(T) : T < 33.2 ? M.wipeBrow((T - 32.3) / 0.9, T) : M.to(T, 33.5, 0.25, M.talk(T), M.thumbsUp(1, T)), { blink: blinkAt(T) });
  } },
  { id: "S16", a: 34.78, b: 38.3, note: "Rubber gloves tagged CLASS 4 · 36,000 V MAX · needle climbs to red", draw: (g, t, T, f) => {
    voidSet(g); g.fillStyle = "#e8892f"; g.strokeStyle = "#22161f"; g.lineWidth = 12;
    for (const gx of [200, 420]) { g.beginPath(); g.roundRect(gx, 1200, 180, 330, 60); g.fill(); g.stroke(); }
    g.fillStyle = "#fff"; g.beginPath(); g.roundRect(160, 1060, 520, 110, 18); g.fill(); g.stroke(); g.fillStyle = "#22161f"; g.font = "900 46px sans-serif"; g.textAlign = "center"; g.fillText("CLASS 4 · 36,000 V MAX", 420, 1130);
    gauge(g, 790, 700, lerp(-2.3, 0.6, ease((T - 35.4) / 2.0)));
  } },
  { id: "S17", a: 38.3, b: 40.9, note: "Needle spins out · glass cracks · needle flies off on \"million\" · world goes stormy", impacts: [40.26], draw: (g, t, T, f) => {
    const dark = ease((T - 40.2) / 0.5); voidSet(g, dark);
    if (T < 40.26) gauge(g, W / 2, 900, 0.6 + (T - 38.3) * 9, 1.4);
    else { gauge(g, W / 2, 900, 99, 1.4, true); const k = (T - 40.26) * 3000; g.strokeStyle = "#d8343a"; g.lineWidth = 16; g.beginPath(); g.moveTo(W / 2 + k * 0.6, 900 - k); g.lineTo(W / 2 + k * 0.6 + 120, 900 - k - 160); g.stroke(); }
  } },
  { id: "S18", a: 40.9, b: 43.7, note: "Continuous dive down the lightning bolt, 1 km, onto the ship", draw: (g, t, T, f) => {
    const s = ease(t / 2.8); stormSkySet(g, T, 0, 1.2);
    for (let i = 0; i < 8; i++) { const yy = ((i * 300 - s * 2400) % 2400 + 2400) % 2400 - 200; g.fillStyle = "rgba(220,210,255,0.5)"; g.beginPath(); g.ellipse(i % 2 ? 200 : 880, yy, 300, 80, 0, 0, Math.PI * 2); g.fill(); }
    g.strokeStyle = "#e9fbff"; g.lineWidth = 30; g.shadowColor = "#7fe7ff"; g.shadowBlur = 50; g.beginPath(); g.moveTo(W / 2, -50);
    for (let y = 0; y <= H; y += 120) g.lineTo(W / 2 + Math.sin(y * 0.03 + f * 0.5) * 90, y); g.stroke(); g.shadowBlur = 0;
    if (s > 0.7) { g.globalAlpha = ease((s - 0.7) / 0.3); g.fillStyle = "#b9844f"; g.fillRect(0, 1600, W, 320); put(g, "hero", W / 2 + 200, 1800, 0.35, "shock", M.idle(T)); g.globalAlpha = 1; }
  } },
  { id: "S19", a: 43.7, b: 45.86, note: "Thin rubber slab vs a gigantic bolt · rubber smokes", draw: (g, t, T, f) => {
    stormSkySet(g, T, 0, 0.3); g.fillStyle = "#ff9ac8"; g.strokeStyle = "#22161f"; g.lineWidth = 10; g.fillRect(180, 1300, 720, 40); g.strokeRect(180, 1300, 720, 40);
    g.strokeStyle = "#e9fbff"; g.lineWidth = 220; g.shadowColor = "#7fe7ff"; g.shadowBlur = 80; g.beginPath(); g.moveTo(W / 2, -100); g.lineTo(W / 2 + 60, 500); g.lineTo(W / 2 - 40, 900); g.lineTo(W / 2, 1290); g.stroke(); g.shadowBlur = 0;
    for (let i = 0; i < 5; i++) { g.fillStyle = "rgba(200,200,200,0.5)"; g.beginPath(); g.arc(300 + i * 130, 1250 - ((t * 200 + i * 50) % 300), 40, 0, Math.PI * 2); g.fill(); }
    put(g, "hero", 900, 1900, 0.35, "worried", M.idle(T, 2));
  } },
  { id: "S20", a: 45.86, b: 47.64, note: "Enel on his cloud · dutch tilt · eye glint on \"Enel\" · lifts one finger", draw: (g, t, T, f) => {
    g.save(); g.translate(W / 2, H / 2); g.rotate(0.1); g.scale(lerp(1, 1.12, t / 1.8), lerp(1, 1.12, t / 1.8)); g.translate(-W / 2, -H / 2);
    skyIsland(g, T); put(g, "enel", W / 2, 1520, 1.05, "smug", M.pointUp(M.back((T - 46.76) / 0.3), T, 0, M.enelIdle(T)), { blink: blinkAt(T, 0.5) }); g.restore();
    if (T > 46.5 && T < 46.9) sfxCard(g, "✦", 620, 860, 1.2 - (T - 46.5) * 2, "#fff");
  } },
  { id: "S21", a: 47.64, b: 49.24, note: "6 drums light up one by one · sky turns purple · crash zoom to finger · white-out on \"fires\"", draw: (g, t, T, f) => {
    const k = lerp(1, 2.2, ease((T - 47.7) / 0.3));
    zoom(g, k, 760, 700, () => {
      skyIsland(g, T, ease(t / 0.6)); put(g, "enel", W / 2, 1520, 1.05, "grin", M.pointUp(1, T, clamp((T - 47.64) / 0.36), M.enelIdle(T)));
      const lit = Math.floor(clamp((T - 47.64) / 0.36) * 6);
      for (let i = 0; i < lit; i++) { const a = [-160, -120, -60, -20, 25, 155][i] * Math.PI / 180; glow(g, W / 2 + Math.cos(a) * 225, 1520 - 975 * 1.05 + (667 - 0) * 1.05 + Math.sin(a) * 210 - 140, 120, "rgba(127,231,255,0.8)"); }
    });
    if (T > 47.7) sfxCard(g, "BZZT!", 320, 380, 1.1, "#7fe7ff", -0.2);
    if (T >= 48.0) {
      const u = T - 48.0;
      if (u > 0.18) {                                   // the strike: storm deck, giant bolt onto Luffy
        g.save(); g.setTransform(1, 0, 0, 1, 0, 0); shake(g, 14 * Math.exp(-(u - 0.18) * 2), f);
        deck(g, T, 1);
        put(g, "hero", W / 2, 1700, 1.0, (f % 4 < 2) ? "shock" : "ko", M.flail(T));
        const flick = (f % 3 === 0) ? 1 : 0.75;
        g.save(); g.globalCompositeOperation = "lighter"; g.shadowColor = "#7fe7ff"; g.shadowBlur = 80;
        for (const [w, c] of [[90, "rgba(127,231,255,0.5)"], [36, "#e9fbff"]] as [number, string][]) {
          g.strokeStyle = c; g.lineWidth = w * flick; g.lineJoin = "miter"; g.beginPath(); g.moveTo(W / 2 + 40, -60);
          for (let y = 0; y <= 1180; y += 110) g.lineTo(W / 2 + Math.sin(y * 0.031 + f * 1.7) * 90, y); g.lineTo(W / 2, 1230); g.stroke();
        }
        g.restore();
        g.fillStyle = `rgba(230,246,255,${0.35 * flick})`; g.fillRect(0, 0, W, H);
        g.restore();
      } else { g.fillStyle = `rgba(255,255,255,${clamp(u / 0.06)})`; g.fillRect(0, 0, W, H); }
    }
  } },
  { id: "S22", a: 49.24, b: 50.79, note: "Impact frames · Luffy flat & smoking · hat floats down onto his face", impacts: [49.27, 49.37, 49.47], draw: (g, t, T, f) => {
    deck(g, T, 0.6); g.fillStyle = "#3a2a20"; g.beginPath(); g.ellipse(W / 2, 1500, 420, 110, 0, 0, Math.PI * 2); g.fill();
    put(g, "hero", W / 2 + 300, 1560, 0.8, "ko", M.limp(), { rot: -Math.PI / 2, noHat: true });
    for (let i = 0; i < 6; i++) { g.fillStyle = "rgba(90,90,100,0.5)"; g.beginPath(); g.arc(380 + i * 70, 1350 - ((t * 160 + i * 60) % 400), 50, 0, Math.PI * 2); g.fill(); }
    const hy = lerp(300, 1500, ease(t / 1.4)), hx = 386 + Math.sin(t * 4) * 120 * (1 - ease(t / 1.4));
    hatOn(g, hx, hy, Math.sin(t * 4) * 0.3 * (1 - ease(t / 1.4)));
  } },
  { id: "S23 KO", a: 50.79, b: 51.69, note: "World freezes grey · slow push-in on the hat over his face", draw: (g, t, T, f) => {
    zoom(g, lerp(1.2, 1.5, t / 0.9), 386, 1500, () => {
      deck(g, 50.79, 0.6); g.fillStyle = "#3a2a20"; g.beginPath(); g.ellipse(W / 2, 1500, 420, 110, 0, 0, Math.PI * 2); g.fill();
      put(g, "hero", W / 2 + 300, 1560, 0.8, "ko", M.limp(), { rot: -Math.PI / 2, noHat: true }); hatOn(g, 386, 1500, 0);
    });
    grey(g, 1);
  } },
  { id: "S24", a: 51.69, b: 52.6, note: "\"Unless…\" · heartbeat · light leaks under the brim", draw: (g, t, T, f) => {
    zoom(g, lerp(1.5, 1.8, t / 0.9), 386, 1500, () => {
      deck(g, 50.79, 0.6); put(g, "hero", W / 2 + 300, 1560, 0.8, "ko", M.limp(), { rot: -Math.PI / 2, noHat: true });
      glow(g, 386, 1540, 300 * ease(t / 0.9), "rgba(255,255,255,0.95)");
      hatOn(g, 386, 1500, 0);
    });
    grey(g, 1 - ease(t / 0.9));
  } },
  { id: "S25 TEASER", a: 52.6, b: 55.28, note: "Gear 5 glimpse: backlit silhouette rises · white flame hair · grin + glowing eyes in the last second", draw: (g, t, T, f) => {
    g.fillStyle = "#fff"; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 14; i++) { const a = -Math.PI / 2 + (i - 7) * 0.12 + Math.sin(f * 0.05 + i) * 0.02; g.strokeStyle = "rgba(255,236,170,0.5)"; g.lineWidth = 60; g.beginPath(); g.moveTo(W / 2, 1100); g.lineTo(W / 2 + Math.cos(a) * 2000, 1100 + Math.sin(a) * 2000); g.stroke(); }
    const rise = ease(t / 1.5), y = lerp(2300, 1820, rise), reveal = clamp((T - 54.2) / 0.3);
    // silhouette: draw Gear 5 offscreen, tint it near-black, then reveal real colours in the last ~1 s
    const off = new OffscreenCanvas(W, H), og = off.getContext("2d")! as unknown as G;
    put(og, "gear5", W / 2, y, 1.55, "g5", M.gear5Rise(T, ease(t / 1.6)), { bob: Math.sin(f * 0.5) * 6, flat: true });
    g.drawImage(off, 0, 0);
    if (reveal < 1) { og.globalCompositeOperation = "source-in"; og.fillStyle = `rgba(28,22,40,${1 - reveal})`; og.fillRect(0, 0, W, H); g.drawImage(off, 0, 0); }
    // glowing ring eyes
    for (const s of [-1, 1]) glow(g, W / 2 + s * 1.55 * 15 * 2.64, y - 1.55 * (975 - 415), 60 + 20 * Math.sin(f), `rgba(255,255,255,${0.9 - 0.4 * reveal})`);
    glow(g, W / 2, 1100, 900, `rgba(255,255,255,${0.35 * (1 - rise)})`);
  } },
];
function gauge(g: G, x: number, y: number, ang: number, s = 1, cracked = false) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = "#fff"; g.strokeStyle = "#22161f"; g.lineWidth = 14; g.beginPath(); g.arc(0, 0, 230, 0, Math.PI * 2); g.fill(); g.stroke();
  g.strokeStyle = "#d8343a"; g.lineWidth = 30; g.beginPath(); g.arc(0, 0, 180, -0.6, 0.6); g.stroke();
  g.strokeStyle = "#22161f"; g.lineWidth = 6; for (let i = 0; i <= 10; i++) { const a = -2.4 + i * 0.3; g.beginPath(); g.moveTo(Math.cos(a) * 200, Math.sin(a) * 200); g.lineTo(Math.cos(a) * 170, Math.sin(a) * 170); g.stroke(); }
  if (!cracked) { g.strokeStyle = "#d8343a"; g.lineWidth = 12; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(ang - Math.PI / 2) * 190, Math.sin(ang - Math.PI / 2) * 190); g.stroke(); }
  else { g.strokeStyle = "#22161f"; g.lineWidth = 5; for (const [a, b] of [[0, -230], [60, -40], [-120, 150]]) { g.beginPath(); g.moveTo(0, 0); g.lineTo(a, b); g.stroke(); } }
  g.fillStyle = "#22161f"; g.beginPath(); g.arc(0, 0, 24, 0, Math.PI * 2); g.fill(); g.restore();
}
function hatOn(g: G, x: number, y: number, tilt: number) {
  g.save(); g.translate(x, y); g.rotate(tilt); strawHat(new Pen(g), 0, 0, 132); g.restore();
}
function grey(g: G, k: number) {
  if (k <= 0) return; const img = g.getImageData(0, 0, W, H), d = img.data;
  for (let i = 0; i < d.length; i += 4) { const l = 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]; d[i] = lerp(d[i], l, k); d[i + 1] = lerp(d[i + 1], l, k); d[i + 2] = lerp(d[i + 2], l, k); }
  g.putImageData(img, 0, 0);
}

// ---------- captions ----------
const captionAt = (T: number) => {
  const ws = WORDS as { w: string; s: number; e: number }[];
  let i = -1; for (let k = 0; k < ws.length; k++) if (ws[k].s <= T + 0.03) i = k;
  if (i < 0 || T > ws[i].e + 0.6) return "";
  // pair short words with the next one (1–2 words on screen)
  const w = ws[i].w, prev = ws[i - 1];
  if (prev && prev.w.length <= 3 && !/[.,?!]$/.test(prev.w) && ws[i].s - prev.e < 0.25 && T - prev.s < 0.5) return `${prev.w} ${w}`;
  return w;
};
const KEY: Record<string, string> = {
  punch: "#ff8a3a", hotter: "#ff6a2a", rubber: "#ff7ab8", secret: "#c9a6ff", hot: "#ff6a2a", heat: "#ff6a2a", stretch: "#ff7ab8", tires: "#bfc6d6",
  fine: "#7fe0a0", gatling: "#ff8a3a", hundreds: "#ffd23a", punches: "#ff8a3a", seconds: "#7fd0ff", fight: "#ff4a4a", steam: "#e8f2ff",
  limit: "#ff4a4a", snaps: "#ff4a4a", seven: "#ffd23a", length: "#7fd0ff", "70": "#ffd23a", centimeters: "#7fd0ff", five: "#ffd23a", meters: "#7fd0ff",
  snap: "#ff4a4a", doctor: "#7fe0d0", safe: "#7fe0a0", lightning: "#fff04a", gloves: "#ff9a3a", "36": "#ffd23a", volts: "#fff04a", "300": "#ffd23a",
  million: "#ffd23a", bolt: "#fff04a", kilometer: "#7fd0ff", air: "#bfe8ff", enel: "#ffcc33", finger: "#ffcc33", fires: "#fff04a", strongest: "#ff4a4a",
  save: "#ff4a4a", unless: "#ffffff",
};
const keyCol = (w: string) => KEY[w.toLowerCase().replace(/[^a-z0-9]/g, "")];
const drawCaption = (g: G, text: string, T = 0) => {
  if (!text) return;
  const ws = WORDS as { w: string; s: number; e: number }[];
  let cur = ws[0]; for (const w of ws) if (w.s <= T + 0.03) cur = w;
  const pop = pBack((T - cur.s) / 0.12, 2.2);
  const parts = text.split(" "), sizes = parts.map((w) => (keyCol(w) ? 108 : 78));
  g.save(); g.textBaseline = "middle"; g.lineJoin = "round";
  const font = (sz: number, key: boolean) => `900 ${sz}px ${key ? "'Arial Black', Impact" : "'Arial Rounded MT Bold','Arial Black'"}, sans-serif`;
  const widths = parts.map((w, i) => { g.font = font(sizes[i], !!keyCol(w)); return g.measureText(keyCol(w) ? w.toUpperCase() : w.toLowerCase()).width; });
  const gap = 22, total = widths.reduce((a, b) => a + b, 0) + gap * (parts.length - 1);
  let x = W / 2 - total / 2; const y = H * 0.68;
  parts.forEach((w, i) => {
    const key = keyCol(w), str = key ? w.toUpperCase() : w.toLowerCase(), isCur = i === parts.length - 1, k = isCur ? pop : 1;
    g.save(); g.translate(x + widths[i] / 2, y); g.scale(k, k); if (key) g.rotate(-0.03);
    g.font = font(sizes[i], !!key); g.textAlign = "center";
    g.lineWidth = key ? 26 : 18; g.strokeStyle = "#1a0f24"; g.strokeText(str, 0, 4); g.strokeText(str, 0, 0);
    if (key) { const gr = g.createLinearGradient(0, -50, 0, 50); gr.addColorStop(0, "#ffffff"); gr.addColorStop(0.35, key); gr.addColorStop(1, key); g.fillStyle = gr; } else g.fillStyle = "#ffffff";
    g.fillText(str, 0, 0); g.restore();
    x += widths[i] + gap;
  });
  g.restore();
};
// section banners (ribbon) that drop in and wobble
const BANNERS: [number, number, string, string][] = [
  [3.0, 12.0, "RUBBER'S SECRET", "#ff7ab8"], [13.58, 21.4, "GATLING", "#ff8a3a"], [22.74, 31.6, "THE LIMIT", "#ff4a4a"],
  [34.78, 45.8, "LIGHTNING", "#ffd23a"], [45.86, 48.0, "ENEL", "#ffcc33"],
];
const drawBanner = (g: G, T: number) => {
  const b = BANNERS.find(([a, e]) => T >= a && T < e); if (!b) return;
  const [a, e, text, col] = b, inK = pBack((T - a) / 0.35, 2), out = clamp((e - T) / 0.2);
  const y = lerp(-120, 190, inK) , rot = Math.sin((T - a) * 6) * 0.04 * Math.exp(-(T - a) * 2);
  g.save(); g.globalAlpha = out; g.translate(W / 2, y); g.rotate(rot);
  g.font = "900 64px 'Arial Black', Impact, sans-serif"; const tw = g.measureText(text).width + 90;
  const ribbon = (x0: number, w: number, c: string) => { g.fillStyle = c; g.beginPath(); g.moveTo(x0, -42); g.lineTo(x0 + w, -42); g.lineTo(x0 + w, 42); g.lineTo(x0, 42); g.closePath(); g.fill(); g.lineWidth = 8; g.strokeStyle = "#1a0f24"; g.stroke(); };
  for (const sd of [-1, 1]) { g.save(); g.translate(sd * (tw / 2 + 20), 20); g.fillStyle = darkHex(col); g.beginPath(); g.moveTo(-sd * 30, -30); g.lineTo(sd * 70, -30); g.lineTo(sd * 45, 10); g.lineTo(sd * 70, 50); g.lineTo(-sd * 30, 50); g.closePath(); g.fill(); g.lineWidth = 7; g.strokeStyle = "#1a0f24"; g.stroke(); g.restore(); }
  ribbon(-tw / 2, tw, col);
  g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(-tw / 2 + 4, -38, tw - 8, 14);
  g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 12; g.strokeStyle = "#1a0f24"; g.strokeText(text, 0, 4); g.fillStyle = "#fffaf0"; g.fillText(text, 0, 4);
  g.restore();
};
const darkHex = (c: string) => lerpCol(c, "#3a1020", 0.35);
const drawLabel = (g: G, s: Shot) => {
  g.save(); g.fillStyle = "rgba(0,0,0,0.55)"; g.fillRect(0, 0, W, 120);
  g.fillStyle = "#ffe14a"; g.font = "bold 40px sans-serif"; g.textAlign = "left"; g.fillText(`ANIMATIC · ${s.id}`, 28, 52);
  g.fillStyle = "#fff"; g.font = "28px sans-serif"; g.fillText(s.note.slice(0, 78), 28, 98); g.restore();
};

export const ANIMATIC_FRAMES = Math.ceil((CUES as any).video_end * FPS);

export const Animatic: React.FC<{ labels?: boolean }> = ({ labels = false }) => {
  const f = useCurrentFrame(), ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = ref.current!.getContext("2d", { willReadFrequently: true })!, T = f / FPS;
    const s = SH.find((x) => T >= x.a && T < x.b) ?? SH[SH.length - 1];
    CUR_T = T;
    const push = 1 + 0.045 * ((T - s.a) / (s.b - s.a));
    g.save(); g.clearRect(0, 0, W, H); g.translate(W / 2, H / 2); g.scale(push, push); g.translate(-W / 2, -H / 2); s.draw(g, T - s.a, T, f); g.restore();
    if (s.impacts?.some((t0) => T >= t0 && T < t0 + 2.5 / FPS)) impact(g);
    if (T < 52.6) { drawBanner(g, T); drawCaption(g, captionAt(T), T); }
    grain(g, f, 0.035);
    if (labels) drawLabel(g, s);
  }, [f, labels]);
  const laugh = (CUES as any).laugh;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <canvas ref={ref} width={W} height={H} />
      <Audio src={staticFile("rubber-luffy/voice_locked.wav")} />
      <Sequence from={Math.round(laugh.start * FPS)}><Audio src={staticFile("rubber-luffy/gear5_laugh2_faded.wav")} /></Sequence>
    </AbsoluteFill>
  );
};
