import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { images, type SiteImage } from "@/data/images";
import SmartImage from "@/components/ui/SmartImage";
import Reveal from "@/components/ui/Reveal";

interface Division {
  label: string;
  heading: string;
  description: string;
  cta: string;
  to: string;
  image: SiteImage;
}

const divisions: Division[] = [
  {
    label: "Decorator",
    heading: "Decor That Defines the Moment",
    description:
      "Wedding decoration, stage design, floral styling, venue styling and event decor created around your occasion.",
    cta: "Explore Decorators",
    to: "/decorators",
    image: images.galleryWeddingFloralStage,
  },
  {
    label: "Banquet & Catering",
    heading: "Your Celebration, Our Space",
    description:
      "A thoughtfully equipped venue for weddings, celebrations, gatherings and special occasions, supported by catering and event services.",
    cta: "Explore Banquet & Catering",
    to: "/banquet-catering",
    image: images.venueHall,
  },
];

/**
 * Two doors into the Bandhan ecosystem, joined at the seam by a small knot
 * medallion. Real work fronts each division rather than stock photography.
 */
export default function BusinessSplit() {
  return (
    <section aria-labelledby="business-entry" className="relative grid lg:grid-cols-2">
      <h2 id="business-entry" className="sr-only">
        Two ways to celebrate with Bandhan Events
      </h2>

      {divisions.map((division, index) => (
        <Reveal
          key={division.to}
          delay={index * 0.12}
          as="article"
          className="group relative min-h-[62vh] overflow-hidden lg:min-h-[72vh]"
        >
          <SmartImage
            image={division.image}
            className="absolute inset-0"
            imgClassName={`scale-105 transition-transform duration-[1400ms] ease-out group-hover:scale-[1.12] ${
              index === 1 ? "object-[50%_72%]" : "object-center"
            }`}
            sizes="(min-width: 1024px) 50vw, 100vw"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-wine-dark/95 via-forest-dark/50 to-forest-dark/20 transition-opacity duration-700 group-hover:opacity-90"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-wine-dark via-wine-dark/70 to-transparent"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-wine-dark/80 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-4 border border-ivory/10 transition-colors duration-500 group-hover:border-gold-soft/25"
          />

          <div className="absolute inset-x-0 top-0 z-10 flex items-start justify-between p-7 sm:p-10">
            <span className="font-serif text-lg italic text-ivory/60">
              {String(index + 1).padStart(2, "0")}
            </span>
          </div>

          <div className="relative flex h-full min-h-[62vh] flex-col justify-end p-7 sm:p-10 lg:min-h-[72vh] lg:p-12">
            <span aria-hidden="true" className="mb-6 block h-px w-10 bg-gold-soft/80 transition-all duration-500 group-hover:w-16" />
            <p className="eyebrow-light">{division.label}</p>
            <h3 className="mt-4 max-w-md font-serif text-3xl font-medium leading-[1.08] text-ivory sm:text-4xl lg:text-[2.85rem]">
              {division.heading}
            </h3>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-ivory/70 sm:text-[15px]">
              {division.description}
            </p>
            <div className="mt-8">
              <Link
                to={division.to}
                className="inline-flex items-center gap-3 border border-ivory/40 px-6 py-3 font-sans text-[11px] font-semibold uppercase tracking-widest2 text-ivory transition-all duration-300 hover:border-gold-soft hover:bg-gold-soft hover:text-forest"
              >
                {division.cta}
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </Reveal>
      ))}

      {/* The knot that ties both divisions together */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 z-20 hidden -translate-x-1/2 -translate-y-1/2 lg:block"
      >
        <div className="flex h-32 w-32 flex-col items-center justify-center gap-2 rounded-full border border-gold/30 bg-forest/95 text-gold-soft shadow-[0_30px_80px_-24px_rgba(0,0,0,0.7)] backdrop-blur">
          <svg viewBox="0 0 44 30" className="h-7 w-10" fill="none">
            <circle cx="16" cy="15" r="10" stroke="currentColor" strokeWidth="1.1" />
            <circle cx="28" cy="15" r="10" stroke="currentColor" strokeWidth="1.1" />
          </svg>
          <span className="font-sans text-[7px] font-semibold uppercase tracking-[0.3em] text-ivory/60">
            One Bandhan
          </span>
        </div>
      </div>
    </section>
  );
}
