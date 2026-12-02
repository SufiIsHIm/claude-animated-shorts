// New Marine Headquarters (post-timeskip), from the owner's reference (500 x 281): the round fortress with tiered drums,
// 海軍 on the upper drum, MARINE over the arched gate, corner towers with conical roofs, flags, and the two giant
// interlocking arches behind; the sea in front. Drawn in reference space; hqScene() frames it as a wide or a plaza shot.
import { P, Ctx, sm, fillShape, taper, curve, line, mirX, dot, rnd } from "./ink";
import { sky } from "./aotSets";

const H = { wall: "#d6e4ec", wallS: "#a8bccc", wallD: "#7e94a8", roof: "#4a9ab8", roofS: "#2e6e8c", roofL: "#7cc4dc", arch: "#e4eef4", archS: "#b0c4d4",
  win: "#2a3a4c", gate: "#4a3424", text: "#3e6a88", sea: "#3a8ad0", seaL: "#a8d8f4", foam: "#f4fbff", grass: "#7ab86a", sky0: "#2a7ad0", sky1: "#9ad0f4", stone: "#c8ccc8", stoneS: "#9aa0a0" };
const CX = 250;
const M = (pts: P[]) => mirX(pts, CX);

/** a round tower with a conical roof + finial, centred at x, from top y0 (roof base) to base y1, radius r */
const tower = (g: Ctx, x: number, y0: number, y1: number, r: number, roofH: number) => {
  const body: P[] = [[x - r, y1], [x - r, y0], [x + r, y0], [x + r, y1]];
  fillShape(g, body, H.wall, 0.7, [[[[x + r * 0.2, y0], [x + r, y0], [x + r, y1], [x + r * 0.2, y1]], H.wallS]]);
  for (let k = 1; k < 5; k++) line(g, [[x - r, y0 + ((y1 - y0) * k) / 5], [x + r, y0 + ((y1 - y0) * k) / 5]], 0.25, H.wallD);
  for (const yy of [y0 + (y1 - y0) * 0.25, y0 + (y1 - y0) * 0.6]) { fillShape(g, [[x - r * 0.3, yy + 6], [x - r * 0.3, yy], [x, yy - 3], [x + r * 0.3, yy], [x + r * 0.3, yy + 6]], H.win, 0.3); }
  fillShape(g, [[x - r * 1.25, y0 + 1], [x - r * 1.05, y0 - 2], [x, y0 - roofH], [x + r * 1.05, y0 - 2], [x + r * 1.25, y0 + 1]], H.roof, 0.7, [[[[x, y0 - roofH], [x + r * 1.25, y0 + 1], [x, y0 + 1]], H.roofS]]);
  line(g, [[x, y0 - roofH], [x, y0 - roofH - 4]], 0.6, H.roofS); dot(g, x, y0 - roofH - 4.5, 0.9, H.roofL);
};
const flag = (g: Ctx, x: number, y: number, t: number, s = 1) => { line(g, [[x, y], [x, y - 18 * s]], 0.6, "#5a6a7a"); const w = Math.sin(t * 4 + x) * 2; fillShape(g, sm([[x, y - 18 * s], [x + 10 * s, y - 17 * s + w * 0.3], [x + 16 * s, y - 15 * s + w], [x + 9 * s, y - 13 * s + w * 0.5], [x, y - 12 * s]], 2), "#f4f8fa", 0.4); };

