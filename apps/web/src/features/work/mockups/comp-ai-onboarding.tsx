"use client";

import { useEffect, useId, useState, type KeyboardEvent } from "react";

import { cn } from "~/lib/cn";

import {
  BUTTON_GHOST,
  BUTTON_PRIMARY,
  CompLogo,
  CompWindow,
  FOCUS,
  Glyph,
  HAIRLINE,
  MUTED_INK,
  MUTED_SURFACE,
  ON_PRIMARY,
  PRIMARY_LINE,
  PRIMARY_SURFACE,
  PRIMARY_TINT,
  prefersReducedMotion,
  rovingKeyDown,
} from "./comp-ai-shared";

const illustration: {
  d: string;
  fill: string;
  stroke: string;
  opacity: number;
  width: number;
}[] = [
  {
    d: "m415.265 327.283-2.797 1.616m22.055-5.073-27.585 15.894m38.376-14.476-35.91 20.679m43.736-17.56-38.33 22.078m7.779 3.154 36.027-20.749m-25.336 22.22 27.87-16.055m-9.209 12.933 2.347-1.354",
    fill: "none",
    stroke: "#09090B",
    opacity: 0.5,
    width: 1,
  },
  {
    d: "M453.204 336.285c5.277-3.041 7.926-7.026 7.95-11.011h.008v-11.476l-.021.008c.13-4.091-2.494-8.193-7.897-11.301-10.569-6.096-27.729-6.08-38.33.025-5.403 3.108-8.035 7.201-7.942 11.276h-.019v11.46c-.011 4.001 2.623 8 7.917 11.049 10.567 6.088 27.729 6.08 38.334-.03",
    fill: "#FAFAFA",
    stroke: "none",
    opacity: 1,
    width: 1,
  },
  {
    d: "M453.204 336.285c5.277-3.041 7.926-7.026 7.95-11.011h.008v-11.476l-.021.008c.13-4.091-2.494-8.193-7.897-11.301-10.569-6.096-27.729-6.08-38.33.025-5.403 3.108-8.035 7.201-7.942 11.276h-.019v11.46c-.011 4.001 2.623 8 7.917 11.049 10.567 6.088 27.729 6.08 38.334-.03",
    fill: "none",
    stroke: "#09090B",
    opacity: 0.5,
    width: 1,
  },
  {
    d: "M406.953 313.554c-.017 4.002 2.618 8.006 7.915 11.057 10.569 6.089 27.734 6.073 38.333-.03 5.288-3.048 7.94-7.036 7.953-11.024m-404.47 48.315-27.927 16.085m34.55-12.273-27.927 16.09m34.551-12.275-27.927 16.089m6.629 3.821 27.927-16.093m-21.312 19.902 27.933-16.084",
    fill: "none",
    stroke: "#09090B",
    opacity: 0.5,
    width: 1,
  },
  {
    d: "m84.013 347.379-27.997-16.133-27.933 16.09v21.136l27.998 16.133 27.932-16.09z",
    fill: "#FAFAFA",
    stroke: "none",
    opacity: 1,
    width: 1,
  },
  {
    d: "m84.013 347.379-27.997-16.133-27.933 16.09v21.136l27.998 16.133 27.932-16.09zM56.08 363.464l27.933-16.087M56.08 363.463l-27.997-16.131m27.998 16.131v21.139M204.93 63.131l-16.01 9.224m22.633-5.41-16.012 9.225m6.626 3.82 16.01-9.227",
    fill: "none",
    stroke: "#09090B",
    opacity: 0.5,
    width: 1,
  },
  {
    d: "m219.63 11.204-16.053-9.25-16.015 9.229V62.31l16.053 9.25 16.015-9.22z",
    fill: "#FAFAFA",
    stroke: "none",
    opacity: 1,
    width: 1,
  },
  {
    d: "m219.63 11.204-16.053-9.25-16.015 9.229V62.31l16.053 9.25 16.015-9.22zm-16.015 9.22 16.015-9.221m-16.015 9.22-16.053-9.243m16.052 9.242v51.136M28.047 190.881 1.984 205.89m26.098.018-26.13-15.05m269.822 169.75-4.444 7.573 8.325 6.416-13.893-.105-8.011 6.521-4.143-7.634-13.261-2.393 11.332-4.614-.193-8 11.136 4.797zM448.236 110.06l-19.852-11.433 19.803-11.41 19.855 11.438zM203.884 217.946l76.085-43.829m-84.09 56.068 105.331-60.674m-104.506 67.835 116.937-67.358m9.774 1.995-123.232 70.992m131.228-67.965-125.978 72.57m6.51 3.885 126.211-72.711m6.621 3.815L218.564 255.28m132.84-68.896L225.19 259.089m132.843-68.885-126.22 72.702m132.833-68.893-126.209 72.705m6.621 3.817 126.214-72.705m6.629 3.817-126.214 72.706m132.83-68.888-126.215 72.7m132.844-68.886-126.209 72.703m132.83-68.888-126.215 72.703m6.751 3.744 125.97-72.565M286.295 292.57l123.226-70.98m3.468 5.623-116.921 67.353m117.754-60.195-105.337 60.674m21.239-4.603 76.028-43.793",
    fill: "none",
    stroke: "#09090B",
    opacity: 0.5,
    width: 1,
  },
  {
    d: "m290.196 87.26-87.42 50.362c-9.079 5.228-14.672 14.888-14.666 25.341v34.394a29.23 29.23 0 0 0 14.658 25.337l87.428 50.359a29.35 29.35 0 0 0 29.322 0l87.422-50.359a29.24 29.24 0 0 0 14.664-25.34v-34.399a29.24 29.24 0 0 0-14.664-25.338l-87.42-50.36a29.39 29.39 0 0 0-29.324 0z",
    fill: "#FAFAFA",
    stroke: "#09090B",
    opacity: 0.5,
    width: 1,
  },
  {
    d: "m365.246 234.183-26.654 15.353-.006-21.128 26.657-15.359zm40.161-55.834 6.691-3.853M188.11 162.963c.04 3.66 2.485 7.315 7.34 10.112l91.853 52.915c9.78 5.631 25.61 5.639 35.368.019l74.02-42.641",
    fill: "none",
    stroke: "#09090B",
    opacity: 0.5,
    width: 1,
  },
  {
    d: "M364.354 113.089a29.39 29.39 0 0 0-29.324 0l-87.428 50.353c-9.074 5.236-14.664 14.896-14.664 25.344v14.893l27.092 15.605v-14.893c0-10.448 5.587-20.108 14.663-25.344l87.423-50.353a29.39 29.39 0 0 1 29.324 0l-27.088-15.605z",
    fill: "#FAFAFA",
    stroke: "#09090B",
    opacity: 0.5,
    width: 1,
  },
  {
    d: "m89.327 293.586 25.396-14.631m-18.772 18.448 25.398-14.63m6.621 3.814-25.396 14.631m32.022-10.816-25.398 14.63m6.626 3.818 25.396-14.631m-18.775 18.448 25.398-14.63m6.629 3.809-25.4 14.63m6.623 3.817 25.395-14.63m6.621 3.815-25.395 14.633m32.024-10.813-25.4 14.63m6.62 3.809 25.396-14.63m-18.772 18.448 25.395-14.631m6.629 3.818-25.395 14.63m32.022-10.813-25.398 14.63",
    fill: "none",
    stroke: "#09090B",
    opacity: 0.5,
    width: 1,
  },
  {
    d: "M155.245 111.294c-23.086 7.253-59.72-15.917-59.72-15.917l-20.322 11.704v86.616c0 37.908 47.708 105.242 59.724 112.17 6.373 3.665 22.793 1.911 36.805-6.219l20.319-11.704c12.405-7.177 22.915-19.355 22.915-37.144v-86.613s-36.635-19.035-59.721-52.893",
    fill: "#FAFAFA",
    stroke: "none",
    opacity: 1,
    width: 1,
  },
  {
    d: "M155.245 111.294c-23.086 7.253-59.72-15.917-59.72-15.917l-20.322 11.704v86.616c0 37.908 47.708 105.242 59.724 112.17 6.374 3.665 22.793 1.911 36.805-6.219l20.319-11.704c12.405-7.177 22.915-19.354 22.915-37.144v-86.613s-36.635-19.035-59.721-52.893",
    fill: "none",
    stroke: "#09090B",
    opacity: 0.5,
    width: 1,
  },
  {
    d: "M104.314 110.974a153 153 0 0 1-9.904-4.668m50.68 10.843c-9.913 3.113-22.332.62-33.262-3.241m47.697 21.074a157 157 0 0 1-8.919-10.318m16.924 18.245c18.916 17.587 37.275 27.127 37.275 27.127m.004 28.57V183m-22.918 110.798c12.406-7.177 22.918-19.355 22.918-37.145v-45.366",
    fill: "none",
    stroke: "#09090B",
    opacity: 0.5,
    width: 1,
  },
  {
    d: "M134.927 122.997c-23.092 7.258-59.724-15.914-59.724-15.914v86.616c0 37.908 47.708 105.242 59.724 112.17 12.009 6.912 59.723-5.456 59.723-43.364V175.89s-36.637-19.033-59.723-52.89z",
    fill: "none",
    stroke: "#09090B",
    opacity: 0.5,
    width: 1,
  },
  {
    d: "M164.173 228.656c-.003-18.572-13.093-41.162-29.246-50.47-16.156-9.299-29.246-1.795-29.246 16.772s13.093 41.157 29.249 50.462c16.145 9.3 29.243 1.795 29.243-16.764",
    fill: "none",
    stroke: "#068D49",
    opacity: 1,
    width: 1.77,
  },
  {
    d: "m150.887 211.618-19.705 11.298-12.216-21.077",
    fill: "none",
    stroke: "#068D49",
    opacity: 1,
    width: 2.53,
  },
  {
    d: "m134.923 122.995 20.318-11.702m39.413 64.597 20.313-11.699",
    fill: "none",
    stroke: "#09090B",
    opacity: 0.5,
    width: 1,
  },
];

