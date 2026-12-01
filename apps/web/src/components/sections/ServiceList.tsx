import { useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { ArrowUpRight, Flower2, Gift, UtensilsCrossed } from "lucide-react";
import { images } from "@/data/images";
import SmartImage from "@/components/ui/SmartImage";

const services = [
  {
    title: "Decor & Styling",
    copy: "Wedding decor, stage design, floral styling, venue styling, lighting and mandap setup.",
    to: "/decorators",
    image: images.galleryFloralChandelierBackdrop,
    Icon: Flower2,
    note: "Decorator Division",
  },
  {
    title: "Banquet & Catering",
    copy: "A vegetarian banquet in Mulund West with catering for gatherings of every scale.",
    to: "/banquet-catering",
    image: images.galleryBanquetTheatreSeating,
    Icon: UtensilsCrossed,
    note: "The Venue",
  },
  {
    title: "Gifting & Keepsakes",
    copy: "Curated hampers and keepsakes for weddings, corporates and special occasions.",
    to: "/gifting",
    image: images.giftTable,
    Icon: Gift,
    note: "Gifting Studio",
  },
] as const;

/**
 * A plain list of services would have been the easy choice. Instead each row
 * pulls its photograph along with the pointer, so browsing the three crafts
 * feels like flipping through a sample book. The preview is decorative and
 * desktop-only; the rows remain fully keyboard-operable links.
 */
export default function ServiceList() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const reduced = useReducedMotion();

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 140, damping: 20, mass: 0.35 });
  const springY = useSpring(y, { stiffness: 140, damping: 20, mass: 0.35 });

  const handleMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (reduced) return;
    const rect = wrapRef.current?.getBoundingClientRect();
    if (!rect) return;
    x.set(event.clientX - rect.left);
    y.set(event.clientY - rect.top);
  };

  return (
    <div
      ref={wrapRef}
      onPointerMove={handleMove}
      onPointerLeave={() => setActive(null)}
      className="relative mt-10 sm:mt-12"
    >
      {/* Pointer-tracked photograph */}
      <div className="pointer-events-none absolute inset-0 z-20 hidden lg:block" aria-hidden="true">
        <AnimatePresence>
          {active !== null && (
            <motion.div
              key={active}
              className="absolute left-0 top-0 ml-6 -mt-[160px] w-[264px] overflow-hidden border border-forest/20 bg-ivory shadow-[0_40px_90px_-30px_rgba(23,37,29,0.55)]"
              style={{ x: springX, y: springY }}
              initial={reduced ? false : { opacity: 0, scale: 0.9, rotate: -5 }}
              animate={{ opacity: 1, scale: 1, rotate: -3 }}
              exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.18 } }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              <SmartImage
                image={services[active].image}
                className="aspect-[3/4]"
                sizes="264px"
              />
              <span className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-forest-dark via-forest-dark/70 to-transparent px-4 pb-3 pt-14 font-sans text-[9px] font-semibold uppercase tracking-[0.28em] text-ivory">
                {services[active].note}
                <span aria-hidden="true">&#10022;</span>
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <ul className="border-t border-forest/20">
        {services.map(({ title, copy, to, Icon, note }, index) => (
          <li key={to}>
            <Link
              to={to}
              onPointerEnter={() => setActive(index)}
              onFocus={() => setActive(null)}
              className="group relative grid grid-cols-[auto_1fr_auto] items-center gap-4 border-b border-forest/20 py-7 transition-colors duration-500 hover:bg-cream/60 focus-visible:bg-cream/60 sm:gap-8 sm:py-8"
            >
              <span className="self-start pt-1 font-serif text-lg italic text-gold-deep/70 sm:self-center sm:pt-0">
                {String(index + 1).padStart(2, "0")}
              </span>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-3">
                  <Icon className="h-4 w-4 text-gold-deep" aria-hidden="true" />
                  <span className="font-sans text-[9px] font-semibold uppercase tracking-[0.3em] text-charcoal-muted/60">
                    {note}
                  </span>
                </div>
                <h3 className="mt-2 font-serif text-3xl font-medium leading-tight text-forest transition-transform duration-500 group-hover:translate-x-1.5 sm:text-4xl lg:text-5xl">
                  {title}
                </h3>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-charcoal-muted">
                  {copy}
                </p>
              </div>

              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-forest/20 text-forest transition-all duration-500 group-hover:border-gold group-hover:bg-gold group-hover:text-forest-dark sm:h-14 sm:w-14">
                <ArrowUpRight className="h-4 w-4 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
