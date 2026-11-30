// Painted 2D sets. Each set draws the full background for a moment t (seconds), with parallax from camera pan px.
import { G, P, W, H, INK, vgrad, glow, rays, vignette, bokeh, motes, sparkle, celShape, smoothPath, path, ellipsePts, rect,
  mix, rgba, darken, lighten, rnd, blurred, clamp, lerp } from "./paint";

// ---------------- shared props ----------------
export const cloud = (g: G, x: number, y: number, s: number, seed: number, tint = "#ffffff", shadeCol = "#c9c3ea") => {
  const bumps: [number, number, number][] = [];
  const n = 5 + Math.floor(rnd(seed) * 3);
  for (let i = 0; i < n; i++) bumps.push([x + (i - (n - 1) / 2) * 62 * s, y - (Math.sin((i / (n - 1)) * Math.PI) * 55 + rnd(seed, i) * 20) * s, (48 + 30 * rnd(seed, i + 9)) * s]);
  bumps.push([x, y + 8 * s, n * 30 * s]);
  const base = () => { g.beginPath(); for (const [bx, by, br] of bumps.slice(0, -1)) { g.moveTo(bx + br, by); g.arc(bx, by, br, 0, Math.PI * 2); } g.rect(x - n * 33 * s, y - 10 * s, n * 66 * s, 34 * s); };
  g.save(); base(); g.lineWidth = 7 * s; g.strokeStyle = rgba(INK, 0.55); g.stroke(); g.fillStyle = shadeCol; g.fill();
  base(); g.clip(); g.translate(-10 * s, -18 * s); base(); g.fillStyle = tint; g.fill();
  g.translate(-6 * s, -14 * s); g.globalAlpha = 0.6; for (const [bx, by, br] of bumps.slice(0, -1)) { g.beginPath(); g.arc(bx - br * 0.25, by - br * 0.3, br * 0.45, 0, Math.PI * 2); g.fillStyle = "#ffffff"; g.fill(); }
  g.restore();
};

export const gull = (g: G, x: number, y: number, s: number, t: number, seed = 0) => {
  const flap = Math.sin(t * 9 + seed * 3) * 0.6;
  g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = INK; g.lineWidth = 4; g.lineCap = "round"; g.fillStyle = "#ffffff";
  g.beginPath(); g.moveTo(-26, -8 * flap); g.quadraticCurveTo(-12, -16 - 10 * flap, 0, 0); g.quadraticCurveTo(12, -16 - 10 * flap, 26, -8 * flap); g.stroke();
  g.restore();
};

/** wooden barrel with hoops, cel-shaded */
export const barrel = (g: G, x: number, y: number, s: number, light = -2.3) => {
  const w = 70 * s, h = 110 * s, body: P[] = [];
  for (let i = 0; i <= 12; i++) { const t = i / 12; body.push([x - w * (0.85 + 0.15 * Math.sin(Math.PI * t)), y - h + t * h]); }
  for (let i = 12; i >= 0; i--) { const t = i / 12; body.push([x + w * (0.85 + 0.15 * Math.sin(Math.PI * t)), y - h + t * h]); }
  celShape(g, body, "#b0723e", { shade: "#7a4627", light, ink: 6 * s, off: 0.12 });
  g.save(); smoothPath(g, body); g.clip();
  g.strokeStyle = rgba("#5a3220", 0.55); g.lineWidth = 3 * s;
  for (let k = -3; k <= 3; k++) { g.beginPath(); g.moveTo(x + k * w * 0.27, y - h); g.quadraticCurveTo(x + k * w * 0.31, y - h / 2, x + k * w * 0.27, y); g.stroke(); }
  for (const hy of [0.18, 0.82]) { g.fillStyle = "#4b4a5a"; g.fillRect(x - w * 1.1, y - h + hy * h - 7 * s, w * 2.2, 14 * s); g.fillStyle = "rgba(255,255,255,0.25)"; g.fillRect(x - w * 1.1, y - h + hy * h - 7 * s, w * 2.2, 4 * s); }
  g.restore();
  g.save(); g.beginPath(); g.ellipse(x, y - h, w * 0.85, 16 * s, 0, 0, Math.PI * 2); g.fillStyle = "#8a5430"; g.fill(); g.lineWidth = 6 * s; g.strokeStyle = INK; g.stroke(); g.restore();
};

