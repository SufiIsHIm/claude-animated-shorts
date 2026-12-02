// Video 5 cast: prime Whitebeard and Kaido (human form), drawn from the owner's references.
//  • Whitebeard (wb_prime.png, low-angle anime still → rebuilt as a full-body front view, 600×1000 space, soles at y=1000):
//    white captain's hat with an upturned crescent brim, gold bead band and his jolly roger; long wavy blond hair; blond crescent
//    moustache; white captain's coat worn over the shoulders with gold-fringed epaulettes, gold trim and a maroon lining with a
//    darker cloud pattern; pale-green shirt open to the navel with puffed, ruffled half-sleeves; dark-olive sash with a hanging tail;
//    pale grey-green trousers; gold bangles on his left wrist; the gold, red-banded bisento in his right hand.
//  • Kaido (kaido_human.png, full-body manga colour art, 500×500 space, soles at y=500): long white horns curling up, wild
//    long black hair and beard; scarred, massively muscled torso; orange dragon-scale sleeve tattoo with a skull on his left arm;
//    black spiked wristbands; the spiked black kanabō over his right shoulder; purple fur cape; white shimenawa rope belt over a
//    bunched purple sash; red ribbed belt with white shide streamers; hanging chains; baggy olive trousers; black boots.
import { P, Ctx, INK, sm, fillShape, taper, curve, line, mirX, dot, rnd } from "./ink";

// ================================================================== WHITEBEARD (prime)
const WB = { skin: "#f2c6a0", skinS: "#cf9a76", skinD: "#9a6448", hair: "#ecc65a", hairS: "#c49a30", hairL: "#fbe49a",
  hat: "#f6f6f2", hatS: "#c8ccd4", gold: "#e8c050", goldS: "#b08a28", goldL: "#fff0a8", shirt: "#bfe4a2", shirtS: "#92c27c", shirtD: "#6e9a5c",
  sash: "#5c6a46", sashS: "#424e32", pants: "#dcdfcc", pantsS: "#b4b8a2", coat: "#f4f4f0", coatS: "#c4c6cc", lining: "#7a1a3a", liningS: "#5a1028", liningP: "#4a0a20",
  boot: "#2a2224", pole: "#e8b83a", poleS: "#b88a1e", poleBand: "#c8301e", blade: "#dfe4ea", bladeS: "#9aa4b0" };
const WCX = 300;
const MW = (pts: P[]) => mirX(pts, WCX);
export type WBOpt = { t?: number; arm?: number; quake?: number; grip?: number; mouth?: number; wind?: number; hatOff?: boolean; bisento?: boolean };

/** a fist with a glowing quake "bubble" (Whitebeard's shockwave sphere) */
export const quakeBubble = (g: Ctx, x: number, y: number, r: number, k: number, t: number) => {
  if (k <= 0) return; g.save(); g.globalAlpha = Math.min(1, k);
  const gr = g.createRadialGradient(x, y, r * 0.1, x, y, r); gr.addColorStop(0, "rgba(255,255,255,0.75)"); gr.addColorStop(0.7, "rgba(220,236,255,0.35)"); gr.addColorStop(1, "rgba(200,220,255,0)"); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  g.lineWidth = r * 0.05; g.strokeStyle = "rgba(255,255,255,0.95)"; g.beginPath(); g.arc(x, y, r * 0.9, 0, Math.PI * 2); g.stroke();
  g.lineWidth = r * 0.02; g.strokeStyle = "rgba(160,190,230,0.9)"; g.beginPath(); g.arc(x, y, r * 0.84, 0, Math.PI * 2); g.stroke();
  for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 + t * 0.5, a1 = a + 0.2 + 0.2 * rnd(i, 3); g.beginPath(); g.moveTo(x + Math.cos(a) * r * 0.3, y + Math.sin(a) * r * 0.3); g.lineTo(x + Math.cos((a + a1) / 2) * r * 0.62, y + Math.sin((a + a1) / 2) * r * 0.62); g.lineTo(x + Math.cos(a1) * r * 0.88, y + Math.sin(a1) * r * 0.88); g.lineWidth = r * 0.025; g.strokeStyle = "rgba(255,255,255,0.9)"; g.stroke(); }
  g.restore(); };

