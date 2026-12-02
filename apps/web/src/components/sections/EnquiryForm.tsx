import { useRef, useState, type FormEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, MessageCircle } from "lucide-react";
import {
  BUDGET_RANGES,
  EVENT_TYPES,
  SERVICES,
  enquirySchema,
  type StageConfiguration,
} from "@bandhan/shared";
import { useWhatsApp } from "@/providers/SettingsProvider";
import { buildEnquiryMessage, sanitizeMessageText } from "@/utils/enquiryMessage";
import { cn } from "@/utils/cn";

type Status = "idle" | "opened";

interface FormState {
  name: string;
  phone: string;
  email: string;
  eventType: string;
  eventDate: string;
  guestCount: string;
  service: string;
  budget: string;
  message: string;
  /** Honeypot - hidden from people, irresistible to bots. */
  company: string;
}

const initialForm: FormState = {
  name: "",
  phone: "",
  email: "",
  eventType: "",
  eventDate: "",
  guestCount: "",
  service: "",
  budget: "",
  message: "",
  company: "",
};

const STEP_FIELDS: Array<Array<keyof FormState>> = [
  ["eventType", "eventDate", "guestCount"],
  ["service", "budget", "message"],
  ["name", "phone", "email"],
];

const STEPS = [
  { label: "The occasion", hint: "What are we celebrating?" },
  { label: "The setting", hint: "Tell us how we can help." },
  { label: "Your details", hint: "Where should we reply?" },
];

const inputClasses =
  "w-full border border-forest/20 bg-transparent px-4 py-3 text-[15px] text-charcoal placeholder:text-charcoal-muted/50 focus:border-forest focus:outline-none";

const labelClasses = "block font-sans text-[11px] font-semibold uppercase tracking-widest2 text-charcoal-muted";

function issuesToErrors(
  issues: Array<{ path: (string | number)[]; message: string }>
): Partial<Record<keyof FormState, string>> {
  const next: Partial<Record<keyof FormState, string>> = {};
  for (const issue of issues) {
    const field = String(issue.path[0] ?? "");
    // `serviceRequired` is the shared schema's name for the form's "service".
    const key = (field === "serviceRequired" ? "service" : field) as keyof FormState;
    if (key in initialForm && !next[key]) next[key] = issue.message;
  }
  return next;
}

/**
 * Public enquiry form.
 *
 * The default variant is a single card. The `concierge` variant splits the same
 * fields into three quiet steps (occasion, requirements, contact) so the
 * contact page feels like a conversation rather than a form.
 *
 * Submission hands the enquiry to WhatsApp: the visitor's answers are validated
 * here with the shared Zod schema, formatted into a message and opened in a
 * pre-filled chat. Nothing is sent from the website - the visitor presses Send
 * in WhatsApp, which is why the confirmation never claims the enquiry was
 * delivered.
 */
