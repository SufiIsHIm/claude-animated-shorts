// The Colossal Titan, drawn in the reference's space (500 x 669; skull top at (245, 58), chin ~ (245, 470)).
// Skin forms a mask over red fibrous muscle: crown plate down to a heavy brow ridge, nose bar, cheekbone strips curving to the
// jaw, bands framing the lipless teeth; deep sockets with tiny glints. Also its huge hands for gripping the wall top.
import { smoothC } from "./chars";

type P = [number, number];
const INK = "#1a0a08";
const K = { skin: "#e9c38c", skinS: "#bf8e58", skinL: "#fbe2b8", red: "#c3322a", redS: "#82150f", redL: "#e2604a", fib: "#5c0806", tooth: "#f4ecd2", toothS: "#b8a680" };
const sm = (pts: P[], n = 6) => smoothC(pts, n);
const path = (g: CanvasRenderingContext2D, pts: P[], close = true) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (close) g.closePath(); };
const fill = (g: CanvasRenderingContext2D, pts: P[], col: string, ow = 2.2, sh: [P[], string][] = []) => {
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
const mir = (pts: P[]): P[] => pts.map(([x, y]) => [490 - x, y] as P);   // face centre x ~245
const rnd = (k: number, j = 0) => { const x = Math.sin(k * 127.1 + j * 311.7) * 43758.5453; return x - Math.floor(x); };
/** muscle: red fill, a darker cel side, and many fine tapered fibres following a flow direction */
const muscle = (g: CanvasRenderingContext2D, pts: P[], flow: (u: number, v: number) => [P, P, P], n: number, shade: P[] | null = null, ow = 2.2) => {
  fill(g, pts, K.red, 0, shade ? [[shade, K.redS]] : []);
  g.save(); path(g, pts); g.clip();
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; for (const v of [0, 0.5]) { const [a, c, b] = flow(u, v); taper(g, curve(a, c, b, 8), 1.4 + rnd(i, v * 7) * 1.2, i % 3 === 0 ? K.redL : K.fib); } }
  g.restore(); if (ow) { path(g, pts); g.lineWidth = ow; g.strokeStyle = INK; g.stroke(); }
};