export const drawWBRef = (g: Ctx, o: WBOpt = {}) => {
  const t = o.t ?? 0, wind = o.wind ?? 0.4, sw = Math.sin(t * 1.6) * 10 * wind, arm = o.arm ?? 0;
  g.save(); g.lineJoin = "round"; g.lineCap = "round";
  g.save(); g.translate(WCX, 0); g.scale(1.45, 1); g.translate(-WCX, 0);
  // ---------- COAT behind: white outside showing at the edges, maroon cloud-pattern lining, hanging empty sleeves
  const coat: P[] = sm([[150, 210], [450, 210], [520, 300], [560, 560], [580 + sw, 900], [600 + sw, 960], [520, 950], [440, 960], [300, 940], [160, 960], [80, 950], [0 - sw, 960], [20 - sw, 900], [40, 560], [80, 300]], 6);
  fillShape(g, coat, WB.coat, 2.6, [[sm([[440, 220], [520, 300], [560, 560], [580, 900], [600, 960], [520, 950], [470, 600]], 4), WB.coatS]]);
  const lin: P[] = sm([[175, 230], [425, 230], [490, 320], [520, 560], [530 + sw * 0.8, 900], [450, 920], [300, 905], [150, 920], [70 - sw * 0.8, 900], [80, 560], [110, 320]], 6);
  fillShape(g, lin, WB.lining, 2.2, [[sm([[110, 320], [175, 230], [210, 500], [170, 920], [70, 900], [80, 560]], 4), WB.liningS]]);
  g.save(); g.beginPath(); lin.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip();
  for (let i = 0; i < 34; i++) { const cx = 80 + rnd(i, 1) * 440, cy = 260 + rnd(i, 2) * 640, r = 14 + 14 * rnd(i, 3); g.beginPath(); for (let k = 0; k < 4; k++) g.arc(cx + Math.cos(k * 1.6) * r * 0.6, cy + Math.sin(k * 1.6) * r * 0.4, r * 0.5, Math.PI * (0.9 + k * 0.5), Math.PI * (1.9 + k * 0.5)); g.lineWidth = 2; g.strokeStyle = WB.liningP; g.stroke(); }
  g.restore();
  for (const [a, c, b] of [[[180, 240], [178, 560], [160, 900]], [[420, 240], [425, 560], [445, 900]]] as [P, P, P][]) { taper(g, curve(a, c, b), 9, WB.goldS); taper(g, curve(a, c, b), 6, WB.gold); }
  // coat's hanging empty sleeves (white) at both sides, gold toggle loops on the right edge
  for (const s of [-1, 1]) { const M = (p: P[]) => (s < 0 ? p : MW(p)); fillShape(g, M(sm([[96, 250], [150, 250], [120, 520], [96 + sw * 0.3, 760], [40 + sw * 0.3, 760], [56, 500]], 4)), WB.coat, 2.4, [[M(sm([[96, 250], [120, 250], [80, 520], [60, 760], [40, 760], [56, 500]], 3)), WB.coatS]]);
    fillShape(g, M([[36 + sw * 0.3, 742], [100 + sw * 0.3, 742], [104 + sw * 0.3, 772], [32 + sw * 0.3, 772]]), WB.lining, 2); }
  for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(486, 330 + k * 70, 10, 16, 0.2, 0, Math.PI * 2); g.lineWidth = 4; g.strokeStyle = WB.goldS; g.stroke(); g.lineWidth = 2.4; g.strokeStyle = WB.gold; g.stroke(); }

  // ---------- LEGS: wide pale trousers, black boots
  for (const s of [-1, 1]) { const M = (p: P[]) => (s < 0 ? p : MW(p));
    fillShape(g, M(sm([[196, 520], [300, 520], [298, 640], [286, 800], [282, 950], [200, 950], [190, 800], [182, 640]], 4)), WB.pants, 2.4, [[M(sm([[260, 520], [300, 520], [298, 640], [286, 800], [282, 950], [256, 950], [262, 700]], 3)), WB.pantsS]]);
    for (const [a, c, b] of [[[220, 600], [236, 700], [224, 820]], [[250, 820], [262, 860], [254, 920]], [[206, 700], [214, 760], [206, 820]]] as [P, P, P][]) taper(g, M(curve(a, c, b)), 2, WB.pantsS);
    fillShape(g, M(sm([[196, 930], [286, 930], [290, 970], [272, 1000], [160, 1000], [158, 980], [190, 964]], 3)), WB.boot, 2.4, [[M([[160, 986], [290, 986], [290, 1000], [160, 1000]]), "#120e10"]]);
    line(g, M(curve([170, 980], [210, 970], [250, 968])), 2.2, "#5a5254"); }

  // ---------- TORSO: open green shirt, bare chest and abs
  const shirt: P[] = sm([[180, 210], [420, 210], [450, 300], [452, 420], [440, 560], [300, 580], [160, 560], [148, 420], [150, 300]], 5);
  fillShape(g, shirt, WB.shirt, 2.4, [[sm([[360, 220], [420, 210], [450, 300], [452, 420], [440, 560], [380, 570], [400, 400]], 4), WB.shirtS], [sm([[150, 300], [180, 260], [196, 420], [176, 560], [160, 560], [148, 420]], 3), WB.shirtS]]);
  for (const [a, c, b] of [[[190, 300], [200, 380], [190, 460]], [[410, 300], [400, 380], [412, 460]], [[230, 480], [250, 520], [236, 560]], [[370, 480], [350, 520], [364, 560]]] as [P, P, P][]) taper(g, curve(a, c, b), 2.2, WB.shirtD);
  const chest: P[] = sm([[248, 200], [352, 200], [346, 260], [330, 340], [312, 420], [300, 450], [288, 420], [270, 340], [254, 260]], 5);
  fillShape(g, chest, WB.skin, 2.2, [[sm([[300, 210], [352, 200], [346, 260], [330, 340], [312, 420], [300, 450], [306, 300]], 4), WB.skinS]]);
  for (const [a, c, b, w] of [[[262, 252], [282, 272], [300, 262], 2], [[300, 262], [318, 272], [340, 252], 2], [[300, 270], [300, 330], [300, 420], 1.6], [[282, 300], [292, 306], [300, 302], 1.4], [[300, 302], [308, 306], [318, 300], 1.4], [[286, 340], [294, 346], [300, 342], 1.4], [[300, 342], [306, 346], [314, 340], 1.4], [[290, 378], [296, 384], [300, 380], 1.2], [[300, 380], [304, 384], [310, 378], 1.2]] as [P, P, P, number][]) taper(g, curve(a, c, b), w, WB.skinD);
  // shirt's open edges (collar flaps)
  for (const s of [-1, 1]) { const M = (p: P[]) => (s < 0 ? p : MW(p)); fillShape(g, M(sm([[236, 196], [256, 200], [272, 300], [296, 452], [286, 456], [256, 330], [232, 240]], 3)), WB.shirt, 2, [[M([[240, 210], [252, 210], [276, 330], [262, 330]]), WB.shirtS]]); }
  // sash: dark olive, wrapped twice, knot and long tail on his left (viewer right)
  fillShape(g, sm([[150, 450], [300, 466], [452, 450], [456, 520], [300, 534], [146, 520]], 4), WB.sash, 2.4, [[sm([[300, 466], [452, 450], [456, 520], [300, 534]], 3), WB.sashS]]);
  for (const y of [478, 500]) taper(g, curve([160, y], [300, y + 14], [446, y]), 1.6, WB.sashS);
  fillShape(g, sm([[372, 506], [420, 500], [436 + sw * 0.4, 700], [430 + sw * 0.6, 860], [396 + sw * 0.6, 870], [384 + sw * 0.4, 700]], 4), WB.sash, 2.2, [[sm([[404, 506], [420, 500], [436, 700], [430, 860], [414, 866], [412, 700]], 3), WB.sashS]]);
  // shirt flaps below the sash
  for (const s of [-1, 1]) { const M = (p: P[]) => (s < 0 ? p : MW(p)); fillShape(g, M(sm([[160, 520], [296, 530], [292, 590], [230, 600], [168, 590]], 3)), WB.shirt, 2.2, [[M([[230, 540], [296, 534], [292, 590], [236, 598]]), WB.shirtS]]); }

  // ---------- ARMS. His right (viewer left) grips the bisento; his left (viewer right) hangs, or swings up (arm 0..1 → punch/grip the air)
  const drawArmL = () => { // viewer left: puffed sleeve, forearm up to the pole grip
    fillShape(g, sm([[150, 220], [210, 230], [214, 300], [196, 370], [150, 384], [112, 360], [112, 290]], 4), WB.shirt, 2.4, [[sm([[112, 290], [150, 300], [160, 380], [112, 360]], 3), WB.shirtS]]);
    for (let k = 0; k < 5; k++) taper(g, curve([118 + k * 16, 370], [124 + k * 16, 384], [132 + k * 16, 378]), 2, WB.shirtD);
    fillShape(g, sm([[118, 370], [176, 374], [176, 340], [168, 300], [150, 290], [126, 300], [116, 336]], 3), WB.skin, 2.2, [[sm([[150, 300], [168, 300], [176, 340], [176, 374], [160, 374]], 2), WB.skinS]]);
    fillShape(g, sm([[112, 270], [150, 262], [182, 280], [182, 312], [150, 320], [112, 312]], 3), WB.skin, 2.2, [[sm([[150, 290], [182, 296], [182, 312], [150, 320]], 2), WB.skinS]]);
    for (let k = 0; k < 3; k++) line(g, curve([124 + k * 18, 276], [132 + k * 18, 292], [126 + k * 18, 308]), 1.4, WB.skinD); };
  const drawArmR = () => { // viewer right: puffed sleeve → forearm → fist with gold bangles
    fillShape(g, sm([[390, 220], [450, 230], [488, 300], [492, 380], [448, 396], [404, 380], [392, 300]], 4), WB.shirt, 2.4, [[sm([[450, 230], [488, 300], [492, 380], [470, 390], [460, 300]], 3), WB.shirtS]]);
    for (let k = 0; k < 5; k++) taper(g, curve([412 + k * 16, 380], [418 + k * 16, 396], [426 + k * 16, 390]), 2, WB.shirtD);
    fillShape(g, sm([[418, 386], [482, 384], [488, 470], [482, 530], [436, 534], [424, 470]], 3), WB.skin, 2.2, [[sm([[460, 388], [482, 384], [488, 470], [482, 530], [462, 532]], 2), WB.skinS]]);
    for (const y of [500, 516]) { fillShape(g, [[432, y], [486, y - 2], [487, y + 10], [433, y + 12]], WB.gold, 1.6, [[[[460, y], [486, y - 2], [487, y + 10], [460, y + 11]], WB.goldS]]); line(g, [[436, y + 3], [470, y + 2]], 1.4, WB.goldL); }
    fillShape(g, sm([[430, 532], [488, 530], [494, 570], [484, 604], [446, 610], [428, 580]], 3), WB.skin, 2.2, [[sm([[462, 534], [488, 530], [494, 570], [484, 604], [462, 608]], 2), WB.skinS]]);
    for (let k = 0; k < 3; k++) line(g, curve([440 + k * 14, 572], [446 + k * 14, 588], [440 + k * 14, 600]), 1.4, WB.skinD);
    if ((o.quake ?? 0) > 0) { g.save(); g.translate(462, 572); g.scale(1 / 1.45, 1); quakeBubble(g, 0, 0, 120, o.quake!, t); g.restore(); } };
  // bisento (behind the right hand): gold pole with red bands, curved blade on top
  if (o.bisento ?? true) { const px0 = 120, py0 = 1000, px1 = 168, py1 = -150;
    line(g, [[px0, py0], [px1, py1]], 20, INK); line(g, [[px0, py0], [px1, py1]], 15, WB.pole); line(g, [[px0 + 4, py0], [px1 + 4, py1]], 4, WB.poleS);
    for (let k = 0; k < 12; k++) { const u = 0.06 + k * 0.08, x = px0 + (px1 - px0) * u, y = py0 + (py1 - py0) * u; line(g, [[x - 8, y + 6], [x + 8, y + 4]], 5, WB.poleBand); }
    fillShape(g, sm([[166, -150], [182, -170], [196, -230], [192, -300], [176, -360], [170, -300], [160, -230], [156, -170]], 4), WB.blade, 2.4, [[sm([[176, -360], [192, -300], [196, -230], [182, -170], [176, -230]], 3), WB.bladeS]]);
    fillShape(g, [[150, -160], [186, -166], [188, -146], [152, -140]], WB.gold, 2); }
  drawArmL();
  if (arm > 0) { g.save(); g.translate(440, 236); g.rotate(-arm * 1.75); g.translate(-440, -236); drawArmR(); g.restore(); } else drawArmR();

  // ---------- SHOULDERS: gold-fringed epaulettes on the coat
  for (const s of [-1, 1]) { const M = (p: P[]) => (s < 0 ? p : MW(p));
    for (let k = 0; k < 16; k++) { const x0 = 110 + k * 7, cord = M(curve([x0, 236], [x0 - 2, 258], [x0 - 6 + Math.sin(t * 3 + k) * 2 * wind, 290])); taper(g, cord, 6, INK); taper(g, cord, 4.4, k % 3 ? WB.gold : WB.goldS); }
    fillShape(g, M(sm([[230, 196], [170, 196], [112, 216], [104, 240], [180, 230], [236, 220]], 3)), WB.gold, 2.2, [[M([[104, 232], [236, 214], [236, 222], [104, 242]]), WB.goldS]]); }

  g.restore();
  // ---------- HEAD: neck, long wavy blond hair, face, crescent moustache, hat
  fillShape(g, sm([[270, 150], [330, 150], [336, 206], [264, 206]], 3), WB.skin, 2.2, [[[[306, 150], [330, 150], [336, 206], [306, 206]], WB.skinS]]);
  for (const s of [-1, 1]) { const M = (p: P[]) => (s < 0 ? p : MW(p)); const hs = Math.sin(t * 1.4 + s) * 6 * wind;
    const hair: P[] = M(sm([[262, 70], [230, 90], [214, 140], [206 + hs, 200], [196 + hs, 250], [226 + hs, 240], [236 + hs, 210], [250, 160], [262, 120]], 4));
    fillShape(g, hair, WB.hair, 2.2, [[M(sm([[214, 140], [206, 200], [196, 250], [212, 246], [226, 190], [236, 140]], 3)), WB.hairS]]);
    for (const [a, c, b] of [[[240, 100], [226, 160], [214, 230]], [[252, 120], [240, 170], [230, 220]], [[232, 120], [218, 180], [204, 240]]] as [P, P, P][]) taper(g, M(curve(a, c, b)), 1.8, WB.hairS);
    taper(g, M(curve([246, 110], [238, 150], [228, 190])), 2.4, WB.hairL); }
  const face: P[] = sm([[258, 70], [342, 70], [348, 110], [344, 150], [326, 170], [300, 176], [274, 170], [256, 150], [252, 110]], 5);
  fillShape(g, face, WB.skin, 2.4, [[sm([[318, 70], [342, 70], [348, 110], [344, 150], [326, 170], [312, 174], [330, 120]], 4), WB.skinS], [sm([[258, 70], [342, 70], [340, 94], [260, 94]], 2), WB.skinS]]);
  // stern brow + eyes in the hat's shadow, nose, jaw
  taper(g, curve([266, 100], [282, 94], [296, 100]), 3.2, INK); taper(g, curve([304, 100], [318, 94], [334, 100]), 3.2, INK);
  line(g, [[272, 106], [292, 106]], 2.4, INK); line(g, [[308, 106], [328, 106]], 2.4, INK); dot(g, 284, 106, 1.6, "#f4f0e8"); dot(g, 316, 106, 1.6, "#f4f0e8");
  taper(g, curve([300, 104], [296, 122], [302, 130]), 1.8, WB.skinD); taper(g, curve([270, 150], [286, 166], [300, 168]), 1.4, WB.skinD);
  // the crescent moustache: blond, sweeping up past both cheeks
  const mo = o.mouth ?? 0;
  if (mo > 0) fillShape(g, sm([[286, 146], [314, 146], [310, 158 + 10 * mo], [290, 158 + 10 * mo]], 2), "#5a1a18", 1.6);
  // the crescent moustache: his signature — a thick crescent under the nose whose tips sweep UP past the cheeks to the temples
  const must: P[] = sm([[300, 128], [332, 132], [362, 118], [386, 92], [404, 58], [412, 34], [404, 70], [388, 110], [360, 142], [326, 156], [300, 152], [274, 156], [240, 142], [212, 110], [196, 70], [188, 34], [196, 58], [214, 92], [238, 118], [268, 132]], 4);
  fillShape(g, must, WB.hair, 2.6, [[sm([[300, 144], [326, 150], [358, 136], [386, 104], [404, 66], [412, 34], [404, 70], [388, 110], [360, 142], [326, 156], [300, 152]], 3), WB.hairS]]);
  for (const s of [-1, 1]) { const M = (p: P[]) => (s < 0 ? p : MW(p)); taper(g, M(curve([280, 142], [232, 126], [204, 70])), 2.4, WB.hairL); taper(g, M(curve([290, 148], [244, 140], [214, 96])), 1.4, WB.hairS); }
  // hat: white crown, red under-band, gold bead chain, jolly roger, crescent brim curling up both sides
  if (!o.hatOff) {
    fillShape(g, sm([[252, 76], [260, 30], [300, 12], [340, 30], [348, 76]], 4), WB.hat, 2.4, [[sm([[316, 14], [340, 30], [348, 76], [322, 76]], 3), WB.hatS]]);
    fillShape(g, [[254, 64], [346, 64], [348, 78], [252, 78]], "#b8283a", 1.8);
    for (let k = 0; k < 13; k++) { const u = k / 12, x = 258 + 84 * u, y = 52 + Math.sin(u * Math.PI) * 12; dot(g, x, y, 4.2, WB.gold, 1.2); dot(g, x - 1, y - 1.2, 1.4, WB.goldL); }
    dot(g, 300, 40, 9, "#f6f2ea", 1.4); dot(g, 297, 38, 1.6, INK); dot(g, 303, 38, 1.6, INK); taper(g, curve([288, 46], [300, 52], [312, 46]), 2.4, "#c8283a"); line(g, [[286, 50], [314, 50]], 0, INK);
    const brim: P[] = sm([[176, 36], [196, 66], [240, 86], [300, 96], [360, 86], [404, 66], [424, 36], [416, 70], [384, 98], [330, 112], [300, 114], [270, 112], [216, 98], [184, 70]], 5);
    fillShape(g, brim, WB.hat, 2.6, [[sm([[300, 104], [360, 94], [404, 66], [424, 36], [416, 70], [384, 98], [330, 112], [300, 114]], 4), WB.hatS]]);
    taper(g, curve([200, 70], [250, 96], [300, 102]), 1.4, WB.hatS); }
  g.restore();
};
export const drawWB = (g: Ctx, x: number, y: number, s: number, o: WBOpt = {}) => { g.save(); g.translate(x, y); g.scale(s, s); g.translate(-WCX, -1000); drawWBRef(g, o); g.restore(); };

