// Pure (mindless) titans, from the owner's references: one body generator with builds (slender / muscular / chubby / tiny)
// and a walk cycle, plus distinct heads: the Smiling Titan, the stubbly grinning man, the grey-haired old man,
// the bug-eyed tiny one, and a plain tall walker. Local space: feet at y = 0, a standard titan is ~900 units tall.
import { smoothC } from "./chars";

type P = [number, number];
const INK = "#2a1410";
const S = { skin: "#dc9e86", skinS: "#ac6c5a", skinL: "#f0bca4", line: "#8a4a3c", mouth: "#4a1416", tooth: "#f6eedc", gum: "#a8343e" };
const sm = (pts: P[], n = 6) => smoothC(pts, n);
const path = (g: CanvasRenderingContext2D, pts: P[], close = true) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (close) g.closePath(); };
const fill = (g: CanvasRenderingContext2D, pts: P[], col: string, ow = 3, sh: [P[], string][] = []) => {
  path(g, pts); g.fillStyle = col; g.fill();
  if (sh.length) { g.save(); path(g, pts); g.clip(); for (const [s, c] of sh) { path(g, s); g.fillStyle = c; g.fill(); } g.restore(); }
  if (ow) { path(g, pts); g.lineJoin = "round"; g.lineWidth = ow; g.strokeStyle = INK; g.stroke(); }
};
const curve = (a: P, c: P, b: P, n = 10): P[] => { const o: P[] = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; o.push([u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]); } return o; };
const taper = (g: CanvasRenderingContext2D, pts: P[], w: number, col = INK) => {
  const n = pts.length, Lp: P[] = [], Rp: P[] = [];
  pts.forEach(([x, y], i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, ww = w * Math.sin(Math.PI * (0.08 + 0.84 * i / (n - 1))) / 2;
    Lp.push([x - (dy / l) * ww, y + (dx / l) * ww]); Rp.push([x + (dy / l) * ww, y - (dx / l) * ww]); });
  path(g, [...Lp, ...Rp.reverse()]); g.fillStyle = col; g.fill();
};
const mx = (pts: P[]): P[] => pts.map(([x, y]) => [-x, y] as P);
/** one continuous limb contour through 3 joints. prof = [t (0..2 along the two bones), width] pairs; cel shadow on the +normal side */
const limb2 = (g: CanvasRenderingContext2D, j0: P, j1: P, j2: P, base: number, prof: [number, number][], shadeSide = 1) => {
  const at = (t: number): P => (t <= 1 ? [j0[0] + (j1[0] - j0[0]) * t, j0[1] + (j1[1] - j0[1]) * t] : [j1[0] + (j2[0] - j1[0]) * (t - 1), j1[1] + (j2[1] - j1[1]) * (t - 1)]);
  const dir = (t: number): P => { const a2 = t <= 1 ? j0 : j1, b2 = t <= 1 ? j1 : j2; const dx = b2[0] - a2[0], dy = b2[1] - a2[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };
  const wAt = (t: number) => { for (let i = 0; i < prof.length - 1; i++) if (t <= prof[i + 1][0]) { const u = (t - prof[i][0]) / (prof[i + 1][0] - prof[i][0]); const e = u * u * (3 - 2 * u); return prof[i][1] + (prof[i + 1][1] - prof[i][1]) * e; } return prof[prof.length - 1][1]; };
  const Lp: P[] = [], Rp: P[] = [];
  for (let i = 0; i <= 32; i++) { const t = (i / 32) * 2; let [dx, dy] = dir(t);
    if (Math.abs(t - 1) < 0.25) { const d0 = dir(0.5), d1 = dir(1.5), u = (t - 0.75) / 0.5; dx = d0[0] * (1 - u) + d1[0] * u; dy = d0[1] * (1 - u) + d1[1] * u; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l; }
    const p = at(t), w = (wAt(t) * base) / 2; Lp.push([p[0] - dy * w, p[1] + dx * w]); Rp.push([p[0] + dy * w, p[1] - dx * w]); }
  const e = at(2), d2 = dir(2), cap: P[] = []; const we = (wAt(2) * base) / 2; for (let i = 1; i < 6; i++) { const q = Math.PI * (i / 6); cap.push([e[0] + d2[1] * Math.cos(q) * we + d2[0] * Math.sin(q) * we * 0.5, e[1] - d2[0] * Math.cos(q) * we + d2[1] * Math.sin(q) * we * 0.5]); }
  const out = sm([...Lp, ...cap.reverse(), ...Rp.reverse()], 2);
  const sideP = shadeSide > 0 ? Rp.slice().reverse() : Lp.slice(); const inner = sideP.map((p, i) => { const q = at((i / 32) * 2); return [p[0] + (q[0] - p[0]) * 0.55, p[1] + (q[1] - p[1]) * 0.55] as P; });
  fill(g, out, S.skin, 3, [[[...sideP, ...inner.reverse()], S.skinS]]);
  // knee / elbow crease
  const k = at(1), dk = dir(1.1); taper(g, [[k[0] - dk[1] * base * 0.16, k[1] + dk[0] * base * 0.16 + base * 0.05], [k[0], k[1] + base * 0.1], [k[0] + dk[1] * base * 0.16, k[1] - dk[0] * base * 0.16 + base * 0.05]], 2.4, S.line);
};
const LEG: [number, number][] = [[0, 1.0], [0.35, 0.92], [0.85, 0.6], [1.0, 0.56], [1.25, 0.64], [1.45, 0.6], [1.85, 0.36], [2, 0.36]];
const ARM: [number, number][] = [[0, 1.0], [0.4, 0.9], [0.9, 0.66], [1.0, 0.62], [1.25, 0.74], [1.8, 0.5], [2, 0.48]];

export type Kind = "smile" | "bearded" | "old" | "bugeye" | "tall";
type Build = { sh: number; waist: number; hip: number; limb: number; height: number; belly: number; head: number };
const BUILD: Record<Kind, Build> = {
  smile: { sh: 104, waist: 62, hip: 78, limb: 0.9, height: 1, belly: 0, head: 1 },
  bearded: { sh: 140, waist: 84, hip: 92, limb: 1.12, height: 0.95, belly: 0, head: 1 },
  old: { sh: 120, waist: 112, hip: 100, limb: 1.1, height: 0.72, belly: 1, head: 1.05 },
  bugeye: { sh: 70, waist: 78, hip: 74, limb: 0.8, height: 0.5, belly: 0.6, head: 2.4 },
  tall: { sh: 112, waist: 66, hip: 80, limb: 0.95, height: 1.18, belly: 0, head: 0.85 },
};

export type PureOpt = { T?: number; walk?: number; reach?: number; grin?: number; lookUp?: number; face?: 1 | -1; hurt?: number; back?: boolean; wound?: number; slump?: number };
/** a pure titan with feet at (x, y), scale s */
export const drawPure = (g: CanvasRenderingContext2D, kind: Kind, x: number, y: number, s: number, o: PureOpt = {}) => {
  const B = BUILD[kind], T = o.T ?? 0, w = o.walk ?? 0, ph = T * 3.2, reach = o.reach ?? 0;
  const H = 900 * B.height, bob = -Math.abs(Math.sin(ph)) * 12 * w;
  const hip = -H * 0.47 + bob, chest = -H * 0.8 + bob, neck = -H * 0.84 + bob;
  g.save(); g.translate(x, y); g.scale(s * (o.face ?? 1), s); g.lineJoin = "round"; g.lineCap = "round";
  // legs (walk: alternate stride, bend the trailing knee)
  const leg = (sd: number, phase: number) => { const st = Math.sin(phase) * 70 * w, lift = Math.max(0, Math.cos(phase)) * 40 * w;
    const hipJ: P = [sd * B.hip * 0.5, hip + 10], knee: P = [sd * B.hip * 0.55 + st * 0.5, hip + (0 - hip) * 0.5 - lift * 0.3], foot: P = [sd * B.hip * 0.5 + st, -lift];
    limb2(g, hipJ, knee, foot, B.hip * 1.05 * B.limb, LEG, sd);
    fill(g, sm([[foot[0] - 34 * B.limb, foot[1] - 14], [foot[0] + 30 * B.limb, foot[1] - 16], [foot[0] + 44 * B.limb, foot[1] + 4], [foot[0] - 36 * B.limb, foot[1] + 4]], 3), S.skin, 3, [[[[foot[0], foot[1] - 20], [foot[0] + 50, foot[1] - 20], [foot[0] + 50, foot[1] + 6], [foot[0], foot[1] + 6]], S.skinS]]);
    taper(g, curve([knee[0] - 16, knee[1] - 4], [knee[0], knee[1] + 8], [knee[0] + 16, knee[1] - 4], 6), 3, S.line); };
  // arms (swing opposite to legs; reach lifts them forward/up)
  const arm = (sd: number, phase: number) => { const sw = Math.sin(phase) * 40 * w, up = reach;
    const shJ: P = [sd * B.sh * 0.86, chest + 20], el: P = [sd * (B.sh * 1.12 + 40 * up) + sw * 0.4, chest + (H * 0.19) * (1 - up * 0.9)], hand: P = [sd * (B.sh * 1.02 + 70 * up) + sw * 1.2, chest + (H * 0.36) * (1 - up * 1.3)];
    limb2(g, shJ, el, hand, B.sh * 0.58 * B.limb, ARM, sd);
    fill(g, sm([[shJ[0] - sd * B.sh * 0.3, shJ[1] - 30], [shJ[0] + sd * B.sh * 0.18, shJ[1] - 28], [shJ[0] + sd * B.sh * 0.34, shJ[1] + 30], [shJ[0] + sd * B.sh * 0.12, shJ[1] + 70], [shJ[0] - sd * B.sh * 0.2, shJ[1] + 40]], 3), S.skin, 3, [[sd > 0 ? sm([[shJ[0] + 4, shJ[1] - 28], [shJ[0] + B.sh * 0.34, shJ[1] + 30], [shJ[0] + B.sh * 0.12, shJ[1] + 70]], 2) : mx(sm([[-shJ[0] + 4, shJ[1] - 28], [-shJ[0] + B.sh * 0.34, shJ[1] + 30], [-shJ[0] + B.sh * 0.12, shJ[1] + 70]], 2)), S.skinS]]);
    const hs = 1 + up * 0.5; g.save(); g.translate(hand[0], hand[1]); g.scale(hs, hs);
    fill(g, sm([[-26, -8], [26, -8], [30, 30], [16, 52], [-16, 52], [-30, 30]], 3), S.skin, 3, [[[[4, -8], [34, -8], [34, 54], [4, 54]], S.skinS]]);
    for (const k of [-1.5, -0.5, 0.5, 1.5]) taper(g, [[k * 12, 26], [k * 13, 40], [k * 12, 52]], 3, S.line);
    g.restore(); };
  arm(-1, ph + Math.PI); leg(-1, ph + Math.PI); leg(1, ph);
  // torso
  const bl = B.belly * 40;
  const torso: P[] = sm([[-B.sh * 0.5, neck + 6], [B.sh * 0.5, neck + 6], [B.sh, chest + 10], [B.sh * 0.95, chest + 90], [B.waist + bl, hip - 120], [B.waist + bl * 1.2, hip - 50], [B.hip, hip + 10], [B.hip * 0.6, hip + 60], [0, hip + 70], [-B.hip * 0.6, hip + 60], [-B.hip, hip + 10], [-B.waist - bl * 1.2, hip - 50], [-B.waist - bl, hip - 120], [-B.sh * 0.95, chest + 90], [-B.sh, chest + 10]], 6);
  fill(g, torso, S.skin, 3.2, [[sm([[B.sh * 0.3, neck + 10], [B.sh, chest + 10], [B.sh * 0.95, chest + 90], [B.waist + bl, hip - 120], [B.hip, hip + 10], [B.hip * 0.5, hip + 60], [B.waist * 0.6, hip - 80], [B.sh * 0.6, chest + 80]], 4), S.skinS], [sm([[-B.sh * 0.7, chest + 20], [-B.sh * 0.3, chest + 16], [-B.sh * 0.35, chest + 70], [-B.sh * 0.75, chest + 76]], 3), S.skinL]]);
  if (o.back) {
    // back anatomy: spine groove, shoulder blades, lats, lower-back dimples, glute split
    taper(g, curve([0, neck + 30], [3, chest + 140], [0, hip + 10]), 3.4, S.line);
    for (const sd of [-1, 1]) { const M = (p: P[]) => (sd < 0 ? mx(p) : p);
      taper(g, M(curve([B.sh * 0.2, chest + 30], [B.sh * 0.62, chest + 20], [B.sh * 0.55, chest + 120])), 3.2, S.line);
      taper(g, M(curve([B.sh * 0.55, chest + 120], [B.sh * 0.35, chest + 140], [B.sh * 0.18, chest + 110])), 2.6, S.line);
      taper(g, M(curve([B.sh * 0.9, chest + 40], [B.waist * 1.1, chest + 160], [B.waist * 0.8, hip - 90])), 2.6, S.line);
      g.fillStyle = S.line; g.beginPath(); g.ellipse(sd * 22, hip - 30, 5, 4, 0, 0, Math.PI * 2); g.fill();
      taper(g, M(curve([10, hip + 66], [B.hip * 0.5, hip + 76], [B.hip * 0.86, hip + 30])), 3, S.line); }
    taper(g, curve([0, hip + 10], [2, hip + 40], [0, hip + 70]), 3, S.line);
  } else {
  // anatomy lines: clavicles, pecs, sternum, belly / ribs, hip creases
  for (const sd of [-1, 1]) { const M = (p: P[]) => (sd < 0 ? mx(p) : p);
    taper(g, M(curve([10, neck + 26], [B.sh * 0.4, neck + 18], [B.sh * 0.8, chest + 12])), 3, S.line);
    taper(g, M(curve([8, chest + 92], [B.sh * 0.5, chest + 110 + bl * 0.3], [B.sh * 0.86, chest + 70])), 3.4, S.line);
    if (kind === "bearded") for (let k = 0; k < 3; k++) taper(g, M(curve([8, chest + 140 + k * 34], [30, chest + 146 + k * 34], [46, chest + 136 + k * 34])), 2.6, S.line);
    taper(g, M(curve([B.hip * 0.9, hip - 10], [B.hip * 0.5, hip + 30], [14, hip + 62])), 3, S.line); }
  taper(g, curve([0, chest + 30], [2, chest + 100], [0, chest + 150]), 2.6, S.line);
  if (B.belly > 0) taper(g, curve([-B.waist * 0.8, hip - 40], [0, hip - 10 + bl * 0.4], [B.waist * 0.8, hip - 40]), 3, S.line); else g.beginPath();
  g.fillStyle = S.line; g.beginPath(); g.ellipse(0, hip - 60, 4, 6, 0, 0, Math.PI * 2); g.fill();
  }
  arm(1, ph);
  // neck + head
  const hs = B.head * 1.15, hc = neck - 72 * hs;
  fill(g, sm([[-36 * Math.min(hs, 1.4), neck + 20], [36 * Math.min(hs, 1.4), neck + 20], [32 * Math.min(hs, 1.4), neck - 40 * hs], [-32 * Math.min(hs, 1.4), neck - 40 * hs]], 3), S.skin, 3, [[[[8, neck - 60 * hs], [40, neck - 60 * hs], [40, neck + 20], [8, neck + 20]], S.skinS]]);
  g.save(); g.translate(0, hc); g.rotate(-(o.lookUp ?? 0) * 0.3 + (o.slump ?? 0) * 0.5); g.scale(hs, hs); (o.back ? BACKHEADS : HEADS)[kind](g, o.grin ?? 0.3, T); g.restore();
  // the nape wound: a deep horizontal slice across the back of the neck
  const wd = o.wound ?? 0;
  if (wd > 0 && o.back) { const ny = neck + 4 * hs, ww = 62 * Math.min(hs, 1.6) * Math.min(1, wd * 1.4), op = 4 + 16 * Math.min(1, wd);
    const cut: P[] = sm([[-ww, ny - 2], [0, ny - op * 0.4], [ww, ny - 2], [ww * 0.6, ny + op * 0.5], [0, ny + op], [-ww * 0.6, ny + op * 0.5]], 4);
    fill(g, cut, "#f08a8a", 3, [[sm([[-ww * 0.8, ny + 1], [ww * 0.8, ny + 1], [ww * 0.5, ny + op * 0.8], [-ww * 0.5, ny + op * 0.8]], 3), "#7a0a14"]]);
    taper(g, curve([-ww * 0.7, ny + op * 0.35], [0, ny + op * 0.55], [ww * 0.7, ny + op * 0.35]), 2.4, "#3a0408"); }
  g.restore();
};

// ---------------------------------------------------------------- heads (centred at 0,0; ~ ±58 wide)
const skull = (g: CanvasRenderingContext2D, pts: P[], shade: P[]) => fill(g, sm(pts, 6), S.skin, 3, [[sm(shade, 4), S.skinS]]);
const grinMouth = (g: CanvasRenderingContext2D, cy: number, mw: number, open: number, curl = 1) => {
  const up = (k: number) => cy - 16 * curl * k * k, lo = (k: number) => up(k) + (8 + open) * (1 - k * k);
  const m: P[] = []; for (let i = 0; i <= 20; i++) { const k = -1 + i / 10; m.push([k * mw, up(k)]); } for (let i = 20; i >= 0; i--) { const k = -1 + i / 10; m.push([k * mw, lo(k)]); }
  fill(g, m, S.mouth, 0); g.save(); path(g, m); g.clip();
  for (let k = -8; k <= 8; k++) { const kk = k / 8.6, x = kk * mw, tw = mw / 9.6; g.fillStyle = S.tooth; g.strokeStyle = "#7a5040"; g.lineWidth = 1.2;
    g.beginPath(); g.roundRect(x - tw / 2, up(kk) - 2, tw, 9, 1.5); g.fill(); g.stroke(); g.beginPath(); g.roundRect(x - tw / 2, lo(kk) - 7, tw, 9, 1.5); g.fill(); g.stroke(); }
  g.restore(); path(g, m); g.lineWidth = 2.8; g.strokeStyle = INK; g.stroke();
  for (const sd of [-1, 1]) taper(g, sd < 0 ? mx(curve([mw - 2, up(1) + 2], [mw + 8, up(1) + 10], [mw + 2, up(1) + 22])) : curve([mw - 2, up(1) + 2], [mw + 8, up(1) + 10], [mw + 2, up(1) + 22]), 2.4, S.line);
};
const lidEyes = (g: CanvasRenderingContext2D, y: number, gap: number, open: number, iris = "#3a2a22") => {
  for (const sd of [-1, 1]) { const ex = sd * gap;
    g.fillStyle = "#faf2e6"; g.beginPath(); g.moveTo(ex - 15, y); g.quadraticCurveTo(ex, y - 8 * open - 2, ex + 15, y); g.quadraticCurveTo(ex, y + 5, ex - 15, y); g.fill();
    g.fillStyle = iris; g.beginPath(); g.arc(ex + sd, y - 1, 4.4, 0, Math.PI * 2); g.fill();
    taper(g, curve([ex - 17, y + 1], [ex, y - 10 * open - 3], [ex + 17, y + 1]), 4); taper(g, curve([ex - 13, y + 5], [ex, y + 9], [ex + 13, y + 4]), 1.8, S.line);
    taper(g, curve([ex - 12, y + 12], [ex, y + 16], [ex + 12, y + 11]), 1.6, S.line); }
};
const backSkull = (g: CanvasRenderingContext2D, ear = true) => { if (ear) for (const sd of [-1, 1]) fill(g, sd < 0 ? mx(sm([[54, -18], [66, -24], [70, 6], [58, 24]], 3)) : sm([[54, -18], [66, -24], [70, 6], [58, 24]], 3), S.skin, 3);
  fill(g, sm([[-52, -64], [0, -76], [52, -64], [60, -10], [56, 34], [40, 66], [0, 78], [-40, 66], [-56, 34], [-60, -10]], 6), S.skin, 3, [[sm([[20, -60], [60, -10], [56, 34], [40, 66], [14, 74], [32, 0]], 4), S.skinS]]); };
const hairBack = (g: CanvasRenderingContext2D, col: string, colS: string, low: number, long = 0) => {
  const pts: P[] = [[-60, -20], [-56, -66], [-20, -84], [20, -84], [56, -66], [60, -20], [62, low + long * 0.4]]; for (let k = 6; k >= -6; k--) pts.push([k * 10, low + long + (k % 2 ? 10 : 0) + Math.abs(k) * (long ? -4 : 1)]); pts.push([-62, low + long * 0.4]);
  fill(g, sm(pts, 3), col, 3, [[sm([[16, -80], [60, -20], [62, low + long], [20, low + long]], 3), colS]]);
  for (const x of [-34, -14, 8, 30]) taper(g, curve([x * 0.4, -78], [x, -30], [x * 1.1, low + long - 6]), 2.2, colS);
};
const BACKHEADS: Record<Kind, (g: CanvasRenderingContext2D, grin: number, T: number) => void> = {
  smile: (g) => { backSkull(g, false); hairBack(g, "#b8925a", "#7c5c30", 30, 60); },
  bearded: (g) => { backSkull(g); hairBack(g, "#2a2220", "#120e0c", 6); },
  old: (g) => { backSkull(g); fill(g, sm([[-62, -10], [-54, -40], [-20, -30], [20, -30], [54, -40], [62, -10], [54, 26], [0, 34], [-54, 26]], 4), "#d8d4d0", 2.6, [[[[20, -40], [62, -40], [62, 30], [20, 30]], "#a8a4a0"]]); },
  bugeye: (g) => { backSkull(g); fill(g, sm([[-14, -70], [0, -86], [16, -72], [6, -64]], 3), "#2a2220", 2.4); },
  tall: (g) => { backSkull(g); hairBack(g, "#4a3626", "#2a1c12", 4); },
};
/** height multiplier of a build (1 = 900 units at s = 1) */
export const heightOf = (kind: Kind) => BUILD[kind].height;
/** screen position of a pure titan's nape (back of the neck) */
export const napeOf = (kind: Kind, x: number, y: number, s: number): [number, number] => { const B = BUILD[kind], H2 = 900 * B.height, hs = B.head * 1.15; return [x, y + (-H2 * 0.84 + 4 * hs) * s]; };
const HEADS: Record<Kind, (g: CanvasRenderingContext2D, grin: number, T: number) => void> = {
  smile: (g, grin) => {
    const hair = "#b8925a", hairS = "#7c5c30";
    fill(g, sm([[-66, -40], [-58, -78], [0, -94], [58, -78], [66, -40], [74, 40], [70, 92], [50, 70], [-50, 70], [-70, 92], [-74, 40]], 4), hair, 3, [[sm([[20, -90], [66, -40], [70, 92], [50, 70]], 3), hairS]]);
    skull(g, [[-50, -64], [0, -76], [50, -64], [58, -10], [56, 34], [40, 66], [0, 84], [-40, 66], [-56, 34], [-58, -10]], [[20, -60], [58, -10], [56, 34], [40, 66], [10, 80], [30, 0]]);
    lidEyes(g, -12, 23, 0.55); taper(g, curve([3, -6], [8, 14], [2, 24]), 2.4, S.line); g.fillStyle = S.skinS; path(g, [[-7, 24], [0, 21], [7, 24], [0, 27]]); g.fill();
    grinMouth(g, 44, 42, 10 + 22 * grin, 1.2);
    for (const sd of [-1, 1]) { const M = (p: P[]) => (sd < 0 ? mx(p) : p); fill(g, M(sm([[4, -94], [44, -84], [66, -40], [72, 40], [64, 96], [54, 50], [46, -10], [28, -56]], 4)), hair, 2.6, [[M(sm([[30, -70], [66, -40], [72, 40], [64, 96], [54, 40]], 3)), hairS]]);
      for (const k of [0.3, 0.6]) taper(g, M(curve([10, -88], [40 + 20 * k, -50], [52 + 10 * k, 30 + 40 * k])), 2, hairS); }
  },
  bearded: (g, grin) => {
    fill(g, sm([[-60, -30], [-54, -76], [0, -92], [54, -76], [60, -30], [44, -56], [0, -62], [-44, -56]], 4), "#2a2220", 3);
    skull(g, [[-50, -60], [0, -70], [50, -60], [58, -10], [56, 34], [40, 66], [0, 80], [-40, 66], [-56, 34], [-58, -10]], [[20, -60], [58, -10], [56, 34], [40, 66], [10, 76], [30, 0]]);
    fill(g, sm([[-58, -40], [-50, -74], [0, -90], [50, -74], [58, -40], [44, -54], [20, -46], [0, -58], [-24, -46], [-46, -52]], 4), "#2a2220", 3);
    lidEyes(g, -10, 22, 0.7); taper(g, curve([3, -4], [8, 14], [2, 24]), 2.4, S.line);
    g.save(); path(g, sm([[-52, 20], [52, 20], [48, 60], [0, 82], [-48, 60]], 3)); g.clip(); g.fillStyle = "rgba(40,30,30,0.35)"; for (let k = 0; k < 220; k++) { g.fillRect(-52 + ((k * 37) % 104), 24 + ((k * 53) % 58), 2, 2); } g.restore();
    grinMouth(g, 46, 34, 8 + 16 * grin, 0.6);
  },
  old: (g, grin) => {
    skull(g, [[-54, -54], [0, -66], [54, -54], [62, -6], [60, 36], [44, 70], [0, 84], [-44, 70], [-60, 36], [-62, -6]], [[20, -54], [62, -6], [60, 36], [44, 70], [10, 80], [30, 0]]);
    for (const sd of [-1, 1]) { const M = (p: P[]) => (sd < 0 ? mx(p) : p); fill(g, M(sm([[20, -66], [52, -58], [66, -20], [62, 10], [50, -14], [36, -46]], 3)), "#d8d4d0", 2.6, [[M([[40, -60], [66, -20], [62, 10], [52, -20]]), "#a8a4a0"]]); }
    fill(g, sm([[-30, -64], [0, -74], [30, -64], [20, -56], [-20, -56]], 3), "#d8d4d0", 2.4);
    lidEyes(g, -6, 22, 0.35); for (const k of [-40, -30, -20]) taper(g, curve([-24, k], [0, k - 4], [24, k]), 1.8, S.line);
    taper(g, curve([3, 0], [10, 18], [2, 28]), 2.6, S.line); g.fillStyle = S.skinS; path(g, [[-9, 28], [0, 24], [9, 28], [0, 32]]); g.fill();
    for (const sd of [-1, 1]) taper(g, sd < 0 ? mx(curve([14, 30], [30, 44], [34, 64])) : curve([14, 30], [30, 44], [34, 64]), 2.4, S.line);
    grinMouth(g, 52, 26, 6 + 10 * grin, 0.3);
  },
  bugeye: (g, grin) => {
    // huge round head, bulging eyes with tiny pupils, a grid of teeth, a tuft of hair
    skull(g, [[-50, -70], [0, -84], [50, -70], [66, -10], [64, 50], [44, 86], [0, 98], [-44, 86], [-64, 50], [-66, -10]], [[20, -70], [66, -10], [64, 50], [44, 86], [10, 96], [34, 10]]);
    fill(g, sm([[-14, -82], [0, -96], [16, -84], [6, -76]], 3), "#2a2220", 2.4);
    for (const sd of [-1, 1]) { const ex = sd * 26; fill(g, sm([[ex - 20, -16], [ex, -30], [ex + 20, -16], [ex + 18, 6], [ex, 14], [ex - 18, 6]], 4), "#e8eef2", 3, [[[[ex - 22, 0], [ex + 22, 0], [ex + 22, 16], [ex - 22, 16]], "#b8c4cc"]]);
      g.fillStyle = "#2a3a3a"; g.beginPath(); g.arc(ex + sd * 2, -6, 5, 0, Math.PI * 2); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(ex - 1, -9, 1.8, 0, Math.PI * 2); g.fill();
      taper(g, curve([ex - 22, -18], [ex, -36], [ex + 22, -18]), 3, S.line); taper(g, curve([ex - 18, 12], [ex, 22], [ex + 18, 12]), 2.4, S.line); }
    taper(g, curve([2, 14], [8, 26], [0, 34]), 2.6, S.line);
    const m: P[] = sm([[-28, 46], [28, 46], [26, 74], [0, 80], [-26, 74]], 3); fill(g, m, S.mouth, 2.8);
    g.save(); path(g, m); g.clip(); for (let r = 0; r < 2; r++) for (let k = -3; k <= 3; k++) { g.fillStyle = S.tooth; g.strokeStyle = "#7a5040"; g.lineWidth = 1.2; g.beginPath(); g.roundRect(k * 8 - 4, 48 + r * 14, 8, 13, 1.5); g.fill(); g.stroke(); } g.restore(); void grin;
  },
  tall: (g, grin) => {
    fill(g, sm([[-56, -36], [-50, -74], [0, -88], [50, -74], [56, -36], [40, -50], [0, -56], [-40, -50]], 4), "#4a3626", 3);
    skull(g, [[-46, -60], [0, -70], [46, -60], [54, -10], [52, 34], [36, 66], [0, 80], [-36, 66], [-52, 34], [-54, -10]], [[20, -60], [54, -10], [52, 34], [36, 66], [10, 76], [30, 0]]);
    lidEyes(g, -10, 20, 0.85); taper(g, curve([3, -4], [8, 12], [2, 22]), 2.4, S.line);
    if (grin > 0.35) grinMouth(g, 44, 26 + 18 * grin, 4 + 14 * (grin - 0.35), 0.9); else taper(g, curve([-14, 46], [0, 50 - 8 * grin], [14, 46]), 3);
  },
};
