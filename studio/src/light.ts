// Character lighting for Obito vs Akainu: every figure is rendered into its own layer, then composited with
//  • a cast shadow: the figure's own silhouette sheared and flattened onto the floor away from the key light (soft, half-res)
//  • a contact shadow: the same silhouette squashed almost flat, darker, tight to the feet (ambient occlusion)
//  • form shading: the side away from the key light darkened, a tinted fill from the environment (magma glow, Kamui grey)
//  • a rim light: a thin bright edge on the side facing the key light
type Ctx = CanvasRenderingContext2D;
const L: Record<string, OffscreenCanvas> = {};
const lay = (k: string, w: number, h: number) => { if (!L[k] || L[k].width !== w || L[k].height !== h) L[k] = new OffscreenCanvas(w, h); const c = L[k]; const g = c.getContext("2d")! as unknown as Ctx; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-over"; g.globalAlpha = 1; g.filter = "none"; g.clearRect(0, 0, w, h); return { c, g }; };

export type Light = {
  k?: number;        // shadow shear: negative = shadow falls to the left (light from the right)
  sq?: number;       // shadow length (0..1 of the figure's height, foreshortened on the floor)
  alpha?: number;    // cast-shadow strength
  contact?: number;  // contact-shadow strength
  side?: 1 | -1;     // which side the key light comes from (+1 = right)
  shade?: number;    // darkness of the far side
  rim?: string; rimA?: number; rimW?: number;
  tint?: string; tintA?: number; tintX?: number; tintY?: number; tintR?: number; // environment glow (screen coords)
  noShadow?: boolean;
};
export const DAY: Light = { k: -0.55, sq: 0.26, alpha: 0.34, contact: 0.55, side: 1, shade: 0.28, rim: "#fff4dc", rimA: 0.55, rimW: 5 };
export const KAMUI: Light = { k: 0.35, sq: 0.2, alpha: 0.4, contact: 0.6, side: -1, shade: 0.35, rim: "#cfe6ee", rimA: 0.4, rimW: 4 };

/** draw a figure lit. draw(ctx) paints it in the caller's current transform; groundY is its feet line in those coords; cx/w its centre and half-width */
export const lit = (g: Ctx, draw: (c: Ctx) => void, groundY: number, cx: number, w: number, o: Light = DAY) => {
  const W = g.canvas.width, H = g.canvas.height, M = g.getTransform();
  const A = lay("litA", W, H); A.g.setTransform(M); draw(A.g); A.g.setTransform(1, 0, 0, 1, 0, 0);
  const gy = M.b * cx + M.d * groundY + M.f, sx = M.a * cx + M.c * groundY + M.e, sw = Math.abs(M.a) * w;
  if (!o.noShadow) {
    const S = lay("litS", W >> 1, H >> 1); S.g.setTransform(0.5, 0, 0, 0.5, 0, 0); S.g.drawImage(A.c, 0, 0); S.g.globalCompositeOperation = "source-in"; S.g.fillStyle = "#0a0610"; S.g.fillRect(0, 0, W, H);
    g.save(); const k = o.k ?? -0.55, sq = o.sq ?? 0.26;
    g.globalAlpha = o.alpha ?? 0.34; g.setTransform(2, 0, -2 * k, 2 * sq, k * gy, (1 - sq) * gy); g.drawImage(S.c, 0, 0);
    const cq = 0.05; g.globalAlpha = o.contact ?? 0.55; g.setTransform(2, 0, -2 * k * 0.2, 2 * cq, k * 0.2 * gy, (1 - cq) * gy + 2); g.drawImage(S.c, 0, 0);
    g.restore();
  }
  // form shading + environment tint, applied inside the figure only
  const sd = o.side ?? 1, sh = o.shade ?? 0.28;
  A.g.globalCompositeOperation = "source-atop";
  if (sh > 0) { const gr = A.g.createLinearGradient(sx - sd * sw, 0, sx + sd * sw * 0.6, 0); gr.addColorStop(0, `rgba(18,10,34,${sh})`); gr.addColorStop(1, "rgba(18,10,34,0)"); A.g.fillStyle = gr; A.g.fillRect(0, 0, W, H);
    const vg = A.g.createLinearGradient(0, gy - Math.abs(M.d) * 260, 0, gy); vg.addColorStop(0, "rgba(18,10,34,0)"); vg.addColorStop(1, `rgba(18,10,34,${sh * 0.8})`); A.g.fillStyle = vg; A.g.fillRect(0, 0, W, H); }
  if (o.tint) { const r = o.tintR ?? 600, gr = A.g.createRadialGradient(o.tintX ?? sx, o.tintY ?? gy, 0, o.tintX ?? sx, o.tintY ?? gy, r); gr.addColorStop(0, o.tint.replace("A)", `${o.tintA ?? 0.4})`)); gr.addColorStop(1, o.tint.replace("A)", "0)")); A.g.fillStyle = gr; A.g.fillRect(0, 0, W, H); }
  A.g.globalCompositeOperation = "source-over";
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(A.c, 0, 0);
  // rim light on the edge facing the key light
  if (o.rim && (o.rimA ?? 0) > 0) { const R = lay("litR", W, H), d = (o.rimW ?? 5) * Math.max(0.6, Math.min(2.5, Math.abs(M.a) * 1.4));
    R.g.drawImage(A.c, 0, 0); R.g.globalCompositeOperation = "source-in"; R.g.fillStyle = o.rim; R.g.fillRect(0, 0, W, H); R.g.globalCompositeOperation = "destination-out"; R.g.drawImage(A.c, -sd * d, d * 0.6);
    g.globalAlpha = o.rimA ?? 0.5; g.globalCompositeOperation = "lighter"; g.drawImage(R.c, 0, 0); }
  g.restore();
};

/** draw something with its body bent into a C-curve (as when punched in the gut): horizontal strips offset by amt·((y−yc)/half)²,
 *  then the bent figure is rotated by rot about (px, py) — so the bend always runs across the body, whatever the angle. Screen-space. */
export const bent = (g: Ctx, draw: (c: Ctx) => void, yc: number, half: number, amt: number, rot = 0, px = 0, py = 0) => {
  const W = g.canvas.width, H = g.canvas.height, M = g.getTransform(); const A = lay("bendA", W, H); A.g.setTransform(M); draw(A.g);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(px, py); g.rotate(rot); g.translate(-px, -py);
  for (let y = 0; y < H; y += 6) { const u = (y - yc) / half, dx = amt * Math.min(1.6, u * u); g.drawImage(A.c, 0, y, W, 6, dx, y, W, 6); } g.restore();
};
