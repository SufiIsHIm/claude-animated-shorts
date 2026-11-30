import React, { useEffect, useRef } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { deckSet } from "./sets";
import { sticker } from "./paint";
import { Pen, drawChar, FACES } from "./chars";
import * as M from "./motion";
export const SetPreview: React.FC<{ set: string }> = ({ set }) => {
  const f = useCurrentFrame(), ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const g = ref.current!.getContext("2d")!, t = f / 30; g.clearRect(0, 0, 1080, 1920);
    deckSet(g, t, { storm: set === "storm" ? 1 : 0 });
    const put = (lg: CanvasRenderingContext2D, who: any, x: number, y: number, s: number, face: string, arms: any) => { lg.save(); lg.translate(x, y); lg.scale(s, s); lg.translate(-300, -975); drawChar(new Pen(lg), who, { face: (FACES as any)[face], arms }); lg.restore(); };
    sticker(g, (lg) => put(lg, "hero", 470, 1640, 1.15, "confident", M.idle(t)), 9, 1640, 470, 190);
    sticker(g, (lg) => put(lg, "doctor", 860, 1560, 0.85, "worried", M.idle(t, 2)), 7, 1560, 860, 140);
  }, [f, set]);
  return <AbsoluteFill><canvas ref={ref} width={1080} height={1920} /></AbsoluteFill>;
};
