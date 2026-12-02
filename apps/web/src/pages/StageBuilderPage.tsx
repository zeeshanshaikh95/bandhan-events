import { useMemo, useRef, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Armchair,
  Check,
  Columns3,
  DoorOpen,
  Download,
  Flower2,
  PanelTop,
  RotateCcw,
  Shapes,
  Sofa,
  Sparkles,
  Users,
  type LucideIcon,
} from "lucide-react";
import {
  STAGE_CATEGORIES,
  STAGE_EXTRA_DECOR_CATEGORY,
  stageChoiceLines,
  type StageConfiguration,
} from "@bandhan/shared";
import Seo from "@/components/Seo";
import PageHero from "@/components/sections/PageHero";
import SectionHeading from "@/components/ui/SectionHeading";
import Reveal from "@/components/ui/Reveal";
import WhatsAppButton from "@/components/ui/WhatsAppButton";
import EnquiryForm from "@/components/sections/EnquiryForm";
import StageScene3D, { type StageScene3DHandle } from "@/components/stage/StageScene3D";
import { useBusinessSettings } from "@/providers/SettingsProvider";
import { cn } from "@/utils/cn";

type SingleKey = "layout" | "backdrop" | "flowers" | "lighting" | "furniture";
type StepKey = SingleKey | "otherDecor";

interface Choices {
  layout?: string;
  backdrop?: string;
  flowers?: string;
  lighting?: string;
  furniture?: string;
  otherDecor: string[];
  notes: string;
}

interface StudioStep {
  key: StepKey;
  label: string;
  short: string;
  hint: string;
  options: readonly { value: string; label: string }[];
  multi?: boolean;
}

const SHORT: Record<string, string> = {
  layout: "Layout",
  backdrop: "Backdrop",
  flowers: "Flowers",
  lighting: "Lighting",
  furniture: "Seating",
  otherDecor: "Details",
};

const STUDIO_STEPS: StudioStep[] = [
  ...STAGE_CATEGORIES.map((category) => ({
    key: category.key,
    label: category.label,
    short: SHORT[category.key] ?? category.label,
    hint: category.hint,
    options: category.options,
  })),
  {
    key: "otherDecor",
    label: STAGE_EXTRA_DECOR_CATEGORY.label,
    short: "Details",
    hint: STAGE_EXTRA_DECOR_CATEGORY.hint,
    options: STAGE_EXTRA_DECOR_CATEGORY.options,
    multi: true,
  },
];

const CURATED_LOOKS: Choices[] = [
  {
    layout: "royal",
    backdrop: "fabric",
    flowers: "premium",
    lighting: "chandeliers",
    furniture: "sofa",
    otherDecor: ["pillars", "welcome-board"],
    notes: "",
  },
  {
    layout: "floral",
    backdrop: "floral",
    flowers: "mixed",
    lighting: "fairy-lights",
    furniture: "couple-seating",
    otherDecor: ["entrance", "props"],
    notes: "",
  },
  {
    layout: "modern",
    backdrop: "led",
    flowers: "roses",
    lighting: "led",
    furniture: "chairs",
    otherDecor: ["welcome-board", "props"],
    notes: "",
  },
  {
    layout: "traditional",
    backdrop: "wooden",
    flowers: "marigold",
    lighting: "spotlights",
    furniture: "sofa",
    otherDecor: ["pillars"],
    notes: "",
  },
];

const FURNITURE_ICONS: Record<string, LucideIcon> = {
  sofa: Sofa,
  chairs: Armchair,
  "couple-seating": Users,
  custom: Shapes,
};

const DETAIL_ICONS: Record<string, LucideIcon> = {
  props: Flower2,
  pillars: Columns3,
  entrance: DoorOpen,
  "welcome-board": PanelTop,
  custom: Shapes,
};

