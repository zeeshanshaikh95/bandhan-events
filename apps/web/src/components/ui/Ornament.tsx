import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/utils/cn";

interface OrnamentProps {
  className?: string;
  delay?: number;
}

/**
 * The house flourish: a thin rule interrupted by a small lotus-diamond. It is
 * drawn on scroll rather than simply appearing, which gives section breaks a
 * sense of being typeset by hand.
 */
export default function Ornament({ className, delay = 0 }: OrnamentProps) {
  const reduced = useReducedMotion();

  return (
    <svg
      viewBox="0 0 320 32"
      fill="none"
      aria-hidden="true"
      className={cn("h-6 w-44 text-gold", className)}
    >
      <motion.path
        d="M0 16h116"
        stroke="currentColor"
        strokeOpacity="0.45"
        initial={reduced ? false : { pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, delay, ease: "easeInOut" }}
      />
      <motion.path
        d="M204 16h116"
        stroke="currentColor"
        strokeOpacity="0.45"
        initial={reduced ? false : { pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, delay, ease: "easeInOut" }}
      />
      <motion.g
        stroke="currentColor"
        strokeWidth="1"
        initial={reduced ? false : { opacity: 0, scale: 0.75 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, delay: delay + 0.25, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformOrigin: "160px 16px" }}
      >
        <path d="M160 4c7 5 10 8 10 12s-3 7-10 12c-7-5-10-8-10-12s3-7 10-12Z" />
        <circle cx="160" cy="16" r="1.8" fill="currentColor" stroke="none" />
        <path d="M141 16l3.5-3.5 3.5 3.5-3.5 3.5Z" fill="currentColor" stroke="none" opacity="0.7" />
        <path d="M172 16l3.5-3.5 3.5 3.5-3.5 3.5Z" fill="currentColor" stroke="none" opacity="0.7" />
      </motion.g>
    </svg>
  );
}
