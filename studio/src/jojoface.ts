// Araki-style (JoJo) faces: almond eyes with heavy upper lids + lashes + coloured iris, thick angled brows,
// sharp nose with shadowed tip, full two-tone lips, hatching on cheeks/under eyes, angular head with a defined jaw.
// Expressions are numeric (same FP as chibi.ts) so they blend smoothly; extra JoJo presets added here.
import { FP, CHIBI } from "./chibi";

const F = (o: Partial<FP>): FP => ({ ...CHIBI.neutral, blush: 0, smile: 0, ...o });
export const JOJO: Record<string, FP> = {
  neutral: F({ open: 0.85 }),
  cool: F({ open: 0.6, smile: 0.15 }),
  smug: F({ open: 0.55, smile: 0.7, brow: -0.2, lookX: 0.4 }),
  smirk: F({ open: 0.6, smile: 0.9, mouthOpen: 0.2, brow: -0.1 }),
  intense: F({ open: 0.95, pupil: 0.8, brow: -0.8, browY: -0.2 }),
  menacing: F({ open: 0.7, pupil: 0.75, brow: -1, browY: -0.4, smile: 0.4 }),
  shock: F({ open: 1.25, pupil: 0.45, brow: 0.8, browY: 0.8, mouthOpen: 0.85, smile: -0.2 }),
  fear: F({ open: 1.15, pupil: 0.5, brow: 1, browY: 0.5, mouthOpen: 0.45, teeth: 0, wavy: 0, sweat: 1, smile: -0.5 }),
  rage: F({ open: 1.0, pupil: 0.55, brow: -1, browY: -0.4, mouthOpen: 0.7, teeth: 1, smile: -0.3 }),
  disgust: F({ open: 0.55, brow: -0.6, smile: -0.6, lookX: -0.4 }),
  grin: F({ open: 0.5, happy: 0.0, smile: 1, mouthOpen: 0.6, mouthW: 1.3, brow: -0.2 }),
  laugh: F({ happy: 1, open: 0, smile: 1, mouthOpen: 0.95, mouthW: 1.35, brow: 0.2 }),
  worried: F({ open: 0.9, brow: 1, browY: 0.3, smile: -0.4, sweat: 1 }),
  talk: F({ open: 0.85, mouthOpen: 0.45, smile: 0.2 }),
  blink: F({ open: 0 }),
  roar: F({ open: 1.3, pupil: 0.45, brow: -1, browY: -0.3, mouthOpen: 1.6, mouthW: 1.9, smile: -0.1, teeth: 0 }),
};

type Pen = { g: CanvasRenderingContext2D };
const INK = "#1e1418";
export type JOpt = { iris?: string; lip?: string; lipD?: string; skinD?: string; reptile?: number; fangs?: number; goldTeeth?: boolean; lash?: number };

const smoothC = (pts: [number, number][], n = 8): [number, number][] => { const out: [number, number][] = []; const m = pts.length;
  for (let i = 0; i < m; i++) { const p0 = pts[(i - 1 + m) % m], p1 = pts[i], p2 = pts[(i + 1) % m], p3 = pts[(i + 2) % m];
    for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; out.push([0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3), 0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]); } }
  return out; };
/** angular JoJo head outline: tall cranium, cheekbones, tapering jaw to a defined chin */
export const jojoHeadPts = (cx: number, hc: number, R: number): [number, number][] =>
  smoothC(([[-1, -0.15], [-0.97, -0.62], [-0.7, -1.0], [0, -1.12], [0.7, -1.0], [0.97, -0.62], [1, -0.15], [0.95, 0.38], [0.72, 0.8], [0.32, 1.08], [0, 1.15], [-0.32, 1.08], [-0.72, 0.8], [-0.95, 0.38]] as [number, number][])
    .map(([x, y]) => [cx + x * R, hc + y * R] as [number, number]), 6);

const path = (g: CanvasRenderingContext2D, pts: [number, number][], close = false) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (close) g.closePath(); };
const quad = (g: CanvasRenderingContext2D, a: [number, number], c: [number, number], b: [number, number]) => { g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(c[0], c[1], b[0], b[1]); };