const BACKDROP_STYLES: Record<string, CSSProperties> = {
  floral: {
    background:
      "radial-gradient(circle at 22% 26%, #E3C3C1 0 8%, transparent 9%), radial-gradient(circle at 52% 18%, #C98F8F 0 9%, transparent 10%), radial-gradient(circle at 78% 32%, #F7F3EA 0 7%, transparent 8%), linear-gradient(160deg, #8F5D62, #5F363C)",
  },
  fabric: {
    background:
      "repeating-linear-gradient(90deg, #F7F3EA 0 6px, #E5DBC8 6px 10px, #FBF9F3 10px 16px)",
  },
  led: {
    background:
      "linear-gradient(180deg, #141714, #24211b), linear-gradient(90deg, transparent 0 20%, #F3E3B8 20% 80%, transparent 80%)",
    backgroundBlendMode: "screen",
  },
  wooden: {
    background:
      "repeating-linear-gradient(90deg, #5D4833 0 7px, #6F5B41 7px 14px, #4C3A29 14px 20px)",
  },
  custom: {
    background: "#17251D",
    boxShadow: "inset 0 0 0 1px #D6C19A",
  },
};

const LIGHT_STYLES: Record<string, CSSProperties> = {
  warm: {
    background:
      "radial-gradient(circle at 50% 35%, rgba(255,217,160,0.9) 0, rgba(255,217,160,0.35) 35%, transparent 72%)",
  },
  "fairy-lights": {
    background:
      "radial-gradient(circle at 20% 35%, #F3E3B8 0 2px, transparent 3px), radial-gradient(circle at 45% 24%, #F3E3B8 0 2px, transparent 3px), radial-gradient(circle at 70% 38%, #F3E3B8 0 2px, transparent 3px), radial-gradient(circle at 85% 26%, #F3E3B8 0 2px, transparent 3px), #101914",
  },
  chandeliers: {
    background:
      "radial-gradient(circle at 32% 25%, #F3E3B8 0 3px, transparent 4px), radial-gradient(circle at 68% 25%, #F3E3B8 0 3px, transparent 4px), linear-gradient(180deg, #101914, #1d2b23)",
  },
  led: {
    background:
      "linear-gradient(180deg, #101914 0 45%, #F3E3B8 46% 50%, #101914 51%)",
  },
  spotlights: {
    background:
      "linear-gradient(118deg, transparent 0 36%, rgba(243,227,184,0.65) 37% 43%, transparent 44%), linear-gradient(62deg, transparent 0 36%, rgba(243,227,184,0.65) 37% 43%, transparent 44%), #101914",
  },
};

const FLOWER_DOTS: Record<string, string[]> = {
  roses: ["#C98F8F", "#F7F3EA", "#B76E79"],
  marigold: ["#E19738", "#EFB462", "#B85C1E"],
  mixed: ["#C98F8F", "#E19738", "#F7F3EA"],
  premium: ["#D6C19A", "#F7F3EA", "#B08A45"],
};

function LayoutSwatch({ value }: { value: string }) {
  const config =
    {
      traditional: { width: 52, height: 7, double: false, dots: false, modern: false, dashed: false },
      royal: { width: 56, height: 9, double: true, dots: false, modern: false, dashed: false },
      floral: { width: 48, height: 8, double: false, dots: true, modern: false, dashed: false },
      modern: { width: 44, height: 6, double: false, dots: false, modern: true, dashed: false },
      custom: { width: 52, height: 7, double: false, dots: false, modern: false, dashed: true },
    }[value] ?? { width: 52, height: 7, double: false, dots: false, modern: false, dashed: false };

  const x = (72 - config.width) / 2;
  return (
    <svg viewBox="0 0 72 38" className="h-9 w-14" aria-hidden="true">
      <rect x={x} y={28} width={config.width} height={config.height} fill="#24362B" stroke="#B08A45" strokeWidth="0.9" />
      <line x1={x - 2} y1={28} x2={x + config.width + 2} y2={28} stroke="#D6C19A" strokeWidth="1" />
      {config.double && (
        <line x1={x} y1={32} x2={x + config.width} y2={32} stroke="#D6C19A" strokeWidth="0.7" />
      )}
      {config.dots &&
        [0, 1, 2, 3, 4].map((i) => (
          <circle key={i} cx={x + 6 + i * 9} cy={27} r="2.1" fill={i % 2 ? "#F7F3EA" : "#C98F8F"} />
        ))}
      {config.modern && (
        <rect x={x + config.width / 2 - 12} y={31} width="24" height="4" fill="#EFE8DA" />
      )}
      {config.dashed && (
        <rect x={x} y={28} width={config.width} height={config.height} fill="none" stroke="#D6C19A" strokeDasharray="2 2" />
      )}
      <path d={`M${x + 5} 28 Q36 15 ${x + config.width - 5} 28`} fill="none" stroke="#D6C19A" strokeOpacity="0.5" strokeWidth="0.7" />
    </svg>
  );
}

