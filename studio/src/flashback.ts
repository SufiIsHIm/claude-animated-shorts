// Flashback panels for Obito vs Akainu, redrawn from the owner's references at the same angle and pose.
// Each draws in its reference's own pixel space; the caller scales it into a panel. `t` gives the slight motion.
//  • acePunch  (825×413): Akainu's magma fist through Ace's chest as Ace shields Luffy (Marineford, ep. 483).
//  • luffyAce  (500×250): Luffy screaming over Ace's burnt back on the ice.
//  • wbFace    (640×568): the magma fist melting half of Whitebeard's head (ch. 576).
//  • punkHazard(140×138): Aokiji (ice) vs Akainu (magma), the ten-day fight.
import { P, Ctx, INK, sm, fillShape, taper, curve, line, dot, rnd } from "./ink";

const flick = (t: number, k: number) => Math.abs(Math.sin(t * 9 + k * 1.7)) * 0.6 + Math.abs(Math.sin(t * 5.3 + k * 2.9)) * 0.4;

/** yellow fire tongues licking outward/upward from an outline (Ace's flame body, the magma fist halo) */
const flameRim = (g: Ctx, pts: P[], t: number, len: number, n: number, col = "rgba(255,234,110,0.92)", hot = "rgba(255,252,214,0.95)") => {
  let cx = 0, cy = 0; for (const [x, y] of pts) { cx += x; cy += y; } cx /= pts.length; cy /= pts.length;
  for (let k = 0; k < n; k++) { const u = (k + rnd(k, 3) * 0.5) / n, f = u * pts.length, i = Math.floor(f) % pts.length, fr = f - Math.floor(f), a = pts[i], b = pts[(i + 1) % pts.length];
    const px = a[0] + (b[0] - a[0]) * fr, py = a[1] + (b[1] - a[1]) * fr; let nx = px - cx, ny = py - cy; const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
    const L = len * (0.4 + 0.9 * flick(t, k)) * (ny < 0.2 ? 1.2 : 0.7), dx = nx * 0.55, dy = ny * 0.55 - 0.75, dl = Math.hypot(dx, dy), w = len * 0.22;
    const tx = px + (dx / dl) * L + Math.sin(t * 13 + k) * w, ty = py + (dy / dl) * L;
    g.beginPath(); g.moveTo(px - ny * w, py + nx * w); g.quadraticCurveTo((px + tx) / 2 + Math.sin(t * 8 + k * 2) * w * 1.4, (py + ty) / 2, tx, ty); g.quadraticCurveTo((px + tx) / 2 - Math.sin(t * 7 + k) * w * 0.6, (py + ty) / 2 + w * 0.4, px + ny * w, py - nx * w); g.closePath();
    g.fillStyle = k % 4 ? col : hot; g.fill(); }
};
/** soft anime smoke cloud: overlapping puffs, light tops, darker undersides */
const cloud = (g: Ctx, x: number, y: number, r: number, t: number, base: string, lite: string, seed: number, n = 7) => {
  for (let i = 0; i < n; i++) { const a = rnd(seed + i, 1) * Math.PI * 2, d = r * 0.7 * rnd(seed + i, 2), rr = r * (0.45 + 0.35 * rnd(seed + i, 3)) * (1 + 0.04 * Math.sin(t * 1.3 + i));
    const px = x + Math.cos(a) * d + Math.sin(t * 0.6 + i) * r * 0.04, py = y + Math.sin(a) * d * 0.6;
    const gr = g.createLinearGradient(0, py - rr, 0, py + rr); gr.addColorStop(0, lite); gr.addColorStop(0.6, base); g.fillStyle = gr; g.beginPath(); g.arc(px, py, rr, 0, Math.PI * 2); g.fill(); }
};
/** one curled anime magma flame (red lobe, orange/yellow inner crescent), as in the black magma smoke */
const magmaLick = (g: Ctx, x: number, y: number, r: number, a: number, t: number, k: number) => {
  g.save(); g.translate(x, y); g.rotate(a + Math.sin(t * 1.6 + k) * 0.12); const s = 1 + 0.08 * Math.sin(t * 4 + k); g.scale(s, s);
  g.beginPath(); g.moveTo(-r, r * 0.3); g.bezierCurveTo(-r * 1.1, -r * 0.6, -r * 0.2, -r * 1.2, r * 0.5, -r * 1.3); g.bezierCurveTo(r * 0.1, -r * 0.8, r * 1.1, -r * 0.5, r * 0.9, r * 0.3); g.bezierCurveTo(r * 0.6, r * 0.9, -r * 0.6, r * 0.9, -r, r * 0.3); g.closePath();
  g.fillStyle = "#d42a14"; g.fill();
  g.beginPath(); g.moveTo(-r * 0.6, r * 0.25); g.bezierCurveTo(-r * 0.5, -r * 0.3, 0, -r * 0.6, r * 0.3, -r * 0.7); g.bezierCurveTo(r * 0.05, -r * 0.3, r * 0.6, -r * 0.1, r * 0.5, r * 0.3); g.closePath(); g.fillStyle = "#f2781c"; g.fill();
  g.beginPath(); g.ellipse(-r * 0.1, r * 0.1, r * 0.35, r * 0.16, -0.5, 0, Math.PI * 2); g.fillStyle = "#ffc23a"; g.fill(); g.restore();
};

