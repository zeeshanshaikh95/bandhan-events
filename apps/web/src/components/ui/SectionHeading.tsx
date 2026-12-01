import { motion, useReducedMotion } from "framer-motion";
import Reveal from "@/components/ui/Reveal";
import SplitWords from "@/components/ui/SplitWords";
import { cn } from "@/utils/cn";

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  lede?: string;
  align?: "left" | "center";
  tone?: "dark" | "light";
  className?: string;
  as?: "h1" | "h2";
}

/**
 * Editorial section heading: gold eyebrow + serif title + optional lede.
 * The title is set word by word so every section opens with the same quiet
 * ceremony instead of the usual fade-in.
 */
export default function SectionHeading({
  eyebrow,
  title,
  lede,
  align = "left",
  tone = "dark",
  className,
  as = "h2",
}: SectionHeadingProps) {
  const Heading = as;
  const centered = align === "center";
  const reduced = useReducedMotion();

  return (
    <Reveal className={cn(centered && "text-center", className)}>
      {eyebrow && (
        <p className={cn(tone === "dark" ? "eyebrow" : "eyebrow-light")}>{eyebrow}</p>
      )}
      <Heading
        className={cn(
          "mt-3 text-balance font-serif text-4xl font-medium leading-[1.06] tracking-tight sm:text-5xl",
          tone === "dark" ? "text-forest" : "text-ivory"
        )}
      >
        <SplitWords text={title} delay={0.08} />
      </Heading>
      {(lede || centered) && (
        <>
          {reduced ? (
            <span
              aria-hidden="true"
              className={cn("mt-6 block h-px w-12 bg-gold/60", centered && "mx-auto")}
            />
          ) : (
            <motion.span
              aria-hidden="true"
              className={cn("mt-6 block h-px w-12 origin-left bg-gold/60", centered && "mx-auto")}
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.8, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
            />
          )}
          {lede && (
            <p
              className={cn(
                "mt-6 max-w-2xl text-[15px] leading-relaxed sm:text-base",
                tone === "dark" ? "text-charcoal-muted" : "text-ivory/75",
                centered && "mx-auto"
              )}
            >
              {lede}
            </p>
          )}
        </>
      )}
    </Reveal>
  );
}
