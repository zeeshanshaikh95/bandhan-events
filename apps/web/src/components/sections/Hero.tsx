import { useRef, type PointerEvent as ReactPointerEvent } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import { images } from "@/data/images";
import SmartImage from "@/components/ui/SmartImage";
import Embers from "@/components/fx/Embers";
import Marquee from "@/components/ui/Marquee";
import Magnetic from "@/components/ui/Magnetic";
import { shouldPlayIntro } from "@/lib/intro";

const RIBBON = [
  "Weddings",
  "Receptions",
  "Haldi",
  "Mehndi",
  "Sangeet",
  "Birthdays",
  "Corporate Galas",
  "Prarthana Sabha",
];

/**
 * The opening spread. A real Bandhan stage photograph, candle-mote drift, a
 * pointer-held pool of light, and type that rises line by line as the opening
 * curtains clear. Everything is layered from the same warm palette rather
 * than a stack of unrelated effects.
 */
export default function Hero() {
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const lightRef = useRef<HTMLDivElement>(null);

  // On a first visit the intro curtain parts at ~1.15s; the hero waits for it.
  // On repeat views the page opens immediately.
  const introPlaying = useRef(shouldPlayIntro()).current;
  const baseDelay = introPlaying ? 1.02 : 0.12;

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);
  const imageScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.13]);
  const copyY = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0]);

  const handlePointer = (event: ReactPointerEvent<HTMLElement>) => {
    if (reduced || event.pointerType === "touch") return;
    const el = lightRef.current;
    if (!el) return;
    const rect = event.currentTarget.getBoundingClientRect();
    el.style.background = `radial-gradient(620px circle at ${event.clientX - rect.left}px ${
      event.clientY - rect.top
    }px, rgba(226, 202, 156, 0.17), transparent 64%)`;
  };

  const line = (index: number) => ({
    initial: reduced ? false : { y: "112%" },
    animate: { y: "0%" },
    transition: {
      duration: 1.05,
      delay: baseDelay + index * 0.1,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  });

  return (
    <section
      ref={sectionRef}
      onPointerMove={handlePointer}
      aria-label="Welcome to Bandhan Events"
      className="relative isolate flex min-h-[94svh] flex-col overflow-hidden bg-wine-dark"
    >
      {/* Photograph with a slow load-scale and a scroll parallax */}
      <motion.div
        className="absolute inset-x-0 -top-[7%] h-[114%]"
        style={reduced ? undefined : { y: imageY, scale: imageScale }}
      >
        <motion.div
          className="h-full w-full"
          initial={reduced ? false : { scale: 1.09 }}
          animate={{ scale: 1 }}
          transition={{ duration: 2.8, ease: [0.22, 1, 0.36, 1] }}
        >
          <SmartImage
            image={images.galleryWeddingPinkFloralStage}
            priority
            className="h-full w-full"
            sizes="100vw"
          />
        </motion.div>
      </motion.div>

      {/* Layered warmth: wine shadow, a pool of candlelight, drifting motes */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-wine-dark/95 via-wine-dark/70 to-wine-dark/30"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-wine-dark via-wine-dark/20 to-wine-dark/40"
      />
      <div ref={lightRef} aria-hidden="true" className="pointer-events-none absolute inset-0 hidden md:block" />
      <Embers />

      {/* Hairline frame - the invitation-card edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 z-10 hidden border border-ivory/10 sm:block lg:inset-5"
      />
      <span aria-hidden="true" className="pointer-events-none absolute left-3 top-3 z-10 hidden h-5 w-5 border-l border-t border-gold-soft/50 sm:block lg:left-5 lg:top-5" />
      <span aria-hidden="true" className="pointer-events-none absolute right-3 top-3 z-10 hidden h-5 w-5 border-r border-t border-gold-soft/50 sm:block lg:right-5 lg:top-5" />
      <span aria-hidden="true" className="pointer-events-none absolute bottom-3 left-3 z-10 hidden h-5 w-5 border-b border-l border-gold-soft/50 sm:block lg:bottom-5 lg:left-5" />
      <span aria-hidden="true" className="pointer-events-none absolute bottom-3 right-3 z-10 hidden h-5 w-5 border-b border-r border-gold-soft/50 sm:block lg:bottom-5 lg:right-5" />

      <div className="absolute left-9 top-1/2 z-10 hidden -translate-y-1/2 xl:block">
        <span className="font-sans text-[8px] font-semibold uppercase tracking-[0.4em] text-ivory/30 [writing-mode:vertical-rl]">
          Weddings &middot; Banquet &middot; Gifting
        </span>
      </div>

      <div className="container-site relative z-10 flex flex-1 items-center pb-16 pt-32 sm:pb-20 sm:pt-36">
        <motion.div
          className="flex w-full items-center justify-between gap-10"
          style={reduced ? undefined : { y: copyY, opacity: copyOpacity }}
        >
          <div className="max-w-3xl">
            <motion.div
              className="flex flex-wrap items-center gap-x-4 gap-y-2"
              initial={reduced ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: baseDelay - 0.05, ease: [0.22, 1, 0.36, 1] }}
            >
              <span aria-hidden="true" className="h-px w-10 bg-gold-soft/70" />
              <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.34em] text-gold-soft">
                Bandhan Events
              </p>
              <span aria-hidden="true" className="h-1 w-1 rounded-full bg-gold-soft/60" />
              <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.3em] text-ivory/60">
                Mulund West, Mumbai
              </p>
            </motion.div>

            <h1 className="mt-6 font-serif text-[clamp(3.15rem,8.4vw,7rem)] font-medium leading-[0.98] tracking-[-0.02em] text-ivory sm:mt-8">
              <span className="block overflow-hidden pb-[0.06em]">
                <motion.span className="block" {...line(0)}>
                  Celebrations,
                </motion.span>
              </span>
              <span className="block overflow-hidden pb-[0.06em]">
                <motion.span className="block" {...line(1)}>
                  crafted with
                </motion.span>
              </span>
              <span className="block overflow-hidden pb-[0.08em]">
                <motion.span className="block italic text-gold-soft" {...line(2)}>
                  meaning.
                </motion.span>
              </span>
            </h1>

            <motion.svg
              viewBox="0 0 320 16"
              fill="none"
              aria-hidden="true"
              className="mt-1 h-4 w-52 text-gold-soft/80 sm:w-64"
              initial={reduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: baseDelay + 0.7 }}
            >
              <motion.path
                d="M3 11C58 3 124 3 181 7c45 3 88 5 136 1"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinecap="round"
                initial={reduced ? false : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.1, delay: baseDelay + 0.75, ease: "easeInOut" }}
              />
            </motion.svg>

            <motion.p
              className="mt-6 max-w-xl text-[15px] leading-relaxed text-ivory/75 sm:text-base"
              initial={reduced ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: baseDelay + 0.42, ease: [0.22, 1, 0.36, 1] }}
            >
              Beautifully designed weddings, warm banquet gatherings and
              thoughtful celebrations - brought together under one roof in
              Mulund West.
            </motion.p>

            <motion.div
              className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"
              initial={reduced ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: baseDelay + 0.55, ease: [0.22, 1, 0.36, 1] }}
            >
              <Magnetic>
                <Link
                  to="#services"
                  onClick={(event) => {
                    event.preventDefault();
                    document
                      .getElementById("services")
                      ?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
                  }}
                  className="btn btn-gold w-full sm:w-auto"
                >
                  Explore our services
                  <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </Magnetic>
              <Magnetic>
                <Link to="/contact" className="btn btn-outline-light w-full sm:w-auto">
                  Plan your event
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </Magnetic>
            </motion.div>

            <motion.div
              className="mt-9 hidden items-center gap-3 lg:flex"
              initial={reduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: baseDelay + 0.95 }}
            >
              <span className="relative block h-10 w-px overflow-hidden bg-ivory/20">
                <span className="absolute inset-x-0 top-0 h-4 animate-cue-drop bg-gold" />
              </span>
              <span className="font-sans text-[8px] font-semibold uppercase tracking-[0.32em] text-ivory/40">
                Scroll to explore
              </span>
            </motion.div>
          </div>

          {/* Rotating invitation seal */}
          <motion.div
            className="hidden shrink-0 lg:block"
            initial={reduced ? false : { opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: baseDelay + 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <Link
              to="/contact"
              aria-label="Plan your event with Bandhan Events"
              className="group relative flex h-44 w-44 items-center justify-center rounded-full border border-gold-soft/25 bg-wine-dark/25 text-gold-soft backdrop-blur-[2px] transition-colors duration-500 hover:border-gold-soft/60"
            >
              <span aria-hidden="true" className="absolute inset-0 animate-spin-slow motion-reduce:animate-none">
                <svg viewBox="0 0 176 176" className="h-full w-full">
                  <defs>
                    <path
                      id="hero-seal-path"
                      d="M88,88 m-66,0 a66,66 0 1,1 132,0 a66,66 0 1,1 -132,0"
                    />
                  </defs>
                  <text className="fill-current font-sans text-[9px] font-semibold uppercase">
                    <textPath href="#hero-seal-path" startOffset="0" letterSpacing="4.6">
                      BANDHAN EVENTS &middot; MULUND WEST &middot; MUMBAI &middot;
                    </textPath>
                  </text>
                </svg>
              </span>

              <span className="flex h-[5.5rem] w-[5.5rem] flex-col items-center justify-center gap-1 rounded-full border border-gold-soft/20 bg-wine-dark/25 transition-all duration-500 group-hover:border-gold-soft/60 group-hover:bg-gold-soft group-hover:text-wine-dark">
                <svg viewBox="0 0 40 28" aria-hidden="true" className="h-6 w-8">
                  <circle cx="15" cy="14" r="9" fill="none" stroke="currentColor" strokeWidth="1.3" />
                  <circle cx="25" cy="14" r="9" fill="none" stroke="currentColor" strokeWidth="1.3" />
                </svg>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </Link>
          </motion.div>
        </motion.div>
      </div>

      {/* Event ribbon */}
      <div className="relative z-10 border-t border-ivory/20 bg-wine-dark">
        <Marquee decorative duration={44} className="py-3.5">
          {RIBBON.map((item) => (
            <span
              key={item}
              className="mx-5 flex items-center gap-5 font-sans text-[10px] font-semibold uppercase tracking-[0.3em] text-ivory/60"
            >
              <span aria-hidden="true" className="text-gold-soft/80">&#10022;</span>
              {item}
            </span>
          ))}
        </Marquee>
      </div>

      <span aria-hidden="true" className="absolute inset-x-0 bottom-0 z-10 h-px bg-gold/40" />
    </section>
  );
}