export const crate = (g: G, x: number, y: number, s: number) => {
  const w = 120 * s, h = 105 * s;
  celShape(g, rect(x - w / 2, y - h, w, h), "#c48a4f", { shade: "#8c5b30", smooth: false, ink: 6 * s, off: 0.1 });
  g.save(); g.strokeStyle = rgba("#5a3220", 0.7); g.lineWidth = 5 * s;
  g.strokeRect(x - w / 2 + 10 * s, y - h + 10 * s, w - 20 * s, h - 20 * s);
  g.beginPath(); g.moveTo(x - w / 2 + 10 * s, y - 10 * s); g.lineTo(x + w / 2 - 10 * s, y - h + 10 * s); g.stroke(); g.restore();
};

/** coiled rope (top view-ish) */
export const ropeCoil = (g: G, x: number, y: number, s: number) => {
  for (let k = 0; k < 4; k++) {
    g.beginPath(); g.ellipse(x, y - k * 9 * s, (70 - k * 10) * s, (24 - k * 3) * s, 0, 0, Math.PI * 2);
    g.lineWidth = 16 * s; g.strokeStyle = INK; g.stroke(); g.lineWidth = 10 * s; g.strokeStyle = k % 2 ? "#d8b47a" : "#c9a266"; g.stroke();
  }
};

