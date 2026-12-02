import { cn } from "@/utils/cn";

/**
 * The Bandhan knot: a single thread tied through an endless loop, with a small
 * diamond at the crossing. It is drawn as paths (not type or an image), so it
 * stays crisp from a 16px favicon to the footer seal.
 */
export default function Monogram({
  className,
  withRing = true,
}: {
  className?: string;
  withRing?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      className={cn("text-gold", className)}
    >
      {withRing && (
        <circle cx="60" cy="60" r="55" stroke="currentColor" strokeOpacity="0.28" strokeWidth="1" />
      )}
      <path d="M60 22v76" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1" />
      <path
        d="M60 60C42 42 24 48 24 60s18 18 36 0 36-18 36 0-18 18-36 0Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M60 52l4.5 8-4.5 8-4.5-8Z" fill="currentColor" />
    </svg>
  );
}
