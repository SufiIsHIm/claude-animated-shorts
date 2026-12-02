// Video 3: "What if YOU had to survive ONE day in Attack on Titan?" — every shot timed to videos/aot-survey-corps/voice/words_locked.json
import React, { useEffect, useRef } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { G, W, H, vgrad, glow, vignette, mix, rgba, lerp, clamp, ease, back, rnd, layer, grain, blurred, motes } from "./paint";
import { drawLevi, LeviOpt } from "./levi";
import { streetSet, StreetOpt, proj, Cam } from "./aotSets";
import { drawColossal2, drawColossalHand } from "./colossal";
import { drawPure, napeOf, Kind, heightOf } from "./pure";
import { drawArmored, drawAttack, Pose } from "./titans";
import { fieldSet, drawReinerChute, drawAirship, lightning, steam, debris, slash, speedLines, wire } from "./aotExtra";
import WORDS from "./aot_words.json";
import CUES from "./aot_cues.json";

const FPS = 30;
type Word = { w: string; s: number; e: number };
const WS = WORDS as Word[];
const C = CUES as any;

// ---------------- placement helpers (Levi / "you" reference space: head centre (238,115), feet y 722, fists (350,400) / (125,400))
const you = (g: G, x: number, feetY: number, s: number, o: LeviOpt = {}) => {
  const T = o.t ?? 0, sway = Math.sin(T * 1.1) * 0.012 + Math.sin(T * 0.37 + 1) * 0.007, br = 1 + 0.009 * Math.sin(T * 2.1);
  const ph = (T + 0.7) % 3.4, bl = ph < 0.18 ? Math.sin((Math.PI * ph) / 0.18) : 0, drift = 0.18 * Math.sin(T * 0.8) + 0.08 * Math.sin(T * 2.3);
  g.save(); g.translate(x, feetY); g.rotate(sway); g.scale(1 + (br - 1) * 0.4, br); g.translate(-x, -feetY);
  drawLevi(g, x, feetY - Math.abs(Math.sin(T * 1.05)) * 3 * s, s, { who: "you", cape: false, ...o, blink: Math.max(o.blink ?? 0, bl), look: (o.look ?? 0) + drift });
  g.restore();
};
/** smooth 0→1 ramp starting at t0 over d seconds (expressions ease instead of snapping) */
const rmp = (T: number, t0: number, d = 0.2) => { const x = clamp((T - t0) / d); return x * x * (3 - 2 * x); };
const headAt = (x: number, feetY: number, s: number): [number, number] => [x - 2 * s, feetY - 607 * s];
const fistAt = (x: number, feetY: number, s: number, side: number): [number, number] => [x + (side > 0 ? 110 : -115) * s, feetY - 322 * s];
const blade = (g: G, x: number, y: number, ang: number, len: number) => {
  g.save(); g.translate(x, y); g.rotate(ang); g.lineJoin = "round";
  g.beginPath(); g.moveTo(0, -5); g.lineTo(len, -4); g.lineTo(len + 14, 0); g.lineTo(len, 5); g.lineTo(0, 6); g.closePath();
  const gr = g.createLinearGradient(0, -6, 0, 6); gr.addColorStop(0, "#f6fbff"); gr.addColorStop(0.5, "#b8c4d0"); gr.addColorStop(1, "#6a7480"); g.fillStyle = gr; g.fill(); g.lineWidth = 2.4; g.strokeStyle = "#1e1412"; g.stroke();
  for (let k = 1; k < 5; k++) { g.beginPath(); g.moveTo((len * k) / 5, -4.6); g.lineTo((len * k) / 5, 5.4); g.lineWidth = 1.2; g.stroke(); }
  g.restore();
};
const flashOver = (g: G, col: string, a: number) => { if (a <= 0) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = rgba(col, Math.min(1, a)); g.fillRect(0, 0, W, H); g.restore(); };
const shake = (g: G, amt: number, f: number) => g.translate(Math.sin(f * 2.1) * amt, Math.cos(f * 1.7) * amt);
const stamp = (g: G, txt: string, x: number, y: number, k: number, col = "#c8342e", rot = -0.08, size = 110) => {
  if (k <= 0) return; g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k);
  g.font = `900 ${size}px 'Arial Black', Impact, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  g.lineWidth = size * 0.26; g.strokeStyle = "#ffffff"; g.strokeText(txt, 0, 0); g.lineWidth = size * 0.14; g.strokeStyle = "#140a0a"; g.strokeText(txt, 0, 0);
  const gr = g.createLinearGradient(0, -size / 2, 0, size / 2); gr.addColorStop(0, mix(col, "#ffffff", 0.35)); gr.addColorStop(1, col); g.fillStyle = gr; g.fillText(txt, 0, 0); g.restore();
};
/** clock card: hands spin into the hour, then the time slams in */
const clockCard = (g: G, T: number) => {
  const keys = Object.entries(C.clock as Record<string, number>).sort((a, b) => a[1] - b[1]);
  let cur: [string, number] | null = null; for (const k of keys) if (T >= k[1] - 0.05) cur = k;
  if (!cur) return; const [label, t0] = cur, u = T - t0; if (u > 2.6) return;
  const k = back(u / 0.25, 2.2) * clamp((2.6 - u) / 0.25), hour = parseInt(label) % 12 + (label.includes("PM") ? 12 : 0);
  g.save(); g.translate(540, 300); g.scale(k, k);
  g.fillStyle = "rgba(0,0,0,0.35)"; g.beginPath(); g.arc(8, 10, 96, 0, Math.PI * 2); g.fill();
  const fr = g.createRadialGradient(-30, -30, 10, 0, 0, 100); fr.addColorStop(0, "#fff4d8"); fr.addColorStop(1, "#d8b878"); g.fillStyle = fr; g.beginPath(); g.arc(0, 0, 92, 0, Math.PI * 2); g.fill(); g.lineWidth = 10; g.strokeStyle = "#5a3a1e"; g.stroke(); g.lineWidth = 4; g.strokeStyle = "#1e1412"; g.beginPath(); g.arc(0, 0, 97, 0, Math.PI * 2); g.stroke();
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.lineWidth = i % 3 ? 3 : 6; g.beginPath(); g.moveTo(Math.sin(a) * 70, -Math.cos(a) * 70); g.lineTo(Math.sin(a) * 82, -Math.cos(a) * 82); g.stroke(); }
  const spin = (1 - ease(u / 0.5)) * Math.PI * 6, ha = ((hour % 12) / 12) * Math.PI * 2 + spin * 0.15, ma = spin;
  g.lineCap = "round"; g.lineWidth = 9; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(ha) * 44, -Math.cos(ha) * 44); g.stroke(); g.lineWidth = 6; g.strokeStyle = "#8a1e1e"; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(ma) * 66, -Math.cos(ma) * 66); g.stroke();
  g.fillStyle = "#1e1412"; g.beginPath(); g.arc(0, 0, 8, 0, Math.PI * 2); g.fill();
  g.restore();
  stamp(g, label, 540, 455, back((u - 0.35) / 0.2, 2.4) * clamp((2.6 - u) / 0.25), "#f2c034", -0.04, 86);
};


// ---------------- choreography helpers
const bez = (p: [number, number][], u: number): [number, number] => { // smooth Catmull-Rom through points, u 0..1
  const n = p.length - 1, x = Math.min(n - 1e-6, Math.max(0, u * n)), i = Math.floor(x), t = x - i;
  const p0 = p[Math.max(0, i - 1)], p1 = p[i], p2 = p[i + 1], p3 = p[Math.min(n, i + 2)];
  const f = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);
  return [f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])];
};
const smoothstep3 = (x: number) => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
/** a flier (Levi / you) moving along a path with afterimage ghosts; draw(g, x, y, rot) draws one pose */
const flier = (g: G, path: [number, number][], u: number, spin: number, draw: (gg: G, x: number, y: number, rot: number) => void, ghosts = 5, gap = 0.035) => {
  for (let k = ghosts; k >= 1; k--) { const uu = Math.max(0, u - k * gap); const [x, y] = bez(path, uu); g.save(); g.globalAlpha = 0.07 * (ghosts + 1 - k) / ghosts; g.filter = "saturate(0.3) brightness(1.4)"; draw(g, x, y, spin * uu); g.restore(); }
  const [x, y] = bez(path, u); draw(g, x, y, spin * u);
};
/** blade smear: a fading crescent of light that follows the blade tip around (cx, cy) */
const smear = (g: G, cx: number, cy: number, r: number, a0: number, a1: number, k: number, w = 40) => {
  if (k <= 0 || k >= 1.4) return; const head = a0 + (a1 - a0) * Math.min(1, k), tail = a0 + (a1 - a0) * Math.max(0, k - 0.5), fade = clamp((1.4 - k) / 0.6);
  g.save(); g.globalAlpha = fade; g.globalCompositeOperation = "lighter";
  for (let i = 0; i < 12; i++) { const u = i / 12, a = tail + (head - tail) * u, a2 = tail + (head - tail) * (u + 1 / 12); g.beginPath(); g.arc(cx, cy, r, a, a2); g.strokeStyle = `rgba(210,240,255,${0.15 + 0.75 * u})`; g.lineWidth = w * (0.3 + 0.7 * u); g.lineCap = "round"; g.stroke(); }
  g.beginPath(); g.arc(cx, cy, r, tail + (head - tail) * 0.6, head); g.strokeStyle = "#ffffff"; g.lineWidth = w * 0.18; g.stroke();
  g.restore();
};
/** a gush of steam/blood spray from a wound */
const gush = (g: G, x: number, y: number, t: number, a: number, dir = -1) => {
  if (a <= 0) return;
  for (let k = 0; k < 18; k++) { const u = ((t * 0.9 + k / 18) % 1), ang = -Math.PI / 2 + (rnd(k, 3) - 0.5) * 1.4 + dir * 0.2, d = 40 + 520 * u, r = 30 + 120 * u;
    g.save(); g.globalAlpha = a * 0.55 * (1 - u); const sx = x + Math.cos(ang) * d, sy = y + Math.sin(ang) * d; const sg = g.createRadialGradient(sx, sy, 0, sx, sy, r); sg.addColorStop(0, "#ffffff"); sg.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = sg; g.beginPath(); g.arc(sx, sy, r, 0, Math.PI * 2); g.fill(); g.restore(); }
  for (let k = 0; k < 10; k++) { const u = clamp(a * 1.5) * ((t * 2 + k / 10) % 1); g.fillStyle = `rgba(150,10,20,${0.8 * (1 - u)})`; g.beginPath(); g.arc(x + (rnd(k, 5) - 0.5) * 260 * u, y - 200 * u + 300 * u * u, 7 * (1 - u) + 2, 0, Math.PI * 2); g.fill(); }
};
/** a pure titan placed in 3D street space (feet at world (x, 0, z)), 15 m tall */
const METRES: Record<Kind, number> = { smile: 15, bearded: 14, old: 11, bugeye: 8, tall: 17 };
const titan3D = (g: G, c: Cam, kind: Kind, x: number, z: number, T: number, walk = 1, extra: Parameters<typeof drawPure>[5] = {}) => {
  const a = proj(c, [x, 0, z]), b = proj(c, [x, METRES[kind], z]); if (!a || !b) return; const s = (a[1] - b[1]) / (900 * heightOf(kind)); drawPure(g, kind, a[0], a[1], s, { T, walk, grin: 0.5, ...extra });
};
/** a titan toppling over: rotates about its feet with gravity, slams down; returns where the head lands */
const topple = (g: G, x: number, y: number, hpx: number, k: number, dir: number, T: number, draw: () => void) => {
  const kk = clamp(k), a = dir * 1.42 * kk * kk + (k > 1 ? dir * 0.05 * Math.sin((k - 1) * 18) * Math.exp(-(k - 1) * 6) : 0);
  g.save(); g.translate(x, y); g.rotate(a); g.translate(-x, -y); draw(); g.restore();
  if (k >= 1) { const hx = x + dir * Math.sin(1.42) * hpx * 0.9, hy = y - Math.cos(1.42) * hpx * 0.9; steam(g, (x + hx) / 2, y, hpx * 1.2, T, clamp((1.9 - (k - 1)) / 1.2), "#d8c4a4", 18); debris(g, hx, y, clamp((k - 1) / 1.2), 18, 18, "#8a7a5a", 5); }
};
/** rig titan impact-frame: high-contrast black/white negative of the current canvas */
const impactFrame = (g: G) => { const { c, g: lg } = layer("impact"); lg.drawImage(g.canvas, 0, 0); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = "grayscale(1) contrast(9) invert(1)"; g.drawImage(c, 0, 0); g.filter = "none"; g.restore(); };

/** the Colossal behind the wall at true scale: head + shoulders over the top (head ≈ quarter of the wall's height), hands gripping it */
const colossalOverWall = (gg: G, c: Cam, zW: number, T: number, rise: number, opt: { jaw?: number; lean?: number } = {}) => {
  const p = proj(c, [0, 64, zW + 6]), q = proj(c, [0, 0, zW + 6]); if (!p || !q) return null;
  const wallPx = q[1] - p[1], sc = (0.27 * wallPx) / 418, lean = opt.lean ?? 0;
  const hy = p[1] - 255 * sc * rise + (1 - rise) * 330 * sc + lean * 60 * sc;
  drawColossal2(gg, p[0] + lean * 20 * sc, hy, sc, { T, shoulders: true, glow: 0.3 + 0.6 * rise, steam: 1, jaw: opt.jaw ?? 0 });
  if (rise > 0.5) { const hs = sc * 0.62, up = (1 - clamp((rise - 0.5) / 0.4)) * 200 * sc; drawColossalHand(gg, p[0] - 330 * sc, p[1] - 108 * hs + up, hs, 1); drawColossalHand(gg, p[0] + 330 * sc, p[1] - 108 * hs + up, hs, -1); }
  return { head: [p[0], hy] as [number, number], top: p[1], sc };
};

// ---------------- shots
type Shot = { id: string; a: number; b: number; draw: (g: G, t: number, T: number, f: number) => void; hard?: boolean };
const street = (g: G, o: StreetOpt, px = 0) => (px > 0 ? blurred(g, px, (lg) => streetSet(lg, W, H, o)) : streetSet(g, W, H, o));

const SH: Shot[] = [
  // 1 HOOK — a colossal shadow sweeps over you, the hand of the Colossal grips the wall, title slams
  { id: "hook", a: 0, b: 3.62, draw: (g, t, T, f) => {
    const zin = 1.5 - 0.42 * ease(t / 0.8);
    g.save(); if (t < 0.4) shake(g, 18 * (1 - t / 0.4), f); g.translate(540, 900); g.scale(zin, zin); g.translate(-540, -900);
    street(g, { light: "dawn", camY: 1.7, pitch: -0.32, camZ: -2, wallZ: 150, t: T, behindWall: (gg, c) => { const p = proj(c, [0, 64, 156]), q = proj(c, [0, 0, 156]); if (!p || !q) return; const hs = ((q[1] - p[1]) / 64) * 0.04; const up = ease((t - 0.2) / 1.6); drawColossalHand(gg, p[0] - 160 * hs, p[1] - 108 * hs + (1 - up) * 260 * hs, hs, 1); } }, 2.5);
    // shadow sweeping across the street
    const sw = ease((t - 0.1) / 1.4); g.fillStyle = `rgba(20,10,30,${0.55 * sw})`; g.fillRect(0, 0, W, H);
    const [hx, hy] = [540, 1180]; you(g, 540, hy + 607 * 2.1, 2.1, { t: T, shock: rmp(t, 0.2), mouth: 0.5 * rmp(t, 0.2), brow: 0.8 * rmp(t, 0.1), look: -0.2 });
    g.restore();
    if (t < 0.12) flashOver(g, "#ffffff", 0.85 * (1 - t / 0.12));
    stamp(g, "SURVIVE", 540, 330, back((t - 0.45) / 0.22, 2.4), "#f4ead6", -0.06, 130);
    stamp(g, "1 DAY", 540, 480, back((t - 0.95) / 0.22, 2.4), "#d8342e", -0.06, 150);
    void hx;
  } },
  // 2 6:00 AM — dawn over the rooftops, the camera sinks into the street, you stretch, birds
  { id: "dawn", a: 3.62, b: 8.81, draw: (g, t, T) => {
    const k = ease(t / 5.0), camY = lerp(48, 4, ease(t / 1.6));
    street(g, { light: "dawn", camY, pitch: lerp(0.22, -0.06, ease(t / 1.6)), camZ: -4 + t * 1.2, wallZ: 420, t: T }, t > 1.4 ? 2.2 : 0);
    for (let b = 0; b < 7; b++) { const u = ((t * 0.12 + b * 0.13) % 1), bx = -60 + u * (W + 120), by = 520 + Math.sin(u * 9 + b) * 30 + b * 22, fl = Math.sin(T * 14 + b) * 0.6; g.save(); g.translate(bx, by); g.strokeStyle = "#2a1a24"; g.lineWidth = 4; g.lineCap = "round"; g.beginPath(); g.moveTo(-16, -6 * fl); g.quadraticCurveTo(-6, -12 - 6 * fl, 0, 0); g.quadraticCurveTo(6, -12 - 6 * fl, 16, -6 * fl); g.stroke(); g.restore(); }
    if (t > 1.25) { const s = 1.35, x = 540, fy = 1940 + 607 * s * 0.0 + 220; const yawn = clamp((T - 5.0) / 0.5) * clamp((7.3 - T) / 0.4);
      you(g, x, fy + (1 - ease((t - 1.25) / 0.4)) * 500, s, { t: T, blink: yawn, mouth: yawn * 0.9, smile: 0.8 * rmp(T, 7.3, 0.3), brow: 0.2 - 0.3 * rmp(T, 7.3, 0.3) });
      motes(g, T, "#fff2d0", 20, [0, 600, W, 900], 10); }
    vignette(g, 0.35, "#3a1a30"); void k;
  } },
  // 3 8:00 AM — lightning outside the wall, then the Colossal Titan rises over the top
  { id: "colossal", a: 8.81, b: 13.98, draw: (g, t, T, f) => {
    const bolt = clamp((T - 9.95) / 0.08) * clamp((10.7 - T) / 0.4), rise = ease((T - 11.5) / 1.9), wobble = T > 10 && T < 10.6 ? 10 : 0;
    g.save(); if (wobble) shake(g, wobble, f);
    let head: [number, number] = [540, 600];
    street(g, { light: "day", camY: 1.7, pitch: lerp(-0.2, -0.36, rise), camZ: -2, wallZ: 105, gate: 0, t: T, behindWall: (gg, c) => {
      const p = proj(c, [0, 64, 111]); if (!p) return;
      if (bolt > 0) lightning(gg, p[0] + 60, p[1] + 20, -50, bolt, 3);
      if (rise > 0) { const r = colossalOverWall(gg, c, 105, T, rise); if (r) head = r.head; } } });
    if (bolt > 0) flashOver(g, "#fff2b0", 0.45 * bolt);
    // you, small and frozen in the street foreground, back to us
    const s = 0.55; you(g, 540, 1880, s, { t: T, shock: rmp(T, 11.9, 0.3) });
    g.restore();
    if (rise > 0.6) { g.save(); g.globalAlpha = clamp((rise - 0.6) / 0.3); for (let k = 0; k < 3; k++) { g.font = "900 120px serif"; g.lineWidth = 16; g.strokeStyle = "#fff"; g.fillStyle = "#7a1a1a"; g.textAlign = "center"; g.strokeText("ド", 180 + k * 360, 1100 + Math.sin(T * 20 + k) * 6); g.fillText("ド", 180 + k * 360, 1100 + Math.sin(T * 20 + k) * 6); } g.restore(); }
    stamp(g, "60 M", 860, head[1] - 200, back((T - 12.25) / 0.25, 2.2), "#d8342e", 0.08, 90);
  } },
  // 4 the Colossal kicks the gate in: the leg smashes through, the wall bursts, rubble flies, titans walk in through the hole
  { id: "gate", a: 13.98, b: 17.21, draw: (g, t, T, f) => {
    const kick = T >= 14.32, kt = T - 14.32, breach = kick ? 0.35 + 0.65 * ease(kt / 0.35) : 0;
    const leg = kick ? clamp(kt / 0.12) * clamp((1.0 - kt) / 0.5) : 0, pre = clamp((T - 14.0) / 0.32);
    g.save(); if (kick && kt < 1.1) shake(g, 30 * (1 - kt / 1.1), f); else if (!kick) shake(g, 4 * pre, f);
    const cam = streetSet(g, W, H, { light: "day", camY: 2.4, pitch: -0.28, camZ: -4 + t * 0.6, wallZ: 105, gate: breach, t: T, behindWall: (gg, c) => { colossalOverWall(gg, c, 105, T, 1, { jaw: 0.3 * rmp(T, 14.2, 0.2), lean: rmp(T, 14.1, 0.25) * (1 - rmp(T, 15.2, 0.6)) }); }, throughGate: (gg, c) => {
      if (leg <= 0) return; const p = proj(c, [0, 14, 104]); if (!p) return; const sc = (proj(c, [0, 0, 104])![1] - proj(c, [0, 30, 104])![1]) / 30;
      // the skinless red shin + foot thrusting through toward us
      gg.save(); gg.translate(p[0], p[1]); const z = 0.8 + 0.7 * leg; gg.scale(z, z);
      gg.fillStyle = "#c3322a"; gg.beginPath(); gg.ellipse(0, -6 * sc, 16 * sc, 24 * sc, 0, 0, Math.PI * 2); gg.fill();
      gg.strokeStyle = "#5c0806"; gg.lineWidth = 2; for (let k = -6; k <= 6; k++) { gg.beginPath(); gg.moveTo(k * 2.2 * sc, -28 * sc); gg.quadraticCurveTo(k * 2.6 * sc, -6 * sc, k * 2 * sc, 16 * sc); gg.stroke(); }
      gg.fillStyle = "#e9c38c"; gg.beginPath(); gg.ellipse(-3 * sc, -4 * sc, 4 * sc, 20 * sc, 0.1, 0, Math.PI * 2); gg.fill(); gg.lineWidth = 3; gg.strokeStyle = "#1a0a08"; gg.stroke();
      gg.restore(); } });
    // rubble flying toward the camera in 3D (each block has its own arc), then rolling dust
    if (kick) for (let k = 0; k < 40; k++) { const u = kt * (0.7 + 0.6 * rnd(k, 1)); if (u > 2.2) continue;
      const wx = (rnd(k, 2) - 0.5) * 30 + (rnd(k, 3) - 0.5) * 40 * u, wz = 102 - u * (40 + 50 * rnd(k, 4)), wy = Math.max(0, 6 + 30 * rnd(k, 5) + u * (40 * rnd(k, 6)) - 30 * u * u);
      const p = proj(cam, [wx, wy, wz]), q = proj(cam, [wx, wy + 1, wz]); if (!p || !q) continue; const r = Math.max(2, (q[1] - p[1]) * -1) * (1 + 3 * rnd(k, 7));
      g.save(); g.translate(p[0], p[1]); g.rotate(u * 6 * (rnd(k, 8) - 0.5)); g.fillStyle = mix("#c8b494", "#7a6a5a", rnd(k, 9)); g.strokeStyle = "#2a1a10"; g.lineWidth = 2; g.beginPath(); g.moveTo(-r, -r * 0.6); g.lineTo(r * 0.7, -r); g.lineTo(r, r * 0.5); g.lineTo(-r * 0.4, r * 0.8); g.closePath(); g.fill(); g.stroke(); g.restore(); }
    const hole = proj(cam, [0, 14, 101]);
    if (kick && hole) { steam(g, hole[0], hole[1] + 120, 700 + 500 * clamp(kt / 1.5), T, clamp(kt / 0.3) * clamp((3.2 - kt) / 1.2), "#e6dcc8", 20); }
    // titans walk in through the hole: they start inside the breach and come down the street with a heavy gait
    const walkers: [Kind, number, number][] = [["smile", 15.15, -1.5], ["old", 15.5, 5], ["bugeye", 15.85, -5], ["tall", 16.15, 2.5]];
    const order = walkers.map(([k, t0, x]) => ({ k, x, z: 100 - Math.max(0, T - t0) * 16, on: T > t0 })).filter((w) => w.on).sort((a, b) => b.z - a.z);
    for (const w of order) titan3D(g, cam, w.k, w.x + Math.sin(T * 0.7 + w.x) * 0.6, w.z, T * 0.8 + w.x, 1, { reach: w.k === "smile" ? 0.3 : 0 });
    g.restore();
    if (kick && kt < 0.1) flashOver(g, "#ffffff", 0.85 * (1 - kt / 0.1));
  } },
  // 5 9:00 AM — you run, a titan reaches… cut to behind it: Levi swings in on his wires, spins, and slices the NAPE; it falls forward
  { id: "chase", a: 17.21, b: 22.79, draw: (g, t, T, f) => {
    if (T < 20.35) {
      street(g, { light: "day", camY: 2.4, pitch: -0.12, camZ: 30 - t * 7, wallZ: 260, t: T }, 3);
      const tx = 560, ty = 2300, ts = 1.45 - 0.1 * ease(t / 3);
      drawPure(g, "smile", tx, ty, ts, { T, walk: 1, reach: clamp((T - 18.6) / 0.8), grin: 0.6 });
      const run = Math.abs(Math.sin(T * 9)), yy = 1960 + 607 * 2.2 - 820 + run * 26;
      you(g, 540 + Math.sin(T * 4.5) * 30, yy, 2.2, { t: T, shock: 1, mouth: 0.4 + 0.3 * run, brow: 1 });
      if (T > 18.8) speedLines(g, W, H, 540, 900, 0.35, Math.floor(T * 15));
      return;
    }
    // behind the titan: its back fills the frame, you tiny down the street, Levi dives in from the rooftops
    const u = clamp((T - 20.35) / 0.95), hitT = 21.02, fall = 0, fk = (T - 21.15) / 0.75;
    g.save(); if (T > hitT && T < hitT + 0.35) shake(g, 12, f);
    const cam = streetSet(g, W, H, { light: "day", camY: 9, pitch: -0.02, camZ: -14 + (T - 20.35) * 1.5, wallZ: 260, t: T });
    const yp = proj(cam, [0.5, 0, 60]); if (yp) you(g, yp[0], yp[1], (proj(cam, [0, 0, 60])![1] - proj(cam, [0, 1.7, 60])![1]) / 600, { t: T, shock: 1 });
    // titan seen from behind, reaching toward you; after the cut it slumps and topples forward (away from us)
    const TX = 640, TY = 1880, TS = 1.22;
    if (fk > 1 && fk < 1.5) shake(g, 26 * (1 - (fk - 1) / 0.5), f);
    topple(g, TX, TY, 900 * TS, Math.max(0, fk), -1, T, () => drawPure(g, "smile", TX, TY, TS, { T, walk: T < hitT ? 0.8 : 0, reach: T < hitT ? 0.7 : 0.15, back: true, wound: clamp((T - hitT) / 0.15), slump: clamp(fk * 2) * 0.4 }));
    const [nx, ny] = napeOf("smile", TX, TY, TS); const ny2 = ny - fall * 260 + (TY - ny) * 0.45 * fall * 0;
    // Levi: wire from a rooftop, a long smooth dive, a 2-turn spin around the nape, then lands on the titan's shoulder
    const anchor: [number, number] = [120, 260];
    const path: [number, number][] = [[-120, 420], [200, 560], [420, ny - 220], [nx - 120, ny - 40], [nx + 140, ny - 10], [nx + 200, ny - 160], [nx + 120, ny - 300]];
    const lu = smoothstep3(u), spin = Math.PI * 4;
    if (T < 21.5) {
      const [lx, ly] = bez(path, lu); if (T < hitT) wire(g, [lx, ly], anchor, clamp((T - 20.35) / 0.12));
      flier(g, path, lu, spin * clamp((lu - 0.45) / 0.4), (gg, x, y, rot) => { gg.save(); gg.translate(x, y); gg.rotate(rot); drawLevi(gg, 0, 300 * 0.62, 0.62, { t: T, wind: 1.6 }); blade(gg, 95, -10, -0.3, 170); blade(gg, -95, -10, Math.PI + 0.3, 170); gg.restore(); });
      if (T > 20.75) steam(g, lx - 40, ly + 60, 150, T * 3, 0.6, "#f4f4f6", 8);
    } else { const k = smoothstep3((T - 21.5) / 0.5); const lx = lerp(nx + 120, 880, k), ly = lerp(ny - 300, 980, k) - Math.sin(k * Math.PI) * 120; drawLevi(g, lx, ly + 120, lerp(0.42, 0.3, k), { t: T, wind: 1.2 * (1 - k) + 0.3 }); }
    smear(g, nx, ny - 10, 120, -2.6, 0.9, (T - 20.9) / 0.22, 46);
    if (T > hitT && fk < 0.15) gush(g, nx, ny, T, clamp((T - hitT) / 0.1)); else if (T > hitT) steam(g, TX - 500, TY - 200, 700, T, 0.5 * clamp((2.5 - fk) / 1.5), "#ffffff", 10);
    g.restore();
    if (T > hitT && T < hitT + 0.07) impactFrame(g);
    stamp(g, "LEVI", 840, 360, back((T - 21.7) / 0.25, 2.4), "#2f5c3c", 0.06, 110);
  } },
  // 6 NOON — the gear assembles on you; two blades, two gas tanks, aim for the nape
  { id: "gear", a: 22.79, b: 29.33, draw: (g, t, T) => {
    vgrad(g, [[0, "#2a4a3a"], [0.6, "#4a6a50"], [1, "#1e2e24"]]);
    g.save(); g.globalAlpha = 0.18; for (let k = 0; k < 24; k++) { g.save(); g.translate(540, 900); g.rotate((k / 24) * Math.PI * 2 + T * 0.1); g.fillStyle = k % 2 ? "#ffffff" : "#c8e8d0"; g.beginPath(); g.moveTo(0, 0); g.lineTo(-60, -1400); g.lineTo(60, -1400); g.fill(); g.restore(); } g.restore();
    const s = 1.85, x = 540, fy = 1800; const intro = back((t) / 0.4, 1.8);
    g.save(); g.translate(x, fy); g.scale(intro, intro); g.translate(-x, -fy);
    you(g, x, fy, s, { t: T, smile: 0.3 * rmp(T, 23.5, 0.4), brow: -0.6, mouth: 0 });
    // blades fly into the fists at "two blades"
    const bk = ease((T - 24.9) / 0.35);
    if (bk > 0) for (const sd of [-1, 1]) { const [fx, fy2] = fistAt(x, fy, s, sd); blade(g, lerp(fx + sd * 600, fx, bk), lerp(fy2 - 500, fy2 + 10, bk), sd > 0 ? -1.2 + 0.4 * bk : Math.PI + 1.2 - 0.4 * bk, 300); }
    g.restore();
    if (T > 24.9 && T < 25.1) flashOver(g, "#ffffff", 0.35);
    stamp(g, "2 BLADES", 540, 640, back((T - 24.95) / 0.22, 2.4) * clamp((25.8 - T) / 0.2), "#e8eef4", -0.06, 100);
    stamp(g, "2 GAS TANKS", 540, 640, back((T - 25.85) / 0.22, 2.4) * clamp((27.0 - T) / 0.2), "#9ab0c0", 0.04, 96);
    // gas puffs at the hips for "gas tanks"
    if (T > 25.85 && T < 27.2) { const [hx, hy] = [x, fy - 396 * s]; steam(g, hx - 180, hy, 220, T * 2, 0.7, "#f4f4f6", 8); steam(g, hx + 180, hy, 220, T * 2 + 1, 0.7, "#f4f4f6", 8); }
    // AIM FOR THE NAPE: zoom to a titan's nape with a target ring
    const nk = ease((T - 27.0) / 0.35);
    if (nk > 0) { g.save(); g.globalAlpha = nk; vgrad(g, [[0, "#1a0e10"], [1, "#3a1a1a"]]); g.restore();
      g.save(); g.globalAlpha = nk; drawPure(g, "tall", 540, 2900, 2.3, { T, back: true }); g.restore();
      const ny = napeOf("tall", 540, 2900, 2.3)[1]; g.save(); g.globalAlpha = nk; g.strokeStyle = "#ff3a3a"; g.lineWidth = 10; const r = 120 + 20 * Math.sin(T * 8); g.beginPath(); g.arc(540, ny, r, 0, Math.PI * 2); g.stroke(); g.lineWidth = 6; for (const [a, b2] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) { g.beginPath(); g.moveTo(540 + a * (r - 40), ny + b2 * (r - 40)); g.lineTo(540 + a * (r + 40), ny + b2 * (r + 40)); g.stroke(); } g.restore();
      stamp(g, "AIM FOR", 540, 620, back((T - 27.05) / 0.2, 2.4), "#f4ead6", -0.06, 100); stamp(g, "THE NAPE", 540, 760, back((T - 28.65) / 0.2, 2.4), "#ff3a3a", -0.06, 120); }
  } },
  // 7 3:00 PM — outside the walls; the Smiling Titan leans out from behind a giant tree
  { id: "smile", a: 29.33, b: 33.7, draw: (g, t, T) => {
    const lean = ease((T - 31.7) / 0.9), push = 1 + 0.25 * ease((T - 31.6) / 2);
    g.save(); g.translate(540, 1000); g.scale(push, push); g.translate(-540, -1000);
    blurred(g, 1.6, (lg) => fieldSet(lg, W, H, { light: "day", t: T, px: t * 40, trees: true, horizon: 820, details: true }));
    if (lean > 0) drawPure(g, "tall", lerp(1250, 740, lean), 2650, 1.75, { T, grin: 0.3 + 0.7 * lean, lookUp: 0 });
    // you on your horse? keep it simple: you standing in the grass, back to us, small
    you(g, 330, 1880, 0.9, { t: T, shock: rmp(T, 32.0, 0.3), look: 0.8, brow: 0.8 * rmp(T, 31.8, 0.3) });
    g.restore();
    if (lean > 0.4) { g.save(); g.globalAlpha = clamp((lean - 0.4) / 0.3); vignette(g, 0.5, "#000000"); g.restore(); }
  } },
  // 8 fire your hooks into its back, reel in, spin, and slice the nape
  { id: "fly", a: 33.7, b: 36.86, draw: (g, t, T, f) => {
    const hitT = 35.98, fall = 0, fk = (T - 36.1) / 0.55;
    g.save(); if (T > hitT && T < hitT + 0.3) shake(g, 14, f);
    blurred(g, 3, (lg) => fieldSet(lg, W, H, { light: "day", t: T, px: 300 + t * 500, trees: true, horizon: 1150 }));
    const TX = 520, TY = 1900, TS = 1.08;
    if (fk > 1 && fk < 1.5) shake(g, 24 * (1 - (fk - 1) / 0.5), f);
    topple(g, TX, TY, 900 * TS * heightOf("tall"), Math.max(0, fk), 1, T, () => drawPure(g, "tall", TX, TY, TS, { T, walk: T < hitT ? 0.6 : 0, back: true, wound: clamp((T - hitT) / 0.15), slump: clamp(fk * 2) * 0.4, reach: 0.2 }));
    const [nx, ny] = napeOf("tall", TX, TY, TS);
    // hooks bite into the upper back on both sides of the nape
    const h1: [number, number] = [nx - 150, ny + 120], h2: [number, number] = [nx + 150, ny + 110];
    const path: [number, number][] = [[150, 1750], [260, 1500], [380, 1200], [nx - 200, ny + 60], [nx - 60, ny - 60], [nx + 160, ny - 40], [nx + 260, ny - 240], [nx + 200, ny - 480]];
    const u = smoothstep3(clamp((T - 34.3) / 1.95)), spinK = clamp((u - 0.5) / 0.35);
    const [px, py] = bez(path, u);
    if (T > 33.95 && T < hitT) { wire(g, [px - 20, py + 20], h1, clamp((T - 33.95) / 0.18)); wire(g, [px + 20, py + 20], h2, clamp((T - 34.05) / 0.18)); }
    if (T > 34.3) steam(g, px - 30, py + 60, 200, T * 3, 0.7, "#f4f4f6", 8);
    flier(g, path, u, Math.PI * 4 * spinK, (gg, x, y, rot) => { gg.save(); gg.translate(x, y); gg.rotate(rot + (1 - spinK) * -0.5); you(gg, 0, 300 * 0.8, 0.8, { t: T, cape: true, wind: 2, brow: -1, mouth: 0.4 * rmp(T, 35.0, 0.2) }); blade(gg, 120, -10, -0.3, 220); blade(gg, -120, -10, Math.PI + 0.3, 220); gg.restore(); }, 3, 0.02);
    smear(g, nx, ny - 10, 140, Math.PI + 0.4, -0.5 + Math.PI * 2, (T - 35.82) / 0.22, 52);
    if (T > hitT && fk < 0.15) gush(g, nx, ny, T, clamp((T - hitT) / 0.1));
    speedLines(g, W, H, px, py, 0.45, Math.floor(T * 20));
    g.restore();
    if (T > hitT && T < hitT + 0.07) impactFrame(g);
  } },
  // 9 6:00 PM — sunset over the rooftops; you sit on a roof ridge and breathe out
  { id: "sunset", a: 36.86, b: 40.35, draw: (g, t, T) => {
    street(g, { light: "sunset", camY: 34, pitch: 0.1, camZ: -10 + t * 2, wallZ: 520, t: T }, 1.2);
    motes(g, T, "#ffe0a0", 24, [0, 700, W, 900], 12);
    you(g, 540, 1900 + 607 * 1.7 - 900, 1.7, { t: T, cape: true, wind: 0.6, blink: rmp(T, 39.15, 0.1) * (1 - rmp(T, 39.4, 0.15)), smile: 0.2 + 0.5 * rmp(T, 39.0, 0.4), brow: 0.1, look: -0.3 });
    vignette(g, 0.4, "#3a1020");
  } },
  // 10 an airship crosses the sunset; a man jumps; the parachute opens
  { id: "airship", a: 40.35, b: 44.72, draw: (g, t, T) => {
    street(g, { light: "sunset", camY: 3, pitch: -0.38, camZ: 0, wallZ: 300, t: T }, 1.5);
    const ax = lerp(1400, -500, clamp(t / 4.2)); drawAirship(g, ax, 380, 0.7, "sunset");
    if (T > 42.6) { const u = T - 42.6, open = ease((T - 43.6) / 0.35), fy = 470 + Math.min(u, 1.0) * 420 + Math.max(0, u - 1.0) * 120, fx = lerp(560, 600, clamp(u));
      drawReinerChute(g, fx, fy, 0.55 + 0.25 * open, open, T); }
    you(g, 300, 2000 + 607 * 1.6 - 820, 1.6, { t: T, cape: true, wind: 0.5, look: 0.5, brow: 0.8, shock: 0.6 * rmp(T, 43.5, 0.3) });
  } },
  // 11 lightning — the Armored Titan lands in front of you
  { id: "armored", a: 44.72, b: 47.85, draw: (g, t, T, f) => {
    const bolt = clamp((T - 44.8) / 0.06) * clamp((45.6 - T) / 0.4), land = clamp((T - 46.0) / 0.25), dust = clamp((T - 46.2) / 1.2);
    g.save(); if (T > 46.2 && T < 46.9) shake(g, 30 * (1 - (T - 46.2) / 0.7), f);
    street(g, { light: "sunset", camY: 1.8, pitch: -0.2, camZ: -2, wallZ: 220, t: T }, 2.2);
    if (bolt > 0) { lightning(g, 540, 1500, -100, bolt, 9); flashOver(g, "#fff2b0", 0.55 * bolt); }
    if (land > 0) { const y = lerp(-400, 1880, ease(land)); drawArmored(g, { x: 540, y, s: 1.35, T, steam: 1, jaw: 0.2, kneeL: 0.25 * (1 - dust), kneeR: 0.25 * (1 - dust), hipL: -0.15, hipR: 0.15 }); }
    steam(g, 540, 1800, 1100, T, dust * 1.2, "#e8c8a8", 22); debris(g, 540, 1860, clamp((T - 46.2) / 1.2), 22, 24, "#b89a78", 7);
    g.restore();
    if (T > 46.2 && T < 46.32) flashOver(g, "#ffffff", 0.7);
    stamp(g, "ARMORED TITAN", 540, 300, back((T - 46.5) / 0.25, 2.2), "#e8c890", -0.05, 86);
  } },
  // 12 behind you… the Attack Titan walks out of the steam
  { id: "attack", a: 47.85, b: 51.25, draw: (g, t, T) => {
    vgrad(g, [[0, "#3a1a2a"], [0.5, "#a8584a"], [1, "#2a1414"]]);
    blurred(g, 3, (lg) => streetSet(lg, W, H, { light: "sunset", camY: 1.8, pitch: -0.3, camZ: -2, wallZ: 220, t: T }));
    const walk = ease(t / 3.2), x = lerp(320, 520, walk), s = lerp(1.1, 1.75, walk);
    steam(g, 540, 1500, 1300, T, 0.9, "#fff0e0", 22);
    const ph = T * 3; drawAttack(g, { x, y: 1950 + 200 * walk, s, T, face: 1, steam: 0.6, glow: 1, jaw: 0.1 + 0.7 * rmp(T, 50.1, 0.25), hipL: Math.sin(ph) * 0.35, kneeL: Math.max(0, -Math.sin(ph)) * 0.5, hipR: -Math.sin(ph) * 0.35, kneeR: Math.max(0, Math.sin(ph)) * 0.5, shL: -Math.sin(ph) * 0.3, shR: Math.sin(ph) * 0.3, elL: 0.3, elR: 0.3 });
    steam(g, 540, 1900, 1000, T + 3, 0.6, "#ffe8d8", 12);
    if (T > 50.2) { g.save(); g.globalAlpha = clamp((T - 50.2) / 0.2); for (let k = 0; k < 4; k++) { g.font = "900 140px serif"; g.lineWidth = 20; g.strokeStyle = "#fff"; g.fillStyle = "#7a1a8a"; g.textAlign = "center"; const xx = 150 + (k % 2) * 780, yy = 500 + Math.floor(k / 2) * 500 + Math.sin(T * 30 + k) * 8; g.strokeText("ゴ", xx, yy); g.fillText("ゴ", xx, yy); } g.restore(); }
    stamp(g, "ATTACK TITAN", 540, 300, back((T - 49.4) / 0.25, 2.2), "#3ad88a", 0.05, 86);
  } },
  // 13 THE FIGHT — charge, wind-up close-up, smear, impact frame + slow-mo crack, Reiner's tackle sends Eren through a house,
  // Eren rises and both leap — freeze mid-air on TO BE CONTINUED
  { id: "fight", a: 51.25, b: 58.6, draw: (g, t, T, f) => {
    const freeze = T >= C.freeze, TT = freeze ? C.freeze : T;
    const bgSt = (o: Partial<StreetOpt>, blur = 3) => blurred(g, blur, (lg) => streetSet(lg, W, H, { light: "sunset", camY: 3, pitch: -0.2, camZ: -8, wallZ: 240, t: TT, ...o }));
    const dustKick = (x: number, y: number, k: number, tt: number) => steam(g, x, y, 380, tt, k, "#d8b898", 10);
    g.save();
    if (TT < 52.0) { // (a) the charge — wide, low, both running in
      const c = smoothstep3((TT - 51.25) / 0.75), ph = TT * 7;
      if (TT < 51.5) shake(g, 6, f);
      bgSt({ camZ: -8 + c * 3 });
      const run = (s: number): Partial<Pose> => ({ hipL: Math.sin(ph) * 0.6 * s, kneeL: Math.max(0, -Math.sin(ph)) * 0.9, hipR: -Math.sin(ph) * 0.6 * s, kneeR: Math.max(0, Math.sin(ph)) * 0.9, shL: -Math.sin(ph) * 0.6, shR: Math.sin(ph) * 0.6, elL: 1.0, elR: 1.0 });
      drawArmored(g, { x: lerp(1250, 760, c), y: 1900 - Math.abs(Math.sin(ph)) * 30, s: 1.0, T: TT, face: -1, lean: -0.25, jaw: 0.6, steam: 0.6, ...run(1) });
      drawAttack(g, { x: lerp(-170, 320, c), y: 1900 - Math.abs(Math.sin(ph + 1)) * 30, s: 1.0, T: TT, face: 1, lean: 0.3, jaw: 1, glow: 1, steam: 0.6, ...run(1) });
      for (let k = 0; k < 4; k++) dustKick(lerp(-170, 320, c) + 40, 1900, 0.6, TT + k);
      speedLines(g, W, H, 540, 1100, 0.5, Math.floor(TT * 20));
    } else if (TT < 52.93) { // (b) close-up wind-up: Eren's face and cocked fist, then (c) the swing smear
      const w = smoothstep3((TT - 52.0) / 0.6), sw = clamp((TT - 52.75) / 0.18);
      vgrad(g, [[0, "#2a0a10"], [1, "#a83a2a"]]); speedLines(g, W, H, 540, 900, 0.55, Math.floor(TT * 24), "rgba(255,230,200,0.6)");
      drawAttack(g, { x: 520 - 120 * sw, y: 1900 + 1250, s: 2.6, T: TT, face: 1, lean: 0.1 + 0.3 * sw, jaw: 0.9, glow: 1, steam: 0.4, shR: lerp(lerp(0.4, -0.6, w), 1.6, sw), elR: lerp(lerp(1.2, 2.0, w), 0.0, sw), shL: 0.3, elL: 1.2 });
      if (sw > 0) { g.save(); g.globalCompositeOperation = "lighter"; for (let k = 0; k < 10; k++) { g.strokeStyle = `rgba(255,220,180,${0.08 + 0.05 * k})`; g.lineWidth = 120 - k * 10; g.beginPath(); g.arc(380, 1400, 700, -2.4 + k * 0.04, -2.4 + 1.6 * sw); g.stroke(); } g.restore(); }
      g.save(); g.globalAlpha = clamp((TT - 52.1) / 0.2); for (let k = 0; k < 4; k++) { g.font = "900 150px serif"; g.lineWidth = 20; g.strokeStyle = "#fff"; g.fillStyle = "#7a1a8a"; g.textAlign = "center"; const xx = 160 + (k % 2) * 760, yy = 420 + Math.floor(k / 2) * 420 + Math.sin(TT * 30 + k) * 8; g.strokeText("ゴ", xx, yy); g.fillText("ゴ", xx, yy); } g.restore();
    } else if (TT < 53.95) { // (d) IMPACT: slow-motion close-up of the Armored Titan's face cracking, shards flying, head snapping back
      const k = (TT - 52.93) / 1.02, slow = 0.25 + 0.75 * smoothstep3((k - 0.55) / 0.45), kk = clamp(k * slow * 1.6);
      shake(g, 26 * (1 - k), f);
      vgrad(g, [[0, "#f0c070"], [1, "#a8402a"]]);
      for (let r = 0; r < 3; r++) { const u = clamp((kk - r * 0.12) / 0.8); g.strokeStyle = `rgba(255,255,235,${1 - u})`; g.lineWidth = 50 * (1 - u); g.beginPath(); g.arc(560, 760, 100 + 900 * u, 0, Math.PI * 2); g.stroke(); }
      drawArmored(g, { x: 640 + 140 * kk, y: 760 + 900 * 3.0 * 0.95, s: 3.0, T: TT, face: -1, lean: 0.45 * kk, head: 0.55 * kk, crack: clamp(kk * 1.8), jaw: 0.6, glow: 1, steam: 0.3 });
      drawAttack(g, { x: -260 + 60 * kk, y: 1900 + 1700, s: 2.4, T: TT, face: 1, lean: 0.5, jaw: 1, glow: 1, shR: 1.6, elR: 0.0, shL: 0.2, elL: 1.2 });
      for (let s2 = 0; s2 < 26; s2++) { const u = kk * (0.6 + 0.8 * rnd(s2, 1)); const x = 560 + Math.cos(-2.4 + rnd(s2, 2) * 2.4) * 900 * u, y = 760 + Math.sin(-2.4 + rnd(s2, 2) * 2.4) * 600 * u + 500 * u * u, r = 10 + 34 * rnd(s2, 3);
        g.save(); g.translate(x, y); g.rotate(u * 8 * (rnd(s2, 4) - 0.5)); g.fillStyle = "#e6cf9e"; g.strokeStyle = "#1a1012"; g.lineWidth = 3; g.beginPath(); g.moveTo(-r, -r * 0.5); g.lineTo(r * 0.8, -r); g.lineTo(r, r * 0.4); g.lineTo(-r * 0.3, r * 0.7); g.closePath(); g.fill(); g.stroke(); g.restore(); }
      steam(g, 560, 760, 900, TT * 2, 0.6 * (1 - k), "#fff0d8", 14);
    } else if (TT < 55.45) { // (e) Reiner's counter: a shoulder tackle that drives Eren back through a house
      const k = smoothstep3((TT - 53.95) / 0.55), hit = TT > 54.5, fly = clamp((TT - 54.5) / 0.6);
      if (hit && TT < 55.2) shake(g, 28 * (1 - (TT - 54.5) / 0.7), f);
      bgSt({ camZ: -8, camX: 0 }, 2.5);
      const ex = lerp(380, 1000, smoothstep3(fly)), ey = 1900 - Math.sin(fly * Math.PI) * 180;
      drawAttack(g, { x: ex, y: ey, s: 1.0, T: TT, face: 1, lean: -0.6 * fly, head: -0.5 * fly, jaw: 1, glow: 1, steam: 0.6, shL: 1.2 * fly, elL: 0.4, shR: 1.4 * fly, elR: 0.6, hipL: 0.6 * fly, kneeL: 0.8 * fly, hipR: 0.3, kneeR: 0.4 });
      drawArmored(g, { x: lerp(1000, 360, k) + (hit ? 220 * smoothstep3(fly) : 0), y: 1900, s: 1.05, T: TT, face: 1, lean: 0.55 * k, head: 0.2, jaw: 0.6, crack: 1, steam: 0.6, shL: 1.0, elL: 1.6, shR: 0.6, elR: 1.6, hipL: -0.5 * k, kneeL: 0.6 * k, hipR: 0.4 * k, kneeR: 0.2 });
      if (hit) { // the house facade bursts: planks, plaster, dust
        for (let s2 = 0; s2 < 34; s2++) { const u = (TT - 54.5) * (0.8 + 0.6 * rnd(s2, 1)); const x = 980 + (rnd(s2, 2) - 0.3) * 900 * u, y = 1300 + (rnd(s2, 3) - 0.7) * 700 * u + 900 * u * u, wv = 12 + 40 * rnd(s2, 4);
          g.save(); g.translate(x, y); g.rotate(u * 6 * (rnd(s2, 5) - 0.5)); g.fillStyle = s2 % 3 ? "#5a3a26" : "#efe8da"; g.strokeStyle = "#1e1412"; g.lineWidth = 2.5; g.fillRect(-wv, -wv * 0.25, wv * 2, wv * 0.5); g.strokeRect(-wv, -wv * 0.25, wv * 2, wv * 0.5); g.restore(); }
        steam(g, 1000, 1500, 1100, TT * 2, clamp((TT - 54.5) / 0.2), "#d8c0a0", 20); }
      if (TT > 54.5 && TT < 54.56) impactFrame(g);
    } else { // (f) Eren tears himself out of the rubble, roars, both leap — mid-air clash, backlit by the sunset
      const rise = smoothstep3((TT - 55.45) / 0.8), leap = smoothstep3((TT - 56.5) / 1.1);
      bgSt({ camY: 1.2, pitch: -0.42, camZ: -6 }, 3.5);
      // sunset burst behind the clash point
      const cx = 545, cy = 820; glow(g, cx, cy, 700 * (0.4 + leap), "#ffd890", 0.7 * leap);
      g.save(); g.globalAlpha = 0.35 * leap; g.translate(cx, cy); g.rotate(TT * 0.2); for (let k = 0; k < 18; k++) { g.rotate(Math.PI / 9); g.fillStyle = "#fff0c0"; g.beginPath(); g.moveTo(0, 0); g.lineTo(-40, -1600); g.lineTo(40, -1600); g.fill(); } g.restore();
      steam(g, 760, 1700, 1200, TT, 0.8 * (1 - leap), "#e8d0b8", 18);
      // poses blend from rising/crouching into a twisted, full-extension flying punch; bodies tilt toward each other
      const tilted = (x: number, y: number, s: number, tilt: number, draw: () => void) => { const hy = y - 460 * s; g.save(); g.translate(x, hy); g.rotate(tilt); g.translate(-x, -hy);
        glow(g, x, hy - 120 * s, 520 * s, "#ffb040", 0.55 * leap); draw(); g.restore(); };
      const L = (a: number, b: number) => lerp(a, b, leap);
      const eS = 1.0 + 0.25 * leap, aS = 1.0 + 0.25 * leap;
      tilted(L(1180, 830), L(1950, 1560), aS, L(0, -0.55), () => drawArmored(g, { x: L(1180, 830), y: L(1950, 1560), s: aS, T: TT, face: -1, lean: L(-0.3, -0.35), head: L(-0.15, 0.25), crack: 1, jaw: 0.8, glow: 1, steam: 0.4,
        shR: L(0.6, 1.75), elR: L(1.2, 0.05), shL: L(0.4, -0.9), elL: L(1.2, 1.9), hipL: L(-0.3, -1.1), kneeL: L(0.4, 1.7), hipR: L(0.3, 0.6), kneeR: L(0.3, 1.2) }));
      tilted(L(260, 260), L(1950 + (1 - rise) * 300, 1560), eS, L(0, 0.55), () => drawAttack(g, { x: L(260, 260), y: L(1950 + (1 - rise) * 300, 1560), s: eS, T: TT, face: 1, lean: L(0.2, 0.35), head: TT < 56.4 ? -0.4 * rise : L(0, -0.25), jaw: 1, glow: 1, steam: 0.6,
        shR: L(0.5, 1.75), elR: L(1.3, 0.05), shL: L(-0.2, -0.9), elL: L(1.2, 1.9), hipL: L(-0.4, -1.1), kneeL: L(0.6, 1.7), hipR: L(0.4, 0.6), kneeR: L(0.3, 1.2) }));
      // fists meeting: shockwave rings + crackling sparks + floating debris
      if (leap > 0.75) { const k2 = clamp((leap - 0.75) / 0.25); for (let r = 0; r < 3; r++) { g.strokeStyle = `rgba(255,250,220,${0.9 * k2 * (1 - r * 0.25)})`; g.lineWidth = 18 - r * 5; g.beginPath(); g.ellipse(cx, cy, 120 + r * 110 * k2, 50 + r * 40 * k2, -0.2, 0, Math.PI * 2); g.stroke(); }
        g.save(); g.globalCompositeOperation = "lighter"; for (let k = 0; k < 14; k++) { const a = rnd(k, Math.floor(TT * 24)) * Math.PI * 2, r0 = 40, r1 = 140 + 180 * rnd(k, 3); g.strokeStyle = "#fff4c0"; g.lineWidth = 3 + 3 * rnd(k, 4); g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.lineTo(cx + Math.cos(a + 0.2) * (r0 + r1) * 0.5, cy + Math.sin(a + 0.2) * (r0 + r1) * 0.5); g.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); g.stroke(); } g.restore(); }
      for (let k = 0; k < 16; k++) { const x = 120 + rnd(k, 41) * 840, y = 1100 + rnd(k, 42) * 700 - leap * 120 * rnd(k, 43), r = 6 + 16 * rnd(k, 44); g.save(); g.translate(x, y); g.rotate(TT * (rnd(k, 45) - 0.5)); g.fillStyle = "#6a5a4a"; g.globalAlpha = leap; g.fillRect(-r, -r * 0.6, r * 2, r * 1.2); g.restore(); }
      if (leap > 0.2) speedLines(g, W, H, cx, cy, 0.5, Math.floor(TT * 20));
      if (TT > 55.8 && TT < 56.6) { g.save(); g.globalAlpha = clamp((TT - 55.8) / 0.15) * clamp((56.6 - TT) / 0.2); g.strokeStyle = "rgba(255,255,255,0.8)"; for (let k = 0; k < 20; k++) { g.lineWidth = 3 + 4 * rnd(k, 1); const a = -Math.PI / 2 + (rnd(k, 2) - 0.5) * 2.4; g.beginPath(); g.moveTo(330 + Math.cos(a) * 200, 900 + Math.sin(a) * 200); g.lineTo(330 + Math.cos(a) * 900, 900 + Math.sin(a) * 900); g.stroke(); } g.restore(); }
    }
    g.restore();
    if (TT >= 52.93 && TT < 53.02) impactFrame(g);
    if (freeze) { const u = T - C.freeze; const { c, g: lg } = layer("frz"); lg.drawImage(g.canvas, 0, 0); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = "sepia(0.7) contrast(1.1)"; g.drawImage(c, 0, 0); g.restore(); g.fillStyle = "rgba(20,10,10,0.2)"; g.fillRect(0, 0, W, H);
      const k = ease(u / 0.35); g.save(); g.translate(lerp(-700, 0, k), 1500); g.fillStyle = "#e8d8a8"; g.strokeStyle = "#1e1412"; g.lineWidth = 8; g.beginPath(); g.moveTo(80, -70); g.lineTo(820, -70); g.lineTo(960, 0); g.lineTo(820, 70); g.lineTo(80, 70); g.closePath(); g.fill(); g.stroke();
      g.font = "italic 900 70px Georgia, serif"; g.fillStyle = "#2a1a10"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("TO BE CONTINUED", 470, 4); g.restore(); }
  } },
];

// ---------------- captions & ribbons
const KEY: Record<string, string> = { survive: "#f2c034", day: "#f2c034", titan: "#ff4a4a", titans: "#ff4a4a", wall: "#d8c09a", "50": "#d8c09a", "60": "#ff4a4a", meter: "#ff4a4a", peaceful: "#7fe0a0",
  lightning: "#ffd23a", strikes: "#ffd23a", gate: "#ff8a3a", city: "#ff8a3a", run: "#ff4a4a", levi: "#4ac87a", captain: "#4ac87a", blades: "#c9e4ff", gas: "#c9e4ff", tanks: "#c9e4ff", nape: "#ff4a4a",
  smiling: "#ff4a4a", hooks: "#c9e4ff", fly: "#7fd0ff", cut: "#ff4a4a", sun: "#ffb04a", setting: "#ffb04a", airship: "#c9ccd6", parachute: "#c9ccd6", armored: "#f0d090", another: "#3ad88a", night: "#b04ad8", started: "#b04ad8" };
const keyCol = (w: string) => KEY[w.toLowerCase().replace(/[^a-z0-9]/g, "")];
const caption = (g: G, T: number) => {
  if (T > C.voice_end + 0.3) return;
  let i = -1; for (let k = 0; k < WS.length; k++) if (WS[k].s <= T + 0.03) i = k;
  if (i < 0 || T > WS[i].e + 0.45) return;
  let a = i; while (a > 0 && i - a < 2 && !/[.,?!…]$/.test(WS[a - 1].w) && WS[a].s - WS[a - 1].e < 0.35) a--;
  const show = WS.slice(a, i + 1).map((x) => x.w), pop = back((T - WS[i].s) / 0.12, 2.0);
  g.save(); g.textBaseline = "middle"; g.lineJoin = "round";
  const sizes = show.map((w) => (keyCol(w) ? 66 : 54)), font = (sz: number) => `900 ${sz}px 'Arial Rounded MT Bold','Arial Black', sans-serif`;
  const widths = show.map((w, j) => { g.font = font(sizes[j]); return g.measureText(keyCol(w) ? w.toUpperCase() : w.toLowerCase()).width; });
  let x = W / 2 - (widths.reduce((p, q) => p + q, 0) + 26 * (show.length - 1)) / 2; const y = H * 0.855;
  show.forEach((w, j) => { const k = keyCol(w), str = k ? w.toUpperCase() : w.toLowerCase(), sc = j === show.length - 1 ? pop : 1;
    g.save(); g.translate(x + widths[j] / 2, y); g.scale(sc, sc); g.font = font(sizes[j]); g.textAlign = "center";
    g.lineWidth = 13; g.strokeStyle = "#140a0a"; g.strokeText(str, 0, 3); g.strokeText(str, 0, 0);
    g.fillStyle = k ?? "#ffffff"; g.fillText(str, 0, 0); g.restore(); x += widths[j] + 26; });
  g.restore();
};

export const AOT_FRAMES = Math.ceil(C.video_end * FPS);
const TR: Record<string, "flash" | "whip" | "fade" | "cut"> = { dawn: "fade", colossal: "flash", gate: "cut", chase: "whip", gear: "flash", smile: "fade", fly: "whip", sunset: "fade", airship: "whip", armored: "cut", attack: "fade", fight: "flash" };
export const AOTVideo: React.FC = () => {
  const f = useCurrentFrame(), ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = ref.current!.getContext("2d", { willReadFrequently: true })! as G, T = f / FPS;
    const s = SH.find((x) => T >= x.a && T < x.b) ?? SH[SH.length - 1], idx = SH.indexOf(s);
    const cam = (gg: G, sh: Shot, Tt: number) => { if (sh.hard || sh.id === "fight") return; const u = clamp((Tt - sh.a) / (sh.b - sh.a)), e = ease(u), sd = SH.indexOf(sh) * 1.7;
      const push = 1.02 + 0.05 * e; gg.translate(W / 2 + 10 * Math.sin(sd + Tt * 0.6), H / 2 + 8 * Math.cos(sd * 1.3 + Tt * 0.5)); gg.scale(push, push); gg.translate(-W / 2, -H / 2); };
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.fillStyle = "#000"; g.fillRect(0, 0, W, H); cam(g, s, T); s.draw(g, T - s.a, T, f); g.restore();
    const kind = TR[s.id] ?? "cut", XF = kind === "fade" ? 0.4 : 0.22;
    if (idx > 0 && kind !== "cut" && T - s.a < XF) {
      const prev = SH[idx - 1], k = (T - s.a) / XF, e = ease(k);
      const { c: pc, g: pg } = layer("xprev"); pg.save(); pg.setTransform(1, 0, 0, 1, 0, 0); pg.fillStyle = "#000"; pg.fillRect(0, 0, W, H); cam(pg, prev, prev.b - 0.001); prev.draw(pg, prev.b - prev.a - 0.001, prev.b - 0.001, f); pg.restore();
      const { c: cc, g: cg } = layer("xcur"); cg.drawImage(g.canvas, 0, 0);
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
      if (kind === "fade") { g.drawImage(pc, 0, 0); g.globalAlpha = e; g.drawImage(cc, 0, 0); }
      else if (kind === "flash") { g.drawImage(k < 0.5 ? pc : cc, 0, 0); g.fillStyle = `rgba(255,255,255,${0.9 * (1 - Math.abs(2 * k - 1))})`; g.fillRect(0, 0, W, H); }
      else { g.filter = `blur(${18 * (1 - Math.abs(2 * k - 1))}px)`; g.drawImage(pc, -W * e, 0); g.drawImage(cc, W * (1 - e), 0); g.filter = "none"; }
      g.restore();
    }
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); if (T < C.freeze) { clockCard(g, T); caption(g, T); } grain(g, f, 0.025); g.restore();
    void glow; void rnd;
  }, [f]);
  return (<AbsoluteFill style={{ background: "#000" }}><canvas ref={ref} width={W} height={H} /></AbsoluteFill>);
};

// ---------------- thumbnail: the Colossal over the wall, you frozen in the street, big title
export const AOTThumb: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = ref.current!.getContext("2d")! as G; const T = 13.6;
    streetSet(g, W, H, { light: "day", camY: 1.7, pitch: -0.42, camZ: -2, wallZ: 60, gate: 0, t: T, behindWall: (gg, c) => { colossalOverWall(gg, c, 60, T, 1, { jaw: 0.2 }); } });
    you(g, 250, 1880, 1.15, { t: 0.7, shock: 1, mouth: 0.5, brow: 0.9, look: 0.5 });
    const vg = g.createLinearGradient(0, 1150, 0, H); vg.addColorStop(0, "rgba(10,5,10,0)"); vg.addColorStop(1, "rgba(10,5,10,0.7)"); g.fillStyle = vg; g.fillRect(0, 1150, W, H - 1150);
    stamp(g, "CAN YOU", 600, 1400, 1, "#f4ead6", -0.05, 110);
    stamp(g, "SURVIVE", 600, 1540, 1, "#f4ead6", -0.05, 140);
    stamp(g, "1 DAY?", 600, 1720, 1, "#d8342e", -0.05, 180);
    vignette(g, 0.35, "#000000");
  }, []);
  return <AbsoluteFill><canvas ref={ref} width={W} height={H} style={{ width: "100%", height: "100%" }} /></AbsoluteFill>;
};
