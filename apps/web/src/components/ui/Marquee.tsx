import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/utils/cn";

interface MarqueeProps {
  children: ReactNode;
  className?: string;
  /** Seconds for one full loop. Slower reads as more considered. */
  duration?: number;
  reverse?: boolean;
  pauseOnHover?: boolean;
  /** Decorative text ribbons should stay out of the accessibility tree. */
  decorative?: boolean;
}

/**
 * CSS-only infinite marquee. The track contains two identical copies and
 * translates by exactly -50%, so the loop is seamless at every viewport.
 */
export default function Marquee({
  children,
  className,
  duration = 48,
  reverse = false,
  pauseOnHover = false,
  decorative = false,
}: MarqueeProps) {
  return (
    <div
      className={cn("marquee-mask overflow-hidden", pauseOnHover && "marquee-pause", className)}
      aria-hidden={decorative || undefined}
    >
      <div
        className={cn("marquee-track flex w-max", reverse && "marquee-track--reverse")}
        style={{ "--marquee-duration": `${duration}s` } as CSSProperties}
      >
        <div className="flex shrink-0 items-center">{children}</div>
        <div className="flex shrink-0 items-center" aria-hidden="true">
          {children}
        </div>
      </div>
    </div>
  );
}
