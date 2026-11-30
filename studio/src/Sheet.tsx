import React, { useEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { Pen, drawChar, FACES, Who } from "./chars";

const BG = "#f6e3c4";
export const Sheet: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!, g = c.getContext("2d")!;
    g.fillStyle = BG; g.fillRect(0, 0, 1080, 1920);
    const put = (who: Who, x: number, y: number, s: number, face: keyof typeof FACES, arm?: any) => {
      g.save(); g.translate(x, y); g.scale(s, s); drawChar(new Pen(g), who, { face: FACES[face], arm }); g.restore();
    };
    // full bodies
    put("hero", 20, 40, 0.62, "grin", "thumb");
    put("doctor", 360, 40, 0.62, "worried");
    put("volt", 700, 40, 0.62, "smug", "point");
    // hero expression row(s): crop heads by drawing scaled characters and clipping
    const faces: (keyof typeof FACES)[] = ["neutral", "grin", "smug", "shock", "wink", "blink", "worried", "angry", "confident", "talk"];
    faces.forEach((f, i) => {
      const col = i % 5, row = Math.floor(i / 5), x = 20 + col * 210, y = 760 + row * 300;
      g.save(); g.beginPath(); g.rect(x, y, 200, 280); g.clip();
      g.fillStyle = "#fff8ec"; g.fillRect(x, y, 200, 280);
      g.translate(x - 65, y - 70); g.scale(0.55, 0.55);
      drawChar(new Pen(g), "hero", { face: FACES[f] });
      g.restore();
      g.fillStyle = "#22161f"; g.font = "bold 26px sans-serif"; g.textAlign = "center"; g.fillText(f, x + 100, y + 272);
    });
    // doctor + volt faces
    (["worried", "shock", "grin", "talk"] as const).forEach((f, i) => {
      const x = 20 + i * 260, y = 1380;
      g.save(); g.beginPath(); g.rect(x, y, 250, 250); g.clip(); g.fillStyle = "#eef5ff"; g.fillRect(x, y, 250, 250);
      g.translate(x - 85, y - 150); g.scale(0.7, 0.7); drawChar(new Pen(g), "doctor", { face: FACES[f] }); g.restore();
    });
    (["smug", "angry", "shock", "grin"] as const).forEach((f, i) => {
      const x = 20 + i * 260, y = 1650;
      g.save(); g.beginPath(); g.rect(x, y, 250, 250); g.clip(); g.fillStyle = "#2b2550"; g.fillRect(x, y, 250, 250);
      g.translate(x - 85, y - 110); g.scale(0.7, 0.7); drawChar(new Pen(g), "volt", { face: FACES[f] }); g.restore();
    });
  }, []);
  return <AbsoluteFill><canvas ref={ref} width={1080} height={1920} /></AbsoluteFill>;
};
