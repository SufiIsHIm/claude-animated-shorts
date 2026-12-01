// Shifter titans as jointed cut-out rigs (so they can walk, charge and punch in the ending fight):
// the Armored Titan (cream armour plates over red muscle) and the Attack Titan (lean, ripped, long dark hair, lipless grin).
// Titan space: feet at y = 0, ~920 units tall. Every part is drawn in its bone's local space (bone runs from (0,0) down to (0,len)).
import { smoothC } from "./chars";

type P = [number, number];
const INK = "#1a1012";
const sm = (pts: P[], n = 6) => smoothC(pts, n);
const path = (g: CanvasRenderingContext2D, pts: P[], close = true) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (close) g.closePath(); };
const fill = (g: CanvasRenderingContext2D, pts: P[], col: string, ow = 3, sh: [P[], string][] = []) => {
  path(g, pts); g.fillStyle = col; g.fill();
  if (sh.length) { g.save(); path(g, pts); g.clip(); for (const [sp, c] of sh) { path(g, sp); g.fillStyle = c; g.fill(); } g.restore(); }
  if (ow) { path(g, pts); g.lineJoin = "round"; g.lineWidth = ow; g.strokeStyle = INK; g.stroke(); }
};
const curve = (a: P, c: P, b: P, n = 10): P[] => { const o: P[] = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; o.push([u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]); } return o; };
const taper = (g: CanvasRenderingContext2D, pts: P[], w: number, col = INK) => {
  const n = pts.length; const Lp: P[] = [], Rp: P[] = [];
  pts.forEach(([x, y], i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, ww = w * Math.sin(Math.PI * (0.08 + 0.84 * i / (n - 1))) / 2;
    Lp.push([x - (dy / l) * ww, y + (dx / l) * ww]); Rp.push([x + (dy / l) * ww, y - (dx / l) * ww]); });
  path(g, [...Lp, ...Rp.reverse()]); g.fillStyle = col; g.fill();
};
const fibers = (g: CanvasRenderingContext2D, clip: P[], x0: number, x1: number, y0: number, y1: number, n: number, col: string, bend = 6) => {
  g.save(); path(g, clip); g.clip(); for (let k = 0; k < n; k++) { const x = x0 + ((k + 0.5) / n) * (x1 - x0); taper(g, curve([x, y0], [x + bend, (y0 + y1) / 2], [x - bend * 0.3, y1], 6), 1.6, col); } g.restore();
};
const mirX = (pts: P[]): P[] => pts.map(([x, y]) => [-x, y] as P);


// anatomical limb silhouettes (bone along +y); widths bulge where muscles are
const UPPER: P[] = sm([[-48, -28], [-22, -58], [22, -60], [54, -30], [62, 20], [54, 66], [52, 112], [42, 160], [32, 206], [-30, 206], [-40, 164], [-50, 110], [-58, 50], [-58, 6]], 5);
const DELT: P[] = sm([[-50, -30], [-20, -60], [24, -62], [56, -32], [62, 18], [44, 62], [10, 70], [-30, 56], [-56, 20]], 5);
const FORE: P[] = sm([[-34, -12], [34, -12], [46, 36], [42, 84], [30, 140], [24, 170], [-24, 170], [-30, 136], [-44, 70], [-44, 24]], 5);
const THIGH: P[] = sm([[-54, -16], [52, -16], [62, 50], [60, 120], [46, 190], [36, 236], [-36, 236], [-46, 190], [-56, 110], [-60, 40]], 5);
const SHIN: P[] = sm([[-38, -4], [38, -4], [46, 50], [40, 110], [26, 170], [22, 200], [-22, 200], [-30, 160], [-46, 80], [-44, 30]], 5);
const KNEE: P[] = sm([[-36, -24], [36, -24], [42, 6], [24, 28], [-24, 28], [-42, 6]], 4);
const FIST: P[] = sm([[-36, -18], [36, -18], [44, 12], [42, 40], [26, 56], [-26, 56], [-42, 40], [-44, 12]], 4);
const FOOT: P[] = sm([[-30, 186], [34, 186], [64, 204], [84, 222], [80, 236], [-36, 236], [-40, 210]], 4);