/** the whole HQ in reference space (500 x 281), ground line ~ y 252 */
export const drawHQRef = (g: Ctx, t = 0, damage = 0) => {
  g.save(); g.lineJoin = "round"; g.lineCap = "round";
  // ---------- the two interlocking arches (behind everything)
  for (const s of [-1, 1]) { const MM = (p: P[]) => (s < 0 ? p : M(p));
    const outer: P[] = []; for (let i = 0; i <= 40; i++) { const a = Math.PI * (i / 40); outer.push([175 - Math.cos(a) * 100, 250 - Math.sin(a) * 245]); }
    const inner: P[] = []; for (let i = 40; i >= 0; i--) { const a = Math.PI * (i / 40); inner.push([175 - Math.cos(a) * 66, 250 - Math.sin(a) * 210]); }
    const arch = MM([...outer, ...inner]);
    fillShape(g, arch, H.arch, 0.9, [[MM([...outer.map(([x, y]) => [x, y] as P), ...outer.slice().reverse().map(([x, y]) => [x + (175 - x) * 0.12, y + 12] as P)]), H.archS]]);
    // inner edge highlight + faint panel seams
    taper(g, MM(curve([115, 248], [175, -10], [235, 248])), 1.4, "#ffffff");
    for (let k = 1; k < 8; k++) { const a = Math.PI * (k / 8); const p0: P = [175 - Math.cos(a) * 100, 250 - Math.sin(a) * 245], p1: P = [175 - Math.cos(a) * 66, 250 - Math.sin(a) * 210]; line(g, MM([p0, p1]), 0.3, H.archS); } }
  // ---------- side wings (low arcaded walls) + small far towers
  for (const s of [-1, 1]) { const MM = (p: P[]) => (s < 0 ? p : M(p));
    fillShape(g, MM([[84, 252], [84, 212], [150, 206], [160, 210], [160, 252]]), H.wall, 0.8, [[MM([[84, 240], [160, 236], [160, 252], [84, 252]]), H.wallS]]);
    for (let k = 0; k < 4; k++) { const x = 94 + k * 15; fillShape(g, MM([[x, 238], [x, 224], [x + 4, 219], [x + 8, 224], [x + 8, 238]]), H.win, 0.3); }
    fillShape(g, MM([[80, 212], [86, 206], [162, 200], [166, 208]]), H.roof, 0.6);
    tower(g, s < 0 ? 104 : 396, 178, 252, 8, 14); flag(g, s < 0 ? 104 : 396, 160, t, 0.8); }
  // far-right outbuilding and tower (as in the reference) + town roofs at far left
  fillShape(g, [[400, 252], [400, 214], [465, 214], [465, 252]], H.wall, 0.7, [[[[400, 240], [465, 240], [465, 252], [400, 252]], H.wallS]]); fillShape(g, [[396, 214], [404, 208], [462, 208], [468, 214]], H.roof, 0.5);
  tower(g, 470, 196, 252, 5, 12);
  for (let k = 0; k < 5; k++) { const x = 6 + k * 14; fillShape(g, [[x, 252], [x, 240], [x + 6, 234], [x + 12, 240], [x + 12, 252]], "#e8e4dc", 0.4); fillShape(g, [[x - 1, 240], [x + 6, 233], [x + 13, 240]], "#b86a4a", 0.4); }
  // ---------- main lower drum (ring) with arched windows
  const drum: P[] = sm([[150, 252], [150, 196], [175, 186], [250, 180], [325, 186], [350, 196], [350, 252]], 4);
  fillShape(g, drum, H.wall, 1, [[sm([[290, 182], [325, 186], [350, 196], [350, 252], [300, 252]], 3), H.wallS]]);
  for (let k = 0; k < 6; k++) line(g, [[150, 200 + k * 9], [350, 200 + k * 9]], 0.25, H.wallD);
  for (const x of [162, 182, 316, 336]) for (const y of [205, 228]) fillShape(g, [[x - 4, y + 10], [x - 4, y + 3], [x, y - 1], [x + 4, y + 3], [x + 4, y + 10]], H.win, 0.4);
  // ---------- MARINE lettering + gate
  g.save(); g.font = "900 15px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 2.2; g.strokeStyle = "#e8f2f8"; g.strokeText("MARINE", CX, 197); g.fillStyle = H.text; g.fillText("MARINE", CX, 197); g.restore();
  const gate: P[] = [[232, 252], [232, 222], [236, 214], [250, 209], [264, 214], [268, 222], [268, 252]];
  fillShape(g, [[226, 252], [226, 220], [232, 210], [250, 204], [268, 210], [274, 220], [274, 252]], H.wallS, 0.8); fillShape(g, gate, H.gate, 0.9, [[[[250, 209], [268, 222], [268, 252], [250, 252]], "#2e2016"]]);
  line(g, [[250, 210], [250, 252]], 0.5, "#1e140c");
  // ---------- inner towers flanking the drum
  for (const s of [-1, 1]) tower(g, s < 0 ? 178 : 322, 148, 252, 11, 16);
  for (const s of [-1, 1]) flag(g, s < 0 ? 186 : 324, 118, t, 1);
  // ---------- upper drum with 海軍
  const up: P[] = sm([[182, 182], [182, 128], [205, 118], [250, 114], [295, 118], [318, 128], [318, 182]], 4);
  fillShape(g, up, H.wall, 1, [[sm([[280, 116], [318, 128], [318, 182], [282, 182]], 3), H.wallS]]);
  for (let k = 0; k < 6; k++) line(g, [[182, 132 + k * 8], [318, 132 + k * 8]], 0.25, H.wallD);
  fillShape(g, sm([[176, 184], [200, 176], [250, 172], [300, 176], [324, 184], [300, 188], [250, 184], [200, 188]], 3), H.roof, 0.8, [[[[250, 172], [324, 184], [250, 188]], H.roofS]]);
  g.save(); g.font = "900 22px 'Noto Serif JP', 'Hiragino Mincho ProN', serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 2.4; g.strokeStyle = "#e8f2f8"; g.strokeText("海  軍", CX, 151); g.fillStyle = H.text; g.fillText("海  軍", CX, 151); g.restore();
  dot(g, CX, 151, 1.6, H.text);
  fillShape(g, sm([[178, 130], [205, 118], [250, 112], [295, 118], [322, 130], [295, 126], [250, 120], [205, 126]], 3), H.roof, 0.8);
  // ---------- top tiers + pagoda crown
  for (const [w, y0, y1] of [[46, 96, 116], [36, 80, 98], [26, 68, 82]] as [number, number, number][]) {
    fillShape(g, [[CX - w, y1], [CX - w, y0], [CX + w, y0], [CX + w, y1]], H.wall, 0.8, [[[[CX + w * 0.3, y0], [CX + w, y0], [CX + w, y1], [CX + w * 0.3, y1]], H.wallS]]);
    for (let k = -3; k <= 3; k++) { const x = CX + k * (w / 3.6); fillShape(g, [[x - 2, y1 - 3], [x - 2, y0 + 5], [x, y0 + 3], [x + 2, y0 + 5], [x + 2, y1 - 3]], H.win, 0.25); }
    fillShape(g, [[CX - w - 5, y0 + 2], [CX - w + 2, y0 - 3], [CX + w - 2, y0 - 3], [CX + w + 5, y0 + 2]], H.roof, 0.6); }
  for (const s of [-1, 1]) tower(g, CX + s * 34, 74, 98, 6, 10);
  fillShape(g, [[CX - 12, 70], [CX - 12, 52], [CX + 12, 52], [CX + 12, 70]], "#e8d8d0", 0.6); for (let k = 0; k < 3; k++) line(g, [[CX - 12, 56 + k * 5], [CX + 12, 56 + k * 5]], 0.6, "#c84a4a");
  fillShape(g, [[CX - 16, 54], [CX, 42], [CX + 16, 54]], H.roof, 0.6); fillShape(g, [[CX - 9, 44], [CX, 34], [CX + 9, 44]], H.roof, 0.5); line(g, [[CX, 34], [CX, 28]], 0.6, H.roofS);
  // ---------- battle damage (0..1): scorched cracks, a molten hole, smoke
  if (damage > 0) { g.save(); g.globalAlpha = Math.min(1, damage * 1.4);
    for (let k = 0; k < 10; k++) { let x = 160 + rnd(k, 1) * 180, y = 190 + rnd(k, 2) * 50; const pts: P[] = [[x, y]]; for (let j = 0; j < 5; j++) { x += (rnd(k, j + 3) - 0.5) * 14; y += 3 + rnd(k, j + 7) * 6; pts.push([x, y]); } line(g, pts, 0.7, "#3a2a2a"); }
    g.fillStyle = "#2a1a18"; g.beginPath(); g.ellipse(196, 226, 14 * damage, 11 * damage, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = "#ff9a2a"; g.lineWidth = 1.4; g.stroke(); g.restore(); }
  g.restore();
};

/** the sea in front: rolling bands with foam crests */
const sea = (g: Ctx, W: number, y0: number, H0: number, t: number, sc: number) => {
  const gr = g.createLinearGradient(0, y0, 0, H0); gr.addColorStop(0, H.sea); gr.addColorStop(1, "#1e5a9a"); g.fillStyle = gr; g.fillRect(0, y0, W, H0 - y0);
  for (let row = 0; row < 6; row++) { const y = y0 + row * (H0 - y0) / 6, amp = (6 + row * 5) * sc, off = t * (20 + row * 8);
    g.beginPath(); g.moveTo(-20, y + amp); for (let x = -20; x <= W + 20; x += 10) g.lineTo(x, y + amp * Math.sin((x + off) * (0.012 / (1 + row * 0.3))) - (Math.sin((x + off) * 0.03) > 0.7 ? amp * 0.6 : 0)); g.lineTo(W + 20, y + amp * 3); g.lineTo(-20, y + amp * 3); g.closePath();
    g.fillStyle = row % 2 ? "rgba(90,170,230,0.55)" : "rgba(40,110,190,0.55)"; g.fill(); g.lineWidth = 2 + row; g.strokeStyle = H.foam; g.stroke(); }
};

export type HQOpt = { t?: number; shot?: "wide" | "plaza"; damage?: number; snow?: number; zoom?: number; px?: number; py?: number; dusk?: number };
/** full scene. wide = establishing shot of HQ over the sea; plaza = ground level in front of the gate (fight arena) */
export const hqScene = (g: Ctx, W: number, Hh: number, o: HQOpt = {}) => {
  const t = o.t ?? 0, shot = o.shot ?? "wide", z = o.zoom ?? 1, dusk = o.dusk ?? 0;
  // painted sky + cumulus (same look as the earlier videos)
  sky(g, W, Hh, Hh * (shot === "wide" ? 0.62 : 0.56), dusk ? "sunset" : "day", t);
  if (shot === "wide") {
    const s = (W / 500) * 1.05 * z, ox = W / 2 - CX * s + (o.px ?? 0), oy = Hh * 0.62 - 252 * s + (o.py ?? 0);
    g.save(); g.translate(ox, oy); g.scale(s, s); drawHQRef(g, t, o.damage ?? 0); g.restore();
    const gy = oy + 252 * s; g.fillStyle = H.grass; g.fillRect(0, gy - 4 * s, W, 6 * s);
    sea(g, W, gy, Hh, t, s / 2);
  } else {
    // plaza: the gate + lower drum towering behind, a wide stone square in front (battle floor), sea glimpsed at the sides
    const s = (W / 500) * 3.2 * z, ox = W / 2 - CX * s + (o.px ?? 0), oy = Hh * 0.56 - 252 * s + (o.py ?? 0);
    g.save(); g.translate(ox, oy); g.scale(s, s); drawHQRef(g, t, o.damage ?? 0); g.restore();
    const gy = oy + 252 * s;
    const fl = g.createLinearGradient(0, gy, 0, Hh); fl.addColorStop(0, H.stoneS); fl.addColorStop(1, H.stone); g.fillStyle = fl; g.fillRect(0, gy, W, Hh - gy);
    // perspective flagstones radiating from the gate
    g.strokeStyle = "rgba(90,100,100,0.45)"; g.lineWidth = 2; for (let k = -12; k <= 12; k++) { g.beginPath(); g.moveTo(W / 2 + k * 30, gy); g.lineTo(W / 2 + k * 260, Hh); g.stroke(); }
    for (let r = 0; r < 12; r++) { const y = gy + (Hh - gy) * Math.pow(r / 12, 1.8); g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    // scorch + cracks from the fight
    if ((o.damage ?? 0) > 0) { const d = o.damage!; g.save(); g.globalAlpha = Math.min(1, d * 1.3);
      for (let k = 0; k < 6; k++) { const x = W * (0.15 + 0.7 * rnd(k, 31)), y = gy + (Hh - gy) * (0.25 + 0.6 * rnd(k, 32)), r = 50 + 90 * rnd(k, 33); const sg = g.createRadialGradient(x, y, 0, x, y, r); sg.addColorStop(0, "rgba(40,20,14,0.85)"); sg.addColorStop(0.5, "rgba(255,120,30,0.35)"); sg.addColorStop(1, "rgba(40,20,14,0)"); g.fillStyle = sg; g.beginPath(); g.ellipse(x, y, r * 1.6, r * 0.5, 0, 0, Math.PI * 2); g.fill(); }
      g.strokeStyle = "#2a2220"; for (let k = 0; k < 14; k++) { let x = W * rnd(k, 41), y = gy + (Hh - gy) * (0.2 + 0.7 * rnd(k, 42)); g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 5; j++) { x += (rnd(k, j + 43) - 0.5) * 120; y += (rnd(k, j + 50) - 0.3) * 30; g.lineTo(x, y); } g.stroke(); } g.restore(); }
  }
  // falling snow (as in the reference)
  const sn = o.snow ?? 0.6; if (sn > 0) { g.fillStyle = "rgba(255,255,255,0.85)"; for (let k = 0; k < 90; k++) { const x = (rnd(k, 61) * W + Math.sin(t * 0.8 + k) * 20) % W, y = ((rnd(k, 62) * Hh + t * (40 + 40 * rnd(k, 63))) % Hh), r = (1.5 + 3 * rnd(k, 64)) * sn; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); } }
};
