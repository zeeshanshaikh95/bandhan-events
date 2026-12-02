import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

/**
 * A restrained route change: a gold hairline sweeps across the top while the
 * new page settles under a short ivory veil. Nothing blocks pointer events,
 * nothing goes fully blank, and reduced-motion visitors skip it.
 */
export default function PageTransition() {
  const { pathname } = useLocation();
  const reduced = useReducedMotion();
  const first = useRef(true);
  const [active, setActive] = useState(false);
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (reduced) return;

    setNonce((value) => value + 1);
    setActive(true);
    const timer = window.setTimeout(() => setActive(false), 620);
    return () => window.clearTimeout(timer);
  }, [pathname, reduced]);

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          key={nonce}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[70]"
          exit={{ opacity: 0 }}
        >
          <motion.span
            className="absolute inset-x-0 top-0 h-[2px] origin-left bg-gradient-to-r from-gold-deep via-gold to-gold-soft"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          />
          <motion.span
            className="absolute inset-0 bg-ivory"
            initial={{ opacity: 0.34 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.42, ease: "easeOut" }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
