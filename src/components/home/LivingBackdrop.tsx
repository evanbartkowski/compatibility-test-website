"use client";

import { useRef, type RefObject } from "react";
import { useCanvasScene, type SceneDraw } from "./useCanvasScene";

export function LivingBackdrop({
  moving = true,
  pointer,
  className = "living-backdrop",
}: {
  moving?: boolean;
  pointer?: RefObject<{ x: number; y: number }>;
  className?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);

  const draw: SceneDraw = (ctx, width, height, time, palette) => {
    const px = pointer?.current ? pointer.current.x * 32 : 0;
    const py = pointer?.current ? pointer.current.y * 24 : 0;

    // 1. SoulFlame Ambient Lighting — Glowing Violet, Rose, and Cyan Nebulae
    const orbs = [
      {
        baseX: 0.2,
        baseY: 0.2,
        speedX: 0.08,
        speedY: 0.06,
        radiusMult: 0.48,
        pulseFreq: 0.72,
        colorInner: "rgba(168, 85, 247, 0.24)", // Luminous Violet
        colorMid: "rgba(124, 58, 237, 0.11)",
        colorOuter: "rgba(168, 85, 247, 0)",
      },
      {
        baseX: 0.8,
        baseY: 0.24,
        speedX: -0.07,
        speedY: 0.06,
        radiusMult: 0.45,
        pulseFreq: 0.82,
        colorInner: "rgba(244, 63, 94, 0.22)", // Glowing Rose
        colorMid: "rgba(225, 29, 72, 0.10)",
        colorOuter: "rgba(244, 63, 94, 0)",
      },
      {
        baseX: 0.5,
        baseY: 0.16,
        speedX: -0.05,
        speedY: 0.07,
        radiusMult: 0.38,
        pulseFreq: 0.68,
        colorInner: "rgba(34, 211, 238, 0.18)", // Starlight Cyan
        colorMid: "rgba(6, 182, 212, 0.07)",
        colorOuter: "rgba(34, 211, 238, 0)",
      },
      {
        baseX: 0.18,
        baseY: 0.78,
        speedX: 0.06,
        speedY: -0.05,
        radiusMult: 0.44,
        pulseFreq: 0.58,
        colorInner: "rgba(192, 38, 211, 0.19)", // Magenta-Violet
        colorMid: "rgba(139, 92, 246, 0.09)",
        colorOuter: "rgba(192, 38, 211, 0)",
      },
      {
        baseX: 0.82,
        baseY: 0.76,
        speedX: -0.06,
        speedY: -0.07,
        radiusMult: 0.42,
        pulseFreq: 0.76,
        colorInner: "rgba(56, 189, 248, 0.16)", // Celestial Cyan
        colorMid: "rgba(14, 116, 144, 0.07)",
        colorOuter: "rgba(56, 189, 248, 0)",
      },
    ];

    for (let i = 0; i < orbs.length; i++) {
      const orb = orbs[i];
      const driftX = Math.sin(time * orb.speedX + i * 1.5) * (width * 0.12) + px;
      const driftY = Math.cos(time * orb.speedY + i * 1.8) * (height * 0.1) + py;
      const ox = width * orb.baseX + driftX;
      const oy = height * orb.baseY + driftY;

      const pulse = Math.sin(time * orb.pulseFreq + i) * 0.18 + 1.0;
      const r = Math.max(width * orb.radiusMult, 280) * pulse;

      const grad = ctx.createRadialGradient(ox, oy, 0, ox, oy, r);
      grad.addColorStop(0, orb.colorInner);
      grad.addColorStop(0.52, orb.colorMid);
      grad.addColorStop(1, orb.colorOuter);

      ctx.globalAlpha = palette.dark ? 0.95 : 0.45;
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
    }

    // 2. Subtle Silk Aurora Waves (Violet, Rose & Cyan filaments)
    const waveCount = 5;
    for (let w = 0; w < waveCount; w++) {
      const waveY = height * 0.64 + w * 22 + py * 0.35;
      const waveAlpha =
        (palette.dark ? 0.075 : 0.03) + Math.sin(time * 0.45 + w) * 0.02;

      ctx.beginPath();
      for (let x = 0; x <= width; x += 18) {
        const y =
          waveY +
          Math.sin(x / 140 + time * 0.3 + w * 0.35) * 24 +
          Math.cos(x / 82 - time * 0.2 + w * 0.22) * 10;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle =
        w % 3 === 0
          ? "rgba(168, 85, 247, 0.5)"
          : w % 3 === 1
            ? "rgba(244, 63, 94, 0.45)"
            : "rgba(34, 211, 238, 0.42)";
      ctx.lineWidth = 1.05;
      ctx.globalAlpha = waveAlpha;
      ctx.stroke();
    }

    // 3. Subtle Celestial Particles, 4-Point Twinkling Stars & Constellation Dust
    const particleCount = 64;
    const stars: Array<{ x: number; y: number }> = [];

    for (let i = 0; i < particleCount; i++) {
      const driftTime = time * 0.22 + i * 37.7;
      const x =
        ((((i * 113.27 + Math.sin(driftTime * 0.55) * 34) % width) + width) %
          width) +
        px * 0.16;
      const y =
        ((((height - (driftTime * 20 + i * 47)) % height) + height) % height) +
        py * 0.16;

      if (i < 16) stars.push({ x, y });

      const twinkle = Math.sin(time * (0.9 + (i % 5) * 0.24) + i * 2.1) * 0.5 + 0.5;
      const isHeroStar = i % 9 === 0;
      const size = isHeroStar ? 2.2 : i % 3 === 0 ? 1.45 : 0.9;

      const color =
        i % 4 === 0
          ? "rgba(196, 181, 253, 0.92)" // Soft Violet Starlight
          : i % 4 === 1
            ? "rgba(251, 113, 133, 0.88)" // Rose Spark
            : i % 4 === 2
              ? "rgba(103, 232, 249, 0.88)" // Cyan Shimmer
              : "rgba(248, 250, 252, 0.82)"; // Pure Star White

      ctx.globalAlpha = (palette.dark ? 0.22 : 0.12) + twinkle * 0.42;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();

      // Delicate 4-point celestial sparkle on hero stars
      if (isHeroStar && palette.dark) {
        const arm = 5 + twinkle * 4.5;
        ctx.strokeStyle = color;
        ctx.lineWidth = 0.7;
        ctx.globalAlpha = 0.18 + twinkle * 0.32;
        ctx.beginPath();
        ctx.moveTo(x - arm, y);
        ctx.lineTo(x + arm, y);
        ctx.moveTo(x, y - arm);
        ctx.lineTo(x, y + arm);
        ctx.stroke();
      }
    }

    // Whisper-soft constellation filaments linking nearby primary stars
    if (palette.dark) {
      ctx.lineWidth = 0.6;
      for (let a = 0; a < stars.length; a++) {
        for (let b = a + 1; b < stars.length; b++) {
          const dx = stars[a].x - stars[b].x;
          const dy = stars[a].y - stars[b].y;
          const dist = Math.hypot(dx, dy);
          if (dist < 145) {
            ctx.strokeStyle = "rgba(196, 181, 253, 0.4)";
            ctx.globalAlpha = (1 - dist / 145) * 0.12;
            ctx.beginPath();
            ctx.moveTo(stars[a].x, stars[a].y);
            ctx.lineTo(stars[b].x, stars[b].y);
            ctx.stroke();
          }
        }
      }
    }

    ctx.globalAlpha = 1;
  };

  useCanvasScene(canvas, draw, moving);

  return (
    <canvas
      ref={canvas}
      className={className}
      aria-hidden="true"
      data-moving={moving}
    />
  );
}