// ------------------------------------------------------------------ Ace punch (825×413)
export const acePunch = (g: Ctx, t: number) => {
  g.save(); g.lineJoin = "round"; g.lineCap = "round";
  const sky = g.createLinearGradient(0, 0, 0, 413); sky.addColorStop(0, "#8a8aa2"); sky.addColorStop(1, "#aeaec2"); g.fillStyle = sky; g.fillRect(0, 0, 825, 413);
  // Akainu's coat sweeping out behind (white outer, grey shade, dark red lining)
  fillShape(g, sm([[22, 244], [120, 206], [250, 196], [300, 226], [262, 320], [196, 413], [70, 413], [46, 320]], 4), "#d6d8e2", 2, [[sm([[120, 300], [262, 250], [262, 320], [196, 413], [100, 413]], 3), "#9a9cb0"]]);
  fillShape(g, sm([[128, 300], [236, 246], [270, 330], [236, 413], [120, 413]], 3), "#701414", 2, [[[[200, 330], [270, 330], [236, 413], [190, 413]], "#4a0a0c"]]);
  fillShape(g, sm([[628, 246], [700, 296], [690, 334], [612, 322]], 2), "#5c5e70", 2);
  // black magma smoke with curling red flames, slowly churning
  fillShape(g, sm([[0, 0], [336, 0], [346, 58], [334, 120], [300, 170], [262, 200], [200, 214], [130, 204], [60, 222], [0, 214]], 6), "#140808", 0);
  const L: [number, number, number, number][] = [[30, 20, 26, -0.4], [96, 30, 30, 0.2], [170, 24, 22, -0.2], [240, 30, 24, 0.5], [300, 70, 20, 0.1], [60, 80, 28, 0.3], [140, 90, 26, -0.5], [220, 96, 30, 0.2], [290, 120, 22, -0.3], [30, 140, 24, 0.4], [100, 150, 28, -0.1], [180, 160, 26, 0.6], [250, 170, 20, -0.2], [70, 196, 18, 0.1], [150, 196, 16, -0.4], [320, 30, 16, 0.3]];
  L.forEach(([x, y, r, a], k) => magmaLick(g, x + Math.sin(t * 0.7 + k) * 3, y - ((t * 6 + k * 5) % 10), r, a, t, k));
  // Akainu leaning in: cap, MARINE band, scowling shadowed face, the flowered shirt and the white coat collar
  fillShape(g, sm([[396, 0], [446, 0], [440, 110], [410, 124], [394, 60]], 3), "#e8eaf0", 2, [[[[424, 0], [446, 0], [440, 110], [424, 116]], "#b4b8c8"]]);
  fillShape(g, sm([[384, 54], [412, 58], [406, 112], [384, 106]], 2), "#9a1622", 1.6); for (let i = 0; i < 6; i++) dot(g, 388 + rnd(i, 1) * 18, 62 + rnd(i, 2) * 44, 3, "#e89aa8");
  fillShape(g, sm([[336, 44], [394, 46], [392, 88], [380, 114], [356, 120], [338, 94]], 3), "#b07a5c", 2, [[sm([[336, 44], [394, 46], [392, 62], [338, 66]], 2), "#7a4a36"]]);
  line(g, [[346, 70], [362, 66]], 2.4); line(g, [[370, 66], [386, 70]], 2.4); line(g, [[358, 100], [372, 100]], 2); taper(g, curve([344, 80], [352, 96], [356, 110]), 1.6, "#5a3020");
  fillShape(g, sm([[324, 32], [334, 6], [370, 0], [408, 8], [418, 40], [400, 48], [340, 48]], 3), "#f2f4f8", 2, [[[[380, 0], [408, 8], [418, 40], [390, 46]], "#c8ccd8"]]);
  fillShape(g, [[338, 20], [406, 24], [404, 42], [340, 42]], "#2f8a78", 1.6);
  g.save(); g.font = "900 13px 'Arial Black', sans-serif"; g.fillStyle = "#e8f4f0"; g.translate(372, 37); g.rotate(0.05); g.textAlign = "center"; g.fillText("MARINE", 0, 0); g.restore();
  // Ace: body glowing in his own flames, gritting his teeth, shielding Luffy
  const sk = "#dca27a", sks = "#a86a4a";
  const aceBody: P[] = [[300, 168], [352, 138], [480, 148], [522, 168], [548, 214], [562, 252], [500, 252], [480, 300], [440, 342], [300, 334], [286, 413], [236, 413], [246, 300], [256, 270], [238, 264], [270, 196]];
  flameRim(g, aceBody, t, 34, 70);
  fillShape(g, sm([[300, 244], [482, 250], [492, 300], [442, 342], [300, 334], [270, 300]], 3), "#1c181e", 2, [[[[400, 300], [492, 300], [442, 342], [400, 340]], "#0c0a0e"]]);
  fillShape(g, sm([[250, 290], [292, 300], [286, 360], [272, 413], [236, 413], [244, 350]], 3), sk, 2, [[[[270, 300], [292, 300], [286, 360], [272, 413], [260, 413]], sks]]);
  fillShape(g, sm([[300, 170], [322, 222], [272, 252], [258, 278], [240, 266], [254, 230], [276, 194]], 3), sk, 2, [[[[290, 210], [322, 222], [272, 252], [262, 240]], sks]]);
  fillShape(g, sm([[302, 170], [352, 140], [420, 150], [482, 150], [520, 170], [520, 212], [490, 250], [410, 256], [350, 250], [322, 222]], 4), sk, 2, [[sm([[440, 200], [520, 212], [490, 250], [420, 256]], 2), sks]]);
  taper(g, curve([380, 180], [410, 196], [440, 186]), 2, sks); taper(g, curve([360, 210], [384, 224], [400, 240]), 1.6, sks);
  fillShape(g, sm([[500, 160], [526, 176], [546, 216], [562, 250], [548, 260], [530, 226], [506, 196]], 3), sk, 2, [[[[520, 200], [546, 216], [562, 250], [548, 260]], sks]]);
  fillShape(g, [[528, 204], [546, 198], [552, 214], [534, 220]], "#c85a24", 1.4);
  fillShape(g, [[340, 244], [412, 250], [412, 262], [340, 258]], "#6a4022", 1.6); fillShape(g, [[364, 262], [392, 263], [392, 278], [364, 277]], "#8a8e98", 1.4);
  g.save(); g.font = "900 9px 'Arial Black', sans-serif"; g.fillStyle = "#1a1214"; g.fillText("ACE", 368, 274); g.restore();
  // Ace's head: black hair falling forward, eyes squeezed, teeth clenched
  fillShape(g, sm([[396, 108], [420, 88], [462, 92], [492, 114], [502, 142], [486, 168], [470, 160], [454, 178], [440, 152], [420, 162], [400, 140]], 4), "#141016", 2);
  fillShape(g, sm([[430, 128], [470, 124], [476, 154], [456, 176], [436, 160]], 3), sk, 2, [[[[460, 124], [476, 154], [456, 176], [462, 150]], sks]]);
  line(g, [[438, 140], [452, 144]], 2.4); line(g, [[458, 142], [470, 138]], 2.4);
  fillShape(g, [[442, 154], [468, 150], [468, 160], [444, 164]], "#fbf8f0", 1.6); line(g, [[444, 158], [468, 155]], 1.2);
  for (let i = 0; i < 6; i++) dot(g, 444 + i * 4, 135 + (i % 2) * 2, 1.2, "#7a4a30");
  // the magma fist bursting out of his chest, facing us, knuckles first
  const fx = 432 + Math.sin(t * 3) * 1.5, fy = 214;
  const halo: P[] = []; for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2; halo.push([fx + Math.cos(a) * 46, fy + Math.sin(a) * 40]); }
  flameRim(g, halo, t + 2, 26, 36);
  const gl = g.createRadialGradient(fx, fy, 4, fx, fy, 70); gl.addColorStop(0, "rgba(255,240,160,0.9)"); gl.addColorStop(1, "rgba(255,200,60,0)"); g.fillStyle = gl; g.beginPath(); g.arc(fx, fy, 70, 0, Math.PI * 2); g.fill();
  fillShape(g, sm([[fx - 38, fy - 22], [fx - 6, fy - 34], [fx + 30, fy - 28], [fx + 40, fy], [fx + 30, fy + 30], [fx - 8, fy + 34], [fx - 36, fy + 20]], 3), "#c82a14", 2.2, [[sm([[fx, fy + 10], [fx + 40, fy], [fx + 30, fy + 30], [fx - 8, fy + 34]], 2), "#7a120a"]], "#3a0606");
  for (let k = 0; k < 4; k++) { const kx = fx - 26 + k * 17, ky = fy - 20 + Math.abs(k - 1.5) * 2;
    fillShape(g, sm([[kx - 8, ky - 6], [kx + 8, ky - 7], [kx + 9, ky + 16], [kx - 7, ky + 18]], 2), "#e8501c", 1.6, [[[[kx - 8, ky + 4], [kx + 9, ky + 4], [kx + 9, ky + 16], [kx - 7, ky + 18]], "#a8200e"]], "#3a0606");
    dot(g, kx, ky - 1, 4, "#ffd860"); }
  fillShape(g, sm([[fx - 34, fy + 4], [fx - 6, fy + 12], [fx + 16, fy + 20], [fx - 4, fy + 28], [fx - 32, fy + 20]], 2), "#d8401a", 1.6, [], "#3a0606"); dot(g, fx - 16, fy + 14, 3, "#ffc040");
  // Luffy: face buried in Ace's arm, straw hat on his back, fur-trimmed red shorts
  fillShape(g, sm([[408, 300], [452, 294], [462, 330], [414, 342]], 2), "#f2efe8", 1.6); for (let i = 0; i < 7; i++) line(g, [[410 + i * 7, 300], [404 + i * 7, 340]], 1, "#b8b4ac");
  fillShape(g, sm([[420, 320], [482, 310], [494, 372], [440, 392]], 3), "#b82222", 2, [[[[460, 340], [494, 372], [440, 392]], "#7a1414"]]);
  fillShape(g, sm([[406, 330], [440, 340], [404, 413], [368, 413]], 2), sk, 2, [[[[420, 340], [440, 340], [404, 413], [390, 413]], sks]]);
  fillShape(g, sm([[540, 282], [640, 300], [654, 350], [610, 413], [520, 413], [530, 330]], 3), "#e8c428", 2, [[[[600, 330], [654, 350], [610, 413], [570, 413]], "#b88a10"]]);
  fillShape(g, sm([[518, 286], [562, 276], [584, 300], [546, 322]], 2), sk, 2, [[[[548, 300], [584, 300], [546, 322]], sks]]);
  g.save(); g.translate(584, 372); g.rotate(-0.25); fillShape(g, sm([[-74, 0], [-60, -46], [0, -58], [60, -46], [74, 0], [56, 40], [0, 52], [-56, 40]], 4), "#e6c66e", 2, [[[[20, -50], [74, 0], [56, 40], [10, 50]], "#c29a3e"]]);
  g.beginPath(); g.ellipse(0, -2, 64, 34, 0, 0.2, Math.PI - 0.2); g.lineWidth = 12; g.strokeStyle = "#b82020"; g.stroke(); g.restore();
  const hair: P[] = []; for (let i = 0; i < 13; i++) { const a = -2.6 + (i / 12) * 3.6, r = i % 2 ? 36 : 54 + 4 * Math.sin(t * 6 + i); hair.push([604 + Math.cos(a) * r, 250 + Math.sin(a) * r * 0.9]); }
  fillShape(g, hair, "#141016", 2); fillShape(g, sm([[566, 262], [596, 256], [604, 290], [580, 300]], 2), sk, 1.8, [[[[590, 256], [604, 290], [592, 296]], sks]]);
  // ash flecks + grey battle smoke rolling in front
  for (let i = 0; i < 10; i++) { const x = (rnd(i, 1) * 825 + t * 30) % 825, y = 60 + rnd(i, 2) * 300 - t * 10; g.fillStyle = "#f6e6a0"; g.save(); g.translate(x, y); g.rotate(t + i); g.fillRect(-3, -1.5, 6, 3); g.restore(); }
  cloud(g, 40, 330, 90, t, "#8e949c", "#b8bcc4", 3, 8); cloud(g, 130, 400, 70, t, "#8e949c", "#b8bcc4", 9); cloud(g, 760, 360, 90, t, "#8e949c", "#b8bcc4", 17, 8); cloud(g, 660, 410, 60, t, "#8e949c", "#b8bcc4", 23);
  g.restore();
};