function StageSwatch({ category, value }: { category: StepKey; value: string }) {
  if (category === "layout") return <LayoutSwatch value={value} />;

  if (category === "backdrop") {
    return <span className="h-9 w-14 border border-forest/15" style={BACKDROP_STYLES[value]} />;
  }

  if (category === "flowers") {
    const dots = FLOWER_DOTS[value] ?? FLOWER_DOTS.mixed;
    return (
      <span className="flex items-center justify-center gap-0.5">
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className="block h-3.5 w-3.5 rounded-full border border-forest/10"
            style={{ background: dots[i % dots.length], marginLeft: i ? -4 : 0 }}
          />
        ))}
      </span>
    );
  }

  if (category === "lighting") {
    return (
      <span
        className="h-9 w-14 border border-forest/15"
        style={LIGHT_STYLES[value] ?? LIGHT_STYLES.warm}
      />
    );
  }

  if (category === "furniture") {
    const Icon = FURNITURE_ICONS[value] ?? Sofa;
    return <Icon className="h-5 w-5 text-gold-deep" aria-hidden="true" />;
  }

  const Icon = DETAIL_ICONS[value] ?? Sparkles;
  return <Icon className="h-5 w-5 text-gold-deep" aria-hidden="true" />;
}

function OptionCard({
  category,
  option,
  selected,
  multi,
  onChange,
}: {
  category: StepKey;
  option: { value: string; label: string };
  selected: boolean;
  multi?: boolean;
  onChange: () => void;
}) {
  return (
    <label className="group cursor-pointer">
      <input
        type={multi ? "checkbox" : "radio"}
        name={category}
        value={option.value}
        checked={selected}
        onChange={onChange}
        className="peer sr-only"
      />
      <span
        className={cn(
          "flex h-full flex-col overflow-hidden border bg-ivory transition-all duration-300",
          selected
            ? "border-gold shadow-card"
            : "border-forest/15 hover:-translate-y-0.5 hover:border-forest/40",
          "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold"
        )}
      >
        <span className="relative flex h-14 items-center justify-center bg-ivory-soft">
          <StageSwatch category={category} value={option.value} />
          {selected && (
            <span className="absolute right-2 top-2 flex h-4 w-4 items-center justify-center rounded-full bg-gold text-forest-dark">
              <Check className="h-2.5 w-2.5" aria-hidden="true" />
            </span>
          )}
        </span>
        <span
          className={cn(
            "px-3 py-2 font-sans text-[9px] font-semibold uppercase tracking-[0.14em]",
            selected ? "text-forest" : "text-charcoal-muted"
          )}
        >
          {option.label}
        </span>
      </span>
    </label>
  );
}

/**
 * The Stage Studio: a live 3D scene, six compact design steps, and a quotation
 * handoff. The same structured configuration is still stored with the enquiry
 * and printed into the WhatsApp message.
 */
