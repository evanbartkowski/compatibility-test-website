"use client";

import { useEffect, useState } from "react";

export function AnimatedScoreNumber({
  value,
  durationMs = 650,
}: {
  value: number;
  durationMs?: number;
}) {
  const target = Math.round(value);
  const [display, setDisplay] = useState(target);

  useEffect(() => {
    if (typeof window === "undefined") {
      setDisplay(target);
      return;
    }
    const reduced = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduced || durationMs <= 0) {
      setDisplay(target);
      return;
    }

    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / durationMs);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(target * eased));
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    };
    setDisplay(0);
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, durationMs]);

  return <>{display}</>;
}
