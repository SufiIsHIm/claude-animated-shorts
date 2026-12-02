// Akainu's magma, modelled on the owner's Marineford references:
//  • billows: clusters of rounded lobes — near-black / deep-red rims, glowing orange-to-yellow cores offset toward the light,
//    darker smoke lobes at the back, little ember sparks, a few drips; lobes drift and churn over time.
//  • the magma fist: a solid fist glowing red-orange with hot yellow knuckles and a crackling yellow flame aura.
//  • streams: billows advected along a path (Great Eruption, Meteor Volcano trails, Hound Blaze body, floods).
type Ctx = CanvasRenderingContext2D;
type P = [number, number];
const rnd = (k: number, j = 0) => { const x = Math.sin(k * 127.1 + j * 311.7) * 43758.5453; return x - Math.floor(x); };
const C = { core: "#ffe48a", hot: "#ffb12e", mid: "#f2621a", deep: "#a81e0c", rim: "#3a0806", smoke: "#1e0c0a", smokeL: "#4a2a24" };

/** one lobe: dark rim → glowing core, highlight offset toward (lx, ly) */
const lobe = (g: Ctx, x: number, y: number, r: number, heat: number, lx: number, ly: number) => {
  const gr = g.createRadialGradient(x + lx * r * 0.35, y + ly * r * 0.35, r * 0.05, x, y, r);
  if (heat < 0.15) { gr.addColorStop(0, C.smokeL); gr.addColorStop(1, C.smoke); }
  else { gr.addColorStop(0, heat > 0.7 ? C.core : C.hot); gr.addColorStop(0.35 + 0.2 * (1 - heat), C.mid); gr.addColorStop(0.78, C.deep); gr.addColorStop(1, C.rim); }
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = gr; g.fill();
  if (heat >= 0.15) { // bright bubble crescents inside the lobe (the "boiling" look)
    g.fillStyle = `rgba(255,236,150,${0.55 * heat})`; g.beginPath(); g.ellipse(x + lx * r * 0.3, y + ly * r * 0.3, r * 0.32, r * 0.2, Math.atan2(ly, lx), 0, Math.PI * 2); g.fill(); }
};

/** a churning cluster of magma lobes around (cx, cy) with radius R. heat 0..1, smoke 0..1 */
export const magmaBillow = (g: Ctx, cx: number, cy: number, R: number, t: number, o: { heat?: number; smoke?: number; seed?: number; lx?: number; ly?: number; squash?: number } = {}) => {
  const heat = o.heat ?? 1, sm = o.smoke ?? 0.6, sd = o.seed ?? 0, lx = o.lx ?? -0.5, ly = o.ly ?? -0.7, sq = o.squash ?? 1;
  // back smoke lobes
  for (let i = 0; i < Math.round(10 * sm); i++) { const a = rnd(i + sd, 1) * Math.PI * 2 + t * 0.3, d = R * (0.55 + 0.5 * rnd(i + sd, 2)), r = R * (0.35 + 0.3 * rnd(i + sd, 3)) * (1 + 0.15 * Math.sin(t * 2 + i));
    lobe(g, cx + Math.cos(a) * d, cy + Math.sin(a) * d * sq - R * 0.15, r, 0, lx, ly); }
  // outer glow
  const gl = g.createRadialGradient(cx, cy, R * 0.2, cx, cy, R * 1.9); gl.addColorStop(0, `rgba(255,140,40,${0.45 * heat})`); gl.addColorStop(1, "rgba(255,80,20,0)"); g.fillStyle = gl; g.beginPath(); g.arc(cx, cy, R * 1.9, 0, Math.PI * 2); g.fill();
  // main lobes, back to front, slowly churning
  const n = 16;
  for (let i = 0; i < n; i++) { const a = rnd(i + sd, 4) * Math.PI * 2 + t * (0.4 + 0.4 * rnd(i + sd, 5)) * (i % 2 ? 1 : -1), d = R * 0.6 * Math.sqrt(rnd(i + sd, 6)), r = R * (0.3 + 0.32 * rnd(i + sd, 7)) * (1 + 0.1 * Math.sin(t * 3 + i * 1.7));
    lobe(g, cx + Math.cos(a) * d, cy + Math.sin(a) * d * sq, r, heat * (0.55 + 0.45 * rnd(i + sd, 8)), lx, ly); }
  // embers
  for (let i = 0; i < 14; i++) { const u = (t * (0.6 + 0.5 * rnd(i + sd, 9)) + rnd(i + sd, 10)) % 1, x = cx + (rnd(i + sd, 11) - 0.5) * R * 2.2 + Math.sin(t * 3 + i) * R * 0.1, y = cy - R * 0.4 - u * R * 1.6;
    g.fillStyle = `rgba(255,${180 + 60 * rnd(i, 12)},90,${(1 - u) * heat})`; g.beginPath(); g.arc(x, y, 2 + 3 * (1 - u), 0, Math.PI * 2); g.fill(); }
};