export default function StageBuilderPage() {
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Stage Studio", path: "/build-your-stage" },
  ];

  const reduced = useReducedMotion();
  const settings = useBusinessSettings();
  const sceneRef = useRef<StageScene3DHandle>(null);
  const [choices, setChoices] = useState<Choices>({ otherDecor: [], notes: "" });
  const [activeStep, setActiveStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [downloadState, setDownloadState] = useState<"idle" | "saved" | "unavailable">("idle");

  const pick = (key: SingleKey, value: string) => {
    setChoices((current) => ({ ...current, [key]: value }));
    setError(null);
    setNote(null);
    setDownloadState("idle");
  };

  const toggleDecor = (value: string) => {
    setChoices((current) => ({
      ...current,
      otherDecor: current.otherDecor.includes(value)
        ? current.otherDecor.filter((item) => item !== value)
        : [...current.otherDecor, value],
    }));
    setError(null);
    setNote(null);
    setDownloadState("idle");
  };

  const done = (step: StudioStep) =>
    step.multi ? choices.otherDecor.length > 0 : Boolean(choices[step.key as SingleKey]);

  const selectedCount = STUDIO_STEPS.filter(done).length;
  const isComplete = selectedCount === STUDIO_STEPS.length;
  const current = STUDIO_STEPS[activeStep];

  const config: StageConfiguration | undefined = useMemo(() => {
    if (!isComplete) return undefined;
    return {
      layout: choices.layout!,
      backdrop: choices.backdrop!,
      flowers: choices.flowers!,
      lighting: choices.lighting!,
      furniture: choices.furniture!,
      otherDecor: choices.otherDecor,
      notes: choices.notes.trim() || undefined,
    } as StageConfiguration;
  }, [isComplete, choices]);

  const summaryLines = useMemo(() => (config ? stageChoiceLines(config) : []), [config]);

  /** Choices made so far, readable even before all six steps are complete. */
  const partialLines = useMemo(() => {
    const lines: string[] = [];
    for (const step of STUDIO_STEPS) {
      if (step.multi) {
        if (choices.otherDecor.length === 0) continue;
        const labels = step.options
          .filter((option) => choices.otherDecor.includes(option.value))
          .map((option) => option.label);
        lines.push(`${step.label}: ${labels.join(", ")}`);
      } else {
        const value = choices[step.key as SingleKey];
        if (!value) continue;
        const label = step.options.find((option) => option.value === value)?.label ?? value;
        lines.push(`${step.label}: ${label}`);
      }
    }
    if (choices.notes.trim()) lines.push(`Notes: ${choices.notes.trim()}`);
    return lines;
  }, [choices]);

  const designMessage = useMemo(() => {
    if (isComplete) {
      return [
        "Hi Bandhan Events, I would like a quotation for my stage.",
        "",
        "Stage configuration:",
        ...summaryLines.map((line) => `- ${line.label}: ${line.value}`),
      ].join("\n");
    }
    if (partialLines.length === 0) return undefined;
    return [
      "Hi Bandhan Events, I am designing a stage and would like to discuss this direction.",
      "",
      "Stage design so far:",
      ...partialLines.map((line) => `- ${line}`),
    ].join("\n");
  }, [isComplete, partialLines, summaryLines]);

  const missingNames = () =>
    STUDIO_STEPS.filter((step) => !done(step)).map((step) => step.label);

  const goToQuotation = () => {
    if (!isComplete) {
      const firstMissing = STUDIO_STEPS.findIndex((step) => !done(step));
      if (firstMissing >= 0) setActiveStep(firstMissing);
      setError(`Choose ${missingNames().join(", ")} before requesting a quotation.`);
      return;
    }
    setError(null);
    document.getElementById("quotation")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const curate = () => {
    const pool = CURATED_LOOKS.filter(
      (look) =>
        look.layout !== choices.layout ||
        look.backdrop !== choices.backdrop ||
        look.flowers !== choices.flowers
    );
    const look = pool[Math.floor(Math.random() * pool.length)] ?? CURATED_LOOKS[0];
    setChoices({ ...look, otherDecor: [...look.otherDecor] });
    setNote("A curated look, ready to refine.");
    setError(null);
    setDownloadState("idle");
  };

  const reset = () => {
    setChoices({ otherDecor: [], notes: "" });
    setActiveStep(0);
    setError(null);
    setNote(null);
    setDownloadState("idle");
  };

  const next = () => {
    setError(null);
    if (activeStep < STUDIO_STEPS.length - 1) setActiveStep((value) => value + 1);
    else goToQuotation();
  };

  return (
    <>
      <Seo route="/build-your-stage" breadcrumbs={crumbs} />

      <PageHero
        eyebrow="The Stage Studio"
        title="Build Your Own Stage"
        lede="Step into a live 3D room. Turn the camera, choose the layout, flowers and light, and watch the stage answer as you design."
        breadcrumbs={crumbs}
      />

      <section id="studio" className="relative scroll-mt-20 overflow-hidden bg-forest text-ivory">
        <div aria-hidden="true" className="absolute inset-0 bg-grain-light opacity-60" />
        <div className="container-site relative py-10 sm:py-14">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-7">
              <div className="relative border border-gold/30 bg-[#0b120e] p-1.5">
                <span aria-hidden="true" className="pointer-events-none absolute -left-px -top-px h-6 w-6 border-l border-t border-gold-soft/60" />
                <span aria-hidden="true" className="pointer-events-none absolute -right-px -top-px h-6 w-6 border-r border-t border-gold-soft/60" />
                <span aria-hidden="true" className="pointer-events-none absolute -bottom-px -left-px h-6 w-6 border-b border-l border-gold-soft/60" />
                <span aria-hidden="true" className="pointer-events-none absolute -bottom-px -right-px h-6 w-6 border-b border-r border-gold-soft/60" />
                <div className="relative aspect-[4/3] w-full sm:aspect-[16/10] lg:aspect-auto lg:h-[620px]">
                  <StageScene3D ref={sceneRef} config={choices} />
                </div>
              </div>

              <p className="sr-only">
                Interactive 3D stage preview. {selectedCount} of {STUDIO_STEPS.length} design
                choices selected. Use the design tabs to change the layout, backdrop, flowers,
                lighting, seating and details. Drag the preview to rotate it, or use the Front,
                Angle and Detail buttons.
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  {selectedCount === 0 ? (
                    <span className="font-sans text-[8px] font-semibold uppercase tracking-[0.24em] text-ivory/40">
                      Choose a layout to begin
                    </span>
                  ) : (
                    STUDIO_STEPS.filter(done).map((step) => (
                      <span
                        key={step.key}
                        className="border border-ivory/15 px-2.5 py-1 font-sans text-[8px] font-semibold uppercase tracking-[0.2em] text-ivory/55"
                      >
                        {step.short}
                      </span>
                    ))
                  )}
                </div>
                <p className="font-serif text-sm italic text-ivory/50">
                  {selectedCount} of {STUDIO_STEPS.length} chosen
                </p>
              </div>
            </div>

            <aside className="lg:col-span-5" aria-label="Stage design controls">
              <div className="border border-gold/30 bg-ivory p-5 text-charcoal sm:p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="eyebrow">The Design</p>
                    <p className="mt-1 text-[11px] text-charcoal-muted">
                      {isComplete ? "All six choices made." : `${selectedCount} of 6 choices made`}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={curate}
                      className="inline-flex items-center gap-1.5 font-sans text-[9px] font-semibold uppercase tracking-[0.18em] text-gold-deep transition-colors hover:text-forest"
                    >
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      Curate
                    </button>
                    <button
                      type="button"
                      onClick={reset}
                      aria-label="Reset the stage design"
                      className="text-charcoal-muted/45 transition-colors hover:text-forest"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 h-px w-full bg-forest/10" aria-hidden="true">
                  <motion.div
                    className="h-px bg-gold"
                    initial={false}
                    animate={{ width: `${(selectedCount / STUDIO_STEPS.length) * 100}%` }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  />
                </div>

                <div className="mt-4 grid grid-cols-3 gap-1.5" role="tablist" aria-label="Design steps">
                  {STUDIO_STEPS.map((step, index) => (
                    <button
                      key={step.key}
                      type="button"
                      role="tab"
                      aria-selected={index === activeStep}
                      onClick={() => {
                        setActiveStep(index);
                        setError(null);
                      }}
                      className={cn(
                        "flex min-w-0 items-center gap-2 border px-2.5 py-2 text-left transition-colors",
                        index === activeStep
                          ? "border-gold bg-cream/70 text-forest"
                          : "border-forest/10 text-charcoal-muted hover:border-forest/25"
                      )}
                    >
                      <span className="hidden font-serif text-sm italic text-gold-deep/75 sm:inline">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="truncate font-sans text-[9px] font-semibold uppercase tracking-[0.14em]">
                        {step.short}
                      </span>
                      {done(step) && <Check className="ml-auto h-3 w-3 shrink-0 text-gold-deep" aria-hidden="true" />}
                    </button>
                  ))}
                </div>

                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={current.key}
                    initial={reduced ? false : { opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={reduced ? undefined : { opacity: 0, x: -8 }}
                    transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <h3 className="mt-6 font-serif text-3xl font-medium leading-tight text-forest">
                      {current.label}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-charcoal-muted">
                      {current.hint}
                    </p>

                    <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {current.options.map((option) => (
                        <OptionCard
                          key={option.value}
                          category={current.key}
                          option={option}
                          multi={current.multi}
                          selected={
                            current.multi
                              ? choices.otherDecor.includes(option.value)
                              : choices[current.key as SingleKey] === option.value
                          }
                          onChange={() => {
                            if (current.multi) toggleDecor(option.value);
                            else pick(current.key as SingleKey, option.value);
                          }}
                        />
                      ))}
                    </div>

                    {current.key === "otherDecor" && (
                      <div className="mt-4">
                        <label
                          htmlFor="stage-notes"
                          className="font-sans text-[9px] font-semibold uppercase tracking-[0.18em] text-charcoal-muted"
                        >
                          A note for the decorators (optional)
                        </label>
                        <textarea
                          id="stage-notes"
                          rows={3}
                          maxLength={500}
                          value={choices.notes}
                          onChange={(event) => {
                            setChoices((value) => ({ ...value, notes: event.target.value }));
                            setNote(null);
                          }}
                          className="mt-2 w-full resize-y border border-forest/15 bg-ivory-soft px-3 py-2.5 text-[13px] text-charcoal placeholder:text-charcoal-muted/45 focus:border-forest focus:outline-none"
                          placeholder="Colours you love, a reference you have saved, dimensions you already know..."
                        />
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>

                {note && (
                  <p className="mt-4 font-serif text-sm italic text-gold-deep">{note}</p>
                )}

                {error && (
                  <p role="alert" className="mt-4 border border-red-900/20 bg-red-50/60 px-3 py-2 text-xs text-red-900">
                    {error}
                  </p>
                )}

                <div className="mt-5 flex items-center justify-between gap-3 border-t border-forest/10 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      setActiveStep((value) => Math.max(0, value - 1));
                    }}
                    disabled={activeStep === 0}
                    className="inline-flex items-center gap-2 font-sans text-[9px] font-semibold uppercase tracking-[0.18em] text-charcoal-muted/70 transition-colors hover:text-forest disabled:opacity-0"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={next}
                    className="btn btn-solid px-5 py-2.5"
                  >
                    {activeStep === STUDIO_STEPS.length - 1 ? "Review" : "Next"}
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-4 grid gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setDownloadState(sceneRef.current?.download() ? "saved" : "unavailable")
                    }
                    className="btn w-full border border-forest/25 bg-transparent text-forest hover:bg-cream"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    Download 3D preview
                  </button>
                  <WhatsAppButton
                    message={designMessage}
                    label={
                      isComplete
                        ? "Send design on WhatsApp"
                        : partialLines.length > 0
                          ? "Send this design on WhatsApp"
                          : "Ask on WhatsApp"
                    }
                    variant="solid"
                    className="w-full"
                  />
                  <p className="text-center text-[10px] leading-relaxed text-charcoal-muted/65">
                    {downloadState === "saved"
                      ? "Preview saved. Attach it in the WhatsApp chat before pressing Send."
                      : downloadState === "unavailable"
                        ? "3D preview is unavailable in this browser - the design text is still included in the WhatsApp message."
                        : `Save the preview first if you want to attach it. Send opens a chat with Bandhan Events (${settings.contact.phoneDisplay}); every choice is already written, and pressing Send delivers it.`}
                  </p>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <section id="quotation" className="bg-ivory-soft bg-grain" aria-label="Request a quotation">
        <div className="container-site grid gap-10 py-16 sm:py-20 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5">
            <SectionHeading
              eyebrow="The Next Step"
              title="Let's Build It for Real"
              lede="Send your configuration to our decorators. It arrives attached to your enquiry, so the conversation starts from your design, not from scratch."
            />
            {!isComplete && (
              <p className="mt-6 border border-gold/40 bg-gold/5 px-4 py-3 text-sm text-charcoal">
                Tip: finish all six studio steps first - your configuration is attached automatically once every choice is made.
              </p>
            )}
            <ul className="mt-6 space-y-2.5">
              {[
                "Your exact choices are stored with the enquiry",
                "No obligation - we respond with ideas and pricing",
                "Prefer chat? Use the WhatsApp button above with the same configuration",
              ].map((point) => (
                <li key={point} className="flex items-start gap-3 text-sm text-charcoal-muted">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-gold-deep" aria-hidden="true" />
                  {point}
                </li>
              ))}
            </ul>
            <Reveal delay={0.1} className="mt-8">
              <Link to="/decorators" className="btn btn-outline">
                Explore Decorators
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Reveal>
          </div>

          <div className="lg:col-span-7">
            <EnquiryForm
              stageConfiguration={config}
              stageSummary={!isComplete && partialLines.length > 0 ? partialLines : undefined}
              defaultService="decorator"
            />
          </div>
        </div>
      </section>
    </>
  );
}
