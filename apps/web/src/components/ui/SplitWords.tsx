import { motion, useReducedMotion, type Variants } from "framer-motion";

interface SplitWordsProps {
  text: string;
  className?: string;
  /** Seconds before the first word rises. */
  delay?: number;
  /** Gap between words, in seconds. */
  stagger?: number;
  /** Animate when scrolled into view (default) or immediately on mount. */
  trigger?: "view" | "mount";
}

const sleeveVariants: Variants = { hidden: {}, show: {} };
const wordVariants: Variants = {
  hidden: { y: "112%" },
  show: { y: "0%" },
};

/**
 * Word-by-word masked rise. Each word sits in its own overflow-hidden sleeve,
 * so it appears to be pulled up from behind the line rather than fading in.
 *
 * The in-view trigger lives on the sleeve, not the word: the word starts
 * clipped outside its own overflow box, which IntersectionObserver would
 * otherwise treat as never visible.
 */
export default function SplitWords({
  text,
  className,
  delay = 0,
  stagger = 0.035,
  trigger = "view",
}: SplitWordsProps) {
  const reduced = useReducedMotion();
  const words = text.split(" ");

  if (reduced) {
    return <span className={className}>{text}</span>;
  }

  const sleeveProps =
    trigger === "mount"
      ? { animate: "show" as const }
      : {
          whileInView: "show" as const,
          viewport: { once: true, margin: "-70px" },
        };

  return (
    <span className={className}>
      {words.map((word, index) => (
        <span key={`${word}-${index}`}>
          <motion.span
            className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-bottom"
            variants={sleeveVariants}
            initial="hidden"
            {...sleeveProps}
          >
            <motion.span
              className="inline-block will-change-transform"
              variants={wordVariants}
              transition={{
                duration: 0.72,
                delay: delay + index * stagger,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              {word}
            </motion.span>
          </motion.span>
          {index < words.length - 1 ? " " : null}
        </span>
      ))}
    </span>
  );
}