/** magma flowing along a path: billows spaced along it, travelling with time (head at u = progress) */
export const magmaStream = (g: Ctx, path: P[], progress: number, width: number, t: number, o: { tail?: number; seed?: number; heat?: number } = {}) => {
  if (progress <= 0) return; const tail = o.tail ?? 0.8, n = 22;
  const at = (u: number): P => { const x = Math.max(0, Math.min(1, u)) * (path.length - 1), i = Math.min(path.length - 2, Math.floor(x)), f = x - i; return [path[i][0] + (path[i + 1][0] - path[i][0]) * f, path[i][1] + (path[i + 1][1] - path[i][1]) * f]; };
  for (let k = n; k >= 0; k--) { const u = progress - (k / n) * tail; if (u < 0 || u > 1.05) continue; const [x, y] = at(u), w = width * (0.45 + 0.55 * (1 - k / n)) * (1 + 0.12 * Math.sin(t * 5 + k));
    magmaBillow(g, x, y, w, t + k * 0.3, { heat: (o.heat ?? 1) * (0.6 + 0.4 * (1 - k / n)), smoke: k > n * 0.6 ? 0.9 : 0.3, seed: (o.seed ?? 0) + k * 13 }); }
};

/** the magma fist: a closed fist (facing right when dir = 1), glowing red-orange, crackling yellow aura; size = fist width */
export const magmaFist = (g: Ctx, x: number, y: number, size: number, t: number, dir: 1 | -1 = 1) => {
  g.save(); g.translate(x, y); g.scale(dir * size / 100, size / 100); g.lineJoin = "round";
  // crackling flame aura: wavy tongues hugging the fist outline, licking upward, flickering
  const rim: P[] = [[-56, -40], [10, -52], [52, -42], [62, -20], [64, 6], [60, 30], [42, 50], [-6, 54], [-50, 44], [-64, 10]];
  for (let k = 0; k < 26; k++) { const u = k / 26, i = Math.floor(u * rim.length), f = u * rim.length - i, a0 = rim[i], a1 = rim[(i + 1) % rim.length];
    const px = a0[0] + (a1[0] - a0[0]) * f, py = a0[1] + (a1[1] - a0[1]) * f, nx = px / Math.hypot(px, py), ny = py / Math.hypot(px, py);
    const len = (16 + 26 * Math.abs(Math.sin(t * 8 + k * 1.9))) * (ny < 0 ? 1.4 : 0.7), dx = nx * 0.6, dy = ny * 0.6 - 0.8, dl = Math.hypot(dx, dy);
    const tipX = px + (dx / dl) * len + Math.sin(t * 11 + k) * 5, tipY = py + (dy / dl) * len, w = 7;
    g.beginPath(); g.moveTo(px - ny * w, py + nx * w); g.quadraticCurveTo(px + (tipX - px) * 0.5 + Math.sin(t * 7 + k) * 6, py + (tipY - py) * 0.5, tipX, tipY); g.quadraticCurveTo(px + (tipX - px) * 0.4, py + (tipY - py) * 0.6, px + ny * w, py - nx * w); g.closePath();
    g.fillStyle = k % 3 ? "rgba(255,232,96,0.9)" : "rgba(255,252,200,0.95)"; g.fill(); }
  const gl = g.createRadialGradient(0, 0, 10, 0, 0, 110); gl.addColorStop(0, "rgba(255,200,80,0.6)"); gl.addColorStop(1, "rgba(255,120,30,0)"); g.fillStyle = gl; g.beginPath(); g.arc(0, 0, 110, 0, Math.PI * 2); g.fill();
  // fist body (palm side toward us, knuckles leading to the right)
  const body: P[] = [[-56, -40], [10, -52], [52, -42], [62, -20], [64, 6], [60, 30], [42, 50], [-6, 54], [-50, 44], [-64, 10]];
  g.beginPath(); body.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.closePath();
  const fg = g.createLinearGradient(-60, -50, 60, 50); fg.addColorStop(0, "#ffb050"); fg.addColorStop(0.5, "#f05018"); fg.addColorStop(1, "#8a160a"); g.fillStyle = fg; g.fill(); g.lineWidth = 4; g.strokeStyle = "#4a0a06"; g.stroke();
  // knuckles + finger rolls (hot yellow highlights) + thumb
  for (let k = 0; k < 4; k++) { const ky = -38 + k * 22; g.beginPath(); g.ellipse(46, ky + 6, 18, 11, 0.2, 0, Math.PI * 2); const kg = g.createRadialGradient(50, ky + 2, 2, 46, ky + 6, 18); kg.addColorStop(0, "#fff3a8"); kg.addColorStop(1, "#ff7a20"); g.fillStyle = kg; g.fill(); g.lineWidth = 3; g.strokeStyle = "#5a0e06"; g.stroke();
    g.beginPath(); g.moveTo(-6, ky + 4); g.quadraticCurveTo(20, ky - 2, 34, ky + 6); g.lineWidth = 3; g.stroke(); }
  g.beginPath(); g.moveTo(-40, 36); g.quadraticCurveTo(-2, 30, 22, 44); g.lineWidth = 8; g.strokeStyle = "#ffcf60"; g.stroke(); g.lineWidth = 3; g.strokeStyle = "#5a0e06"; g.stroke();
  // molten drips off the bottom
  for (let k = 0; k < 3; k++) { const dx = -30 + k * 26, len = 12 + 24 * ((t * 0.8 + k * 0.37) % 1); g.beginPath(); g.moveTo(dx, 46); g.lineTo(dx + 2, 46 + len); g.lineWidth = 8 - len * 0.12; g.strokeStyle = "#ff8a28"; g.lineCap = "round"; g.stroke(); }
  g.restore();
};

