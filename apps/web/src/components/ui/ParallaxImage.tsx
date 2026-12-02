import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import type { SiteImage } from "@/data/images";
import SmartImage from "@/components/ui/SmartImage";
import { cn } from "@/utils/cn";

interface ParallaxImageProps {
  image: SiteImage;
  className?: string;
  sizes?: string;
  priority?: boolean;
  /** Total travel in pixels across the scroll range. */
  strength?: number;
}

/**
 * A photograph with a whisper of vertical drift. The inner frame is slightly
 * taller than its container so the movement never exposes an edge. Disabled
 * for reduced-motion visitors.
 */
export default function ParallaxImage({
  image,
  className,
  sizes,
  priority,
  strength = 16,
}: ParallaxImageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-strength, strength]);

  return (
    <div ref={ref} className={cn("relative overflow-hidden", className)}>
      <motion.div
        className="absolute inset-x-0 -top-[7%] h-[114%]"
        style={reduced ? undefined : { y }}
      >
        <SmartImage image={image} className="h-full w-full" sizes={sizes} priority={priority} />
      </motion.div>
    </div>
  );
}
