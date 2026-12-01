import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

interface Mote {
  x: number;
  y: number;
  radius: number;
  speed: number;
  drift: number;
  phase: number;
  alpha: number;
}

/**
 * Slow candle-mote drift over the hero photograph. Deliberately tiny (36
 * motes, one canvas, capped DPR) so it reads as atmosphere rather than an
 * effect. Disabled for reduced motion and when the tab is hidden.
 */
export default function Embers({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let frame = 0;
    let last = performance.now();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const motes: Mote[] = Array.from({ length: 36 }, () => ({
      x: Math.random(),
      y: Math.random(),
      radius: 0.5 + Math.random() * 1.5,
      speed: 0.006 + Math.random() * 0.014,
      drift: 0.1 + Math.random() * 0.35,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.18 + Math.random() * 0.4,
    }));

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (now: number) => {
      const delta = Math.min(48, now - last);
      last = now;
      ctx.clearRect(0, 0, width, height);

      for (const mote of motes) {
        mote.y -= mote.speed * (delta / 16);
        if (mote.y < -0.05) {
          mote.y = 1.05;
          mote.x = Math.random();
        }

        const x = (mote.x + Math.sin(now / 2600 + mote.phase) * 0.012 * mote.drift) * width;
        const y = mote.y * height;
        const twinkle = 0.55 + Math.sin(now / 1400 + mote.phase) * 0.45;

        ctx.beginPath();
        ctx.arc(x, y, mote.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(226, 202, 156, ${mote.alpha * twinkle})`;
        ctx.fill();
      }

      frame = requestAnimationFrame(draw);
    };

    const onVisibility = () => {
      cancelAnimationFrame(frame);
      if (!document.hidden) {
        last = performance.now();
        frame = requestAnimationFrame(draw);
      }
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [reduced]);

  if (reduced) return null;

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={className ?? "pointer-events-none absolute inset-0 h-full w-full"}
    />
  );
}