// ---------------- SET: Going Merry deck at sea (main set) ----------------
export type DeckOpts = { storm?: number; px?: number; noBag?: boolean; horizon?: number; fg?: boolean };
export const deckSet = (g: G, t: number, o: DeckOpts = {}) => {
  const storm = clamp(o.storm ?? 0), px = o.px ?? 0, hz = o.horizon ?? 760;
  // sky
  vgrad(g, [[0, mix("#3f8ee8", "#2a2250", storm)], [0.55, mix("#8fd0ff", "#5a4a8a", storm)], [1, mix("#e6f6ff", "#8d7cae", storm)]], 0, hz + 40);
  if (storm < 0.9) {
    glow(g, 180 - px * 0.05, 230, 520, "#fff4c8", 0.85 * (1 - storm));
    rays(g, 180 - px * 0.05, 230, 0.9, 1.1, 1700, "#fff6d6", 0.12 * (1 - storm), 11, t);
  }
  // clouds (3 depths)
  for (let i = 0; i < 6; i++) {
    const depth = 0.3 + 0.25 * (i % 3), x = ((rnd(i, 1) * 1500 + t * 10 * depth - px * depth) % 1500) - 200;
    cloud(g, x, 200 + rnd(i, 2) * 420, 0.55 + depth * 0.7, i, mix("#ffffff", "#a89cc8", storm), mix("#cfcaf0", "#6a5c92", storm));
  }
  // distant islands
  g.save(); g.fillStyle = mix("#7fb3da", "#4a4070", storm);
  path(g, [[-20, hz], [60 - px * 0.1, hz - 50], [150 - px * 0.1, hz - 80], [240 - px * 0.1, hz - 40], [330, hz]]); g.fill();
  path(g, [[760, hz], [830 - px * 0.1, hz - 36], [920 - px * 0.1, hz - 58], [1010 - px * 0.1, hz - 22], [1100, hz]]); g.fill(); g.restore();
  // sea
  vgrad(g, [[0, mix("#2f8fd8", "#2a2a5a", storm)], [1, mix("#0f4f9a", "#161634", storm)]], hz, hz + 330);
  g.save(); g.strokeStyle = rgba("#ffffff", 0.35 * (1 - storm * 0.6)); g.lineWidth = 3; g.lineCap = "round";
  for (let i = 0; i < 26; i++) {
    const yy = hz + 14 + (i / 26) ** 1.5 * 300, x0 = ((rnd(i, 4) * W - t * (20 + 40 * (yy - hz) / 300) - px * 0.3) % (W + 200) + W + 200) % (W + 200) - 100, w = 40 + 120 * ((yy - hz) / 300);
    g.beginPath(); g.moveTo(x0, yy); g.quadraticCurveTo(x0 + w / 2, yy - 6, x0 + w, yy); g.stroke();
  }
  for (let i = 0; i < 18; i++) { const x = ((rnd(i, 6) * W - px * 0.3) % W + W) % W, yy = hz + 10 + rnd(i, 7) * 120; const tw = Math.max(0, Math.sin(t * 3 + i * 2.3)); if (tw > 0.6) sparkle(g, x, yy, 6 + 10 * tw, "#ffffff"); }
  g.restore();
  // gulls
  if (storm < 0.5) for (let i = 0; i < 3; i++) gull(g, ((rnd(i, 8) * W + t * 40) % (W + 100)) - 50 - px * 0.4, 420 + 90 * i + Math.sin(t + i) * 15, 0.7 + 0.3 * i, t, i);

  // ---- ship ----
  g.save(); g.translate(-px, 0);
  // bulwark (side wall) behind deck
  const deckTop = hz + 140;
  celShape(g, [[-200, hz + 40], [W + 200, hz + 40], [W + 200, deckTop + 40], [-200, deckTop + 40]], "#9a5d34", { shade: "#6b3c22", smooth: false, light: -1.6, ink: 7 });
  g.fillStyle = rgba("#4a2a18", 0.35); for (let k = 0; k < 4; k++) g.fillRect(-200, hz + 60 + k * 30, W + 400, 3);
  // rail cap
  celShape(g, rect(-200, hz + 24, W + 400, 28), "#c88a54", { shade: "#8a5530", smooth: false, ink: 6, light: -1.6 });
  // rail posts
  for (let k = -2; k < 14; k++) { const x = k * 100 + 20; celShape(g, rect(x, hz + 52, 22, 88), "#b7774a", { shade: "#7d4a2a", smooth: false, ink: 5, off: 0.3 }); }
  // mast + sail + boom with punching bag
  const mx = 860;
  celShape(g, rect(mx - 34, -40, 68, deckTop + 60), "#a8683a", { shade: "#6e3e22", smooth: false, ink: 7, off: 0.35, light: -2.8 });
  for (let k = 0; k < 7; k++) { g.fillStyle = rgba("#3a2214", 0.25); g.fillRect(mx - 34, 60 + k * 120, 68, 6); }
  // sail (billowing)
  const sw = Math.sin(t * 1.3) * 10;
  const sail: P[] = [[mx - 420, 60], [mx - 40, 40], [mx - 50 + sw, 330], [mx - 440 + sw * 1.4, 360]];
  g.save(); g.beginPath(); g.moveTo(sail[0][0], sail[0][1]); g.quadraticCurveTo(mx - 230, 20, sail[1][0], sail[1][1]); g.quadraticCurveTo(mx + 10 + sw, 190, sail[2][0], sail[2][1]);
  g.quadraticCurveTo(mx - 250 + sw, 400, sail[3][0], sail[3][1]); g.quadraticCurveTo(mx - 470 + sw, 200, sail[0][0], sail[0][1]); g.closePath();
  g.fillStyle = mix("#fbf6ea", "#b9b0cc", storm); g.fill(); g.save(); g.clip();
  const sg = g.createLinearGradient(mx - 440, 0, mx - 40, 0); sg.addColorStop(0, rgba("#c9b89a", 0.6)); sg.addColorStop(0.5, rgba("#ffffff", 0)); sg.addColorStop(1, rgba("#a8977a", 0.5)); g.fillStyle = sg; g.fillRect(mx - 480, 0, 480, 420);
  g.strokeStyle = rgba("#b9a888", 0.6); g.lineWidth = 3; for (let k = 1; k < 5; k++) { g.beginPath(); g.moveTo(mx - 420 + k * 76, 50); g.quadraticCurveTo(mx - 420 + k * 76 + 14 + sw * 0.5, 200, mx - 430 + k * 76 + sw, 350); g.stroke(); }
  g.restore(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); g.restore();
  // yard + boom
  celShape(g, rect(mx - 470, 30, 470, 26), "#9a5d34", { shade: "#6b3c22", smooth: false, ink: 6 });
  // rigging ropes
  g.strokeStyle = INK; g.lineWidth = 5; g.beginPath();
  for (const [ax, ay, bx, by] of [[mx, 40, 40, hz + 30], [mx, 40, 300, hz + 30], [mx, 120, W + 160, hz + 30], [mx - 450, 50, 60, hz + 30]]) { g.moveTo(ax, ay); g.quadraticCurveTo((ax + bx) / 2, (ay + by) / 2 + 30, bx, by); }
  g.stroke(); g.strokeStyle = "#d6b98a"; g.lineWidth = 2; g.stroke();
  // ratlines
  g.strokeStyle = rgba(INK, 0.6); g.lineWidth = 2.5; for (let k = 1; k < 9; k++) { const u = k / 9; g.beginPath(); g.moveTo(lerp(mx, 40, u), lerp(40, hz + 30, u)); g.lineTo(lerp(mx, 300, u), lerp(40, hz + 30, u)); g.stroke(); }
  // deck planks in perspective (vanishing point at mast foot)
  const vx = W / 2 + 60, vy = deckTop - 260;
  vgrad(g, [[0, "#d39a62"], [0.5, "#c0844f"], [1, "#9c6438"]], deckTop, H + 40, -200, W + 400);
  g.save(); g.lineWidth = 4; g.strokeStyle = rgba("#5a3220", 0.55);
  for (let k = -14; k <= 14; k++) { const bx = vx + k * 150; g.beginPath(); g.moveTo(lerp(vx, bx, (deckTop - vy) / (H - vy)), deckTop); g.lineTo(bx + (bx - vx) * 0.4, H + 40); g.stroke(); }
  // plank seams across (spacing grows toward camera)
  for (let k = 0; k < 9; k++) { const yy = deckTop + 40 * (1.33 ** k) - 30; g.strokeStyle = rgba("#5a3220", 0.3); g.lineWidth = 2; g.beginPath(); g.moveTo(-200, yy); g.lineTo(W + 200, yy); g.stroke(); }
  // grain + nails
  g.fillStyle = rgba("#7a4a28", 0.18); for (let i = 0; i < 160; i++) { const yy = deckTop + rnd(i, 11) * (H - deckTop), x = rnd(i, 12) * (W + 400) - 200; g.fillRect(x, yy, 30 + 80 * rnd(i, 13), 2); }
  g.restore();
  // deck shading: sun pool + shadow of the sail
  glow(g, 380, deckTop + 380, 600, "#fff0c0", 0.32 * (1 - storm));
  g.save(); g.globalAlpha = 0.18; g.fillStyle = "#3a1a40"; g.beginPath(); g.ellipse(560, deckTop + 120, 420, 70, -0.05, 0, Math.PI * 2); g.fill(); g.restore();
  // mast foot: iron ring + belaying pins + wrapped rope
  celShape(g, [[mx - 70, deckTop + 40], [mx + 70, deckTop + 40], [mx + 80, deckTop + 66], [mx - 80, deckTop + 66]], "#5e5a6e", { shade: "#3b3848", smooth: false, ink: 6 });
  for (let k = -2; k <= 2; k++) celShape(g, rect(mx + k * 26 - 6, deckTop - 10, 12, 50), "#c88a54", { shade: "#8a5530", smooth: false, ink: 4 });
  // deck hatch grate
  const hx = 520, hy = deckTop + 300;
  celShape(g, [[hx - 190, hy], [hx + 190, hy], [hx + 230, hy + 120], [hx - 230, hy + 120]], "#8a5430", { shade: "#5e351c", smooth: false, ink: 7, off: 0.08 });
  g.save(); g.strokeStyle = rgba("#3a1e10", 0.8); g.lineWidth = 6;
  for (let k = 1; k < 7; k++) { const u = k / 7; g.beginPath(); g.moveTo(lerp(hx - 190, hx + 190, u), hy + 10); g.lineTo(lerp(hx - 230, hx + 230, u), hy + 112); g.stroke(); }
  for (let k = 1; k < 4; k++) { const u = k / 4, y = hy + u * 120; g.beginPath(); g.moveTo(hx - 190 - 40 * u, y); g.lineTo(hx + 190 + 40 * u, y); g.stroke(); }
  g.restore();
  // cannon at the right rail
  cannon(g, 960, deckTop + 60, 0.9);
  // mid-ground props
  barrel(g, 150, deckTop + 160, 0.95); barrel(g, 285, deckTop + 125, 0.8); crate(g, 70, deckTop + 330, 1.0); ropeCoil(g, 330, deckTop + 220, 0.8);
  // punching bag hanging from the boom
  if (!o.noBag) punchingBag(g, 760, 440, t);
  g.restore();
  // foreground depth (blurred, parallax faster than the deck)
  if (o.fg !== false) blurred(g, 9, (lg) => { lg.translate(-px * 1.6, 0); ropeCoil(lg, -10, H - 40, 2.4); barrel(lg, W + 40, H + 120, 2.6); });
  // atmosphere
  motes(g, t, storm > 0.5 ? "#c8b8ff" : "#fff6d8", 28, [0, 300, W, H - 300], 18);
  vignette(g, 0.45 + 0.25 * storm);
};

