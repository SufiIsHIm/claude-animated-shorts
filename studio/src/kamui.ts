// Kamui, from the owner's references:
//  • kamuiWarp: the current frame twists into a spiral centred on the Sharingan; everything smears into dark teal-grey
//    rings that rotate inward (things being absorbed / Obito phasing in or out).
//  • kamuiDimension: the endless realm of grey stone cubes / pillars of different heights under a black void,
//    drawn in true perspective so the camera can float through it.
type Ctx = CanvasRenderingContext2D;
type V = [number, number, number];
const rnd = (k: number, j = 0) => { const x = Math.sin(k * 127.1 + j * 311.7) * 43758.5453; return x - Math.floor(x); };
const offs: Record<string, OffscreenCanvas> = {};
const lay = (k: string, w: number, h: number) => { if (!offs[k] || offs[k].width !== w || offs[k].height !== h) offs[k] = new OffscreenCanvas(w, h); const c = offs[k]; const g = c.getContext("2d")! as unknown as Ctx; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); return { c, g }; };

/** twist the canvas into a Kamui spiral around (cx, cy). k 0..1 = strength (1 = fully absorbed), dir +1 absorb / -1 release */
export const kamuiWarp = (g: Ctx, cx: number, cy: number, radius: number, k: number, t: number, dir = 1) => {
  if (k <= 0) return; const W = g.canvas.width, H = g.canvas.height;
  const src = lay("kamuiSrc", W, H); src.g.drawImage(g.canvas, 0, 0);
  const out = lay("kamuiOut", W, H); out.g.drawImage(src.c, 0, 0);
  // concentric rings, each rotated more the closer it is to the centre (a polar swirl), slightly shrunk toward the eye
  const rings = 90;
  for (let i = rings; i >= 1; i--) { const r = (radius * i) / rings, u = 1 - i / rings, rot = dir * k * (u * u * 7 + t * 2 * u), sc = 1 - k * u * 0.35;
    out.g.save(); out.g.beginPath(); out.g.arc(cx, cy, r, 0, Math.PI * 2); out.g.clip(); out.g.translate(cx, cy); out.g.rotate(rot); out.g.scale(sc, sc); out.g.translate(-cx, -cy); out.g.drawImage(src.c, 0, 0); out.g.restore(); }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = `blur(${2 + 3 * k}px)`; g.drawImage(out.c, 0, 0); g.filter = "none";
  g.save(); g.beginPath(); g.arc(cx, cy, radius * 1.02, 0, Math.PI * 2); g.rect(W, 0, -W, H); g.clip("evenodd"); g.drawImage(src.c, 0, 0); g.restore();
  // dark teal-grey motion smear rings + the void at the centre
  g.globalCompositeOperation = "source-over";
  for (let i = 0; i < 26; i++) { const r = radius * (0.12 + 0.88 * rnd(i, 1)), a0 = rnd(i, 2) * Math.PI * 2 + dir * t * (3 + 4 * (1 - r / radius)), len = 0.6 + 1.6 * rnd(i, 3);
    g.beginPath(); g.arc(cx, cy, r, a0, a0 + len); g.lineWidth = 6 + 26 * rnd(i, 4); g.strokeStyle = `rgba(${40 + 30 * rnd(i, 5)},${60 + 30 * rnd(i, 6)},${66 + 30 * rnd(i, 7)},${0.25 + 0.4 * k})`; g.lineCap = "round"; g.stroke(); }
  const vg = g.createRadialGradient(cx, cy, 0, cx, cy, radius * 0.55 * k); vg.addColorStop(0, `rgba(6,10,12,${0.95 * k})`); vg.addColorStop(1, "rgba(20,32,36,0)"); g.fillStyle = vg; g.beginPath(); g.arc(cx, cy, radius * 0.6, 0, Math.PI * 2); g.fill();
  g.restore();
};

/** the Sharingan glow that accompanies Kamui (red bloom with the 3-tomoe pinwheel visible inside) */
export const kamuiEyeGlow = (g: Ctx, x: number, y: number, r: number, k: number) => {
  if (k <= 0) return; const gl = g.createRadialGradient(x, y, 0, x, y, r * 6); gl.addColorStop(0, `rgba(255,80,70,${0.9 * k})`); gl.addColorStop(0.25, `rgba(255,40,40,${0.45 * k})`); gl.addColorStop(1, "rgba(255,0,0,0)");
  g.save(); g.globalCompositeOperation = "lighter"; g.fillStyle = gl; g.beginPath(); g.arc(x, y, r * 6, 0, Math.PI * 2); g.fill(); g.restore();
};

