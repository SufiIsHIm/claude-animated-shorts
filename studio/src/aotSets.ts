// Video 3 world sets, built from the owner's world-building references:
// a real 3D street (perspective-projected half-timbered houses, tiled roofs with dormers, cobbled road, the giant wall),
// with dawn / day / sunset lighting. Units are metres; the camera can move and pan.
type P = [number, number];
type V = [number, number, number];
const INK = "#2a1a14";

export type Cam = { x: number; y: number; z: number; pitch: number; yaw: number; f: number; cx: number; cy: number };
export type Light = "dawn" | "day" | "sunset";
const rnd = (k: number, j = 0) => { const x = Math.sin(k * 127.1 + j * 311.7) * 43758.5453; return x - Math.floor(x); };

const proj = (c: Cam, [x, y, z]: V): P | null => {
  let X = x - c.x, Y = y - c.y, Z = z - c.z;
  const cy = Math.cos(c.yaw), sy = Math.sin(c.yaw); [X, Z] = [X * cy - Z * sy, X * sy + Z * cy];
  const cp = Math.cos(c.pitch), sp = Math.sin(c.pitch); const zc = -Y * sp + Z * cp, yc = Y * cp + Z * sp;
  if (zc < 0.5) return null;
  return [c.cx + (c.f * X) / zc, c.cy - (c.f * yc) / zc];
};
const depth = (c: Cam, [x, y, z]: V) => { const X = x - c.x, Z = z - c.z; return Math.hypot(X, Z, y - c.y); };
const poly = (g: CanvasRenderingContext2D, c: Cam, pts: V[]) => { const s = pts.map((p) => proj(c, p)); if (s.some((q) => !q)) return null; g.beginPath(); s.forEach((q, i) => (i ? g.lineTo(q![0], q![1]) : g.moveTo(q![0], q![1]))); g.closePath(); return s as P[]; };
const seg = (g: CanvasRenderingContext2D, c: Cam, a: V, b: V, w: number, col: string) => { const p = proj(c, a), q = proj(c, b); if (!p || !q) return; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.lineWidth = w; g.strokeStyle = col; g.stroke(); };
const rgb = (c: string): [number, number, number] => { if (c[0] === "#") { const n = parseInt(c.slice(1, 7), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; } const m = c.match(/[\d.]+/g)!.map(Number); return [m[0], m[1], m[2]]; };
const wpx = (c: Cam, p: V, w: number) => { const a = proj(c, p), b = proj(c, [p[0], p[1] + w, p[2]]); return a && b ? Math.abs(b[1] - a[1]) : 0; };
const mixc = (a: string, b: string, t: number) => { const A = rgb(a), B = rgb(b); return `rgb(${Math.round(A[0] + (B[0] - A[0]) * t)},${Math.round(A[1] + (B[1] - A[1]) * t)},${Math.round(A[2] + (B[2] - A[2]) * t)})`; };

const PAL: Record<Light, { sky: [number, string][]; haze: string; sun: P; sunCol: string; plaster: string; timber: string; roof: string; roofD: string; road: string; wall: string; cloud: string; cloudS: string; shade: number }> = {
  dawn: { sky: [[0, "#2a3a6a"], [0.45, "#8a7aa0"], [0.75, "#f0a878"], [1, "#ffd8a0"]], haze: "#f2c8a0", sun: [0.3, 0.55], sunCol: "#ffe0a8", plaster: "#eadccc", timber: "#4a2e22", roof: "#8e4c34", roofD: "#5a2a1c", road: "#c8a27a", wall: "#d8b896", cloud: "#ffe6d0", cloudS: "#b88aa0", shade: 0.42 },
  day: { sky: [[0, "#1e5a86"], [0.5, "#4a90b8"], [0.85, "#a8d0dc"], [1, "#e6dcc0"]], haze: "#e8dcc4", sun: [0.75, 0.15], sunCol: "#fffbe8", plaster: "#efe8da", timber: "#3e2a20", roof: "#94502e", roofD: "#5e2e1a", road: "#cfae84", wall: "#dcc4a0", cloud: "#ffffff", cloudS: "#9ab0c4", shade: 0.32 },
  sunset: { sky: [[0, "#3a2a4a"], [0.4, "#a85a4a"], [0.75, "#f09a4a"], [1, "#ffd27a"]], haze: "#f0a860", sun: [0.62, 0.7], sunCol: "#fff0b0", plaster: "#e8c8a4", timber: "#3a2418", roof: "#8a3e26", roofD: "#4a1e12", road: "#c08a5a", wall: "#d0965e", cloud: "#ffc890", cloudS: "#7a4a5a", shade: 0.5 },
};

// ------------------------------------------------------------------ sky + clouds
export const sky = (g: CanvasRenderingContext2D, W: number, H: number, hy: number, L: Light, t: number) => {
  const pal = PAL[L]; const gr = g.createLinearGradient(0, 0, 0, hy); pal.sky.forEach(([o, c]) => gr.addColorStop(o, c)); g.fillStyle = gr; g.fillRect(0, 0, W, hy + 2);
  const sx = pal.sun[0] * W, sy = hy * pal.sun[1];
  const sg = g.createRadialGradient(sx, sy, 0, sx, sy, W * 0.6); sg.addColorStop(0, pal.sunCol); sg.addColorStop(0.15, pal.sunCol + "aa"); sg.addColorStop(1, "rgba(255,240,200,0)"); g.fillStyle = sg; g.fillRect(0, 0, W, hy);
  // painted anime cumulus: many small bumps over a flat base, lit top-left, shaded belly; rendered into a layer and softened
  const lay = new OffscreenCanvas(W, Math.ceil(hy)), lg = lay.getContext("2d")! as unknown as CanvasRenderingContext2D;
  for (let k = 0; k < 7; k++) {
    const sc = (0.5 + 0.8 * rnd(k, 4)) * (W / 1080), cy = hy * (0.18 + 0.6 * rnd(k, 3)), cx = (((rnd(k, 1) * 1.5 - 0.25) * W + t * (5 + 4 * rnd(k, 2))) % (W * 1.5)) - W * 0.25;
    const wdt = (220 + 260 * rnd(k, 8)) * sc, base = cy + 40 * sc;
    const bumps: [number, number, number][] = [];
    for (let j = 0; j < 26; j++) { const u = rnd(k * 31 + j, 5), xx = cx + (u - 0.5) * wdt * 2, hump = Math.sin(u * Math.PI); const r = (18 + 40 * rnd(k * 31 + j, 7)) * sc * (0.5 + hump);
      bumps.push([xx, base - r * 0.6 - hump * 70 * sc * rnd(k * 31 + j, 6), r]); }
    for (let j = 0; j < 12; j++) { const u = (j + 0.5) / 12, xx = cx + (u - 0.5) * wdt * 1.9; bumps.push([xx, base - 14 * sc, (16 + 14 * rnd(k * 13 + j, 9)) * sc * (0.6 + Math.sin(u * Math.PI))]); }
    lg.save(); lg.beginPath(); for (const [x, y, r] of bumps) { lg.moveTo(x + r, y); lg.arc(x, y, r, 0, Math.PI * 2); }
    lg.clip();
    const top = base - 170 * sc, gr = lg.createLinearGradient(0, top, 0, base); gr.addColorStop(0, pal.cloud); gr.addColorStop(0.55, mixc(pal.cloud, pal.cloudS, 0.35)); gr.addColorStop(1, pal.cloudS);
    lg.fillStyle = gr; lg.fillRect(cx - wdt * 1.3, top - 100 * sc, wdt * 2.6, 400 * sc);
    lg.globalAlpha = 0.35; lg.strokeStyle = "#ffffff"; lg.lineWidth = 3 * sc; for (const [x, y, r] of bumps) { if (y > base - 20 * sc) continue; lg.beginPath(); lg.arc(x, y, r - 2 * sc, Math.PI * 1.05, Math.PI * 1.6); lg.stroke(); }
    lg.restore();
  }
  g.save(); g.filter = "blur(1.2px)"; g.globalAlpha = 0.97; g.drawImage(lay, 0, 0); g.restore();
};

// ------------------------------------------------------------------ the wall
const wall = (g: CanvasRenderingContext2D, c: Cam, L: Light, zW: number, Hm: number) => {
  const pal = PAL[L], N = 80;
  for (let i = 0; i < N; i++) {
    const x0 = -900 + (i / N) * 1800, x1 = -900 + ((i + 1) / N) * 1800, z0 = zW + (x0 * x0) / 4000, z1 = zW + (x1 * x1) / 4000;
    const s = poly(g, c, [[x0, 0, z0], [x1, 0, z1], [x1, Hm, z1], [x0, Hm, z0]]); if (!s) continue;
    const gr = g.createLinearGradient(0, s[2][1], 0, s[1][1]); gr.addColorStop(0, mixc(pal.wall, "#ffffff", 0.25)); gr.addColorStop(0.15, pal.wall); gr.addColorStop(1, mixc(pal.wall, "#6a4a3a", 0.35));
    g.fillStyle = gr; g.fill(); g.strokeStyle = mixc(pal.wall, "#3a2418", 0.4); g.lineWidth = 1; g.stroke();
    // stone courses + buttress shadow on every 2nd segment
    if (i % 2 === 0) { const b = poly(g, c, [[x0, 0, z0 - 2], [x0 + 6, 0, z0 - 2], [x0 + 6, Hm, z0 - 2], [x0, Hm, z0 - 2]]); if (b) { g.fillStyle = mixc(pal.wall, "#3a2418", 0.25); g.fill(); } }
    for (let k = 1; k < 6; k++) seg(g, c, [x0, (Hm * k) / 6, z0], [x1, (Hm * k) / 6, z1], 0.6, mixc(pal.wall, "#3a2418", 0.2));
  }
  // haze at the wall foot
  const p = proj(c, [0, 0, zW]); if (p) { const hg = g.createLinearGradient(0, p[1] - 140, 0, p[1] + 10); hg.addColorStop(0, "rgba(0,0,0,0)"); hg.addColorStop(1, PAL[L].haze); g.fillStyle = hg; g.fillRect(0, p[1] - 140, 4000, 150); }
};

// ------------------------------------------------------------------ the gate, and its breach (b 0 = intact, 0..1 = smashed open)
const holePts = (b: number): [number, number][] => { const pts: [number, number][] = []; const n = 22;
  for (let i = 0; i <= n; i++) { const u = i / n, a = Math.PI * u; const rx = (11 + 9 * b) * (1 + 0.18 * Math.sin(i * 3.7)), ry = (22 + 18 * b) * (1 + 0.14 * Math.sin(i * 5.3 + 1));
    pts.push([-Math.cos(a) * rx * (i % 2 ? 0.9 : 1.05), Math.sin(a) * ry * (i % 2 ? 0.92 : 1.04)]); }
  return pts; };
const gateBreach = (g: CanvasRenderingContext2D, c: Cam, L: Light, zW: number, b: number, t: number, through?: (g: CanvasRenderingContext2D, c: Cam) => void) => {
  const pal = PAL[L], z = zW - 0.2;
  // stone arch frame (survives as a broken stump when breached)
  const arch: V[] = []; for (let i = 0; i <= 16; i++) { const a = Math.PI * (i / 16); arch.push([-Math.cos(a) * 13, 4 + Math.sin(a) * 22, z - 1.2]); }
  const ar = poly(g, c, [[-15, 0, z - 1.2], ...arch.map(([x, y, zz]) => [x * 1.18, y * 1.08, zz] as V), [15, 0, z - 1.2]]); if (ar) { g.fillStyle = mixc(pal.wall, "#5a4a3a", 0.25); g.fill(); g.lineWidth = 2; g.strokeStyle = mixc(pal.wall, "#2a1810", 0.6); g.stroke(); }
  if (b <= 0) {
    const d = poly(g, c, [[-13, 0, z - 1.3], ...arch.map(([x, y]) => [x, y, z - 1.3] as V), [13, 0, z - 1.3]]); if (d) { g.fillStyle = "#4a3020"; g.fill(); g.lineWidth = 2; g.strokeStyle = "#1e120a"; g.stroke(); }
    for (let k = -12; k <= 12; k += 3) seg(g, c, [k, 0, z - 1.35], [k, 4 + 22 * Math.sqrt(Math.max(0, 1 - (k / 13) ** 2)), z - 1.35], 1.2, "#2a1a10");
    for (const y of [6, 14]) seg(g, c, [-13, y, z - 1.4], [13, y, z - 1.4], 3, "#3a3a40");
    return;
  }
  // the hole: daylight outside (haze sky + fields), jagged broken rim, cracks
  const hp = holePts(b).map(([x, y]) => [x, y, z - 1.5] as V);
  const hs = hp.map((p) => proj(c, p)); if (hs.some((q) => !q)) return;
  g.save(); g.beginPath(); hs.forEach((q, i) => (i ? g.lineTo(q![0], q![1]) : g.moveTo(q![0], q![1]))); g.closePath();
  const top = Math.min(...hs.map((q) => q![1])), bot = Math.max(...hs.map((q) => q![1]));
  const gr = g.createLinearGradient(0, top, 0, bot); gr.addColorStop(0, mixc(pal.haze, "#ffffff", 0.3)); gr.addColorStop(0.62, pal.haze); gr.addColorStop(0.7, L === "sunset" ? "#7a7a4a" : "#8ab070"); gr.addColorStop(1, L === "sunset" ? "#4a5a2a" : "#5a8a40");
  g.fillStyle = gr; g.fill(); g.clip();
  through?.(g, c);
  g.restore();
  // rim: thick broken stone edge
  g.beginPath(); hs.forEach((q, i) => (i ? g.lineTo(q![0], q![1]) : g.moveTo(q![0], q![1]))); g.lineWidth = Math.max(3, (bot - top) * 0.03); g.strokeStyle = mixc(pal.wall, "#3a2418", 0.55); g.stroke(); g.lineWidth = 2; g.strokeStyle = "#1e120a"; g.stroke();
  for (let k = 0; k < 14; k++) { const a = Math.PI * (k / 13), r0 = 16 + 14 * b, x0 = -Math.cos(a) * r0, y0 = Math.sin(a) * r0 * 1.9; let x = x0, y = y0; const pts: V[] = [[x, y, z - 1.5]];
    for (let j = 0; j < 4; j++) { x += -Math.cos(a) * (3 + 4 * rnd(k, j)) + (rnd(k, j + 9) - 0.5) * 3; y += Math.sin(a) * (3 + 4 * rnd(k, j + 3)); pts.push([x, y, z - 1.5]); }
    for (let j = 0; j < pts.length - 1; j++) seg(g, c, pts[j], pts[j + 1], 1.6 * (1 - j / 4) + 0.4, "#2a1a10"); }
  // rubble heap at the foot of the breach (inside the city)
  for (let k = 0; k < 26; k++) { const rx = (rnd(k, 1) - 0.5) * (30 + 20 * b), rz = z - 2 - rnd(k, 2) * 18 * b, sz = 1.5 + 4 * rnd(k, 3);
    const bl = poly(g, c, [[rx - sz, 0, rz], [rx + sz, 0, rz], [rx + sz * 0.7, sz * 1.2, rz], [rx - sz * 0.6, sz, rz]]); if (bl) { g.fillStyle = mixc(pal.wall, "#5a4a3a", 0.2 + 0.3 * rnd(k, 4)); g.fill(); g.lineWidth = 1.5; g.strokeStyle = "#2a1a10"; g.stroke(); } }
  void t;
};

// ------------------------------------------------------------------ one half-timbered house
type House = { x0: number; x1: number; z0: number; z1: number; h: number; rh: number; ridgeZ: boolean; seed: number };
const house = (g: CanvasRenderingContext2D, c: Cam, L: Light, H: House, detail: number) => {
  const pal = PAL[L], { x0, x1, z0, z1, h, rh, ridgeZ, seed } = H, xm = (x0 + x1) / 2, zm = (z0 + z1) / 2;
  const fog = Math.min(0.85, Math.max(0, (depth(c, [xm, 0, zm]) - 30) / 520));
  const tint = (col: string, k = 0) => mixc(k ? mixc(col, "#000000", k) : col, pal.haze, fog);
  const ol = Math.max(0.4, 2.2 * (1 - fog));
  const face = (pts: V[], col: string, k: number) => { const s = poly(g, c, pts); if (!s) return false; g.fillStyle = tint(col, k); g.fill(); g.lineWidth = ol; g.strokeStyle = tint(INK); g.stroke(); return true; };
  const hv = rnd(seed, 11), roofC = hv < 0.33 ? pal.roof : hv < 0.66 ? mixc(pal.roof, "#5a3424", 0.35) : mixc(pal.roof, "#b8603a", 0.3);
  // a roof slope: gradient from ridge (lighter) to eave (darker) + tile courses parallel to the eave
  const slope = (eA: V, eB: V, rB: V, rA: V, k: number) => {
    const s = poly(g, c, [eA, eB, rB, rA]); if (!s) return;
    const gr = g.createLinearGradient((s[2][0] + s[3][0]) / 2, (s[2][1] + s[3][1]) / 2, (s[0][0] + s[1][0]) / 2, (s[0][1] + s[1][1]) / 2);
    gr.addColorStop(0, tint(mixc(roofC, "#ffffff", 0.12), k)); gr.addColorStop(1, tint(roofC, k + 0.12)); g.fillStyle = gr; g.fill(); g.lineWidth = ol; g.strokeStyle = tint(INK); g.stroke();
    if (detail > 0.25) { const n = Math.round(6 + 10 * detail); for (let i = 1; i < n; i++) { const u = i / n, a: V = [eA[0] + (rA[0] - eA[0]) * u, eA[1] + (rA[1] - eA[1]) * u, eA[2] + (rA[2] - eA[2]) * u], b: V = [eB[0] + (rB[0] - eB[0]) * u, eB[1] + (rB[1] - eB[1]) * u, eB[2] + (rB[2] - eB[2]) * u]; seg(g, c, a, b, ol * 0.5, tint(mixc(roofC, "#2a120a", 0.45), k)); } }
    seg(g, c, rA, rB, ol * 1.2, tint(mixc(roofC, "#ffe0c0", 0.35), k));
  };
  const tw = (a: V, b: V) => { const m: V = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]; seg(g, c, a, b, Math.max(0.5, Math.min(14, wpx(c, m, 0.24))), tint(pal.timber)); };
  const side = c.x < xm ? -1 : 1;                                        // which long wall faces the camera / street
  const xs = side < 0 ? x0 : x1;
  // walls
  face([[x0, 0, z0], [x1, 0, z0], [x1, h, z0], [x0, h, z0]], pal.plaster, 0.08);                                                // end wall toward camera
  face([[xs, 0, z0], [xs, 0, z1], [xs, h, z1], [xs, h, z0]], pal.plaster, side < 0 ? pal.shade * 0.4 : 0);                     // street facade
  { const es = poly(g, c, [[xs, h - 1.1, z0], [xs, h - 1.1, z1], [xs, h, z1], [xs, h, z0]]); if (es) { g.fillStyle = tint("#2a1810"); g.globalAlpha = 0.35; g.fill(); g.globalAlpha = 1; } }
  if (detail > 0.2) {
    // timber frame on the street facade: sill, floor beams, posts, braces; windows with shutters
    const floors = h > 7 ? 3 : 2, bays = Math.max(2, Math.round((z1 - z0) / 2.6));
    if (detail > 0.5) { const sb = poly(g, c, [[xs, 0, z0], [xs, 0, z1], [xs, 1.0, z1], [xs, 1.0, z0]]); if (sb) { g.fillStyle = tint("#a49c8c", side < 0 ? 0.15 : 0); g.fill(); g.lineWidth = ol * 0.7; g.strokeStyle = tint(INK); g.stroke(); }
      for (let zz = z0 + 0.5; zz < z1; zz += 0.7) seg(g, c, [xs, 0, zz], [xs, 1.0, zz + 0.1], ol * 0.4, tint("#6a6458")); seg(g, c, [xs, 0.5, z0], [xs, 0.5, z1], ol * 0.4, tint("#6a6458")); }
    for (let f = 0; f <= floors; f++) tw([xs, (h * f) / floors, z0], [xs, (h * f) / floors, z1]);
    for (let b = 0; b <= bays; b++) { const z = z0 + ((z1 - z0) * b) / bays; tw([xs, 0, z], [xs, h, z]); }
    for (let f = 0; f < floors; f++) for (let b = 0; b < bays; b++) {
      const za = z0 + ((z1 - z0) * b) / bays, zb = z0 + ((z1 - z0) * (b + 1)) / bays, ya = (h * f) / floors, yb = (h * (f + 1)) / floors, r = rnd(seed * 31 + f * 7 + b, 9);
      if (r < 0.28 && f > 0) { tw([xs, ya, za], [xs, yb, zb]); continue; }
      if (f === 0 && r > 0.62) { const d = poly(g, c, [[xs, 0, za + (zb - za) * 0.28], [xs, 0, zb - (zb - za) * 0.28], [xs, 2.3, zb - (zb - za) * 0.28], [xs, 2.3, za + (zb - za) * 0.28]]); if (d) { g.fillStyle = tint("#5a3420"); g.fill(); g.lineWidth = ol; g.strokeStyle = tint(INK); g.stroke(); } continue; }
      const wz0 = za + (zb - za) * 0.25, wz1 = zb - (zb - za) * 0.25, wy0 = ya + (yb - ya) * 0.3, wy1 = yb - (yb - ya) * 0.18;
      if (detail > 0.55) { const shc = ["#4e6a4a", "#6a4a2c", "#4a5a7a", "#8a3a2a"][Math.floor(rnd(seed, f * 3 + b) * 4)], sw = (wz1 - wz0) * 0.42;
        for (const [a0, a1] of [[wz0 - sw, wz0], [wz1, wz1 + sw]]) { const sh = poly(g, c, [[xs - side * 0.02, wy0, a0], [xs - side * 0.02, wy0, a1], [xs - side * 0.02, wy1, a1], [xs - side * 0.02, wy1, a0]]); if (sh) { g.fillStyle = tint(shc, side < 0 ? 0.1 : 0); g.fill(); g.lineWidth = ol * 0.7; g.strokeStyle = tint(INK); g.stroke(); for (let q = 1; q < 4; q++) seg(g, c, [xs - side * 0.03, wy0 + (wy1 - wy0) * q / 4, a0], [xs - side * 0.03, wy0 + (wy1 - wy0) * q / 4, a1], ol * 0.4, tint("#00000055")); } }
        if (r > 0.45 && f > 0) { const fb = poly(g, c, [[xs - side * 0.25, wy0 - 0.35, wz0], [xs - side * 0.25, wy0 - 0.35, wz1], [xs - side * 0.25, wy0, wz1], [xs - side * 0.25, wy0, wz0]]); if (fb) { g.fillStyle = tint("#6a4a2a"); g.fill(); for (let q = 0; q < 5; q++) { const fp = proj(c, [xs - side * 0.25, wy0 + 0.05, wz0 + (wz1 - wz0) * (q + 0.5) / 5]); if (fp) { g.fillStyle = q % 2 ? "#e0405a" : "#f0c040"; g.beginPath(); g.arc(fp[0], fp[1], Math.max(1, wpx(c, [xs, wy0, wz0], 0.16)), 0, Math.PI * 2); g.fill(); } } } } }
      const w = poly(g, c, [[xs, wy0, wz0], [xs, wy0, wz1], [xs, wy1, wz1], [xs, wy1, wz0]]);
      if (w) { g.fillStyle = tint(L === "sunset" ? "#5a3a2a" : "#2c3440"); g.fill(); g.lineWidth = ol * 0.8; g.strokeStyle = tint(pal.timber); g.stroke();
        seg(g, c, [xs, (wy0 + wy1) / 2, wz0], [xs, (wy0 + wy1) / 2, wz1], ol * 0.5, tint("#d8d0c0")); seg(g, c, [xs, wy0, (wz0 + wz1) / 2], [xs, wy1, (wz0 + wz1) / 2], ol * 0.5, tint("#d8d0c0"));
        if (L !== "day" && r > 0.7) { g.fillStyle = "rgba(255,190,90,0.55)"; g.fill(); } }
    }
    // end wall frame + door
    tw([x0, h / 2, z0], [x1, h / 2, z0]); tw([xm, 0, z0], [xm, h, z0]);
    face([[xm - 0.7, 0, z0 - 0.01], [xm + 0.7, 0, z0 - 0.01], [xm + 0.7, 2.3, z0 - 0.01], [xm - 0.7, 2.3, z0 - 0.01]], "#5a3a26", 0.2);
  }
  // roof
  const ov = 0.6, yr = h + rh;
  if (ridgeZ) {                     // ridge parallel to the street: two long slopes + a triangular gable toward the camera
    slope([x0 - ov, h - 0.3, z0 - ov], [x0 - ov, h - 0.3, z1 + ov], [xm, yr, z1 + ov], [xm, yr, z0 - ov], side < 0 ? 0 : pal.shade);
    slope([x1 + ov, h - 0.3, z0 - ov], [x1 + ov, h - 0.3, z1 + ov], [xm, yr, z1 + ov], [xm, yr, z0 - ov], side < 0 ? pal.shade : 0);
    face([[x0, h, z0], [x1, h, z0], [xm, yr - 0.4, z0]], pal.plaster, 0.12); if (detail > 0.2) { tw([x0, h, z0], [xm, yr - 0.4, z0]); tw([x1, h, z0], [xm, yr - 0.4, z0]); tw([xm, h, z0], [xm, yr - 0.4, z0]); }
    if (detail > 0.3) { const xe = side < 0 ? x0 - ov : x1 + ov;
      // a dormer on the street-side slope
      if (rnd(seed, 3) > 0.35) { const dz = z0 + (z1 - z0) * (0.3 + 0.4 * rnd(seed, 4)), dx = xe + (xm - xe) * 0.45, dy = h - 0.3 + rh * 0.45;
        face([[dx, dy, dz - 0.9], [dx, dy, dz + 0.9], [dx, dy + 1.6, dz + 0.9], [dx, dy + 1.6, dz - 0.9]], pal.plaster, 0.1);
        face([[dx - side * 0.3, dy + 1.6, dz - 1.2], [dx + side * 1.2, dy + 2.6, dz], [dx - side * 0.3, dy + 1.6, dz + 1.2]], pal.roof, 0.15); } }
  } else {                          // gable faces the street: slopes toward/away from the camera
    slope([x0 - ov, h - 0.3, z0 - ov], [x1 + ov, h - 0.3, z0 - ov], [x1 + ov, yr, zm], [x0 - ov, yr, zm], 0.05);
    face([[xs, h, z0], [xs, h, z1], [xs, yr - 0.4, zm]], pal.plaster, side < 0 ? pal.shade * 0.4 : 0); if (detail > 0.2) { tw([xs, h, z0], [xs, yr - 0.4, zm]); tw([xs, h, z1], [xs, yr - 0.4, zm]); tw([xs, h, zm], [xs, yr - 0.4, zm]); }
  }
  // chimney
  if (rnd(seed, 6) > 0.5 && detail > 0.15) { const chx = xm + (rnd(seed, 7) - 0.5) * (x1 - x0) * 0.4, chz = zm + (rnd(seed, 8) - 0.5) * (z1 - z0) * 0.5;
    face([[chx - 0.4, yr - 1.5, chz - 0.4], [chx + 0.4, yr - 1.5, chz - 0.4], [chx + 0.4, yr + 1.4, chz - 0.4], [chx - 0.4, yr + 1.4, chz - 0.4]], "#a86a4a", 0.1); }
};

