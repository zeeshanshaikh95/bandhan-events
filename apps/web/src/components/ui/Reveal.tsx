import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

interface RevealProps {
  children: ReactNode;
  /** Stagger delay in seconds. */
  delay?: number;
  className?: string;
  /** Render without motion (for Hero elements that animate themselves). */
  as?: "div" | "section" | "li" | "article";
  /** How far the element travels, in pixels. */
  distance?: number;
}

/**
 * Fade-up on scroll with a short focus-pull. Subtle by design; disabled
 * entirely when the user prefers reduced motion.
 */
export default function Reveal({
  children,
  delay = 0,
  className,
  as = "div",
  distance = 28,
}: RevealProps) {
  const reduced = useReducedMotion();
  const MotionTag = motion[as];

  if (reduced) {
    const Tag = as;
    return <Tag className={className}>{children}</Tag>;
  }

  return (
    <MotionTag
      className={className}
      initial={{ opacity: 0, y: distance, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </MotionTag>
  );
}
