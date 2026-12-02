import { useMemo, useState, type FormEvent } from "react";
import { ArrowUpRight, CalendarDays, ChevronDown, Clock3, Users } from "lucide-react";
import { useWhatsApp } from "@/providers/SettingsProvider";
import { cn } from "@/utils/cn";

const TIME_PREFERENCES = ["Morning", "Afternoon", "Evening", "Not sure yet"];

/**
 * Concierge-level site visit request. It does not pretend a slot is held:
 * the visitor's preferences are gathered and handed to WhatsApp, where the
 * team confirms availability personally.
 */
export default function PrivateViewing({ className }: { className?: string }) {
  const whatsapp = useWhatsApp();
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [guests, setGuests] = useState("");
  const [openedHref, setOpenedHref] = useState<string | null>(null);

  const minDate = useMemo(() => {
    const now = new Date();
    const offset = now.getTimezoneOffset();
    return new Date(now.getTime() - offset * 60_000).toISOString().slice(0, 10);
  }, []);

  const href = useMemo(() => {
    const lines = [
      "Hi Bandhan Events, I would like to book a private venue viewing.",
      date ? `Preferred date: ${date}` : null,
      time ? `Preferred time: ${time}` : null,
      guests ? `Approx. guests: ${guests}` : null,
    ].filter(Boolean);
    return whatsapp(lines.join("\n"));
  }, [date, time, guests, whatsapp]);

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!href) return;
    window.open(href, "_blank", "noopener,noreferrer");
    setOpenedHref(href);
  };

  return (
    <div className={cn("border border-gold/30 bg-cream/45 p-6 sm:p-8", className)}>
      <p className="eyebrow">By Appointment</p>
      <h3 className="mt-3 font-serif text-2xl font-medium leading-tight text-forest">
        A private walkthrough
      </h3>
      <p className="mt-3 max-w-sm text-sm leading-relaxed text-charcoal-muted">
        Walk the hall, see the stage in person and talk through your date with
        one of our planners. No obligation.
      </p>

      <form onSubmit={onSubmit} className="mt-6" noValidate>
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="block">
            <span className="flex items-center gap-1.5 font-sans text-[9px] font-semibold uppercase tracking-[0.22em] text-charcoal-muted/75">
              <CalendarDays className="h-3.5 w-3.5 text-gold-deep" aria-hidden="true" />
              Date
            </span>
            <input
              type="date"
              min={minDate}
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                setOpenedHref(null);
              }}
              className="mt-2 w-full border-b border-forest/20 bg-transparent py-2 text-sm text-forest focus:border-forest focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="flex items-center gap-1.5 font-sans text-[9px] font-semibold uppercase tracking-[0.22em] text-charcoal-muted/75">
              <Clock3 className="h-3.5 w-3.5 text-gold-deep" aria-hidden="true" />
              Time
            </span>
            <div className="relative">
              <select
                value={time}
                onChange={(e) => {
                  setTime(e.target.value);
                  setOpenedHref(null);
                }}
                className="mt-2 w-full appearance-none border-b border-forest/20 bg-transparent py-2 pr-6 text-sm text-forest focus:border-forest focus:outline-none"
              >
                <option value="">Select</option>
                {TIME_PREFERENCES.map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute bottom-2.5 right-0 h-3.5 w-3.5 text-charcoal-muted/50"
                aria-hidden="true"
              />
            </div>
          </label>

          <label className="block">
            <span className="flex items-center gap-1.5 font-sans text-[9px] font-semibold uppercase tracking-[0.22em] text-charcoal-muted/75">
              <Users className="h-3.5 w-3.5 text-gold-deep" aria-hidden="true" />
              Guests
            </span>
            <input
              type="number"
              min={1}
              inputMode="numeric"
              value={guests}
              onChange={(e) => {
                setGuests(e.target.value);
                setOpenedHref(null);
              }}
              className="mt-2 w-full border-b border-forest/20 bg-transparent py-2 text-sm text-forest placeholder:text-charcoal-muted/40 focus:border-forest focus:outline-none"
              placeholder="Optional"
            />
          </label>
        </div>

        <button type="submit" disabled={!href} className="btn btn-solid mt-6 w-full sm:w-auto">
          Request a private viewing
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <p className="mt-3 text-[11px] leading-relaxed text-charcoal-muted/65">
          Opens WhatsApp with your preferences. We confirm the slot personally.
        </p>
      </form>

      {openedHref && (
        <p className="mt-3 border-t border-forest/10 pt-3 text-[11px] leading-relaxed text-forest/75">
          WhatsApp opened in a new tab. Press{" "}
          <strong className="font-semibold">Send</strong> there to reach the team.{" "}
          <a
            href={openedHref}
            target="_blank"
            rel="noopener noreferrer"
            className="link-underline font-semibold text-gold-deep"
          >
            Open again
          </a>
        </p>
      )}
    </div>
  );
}
