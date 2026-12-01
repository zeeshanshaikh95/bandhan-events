import { Link } from "react-router-dom";
import SectionHeading from "@/components/ui/SectionHeading";
import Reveal from "@/components/ui/Reveal";
import WhatsAppButton from "@/components/ui/WhatsAppButton";
import Ornament from "@/components/ui/Ornament";
import Magnetic from "@/components/ui/Magnetic";
import { cn } from "@/utils/cn";

interface CTASectionProps {
  eyebrow?: string;
  title: string;
  lede?: string;
  /** Primary CTA - internal link. */
  primaryTo?: string;
  primaryLabel?: string;
  /** WhatsApp message key for the secondary CTA. */
  whatsappMessage?: "general" | "decorator" | "banquet" | "gifting" | "visit";
  whatsappLabel?: string;
  tone?: "dark" | "paper";
  className?: string;
}

/**
 * The closing invitation. Dark forest for weight, paper for light pages, with
 * a ghost Devanagari watermark and the house flourish. The primary action is
 * magnetic on fine-pointer devices so the whole page feels responsive to hand.
 */
export default function CTASection({
  eyebrow = "Begin Your Celebration",
  title,
  lede,
  primaryTo = "/contact",
  primaryLabel = "Enquire Now",
  whatsappMessage = "general",
  whatsappLabel = "WhatsApp Us",
  tone = "dark",
  className,
}: CTASectionProps) {
  const dark = tone === "dark";

  return (
    <section
      className={cn(
        "relative overflow-hidden",
        dark ? "bg-forest text-ivory" : "bg-cream",
        className
      )}
    >
      {dark && <div aria-hidden="true" className="absolute inset-0 bg-grain-light opacity-60" />}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 42%, rgba(214,193,154,0.12), transparent 62%)",
        }}
      />
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-x-4 top-4 bottom-4 border sm:inset-x-6 sm:top-6 sm:bottom-6",
          dark ? "border-ivory/10" : "border-forest/10"
        )}
      />

      <div className="container-site relative py-16 text-center sm:py-24">
        <Ornament
          className={cn("mx-auto", dark ? "text-gold-soft/70" : "text-gold-deep/70")}
        />
        <SectionHeading
          eyebrow={eyebrow}
          title={title}
          lede={lede}
          align="center"
          tone={dark ? "light" : "dark"}
          className="mt-5"
        />
        <Reveal delay={0.15} className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Magnetic className="w-full sm:w-auto">
            <Link
              to={primaryTo}
              className={cn(
                "w-full sm:w-auto",
                dark ? "btn btn-gold" : "btn btn-solid"
              )}
            >
              {primaryLabel}
            </Link>
          </Magnetic>
          <Magnetic className="w-full sm:w-auto">
            <WhatsAppButton
              message={whatsappMessage}
              label={whatsappLabel}
              variant={dark ? "outline-light" : "outline"}
              className="w-full sm:w-auto"
            />
          </Magnetic>
        </Reveal>
      </div>

      <span
        aria-hidden="true"
        className={cn("absolute inset-x-0 top-0 h-px", dark ? "bg-gold/30" : "bg-forest/10")}
      />
    </section>
  );
}