// ------------------------------------------------------------------ Luffy over Ace (500×250)
export const luffyAce = (g: Ctx, t: number) => {
  g.save(); g.lineJoin = "round"; g.lineCap = "round";
  const bg = g.createLinearGradient(0, 0, 500, 250); bg.addColorStop(0, "#eef6fa"); bg.addColorStop(1, "#c8e2ee"); g.fillStyle = bg; g.fillRect(0, 0, 500, 250);
  // the cracked, bubbled ice: big translucent domes
  for (const [x, y, r] of [[60, 70, 60], [170, 160, 70], [300, 110, 50], [330, 20, 40], [420, 70, 50], [440, 200, 55], [100, 220, 50], [250, 220, 50], [370, 180, 40]] as [number, number, number][]) {
    const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r); gr.addColorStop(0, "rgba(255,255,255,0.35)"); gr.addColorStop(0.8, "rgba(140,190,214,0.35)"); gr.addColorStop(1, "rgba(100,150,180,0.5)");
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); g.lineWidth = 1.2; g.strokeStyle = "rgba(90,140,170,0.45)"; g.stroke(); }
  const sk = "#d8a882", sks = "#a87458", sh = Math.sin(t * 40) * 0.8;
  g.save(); g.translate(sh, 0);
  // Luffy kneeling, head thrown back: straw hat on his back, red shorts, fists clenched on his knees
  fillShape(g, sm([[150, 114], [200, 100], [250, 118], [262, 166], [230, 176], [206, 150], [184, 186], [150, 196], [144, 150]], 4), "#b84a40", 1.6, [[[[206, 150], [262, 166], [230, 176]], "#8a3028"]]);
  fillShape(g, sm([[150, 70], [210, 58], [232, 76], [236, 120], [200, 128], [154, 124], [146, 96]], 3), "#e2c04a", 1.6, [[[[200, 96], [236, 120], [200, 128]], "#b8902a"]]);
  g.save(); g.translate(168, 58); g.rotate(-0.5); fillShape(g, sm([[-26, 0], [-20, -20], [0, -26], [20, -20], [26, 0], [16, 18], [-16, 18]], 3), "#d8b860", 1.6, [[[[0, -24], [26, 0], [16, 18], [0, 18]], "#b0903a"]]);
  g.beginPath(); g.ellipse(0, -2, 22, 10, 0, 0.1, Math.PI - 0.1); g.lineWidth = 5; g.strokeStyle = "#b02020"; g.stroke(); g.restore();
  fillShape(g, sm([[150, 84], [170, 76], [178, 150], [168, 186], [156, 184], [158, 140]], 3), sk, 1.6, [[[[166, 100], [178, 150], [168, 186]], sks]]);
  fillShape(g, sm([[222, 60], [240, 68], [262, 140], [264, 152], [250, 154], [232, 100]], 3), sk, 1.6, [[[[240, 90], [262, 140], [250, 154]], sks]]);
  for (const [x, y] of [[164, 182], [258, 152]] as P[]) { fillShape(g, sm([[x - 9, y - 6], [x + 9, y - 7], [x + 10, y + 8], [x - 8, y + 9]], 2), sk, 1.4); for (let i = 0; i < 5; i++) dot(g, x - 12 + i * 5, y - 9 + (i % 2) * 3, 3, "#f4f2ee"); }
  // the head: spiky hair, eyes squeezed shut with tears, mouth wide open in a scream
  const hd: P[] = []; for (let i = 0; i < 15; i++) { const a = -3.1 + (i / 14) * 3.2, r = i % 2 ? 26 : 38 + 3 * Math.sin(t * 7 + i); hd.push([198 + Math.cos(a) * r, 42 + Math.sin(a) * r]); }
  fillShape(g, hd, "#141016", 1.6);
  const mo = 1 + 0.06 * Math.sin(t * 22);
  fillShape(g, sm([[172, 36], [222, 28], [230, 62], [222, 96], [196, 104], [176, 88], [168, 60]], 3), sk, 1.6, [[[[216, 30], [230, 62], [222, 96], [214, 96]], sks]]);
  fillShape(g, sm([[184, 62], [214, 56], [220, 80 * mo], [204, 98 * mo], [188, 90 * mo], [180, 74]], 3), "#5a1a20", 1.8); fillShape(g, sm([[192, 82 * mo], [212, 78 * mo], [206, 96 * mo], [194, 94 * mo]], 2), "#e07888", 0);
  fillShape(g, [[186, 62], [214, 56], [214, 62], [188, 68]], "#f8f6f0", 0);
  line(g, [[180, 46], [194, 50]], 2); line(g, [[204, 46], [218, 40]], 2); line(g, [[190, 52], [186, 58], [180, 64]], 1.2, "#7ab8d8");
  for (let i = 0; i < 3; i++) { const u = (t * 1.4 + i / 3) % 1; dot(g, 214 + u * 8, 46 + u * 40, 2.2 * (1 - u * 0.5), "rgba(150,210,240,0.9)"); }
  dot(g, 182, 66, 1.6, "#7a4a30"); dot(g, 196, 32, 1.6, "#a85a40");
  g.restore();
  // Ace lying face down: black hair, scarred back with the burnt hole, arm stretched out on the ice
  fillShape(g, sm([[232, 196], [300, 186], [360, 200], [430, 226], [436, 240], [372, 236], [340, 250], [244, 250]], 4), sk, 1.6, [[[[300, 230], [372, 236], [340, 250], [280, 250]], sks]]);
  fillShape(g, sm([[350, 208], [420, 222], [446, 234], [438, 244], [404, 236], [360, 228]], 3), sk, 1.6);
  for (let i = 0; i < 4; i++) line(g, [[432 + i * 3, 234], [440 + i * 3, 244]], 0.8, sks);
  const bh = g.createRadialGradient(298, 232, 2, 298, 232, 26); bh.addColorStop(0, "#1a0a10"); bh.addColorStop(0.6, "#3a1424"); bh.addColorStop(1, "rgba(110,60,100,0)"); g.fillStyle = bh; g.beginPath(); g.ellipse(298, 232, 26, 20, 0.2, 0, Math.PI * 2); g.fill();
  for (let i = 0; i < 8; i++) { const a = rnd(i, 4) * Math.PI * 2; dot(g, 298 + Math.cos(a) * 24, 232 + Math.sin(a) * 18, 2 + 2 * rnd(i, 5), "#4a2040"); }
  for (let i = 0; i < 9; i++) line(g, [[250 + i * 15, 214 + rnd(i, 6) * 20], [256 + i * 15, 218 + rnd(i, 6) * 20]], 1, "#8a4a3a");
  const ah: P[] = []; for (let i = 0; i < 15; i++) { const a = -3.4 + (i / 14) * 3.6, r = i % 2 ? 24 : 34; ah.push([236 + Math.cos(a) * r, 186 + Math.sin(a) * r * 0.9]); }
  fillShape(g, ah, "#141016", 1.6);
  // blue ash flecks drifting
  for (let i = 0; i < 16; i++) { const x = (rnd(i, 1) * 500 + t * 14 * (1 + rnd(i, 2))) % 500, y = (rnd(i, 3) * 250 + t * 8) % 250; g.save(); g.translate(x, y); g.rotate(t * 2 + i); g.fillStyle = "#1e3a6a"; g.fillRect(-2.5, -1, 5, 2); g.restore(); }
  g.restore();
};