// ---------------------------------------------------------------------------------------------
export type Pose = {
  x: number; y: number; s: number; T: number; face?: 1 | -1;           // root (feet line) position, scale, time, facing
  lean?: number; head?: number;                                         // torso lean (rad), head tilt
  shL?: number; elL?: number; shR?: number; elR?: number;               // shoulder / elbow angles (rad, 0 = hanging down; + = forward/toward facing side)
  hipL?: number; kneeL?: number; hipR?: number; kneeR?: number;         // leg angles
  jaw?: number; glow?: number; steam?: number; crack?: number; hurt?: number;
};
type Parts = {
  torso: (g: CanvasRenderingContext2D, p: Pose) => void; head: (g: CanvasRenderingContext2D, p: Pose) => void;
  upper: (g: CanvasRenderingContext2D, side: number) => void; fore: (g: CanvasRenderingContext2D, side: number, punch: boolean) => void;
  thigh: (g: CanvasRenderingContext2D, side: number) => void; shin: (g: CanvasRenderingContext2D, side: number) => void;
  dims: { hipY: number; shY: number; shX: number; hipX: number; neckY: number; up: number; fo: number; th: number; sh: number };
};
/** draw a rig: far leg & arm first, then torso, near leg, head, near arm */
const drawRig = (g: CanvasRenderingContext2D, P: Parts, p: Pose) => {
  const d = P.dims, f = p.face ?? 1;
  g.save(); g.translate(p.x, p.y); g.scale(p.s * f, p.s); g.lineJoin = "round"; g.lineCap = "round";
  const leg = (side: number, hip: number, knee: number) => { g.save(); g.translate(side * d.hipX, d.hipY); g.rotate(-hip); P.thigh(g, side); g.translate(0, d.th); g.rotate(knee); P.shin(g, side); g.restore(); };
  const arm = (side: number, sh: number, el: number, lean: number) => { g.save(); g.translate(0, d.hipY); g.rotate(lean); g.translate(side * d.shX, d.shY - d.hipY); g.rotate(-sh); P.upper(g, side); g.translate(0, d.up); g.rotate(-el); P.fore(g, side, Math.abs(el) < 0.5 && sh > 1.0); g.restore(); };
  const lean = p.lean ?? 0;
  // far side = side -1 (screen-left when facing right)
  arm(-1, p.shL ?? 0.1, p.elL ?? 0.2, lean);
  leg(-1, p.hipL ?? 0, p.kneeL ?? 0);
  g.save(); g.translate(0, d.hipY); g.rotate(lean); g.translate(0, -d.hipY); P.torso(g, p);
  g.save(); g.translate(0, d.neckY); g.rotate(p.head ?? 0); P.head(g, p); g.restore(); g.restore();
  leg(1, p.hipR ?? 0, p.kneeR ?? 0);
  arm(1, p.shR ?? 0.1, p.elR ?? 0.2, lean);
  if ((p.steam ?? 0) > 0) { g.save(); for (let k = 0; k < 16; k++) { const u = ((p.T * 0.4 + k / 16) % 1), sx = (Math.sin(k * 12.9) * 0.5) * 420, sy = d.shY + 120 - u * 600; g.globalAlpha = (p.steam ?? 0) * 0.22 * Math.sin(u * Math.PI); g.fillStyle = "#fff8f0"; g.beginPath(); g.arc(sx, sy, 40 + 90 * u, 0, Math.PI * 2); g.fill(); } g.restore(); }
  g.restore();
};