export const cannon = (g: G, x: number, y: number, s: number) => {
  g.save(); g.translate(x, y); g.scale(s, s);
  celShape(g, [[-110, -40], [60, -70], [80, -40], [70, 0], [-100, 10]], "#3d3a4c", { shade: "#24222e", ink: 7 });
  g.beginPath(); g.ellipse(70, -35, 22, 36, 0, 0, Math.PI * 2); g.fillStyle = "#1a1822"; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
  celShape(g, [[-120, 0], [40, 0], [40, 50], [-120, 50]], "#8a5430", { shade: "#5e351c", smooth: false, ink: 6 });
  for (const wx of [-90, 10]) { g.beginPath(); g.arc(wx, 55, 26, 0, Math.PI * 2); g.fillStyle = "#6b3c22"; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); }
  g.restore();
};
export const punchingBag = (g: G, x: number, y: number, t: number, hit = 0) => {
  const sw = Math.sin(t * 2.2) * 0.05 + hit;
  g.save(); g.translate(x, y); g.rotate(sw);
  g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(0, -460); g.lineTo(0, 0); g.stroke(); g.strokeStyle = "#c9c4d6"; g.lineWidth = 2; g.stroke();
  const bag: P[] = [[-70, 10], [70, 10], [82, 120], [78, 300], [60, 360], [-60, 360], [-78, 300], [-82, 120]];
  celShape(g, bag, "#c8323a", { shade: "#8a1c26", ink: 7, off: 0.16 });
  g.fillStyle = "#2c2a36"; g.fillRect(-82, 70, 164, 22); g.fillRect(-80, 280, 160, 22);
  g.fillStyle = rgba("#ffffff", 0.18); g.fillRect(-82, 72, 164, 6);
  g.restore();
};

// ---------------- debug/preview ----------------
export const SETS = { deck: deckSet };
export { blurred, ellipsePts, darken, lighten, rgba, bokeh, rays, glow, vignette, motes };
