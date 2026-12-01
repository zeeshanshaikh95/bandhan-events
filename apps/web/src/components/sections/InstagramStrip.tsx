import { Instagram } from "lucide-react";
import { useBusinessSettings } from "@/providers/SettingsProvider";
import { images } from "@/data/images";
import SmartImage from "@/components/ui/SmartImage";
import Reveal from "@/components/ui/Reveal";
import SplitWords from "@/components/ui/SplitWords";

/**
 * Lightweight "Follow Our Work" strip - links out to Instagram instead of
 * embedding a heavy feed. Real Bandhan frames, with a quiet hover lift.
 */
export default function InstagramStrip() {
  const { contact } = useBusinessSettings();
  const strip = [
    images.galleryWeddingFloralStage,
    images.galleryBirthdayNeonGlow,
    images.venueHall,
    images.galleryCorporateGalaStage,
    images.galleryFloralTower,
  ];

  return (
    <section aria-labelledby="follow-work" className="overflow-hidden border-t border-forest/10 bg-ivory">
      <div className="container-site py-16 sm:py-20">
        <Reveal className="flex flex-col items-center text-center">
          <p className="eyebrow">Follow Our Work</p>
          <h2 id="follow-work" className="mt-3 text-balance font-serif text-3xl font-medium text-forest sm:text-4xl">
            <SplitWords text="Behind the Scenes, Between Celebrations" delay={0.08} />
          </h2>
          <a
            href={contact.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="link-underline mt-5 inline-flex items-center gap-2 font-sans text-[12px] font-semibold uppercase tracking-widest2 text-gold-deep"
          >
            <Instagram className="h-4 w-4" aria-hidden="true" />
            {contact.instagramHandle} on Instagram
          </a>
        </Reveal>

        <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-5 sm:gap-4">
          {strip.map((image, i) => (
            <Reveal key={image.src + i} delay={i * 0.05}>
              <a
                href={contact.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="View our work on Instagram (opens in new tab)"
                className="group relative block overflow-hidden"
              >
                <SmartImage
                  image={image}
                  className="aspect-square"
                  imgClassName="transition duration-700 group-hover:scale-[1.06]"
                  sizes="(min-width: 640px) 20vw, 50vw"
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-0 flex items-center justify-center bg-forest/0 text-ivory opacity-0 transition-all duration-500 group-hover:bg-forest/40 group-hover:opacity-100"
                >
                  <Instagram className="h-5 w-5" />
                </span>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