// ================================ ARMORED TITAN ================================
const A = { plate: "#e6cf9e", plateS: "#b89a62", plateL: "#fbecc8", plateD: "#8a6c3c", red: "#b8302a", redS: "#7a1612", redL: "#d85a48", fib: "#5a0c0a", hair: "#efe6c0", hairS: "#bfb084", eye: "#ffe24a" };
const armoredParts: Parts = {
  dims: { hipY: -440, shY: -760, shX: 150, hipX: 62, neckY: -790, up: 200, fo: 180, th: 220, sh: 210 },
  torso: (g) => {
    // red muscle base: huge trapezoid chest tapering to a narrow waist
    const base: P[] = sm([[-60, -800], [60, -800], [150, -770], [196, -720], [188, -620], [130, -540], [92, -470], [96, -420], [0, -400], [-96, -420], [-92, -470], [-130, -540], [-188, -620], [-196, -720], [-150, -770]]);
    fill(g, base, A.red, 5, [[sm([[60, -790], [190, -720], [180, -620], [120, -540], [92, -430], [40, -420], [70, -600]]), A.redS]]);
    fibers(g, base, -190, 190, -800, -400, 40, A.fib, 5);
    // trapezius plates beside the neck
    for (const s of [-1, 1]) { const tr = (s < 0 ? (x: P[]) => mirX(x) : (x: P[]) => x)(sm([[44, -800], [120, -786], [170, -756], [130, -740], [60, -760]], 4)); fill(g, tr, A.plate, 4, [[s > 0 ? sm([[100, -770], [170, -756], [130, -740]], 3) : mirX(sm([[100, -770], [170, -756], [130, -740]], 3)), A.plateS]]); }
    // pectoral plates (two massive rounded slabs) with a red centre seam
    for (const s of [-1, 1]) { const M = (x: P[]) => (s < 0 ? mirX(x) : x);
      const pec = M(sm([[10, -748], [96, -752], [168, -716], [172, -660], [140, -616], [70, -604], [12, -620]], 5));
      fill(g, pec, A.plate, 5, [[M(sm([[30, -650], [150, -660], [140, -612], [70, -602], [14, -618]], 4)), A.plateS], [M(sm([[30, -740], [100, -742], [120, -728], [40, -720]], 3)), A.plateL]]);
      taper(g, M(curve([40, -690], [100, -700], [150, -680])), 2.4, A.plateD);
      // ribs: curved plate strips along the flank
      for (let k = 0; k < 3; k++) { const y0 = -600 + k * 34; const rib = M(sm([[118 - k * 6, y0], [176 - k * 10, y0 - 10], [184 - k * 12, y0 + 6], [128 - k * 8, y0 + 22]], 3)); fill(g, rib, A.plate, 3.5, [[M([[150, y0 + 6], [190, y0], [190, y0 + 30], [150, y0 + 30]]), A.plateS]]); }
      // abdominal plates: 3 rows
      for (let k = 0; k < 3; k++) { const y0 = -596 + k * 52, w = 70 - k * 6; const ab = M(sm([[10, y0], [w, y0 - 4], [w + 6, y0 + 20], [w - 4, y0 + 42], [12, y0 + 44]], 3)); fill(g, ab, A.plate, 4, [[M([[10, y0 + 30], [w + 10, y0 + 26], [w + 10, y0 + 50], [10, y0 + 50]]), A.plateS], [M([[16, y0 + 2], [w - 6, y0], [w - 8, y0 + 8], [16, y0 + 10]]), A.plateL]]); }
    }
    // hip plates
    for (const s of [-1, 1]) { const M = (x: P[]) => (s < 0 ? mirX(x) : x); fill(g, M(sm([[10, -444], [92, -456], [110, -420], [70, -396], [12, -400]], 4)), A.plate, 4, [[M([[10, -416], [110, -420], [110, -390], [10, -390]]), A.plateS]]); }
  },
  head: (g, p) => {
    // neck muscle under the head (drawn in head space: neck at (0,0), head centre at (0,-70))
    const neck: P[] = sm([[-52, 30], [52, 30], [44, -40], [-44, -40]], 3); fill(g, neck, A.red, 4); fibers(g, neck, -50, 50, -40, 30, 10, A.fib, -4);
    const hc = -76;
    const skull: P[] = sm([[-50, hc - 58], [0, hc - 70], [50, hc - 58], [62, hc - 10], [56, hc + 34], [38, hc + 62], [0, hc + 76], [-38, hc + 62], [-56, hc + 34], [-62, hc - 10]]);
    fill(g, skull, A.red, 5); fibers(g, skull, -60, 60, hc - 70, hc + 76, 16, A.fib, 3);
    // armour plates: brow/forehead (with the red centre stripe), cheekbones, nose, jaw
    for (const s of [-1, 1]) { const M = (x: P[]) => (s < 0 ? mirX(x) : x);
      fill(g, M(sm([[6, hc - 64], [48, hc - 56], [60, hc - 18], [48, hc - 10], [10, hc - 16]], 4)), A.plate, 3.5, [[M([[30, hc - 30], [62, hc - 30], [62, hc - 8], [30, hc - 8]]), A.plateS]]);
      fill(g, M(sm([[24, hc + 4], [58, hc - 2], [58, hc + 30], [40, hc + 46], [26, hc + 26]], 4)), A.plate, 3.5, [[M([[40, hc + 20], [60, hc + 10], [60, hc + 50], [40, hc + 50]]), A.plateS]]);
      fill(g, M(sm([[14, hc + 46], [40, hc + 50], [36, hc + 66], [8, hc + 74]], 3)), A.plate, 3); }
    path(g, [[-6, hc - 64], [6, hc - 64], [5, hc - 14], [-5, hc - 14]]); g.fillStyle = A.red; g.fill();                              // red stripe
    fibers(g, [[-6, hc - 64], [6, hc - 64], [5, hc - 14], [-5, hc - 14]], -6, 6, hc - 64, hc - 14, 3, A.fib, 0);
    fill(g, sm([[-8, hc - 14], [8, hc - 14], [12, hc + 18], [0, hc + 24], [-12, hc + 18]], 3), A.plate, 3, [[[[0, hc - 14], [12, hc - 14], [12, hc + 24], [0, hc + 24]], A.plateS]]);
    // deep sockets with glowing eyes
    for (const s of [-1, 1]) { g.fillStyle = "#1a0606"; g.beginPath(); g.ellipse(s * 26, hc - 6, 17, 9, s * 0.15, 0, Math.PI * 2); g.fill();
      const gl = g.createRadialGradient(s * 26, hc - 6, 0, s * 26, hc - 6, 30); gl.addColorStop(0, `rgba(255,220,60,${0.85 * (p.glow ?? 1)})`); gl.addColorStop(1, "rgba(255,200,40,0)"); g.fillStyle = gl; g.beginPath(); g.arc(s * 26, hc - 6, 30, 0, Math.PI * 2); g.fill();
      g.fillStyle = A.eye; g.beginPath(); g.ellipse(s * 26, hc - 6, 9, 4, s * 0.15, 0, Math.PI * 2); g.fill(); }
    // lipless grimace: tight teeth rows, jaw drops with p.jaw
    const jd = (p.jaw ?? 0) * 26, ty = hc + 42;
    g.fillStyle = "#2a0404"; g.beginPath(); g.roundRect(-30, ty - 10, 60, 22 + jd, 6); g.fill();
    for (let k = -4; k <= 4; k++) { g.fillStyle = "#fbf4dc"; g.strokeStyle = "#5a3a20"; g.lineWidth = 1.4; g.beginPath(); g.roundRect(k * 6.6 - 3, ty - 12, 6, 13, 1.5); g.fill(); g.stroke(); g.beginPath(); g.roundRect(k * 6.6 - 3, ty + 2 + jd, 6, 12, 1.5); g.fill(); g.stroke(); }
    // cracks in the face plate (fight damage)
    if ((p.crack ?? 0) > 0) { g.save(); path(g, skull); g.clip(); g.strokeStyle = INK; g.lineWidth = 2.6; const c = p.crack!; for (const [a, b] of [[[-30, hc - 40], [-60, hc - 70]], [[-30, hc - 40], [-10, hc + 10]], [[-30, hc - 40], [-56, hc + 10]], [[-10, hc + 10], [6, hc + 40]]] as [P, P][]) { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(a[0] + (b[0] - a[0]) * c, a[1] + (b[1] - a[1]) * c); g.stroke(); } g.restore(); }
    // short platinum hair slicked back on top
    const hair: P[] = sm([[-54, hc - 40], [-48, hc - 66], [-20, hc - 80], [20, hc - 80], [50, hc - 66], [56, hc - 40], [40, hc - 56], [20, hc - 62], [0, hc - 56], [-20, hc - 62], [-40, hc - 56]], 4);
    fill(g, hair, A.hair, 4, [[sm([[20, hc - 76], [52, hc - 64], [56, hc - 42], [36, hc - 56]], 3), A.hairS]]);
    for (const x of [-30, -10, 12, 32]) taper(g, curve([x, hc - 76], [x + 6, hc - 66], [x + 4, hc - 56], 5), 1.6, A.hairS);
  },
  upper: (g, side) => {
    fill(g, UPPER, A.red, 4.5); fibers(g, UPPER, -60, 60, -60, 206, 14, A.fib, 5);
    // huge round pauldron + bicep plate + tricep plate
    fill(g, sm([[-66, -44], [-22, -76], [30, -76], [70, -44], [76, 16], [50, 56], [0, 66], [-50, 56], [-76, 16]], 5), A.plate, 5, [[sm([[16, -66], [70, -44], [76, 16], [50, 56], [18, 60], [40, 0]], 4), A.plateS], [sm([[-44, -50], [-14, -66], [-4, -46], [-36, -28]], 3), A.plateL]]);
    taper(g, curve([-60, 20], [0, 44], [62, 22]), 2.6, A.plateD);
    fill(g, sm([[-44, 80], [-6, 74], [-4, 186], [-34, 192], [-50, 140]], 4), A.plate, 4, [[[[-22, 74], [-2, 74], [-2, 194], [-22, 194]], A.plateS]]);
    fill(g, sm([[8, 84], [48, 80], [44, 170], [26, 196], [8, 190]], 4), A.plate, 4, [[[[28, 80], [52, 80], [52, 196], [28, 196]], A.plateS]]);
    void side;
  },
  fore: (g, side, punch) => {
    fill(g, FORE, A.red, 4.5); fibers(g, FORE, -46, 46, -12, 170, 12, A.fib, 4);
    fill(g, sm([[-42, 10], [40, 4], [44, 60], [32, 124], [-30, 132], [-44, 70]], 4), A.plate, 4.5, [[sm([[8, 4], [44, 60], [32, 124], [8, 128]], 3), A.plateS], [[[-34, 20], [-20, 16], [-26, 90], [-40, 90]], A.plateL]]);
    taper(g, curve([-38, 70], [0, 80], [40, 64]), 2.2, A.plateD);
    for (const y of [140, 154]) { path(g, [[-30, y], [30, y], [28, y + 8], [-28, y + 8]]); g.fillStyle = A.plate; g.fill(); g.lineWidth = 2.6; g.strokeStyle = INK; g.stroke(); }
    fill(g, sm([[-32, -28], [32, -28], [38, 0], [0, 12], [-38, 0]], 3), A.plate, 4, [[[[6, -28], [40, -28], [40, 12], [6, 12]], A.plateS]]);   // elbow guard
    const fs = punch ? 1.3 : 1; g.save(); g.translate(0, 178); g.scale(fs, fs);
    fill(g, FIST, A.red, 4.5); fibers(g, FIST, -44, 44, -18, 56, 8, A.fib, 2);
    for (let k = 0; k < 4; k++) { const x = -27 + k * 18; fill(g, sm([[x - 9, 26], [x + 9, 26], [x + 9, 54], [x - 9, 54]], 2), A.plate, 2.8, [[[[x + 2, 26], [x + 10, 26], [x + 10, 56], [x + 2, 56]], A.plateS]]); }
    fill(g, sm([[-34, -16], [34, -16], [36, 10], [-36, 10]], 3), A.plate, 3, [[[[6, -16], [40, -16], [40, 10], [6, 10]], A.plateS]]);
    g.restore(); void side;
  },
  thigh: (g) => {
    fill(g, THIGH, A.red, 5); fibers(g, THIGH, -60, 62, -16, 236, 16, A.fib, 5);
    fill(g, sm([[-48, 4], [44, -4], [52, 70], [42, 150], [26, 200], [-26, 206], [-44, 150], [-52, 70]], 5), A.plate, 5, [[sm([[12, -4], [52, 70], [42, 150], [26, 204], [12, 204], [24, 100]], 4), A.plateS], [sm([[-38, 20], [-22, 14], [-28, 120], [-44, 116]], 3), A.plateL]]);
    taper(g, curve([-42, 110], [0, 126], [44, 104]), 2.6, A.plateD); taper(g, curve([-30, 160], [0, 172], [30, 156]), 2.2, A.plateD);
  },
  shin: (g) => {
    fill(g, SHIN, A.red, 4.5); fibers(g, SHIN, -46, 46, -4, 200, 12, A.fib, 3);
    fill(g, sm([[-32, 34], [34, 30], [36, 100], [24, 166], [-22, 172], [-34, 100]], 4), A.plate, 4.5, [[sm([[8, 30], [36, 100], [24, 168], [8, 170]], 3), A.plateS]]);
    fill(g, sm([[-44, -30], [44, -30], [50, 10], [24, 34], [-24, 34], [-50, 10]], 4), A.plate, 5, [[[[8, -30], [52, -30], [52, 36], [8, 36]], A.plateS], [[[-36, -22], [-20, -24], [-22, 0], [-38, 4]], A.plateL]]);
    fill(g, FOOT, A.red, 4.5); fibers(g, FOOT, -40, 84, 186, 236, 10, A.fib, 2);
    for (const x of [-16, 16, 46]) { path(g, [[x, 190], [x + 14, 192], [x + 18, 236], [x + 2, 236]]); g.fillStyle = A.plate; g.fill(); g.lineWidth = 2.6; g.strokeStyle = INK; g.stroke(); }
  },
};
export const drawArmored = (g: CanvasRenderingContext2D, p: Pose) => drawRig(g, armoredParts, p);

