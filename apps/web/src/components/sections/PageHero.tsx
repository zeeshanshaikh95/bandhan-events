import { motion, useReducedMotion } from "framer-motion";
import { images, type SiteImage } from "@/data/images";
import SmartImage from "@/components/ui/SmartImage";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import SplitWords from "@/components/ui/SplitWords";

interface PageHeroProps {
  eyebrow: string;
  title: string;
  lede?: string;
  image?: SiteImage;
  breadcrumbs?: { name: string; path: string }[];
}

/** Interior page hero - shorter than the home hero, same editorial language. */
export default function PageHero({
  eyebrow,
  title,
  lede,
  image = images.galleryWeddingPinkFloralStage,
  breadcrumbs,
}: PageHeroProps) {
  const reduced = useReducedMotion();

  return (
    <section className="relative flex min-h-[50svh] items-end overflow-hidden bg-wine-dark pt-24">
      <motion.div
        className="absolute inset-0"
        initial={reduced ? false : { scale: 1.07 }}
        animate={{ scale: 1 }}
        transition={{ duration: 2.2, ease: [0.22, 1, 0.36, 1] }}
      >
        <SmartImage image={image} priority className="h-full w-full" sizes="100vw" />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-wine-dark/95 via-wine-dark/60 to-wine-dark/40"
        />
      </motion.div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 z-10 hidden border border-ivory/10 sm:block lg:inset-5"
      />

      <div className="container-site relative z-10 pb-14">
        {breadcrumbs && <Breadcrumbs trail={breadcrumbs} className="mb-5" />}
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="flex items-center gap-4">
            <span aria-hidden="true" className="h-px w-9 bg-gold-soft/70" />
            <p className="eyebrow-light">{eyebrow}</p>
          </div>
          <h1 className="mt-4 max-w-3xl text-balance font-serif text-4xl font-medium leading-[1.04] text-ivory sm:text-5xl lg:text-6xl">
            <SplitWords text={title} delay={0.2} stagger={0.03} trigger="mount" />
          </h1>
          {lede && (
            <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-ivory/75 sm:text-base">
              {lede}
            </p>
          )}
        </motion.div>
      </div>

      <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px bg-gold/40" />
    </section>
  );
}
