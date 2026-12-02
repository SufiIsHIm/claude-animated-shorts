// Video 3: "What if YOU had to survive ONE day in Attack on Titan?" — every shot timed to videos/aot-survey-corps/voice/words_locked.json
import React, { useEffect, useRef } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { G, W, H, vgrad, glow, vignette, mix, rgba, lerp, clamp, ease, back, rnd, layer, grain, blurred, motes } from "./paint";
import { drawLevi, LeviOpt } from "./levi";
import { streetSet, StreetOpt, proj } from "./aotSets";
import { drawColossal2, drawColossalHand } from "./colossal";
import { drawPure } from "./pure";
import { drawArmored, drawAttack, Pose } from "./titans";
import { fieldSet, drawReinerChute, drawAirship, lightning, steam, debris, slash, speedLines, wire } from "./aotExtra";
import WORDS from "./aot_words.json";
import CUES from "./aot_cues.json";

const FPS = 30;
type Word = { w: string; s: number; e: number };
const WS = WORDS as Word[];
const C = CUES as any;

// ---------------- placement helpers (Levi / "you" reference space: head centre (238,115), feet y 722, fists (350,400) / (125,400))
const you = (g: G, x: number, feetY: number, s: number, o: LeviOpt = {}) => drawLevi(g, x, feetY, s, { who: "you", cape: false, ...o });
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

// ---------------- shots
type Shot = { id: string; a: number; b: number; draw: (g: G, t: number, T: number, f: number) => void; hard?: boolean };
const street = (g: G, o: StreetOpt, px = 0) => (px > 0 ? blurred(g, px, (lg) => streetSet(lg, W, H, o)) : streetSet(g, W, H, o));

