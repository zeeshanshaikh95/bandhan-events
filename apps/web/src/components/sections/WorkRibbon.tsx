import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { galleryItems } from "@/data/galleryData";
import SectionHeading from "@/components/ui/SectionHeading";
import SmartImage from "@/components/ui/SmartImage";
import Reveal from "@/components/ui/Reveal";

const selected = galleryItems.slice(0, 6);

/**
 * One continuous filmstrip of real Bandhan work. A single row is enough: the
 * pause on hover and the caption reveal do the rest, and the gallery page
 * carries the full archive. The duplicate copy is inert and hidden from
 * assistive technology so the loop never doubles the tab order.
 */
export default function WorkRibbon() {
  return (
    <section aria-label="Featured Bandhan Events work" className="overflow-hidden bg-cream">
      <div className="container-site pt-16 sm:pt-24">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <SectionHeading
            eyebrow="Selected Work"
            title="The Rooms We Have Kept"
            lede="A moving contact sheet of stages, entrances and banquet rooms made for real families."
            className="max-w-2xl"
          />
          <Reveal delay={0.1}>
            <Link to="/gallery" className="btn btn-outline">
              View the full gallery
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </Reveal>
        </div>
      </div>

      <div className="marquee-mask mt-10 overflow-hidden pb-16 sm:mt-12 sm:pb-24 motion-reduce:overflow-x-auto">
        <div
          className="marquee-track flex w-max hover:[animation-play-state:paused]"
          style={{ "--marquee-duration": "62s" } as CSSProperties}
        >
          {[0, 1].map((copy) => (
            <div
              key={copy}
              aria-hidden={copy === 1 || undefined}
              className="flex shrink-0 gap-4 pr-4"
            >
              {selected.map((item, index) => (
                <Link
                  key={`${copy}-${item.src}-${index}`}
                  to="/gallery"
                  tabIndex={copy === 1 ? -1 : undefined}
                  aria-label={`View ${item.alt} in the gallery`}
                  className="group relative block w-[68vw] shrink-0 overflow-hidden bg-forest sm:w-[38vw] lg:w-[25vw] xl:w-[21rem]"
                >
                  <div className="aspect-[4/5] w-full">
                    <SmartImage
                      image={item}
                      className="h-full w-full"
                      imgClassName="transition-transform duration-[1200ms] ease-out group-hover:scale-[1.06]"
                      sizes="(min-width: 1280px) 21rem, (min-width: 1024px) 25vw, (min-width: 640px) 38vw, 68vw"
                    />
                  </div>
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-wine-dark via-wine-dark/0 to-transparent opacity-80 transition-opacity duration-500 group-hover:opacity-100"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-wine-dark via-wine-dark/80 to-transparent"
                  />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-4 sm:p-5">
                    <div>
                      <p className="font-sans text-[8px] font-semibold uppercase tracking-[0.3em] text-gold-soft">
                        {item.category}
                      </p>
                      <p className="mt-1 font-serif text-lg italic leading-tight text-ivory sm:text-xl">
                        {item.caption ?? "Bandhan Events"}
                      </p>
                    </div>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-ivory/30 text-ivory opacity-0 transition-all duration-500 group-hover:opacity-100">
                      <ArrowRight className="h-3.5 w-3.5 -rotate-45" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
