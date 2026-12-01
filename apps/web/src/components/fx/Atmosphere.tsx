import { motion, useScroll, useSpring } from "framer-motion";

const NOISE =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E\")";

/**
 * Site-wide atmosphere: a hairline gold reading progress and a barely-there
 * paper grain. Both are decorative, fixed and pointer-transparent, so they
 * never interfere with content, focus or the admin area.
 */
export default function Atmosphere() {
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 28,
    mass: 0.25,
  });

  return (
    <>
      <motion.div
        aria-hidden="true"
        className="fixed inset-x-0 top-0 z-[58] h-[2px] origin-left bg-gradient-to-r from-gold-deep via-gold to-gold-soft"
        style={{ scaleX: progress }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[45] opacity-[0.045] mix-blend-multiply"
        style={{ backgroundImage: NOISE, backgroundSize: "180px 180px" }}
      />
    </>
  );
}