export default function EnquiryForm({
  className,
  stageConfiguration,
  stageSummary,
  defaultService,
  concierge = false,
}: {
  className?: string;
  stageConfiguration?: StageConfiguration;
  /** Human-readable choices for an unfinished stage design. */
  stageSummary?: string[];
  defaultService?: string;
  concierge?: boolean;
}) {
  const whatsapp = useWhatsApp();
  const reduced = useReducedMotion();
  const [form, setForm] = useState<FormState>(() => ({
    ...initialForm,
    service: defaultService ?? "",
  }));
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [handoffHref, setHandoffHref] = useState<string | null>(null);
  const [step, setStep] = useState(1);
  /** Guards a double-click from firing two handoffs before React re-renders. */
  const handoffStarted = useRef(false);

  const set = (key: keyof FormState) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
    setErrors((err) => ({ ...err, [key]: undefined }));
  };

  const payload = () => ({
    name: form.name,
    phone: form.phone,
    email: form.email,
    eventType: form.eventType || undefined,
    eventDate: form.eventDate || undefined,
    guestCount: form.guestCount === "" ? undefined : form.guestCount,
    serviceRequired: form.service || undefined,
    budget: form.budget || undefined,
    message: form.message || undefined,
    company: form.company || undefined,
    stageConfiguration,
  });

  const validateStep = (fields: Array<keyof FormState>) => {
    const parsed = enquirySchema.safeParse(payload());
    if (parsed.success) {
      setFormError(null);
      return true;
    }

    const allErrors = issuesToErrors(parsed.error.issues);
    const stepErrors: Partial<Record<keyof FormState, string>> = {};
    for (const field of fields) {
      if (allErrors[field]) stepErrors[field] = allErrors[field];
    }
    setErrors(stepErrors);
    if (Object.keys(stepErrors).length > 0) {
      setFormError("Please check the highlighted fields.");
      return false;
    }
    setFormError(null);
    return true;
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (handoffStarted.current) return;
    setFormError(null);

    const parsed = enquirySchema.safeParse(payload());
    if (!parsed.success) {
      setErrors(issuesToErrors(parsed.error.issues));
      setFormError("Please check the highlighted fields.");
      return;
    }

    // `parsed.data.message` has had its line breaks stripped by the shared
    // schema (see sanitizeMessageText) - keep the visitor's paragraphs.
    const answers = { ...parsed.data, message: sanitizeMessageText(form.message) || undefined };
    const baseMessage = buildEnquiryMessage(answers);
    const message =
      stageSummary && stageSummary.length > 0
        ? `${baseMessage}\n\n*Stage design so far:*\n${stageSummary
            .map((line) => `- ${line}`)
            .join("\n")}`
        : baseMessage;
    const href = whatsapp(message);
    if (!href) {
      setFormError(
        "WhatsApp is not available right now. Please use the WhatsApp button on this page instead."
      );
      return;
    }

    setErrors({});
    handoffStarted.current = true;
    setHandoffHref(href);
    // Opens WhatsApp Web on a desktop and the WhatsApp app on a phone. The link
    // is also kept on screen, so a blocked popup is still recoverable.
    window.open(href, "_blank", "noopener,noreferrer");
    setStatus("opened");
  };

  const handleSubmit = (e: FormEvent) => {
    if (concierge && step < 3) {
      e.preventDefault();
      if (validateStep(STEP_FIELDS[step - 1])) setStep((current) => current + 1);
      return;
    }
    onSubmit(e);
  };

  const goBack = () => {
    setFormError(null);
    setStep((current) => Math.max(1, current - 1));
  };

  if (status === "opened") {
    return (
      <div className={cn("surface-card flex flex-col items-center px-8 py-16 text-center", className)} role="status">
        <MessageCircle className="h-10 w-10 text-gold-deep" aria-hidden="true" />
        <h3 className="mt-5 font-serif text-3xl font-medium text-forest">Your Enquiry Is Ready in WhatsApp</h3>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-charcoal-muted">
          WhatsApp should have opened in a new tab with your details already written out.
          Nothing has been sent yet - press <strong className="font-semibold text-charcoal">Send</strong> in
          WhatsApp to reach our team.
          {stageConfiguration
            ? " Your stage configuration is included in the message."
            : stageSummary && stageSummary.length > 0
              ? " Your stage design so far is included in the message."
              : " We will reply as soon as we read it."}
        </p>
        {handoffHref && (
          <a
            href={handoffHref}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-solid mt-7"
            aria-label="Open WhatsApp with your enquiry (opens WhatsApp)"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            Open WhatsApp Again
          </a>
        )}
        <button
          type="button"
          onClick={() => {
            handoffStarted.current = false;
            setStatus("idle");
            setStep(1);
          }}
          className="link-underline mt-5 font-sans text-[11px] font-semibold uppercase tracking-widest2 text-charcoal-muted/70 transition-colors hover:text-charcoal-muted"
        >
          Edit your enquiry
        </button>
      </div>
    );
  }

  const visible = (field: keyof FormState) => !concierge || STEP_FIELDS[step - 1].includes(field);
  const eventLabel = EVENT_TYPES.find((event) => event.value === form.eventType)?.label;
  const serviceLabel = SERVICES.find((service) => service.value === form.service)?.label;

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className={cn("surface-card p-6 sm:p-10", className)}
      aria-label="Event enquiry form"
    >
      {concierge && (
        <div className="mb-8">
          <div className="flex items-center justify-between gap-2">
            {STEPS.map((item, index) => {
              const number = index + 1;
              const active = number === step;
              const complete = number < step;
              return (
                <div key={item.label} className="flex min-w-0 items-center gap-2">
                  <span
                    className={cn(
                      "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border font-sans text-[9px] font-semibold",
                      active || complete
                        ? "border-gold bg-gold text-forest-dark"
                        : "border-forest/20 text-charcoal-muted/60"
                    )}
                  >
                    {complete ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : `0${number}`}
                  </span>
                  <span
                    className={cn(
                      "hidden truncate font-sans text-[9px] font-semibold uppercase tracking-[0.2em] sm:block",
                      active ? "text-forest" : "text-charcoal-muted/50"
                    )}
                  >
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="mt-4 h-px w-full bg-forest/15" aria-hidden="true">
            <motion.div
              className="h-px origin-left bg-gold"
              initial={reduced ? false : { width: `${((step - 1) / 3) * 100}%` }}
              animate={{ width: `${(step / 3) * 100}%` }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
          <p className="mt-4 font-serif text-xl italic leading-snug text-forest/75" aria-live="polite">
            {STEPS[step - 1].hint}
          </p>
        </div>
      )}

      {formError && (
        <p role="alert" className="mb-6 border border-red-900/20 bg-red-50/60 px-4 py-3 text-sm text-red-900">
          {formError}
        </p>
      )}

      <motion.div
        key={concierge ? step : "single"}
        initial={reduced ? false : { opacity: 0, x: 14 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="grid gap-6 sm:grid-cols-2"
      >
        {visible("name") && (
          <div>
            <label htmlFor="enq-name" className={labelClasses}>Name *</label>
            <input
              id="enq-name"
              type="text"
              autoComplete="name"
              required
              value={form.name}
              onChange={set("name")}
              aria-invalid={!!errors.name}
              aria-describedby={errors.name ? "enq-name-error" : undefined}
              className={cn(inputClasses, "mt-2")}
              placeholder="Your full name"
            />
            {errors.name && <p id="enq-name-error" role="alert" className="mt-1.5 text-xs text-red-800">{errors.name}</p>}
          </div>
        )}

        {visible("phone") && (
          <div>
            <label htmlFor="enq-phone" className={labelClasses}>Phone *</label>
            <input
              id="enq-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              required
              value={form.phone}
              onChange={set("phone")}
              aria-invalid={!!errors.phone}
              aria-describedby={errors.phone ? "enq-phone-error" : undefined}
              className={cn(inputClasses, "mt-2")}
              placeholder="Your contact number"
            />
            {errors.phone && <p id="enq-phone-error" role="alert" className="mt-1.5 text-xs text-red-800">{errors.phone}</p>}
          </div>
        )}

        {visible("email") && (
          <div>
            <label htmlFor="enq-email" className={labelClasses}>Email *</label>
            <input
              id="enq-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              required
              value={form.email}
              onChange={set("email")}
              aria-invalid={!!errors.email}
              aria-describedby={errors.email ? "enq-email-error" : undefined}
              className={cn(inputClasses, "mt-2")}
              placeholder="you@example.com"
            />
            {errors.email && <p id="enq-email-error" role="alert" className="mt-1.5 text-xs text-red-800">{errors.email}</p>}
          </div>
        )}

        {visible("eventType") && (
          <div>
            <label htmlFor="enq-type" className={labelClasses}>Event Type *</label>
            <select
              id="enq-type"
              required
              value={form.eventType}
              onChange={set("eventType")}
              aria-invalid={!!errors.eventType}
              className={cn(inputClasses, "mt-2 appearance-none bg-ivory-soft")}
            >
              <option value="" disabled>Select event type</option>
              {EVENT_TYPES.map((event) => (
                <option key={event.value} value={event.value}>{event.label}</option>
              ))}
            </select>
            {errors.eventType && <p role="alert" className="mt-1.5 text-xs text-red-800">{errors.eventType}</p>}
          </div>
        )}

        {visible("eventDate") && (
          <div>
            <label htmlFor="enq-date" className={labelClasses}>Event Date</label>
            <input
              id="enq-date"
              type="date"
              value={form.eventDate}
              onChange={set("eventDate")}
              aria-invalid={!!errors.eventDate}
              className={cn(inputClasses, "mt-2")}
            />
            {errors.eventDate && <p role="alert" className="mt-1.5 text-xs text-red-800">{errors.eventDate}</p>}
          </div>
        )}

        {visible("guestCount") && (
          <div>
            <label htmlFor="enq-guests" className={labelClasses}>Guest Count</label>
            <input
              id="enq-guests"
              type="number"
              inputMode="numeric"
              min={1}
              max={5000}
              value={form.guestCount}
              onChange={set("guestCount")}
              aria-invalid={!!errors.guestCount}
              className={cn(inputClasses, "mt-2")}
              placeholder="Approximate number of guests"
            />
            {errors.guestCount && <p role="alert" className="mt-1.5 text-xs text-red-800">{errors.guestCount}</p>}
          </div>
        )}

        {visible("service") && (
          <div>
            <label htmlFor="enq-service" className={labelClasses}>Service Required *</label>
            <select
              id="enq-service"
              required
              value={form.service}
              onChange={set("service")}
              aria-invalid={!!errors.service}
              className={cn(inputClasses, "mt-2 appearance-none bg-ivory-soft")}
            >
              <option value="" disabled>Select service</option>
              {SERVICES.map((service) => (
                <option key={service.value} value={service.value}>{service.label}</option>
              ))}
            </select>
            {errors.service && <p role="alert" className="mt-1.5 text-xs text-red-800">{errors.service}</p>}
          </div>
        )}

        {visible("budget") && (
          <div>
            <label htmlFor="enq-budget" className={labelClasses}>Budget</label>
            <select
              id="enq-budget"
              value={form.budget}
              onChange={set("budget")}
              aria-invalid={!!errors.budget}
              className={cn(inputClasses, "mt-2 appearance-none bg-ivory-soft")}
            >
              <option value="">Prefer not to say</option>
              {BUDGET_RANGES.map((range) => (
                <option key={range.value} value={range.value}>{range.label}</option>
              ))}
            </select>
            {errors.budget && <p role="alert" className="mt-1.5 text-xs text-red-800">{errors.budget}</p>}
          </div>
        )}

        {visible("message") && (
          <div className="sm:col-span-2">
            <label htmlFor="enq-message" className={labelClasses}>Message</label>
            <textarea
              id="enq-message"
              rows={4}
              value={form.message}
              onChange={set("message")}
              maxLength={1000}
              className={cn(inputClasses, "mt-2 resize-y")}
              placeholder="Tell us about your celebration, dates and requirements..."
            />
          </div>
        )}

        {concierge && step === 3 && (
          <div className="sm:col-span-2 border border-forest/10 bg-cream/40 px-4 py-3 text-[12px] leading-relaxed text-charcoal-muted">
            <span className="font-semibold text-forest">{eventLabel ?? "Your occasion"}</span>
            {form.eventDate && <> &middot; {form.eventDate}</>}
            {form.guestCount && <> &middot; {form.guestCount} guests</>}
            {serviceLabel && <> &middot; {serviceLabel}</>}
          </div>
        )}
      </motion.div>

      {/* Honeypot: hidden from view and from assistive tech, never filled by people. */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="enq-company">Company</label>
        <input id="enq-company" tabIndex={-1} autoComplete="off" value={form.company} onChange={set("company")} />
      </div>

      {concierge ? (
        <div className="mt-8 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={goBack}
            disabled={step === 1}
            className="inline-flex items-center gap-2 font-sans text-[10px] font-semibold uppercase tracking-[0.2em] text-charcoal-muted/70 transition-colors hover:text-forest disabled:opacity-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back
          </button>
          {step < 3 ? (
            <button
              type="button"
              onClick={() => {
                if (validateStep(STEP_FIELDS[step - 1])) setStep((current) => current + 1);
              }}
              className="btn btn-solid"
            >
              Continue
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : (
            <button type="submit" className="btn btn-solid">
              Send via WhatsApp
            </button>
          )}
        </div>
      ) : (
        <button type="submit" className="btn btn-solid mt-8 w-full sm:w-auto">
          Send Enquiry
        </button>
      )}

      <p className="mt-4 text-xs leading-relaxed text-charcoal-muted/70">
        {concierge
          ? "Your answers open in WhatsApp at the end - press Send there to reach us. Nothing is sent from this page."
          : "Send Enquiry opens WhatsApp with your details already filled in - press Send there to reach us."}{" "}
        Your details are used only to respond to your enquiry.
      </p>
    </form>
  );
}