export type ColOpt = { T?: number; jaw?: number; glow?: number; steam?: number; shoulders?: boolean };
export const drawColossalRef = (g: CanvasRenderingContext2D, o: ColOpt = {}) => {
  const T = o.T ?? 0, jaw = o.jaw ?? 0, glow = o.glow ?? 0.6;
  g.save(); g.lineJoin = "round"; g.lineCap = "round";
  // ---------- shoulders + neck (red trapezius sweeping out of frame, tendon straps)
  if (o.shoulders ?? true) {
    const sh: P[] = sm([[150, 440], [340, 440], [470, 500], [560, 600], [560, 720], [-70, 720], [-70, 600], [20, 500]]);
    muscle(g, sh, (u) => { const x = -60 + u * 610; return [[245 + (x - 245) * 0.25, 460], [x, 560], [x + (x - 245) * 0.2, 720]]; }, 60, sm([[300, 450], [470, 500], [560, 600], [560, 720], [330, 720]]));
    for (const s of [-1, 1]) { const M = (p: P[]) => (s < 0 ? p : mir(p)); fill(g, M(sm([[175, 430], [190, 440], [120, 640], [100, 640]], 3)), K.skin, 1.8, [[M([[150, 520], [190, 440], [190, 640], [150, 640]]), K.skinS]]); }
    fill(g, sm([[236, 470], [254, 470], [252, 720], [238, 720]], 3), K.skin, 1.6);
    const neck: P[] = sm([[175, 380], [315, 380], [330, 470], [160, 470]], 4);
    muscle(g, neck, (u) => { const x = 165 + u * 160; return [[x, 380], [x + (x - 245) * 0.15, 430], [x + (x - 245) * 0.3, 480]]; }, 22, sm([[260, 380], [315, 380], [330, 470], [270, 470]]));
  }
  // ---------- ears (skinned) behind the skull
  for (const s of [-1, 1]) { const M = (p: P[]) => (s < 0 ? p : mir(p));
    const ear = M(sm([[138, 200], [114, 196], [104, 236], [110, 284], [132, 304], [146, 280]], 4));
    muscle(g, ear, (u) => [[112 + u * 30, 200], [108 + u * 30, 250], [118 + u * 26, 300]].map((p) => (s < 0 ? p : ([490 - p[0], p[1]] as P))) as [P, P, P], 7);
    taper(g, M(curve([132, 206], [110, 240], [126, 296])), 3.4, K.skin); }
  // ---------- skull + face base: red muscle everywhere
  const head: P[] = sm([[140, 120], [180, 72], [245, 56], [310, 72], [352, 120], [366, 196], [362, 260], [346, 330], [326, 400], [292, 452], [245, 474], [198, 452], [164, 400], [144, 330], [128, 260], [124, 196]]);
  muscle(g, head, (u, v) => { const x = 130 + u * 230; return v < 0.25 ? [[x, 60], [x + (x - 245) * 0.1, 160], [x + (x - 245) * 0.2, 260]] : [[x + (x - 245) * 0.2, 260], [x + (x - 245) * 0.05, 380], [245 + (x - 245) * 0.6, 470]]; }, 34, sm([[300, 70], [360, 140], [362, 260], [330, 400], [292, 452], [270, 300]]), 3);
  // ---------- skin mask
  const crown: P[] = sm([[150, 140], [186, 76], [245, 58], [306, 76], [344, 140], [350, 214], [320, 226], [292, 214], [262, 224], [245, 238], [228, 224], [198, 214], [168, 226], [142, 214]], 6);
  fill(g, crown, K.skin, 2.6, [[sm([[256, 66], [306, 78], [344, 140], [350, 214], [300, 210], [282, 150], [264, 100]]), K.skinS], [sm([[300, 100], [338, 140], [346, 200], [326, 206], [318, 150]]), "#a0703e"], [sm([[170, 110], [204, 84], [218, 120], [186, 170]], 3), K.skinL]]);
  // crown ridges / creases
  for (const [a, c, b, w] of [[[236, 70], [232, 140], [244, 226], 2.4], [[208, 96], [196, 150], [204, 204], 1.8], [[282, 96], [294, 150], [286, 204], 1.8], [[256, 110], [268, 160], [262, 200], 1.4]] as [P, P, P, number][]) taper(g, curve(a, c, b), w, "#8a5a30");
  for (let k = 0; k < 6; k++) taper(g, curve([262 + k * 5, 120 + k * 8], [270 + k * 5, 130 + k * 8], [276 + k * 4, 128 + k * 9], 4), 1.2, "#8a5a30");
  // heavy brow ridge
  const brow: P[] = sm([[148, 204], [196, 206], [232, 232], [245, 246], [258, 232], [294, 206], [344, 204], [338, 226], [296, 228], [260, 256], [230, 256], [194, 228], [152, 226]], 4);
  fill(g, brow, K.skin, 2.8, [[sm([[150, 220], [196, 222], [232, 248], [258, 248], [294, 222], [342, 220], [338, 228], [260, 258], [230, 258], [152, 228]], 3), K.skinS]]);
  for (const s of [-1, 1]) { const M = (p: P[]) => (s < 0 ? p : mir(p)); taper(g, M(curve([214, 196], [228, 206], [236, 224])), 2.4, "#8a5a30"); taper(g, M(curve([200, 186], [222, 192], [236, 210])), 1.8, "#8a5a30"); taper(g, M(curve([170, 182], [196, 176], [222, 184])), 1.6, "#8a5a30"); }
  // deep eye sockets + glints
  for (const s of [-1, 1]) { const M = (p: P[]) => (s < 0 ? p : mir(p));
    const sock = M(sm([[164, 228], [200, 232], [230, 256], [222, 268], [188, 264], [162, 246]], 4)); fill(g, sock, "#2a0705", 0);
    const c = M([[204, 250]])[0]; const gl = g.createRadialGradient(c[0], c[1], 0, c[0], c[1], 22); gl.addColorStop(0, `rgba(255,248,225,${0.75 * glow})`); gl.addColorStop(1, "rgba(255,248,225,0)"); g.fillStyle = gl; g.beginPath(); g.arc(c[0], c[1], 22, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#f6f2e4"; g.beginPath(); g.ellipse(c[0], c[1], 9, 3.4, s * 0.12, 0, Math.PI * 2); g.fill(); g.fillStyle = "#30302e"; g.beginPath(); g.arc(c[0] + s * 1.5, c[1], 2.4, 0, Math.PI * 2); g.fill(); }
  // nose bar with nostrils
  const nose: P[] = sm([[234, 236], [256, 236], [258, 300], [270, 330], [262, 348], [245, 352], [228, 348], [220, 330], [232, 300]], 4);
  fill(g, nose, K.skin, 2.4, [[sm([[248, 236], [258, 236], [258, 300], [270, 330], [262, 348], [248, 350]], 3), K.skinS]]);
  for (const s of [-1, 1]) { const c = s < 0 ? [234, 340] : [256, 340]; g.fillStyle = "#3a0a08"; g.beginPath(); g.ellipse(c[0], c[1], 6, 3.4, s * 0.4, 0, Math.PI * 2); g.fill(); }
  for (const s of [-1, 1]) { const M = (p: P[]) => (s < 0 ? p : mir(p)); path(g, M(sm([[180, 270], [214, 268], [226, 300], [204, 324], [182, 310]], 3))); g.fillStyle = "rgba(240,110,90,0.45)"; g.fill(); taper(g, M(curve([186, 330], [210, 336], [226, 350])), 2.2, K.fib); }
  // cheekbone strips → jaw, framing the face like a mask; side molars visible through the cheek gaps
  for (const s of [-1, 1]) { const M = (p: P[]) => (s < 0 ? p : mir(p));
    const strip = M(sm([[140, 232], [178, 238], [182, 270], [170, 300], [178, 350], [200, 408], [230, 450], [245, 460], [240, 474], [212, 464], [178, 424], [154, 364], [140, 300]], 4));
    fill(g, strip, K.skin, 2.4, [[M(sm([[146, 250], [158, 250], [160, 330], [176, 400], [214, 462], [200, 462], [160, 400], [146, 320]], 3)), K.skinS]]);
    // cheek gap with molars
    const gap = M(sm([[168, 316], [190, 312], [196, 346], [178, 352]], 3)); fill(g, gap, "#2a0705", 1.6);
    g.save(); path(g, gap); g.clip(); for (let k = 0; k < 3; k++) { const t0 = M([[170 + k * 8, 320]])[0]; g.fillStyle = K.tooth; g.fillRect(t0[0] - 3, t0[1], 7, 26); g.strokeStyle = K.toothS; g.lineWidth = 1; g.strokeRect(t0[0] - 3, t0[1], 7, 26); } g.restore();
    // a tendon strap from the cheek strip up across the temple muscle
    taper(g, M(curve([150, 236], [138, 210], [146, 150])), 5, K.skin); }
  // mouth: organic upper/lower skin bands that taper into the cheek strips; big lipless teeth with gums
  const jd = jaw * 30;
  fill(g, sm([[178, 336], [214, 332], [245, 342], [276, 332], [312, 336], [300, 346], [245, 352], [190, 346]], 4), K.skin, 2.2, [[sm([[245, 344], [312, 336], [300, 346], [245, 352]], 3), K.skinS]]);
  const hole: P[] = [[188, 350], [302, 350], [306, 394 + jd], [184, 394 + jd]]; fill(g, hole, "#2a0705", 0);
  g.save(); path(g, hole); g.clip();
  g.fillStyle = "#a8303a"; g.fillRect(180, 346, 130, 8); g.fillRect(180, 388 + jd, 130, 10);
  for (let k = 0; k < 11; k++) { const x = 190 + k * 10.2, hgt = 20 - Math.abs(k - 5) * 0.7; g.fillStyle = K.tooth; g.strokeStyle = K.toothS; g.lineWidth = 1.2;
    g.beginPath(); g.roundRect(x, 352, 9.4, hgt, 2.5); g.fill(); g.stroke(); g.fillStyle = "rgba(255,255,255,0.6)"; g.fillRect(x + 2, 355, 2, hgt - 7);
    g.fillStyle = K.tooth; g.beginPath(); g.roundRect(x, 390 + jd - hgt + 2, 9.4, hgt - 2, 2.5); g.fill(); g.stroke(); }
  g.restore();
  path(g, hole); g.lineWidth = 2.4; g.strokeStyle = INK; g.stroke();
  fill(g, sm([[178, 396 + jd], [214, 400 + jd], [245, 396 + jd], [276, 400 + jd], [312, 396 + jd], [300, 410 + jd], [245, 416 + jd], [190, 410 + jd]], 4), K.skin, 2.2, [[sm([[245, 400 + jd], [312, 396 + jd], [300, 410 + jd], [245, 416 + jd]], 3), K.skinS]]);
  // ---------- steam
  if ((o.steam ?? 1) > 0) { g.save(); for (let k = 0; k < 18; k++) { const u = ((T * 0.25 + k / 18) % 1), side = k % 2 ? 1 : -1, sx = 245 + side * (150 + 160 * rnd(k, 1)) + Math.sin(T + k) * 20, sy = 520 - u * 560;
    g.globalAlpha = (o.steam ?? 1) * 0.28 * Math.sin(u * Math.PI); const r = 40 + 80 * u; const sg = g.createRadialGradient(sx, sy, 0, sx, sy, r); sg.addColorStop(0, "#fff8ee"); sg.addColorStop(1, "rgba(255,248,238,0)"); g.fillStyle = sg; g.beginPath(); g.arc(sx, sy, r, 0, Math.PI * 2); g.fill(); } g.restore(); }
  g.restore();
};

/** one huge skinless hand gripping a ledge: fingers curl over the top edge (drawn in a local 300x300 space, ledge at y = 150) */
export const drawColossalHand = (g: CanvasRenderingContext2D, x: number, y: number, s: number, side: number) => {
  g.save(); g.translate(x, y); g.scale(s * side, s); g.lineJoin = "round"; g.lineCap = "round";
  const back: P[] = sm([[-110, 150], [-100, 60], [-40, 20], [60, 18], [120, 50], [130, 150]]);
  muscle(g, back, (u) => { const x2 = -100 + u * 220; return [[x2, 30], [x2 + 6, 90], [x2 + 2, 150]]; }, 18, sm([[40, 20], [120, 50], [130, 150], [50, 150]]));
  for (let k = 0; k < 4; k++) { const fx = -84 + k * 52; const f: P[] = sm([[fx - 22, 120], [fx + 22, 120], [fx + 24, 170], [fx + 14, 196], [fx - 14, 196], [fx - 24, 170]], 4);
    muscle(g, f, (u) => [[fx - 20 + u * 40, 120], [fx - 18 + u * 36, 160], [fx - 12 + u * 24, 196]], 6, null, 2.6);
    fill(g, sm([[fx - 18, 176], [fx + 18, 176], [fx + 14, 196], [fx - 14, 196]], 3), K.skin, 2); taper(g, curve([fx - 4, 124], [fx - 6, 150], [fx - 2, 172]), 4, K.skin); }
  taper(g, curve([-90, 60], [0, 40], [110, 60]), 6, K.skin);
  g.restore();
};
/** feet-less placement: head centre of the reference (245, 300) lands at (x, y) */
export const drawColossal2 = (g: CanvasRenderingContext2D, x: number, y: number, s: number, o: ColOpt = {}) => { g.save(); g.translate(x, y); g.scale(s, s); g.translate(-245, -300); drawColossalRef(g, o); g.restore(); };