/** draw the face features on a head centred at (cx, hc) with half-width R */
export const jojoFace = (p: Pen, cx: number, hc: number, R: number, f: FP, o: JOpt = {}) => {
  const g = p.g, u = R / 50, lx = f.lookX * 3 * u, ly = f.lookY * 2 * u;
  const ey = hc + 2 * u, ex = 19 * u, iris = o.iris ?? "#4a7ab0", lip = o.lip ?? "#c87a70", lipD = o.lipD ?? shadeHex(lip, 0.7), skinD = o.skinD ?? "rgba(120,60,50,0.32)";
  g.save(); g.lineCap = "round"; g.lineJoin = "round";
  // --- hatching: under-eye shadow, cheek lines, cheekbones (stronger when menacing/intense)
  const intensity = Math.max(0, -f.brow) * 0.8 + 0.4;
  g.strokeStyle = skinD; g.lineWidth = 1.3 * u;
  for (const s of [-1, 1]) {
    for (let k = 0; k < 4; k++) { const x = cx + s * (ex + (k - 1.5) * 3.2 * u); quad(g, [x - 1 * u, ey + 7 * u], [x, ey + 9 * u], [x + 1.5 * u, ey + 11 * u + intensity * 2 * u]); g.stroke(); }
    quad(g, [cx + s * 34 * u, ey + 8 * u], [cx + s * 33 * u, ey + 18 * u], [cx + s * 26 * u, ey + 28 * u]); g.stroke();                   // cheekbone
    for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(cx + s * (30 - k * 3) * u, ey + (14 + k * 4) * u); g.lineTo(cx + s * (27 - k * 3) * u, ey + (19 + k * 4) * u); g.stroke(); }
  }
  // --- eyes
  for (const s of [-1, 1]) {
    const x = cx + s * ex, ox = x + s * 11 * u, ix = x - s * 9 * u;               // outer / inner corners
    const happy = Math.max(f.happy, s > 0 ? f.wink : 0);
    let op = Math.max(0, f.open) * (1 - happy);
    const angry = Math.max(0, -f.brow), sad = Math.max(0, f.brow);
    const upY = ey - (7.5 * op + 1) * u, loY = ey + 3.6 * u;
    const upInner = upY + angry * 3 * u * op - sad * 1.5 * u, upOuter = upY - sad * 1.5 * u + angry * 0.5 * u;
    if (f.ko > 0.5) { g.strokeStyle = INK; g.lineWidth = 3.2 * u; g.beginPath(); g.moveTo(x - 7 * u, ey - 6 * u); g.lineTo(x + 7 * u, ey + 6 * u); g.moveTo(x + 7 * u, ey - 6 * u); g.lineTo(x - 7 * u, ey + 6 * u); g.stroke(); continue; }
    if (op > 0.06) {
      const eyePath = () => { g.beginPath(); g.moveTo(ix, ey); g.bezierCurveTo(ix + s * 3 * u, upInner, ox - s * 5 * u, upOuter, ox, ey - 0.5 * u); g.bezierCurveTo(ox - s * 4 * u, loY + 0.5 * u, ix + s * 4 * u, loY, ix, ey); g.closePath(); };
      eyePath(); g.fillStyle = "#fbf8f2"; g.fill();
      g.save(); eyePath(); g.clip();
      const ir = 5.4 * u * (0.55 + 0.45 * f.pupil), icx = x + lx + s * 0.5 * u, icy = ey - 1.2 * u + ly;
      if ((o.reptile ?? 0) > 0.05) {
        const gr = g.createRadialGradient(icx, icy, 0, icx, icy, ir * 1.3); gr.addColorStop(0, "#ffe04a"); gr.addColorStop(1, "#d8741a"); g.fillStyle = gr; g.beginPath(); g.arc(icx, icy, ir * 1.25, 0, Math.PI * 2); g.fill();
        g.fillStyle = INK; g.beginPath(); g.ellipse(icx, icy, ir * (0.45 - 0.33 * o.reptile!), ir * 1.2, 0, 0, Math.PI * 2); g.fill();
      } else {
        const gr = g.createRadialGradient(icx, icy - ir * 0.3, 0, icx, icy, ir); gr.addColorStop(0, shadeHex(iris, 1.35)); gr.addColorStop(1, shadeHex(iris, 0.7));
        g.fillStyle = gr; g.beginPath(); g.arc(icx, icy, ir, 0, Math.PI * 2); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.2 * u; g.stroke();
        g.fillStyle = INK; g.beginPath(); g.arc(icx, icy, ir * 0.42, 0, Math.PI * 2); g.fill();
      }
      g.fillStyle = "rgba(60,40,50,0.25)"; g.fillRect(x - 14 * u, upInner - 2 * u, 28 * u, 3 * u);         // lid shadow on the eyeball
      g.fillStyle = "#ffffff"; g.beginPath(); g.arc(icx - 1.8 * u, icy - 1.8 * u, 1.3 * u, 0, Math.PI * 2); g.fill();
      g.restore();
      // heavy upper lid + outer lash flick, thin lower lid, double-lid crease
      g.strokeStyle = INK; g.lineWidth = 3.2 * u;
      g.beginPath(); g.moveTo(ix, ey); g.bezierCurveTo(ix + s * 3 * u, upInner, ox - s * 5 * u, upOuter, ox, ey - 0.5 * u); g.lineTo(ox + s * 3 * u * (o.lash ?? 1), ey - 2.5 * u); g.stroke();
      g.lineWidth = 1.4 * u; g.beginPath(); g.moveTo(ix + s * 2 * u, ey + 1 * u); g.bezierCurveTo(ix + s * 5 * u, loY + 0.8 * u, ox - s * 4 * u, loY + 0.8 * u, ox - s * 0.5 * u, ey + 0.5 * u); g.stroke();
      g.lineWidth = 1.1 * u; quad(g, [ix + s * 2 * u, upInner - 2.5 * u], [x, upY - 4 * u], [ox - s * 1 * u, upOuter - 1.5 * u]); g.stroke();
      if (f.pupil < 0.6) { g.lineWidth = 1 * u; for (const k of [-1, 0, 1]) { g.beginPath(); g.moveTo(x + k * 4 * u, loY + 2.5 * u); g.lineTo(x + k * 4.5 * u, loY + 4.5 * u); g.stroke(); } } // shock tension lines
    } else if (happy > 0.3) { g.strokeStyle = INK; g.lineWidth = 3 * u; quad(g, [ix, ey], [x, ey - 5 * u], [ox, ey]); g.stroke(); g.lineWidth = 1.2 * u; quad(g, [ix + s * 2 * u, ey + 2 * u], [x, ey + 3.5 * u], [ox - s * 2 * u, ey + 2 * u]); g.stroke(); }
    else { g.strokeStyle = INK; g.lineWidth = 3 * u; quad(g, [ix, ey], [x, ey + 2 * u], [ox, ey - 0.5 * u]); g.stroke(); g.lineWidth = 1 * u; quad(g, [ix + s * 2 * u, ey - 2 * u], [x, ey - 3 * u], [ox - s * 1 * u, ey - 2.5 * u]); g.stroke(); }
    // thick tapered brow
    const by = ey - (11 + 3 * f.browY) * u, bi: [number, number] = [x - s * 9 * u, by + angry * 4 * u - sad * 3 * u], bo: [number, number] = [x + s * 12 * u, by - 1.5 * u + sad * 2 * u - angry * 1 * u];
    g.fillStyle = INK; g.beginPath(); g.moveTo(bi[0], bi[1] - 2.2 * u); g.quadraticCurveTo(x, by - 4 * u - angry * u, bo[0], bo[1]); g.quadraticCurveTo(x, by - 0.5 * u - angry * u, bi[0], bi[1] + 1.6 * u); g.closePath(); g.fill();
    if (angry > 0.4) { g.strokeStyle = skinD; g.lineWidth = 1.2 * u; g.beginPath(); g.moveTo(cx + s * 3 * u, by - 1 * u); g.lineTo(cx + s * 1.5 * u, by - 6 * u); g.stroke(); }  // brow furrow
  }
  // --- nose: bridge line + shadowed tip + nostril
  g.strokeStyle = INK; g.lineWidth = 1.6 * u;
  quad(g, [cx + 3 * u, ey - 4 * u], [cx + 5 * u, ey + 9 * u], [cx + 2.5 * u, ey + 15 * u]); g.stroke();
  g.fillStyle = skinD; g.beginPath(); g.moveTo(cx - 5 * u, ey + 17 * u); g.lineTo(cx + 2.5 * u, ey + 14 * u); g.lineTo(cx + 5 * u, ey + 17.5 * u); g.closePath(); g.fill();
  g.lineWidth = 1.8 * u; quad(g, [cx - 5 * u, ey + 17 * u], [cx, ey + 18.5 * u], [cx + 5 * u, ey + 17 * u]); g.stroke();
  // --- mouth / lips
  const mx = cx + lx * 0.4, my = ey + 27 * u, w = 9.5 * u * f.mouthW, oh = 11 * u * f.mouthOpen, sm = f.smile * 3 * u;
  if (oh < 1.2 * u) {
    // closed lips: M-shaped upper lip, full lower lip, highlight; corners move with smile
    g.fillStyle = shadeHex(lip, 0.85); g.strokeStyle = INK; g.lineWidth = 1.6 * u;
    g.beginPath(); g.moveTo(mx - w, my - sm * 0.5); g.quadraticCurveTo(mx - w * 0.5, my - 4 * u, mx, my - 2.2 * u); g.quadraticCurveTo(mx + w * 0.5, my - 4 * u, mx + w, my - sm * 0.5 - (f.smile > 0.6 ? 2 * u : 0)); g.quadraticCurveTo(mx, my + 1 * u, mx - w, my - sm * 0.5); g.fill(); g.stroke();
    g.fillStyle = lip; g.beginPath(); g.moveTo(mx - w * 0.92, my - sm * 0.45); g.quadraticCurveTo(mx, my + 1 * u, mx + w * 0.92, my - sm * 0.45 - (f.smile > 0.6 ? 2 * u : 0)); g.quadraticCurveTo(mx, my + 7 * u - sm * 0.3, mx - w * 0.92, my - sm * 0.45); g.fill();
    g.strokeStyle = INK; g.lineWidth = 2.4 * u; g.beginPath(); g.moveTo(mx - w, my - sm * 0.5); g.quadraticCurveTo(mx, my + 1.5 * u - sm * 0.4, mx + w, my - sm * 0.5 - (f.smile > 0.6 ? 2 * u : 0)); g.stroke();
    g.lineWidth = 1.2 * u; quad(g, [mx - w * 0.55, my + 6 * u - sm * 0.3], [mx, my + 7.5 * u - sm * 0.3], [mx + w * 0.55, my + 6 * u - sm * 0.3]); g.stroke();
    g.fillStyle = "rgba(255,255,255,0.55)"; g.beginPath(); g.ellipse(mx - w * 0.25, my + 3.5 * u, w * 0.22, 0.9 * u, 0, 0, Math.PI * 2); g.fill();
  } else {
    const mouth = () => { g.beginPath(); g.moveTo(mx - w, my - 1 * u); g.quadraticCurveTo(mx, my - 3 * u - sm * 0.3, mx + w, my - 1 * u); g.quadraticCurveTo(mx + w * 0.8, my + oh, mx, my + oh + 1 * u); g.quadraticCurveTo(mx - w * 0.8, my + oh, mx - w, my - 1 * u); g.closePath(); };
    mouth(); g.fillStyle = "#5a1a22"; g.fill();
    g.save(); mouth(); g.clip();
    g.fillStyle = o.goldTeeth ? "#f0c034" : "#fbf8f0"; g.fillRect(mx - w, my - 4 * u, 2 * w, (f.teeth > 0.5 ? oh + 4 * u : 5 * u));
    g.strokeStyle = o.goldTeeth ? "#a87818" : "rgba(60,40,40,0.6)"; g.lineWidth = 0.9 * u; for (let k = -4; k <= 4; k++) { g.beginPath(); g.moveTo(mx + k * w / 4.5, my - 4 * u); g.lineTo(mx + k * w / 4.5, my + 1 * u); g.stroke(); }
    if (f.teeth > 0.5) { g.beginPath(); g.moveTo(mx - w, my + oh * 0.5); g.lineTo(mx + w, my + oh * 0.5); g.stroke(); }
    if ((o.fangs ?? 0) > 0.05) { g.fillStyle = "#fffef4"; g.strokeStyle = INK; g.lineWidth = 1 * u; for (let k = -3; k <= 3; k++) { const fx = mx + k * w / 3.4, fl = 6 * u * o.fangs!; g.beginPath(); g.moveTo(fx - w / 9, my - 1 * u); g.lineTo(fx, my - 1 * u + fl); g.lineTo(fx + w / 9, my - 1 * u); g.fill(); g.stroke(); g.beginPath(); g.moveTo(fx - w / 10, my + oh + 1 * u); g.lineTo(fx + w / 20, my + oh + 1 * u - fl * 0.8); g.lineTo(fx + w / 8, my + oh + 1 * u); g.fill(); g.stroke(); } }
    g.restore();
    mouth(); g.strokeStyle = lip; g.lineWidth = 3.2 * u; g.stroke(); g.strokeStyle = INK; g.lineWidth = 1.5 * u; g.stroke();
  }
  // chin dimple line
  g.strokeStyle = skinD; g.lineWidth = 1.2 * u; quad(g, [cx - 4 * u, my + 14 * u], [cx, my + 15.5 * u], [cx + 4 * u, my + 14 * u]); g.stroke();
  if (f.sweat > 0.05) { g.globalAlpha = f.sweat; const sx = cx + 36 * u, sy = hc - 16 * u; g.fillStyle = "#bfe6ff"; g.strokeStyle = INK; g.lineWidth = 1.6 * u; g.beginPath(); g.moveTo(sx, sy - 8 * u); g.quadraticCurveTo(sx + 6 * u, sy + 2 * u, sx, sy + 4 * u); g.quadraticCurveTo(sx - 6 * u, sy + 2 * u, sx, sy - 8 * u); g.fill(); g.stroke(); g.globalAlpha = 1; }
  g.restore();
};