/** a ground crater / burning spot: dark scorch, glowing molten centre, flickering flames */
export const burnSpot = (g: Ctx, x: number, y: number, r: number, t: number, k = 1) => {
  if (k <= 0) return; g.save(); g.globalAlpha = Math.min(1, k);
  const sc = g.createRadialGradient(x, y, 0, x, y, r * 1.6); sc.addColorStop(0, "rgba(30,10,6,0.9)"); sc.addColorStop(1, "rgba(30,10,6,0)"); g.fillStyle = sc; g.beginPath(); g.ellipse(x, y, r * 1.6, r * 0.55, 0, 0, Math.PI * 2); g.fill();
  const mc = g.createRadialGradient(x, y, 0, x, y, r * 0.8); mc.addColorStop(0, C.core); mc.addColorStop(0.5, C.mid); mc.addColorStop(1, "rgba(168,30,12,0)"); g.fillStyle = mc; g.beginPath(); g.ellipse(x, y, r * 0.9, r * 0.3, 0, 0, Math.PI * 2); g.fill();
  for (let i = 0; i < 7; i++) { const fx = x + (rnd(i, 1) - 0.5) * r * 1.4, h = r * (0.4 + 0.6 * rnd(i, 2)) * (0.8 + 0.2 * Math.sin(t * 9 + i)), w = r * 0.14;
    g.beginPath(); g.moveTo(fx - w, y); g.quadraticCurveTo(fx - w * 0.4 + Math.sin(t * 7 + i) * w, y - h * 0.6, fx + Math.sin(t * 5 + i) * w, y - h); g.quadraticCurveTo(fx + w * 0.4, y - h * 0.5, fx + w, y); g.closePath();
    const fg = g.createLinearGradient(0, y - h, 0, y); fg.addColorStop(0, "rgba(255,240,150,0.9)"); fg.addColorStop(1, "#ff5a1a"); g.fillStyle = fg; g.fill(); }
  g.restore();
};