// ================================================================== KAIDO (human form)
const KD = { skin: "#f0caa8", skinS: "#cc9a7a", skinD: "#9a6450", hair: "#141016", hairL: "#3a3440", horn: "#f2f0ea", hornS: "#b8b4ae",
  tat: "#e06a3a", tatS: "#b8441e", tatL: "#f8a070", fur: "#7a68c0", furS: "#4e3e8e", furL: "#a898e0", sash: "#a07ad0", sashS: "#6e4c9e",
  rope: "#f6f4ee", ropeS: "#c8c4bc", belt: "#9a2424", beltS: "#6a1414", pants: "#7a6a2e", pantsS: "#56481a", pantsL: "#9a8a46",
  chain: "#d8c8a8", chainS: "#8a7a58", boot: "#18141a", club: "#1e1a20", clubL: "#4a4450", band: "#1a1418" };
const KCX = 230;
const MK = (pts: P[]) => mirX(pts, KCX);
export type KDOpt = { t?: number; club?: number; thunder?: number; mouth?: number; wind?: number; roar?: number };

/** Kaido's black-red lightning (Conqueror's Haki coating), crackling around a point */
export const haoLightning = (g: Ctx, x: number, y: number, r: number, k: number, t: number, seed = 0) => {
  if (k <= 0) return; g.save(); g.globalAlpha = Math.min(1, k); g.lineCap = "round"; g.lineJoin = "round";
  for (let i = 0; i < 9; i++) { const f = Math.floor(t * 14 + i * 3); let a = rnd(i + seed, f) * Math.PI * 2, px = x, py = y; const pts: P[] = [[px, py]]; for (let j = 0; j < 7; j++) { a += (rnd(i * 7 + j, f) - 0.5) * 1.4; const st = r * (0.12 + 0.1 * rnd(j, f + i)); px += Math.cos(a) * st; py += Math.sin(a) * st; pts.push([px, py]); }
    g.beginPath(); pts.forEach(([a1, b1], q) => (q ? g.lineTo(a1, b1) : g.moveTo(a1, b1))); g.lineWidth = r * 0.06; g.strokeStyle = "#0a0408"; g.stroke(); g.lineWidth = r * 0.025; g.strokeStyle = i % 2 ? "#ff2a3a" : "#ffffff"; g.stroke(); }
  g.restore(); };