// ------------------------------------------------------------------ Whitebeard's face (640×568), coloured-manga look
export const wbFace = (g: Ctx, t: number) => {
  g.save(); g.lineJoin = "round"; g.lineCap = "round";
  g.fillStyle = "#f6f2ea"; g.fillRect(0, 0, 640, 568);
  // ink-hatched storm clouds left and right
  const inkCloud = (x: number, y: number, r: number, seed: number) => { for (let i = 0; i < 6; i++) { const a = rnd(seed + i, 1) * Math.PI - Math.PI, d = r * 0.6 * rnd(seed + i, 2), rr = r * (0.35 + 0.3 * rnd(seed + i, 3)), px = x + Math.cos(a) * d * 1.4 + Math.sin(t * 0.5 + i) * 3, py = y + Math.sin(a) * d * 0.6;
    g.beginPath(); g.arc(px, py, rr, Math.PI, 0); g.fillStyle = "#e8e6e2"; g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); for (let k = 0; k < 6; k++) { const aa = Math.PI + (k + 1) * (Math.PI / 7); line(g, [[px + Math.cos(aa) * rr * 0.9, py + Math.sin(aa) * rr * 0.9], [px + Math.cos(aa) * rr * 0.55, py + Math.sin(aa) * rr * 0.55]], 1.2, "#5a5a5a"); } } };
  inkCloud(100, 90, 70, 1); inkCloud(210, 70, 60, 8); inkCloud(600, 160, 80, 15); inkCloud(560, 240, 70, 22);
  for (let i = 0; i < 6; i++) line(g, [[20, 130 + i * 18], [250, 200 + i * 12]], 1.4, "#8a8a8a");
  // ship rail lower left
  fillShape(g, [[0, 250], [70, 240], [140, 300], [130, 330], [0, 420]], "#7a6a3a", 2.4, [[[[0, 290], [120, 316], [0, 420]], "#4a3e1e"]]);
  // Whitebeard's shoulders + chest
  fillShape(g, sm([[150, 300], [250, 260], [400, 280], [470, 330], [420, 568], [150, 568], [120, 400]], 4), "#d8b48a", 2.6, [[sm([[150, 300], [250, 300], [270, 568], [150, 568], [120, 400]], 3), "#a88058"]]);
  // head: bandana + face; the top-right half is burnt away by the magma fist (ragged, dark red, smoking)
  const T = Math.min(1, t / 1.2); // the melt spreads in during the first beat
  fillShape(g, sm([[262, 180], [300, 150], [370, 140], [410, 170], [412, 240], [390, 300], [330, 316], [276, 296], [256, 240]], 4), "#e2c49a", 2.6, [[sm([[256, 240], [300, 260], [330, 316], [276, 296]], 2), "#b48a62"]]);
  fillShape(g, sm([[258, 196], [300, 150], [372, 138], [412, 170], [404, 194], [330, 188]], 3), "#141016", 2.4);
  // the iconic crescent moustache (pale blue-white, inked)
  const ms = Math.sin(t * 2) * 1.5;
  fillShape(g, sm([[112, 214 + ms], [170, 262], [250, 286], [330, 262], [356, 236], [330, 250], [250, 266], [180, 246]], 4), "#a8b6dc", 2.6, [[sm([[180, 254], [250, 280], [330, 258], [330, 250], [250, 266]], 2), "#7a8ab8"]]);
  line(g, [[300, 222], [322, 214]], 3); taper(g, curve([292, 236], [300, 248], [310, 244]), 2, "#7a5a3a");
  for (let i = 0; i < 6; i++) line(g, [[266, 214 + i * 6], [290, 210 + i * 6]], 1, "#9a7a5a");
  // burnt half: the dashed diagonal from the owner's note, everything above-right of it seared
  g.save(); g.beginPath(); sm([[262, 180], [300, 150], [370, 136], [414, 166], [416, 240], [394, 302], [330, 318], [276, 298], [256, 240]], 4).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip();
  g.beginPath(); g.moveTo(318, 120); for (let i = 0; i <= 12; i++) { const u = i / 12; g.lineTo(318 + 96 * u + (i % 2 ? 7 : -5), 222 + 84 * u + (i % 2 ? -6 : 4)); } g.lineTo(470, 330); g.lineTo(470, 110); g.closePath(); g.clip();
  const bn = g.createLinearGradient(330, 160, 430, 300); bn.addColorStop(0, "#1a0606"); bn.addColorStop(0.5, "#6a1010"); bn.addColorStop(1, "#a82a14"); g.globalAlpha = T; g.fillStyle = bn; g.fillRect(300, 110, 180, 230);
  for (let i = 0; i < 9; i++) dot(g, 340 + rnd(i, 1) * 80, 170 + rnd(i, 2) * 130, 4 + rnd(i, 3) * 6, rnd(i, 4) > 0.5 ? "#ff8a2a" : "#2a0808"); g.restore();
  for (let i = 0; i < 4; i++) { const u = (t * 0.7 + i * 0.25) % 1; line(g, [[300 + i * 8, 230], [298 + i * 8, 230 + u * 70]], 3 * (1 - u) + 1, "#7a0a0a"); }
  // the bandana horn tip flicking up, ragged burnt edge
  fillShape(g, sm([[390, 180], [420, 150], [436, 110], [440, 130], [426, 170], [404, 196]], 2), "#141016", 0);
  // Akainu's magma fist rising from the right, splashing over the face
  const col = (x: number, y: number, r: number, k: number) => { g.beginPath(); for (let i = 0; i <= 16; i++) { const a = (i / 16) * Math.PI * 2, rr = r * (1 + 0.12 * Math.sin(a * 5 + t * 3 + k)); i ? g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : g.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath();
    const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r); gr.addColorStop(0, "#f0a040"); gr.addColorStop(0.5, "#c8401c"); gr.addColorStop(1, "#7a1a0c"); g.fillStyle = gr; g.fill(); g.lineWidth = 2; g.strokeStyle = "#3a0606"; g.stroke(); };
  const blobs: [number, number, number][] = [[300, 470, 90], [370, 430, 80], [250, 410, 70], [400, 370, 60], [360, 330, 56], [420, 300, 46], [440, 260, 40], [450, 220, 34], [330, 520, 80], [420, 500, 70]];
  blobs.forEach(([x, y, r], k) => col(x + Math.sin(t * 1.5 + k) * 3, y + Math.cos(t * 1.2 + k) * 3, r, k));
  for (let k = 0; k < 14; k++) { const x = 360 + rnd(k, 1) * 120, y = 220 + rnd(k, 2) * 230; g.beginPath(); g.ellipse(x, y, 6 + 6 * rnd(k, 3), 3 + 3 * rnd(k, 4), rnd(k, 5) * 3, 0, Math.PI * 2); g.fillStyle = "#ffd070"; g.fill(); }
  // the clawed tips of the fist + flame curls up top, droplets flying off
  for (let k = 0; k < 5; k++) { const x = 432 + k * 9, y = 190 - Math.abs(k - 2) * 6; taper(g, curve([x, y + 30], [x + 2, y + 10], [x + 4 + Math.sin(t * 6 + k) * 2, y - 14]), 6, "#c83a1a"); }
  for (const [x, y, r] of [[470, 230, 18], [500, 280, 16], [440, 300, 14], [400, 230, 16]] as [number, number, number][]) { g.beginPath(); g.arc(x, y + Math.sin(t * 4 + x) * 3, r, 0, Math.PI * 2); g.fillStyle = "#f6a032"; g.fill(); g.lineWidth = 2; g.strokeStyle = "#7a2a0a"; g.stroke(); dot(g, x - r * 0.3, y - r * 0.3, r * 0.3, "#fff0b0"); }
  for (let k = 0; k < 18; k++) { const u = (t * 0.6 + rnd(k, 1)) % 1, x = 320 + rnd(k, 2) * 180 + u * 40 * (rnd(k, 3) - 0.3), y = 230 - u * 150 + rnd(k, 4) * 40; dot(g, x, y, 2 + 4 * rnd(k, 5) * (1 - u), k % 3 ? "#1a1214" : "#e8762a"); }
  // Akainu, lower right: cap with blue band, coat arm driving the punch
  fillShape(g, sm([[430, 330], [560, 290], [640, 330], [640, 520], [470, 470]], 4), "#ece8e0", 2.6, [[sm([[470, 420], [640, 440], [640, 520], [470, 470]], 2), "#bcb8b0"]]);
  for (let i = 0; i < 9; i++) line(g, [[540 + i * 8, 370], [534 + i * 8, 420]], 1.2, "#7a7a8a");
  fillShape(g, sm([[468, 320], [480, 296], [520, 286], [556, 300], [562, 326]], 3), "#f2f2f4", 2.4); fillShape(g, [[472, 310], [556, 296], [560, 312], [474, 324]], "#5a7ab8", 1.6);
  for (let i = 0; i < 5; i++) dot(g, 490 + i * 14, 305, 2.4, "#f2f2f4");
  g.restore();
};