// ------------------------------------------------------------------ the street set
export type StreetOpt = { gate?: number; throughGate?: (g: CanvasRenderingContext2D, c: Cam) => void; behindWall?: (g: CanvasRenderingContext2D, c: Cam) => void; light?: Light; t?: number; camX?: number; camY?: number; camZ?: number; pitch?: number; yaw?: number; zoom?: number; wallZ?: number; shadowAt?: number };
export const streetSet = (g: CanvasRenderingContext2D, W: number, H: number, o: StreetOpt = {}) => {
  const L = o.light ?? "day", t = o.t ?? 0, pal = PAL[L];
  const c: Cam = { x: o.camX ?? 0, y: o.camY ?? 26, z: o.camZ ?? -6, pitch: o.pitch ?? 0.17, yaw: o.yaw ?? 0, f: (o.zoom ?? 1) * W * 0.95, cx: W / 2, cy: H * 0.44 };
  const zW = o.wallZ ?? 520;
  const hz = proj(c, [0, 0, 6000]); const hy = hz ? hz[1] : H * 0.4;
  sky(g, W, hy + 40, hy, L, t);
  o.behindWall?.(g, c);
  wall(g, c, L, zW, 64);
  if (o.gate !== undefined && o.gate >= 0) gateBreach(g, c, L, zW, o.gate, t, o.throughGate);
  // ground under everything
  { const gr0 = g.createLinearGradient(0, hy, 0, H); gr0.addColorStop(0, mixc(pal.road, pal.haze, 0.6)); gr0.addColorStop(1, pal.road); g.fillStyle = gr0; g.fillRect(0, hy, W, H - hy); }
  const z0g = Math.max(2, c.z + 1.2); const gp = poly(g, c, [[-2000, 0, z0g], [2000, 0, z0g], [2000, 0, zW], [-2000, 0, zW]]); if (gp) { g.fillStyle = mixc(pal.roofD, pal.haze, 0.5); g.fill(); }
  // houses: distant carpet + the two street rows, sorted far → near
  const hs: House[] = [];
  for (let z = 30; z < zW - 20; z += 11) for (let x = -260; x <= 260; x += 12) {
    if (Math.abs(x) < 20) continue; const k = z * 97 + x * 13; if (rnd(k, 1) < 0.12) continue;
    const w = 7 + 4 * rnd(k, 2), d = 7 + 4 * rnd(k, 3), xx = x + (rnd(k, 4) - 0.5) * 3, zz = z + (rnd(k, 5) - 0.5) * 3;
    hs.push({ x0: xx - w / 2, x1: xx + w / 2, z0: zz, z1: zz + d, h: 6 + 3 * rnd(k, 6), rh: 4 + 2.5 * rnd(k, 7), ridgeZ: rnd(k, 8) > 0.5, seed: k });
  }
  for (const s of [-1, 1]) { let z = 4; let i = 0; while (z < zW - 20) { const len = 9 + 5 * rnd(i + (s > 0 ? 100 : 0), 1), k = i * 7 + (s > 0 ? 500 : 0); hs.push({ x0: s < 0 ? -17.5 : 7.5, x1: s < 0 ? -7.5 : 17.5, z0: z, z1: z + len, h: 7 + 3 * rnd(k, 2), rh: 5 + 2 * rnd(k, 3), ridgeZ: rnd(k, 4) > 0.3, seed: k }); z += len + 0.6; i++; } }
  // street + cobbles (drawn before the street rows so houses overlap it)
  const st = poly(g, c, [[-7.5, 0.01, z0g], [7.5, 0.01, z0g], [7.5, 0.01, zW], [-7.5, 0.01, zW]]);
  if (st) { const gr = g.createLinearGradient(0, H, 0, hy); gr.addColorStop(0, pal.road); gr.addColorStop(1, mixc(pal.road, pal.haze, 0.7)); g.fillStyle = gr; g.fill();
    for (let z = z0g; z < 160; z += z < 30 ? 0.6 : 1.4) seg(g, c, [-7.5, 0.02, z], [7.5, 0.02, z], Math.max(0.3, 1.4 - z / 120), mixc(pal.road, "#5a3a24", 0.25));
    for (let x = -7; x <= 7; x += 0.8) seg(g, c, [x, 0.02, z0g], [x, 0.02, 60], 0.5, mixc(pal.road, "#5a3a24", 0.18)); }
  hs.sort((a, b) => depth(c, [(b.x0 + b.x1) / 2, 0, (b.z0 + b.z1) / 2]) - depth(c, [(a.x0 + a.x1) / 2, 0, (a.z0 + a.z1) / 2]));
  for (const h of hs) { const d = depth(c, [(h.x0 + h.x1) / 2, 0, (h.z0 + h.z1) / 2]); house(g, c, L, h, Math.max(0, 1 - d / 260)); }
  // long cast shadows across the road (left houses, morning / evening sun)
  { g.save(); g.globalAlpha = L === "day" ? 0.18 : 0.28; g.fillStyle = "#2a1428"; for (let z = Math.max(4, z0g); z < 200; z += 14) { const s = poly(g, c, [[-7.5, 0.03, z], [-7.5 + 7, 0.03, z + 4], [-7.5 + 7, 0.03, z + 11], [-7.5, 0.03, z + 9]]); if (s) g.fill(); } g.restore(); }
  return c;
};
export { proj };
