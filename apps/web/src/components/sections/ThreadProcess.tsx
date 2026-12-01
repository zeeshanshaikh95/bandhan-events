import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import SectionHeading from "@/components/ui/SectionHeading";
import Reveal from "@/components/ui/Reveal";
import Ornament from "@/components/ui/Ornament";

const steps = [
  {
    title: "Tell us the occasion",
    copy: "A wedding, a milestone, a prayer meeting - share the date and the feeling you want the room to hold.",
  },
  {
    title: "We draw the moment",
    copy: "Stage, florals, seating and menu are shaped together, so decoration and venue never feel bolted on.",
  },
  {
    title: "Every detail is gathered",
    copy: "One team coordinates the setup, the kitchen and the timing. You get a plan, not a pile of vendors.",
  },
  {
    title: "You celebrate",
    copy: "The doors open, the lights settle, and the day belongs to your family. We stay quietly in the background.",
  },
];

/**
 * The journey, drawn as a single gold thread. The motif is literal: bandhan
 * means a knot, and the fourth step ties the line off. The thread draws itself
 * into view rather than arriving as another four-card grid.
 */
export default function ThreadProcess() {
  const reduced = useReducedMotion();

  return (
    <section aria-label="How a Bandhan celebration comes together" className="relative overflow-hidden bg-forest text-ivory">
      <div aria-hidden="true" className="absolute inset-0 bg-grain-light opacity-70" />
      <div className="container-site relative py-16 sm:py-24">
        <div className="flex flex-col items-center text-center">
          <Ornament className="text-gold-soft/70" />
          <SectionHeading
            eyebrow="How It Comes Together"
            title="One Thread, Start to Finish"
            lede="A celebration is a series of small promises kept. We hold them in one continuous line, from the first message to the last guest."
            tone="light"
            align="center"
            className="mt-5 max-w-3xl"
          />
        </div>

        <div className="relative mt-12 sm:mt-14">
          <span
            aria-hidden="true"
            className="absolute left-0 right-0 top-0 hidden h-px bg-ivory/20 lg:block"
          />
          <motion.span
            aria-hidden="true"
            className="absolute left-0 right-0 top-0 hidden h-px origin-left bg-gold/70 lg:block"
            initial={reduced ? false : { scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, margin: "-120px" }}
            transition={{ duration: 1.8, ease: [0.22, 1, 0.36, 1] }}
          />

          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
            {steps.map((step, index) => (
              <Reveal
                key={step.title}
                delay={index * 0.12}
                className="relative border-l border-ivory/20 pl-5 lg:border-l-0 lg:pl-0 lg:pt-10"
              >
                <span
                  aria-hidden="true"
                  className="absolute -left-[5px] top-0 hidden h-2.5 w-2.5 rotate-45 border border-gold bg-forest lg:block"
                />
                <p className="font-serif text-4xl italic leading-none text-gold/30">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-4 font-serif text-2xl font-medium leading-tight text-ivory">
                  {step.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-ivory/60">
                  {step.copy}
                </p>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.2} className="mt-14 flex justify-center">
            <Link
              to="/contact"
              className="inline-flex items-center gap-3 border border-ivory/30 px-7 py-3.5 font-sans text-[11px] font-semibold uppercase tracking-widest2 text-ivory transition-colors duration-300 hover:border-gold-soft hover:bg-gold-soft hover:text-forest"
            >
              Start the thread
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