function shadeHex(c: string, k: number) {
  const n = parseInt(c.slice(1), 16), f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, "0");
  return `#${f((n >> 16) & 255)}${f((n >> 8) & 255)}${f(n & 255)}`;
}

/** blend JoJo expressions over time (same as chibi faceTL) */
export const jojoTL = (T: number, keys: [number, string][], dur = 0.16, seed = 0): FP => {
  let i = 0; for (let k = 0; k < keys.length; k++) if (keys[k][0] <= T) i = k;
  const cur = JOJO[keys[i][1]] ?? JOJO.neutral, prev = i > 0 ? JOJO[keys[i - 1][1]] ?? JOJO.neutral : cur;
  let k = Math.min(1, Math.max(0, (T - keys[i][0]) / dur)); k = k * k * (3 - 2 * k);
  const o = {} as FP; for (const key of Object.keys(cur) as (keyof FP)[]) o[key] = prev[key] + (cur[key] - prev[key]) * k;
  const ph = (T + seed * 1.37) % 3.4, b = ph < 0.2 ? Math.sin((ph / 0.2) * Math.PI) : 0;
  if (o.open > 0.3 && o.ko < 0.5) o.open *= 1 - b;
  o.lookX += 0.15 * Math.sin(T * 0.9 + seed); o.lookY += 0.1 * Math.sin(T * 0.7 + seed * 2);
  return o;
};