// ================================ ATTACK TITAN ================================
const E = { skin: "#c99a74", skinS: "#8c5c40", skinL: "#e6c0a0", line: "#5a3222", hair: "#231a16", hairS: "#100c0a", hairL: "#4a3a30", eye: "#e6fff0" };
const muscle = (g: CanvasRenderingContext2D, pts: P[], w = 2.2) => taper(g, pts, w, E.line);
const attackParts: Parts = {
  dims: { hipY: -450, shY: -760, shX: 124, hipX: 52, neckY: -792, up: 200, fo: 180, th: 230, sh: 210 },
  torso: (g) => {
    const base: P[] = sm([[-46, -804], [46, -804], [130, -778], [166, -734], [160, -676], [134, -620], [96, -546], [72, -486], [84, -432], [0, -412], [-84, -432], [-72, -486], [-96, -546], [-134, -620], [-160, -676], [-166, -734], [-130, -778]]);
    fill(g, base, E.skin, 5, [[sm([[40, -790], [160, -730], [150, -640], [100, -556], [76, -430], [30, -420], [60, -600]]), E.skinS]]);
    // pecs, sternum, ribs, 8-pack, obliques, serratus
    for (const s of [-1, 1]) { const M = (x: P[]) => (s < 0 ? mirX(x) : x);
      muscle(g, M(curve([6, -740], [80, -760], [146, -720])), 3); muscle(g, M(curve([8, -640], [90, -610], [148, -676])), 3.4);
      g.save(); path(g, M(sm([[8, -740], [140, -722], [146, -676], [90, -612], [8, -640]], 3))); g.clip(); path(g, M([[8, -660], [150, -690], [150, -600], [8, -600]])); g.fillStyle = "rgba(90,50,30,0.35)"; g.fill(); g.restore();
      for (let k = 0; k < 4; k++) { const y0 = -604 + k * 40; muscle(g, M(curve([6, y0 + 30], [34, y0 + 36 - k * 2], [52 - k * 2, y0 + 24])), 2.6); }
      muscle(g, M(curve([56, -600], [64, -520], [54, -446])), 2.4);
      for (let k = 0; k < 3; k++) muscle(g, M(curve([110 - k * 8, -650 + k * 26], [130 - k * 10, -640 + k * 26], [138 - k * 12, -620 + k * 28])), 2);
      muscle(g, M(curve([80, -470], [60, -440], [30, -418])), 2.4);
      muscle(g, M(curve([40, -790], [100, -776], [140, -758])), 2.2); }
    muscle(g, curve([0, -740], [2, -560], [0, -440]), 2.4);
  },
  head: (g, p) => {
    const neck: P[] = sm([[-42, 28], [42, 28], [38, -40], [-38, -40]], 3); fill(g, neck, E.skin, 4, [[[[10, -40], [42, -40], [42, 28], [10, 28]], E.skinS]]);
    for (const s of [-1, 1]) muscle(g, s < 0 ? mirX(curve([32, 26], [22, -10], [14, -36])) : curve([32, 26], [22, -10], [14, -36]), 2.4);
    const hc = -80, T = p.T;
    // a single hair lock: tapered wedge along a curve, sharp tip, shadow side + gloss line
    const lock = (root: P, ctrl: P, tip: P, w: number, dark = false, sway = 0) => {
      const sw = Math.sin(T * 2.2 + root[0] * 0.05) * sway; const c: P = [ctrl[0] + sw * 0.5, ctrl[1]], t: P = [tip[0] + sw, tip[1]];
      const pts = curve(root, c, t, 14), n = pts.length, Lp: P[] = [], Rp: P[] = [];
      pts.forEach(([x, y], i) => { const a2 = pts[Math.max(0, i - 1)], b2 = pts[Math.min(n - 1, i + 1)], dx = b2[0] - a2[0], dy = b2[1] - a2[1], l = Math.hypot(dx, dy) || 1, ww = (w / 2) * Math.pow(1 - i / (n - 1), 0.75) * (i === 0 ? 0.8 : 1);
        Lp.push([x - (dy / l) * ww, y + (dx / l) * ww]); Rp.push([x + (dy / l) * ww, y - (dx / l) * ww]); });
      const poly = [...Lp, ...Rp.reverse()];
      fill(g, poly, dark ? E.hairS : E.hair, 2.6, [[[...Lp.slice(0, n), ...pts.slice().reverse()], dark ? "#080605" : E.hairS]]);
      if (!dark) taper(g, curve([root[0] * 0.9 + c[0] * 0.1, root[1] * 0.9 + c[1] * 0.1], [c[0] * 0.9 + t[0] * 0.1, c[1]], [c[0] * 0.4 + t[0] * 0.6, c[1] * 0.4 + t[1] * 0.6], 8), Math.max(1.4, w * 0.08), E.hairL);
    };
    // back layer: locks hanging from the rim of the hair mass, falling with gravity and flaring a little
    for (const [rx, ry, cx, cy, tx, ty, w] of [[-58, -40, -104, 30, -122, 150, 44], [58, -40, 104, 26, 126, 146, 44], [-44, -60, -88, 40, -96, 176, 38], [44, -60, 90, 36, 100, 172, 38], [-64, -20, -120, 50, -150, 110, 34], [64, -20, 122, 44, 152, 104, 34], [-30, -70, -60, 60, -64, 190, 30], [30, -70, 62, 56, 68, 186, 30]] as number[][])
      lock([rx, hc + ry], [cx, hc + cy], [tx, hc + ty], w, true, 6);
    for (const [rx, ry, cx, cy, tx, ty, w] of [[-54, -50, -96, 10, -116, 120, 38], [54, -50, 98, 6, 118, 116, 38], [-40, -64, -76, 30, -84, 150, 30], [40, -64, 80, 26, 88, 146, 30]] as number[][])
      lock([rx, hc + ry], [cx, hc + cy], [tx, hc + ty], w, false, 8);
    // pointed ears sticking out
    for (const s of [-1, 1]) { const M = (x: P[]) => (s < 0 ? mirX(x) : x); fill(g, M(sm([[54, hc - 6], [80, hc - 26], [110, hc - 62], [96, hc - 14], [74, hc + 14], [56, hc + 24]], 3)), E.skin, 3.5, [[M([[62, hc], [104, hc - 54], [92, hc - 12], [70, hc + 10]]), E.skinS]]); muscle(g, M(curve([66, hc + 4], [84, hc - 16], [98, hc - 44])), 1.6); }
    // skull
    const skull: P[] = sm([[-50, hc - 62], [0, hc - 72], [50, hc - 62], [60, hc - 12], [58, hc + 30], [40, hc + 64], [0, hc + 80], [-40, hc + 64], [-58, hc + 30], [-60, hc - 12]]);
    fill(g, skull, E.skin, 5, [[sm([[24, hc - 60], [60, hc - 12], [58, hc + 30], [40, hc + 64], [14, hc + 74], [32, hc + 10]], 4), E.skinS]]);
    for (const sd of [-1, 1]) { path(g, sd < 0 ? mirX(sm([[30, hc + 8], [56, hc + 2], [52, hc + 30], [36, hc + 24]], 3)) : sm([[30, hc + 8], [56, hc + 2], [52, hc + 30], [36, hc + 24]], 3)); g.fillStyle = "rgba(110,60,40,0.4)"; g.fill(); }
    // brow ridge shadow, then the eyes: white sclera, bright green glowing iris, black pupil, dark rings
    path(g, sm([[-56, hc - 24], [0, hc - 32], [56, hc - 24], [52, hc - 4], [0, hc - 10], [-52, hc - 4]], 3)); g.fillStyle = "rgba(50,20,12,0.55)"; g.fill();
    for (const s of [-1, 1]) { const ex = s * 25, ey = hc - 4;
      g.fillStyle = "rgba(30,10,8,0.7)"; g.beginPath(); g.ellipse(ex, ey, 20, 12, s * 0.12, 0, Math.PI * 2); g.fill();                         // dark ring
      g.fillStyle = "#f6fbf6"; g.beginPath(); g.ellipse(ex, ey, 14.5, 8, s * 0.12, 0, Math.PI * 2); g.fill();
      const gl = g.createRadialGradient(ex, ey, 0, ex, ey, 20); gl.addColorStop(0, `rgba(80,255,150,${0.35 * (p.glow ?? 1)})`); gl.addColorStop(1, "rgba(80,255,150,0)"); g.fillStyle = gl; g.beginPath(); g.arc(ex, ey, 20, 0, Math.PI * 2); g.fill();
      const ig = g.createRadialGradient(ex, ey - 2, 1, ex, ey, 8); ig.addColorStop(0, "#b8ffd8"); ig.addColorStop(0.5, "#2ee68a"); ig.addColorStop(1, "#0a7a48"); g.fillStyle = ig; g.beginPath(); g.arc(ex + s * 1, ey, 7.2, 0, Math.PI * 2); g.fill(); g.lineWidth = 1.4; g.strokeStyle = INK; g.stroke();
      g.fillStyle = "#020604"; g.beginPath(); g.arc(ex + s * 1, ey, 2.8, 0, Math.PI * 2); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(ex - 2, ey - 2.6, 1.5, 0, Math.PI * 2); g.fill();
      g.lineWidth = 3.4; g.strokeStyle = INK; g.beginPath(); g.ellipse(ex, ey, 14.5, 8, s * 0.12, Math.PI * 1.05, Math.PI * 1.95); g.stroke(); g.lineWidth = 1.6; g.beginPath(); g.ellipse(ex, ey, 14.5, 8, s * 0.12, 0.1, Math.PI * 0.9); g.stroke();
      taper(g, s < 0 ? mirX(curve([6, hc - 22], [26, hc - 32], [50, hc - 18])) : curve([6, hc - 22], [26, hc - 32], [50, hc - 18]), 4); }
    muscle(g, curve([4, hc + 4], [9, hc + 18], [3, hc + 26]), 2.2); path(g, [[-9, hc + 26], [0, hc + 22], [9, hc + 26], [0, hc + 30]]); g.fillStyle = E.skinS; g.fill();
    // the grin: teeth rows curving up into the cheeks, framed by jagged red gums; jaw opens with p.jaw (tongue shows)
    const jd = (p.jaw ?? 0) * 34, my = hc + 48, mw = 50;
    const up = (k: number): number => my - 4 - 22 * k * k, lo = (k: number): number => up(k) + 22 + jd * (1 - k * k);
    const outer: P[] = []; for (let i = 0; i <= 24; i++) { const k = -1 + i / 12; outer.push([k * mw, up(k) - 6 - (i % 3 === 1 ? 3 + 2 * Math.abs(Math.sin(i * 1.7)) : 0)]); } for (let i = 24; i >= 0; i--) { const k = -1 + i / 12; outer.push([k * mw, lo(k) + 6 + (i % 3 === 2 ? 3 + 2 * Math.abs(Math.sin(i * 2.3)) : 0)]); }
    fill(g, outer, "#b8323a", 3, [[[[-mw, my + 4], [mw, my + 4], [mw, my + 60], [-mw, my + 60]], "#8a1a24"]]);
    const hole: P[] = []; for (let i = 0; i <= 24; i++) { const k = -1 + i / 12; hole.push([k * mw * 0.96, up(k)]); } for (let i = 24; i >= 0; i--) { const k = -1 + i / 12; hole.push([k * mw * 0.96, lo(k)]); }
    path(g, hole); g.fillStyle = "#2a0608"; g.fill();
    g.save(); path(g, hole); g.clip();
    if (jd > 4) { g.fillStyle = "#d8505e"; g.beginPath(); g.ellipse(0, lo(0) - 6, mw * 0.5, 8 + jd * 0.2, 0, 0, Math.PI * 2); g.fill(); }
    for (let k = -7; k <= 7; k++) { const kk = k / 7.6, x = kk * mw, tw = 6.6, hu = up(kk), hl = lo(kk); g.fillStyle = "#fbf7ea"; g.strokeStyle = "#5a3020"; g.lineWidth = 1.3;
      g.beginPath(); g.roundRect(x - tw / 2, hu - 2, tw, 13 - Math.abs(k) * 0.5, 2); g.fill(); g.stroke(); g.beginPath(); g.roundRect(x - tw / 2, hl - 11 + Math.abs(k) * 0.5, tw, 13 - Math.abs(k) * 0.5, 2); g.fill(); g.stroke(); }
    g.restore();
    const cap: P[] = sm([[-68, hc - 24], [-66, hc - 72], [-34, hc - 98], [0, hc - 104], [34, hc - 98], [66, hc - 72], [68, hc - 24], [52, hc - 46], [24, hc - 58], [0, hc - 54], [-24, hc - 58], [-52, hc - 46]], 5);
    fill(g, cap, E.hair, 4, [[sm([[20, hc - 96], [66, hc - 70], [68, hc - 26], [46, hc - 48]], 3), E.hairS]]);
    taper(g, curve([-40, hc - 84], [0, hc - 100], [40, hc - 84]), 2.4, E.hairL);
    for (const [rx, ry, cx, cy, tx, ty, w] of [[-6, -100, -60, -92, -86, -6, 30], [6, -100, 62, -94, 90, -10, 30], [-20, -96, -56, -70, -70, 30, 24], [20, -96, 58, -72, 74, 24, 24]] as number[][])
      lock([rx, hc + ry], [cx, hc + cy], [tx, hc + ty], w, false, 4);
    // front locks: over the forehead, one between the eyes, side locks down past the jaw
    for (const [rx, cx, cy, tx, ty, w] of [[-14, -30, hc - 30, -16, hc + 10, 22], [8, 22, hc - 38, 4, hc + 2, 18], [-34, -60, hc - 20, -62, hc + 74, 24], [34, 62, hc - 22, 66, hc + 70, 24], [-24, -44, hc - 40, -40, hc - 6, 18], [26, 46, hc - 44, 44, hc - 10, 18]] as number[][])
      lock([rx, hc - 80], [cx, cy], [tx, ty], w, false, 4);
  },
  upper: (g) => {
    fill(g, UPPER, E.skin, 4.5, [[sm([[10, -40], [62, 0], [52, 112], [32, 206], [12, 206], [30, 100]], 4), E.skinS]]);
    fill(g, DELT, E.skin, 4, [[sm([[14, -50], [56, -32], [62, 18], [44, 62], [16, 60], [34, 0]], 4), E.skinS], [sm([[-30, -40], [-6, -54], [0, -30], [-24, -16]], 3), E.skinL]]);
    muscle(g, curve([-46, 30], [0, 70], [46, 52]), 2.6);                   // deltoid edge
    muscle(g, curve([-40, 90], [-50, 140], [-30, 196]), 2.4);              // biceps
    muscle(g, curve([30, 100], [46, 150], [26, 200]), 2);                  // triceps
    muscle(g, curve([-14, 120], [-6, 160], [-16, 190]), 1.6);
  },
  fore: (g, side, punch) => {
    fill(g, FORE, E.skin, 4.5, [[sm([[8, -10], [44, 30], [40, 90], [24, 170], [6, 170], [20, 80]], 4), E.skinS]]);
    muscle(g, curve([-36, 20], [-26, 70], [-20, 140]), 2.4); muscle(g, curve([10, 4], [30, 50], [22, 110]), 2); muscle(g, curve([-18, 100], [-6, 130], [-10, 160]), 1.6);
    fill(g, sm([[-30, -26], [30, -26], [36, 0], [0, 12], [-36, 0]], 3), E.skin, 3.5, [[[[4, -26], [40, -26], [40, 12], [4, 12]], E.skinS]]);    // elbow cap
    const fs = punch ? 1.3 : 1; g.save(); g.translate(0, 178); g.scale(fs, fs);
    fill(g, FIST, E.skin, 4.5, [[[[8, -18], [46, -18], [46, 56], [8, 56]], E.skinS]]);
    for (let k = 0; k < 4; k++) { const x = -27 + k * 18; fill(g, sm([[x - 9, 30], [x + 9, 30], [x + 9, 54], [x - 9, 54]], 2), E.skin, 2.6, [[[[x + 2, 30], [x + 10, 30], [x + 10, 56], [x + 2, 56]], E.skinS]]); }
    fill(g, sm([[side * 0 - 40, 0], [-16, -6], [-10, 20], [-36, 28]], 3), E.skin, 3, [[[[-30, 10], [-10, 10], [-10, 28], [-30, 28]], E.skinS]]);   // thumb
    muscle(g, curve([-34, 8], [0, 18], [36, 8]), 2);
    g.restore();
  },
  thigh: (g) => {
    fill(g, THIGH, E.skin, 5, [[sm([[16, -16], [62, 50], [46, 190], [36, 236], [16, 236], [32, 110]], 4), E.skinS], [sm([[-40, 10], [-20, 0], [-26, 110], [-46, 110]], 3), E.skinL]]);
    muscle(g, curve([-44, 20], [-50, 120], [-20, 216]), 2.8); muscle(g, curve([34, 10], [10, 110], [24, 200]), 2.4); muscle(g, curve([-10, 30], [0, 120], [-4, 190]), 1.8);
    muscle(g, curve([-30, 190], [0, 214], [30, 190]), 2.6);
  },
  shin: (g) => {
    fill(g, SHIN, E.skin, 4.5, [[sm([[8, -4], [46, 50], [26, 170], [22, 200], [8, 200], [24, 80]], 4), E.skinS]]);
    muscle(g, curve([-40, 30], [-46, 90], [-24, 150]), 2.6); muscle(g, curve([-6, 20], [-2, 100], [-10, 180]), 1.8);
    fill(g, KNEE, E.skin, 4, [[[[6, -24], [44, -24], [44, 30], [6, 30]], E.skinS]]); muscle(g, curve([-24, 10], [0, 22], [24, 10]), 2);
    fill(g, FOOT, E.skin, 4.5, [[[[14, 186], [86, 186], [86, 236], [14, 236]], E.skinS]]);
    for (const x of [34, 50, 64]) muscle(g, [[x, 218], [x + 5, 234]], 1.8);
  },
};
export const drawAttack = (g: CanvasRenderingContext2D, p: Pose) => drawRig(g, attackParts, p);
