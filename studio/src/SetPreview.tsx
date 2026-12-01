import React, { useEffect, useRef } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { deckSet, desertSet, clinicSet, skyIslandSet, stormSkySet } from "./sets";
import { sticker } from "./paint";
import { Pen, drawChar, drawRaptor, drawSteelBall, drawTusk, FACES } from "./chars";
import * as M from "./motion";
import { CHIBI } from "./chibi";
import { JOJO } from "./jojoface";
import { drawHorse } from "./horse";
export const SetPreview: React.FC<{ set: string }> = ({ set }) => {
  const f = useCurrentFrame(), ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = ref.current!.getContext("2d")!, t = f / 30; g.clearRect(0, 0, 1080, 1920);
    if (set === "desert") { desertSet(g, t); return; } if (set === "clinic") { clinicSet(g, t); return; } if (set === "clinicDark") { clinicSet(g, t, 1, 0.5); return; }
    if (set === "island") { skyIslandSet(g, t); return; } if (set === "islandP") { skyIslandSet(g, t, 1); return; } if (set === "stormsky") { stormSkySet(g, t); return; }
    deckSet(g, t, { storm: set === "storm" ? 1 : 0 });
    const put = (lg: CanvasRenderingContext2D, who: any, x: number, y: number, s: number, face: string, arms: any, fp?: any, hybrid?: number) => { lg.save(); lg.translate(x, y); lg.scale(s, s); lg.translate(-300, -975); drawChar(new Pen(lg), who, { face: (FACES as any)[face], arms, t, fp, hybrid }); lg.restore(); };
    if (set === "horses") { g.fillStyle = "#f6dcb0"; g.fillRect(0, 0, 1080, 1920);
      drawHorse(g, "valkyrie", 520, 620, 1.0, t, t * 9, 1);
      drawHorse(g, "slowdancer", 520, 1220, 1.0, t, t * 9 + 1, 1);
      drawHorse(g, "yours", 520, 1830, 1.0, t, 0, 0, "betrayed"); return; }
    if (set === "jojofaces") { g.fillStyle = "#f6dcb0"; g.fillRect(0, 0, 1080, 1920);
      const names = ["neutral", "cool", "smug", "smirk", "intense", "menacing", "shock", "fear", "rage", "disgust", "grin", "laugh"];
      const who = ["gyro", "johnny", "diego"];
      names.forEach((n, i) => { const x = (i % 3) * 360 + 180, y = Math.floor(i / 3) * 480 + 120;
        g.save(); g.beginPath(); g.rect(x - 175, y - 110, 350, 460); g.clip(); put(g, who[i % 3], x, y + 1080 - (i % 3 === 1 ? 256 : 0), 1.6, "neutral", M.idle(t), (JOJO as any)[n], 0); g.restore();
        g.fillStyle = "#1a0f24"; g.font = "bold 34px sans-serif"; g.textAlign = "center"; g.fillText(n, x, y + 335); }); return; }
    if (set === "sbr") { g.fillStyle = "#f6dcb0"; g.fillRect(0, 0, 1080, 1920);
      put(g, "gyro", 300, 950, 0.95, "smug", M.idle(t), { ...(CHIBI as any).smug });
      put(g, "johnny", 780, 950, 0.95, "neutral", M.idle(t, 2), (CHIBI as any).neutral);
      put(g, "you", 200, 1850, 0.8, "worried", M.idle(t, 1), (CHIBI as any).worried);
      put(g, "diego", 540, 1850, 0.8, "smug", M.idle(t), (CHIBI as any).smug, 0);
      put(g, "diego", 880, 1850, 0.8, "angry", M.idle(t), { ...(CHIBI as any).shock, mouthOpen: 0.9, smile: 0.6 }, 1);
      return; }
    if (set === "raptor") { g.fillStyle = "#f6dcb0"; g.fillRect(0, 0, 1080, 1920); drawRaptor(new Pen(g), 580, 900, 1.0, t, 0.9);
      drawSteelBall(g, 260, 1250, 120, t, 0); drawSteelBall(g, 780, 1250, 120, t, 1);
      drawTusk(g, 540, 1600, 1.4, t); return; }
    if (set === "chopper") { g.fillStyle = "#cfe8ff"; g.fillRect(0, 0, 1080, 1920);
      put(g, "chopper", 540, 1100, 1.5, "grin", M.wave(t), (CHIBI as any).grin);
      ["neutral", "worried", "shock", "talk", "confident", "happyTalk"].forEach((n, i) => put(g, "chopper", 100 + i * 176, 1800, 0.55, "neutral", M.idle(t), (CHIBI as any)[n]));
      return; }
    if (set === "faces") { g.fillStyle = "#cfe8ff"; g.fillRect(0, 0, 1080, 1920);
      ["neutral", "grin", "confident", "smug", "wink", "shock", "worried", "angry", "talk", "ko", "dazed", "happyTalk"].forEach((n, i) => {
        const x = (i % 3) * 360 + 180, y = Math.floor(i / 3) * 480 + 470;
        put(g, "hero", x, y + 520, 0.95, "neutral", M.idle(t), (CHIBI as any)[n]); g.fillStyle = "#1a0f24"; g.font = "bold 34px sans-serif"; g.textAlign = "center"; g.fillText(n, x, y + 30);
      }); return; }
    if (set === "g5") { g.clearRect(0, 0, 1080, 1920); skyIslandSet(g, t); sticker(g, (lg) => put(lg, "gear5", 540, 1750, 1.6, "g5", M.gear5Rise(t, 1)), 9); return; }
    sticker(g, (lg) => put(lg, "hero", 470, 1640, 1.15, "confident", M.idle(t)), 9, 1640, 470, 190);
    sticker(g, (lg) => put(lg, "doctor", 860, 1560, 0.85, "worried", M.idle(t, 2)), 7, 1560, 860, 140);
  }, [f, set]);
  return <AbsoluteFill><canvas ref={ref} width={1080} height={1920} /></AbsoluteFill>;
};
