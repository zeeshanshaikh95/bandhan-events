import { Link } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import Seo from "@/components/Seo";
import Hero from "@/components/sections/Hero";
import BusinessSplit from "@/components/sections/BusinessSplit";
import ServiceList from "@/components/sections/ServiceList";
import ThreadProcess from "@/components/sections/ThreadProcess";
import WorkRibbon from "@/components/sections/WorkRibbon";
import VenueTour from "@/components/sections/VenueTour";
import SectionHeading from "@/components/ui/SectionHeading";
import Reveal from "@/components/ui/Reveal";
import SmartImage from "@/components/ui/SmartImage";
import ParallaxImage from "@/components/ui/ParallaxImage";
import SplitWords from "@/components/ui/SplitWords";
import LocationSection from "@/components/sections/LocationSection";
import CTASection from "@/components/sections/CTASection";
import { aboutCopy } from "@/config/seo";
import { venueFacilities } from "@/data/venueData";
import { images } from "@/data/images";

export default function HomePage() {
  return (
    <>
      <Seo route="/" />

      <Hero />

      <section id="services" aria-label="Our two divisions">
        <BusinessSplit />
      </section>

      {/* About / Know Bandhan, with the meaning of the name folded in */}
      <section aria-labelledby="know-bandhan" className="bg-ivory-soft bg-grain">
        <div className="container-site py-16 sm:py-24">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-14">
            <div className="lg:col-span-5">
              <Reveal>
                <p className="eyebrow">{aboutCopy.eyebrow}</p>
                <h2 id="know-bandhan" className="mt-3 text-balance font-serif text-4xl font-medium leading-[1.06] text-forest sm:text-5xl">
                  <SplitWords text={aboutCopy.heading} delay={0.08} />
                </h2>
                <span aria-hidden="true" className="mt-6 block h-px w-12 bg-gold/60" />
              </Reveal>
              <Reveal delay={0.1}>
                {aboutCopy.paragraphs.map((p, i) => (
                  <p key={i} className="mt-5 max-w-xl text-[15px] leading-relaxed text-charcoal-muted sm:text-base">
                    {p}
                  </p>
                ))}
                <Link to="/about" className="btn btn-outline mt-8">
                  Know us more
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </Reveal>
            </div>

            <div className="grid grid-cols-5 gap-4 lg:col-span-7">
              <Reveal delay={0.1} className="col-span-3">
                <div className="relative">
                  <SmartImage
                    image={images.galleryWeddingFloralStage}
                    className="aspect-[4/5]"
                    sizes="(min-width: 1024px) 34vw, 55vw"
                  />
                  <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-wine-dark/70 to-transparent" />
                </div>
                <p className="mt-3 font-serif text-sm italic text-charcoal-muted/70">The stage</p>
              </Reveal>
              <Reveal delay={0.2} className="col-span-2 pt-12">
                <div className="relative">
                  <SmartImage
                    image={images.galleryFloralChandelierBackdrop}
                    className="aspect-[3/4]"
                    sizes="(min-width: 1024px) 22vw, 38vw"
                  />
                  <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-wine-dark/70 to-transparent" />
                </div>
                <p className="mt-3 font-serif text-sm italic text-charcoal-muted/70">The details</p>
              </Reveal>
            </div>
          </div>

          <Reveal delay={0.1} className="mt-12 border-t border-forest/15 pt-8 sm:mt-16 sm:pt-10">
            <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
              <div>
                <p className="eyebrow">The Word Behind The Name</p>
                <blockquote className="mt-4 max-w-3xl font-serif text-2xl italic leading-[1.3] text-forest/85 sm:text-[2rem]">
                  &ldquo;Bandhan is the knot that ties two families together. We do not simply
                  decorate a room &mdash; we compose the moment your family will retell for years.&rdquo;
                </blockquote>
                <div className="mt-5 flex items-center gap-3">
                  <span aria-hidden="true" className="h-px w-8 bg-gold/50" />
                  <span className="font-serif text-base italic text-forest/60">Bandhan Events</span>
                </div>
              </div>
              <p className="shrink-0 font-sans text-[9px] font-semibold uppercase leading-relaxed tracking-[0.24em] text-gold-deep">
                <span lang="hi" className="text-[13px] tracking-normal">बंधन</span>
                &nbsp;&middot;&nbsp; noun &nbsp;&middot;&nbsp; a bond, a tie
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* What We Do */}
      <section aria-labelledby="what-we-do" className="container-site py-16 sm:py-24">
        <SectionHeading
          eyebrow="What We Do"
          title="Three Crafts. One Standard."
          lede="Decoration that defines the moment, a venue that hosts it, and gifts that carry it home - planned and delivered by the same team."
          align="center"
        />
        <ServiceList />
      </section>

      <ThreadProcess />

      <WorkRibbon />

      {/* Banquet venue preview */}
      <section aria-label="The venue in Mulund West" className="bg-ivory-soft bg-grain">
        <div className="container-site grid items-center gap-10 py-16 sm:py-24 lg:grid-cols-2 lg:gap-16">
          <div>
            <SectionHeading
              eyebrow="Banquet & Catering"
              title="The Venue in Mulund West"
              lede="A thoughtfully equipped space for weddings, engagements, social celebrations, corporate events and prarthana sabha - with vegetarian catering and the comfort of a bride & groom room."
            />
            <Reveal delay={0.1}>
              <ul className="mt-7 space-y-3">
                {venueFacilities.map((f) => (
                  <li key={f.title} className="flex items-start gap-3 text-sm text-charcoal-muted">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-gold-deep" aria-hidden="true" />
                    <span><strong className="font-semibold text-forest">{f.title}.</strong> {f.description}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                <Link to="/banquet-catering" className="btn btn-solid">
                  View the venue
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link
                  to="/contact#private-viewing"
                  className="link-underline font-sans text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-deep"
                >
                  Book a private viewing
                </Link>
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.12}>
            <div className="relative">
              <div className="grid grid-cols-2 gap-4">
                <div className="border border-gold/25 p-1.5">
                  <div className="relative">
                    <ParallaxImage image={images.venueHall} className="aspect-[4/5]" sizes="(min-width: 1024px) 30vw, 50vw" />
                    <VenueTour variant="overlay" />
                  </div>
                </div>
                <div className="mt-10 grid gap-4 border border-gold/25 p-1.5">
                  <ParallaxImage image={images.venueStage} className="aspect-[4/5]" sizes="(min-width: 1024px) 30vw, 50vw" />
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Location */}
      <section aria-label="Find the venue" className="bg-ivory-soft bg-grain">
        <div className="container-site py-16 sm:py-24">
          <LocationSection />
        </div>
      </section>

      <CTASection
        title="Let's Plan Your Celebration"
        lede="Tell us about your occasion - we'll suggest the decor, the space and the menu that fit it best."
        whatsappLabel="WhatsApp Us"
      />
    </>
  );
}