const SH: Shot[] = [
  // 1 HOOK — a colossal shadow sweeps over you, the hand of the Colossal grips the wall, title slams
  { id: "hook", a: 0, b: 3.62, draw: (g, t, T, f) => {
    const zin = 1.5 - 0.42 * ease(t / 0.8);
    g.save(); if (t < 0.4) shake(g, 18 * (1 - t / 0.4), f); g.translate(540, 900); g.scale(zin, zin); g.translate(-540, -900);
    street(g, { light: "dawn", camY: 1.7, pitch: -0.32, camZ: -2, wallZ: 150, t: T, behindWall: (gg, c) => { const p = proj(c, [0, 64, 156]), q = proj(c, [0, 0, 156]); if (!p || !q) return; const sc = ((q[1] - p[1]) / 64) * 0.22; const up = ease((t - 0.2) / 1.6); drawColossalHand(gg, p[0] - 260 * sc, p[1] + (1 - up) * 300 * sc - 90 * sc, sc * 0.6, 1); } }, 2.5);
    // shadow sweeping across the street
    const sw = ease((t - 0.1) / 1.4); g.fillStyle = `rgba(20,10,30,${0.55 * sw})`; g.fillRect(0, 0, W, H);
    const [hx, hy] = [540, 1180]; you(g, 540, hy + 607 * 2.1, 2.1, { t: T, shock: t > 0.25 ? 1 : 0, mouth: t > 0.25 ? 0.5 : 0, brow: 0.8, look: -0.2 });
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
      you(g, x, fy + (1 - ease((t - 1.25) / 0.4)) * 500, s, { t: T, blink: yawn > 0.3 ? 1 : 0, mouth: yawn * 0.9, smile: T > 7.4 ? 0.8 : 0, brow: T > 7.4 ? -0.1 : 0.2 });
      motes(g, T, "#fff2d0", 20, [0, 600, W, 900], 10); }
    vignette(g, 0.35, "#3a1a30"); void k;
  } },
  // 3 8:00 AM — lightning outside the wall, then the Colossal Titan rises over the top
  { id: "colossal", a: 8.81, b: 13.98, draw: (g, t, T, f) => {
    const bolt = clamp((T - 9.95) / 0.08) * clamp((10.7 - T) / 0.4), rise = ease((T - 11.5) / 1.9), wobble = T > 10 && T < 10.6 ? 10 : 0;
    g.save(); if (wobble) shake(g, wobble, f);
    let head: [number, number] = [540, 600];
    street(g, { light: "day", camY: 1.7, pitch: lerp(-0.16, -0.3, rise), camZ: -2, wallZ: 170, t: T, behindWall: (gg, c) => {
      const p = proj(c, [0, 64, 176]), q = proj(c, [0, 0, 176]); if (!p || !q) return; const sc = ((q[1] - p[1]) / 64) * 0.24;
      if (bolt > 0) lightning(gg, p[0] + 60, p[1] + 20, -50, bolt, 3);
      if (rise > 0) { const hy = p[1] + 140 * sc - rise * 230 * sc; head = [p[0], hy]; drawColossal2(gg, p[0], hy, sc, { T, shoulders: false, glow: 0.4 + 0.5 * rise, steam: 1 });
        drawColossalHand(gg, p[0] - 300 * sc, p[1] - 90 * sc, sc * 0.6, 1); drawColossalHand(gg, p[0] + 300 * sc, p[1] - 90 * sc, sc * 0.6, -1); } } });
    if (bolt > 0) flashOver(g, "#fff2b0", 0.45 * bolt);
    // you, small and frozen in the street foreground, back to us
    const s = 0.55; you(g, 540, 1880, s, { t: T, shock: rise > 0.3 ? 1 : 0 });
    g.restore();
    if (rise > 0.6) { g.save(); g.globalAlpha = clamp((rise - 0.6) / 0.3); for (let k = 0; k < 3; k++) { g.font = "900 120px serif"; g.lineWidth = 16; g.strokeStyle = "#fff"; g.fillStyle = "#7a1a1a"; g.textAlign = "center"; g.strokeText("ド", 180 + k * 360, 1100 + Math.sin(T * 20 + k) * 6); g.fillText("ド", 180 + k * 360, 1100 + Math.sin(T * 20 + k) * 6); } g.restore(); }
    stamp(g, "60 M", 860, head[1] - 120, back((T - 12.25) / 0.25, 2.2), "#d8342e", 0.08, 90);
  } },
  // 4 the gate explodes, titans pour into the street
  { id: "gate", a: 13.98, b: 17.21, draw: (g, t, T, f) => {
    const kick = clamp((T - 14.32) / 0.06), u = clamp((T - 14.32) / 1.6);
    g.save(); if (T > 14.3 && T < 15.3) shake(g, 26 * (1 - (T - 14.3)), f);
    street(g, { light: "day", camY: 2.2, pitch: -0.08, camZ: -6 + t * 0.8, wallZ: 140, t: T }, 1.6);
    debris(g, 540, 820, u, 26, 26, "#c8b494", 4);
    steam(g, 540, 900, 900, T, kick * clamp((17 - T) / 1.5), "#e8dcc8", 18);
    // titans walking down the street toward camera (far → near)
    const walk = clamp((T - 15.4) / 1.8);
    if (walk > 0) { const list: [Parameters<typeof drawPure>[1], number, number, number][] = [["old", 300, 0.0, 0.25], ["bugeye", 780, 0.15, 0.3], ["bearded", 540, 0.35, 0.42], ["tall", 190, 0.5, 0.34]];
      for (const [kind, x, d, sc0] of list) { const p = clamp(walk - d * 0.4), sc = sc0 * (0.55 + 0.8 * p); if (p <= 0) continue; drawPure(g, kind, x + (x - 540) * p * 0.4, 860 + 700 * p, sc, { T: T + d * 3, walk: 0.9, reach: kind === "bearded" ? 0.4 : 0, grin: 0.4 }); } }
    g.restore();
    if (kick > 0 && T < 14.45) flashOver(g, "#ffffff", 0.8 * (1 - (T - 14.32) / 0.13));
    stamp(g, "BOOM", 540, 520, back((T - 14.34) / 0.18, 2.6) * clamp((15.4 - T) / 0.3), "#f2a030", -0.1, 150);
  } },
  // 5 9:00 AM — you run toward camera, a titan hand reaches, Levi spins in and cuts it down
  { id: "chase", a: 17.21, b: 22.79, draw: (g, t, T, f) => {
    const cut = T >= 20.6, ck = clamp((T - 20.6) / 0.45), fall = ease((T - 21.1) / 0.9);
    street(g, { light: "day", camY: 2.4, pitch: -0.12, camZ: 30 - t * 7, wallZ: 260, t: T }, 3);
    // titan behind: smiling one leaning in, hand reaching
    const tx = 560, ty = 2300 + fall * 900, ts = 1.45 - 0.1 * ease(t / 3);
    g.save(); g.translate(tx, ty); g.rotate(fall * 0.5); g.translate(-tx, -ty);
    drawPure(g, "smile", tx, ty, ts, { T, walk: cut ? 0 : 1, reach: cut ? 0.2 : clamp((T - 18.6) / 0.8), grin: 0.6 });
    g.restore();
    if (cut) { steam(g, tx + 40, ty - 900 * ts, 500, T, 1 - fall * 0.5, "#ffffff", 20); slash(g, tx + 40, ty - 860 * ts, 220, -2.6, 0.8, ck); }
    // you: bust, running (bob + lean), terrified
    const run = Math.abs(Math.sin(T * 9)), yy = 1960 + 607 * 2.2 - 820 + run * 26;
    if (!cut || T < 21.1) you(g, 540 + Math.sin(T * 4.5) * 30, yy, 2.2, { t: T, shock: 1, mouth: 0.4 + 0.3 * run, brow: 1 });
    else you(g, 540, yy, 2.2, { t: T, shock: 0.4, mouth: 0.2, brow: 0.5, look: 0.6 });
    // Levi: spins in from top-right, then lands cool on the right
    if (T > 20.45) { const sp = clamp((T - 20.45) / 0.5), land = ease((T - 21.15) / 0.3), lx = lerp(1100, 860, sp), ly = lerp(-200, 1450, sp);
      g.save(); g.translate(lx, ly); if (land < 1) g.rotate((1 - sp) * 9); const ls = 0.9; drawLevi(g, 0, 330 * ls, ls, { t: T, wind: 1.2 }); g.restore();
      if (sp > 0.9) { const [fx, fy] = [lx + 100, ly - 30]; blade(g, fx, fy, -0.4, 160); } }
    if (T > 18.8 && !cut) speedLines(g, W, H, 540, 900, 0.35, Math.floor(T * 15));
    if (cut && T < 20.75) flashOver(g, "#ffffff", 0.6);
    stamp(g, "LEVI", 860, 380, back((T - 21.5) / 0.25, 2.4), "#2f5c3c", 0.06, 110);
  } },
  // 6 NOON — the gear assembles on you; two blades, two gas tanks, aim for the nape
  { id: "gear", a: 22.79, b: 29.33, draw: (g, t, T) => {
    vgrad(g, [[0, "#2a4a3a"], [0.6, "#4a6a50"], [1, "#1e2e24"]]);
    g.save(); g.globalAlpha = 0.18; for (let k = 0; k < 24; k++) { g.save(); g.translate(540, 900); g.rotate((k / 24) * Math.PI * 2 + T * 0.1); g.fillStyle = k % 2 ? "#ffffff" : "#c8e8d0"; g.beginPath(); g.moveTo(0, 0); g.lineTo(-60, -1400); g.lineTo(60, -1400); g.fill(); g.restore(); } g.restore();
    const s = 1.85, x = 540, fy = 1800; const intro = back((t) / 0.4, 1.8);
    g.save(); g.translate(x, fy); g.scale(intro, intro); g.translate(-x, -fy);
    you(g, x, fy, s, { t: T, smile: T > 23.6 ? 0.3 : 0, brow: -0.6, mouth: 0 });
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
      g.save(); g.globalAlpha = nk; drawPure(g, "bearded", 540, 2900, 2.6, { T, grin: 0 }); g.restore();
      const ny = 2900 - 900 * 0.95 * 2.6 * 0.84 + 70; g.save(); g.globalAlpha = nk; g.strokeStyle = "#ff3a3a"; g.lineWidth = 10; const r = 120 + 20 * Math.sin(T * 8); g.beginPath(); g.arc(540, ny, r, 0, Math.PI * 2); g.stroke(); g.lineWidth = 6; for (const [a, b2] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) { g.beginPath(); g.moveTo(540 + a * (r - 40), ny + b2 * (r - 40)); g.lineTo(540 + a * (r + 40), ny + b2 * (r + 40)); g.stroke(); } g.restore();
      stamp(g, "AIM FOR", 540, 620, back((T - 27.05) / 0.2, 2.4), "#f4ead6", -0.06, 100); stamp(g, "THE NAPE", 540, 760, back((T - 28.65) / 0.2, 2.4), "#ff3a3a", -0.06, 120); }
  } },
  // 7 3:00 PM — outside the walls; the Smiling Titan leans out from behind a giant tree
  { id: "smile", a: 29.33, b: 33.7, draw: (g, t, T) => {
    const lean = ease((T - 31.7) / 0.9), push = 1 + 0.25 * ease((T - 31.6) / 2);
    g.save(); g.translate(540, 1000); g.scale(push, push); g.translate(-540, -1000);
    blurred(g, 2.5, (lg) => fieldSet(lg, W, H, { light: "day", t: T, px: t * 40, trees: true, horizon: 820 }));
    if (lean > 0) drawPure(g, "smile", lerp(1250, 780, lean), 2600, 2.0, { T, grin: 0.25 + 0.35 * lean, lookUp: 0 });
    // you on your horse? keep it simple: you standing in the grass, back to us, small
    you(g, 330, 1880, 0.9, { t: T, shock: lean > 0.5 ? 1 : 0, look: 0.8, brow: 0.8 });
    g.restore();
    if (lean > 0.4) { g.save(); g.globalAlpha = clamp((lean - 0.4) / 0.3); vignette(g, 0.5, "#000000"); g.restore(); }
  } },
  // 8 fire your hooks, fly, cut
  { id: "fly", a: 33.7, b: 36.86, draw: (g, t, T, f) => {
    const cutT = 35.98, ck = clamp((T - cutT) / 0.35), fall = ease((T - 36.25) / 0.6);
    g.save(); if (T > cutT && T < cutT + 0.3) shake(g, 14, f);
    blurred(g, 4, (lg) => fieldSet(lg, W, H, { light: "day", t: T, px: 300 + t * 900, trees: true, horizon: 1100 }));
    // titan (back view proxy: side) falling after the cut
    g.save(); g.translate(760, 2600); g.rotate(fall * 0.7); g.translate(-760, -2600); drawPure(g, "smile", 760, 2600, 1.8, { T, grin: 0.4, face: -1 }); g.restore();
    if (T >= cutT) steam(g, 720, 2600 - 900 * 1.8 * 0.86, 600, T, 1 - fall * 0.5, "#ffffff", 22);
    // you swinging: arc across the frame, cape flapping, wires to a giant tree
    const p = clamp(t / 2.2), ax = lerp(60, 760, p), ay = 1050 - Math.sin(p * Math.PI) * 380, rot = lerp(-0.7, 0.7, p);
    const anchor: [number, number] = [980, 200];
    wire(g, [ax - 20, ay + 40], anchor, clamp((T - 33.9) / 0.25)); wire(g, [ax + 20, ay + 40], [anchor[0] - 140, anchor[1] + 60], clamp((T - 34.0) / 0.25));
    g.save(); g.translate(ax, ay); g.rotate(rot); you(g, 0, 330 * 1.35, 1.35, { t: T, cape: true, wind: 2, brow: -1, mouth: T > 35.06 ? 0.4 : 0 });
    if (T > 35.0) { blade(g, 150, 0, -0.5, 260); blade(g, -150, 0, Math.PI + 0.5, 260); } g.restore();
    steam(g, ax - 60, ay + 80, 180, T * 3, 0.6, "#f4f4f6", 8);
    speedLines(g, W, H, ax, ay, 0.45, Math.floor(T * 20));
    slash(g, 720, 2600 - 900 * 1.8 * 0.84, 260, -2.8, 0.6, ck);
    g.restore();
    if (T > cutT && T < cutT + 0.08) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "difference"; g.fillStyle = "#ffffff"; g.fillRect(0, 0, W, H); g.restore(); }
    stamp(g, "CUT!", 540, 420, back((T - cutT) / 0.2, 2.6), "#ff3a3a", -0.1, 150);
  } },
  // 9 6:00 PM — sunset over the rooftops; you sit on a roof ridge and breathe out
  { id: "sunset", a: 36.86, b: 40.35, draw: (g, t, T) => {
    street(g, { light: "sunset", camY: 34, pitch: 0.1, camZ: -10 + t * 2, wallZ: 520, t: T }, 1.2);
    motes(g, T, "#ffe0a0", 24, [0, 700, W, 900], 12);
    you(g, 540, 1900 + 607 * 1.7 - 900, 1.7, { t: T, cape: true, wind: 0.6, blink: T > 39.2 && T < 39.4 ? 1 : 0, smile: T > 39.1 ? 0.7 : 0.2, brow: 0.1, look: -0.3 });
    vignette(g, 0.4, "#3a1020");
  } },
  // 10 an airship crosses the sunset; a man jumps; the parachute opens
  { id: "airship", a: 40.35, b: 44.72, draw: (g, t, T) => {
    street(g, { light: "sunset", camY: 3, pitch: -0.38, camZ: 0, wallZ: 300, t: T }, 1.5);
    const ax = lerp(1400, -500, clamp(t / 4.2)); drawAirship(g, ax, 380, 0.7, "sunset");
    if (T > 42.6) { const u = T - 42.6, open = ease((T - 43.6) / 0.35), fy = 470 + Math.min(u, 1.0) * 420 + Math.max(0, u - 1.0) * 120, fx = lerp(560, 600, clamp(u));
      drawReinerChute(g, fx, fy, 0.55 + 0.25 * open, open, T); }
    you(g, 300, 2000 + 607 * 1.6 - 820, 1.6, { t: T, cape: true, wind: 0.5, look: 0.5, brow: 0.8, shock: T > 43.6 ? 0.6 : 0 });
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
    const ph = T * 3; drawAttack(g, { x, y: 1950 + 200 * walk, s, T, face: 1, steam: 0.6, glow: 1, jaw: T > 50.2 ? 0.8 : 0.1, hipL: Math.sin(ph) * 0.35, kneeL: Math.max(0, -Math.sin(ph)) * 0.5, hipR: -Math.sin(ph) * 0.35, kneeR: Math.max(0, Math.sin(ph)) * 0.5, shL: -Math.sin(ph) * 0.3, shR: Math.sin(ph) * 0.3, elL: 0.3, elR: 0.3 });
    steam(g, 540, 1900, 1000, T + 3, 0.6, "#ffe8d8", 12);
    if (T > 50.2) { g.save(); g.globalAlpha = clamp((T - 50.2) / 0.2); for (let k = 0; k < 4; k++) { g.font = "900 140px serif"; g.lineWidth = 20; g.strokeStyle = "#fff"; g.fillStyle = "#7a1a8a"; g.textAlign = "center"; const xx = 150 + (k % 2) * 780, yy = 500 + Math.floor(k / 2) * 500 + Math.sin(T * 30 + k) * 8; g.strokeText("ゴ", xx, yy); g.fillText("ゴ", xx, yy); } g.restore(); }
    stamp(g, "ATTACK TITAN", 540, 300, back((T - 49.4) / 0.25, 2.2), "#3ad88a", 0.05, 86);
  } },
  // 13 THE FIGHT — charge, the fist cracks the armour, tackle, freeze-frame TO BE CONTINUED
  { id: "fight", a: 51.25, b: 58.6, draw: (g, t, T, f) => {
    const freeze = T >= C.freeze, TT = freeze ? C.freeze : T;
    const charge = ease((TT - 51.3) / 1.2), punch = clamp((TT - 52.75) / 0.18), hit = TT >= 52.93, crack = clamp((TT - 52.93) / 0.3), tackle = ease((TT - 54.6) / 0.6);
    g.save(); if (hit && TT < 53.6 && !freeze) shake(g, 34 * (1 - (TT - 52.93) / 0.7), f);
    blurred(g, 3.5, (lg) => streetSet(lg, W, H, { light: "sunset", camY: 4, pitch: -0.18, camZ: -10 + charge * 4, wallZ: 240, t: TT }));
    // camera zooms in on the impact
    const z = 1 + 0.35 * ease((TT - 52.6) / 0.4) - 0.2 * tackle; g.translate(540, 1100); g.scale(z, z); g.translate(-540, -1100);
    const ax = lerp(-200, 170, charge) + tackle * 40, rx = lerp(1180, 800, charge) - (hit ? 30 * crack : 0) + tackle * 80;
    const ph = TT * 5;
    drawArmored(g, { x: rx, y: 1900, s: 1.05, T: TT, face: -1, lean: hit ? 0.25 * crack - tackle * 0.4 : -0.1, head: hit ? 0.4 * crack : 0, crack, jaw: 0.5, steam: 0.6, shR: 0.8 + tackle * 0.8, elR: 1.2 - tackle, shL: 0.4, elL: 0.8, hipL: Math.sin(ph) * 0.3 * (1 - charge), hipR: -Math.sin(ph) * 0.3 * (1 - charge), kneeL: 0.2, kneeR: 0.2 });
    drawAttack(g, { x: ax, y: 1900, s: 1.05, T: TT, face: 1, lean: 0.2 + 0.15 * punch - tackle * 0.5, jaw: 0.9, glow: 1, steam: 0.6, shR: lerp(0.4, 1.55, punch), elR: lerp(1.4, 0.05, punch), shL: -0.2, elL: 1.2, hipR: 0.4, kneeR: 0.5, hipL: -0.35, kneeL: 0.25 });
    if (hit) { const ix = (ax + rx) / 2 + 60, iy = 1900 - 870 * 1.05; for (let k = 0; k < 2; k++) { const u = clamp((TT - 52.93 - k * 0.08) / 0.5); g.strokeStyle = `rgba(255,255,230,${1 - u})`; g.lineWidth = 30 * (1 - u); g.beginPath(); g.arc(ix, iy, 60 + 500 * u, 0, Math.PI * 2); g.stroke(); } debris(g, ix, iy, clamp((TT - 52.93) / 1.2), 14, 20, "#e6cf9e", 11); }
    steam(g, 540, 1800, 1200, TT, 0.7, "#f0d8c0", 16);
    g.restore();
    if (hit && TT < 53.0 && !freeze) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "difference"; g.fillStyle = "#ffffff"; g.fillRect(0, 0, W, H); g.restore(); }
    if (!freeze) speedLines(g, W, H, 540, 900, charge < 1 ? 0.4 : 0.25, Math.floor(TT * 15));
    stamp(g, "DOOM!", 540, 420, back((TT - 52.95) / 0.2, 2.6) * clamp((54 - TT) / 0.3), "#f2a030", -0.1, 150);
    if (freeze) { const u = T - C.freeze; g.save(); g.filter = "sepia(0.6) saturate(0.8)"; g.drawImage(g.canvas, 0, 0); g.restore(); g.fillStyle = "rgba(20,10,10,0.25)"; g.fillRect(0, 0, W, H);
      // "TO BE CONTINUED" arrow card slides in from the left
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
