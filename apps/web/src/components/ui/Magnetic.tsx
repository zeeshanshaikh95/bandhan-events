import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { cn } from "@/utils/cn";

interface MagneticProps {
  children: ReactNode;
  className?: string;
  /** 0.1 is a whisper, 0.35 is playful. */
  strength?: number;
}

/**
 * Pulls its child a few pixels toward the pointer. Fine-pointer devices
 * only, and never when reduced motion is requested - touch users get the
 * button exactly where they tapped.
 */
export default function Magnetic({ children, className, strength = 0.22 }: MagneticProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [finePointer, setFinePointer] = useState(false);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 180, damping: 18, mass: 0.35 });
  const springY = useSpring(y, { stiffness: 180, damping: 18, mass: 0.35 });

  useEffect(() => {
    const query = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setFinePointer(query.matches);
    update();
    if (query.addEventListener) query.addEventListener("change", update);
    else query.addListener(update);
    return () => {
      if (query.removeEventListener) query.removeEventListener("change", update);
      else query.removeListener(update);
    };
  }, []);

  const enabled = finePointer && !reduced;

  return (
    <motion.div
      ref={ref}
      className={cn("inline-flex", className)}
      style={enabled ? { x: springX, y: springY } : undefined}
      onPointerMove={
        enabled
          ? (event) => {
              const rect = ref.current?.getBoundingClientRect();
              if (!rect) return;
              x.set((event.clientX - (rect.left + rect.width / 2)) * strength);
              y.set((event.clientY - (rect.top + rect.height / 2)) * strength);
            }
          : undefined
      }
      onPointerLeave={
        enabled
          ? () => {
              x.set(0);
              y.set(0);
            }
          : undefined
      }
    >
      {children}
    </motion.div>
  );
}
