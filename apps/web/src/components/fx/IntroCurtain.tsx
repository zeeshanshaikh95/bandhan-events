import { useCallback, useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import Logo from "@/components/ui/Logo";
import { markIntroSeen, shouldPlayIntro } from "@/lib/intro";

/**
 * Once-per-session opening: two ivory panels part like ceremony drapes while
 * the house mark holds the centre. It lasts under two seconds, any key or tap
 * skips it, and reduced-motion visitors never see it at all.
 */
export default function IntroCurtain() {
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(() => {
    const motionAllowed =
      typeof window !== "undefined" &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return motionAllowed && shouldPlayIntro();
  });

  const dismiss = useCallback(() => {
    markIntroSeen();
    setOpen(false);
  }, []);

  useEffect(() => {
    if (!open) return;
    if (reduced) {
      dismiss();
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const timer = window.setTimeout(dismiss, 1900);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" || event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        dismiss();
      }
    };

    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, reduced, dismiss]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[200] overflow-hidden"
      aria-hidden="true"
      onClick={dismiss}
    >
      {/* The two drapes */}
      <motion.div
        className="absolute inset-y-0 left-0 w-1/2 bg-ivory-soft bg-grain"
        initial={{ x: 0 }}
        animate={{ x: "-101%" }}
        transition={{ delay: 1.0, duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
      >
        <span className="absolute inset-y-0 right-0 w-px bg-gold/40" />
      </motion.div>
      <motion.div
        className="absolute inset-y-0 right-0 w-1/2 bg-ivory-soft bg-grain"
        initial={{ x: 0 }}
        animate={{ x: "101%" }}
        transition={{ delay: 1.0, duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
      >
        <span className="absolute inset-y-0 left-0 w-px bg-gold/40" />
      </motion.div>

      {/* Hairline frame over the drapes */}
      <span className="absolute inset-x-0 top-0 h-px bg-gold/30" />
      <span className="absolute inset-x-0 bottom-0 h-px bg-gold/30" />

      {/* Centre mark */}
      <motion.div
        className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 1, 1, 0], y: [10, 0, 0, -8] }}
        transition={{
          duration: 1.35,
          times: [0, 0.2, 0.64, 1],
          ease: "easeInOut",
        }}
      >
        <Logo variant="dark" className="h-20 w-auto sm:h-24" />
        <span lang="hi" className="mt-5 font-serif text-base tracking-[0.12em] text-gold-deep">
          बंधन
        </span>
        <p className="mt-3 max-w-xs font-serif text-xl italic leading-snug text-forest/70 sm:text-2xl">
          Celebrations, crafted with meaning.
        </p>
        <motion.span
          className="mt-7 block h-px origin-left bg-gold/50"
          initial={{ width: 0 }}
          animate={{ width: 128 }}
          transition={{ delay: 0.15, duration: 1.05, ease: "easeInOut" }}
        />
        <p className="mt-5 font-sans text-[9px] font-semibold uppercase tracking-[0.34em] text-charcoal-muted/70">
          Mulund West &middot; Mumbai
        </p>
      </motion.div>
    </div>
  );
}