// ------------------------------------------------------------------ Punk Hazard (140×138): ice vs magma
export const punkHazard = (g: Ctx, t: number) => {
  g.save(); g.lineJoin = "round"; g.lineCap = "round";
  // stormy sky, frozen slope on the left, magma smoke billowing on the right
  const sky = g.createLinearGradient(0, 0, 0, 60); sky.addColorStop(0, "#4a5262"); sky.addColorStop(1, "#7a8494"); g.fillStyle = sky; g.fillRect(0, 0, 140, 70);
  fillShape(g, [[0, 4], [40, 30], [70, 58], [0, 58]], "#eef6fa", 0.6, [[[[0, 30], [30, 40], [50, 58], [0, 58]], "#c8dcea"]]);
  for (let i = 0; i < 7; i++) line(g, [[4 + i * 7, 14 + i * 5], [20 + i * 7, 26 + i * 6]], 0.6, "#a8b8c8");
  for (let i = 0; i < 9; i++) { const a = rnd(i, 1) * 3, x = 84 + rnd(i, 2) * 56, y = 6 + rnd(i, 3) * 40 - ((t * 3) % 6), r = 8 + rnd(i, 4) * 8; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = "#8a6a62"; g.fill(); g.lineWidth = 1; g.strokeStyle = "#2a1418"; g.stroke(); void a; }
  for (let i = 0; i < 6; i++) { const x = 104 + rnd(i, 5) * 36, y = 40 + rnd(i, 6) * 18; g.beginPath(); g.arc(x, y, 6 + 4 * rnd(i, 7) + Math.sin(t * 4 + i), 0, Math.PI * 2); g.fillStyle = i % 2 ? "#d8281a" : "#f0601c"; g.fill(); dot(g, x - 2, y - 2, 2, "#ffc040"); }
  // tiny Aokiji on the ice ridge, coat whipping
  line(g, [[38, 54], [40, 44]], 1.4, "#3a3a4a"); fillShape(g, [[36, 46], [44, 44], [46 + Math.sin(t * 6) * 2, 52], [34, 52]], "#e8e8f0", 0.6); dot(g, 40, 42, 1.6, "#2a2a3a");
  // horizon: frozen blue sea left, boiling red right
  const sea = g.createLinearGradient(0, 0, 140, 0); sea.addColorStop(0, "#9ad0f0"); sea.addColorStop(0.45, "#e8f6ff"); sea.addColorStop(0.55, "#e86050"); sea.addColorStop(1, "#b81a1a"); g.fillStyle = sea; g.fillRect(0, 56, 140, 14);
  // the two profiles facing off
  const ice = g.createLinearGradient(0, 70, 0, 138); ice.addColorStop(0, "#d8ecf8"); ice.addColorStop(1, "#a8d0ea"); g.fillStyle = ice; g.fillRect(0, 70, 70, 68);
  const lava = g.createLinearGradient(0, 70, 0, 138); lava.addColorStop(0, "#c83a2a"); lava.addColorStop(1, "#7a1010"); g.fillStyle = lava; g.fillRect(70, 70, 70, 68);
  // Aokiji: curly dark hair, blue-lit profile facing right, coat collar
  fillShape(g, sm([[0, 78], [10, 70], [30, 68], [50, 72], [52, 84], [40, 88], [20, 90], [0, 92]], 3), "#0e1430", 0.6);
  fillShape(g, sm([[34, 80], [50, 78], [52, 86], [56, 92], [52, 94], [52, 100], [44, 104], [34, 100]], 2), "#4a80d0", 0.6, [[[[34, 88], [44, 88], [44, 104], [34, 100]], "#2a4aa0"]]);
  fillShape(g, sm([[0, 96], [34, 100], [44, 110], [64, 116], [64, 138], [0, 138]], 2), "#3a70c8", 0.6, [[[[30, 110], [64, 116], [64, 138], [40, 138]], "#1e3a90"]]);
  for (let i = 0; i < 8; i++) line(g, [[2 + i * 4, 112 + i * 2], [10 + i * 4, 136]], 0.8, "rgba(230,245,255,0.7)");
  // Akainu: cap, red-lit profile facing left, magma body
  fillShape(g, sm([[90, 78], [96, 72], [116, 70], [128, 76], [128, 86], [92, 86]], 2), "#d84a3a", 0.6, [[[[110, 70], [128, 76], [128, 86], [110, 86]], "#9a2018"]]);
  fillShape(g, sm([[94, 86], [110, 86], [112, 104], [104, 110], [94, 106], [90, 96]], 2), "#c83a2a", 0.6, [[[[100, 86], [112, 86], [112, 104], [104, 110]], "#7a1410"]]);
  fillShape(g, sm([[86, 112], [104, 108], [140, 112], [140, 138], [84, 138], [90, 124]], 2), "#a82a1a", 0.6, [[[[110, 112], [140, 112], [140, 138], [110, 138]], "#6a0e0a"]]);
  for (let i = 0; i < 5; i++) { const x = 100 + rnd(i, 8) * 40, y = 120 + rnd(i, 9) * 18; dot(g, x, y, 1.6 + Math.abs(Math.sin(t * 3 + i)) * 1.2, "#ffb040"); }
  // where they meet: steam boiling up between ice and magma
  for (let i = 0; i < 14; i++) { const u = (t * 0.5 + rnd(i, 10)) % 1, x = 62 + rnd(i, 11) * 18 + Math.sin(t + i) * 3, y = 138 - u * 80, r = 4 + 8 * u; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = `rgba(${236 - i * 2},${220 - i * 3},${230},${0.55 * (1 - u)})`; g.fill(); }
  g.restore();
};