// ---------------------------------------------------------------- the Kamui dimension
type Cam = { x: number; y: number; z: number; pitch: number; yaw: number; f: number; cx: number; cy: number };
const proj = (c: Cam, [x, y, z]: V): [number, number] | null => {
  let X = x - c.x, Y = y - c.y, Z = z - c.z; const cy = Math.cos(c.yaw), sy = Math.sin(c.yaw); [X, Z] = [X * cy - Z * sy, X * sy + Z * cy];
  const cp = Math.cos(c.pitch), sp = Math.sin(c.pitch); const zc = -Y * sp + Z * cp, yc = Y * cp + Z * sp; if (zc < 0.3) return null; return [c.cx + (c.f * X) / zc, c.cy - (c.f * yc) / zc];
};
const face = (g: Ctx, c: Cam, pts: V[], col: string, edge: string) => { const s = pts.map((p) => proj(c, p)); if (s.some((q) => !q)) return; g.beginPath(); s.forEach((q, i) => (i ? g.lineTo(q![0], q![1]) : g.moveTo(q![0], q![1]))); g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = 1; g.strokeStyle = edge; g.stroke(); };
const shade = (v: number, fog: number) => { const c = Math.round(v * (1 - fog) + 8 * fog); return `rgb(${c},${Math.round(c * 1.06)},${Math.round(c * 1.1)})`; };

export type KDOpt = { t?: number; camX?: number; camY?: number; camZ?: number; pitch?: number; yaw?: number; zoom?: number };
export const kamuiDimension = (g: Ctx, W: number, H: number, o: KDOpt = {}) => {
  const t = o.t ?? 0;
  const c: Cam = { x: o.camX ?? 0, y: o.camY ?? 22, z: o.camZ ?? -18, pitch: o.pitch ?? 0.5, yaw: o.yaw ?? 0, f: (o.zoom ?? 1) * W * 0.9, cx: W / 2, cy: H * 0.42 };
  // black void with a faint cold haze near the horizon
  g.fillStyle = "#020304"; g.fillRect(0, 0, W, H); const hz = g.createLinearGradient(0, H * 0.15, 0, H * 0.5); hz.addColorStop(0, "rgba(40,50,56,0)"); hz.addColorStop(1, "rgba(40,50,56,0.35)"); g.fillStyle = hz; g.fillRect(0, 0, W, H);
  // grid of blocks (size 4), heights vary; the central "landing" platform is large and flat
  const blocks: { x: number; z: number; h: number; w: number }[] = [];
  for (let i = -18; i <= 18; i++) for (let j = -6; j <= 34; j++) { const x = i * 4.2, z = j * 4.2; if (Math.abs(x) < 7 && z > 6 && z < 18) continue; const k = i * 97 + j * 31; blocks.push({ x: x + (rnd(k, 1) - 0.5) * 0.6, z: z + (rnd(k, 2) - 0.5) * 0.6, h: 0.5 + Math.pow(rnd(k, 3), 2) * 9 + (j > 18 ? rnd(k, 4) * 6 : 0), w: 3.6 + rnd(k, 5) * 0.5 }); }
  blocks.push({ x: 0, z: 12, h: 1.2, w: 13 });
  blocks.sort((a, b) => Math.hypot(b.x - c.x, b.z - c.z) - Math.hypot(a.x - c.x, a.z - c.z));
  for (const b of blocks) { const d = Math.hypot(b.x - c.x, b.z - c.z), fog = Math.min(0.92, d / 120), w = b.w / 2;
    const x0 = b.x - w, x1 = b.x + w, z0 = b.z - w, z1 = b.z + w, y = b.h;
    // visible side faces (toward the camera), then the lit top
    if (c.z < z0) face(g, c, [[x0, 0, z0], [x1, 0, z0], [x1, y, z0], [x0, y, z0]], shade(70, fog), shade(40, fog));
    if (c.x < x0) face(g, c, [[x0, 0, z0], [x0, 0, z1], [x0, y, z1], [x0, y, z0]], shade(52, fog), shade(34, fog));
    if (c.x > x1) face(g, c, [[x1, 0, z0], [x1, 0, z1], [x1, y, z1], [x1, y, z0]], shade(52, fog), shade(34, fog));
    face(g, c, [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], shade(b.w > 10 ? 150 : 112 + 20 * rnd(Math.round(b.x * 7 + b.z), 9), fog), shade(80, fog)); }
  // drifting dust motes
  g.fillStyle = "rgba(200,220,230,0.35)"; for (let k = 0; k < 40; k++) { const x = (rnd(k, 11) * W + t * 6 * (k % 3)) % W, y = (rnd(k, 12) * H * 0.8 + Math.sin(t + k) * 10); g.fillRect(x, y, 2, 2); }
  return c;
};
export { proj as kamuiProj };