type Option = { id: string; label: string };

const frameworkOptions: Option[] = [
  { id: "soc2", label: "SOC 2" },
  { id: "iso27001", label: "ISO 27001" },
  { id: "hipaa", label: "HIPAA" },
  { id: "gdpr", label: "GDPR" },
  { id: "iso42001", label: "ISO 42001" },
  { id: "pcidss", label: "PCI DSS" },
  { id: "nistcsf", label: "NIST CSF" },
];

const teamOptions: Option[] = [
  { id: "1-10", label: "1–10" },
  { id: "11-50", label: "11–50" },
  { id: "51-200", label: "51–200" },
  { id: "201-500", label: "201–500" },
  { id: "500+", label: "500+" },
];

const hostingOptions: Option[] = [
  { id: "aws", label: "AWS" },
  { id: "gcp", label: "Google Cloud" },
  { id: "azure", label: "Microsoft Azure" },
  { id: "heroku", label: "Heroku" },
  { id: "vercel", label: "Vercel" },
  { id: "other", label: "Other" },
];

const STEPS = 3;

const CHIP =
  "inline-flex items-center justify-center gap-1 rounded-[6px] border px-2 py-0.5 text-[9.5px] font-medium transition-[background-color,border-color,box-shadow] duration-150 ease-out @min-[480px]:px-2.5 @min-[480px]:py-1 @min-[480px]:text-[10.5px] @min-[700px]:px-3 @min-[700px]:text-[11.5px]";