export const drawKaidoRef = (g: Ctx, o: KDOpt = {}) => {
  const t = o.t ?? 0, wind = o.wind ?? 0.4, sw = Math.sin(t * 1.5) * 6 * wind, club = o.club ?? 0;
  g.save(); g.lineJoin = "round"; g.lineCap = "round";
  // ---------- FUR CAPE behind (shaggy purple, tufted edges)
  const cape: P[] = []; const base: P[] = [[150, 100], [310, 100], [400, 150], [440, 260], [470 + sw, 380], [490 + sw, 440], [380, 440], [230, 430], [80, 440], [-30 - sw, 440], [-10 - sw, 380], [20, 260], [60, 150]];
  const bs = sm(base, 6); for (let i = 0; i < bs.length; i++) { const [x, y] = bs[i], [x2, y2] = bs[(i + 1) % bs.length]; cape.push([x, y]); const nx = y2 - y, ny = -(x2 - x), l = Math.hypot(nx, ny) || 1; if (y > 160) cape.push([(x + x2) / 2 + nx / l * (8 + 6 * rnd(i, 1)), (y + y2) / 2 + ny / l * (8 + 6 * rnd(i, 1))]); }
  fillShape(g, cape, KD.fur, 2.2, [[sm([[310, 100], [400, 150], [440, 260], [470, 380], [490, 440], [380, 440], [360, 300]], 4), KD.furS], [sm([[60, 150], [150, 100], [110, 300], [80, 440], [-30, 440], [-10, 380], [20, 260]], 4), KD.furS]]);
  for (let i = 0; i < 60; i++) { const x = rnd(i, 4) * 460, y = 120 + rnd(i, 5) * 310; taper(g, curve([x, y], [x + 4, y + 10], [x + 1, y + 20]), 1.4, i % 2 ? KD.furS : KD.furL); }
  // ---------- the kanabō: across behind his shoulders (club 0), or raised overhead for a swing (club 0..1)
  const drawClub = () => { const L: P = [24, 76], R: P = [400, 30];
    line(g, [L, [120, 66]], 12, INK); line(g, [L, [120, 66]], 8, KD.club); g.beginPath(); g.arc(L[0], L[1], 11, 0, Math.PI * 2); g.lineWidth = 7; g.strokeStyle = KD.club; g.stroke();
    const body: P[] = sm([[120, 62], [300, 30], [396, 14], [402, 34], [396, 50], [300, 56], [120, 78]], 3); fillShape(g, body, KD.club, 2.2, [[sm([[120, 64], [300, 32], [396, 16], [300, 40], [120, 70]], 2), KD.clubL]]);
    for (let k = 0; k < 14; k++) { const u = k / 13, x = 170 + u * 225, y = 58 - u * 30 + (k % 2 ? -12 : 12) * (0.6 + 0.4 * u), dir = k % 2 ? -1 : 1; g.beginPath(); g.moveTo(x - 6, y - dir * 2); g.lineTo(x, y + dir * (12 + 6 * u)); g.lineTo(x + 6, y - dir * 2); g.closePath(); g.fillStyle = KD.club; g.fill(); g.lineWidth = 1.4; g.strokeStyle = INK; g.stroke(); }
    if ((o.thunder ?? 0) > 0) haoLightning(g, 320, 36, 160, o.thunder!, t); };
  if (club <= 0) drawClub();
  // ---------- LEGS: baggy olive trousers gathered below the knee, black boots
  for (const s of [-1, 1]) { const M = (p: P[]) => (s < 0 ? p : MK(p));
    fillShape(g, M(sm([[100, 300], [228, 300], [220, 360], [200, 400], [190, 420], [100, 420], [86, 380]], 4)), KD.pants, 2.2, [[M(sm([[100, 300], [140, 304], [130, 380], [118, 420], [100, 420], [86, 380]], 3)), KD.pantsS]]);
    for (const [a, c, b] of [[[140, 330], [160, 360], [150, 400]], [[180, 320], [196, 350], [186, 380]], [[110, 380], [130, 396], [150, 392]]] as [P, P, P][]) taper(g, M(curve(a, c, b)), 1.6, KD.pantsS);
    taper(g, M(curve([150, 310], [170, 330], [168, 356])), 2.4, KD.pantsL);
    fillShape(g, M(sm([[104, 412], [184, 412], [182, 426], [106, 428]], 2)), KD.pantsS, 1.6);
    fillShape(g, M(sm([[108, 424], [140, 424], [138, 470], [148, 486], [126, 500], [64, 500], [62, 488], [104, 474]], 3)), KD.boot, 2, [[M([[64, 492], [148, 492], [146, 500], [64, 500]]), "#060406"]]); line(g, M([[116, 436], [118, 470]]), 1.6, "#3a3440"); }
  // ---------- TORSO: huge scarred muscle
  const torso: P[] = sm([[150, 110], [310, 110], [332, 150], [326, 210], [300, 240], [230, 246], [160, 240], [134, 210], [128, 150]], 5);
  fillShape(g, torso, KD.skin, 2.4, [[sm([[260, 116], [310, 110], [332, 150], [326, 210], [300, 240], [270, 244], [290, 180]], 4), KD.skinS]]);
  for (const [a, c, b, w] of [[[172, 150], [200, 168], [228, 156], 2], [[232, 156], [260, 168], [288, 150], 2], [[230, 156], [230, 200], [230, 240], 1.6], [[204, 182], [216, 188], [228, 184], 1.4], [[232, 184], [244, 188], [256, 182], 1.4], [[206, 204], [218, 210], [228, 206], 1.4], [[232, 206], [242, 210], [254, 204], 1.4], [[210, 224], [220, 230], [228, 226], 1.2], [[232, 226], [240, 230], [250, 224], 1.2], [[150, 140], [160, 120], [180, 112], 1.4], [[160, 196], [172, 214], [186, 228], 1.4]] as [P, P, P, number][]) taper(g, curve(a, c, b), w, KD.skinD);
  // the great X-scars across his chest (Oden's and old wounds)
  taper(g, curve([176, 130], [210, 170], [236, 232]), 3.2, "#d88a7a"); taper(g, curve([180, 132], [212, 172], [238, 230]), 1.2, "#9a4a3e");
  for (let i = 0; i < 5; i++) taper(g, curve([186 + i * 10, 146 + i * 16], [192 + i * 10, 144 + i * 16], [198 + i * 10, 148 + i * 16]), 1, "#9a4a3e");
  // ---------- ARMS. Left of screen: his right arm raised, holding the club on his shoulder. Right of screen: tattooed left arm hanging, fist.
  // right arm (viewer left) — raised: upper arm out, elbow down, forearm up to the grip
  fillShape(g, sm([[150, 116], [104, 126], [66, 156], [60, 190], [82, 196], [118, 176], [150, 160]], 4), KD.skin, 2.4, [[sm([[60, 190], [82, 196], [118, 176], [110, 160], [72, 170]], 3), KD.skinS]]);
  fillShape(g, sm([[58, 186], [86, 190], [104, 150], [110, 100], [92, 86], [70, 92], [60, 130]], 4), KD.skin, 2.4, [[sm([[86, 190], [104, 150], [110, 100], [98, 98], [84, 150]], 3), KD.skinS]]);
  taper(g, curve([70, 150], [80, 160], [94, 156]), 1.4, KD.skinD); taper(g, curve([110, 140], [100, 150], [106, 166]), 1.2, KD.skinD);
  fillShape(g, sm([[58, 122], [104, 120], [104, 134], [58, 138]], 2), KD.band, 1.8); for (let k = 0; k < 5; k++) { const x = 62 + k * 10; g.beginPath(); g.moveTo(x - 3, 138); g.lineTo(x, 148); g.lineTo(x + 3, 138); g.fillStyle = KD.band; g.fill(); }
  fillShape(g, sm([[72, 50], [100, 46], [118, 56], [120, 76], [104, 90], [78, 88], [68, 70]], 3), KD.skin, 2.2, [[sm([[100, 48], [118, 56], [120, 76], [104, 88]], 2), KD.skinS]]);
  for (let k = 0; k < 3; k++) line(g, curve([82 + k * 10, 52], [86 + k * 10, 64], [82 + k * 10, 76]), 1.2, KD.skinD);
  // left arm (viewer right) — dragon-scale tattoo sleeve with the skull, spiked band, clenched fist
  const armR: P[] = sm([[300, 112], [338, 120], [372, 160], [388, 210], [394, 236], [360, 242], [348, 214], [330, 176], [312, 150]], 4);
  fillShape(g, armR, KD.tat, 2.4, [[sm([[338, 120], [372, 160], [388, 210], [394, 236], [380, 240], [366, 190], [350, 150]], 3), KD.tatS]]);
  g.save(); g.beginPath(); armR.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip();
  for (let r = 0; r < 14; r++) for (let c = 0; c < 8; c++) { const x = 296 + c * 13 + (r % 2) * 6.5, y = 110 + r * 10; g.beginPath(); g.arc(x, y, 7, 0.1, Math.PI - 0.1); g.lineWidth = 1.4; g.strokeStyle = KD.tatS; g.stroke(); g.beginPath(); g.arc(x, y - 1, 4, 0.4, Math.PI - 0.4); g.lineWidth = 1; g.strokeStyle = KD.tatL; g.stroke(); }
  g.restore();
  // skull tattoo
  fillShape(g, sm([[356, 172], [380, 170], [386, 190], [378, 206], [362, 208], [354, 190]], 3), "#fbf6ee", 1.6); dot(g, 364, 186, 3.6, INK); dot(g, 376, 186, 3.6, INK); for (let k = 0; k < 4; k++) line(g, [[362 + k * 5, 200], [362 + k * 5, 208]], 1, INK);
  fillShape(g, sm([[354, 226], [398, 222], [400, 236], [356, 240]], 2), KD.band, 1.8); for (let k = 0; k < 4; k++) { const x = 360 + k * 11; g.beginPath(); g.moveTo(x - 3, 240); g.lineTo(x, 250); g.lineTo(x + 3, 240); g.fillStyle = KD.band; g.fill(); g.beginPath(); g.moveTo(x - 3, 222); g.lineTo(x, 212); g.lineTo(x + 3, 222); g.fill(); }
  fillShape(g, sm([[358, 238], [396, 236], [400, 264], [394, 288], [370, 296], [352, 280], [350, 258]], 3), KD.skin, 2.2, [[sm([[382, 238], [396, 236], [400, 264], [394, 288], [380, 294]], 2), KD.skinS]]);
  for (let k = 0; k < 3; k++) line(g, curve([356 + k * 10, 270], [360 + k * 10, 282], [356 + k * 10, 292]), 1.2, KD.skinD);
  if ((o.thunder ?? 0) > 0 && club > 0) haoLightning(g, 376, 266, 70, o.thunder!, t, 9);
  // ---------- BELT: bunched purple sash, white shimenawa rope, red ribbed belt, shide streamers, hanging chains
  fillShape(g, sm([[132, 222], [330, 222], [338, 250], [320, 280], [230, 270], [140, 280], [124, 250]], 4), KD.sash, 2.2, [[sm([[132, 222], [160, 230], [150, 276], [140, 280], [124, 250]], 2), KD.sashS], [sm([[300, 230], [330, 222], [338, 250], [320, 280], [296, 272]], 2), KD.sashS]]);
  for (const [a, c, b] of [[[150, 236], [170, 256], [160, 274]], [[310, 236], [292, 256], [304, 274]]] as [P, P, P][]) taper(g, curve(a, c, b), 1.6, KD.sashS);
  fillShape(g, sm([[176, 248], [286, 248], [292, 300], [230, 304], [172, 300]], 3), KD.belt, 2.2, [[sm([[250, 248], [286, 248], [292, 300], [256, 302]], 2), KD.beltS]]);
  for (let k = 0; k < 16; k++) line(g, [[180 + k * 7, 252], [180 + k * 7, 298]], 1.2, KD.beltS);
  for (let k = 0; k < 6; k++) { const x = 186 + k * 18; fillShape(g, sm([[x - 12, 230], [x, 220], [x + 12, 230], [x, 244]], 2), KD.rope, 1.6, [[[[x, 232], [x + 12, 230], [x, 244]], KD.ropeS]]); }
  for (const s of [-1, 1]) { const M = (p: P[]) => (s < 0 ? p : MK(p)); for (let k = 0; k < 4; k++) { const y = 254 + k * 14, x = 186 + (k % 2) * 6; fillShape(g, M([[x - 6, y], [x, y - 6], [x + 6, y], [x, y + 6]]), "#fbfaf6", 1.2); } }
  for (const s of [-1, 1]) { const M = (p: P[]) => (s < 0 ? p : MK(p)); for (let k = 0; k < 9; k++) { const u = k / 8, x = 172 - 60 * u, y = 288 + Math.sin(u * Math.PI) * 30 + sw * 0.2 * Math.sin(u * Math.PI);
    const [[cx, cy]] = M([[x, y]]); g.beginPath(); g.ellipse(cx, cy, 6, 4, k % 2 ? 0.4 : 1.2, 0, Math.PI * 2); g.lineWidth = 4; g.strokeStyle = KD.chainS; g.stroke(); g.lineWidth = 2.2; g.strokeStyle = KD.chain; g.stroke(); } }
  // ---------- HEAD: long wild black hair, the two great horns, beard, scowling roaring face
  for (const s of [-1, 1]) { const M = (p: P[]) => (s < 0 ? p : MK(p)); const hs = Math.sin(t * 1.3 + s) * 5 * wind;
    const hair: P[] = []; for (let i = 0; i <= 10; i++) { const u = i / 10; hair.push([200 - u * 90 + hs * u, 40 + u * 60 + (i % 2 ? -10 : 8)]); } hair.push([140 + hs, 120]); hair.push([196, 90]);
    fillShape(g, M(hair), KD.hair, 1.6);
    for (let k = 0; k < 6; k++) { const x0 = 196 - k * 16, y0 = 30 + k * 8; const curl = M(curve([x0, y0], [x0 - 14 + hs, y0 - 12], [x0 - 22 + hs, y0 - 2])); taper(g, curl, 4, KD.hair); } }
  const face: P[] = sm([[210, 38], [250, 38], [256, 62], [252, 86], [230, 96], [208, 86], [204, 62]], 4);
  fillShape(g, face, KD.skin, 2.2, [[sm([[236, 38], [250, 38], [256, 62], [252, 86], [236, 94]], 3), KD.skinS]]);
  taper(g, curve([212, 54], [220, 48], [228, 54]), 2.6, INK); taper(g, curve([232, 54], [240, 48], [248, 54]), 2.6, INK); dot(g, 220, 58, 1.6, INK); dot(g, 240, 58, 1.6, INK);
  taper(g, curve([230, 56], [228, 66], [232, 70]), 1.4, KD.skinD);
  const roar = o.roar ?? o.mouth ?? 0.4; fillShape(g, sm([[218, 74], [242, 74], [240, 80 + 8 * roar], [220, 80 + 8 * roar]], 2), "#4a0e12", 1.4); line(g, [[220, 75], [240, 75]], 2.4, "#f8f4ec");
  // beard + long moustache whiskers hanging down to the chest (the black cords in the art)
  fillShape(g, sm([[214, 84], [246, 84], [244, 100], [230, 112], [216, 100]], 2), KD.hair, 1.4);
  for (const s of [-1, 1]) { const M = (p: P[]) => (s < 0 ? p : MK(p)); taper(g, M(curve([222, 76], [190 + sw * 0.4, 150], [170 + sw * 0.6, 260])), 4, KD.hair); }
  // horns: thick white, sweeping out and up
  for (const s of [-1, 1]) { const M = (p: P[]) => (s < 0 ? p : MK(p));
    fillShape(g, M(sm([[210, 44], [188, 50], [166, 40], [156, 18], [162, 0], [170, 16], [178, 30], [196, 34], [212, 34]], 4)), KD.horn, 2.2, [[M(sm([[210, 44], [188, 50], [166, 40], [156, 18], [162, 0], [166, 22], [184, 40]], 3)), KD.hornS]]);
    for (let k = 0; k < 4; k++) taper(g, M(curve([196 - k * 8, 36 + k * 2], [194 - k * 8, 42 + k * 2], [196 - k * 8, 46 + k * 2])), 1, KD.hornS); }
  // ---------- raised club for a swing (drawn in front)
  if (club > 0) { g.save(); g.translate(110, 80); g.rotate(-club * 1.2); g.translate(-110, -80); drawClub(); g.restore(); }
  g.restore();
};
export const drawKaido = (g: Ctx, x: number, y: number, s: number, o: KDOpt = {}) => { g.save(); g.translate(x, y); g.scale(s, s); g.translate(-KCX, -500); drawKaidoRef(g, o); g.restore(); };

// canon heights → scale: Whitebeard 666 cm (ref height 1000 units + hat), Kaido 710 cm (ref height 500 units)
export const WB_CM = 666, KAIDO_CM = 710;
/** Kaido scale that matches a Whitebeard drawn at scale wbS (both standing on the same ground) */
export const kaidoScaleFor = (wbS: number) => (wbS * 1000 * (KAIDO_CM / WB_CM)) / 500;
