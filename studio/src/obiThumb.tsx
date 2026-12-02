// Thumbnail for "Obito vs Akainu": Six Paths Obito (cold Kamui side) vs Akainu (magma side), split by a glowing jagged seam.
import React, { useEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { drawSixPaths } from "./sixpaths";
import { drawAkainu } from "./akainu";
import { magmaBillow } from "./magma";
import { lit, DAY } from "./light";

type G = CanvasRenderingContext2D;
const txt = (g: G, s: string, x: number, y: number, size: number, fill: string, rot = 0) => {
  g.save(); g.translate(x, y); g.rotate(rot); g.font = `900 ${size}px 'Arial Black', Impact, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  g.lineWidth = size * 0.3; g.strokeStyle = "#ffffff"; g.strokeText(s, 0, 0); g.lineWidth = size * 0.16; g.strokeStyle = "#120808"; g.strokeText(s, 0, 0); g.fillStyle = fill; g.fillText(s, 0, 0); g.restore(); };

export const OBIThumb: React.FC<{ format: "vertical" | "landscape" }> = ({ format }) => {
  const ref = useRef<HTMLCanvasElement>(null), V = format === "vertical", W = V ? 1080 : 1280, H = V ? 1920 : 720;
  useEffect(() => {
    const g = ref.current!.getContext("2d")!; const T = 1.3;
    const seam = (y: number) => W * 0.5 + (V ? 120 : 60) - y * (V ? 0.13 : 0.17) + ((Math.floor(y / 60) % 2) ? 26 : -26);
    const half = (left: boolean) => { g.beginPath(); g.moveTo(left ? 0 : W, 0); for (let y = 0; y <= H; y += 60) g.lineTo(seam(y), y); g.lineTo(left ? 0 : W, H); g.closePath(); };
    // left: Kamui void — cold violet, swirl rings, grey blocks
    g.save(); half(true); g.clip(); const lb = g.createRadialGradient(W * 0.25, H * 0.4, 50, W * 0.25, H * 0.4, H); lb.addColorStop(0, "#4a3a7a"); lb.addColorStop(1, "#08060e"); g.fillStyle = lb; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 16; i++) { g.strokeStyle = `rgba(170,150,255,${0.25 - i * 0.012})`; g.lineWidth = 10; g.beginPath(); g.arc(W * 0.25, H * 0.38, 60 + i * (V ? 70 : 40), i * 0.7, i * 0.7 + 4.2); g.stroke(); }
    for (let i = 0; i < 9; i++) { g.fillStyle = `rgba(110,116,124,${0.5 - i * 0.04})`; const bx = i * W * 0.07, bh = (V ? 260 : 120) * (0.4 + (i % 3) * 0.3); g.fillRect(bx, H - bh, W * 0.065, bh); }
    g.restore();
    // right: magma — red-orange heat, churning billows rising
    g.save(); half(false); g.clip(); const rb = g.createLinearGradient(0, 0, 0, H); rb.addColorStop(0, "#2a0604"); rb.addColorStop(0.6, "#8a1a08"); rb.addColorStop(1, "#ff7a1a"); g.fillStyle = rb; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 9; i++) magmaBillow(g, W * (0.55 + 0.1 * (i % 5)), H * (0.95 - 0.09 * i), (V ? 110 : 60) * (1.2 - i * 0.06), T + i, { heat: 1, smoke: 0.5, seed: i * 7 });
    g.restore();
    // the characters, lit: Obito cool rim, Akainu hot rim; Akainu's magma fist raised toward the seam
    const ob = V ? { x: 300, y: 2150, s: 1.35 } : { x: 300, y: 900, s: 0.62 }, ak = V ? { x: 800, y: 2200, s: 1.12 } : { x: 960, y: 930, s: 0.56 };
    lit(g, (c) => drawSixPaths(c, ob.x, ob.y, ob.s, { t: T, aura: 1, float: 1 }), ob.y, ob.x, 300 * ob.s, { ...DAY, noShadow: true, side: -1, shade: 0.3, rim: "#c8b8ff", rimA: 1, rimW: 8, tint: "rgba(140,110,255,A)", tintA: 0.25, tintX: ob.x, tintY: ob.y - 600 * ob.s });
    lit(g, (c) => drawAkainu(c, ak.x, ak.y, ak.s, { t: T, magma: 1, punch: 1.55, punchSide: -1, scowl: 1, glow: 1 }), ak.y, ak.x, 330 * ak.s, { ...DAY, noShadow: true, side: -1, shade: 0.35, rim: "#ffb050", rimA: 1, rimW: 8, tint: "rgba(255,110,30,A)", tintA: 0.35, tintX: ak.x - 200 * ak.s, tintY: ak.y - 700 * ak.s });
    // glowing seam
    g.save(); g.beginPath(); for (let y = 0; y <= H; y += 60) (y ? g.lineTo(seam(y), y) : g.moveTo(seam(y), y)); g.lineWidth = V ? 22 : 12; g.strokeStyle = "rgba(255,240,200,0.35)"; g.stroke(); g.lineWidth = V ? 8 : 5; g.strokeStyle = "#fff6d8"; g.stroke(); g.restore();
    // vignette + text
    const vg = g.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.85); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,0.6)"); g.fillStyle = vg; g.fillRect(0, 0, W, H);
    if (V) { txt(g, "OBITO", 290, 170, 140, "#d8ccff", -0.04); txt(g, "AKAINU", 760, 330, 140, "#ff8a3a", -0.04); txt(g, "VS", 560, 520, 230, "#ffd040", -0.08); txt(g, "WHO WINS?", 540, 1700, 150, "#ffe14a", -0.03); }
    else { txt(g, "OBITO", 270, 90, 96, "#d8ccff", -0.04); txt(g, "AKAINU", 1010, 90, 90, "#ff8a3a", -0.04); txt(g, "VS", 640, 330, 170, "#ffd040", -0.08); txt(g, "WHO WINS?", 640, 640, 92, "#ffe14a", -0.02); }
  }, [V, W, H]);
  return <AbsoluteFill><canvas ref={ref} width={W} height={H} style={{ width: "100%", height: "100%" }} /></AbsoluteFill>;
};