function chipTone(selected: boolean) {
  return selected
    ? cn(PRIMARY_TINT, PRIMARY_LINE, "shadow-sm")
    : cn(HAIRLINE, "bg-white hover:border-[oklch(0.86_0_0)] hover:bg-[oklch(0.985_0_0)]");
}

function MultiChips(props: {
  labelledBy: string;
  options: Option[];
  selected: Set<string>;
  onToggle: (id: string) => void;
}) {
  return (
    <div
      role="group"
      aria-labelledby={props.labelledBy}
      className="flex flex-wrap gap-1.5 @min-[480px]:gap-2"
    >
      {props.options.map((option) => {
        const on = props.selected.has(option.id);
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={on}
            onClick={() => props.onToggle(option.id)}
            className={cn(CHIP, FOCUS, chipTone(on))}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

function SingleChips(props: {
  labelledBy: string;
  options: Option[];
  value: string | null;
  onChange: (id: string) => void;
}) {
  const ids = props.options.map((option) => option.id);
  const focusable = props.value ?? ids[0];
  return (
    <div
      role="radiogroup"
      aria-labelledby={props.labelledBy}
      onKeyDown={(event: KeyboardEvent<HTMLDivElement>) =>
        rovingKeyDown(event, ids, props.value ?? ids[0] ?? "", props.onChange)
      }
      className="flex flex-wrap gap-1.5 @min-[480px]:gap-2"
    >
      {props.options.map((option) => {
        const on = props.value === option.id;
        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={option.id === focusable ? 0 : -1}
            data-roving={option.id}
            onClick={() => props.onChange(option.id)}
            className={cn(CHIP, "tabular-nums", FOCUS, chipTone(on))}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

function toggle(set: Set<string>, id: string) {
  const next = new Set(set);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  return next;
}

function labelsOf(options: Option[], selected: Set<string>) {
  return options.filter((option) => selected.has(option.id)).map((option) => option.label);
}

function listOf(items: string[]) {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;
}

function SetupProgress(props: { tasks: string[] }) {
  const [done, setDone] = useState(() => (prefersReducedMotion() ? props.tasks.length : 0));

  useEffect(() => {
    if (done >= props.tasks.length) return;
    const timer = window.setTimeout(() => setDone((count) => count + 1), 650);
    return () => window.clearTimeout(timer);
  }, [done, props.tasks.length]);

  return (
    <ul className="flex flex-col gap-1.5 @min-[480px]:gap-2">
      {props.tasks.map((task, index) => {
        const complete = index < done;
        const active = index === done;
        return (
          <li
            key={task}
            className={cn(
              "flex items-start gap-2 text-[10px] leading-[14px] transition-opacity duration-200 @min-[480px]:text-[11px]/4",
              complete || active ? "opacity-100" : "opacity-40",
            )}
          >
            <span
              className={cn(
                "mt-px flex size-3.5 shrink-0 items-center justify-center rounded-full border transition-colors duration-200 @min-[480px]:size-4",
                complete
                  ? cn(PRIMARY_SURFACE, ON_PRIMARY, "border-transparent")
                  : "border-[oklch(0.85_0_0)]",
                active && "motion-safe:animate-pulse",
              )}
            >
              {complete ? (
                <Glyph name="check" className="size-2 @min-[480px]:size-2.5" strokeWidth={3} />
              ) : null}
            </span>
            <span>{task}</span>
            <span className="sr-only">{complete ? "(done)" : active ? "(in progress)" : ""}</span>
          </li>
        );
      })}
    </ul>
  );
}

export function Onboarding() {
  const headingId = useId();
  const [step, setStep] = useState(0);
  const [frameworks, setFrameworks] = useState(() => new Set(["soc2", "iso27001"]));
  const [team, setTeam] = useState<string | null>(null);
  const [hosting, setHosting] = useState(() => new Set<string>());
  const [moved, setMoved] = useState(false);

  const finished = step === STEPS;
  const canContinue =
    step === 0 ? frameworks.size > 0 : step === 1 ? team !== null : hosting.size > 0;
  const progress = finished ? 1 : (step + 1) / (STEPS + 1);

  const frameworkNames = labelsOf(frameworkOptions, frameworks);
  const hostNames = labelsOf(hostingOptions, hosting).filter((name) => name !== "Other");

  const question = [
    {
      title: "Which compliance frameworks do you need?",
      hint: "Our AI will personalize the platform based on your answers.",
    },
    {
      title: "How many employees do you have?",
      hint: "We size policies, training and access reviews to your team.",
    },
    {
      title: "Where do you host your applications and data?",
      hint: "We add these as vendors and suggest the right integrations.",
    },
  ][Math.min(step, STEPS - 1)];

  const tasks = [
    `Mapping controls for ${listOf(frameworkNames)}`,
    "Drafting policies from your answers",
    hostNames.length > 0
      ? `Adding ${listOf(hostNames)} to your vendor list`
      : "Building your vendor list",
    "Preparing your Trust portal",
  ];

  const next = () => {
    setMoved(true);
    setStep((current) => current + 1);
    if (step === STEPS - 1) {
      window.setTimeout(() => document.getElementById(`${headingId}-back`)?.focus(), 0);
    }
  };

  const restart = () => {
    setStep(0);
    setFrameworks(new Set(["soc2", "iso27001"]));
    setTeam(null);
    setHosting(new Set());
  };

  return (
    <CompWindow url="app.trycomp.ai/setup" label="Comp AI organization setup">
      <div className="flex min-h-0 flex-1 bg-white">
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex h-9 shrink-0 items-center justify-between px-4 @min-[480px]:h-12 @min-[480px]:px-7">
            <CompLogo className="h-[15px] w-auto @min-[480px]:h-[18px]" />
            <span
              aria-hidden="true"
              className={cn(
                "flex size-5 items-center justify-center rounded-full text-[9px] @min-[480px]:size-6 @min-[480px]:text-[10px]",
                MUTED_SURFACE,
              )}
            >
              M
            </span>
          </div>
          <div className="flex min-h-0 flex-1 flex-col px-4 pt-1 pb-3.5 @min-[480px]:px-7 @min-[480px]:pt-2 @min-[480px]:pb-5">
            <div
              role="progressbar"
              aria-label="Setup progress"
              aria-valuemin={0}
              aria-valuemax={STEPS}
              aria-valuenow={Math.min(step + (finished ? 0 : 1), STEPS)}
              aria-valuetext={finished ? "Setup complete" : `Step ${step + 1} of ${STEPS}`}
              className={cn(
                "mb-2.5 h-1 w-full max-w-[180px] shrink-0 overflow-hidden rounded-full @min-[480px]:mb-5",
                MUTED_SURFACE,
              )}
            >
              <div
                className={cn(
                  "h-full origin-left rounded-full transition-transform duration-500 ease-open motion-reduce:transition-none",
                  PRIMARY_SURFACE,
                )}
                style={{ transform: `scaleX(${progress})` }}
              />
            </div>
            <div
              key={step}
              className={cn(
                "flex min-h-0 flex-1 flex-col",
                moved &&
                  "transition-[opacity,translate] duration-300 ease-out motion-reduce:transition-opacity starting:translate-y-1 starting:opacity-0 motion-reduce:starting:translate-y-0",
              )}
            >
              {finished ? (
                <>
                  <div className="mb-3 @min-[480px]:mb-5">
                    <h2
                      id={headingId}
                      className="mb-1 text-[14px] leading-[18px] font-bold tracking-[-0.01em] @min-[480px]:mb-1.5 @min-[480px]:text-[18px] @min-[480px]:leading-[23px] @min-[700px]:text-[22px]/7"
                    >
                      Setting up Acme Inc
                    </h2>
                    <p
                      className={cn(
                        "text-[9.5px] leading-[13px] @min-[480px]:text-[11px]/4 @min-[700px]:text-[12px]",
                        MUTED_INK,
                      )}
                    >
                      This takes about a minute. You can leave this page.
                    </p>
                  </div>
                  <div className="min-h-0 flex-1">
                    <SetupProgress tasks={tasks} />
                  </div>
                </>
              ) : (
                <>
                  <div className="mb-2.5 @min-[480px]:mb-5">
                    <p
                      className={cn(
                        "mb-1 text-[9px] font-medium tracking-[0.025em] tabular-nums @min-[480px]:text-[10px]",
                        MUTED_INK,
                      )}
                    >
                      Step {step + 1} of {STEPS}
                    </p>
                    <h2
                      id={headingId}
                      className="mb-1 text-[14px] leading-[18px] font-bold tracking-[-0.01em] text-balance @min-[480px]:mb-1.5 @min-[480px]:text-[18px] @min-[480px]:leading-[23px] @min-[700px]:text-[22px]/7"
                    >
                      {question?.title}
                    </h2>
                    <p
                      className={cn(
                        "text-[9.5px] leading-[13px] @min-[480px]:text-[11px]/4 @min-[700px]:text-[12px]",
                        MUTED_INK,
                      )}
                    >
                      {question?.hint}
                    </p>
                  </div>
                  <div className="min-h-0 flex-1">
                    {step === 0 ? (
                      <MultiChips
                        labelledBy={headingId}
                        options={frameworkOptions}
                        selected={frameworks}
                        onToggle={(id) => setFrameworks((current) => toggle(current, id))}
                      />
                    ) : step === 1 ? (
                      <SingleChips
                        labelledBy={headingId}
                        options={teamOptions}
                        value={team}
                        onChange={setTeam}
                      />
                    ) : (
                      <MultiChips
                        labelledBy={headingId}
                        options={hostingOptions}
                        selected={hosting}
                        onToggle={(id) => setHosting((current) => toggle(current, id))}
                      />
                    )}
                  </div>
                </>
              )}
            </div>
            <div className="flex shrink-0 items-center justify-between gap-2">
              <p className="sr-only" aria-live="polite">
                {finished
                  ? "Setting up Acme Inc"
                  : `Step ${step + 1} of ${STEPS}: ${question?.title}`}
              </p>
              {step > 0 ? (
                <button
                  id={`${headingId}-back`}
                  type="button"
                  onClick={
                    finished
                      ? restart
                      : () => {
                          setMoved(true);
                          setStep((current) => current - 1);
                        }
                  }
                  className={cn(
                    "flex h-6 items-center gap-1 rounded-[3px] px-2 text-[10px] font-medium @min-[480px]:h-7 @min-[480px]:text-[11.5px]",
                    BUTTON_GHOST,
                    MUTED_INK,
                  )}
                >
                  <Glyph name={finished ? "rotate" : "chevronLeft"} className="size-3" />
                  {finished ? "Start over" : "Back"}
                </button>
              ) : (
                <span className={cn("text-[9px] @min-[480px]:text-[10px]", MUTED_INK)}>
                  {frameworks.size === 0 ? "Pick at least one" : `${frameworks.size} selected`}
                </span>
              )}
              {finished ? null : (
                <button
                  type="button"
                  disabled={!canContinue}
                  onClick={next}
                  className={cn(
                    "flex h-6 items-center rounded-[3px] px-2.5 text-[10px] font-medium @min-[480px]:h-7 @min-[480px]:px-3.5 @min-[480px]:text-[11.5px]",
                    BUTTON_PRIMARY,
                    "text-white",
                  )}
                >
                  {step === STEPS - 1 ? "Finish setup" : "Continue"}
                </button>
              )}
            </div>
          </div>
        </div>
        <div
          aria-hidden="true"
          className="hidden w-[46%] shrink-0 items-end justify-center bg-[#FAFAFA] px-5 py-8 @min-[480px]:flex"
        >
          <svg viewBox="0 0 470 394" fill="none" className="mt-auto h-1/2 w-full">
            {illustration.map((shape) => (
              <path
                key={`${shape.stroke}${shape.d}`}
                d={shape.d}
                fill={shape.fill}
                stroke={shape.stroke}
                strokeOpacity={shape.opacity}
                strokeWidth={shape.width}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
          </svg>
        </div>
      </div>
    </CompWindow>
  );
}
