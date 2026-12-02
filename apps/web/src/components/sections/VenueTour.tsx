import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Play, X } from "lucide-react";
import { cn } from "@/utils/cn";

interface VenueTourProps {
  variant?: "overlay" | "link";
  className?: string;
  label?: string;
}

/**
 * A short, self-hosted tour of the actual venue. The anonymous stills become a
 * slow, silent film rather than an Instagram embed: no third-party scripts, no
 * autoplay on the page, and no logo of another venue baked into the frame.
 */
export default function VenueTour({
  variant = "link",
  className,
  label = "Play the venue tour",
}: VenueTourProps) {
  const [open, setOpen] = useState(false);
  const reduced = useReducedMotion();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if (event.key === "Tab") {
        event.preventDefault();
        closeRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      triggerRef.current?.focus();
    };
  }, [open, close]);

  return (
    <>
      {variant === "overlay" ? (
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setOpen(true)}
          aria-label={label}
          className={cn(
            "group absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-wine-dark/10 transition-colors duration-500 hover:bg-wine-dark/25",
            className
          )}
        >
          <span className="flex h-16 w-16 items-center justify-center rounded-full border border-ivory/55 bg-wine-dark/30 text-ivory backdrop-blur-sm transition-all duration-500 group-hover:scale-105 group-hover:border-gold-soft group-hover:bg-gold-soft group-hover:text-forest-dark sm:h-20 sm:w-20">
            <Play className="ml-0.5 h-5 w-5 fill-current sm:h-6 sm:w-6" aria-hidden="true" />
          </span>
          <span className="font-sans text-[9px] font-semibold uppercase tracking-[0.3em] text-ivory/85">
            Venue tour &middot; 14 sec
          </span>
        </button>
      ) : (
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setOpen(true)}
          className={cn(
            "group inline-flex items-center gap-3 font-sans text-[10px] font-semibold uppercase tracking-[0.24em] text-gold-deep transition-colors hover:text-forest",
            className
          )}
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/50 transition-colors group-hover:border-forest group-hover:bg-forest group-hover:text-ivory">
            <Play className="ml-0.5 h-3 w-3 fill-current" aria-hidden="true" />
          </span>
          {label}
        </button>
      )}

      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
            className="fixed inset-0 z-[90] flex items-center justify-center bg-wine-dark/95 p-4 backdrop-blur-sm sm:p-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label="Bandhan Events venue tour"
            onClick={close}
          >
            <motion.div
              ref={dialogRef}
              className="relative w-full max-w-[420px]"
              initial={reduced ? false : { opacity: 0, y: 14, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduced ? undefined : { opacity: 0, y: 10, scale: 0.98 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              onClick={(event) => event.stopPropagation()}
            >
              <span aria-hidden="true" className="pointer-events-none absolute -inset-2 border border-gold/30" />

              <div className="relative aspect-[4/5] w-full overflow-hidden bg-forest-dark">
                <video
                  className="h-full w-full object-cover"
                  src="/video/venue-tour.mp4"
                  poster="/images/venue-hall.webp"
                  autoPlay={!reduced}
                  muted
                  loop
                  playsInline
                  controls={!!reduced}
                  preload="metadata"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-wine-dark/90 to-transparent px-5 pb-4 pt-14">
                  <p className="font-sans text-[8px] font-semibold uppercase tracking-[0.3em] text-gold-soft">
                    Bandhan Events
                  </p>
                  <p className="mt-1 font-serif text-xl italic leading-tight text-ivory">
                    The venue in Mulund West.
                  </p>
                </div>
              </div>

              <button
                ref={closeRef}
                type="button"
                onClick={close}
                aria-label="Close venue tour"
                className="absolute -right-2 -top-2 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-ivory/30 bg-wine-dark/80 text-ivory transition-colors hover:border-gold-soft hover:text-gold-soft sm:-right-4 sm:-top-4"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </motion.div>
          </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}
