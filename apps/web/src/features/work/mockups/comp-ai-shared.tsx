"use client";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from "react";

import { cn } from "~/lib/cn";

import { lucide } from "./comp-ai-icons";

export const FONT = "font-[ui-sans-serif,system-ui,-apple-system,'Segoe_UI',Roboto,sans-serif]";
export const INK = "text-[oklch(0.145_0_0)]";
export const SOFT_INK = "text-[oklch(0.145_0_0_/_0.6)]";
export const MUTED_INK = "text-[oklch(0.45_0_0)]";
export const FAINT_INK = "text-[oklch(0.45_0_0_/_0.7)]";
export const MUTED_SURFACE = "bg-[oklch(0.965_0_0)]";
const ACCENT_SURFACE = "bg-[oklch(0.93_0_0)]";
export const HAIRLINE = "border-[oklch(0.94_0_0)]";
export const HAIRLINE_FILL = "bg-[oklch(0.94_0_0)]";
export const FIELD_LINE = "border-[oklch(0.922_0_0)]";
export const PRIMARY_SURFACE = "bg-[oklch(0.3797_0.077172_167.6784)]";
export const ON_PRIMARY = "text-[oklch(0.979_0.021_166.113)]";
export const PRIMARY_LINE = "border-[oklch(0.3797_0.077172_167.6784)]";
export const PRIMARY_TINT = "bg-[oklch(0.3797_0.077172_167.6784_/_0.1)]";
export const PRIMARY_FAINT_INK = "text-[oklch(0.3797_0.077172_167.6784_/_0.6)]";
export const SECONDARY = "bg-[oklch(0.92_0.001_286.375)] text-[oklch(0.21_0.006_285.885)]";
export const DESTRUCTIVE = "bg-[oklch(0.58_0.22_27)] text-white";
export const WARNING = "bg-[oklch(0.75_0.15_85)] text-white";
export const WARNING_SOFT =
  "border-[oklch(0.75_0.15_85_/_0.3)] bg-[oklch(0.75_0.15_85_/_0.1)] text-[oklch(0.62_0.15_75)]";
export const SUCCESS_SOFT =
  "border-[oklch(0.3797_0.077172_167.6784_/_0.25)] bg-[oklch(0.3797_0.077172_167.6784_/_0.08)] text-[oklch(0.3797_0.077172_167.6784)]";
export const BADGE =
  "inline-flex items-center rounded-[3px] border border-transparent px-1.5 py-px text-[9px] leading-[13px] font-semibold whitespace-nowrap";

export const FOCUS =
  "outline-none focus-visible:ring-2 focus-visible:ring-[oklch(0.3797_0.077172_167.6784/0.45)] focus-visible:ring-offset-1 focus-visible:ring-offset-white";
const EASE = "transition-[background-color,color,box-shadow,opacity] duration-150 ease-out";

export const BUTTON_PRIMARY = cn(
  PRIMARY_SURFACE,
  ON_PRIMARY,
  "shadow-sm hover:bg-[oklch(0.3797_0.077172_167.6784/0.88)] disabled:pointer-events-none disabled:opacity-50",
  EASE,
  FOCUS,
);
export const BUTTON_OUTLINE = cn(
  "border bg-white shadow-xs hover:bg-[oklch(0.97_0_0)] disabled:pointer-events-none disabled:opacity-50",
  FIELD_LINE,
  EASE,
  FOCUS,
);
export const BUTTON_SECONDARY = cn(
  SECONDARY,
  "shadow-xs hover:bg-[oklch(0.89_0.001_286.375)] disabled:pointer-events-none disabled:opacity-60",
  EASE,
  FOCUS,
);
export const BUTTON_GHOST = cn(
  "hover:bg-[oklch(0.965_0_0)] disabled:pointer-events-none disabled:opacity-50",
  EASE,
  FOCUS,
);

export type GlyphName = keyof typeof lucide;

export function Glyph(props: { name: GlyphName; className?: string; strokeWidth?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={props.strokeWidth ?? 2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("size-3.5 shrink-0", props.className)}
    >
      {lucide[props.name].map(([Tag, attrs]) => (
        <Tag key={JSON.stringify(attrs)} {...attrs} />
      ))}
    </svg>
  );
}

const LOGO_PATH =
  "m31.791 10.24-1.253-.901-8.215-5.898a.88.88 0 0 0-1.024 0L2.211 17.143a.88.88 0 0 0-.366.713v7.29c0 .283.136.548.366.713l19.088 13.704c.306.22.718.22 1.024 0l19.085-13.704a.88.88 0 0 0 .365-.713v-7.29a.88.88 0 0 0-.365-.713zM21.3 7.05a.88.88 0 0 1 1.024 0l4.709 3.38a.878.878 0 0 1 0 1.426l-2.2 1.577a.49.49 0 0 1-.57 0l-1.94-1.393a.88.88 0 0 0-1.023 0l-6.48 4.653a.878.878 0 0 0 0 1.425l1.743 1.252 2.512 1.806 2.225 1.597c.306.22.718.22 1.024 0l6.48-4.657a.878.878 0 0 0 0-1.425l-1.457-1.047a.252.252 0 0 1 .001-.409l2.681-1.922a.88.88 0 0 1 1.023 0l4.708 3.38a.878.878 0 0 1 0 1.425l-2.2 1.58-11.235 8.067a.88.88 0 0 1-1.023 0l-5.704-4.094-2.512-1.802-3.022-2.169-2.2-1.58a.878.878 0 0 1 .001-1.425zm46.056 25.441q-2.948 0-5.19-1.351-2.242-1.382-3.502-3.931t-1.259-6.082q0-3.501 1.229-6.05 1.26-2.58 3.501-3.963 2.243-1.413 5.252-1.413 4.054 0 6.297 2.028t2.917 5.62l-3.47.185q-.43-2.242-1.843-3.502-1.413-1.29-3.9-1.29-1.998 0-3.472 1.014-1.444 1.013-2.272 2.887-.8 1.874-.799 4.484 0 2.61.799 4.484.828 1.875 2.303 2.857t3.41.983q2.64 0 4.084-1.382 1.475-1.413 1.843-3.87l3.471.184q-.4 2.488-1.597 4.3a8.26 8.26 0 0 1-3.164 2.826q-1.965.982-4.638.982m19.23-.122q-2.334 0-4.085-1.045t-2.703-2.979-.952-4.515q0-2.61.952-4.515.953-1.904 2.703-2.949 1.75-1.074 4.085-1.075t4.085 1.075q1.75 1.045 2.703 2.949t.952 4.515q0 2.58-.952 4.515-.953 1.935-2.703 2.98-1.75 1.043-4.085 1.044m0-2.826q2.088 0 3.225-1.505 1.136-1.536 1.136-4.208t-1.136-4.177q-1.137-1.536-3.225-1.536-2.058 0-3.225 1.536-1.136 1.505-1.136 4.177t1.136 4.208q1.167 1.505 3.225 1.505M97.463 32V15.66h2.979l.092 4.054-.368-.123q.276-1.35.952-2.303a4.94 4.94 0 0 1 1.72-1.474 4.76 4.76 0 0 1 2.211-.523q2.088 0 3.409 1.198 1.321 1.167 1.659 3.225h-.522q.276-1.443.921-2.395a4.5 4.5 0 0 1 1.72-1.505q1.044-.522 2.365-.523 1.72 0 2.918.738 1.228.706 1.843 2.088.645 1.383.645 3.379V32h-3.256v-9.706q0-2.119-.768-3.194t-2.334-1.075q-1.014 0-1.781.522-.769.522-1.198 1.505-.399.983-.399 2.365V32h-3.103v-9.583q0-2.088-.706-3.225-.676-1.167-2.334-1.167-1.045 0-1.812.522-.738.522-1.168 1.536-.43.983-.43 2.334V32zm26.451 4.607V15.66h3.072l.092 3.501-.369-.184q.614-1.813 2.027-2.733 1.413-.953 3.256-.953 2.396 0 3.931 1.198 1.567 1.167 2.304 3.102.768 1.935.768 4.239t-.768 4.239q-.737 1.935-2.304 3.132-1.535 1.168-3.931 1.168a6.2 6.2 0 0 1-2.304-.43 5.4 5.4 0 0 1-1.842-1.198 4.6 4.6 0 0 1-1.045-1.874l.369-.368v8.108zm7.494-7.064q1.967 0 3.072-1.505 1.136-1.505 1.136-4.208t-1.136-4.208q-1.105-1.505-3.072-1.505-1.29 0-2.242.645-.952.614-1.474 1.904t-.522 3.164.491 3.164q.522 1.29 1.475 1.935.982.615 2.272.614M148.073 32l7.863-21.807h4.208L168.006 32h-3.532l-1.996-5.682h-8.907L151.605 32zm6.542-8.692h6.849l-3.44-9.952zM170.463 32V10.193h3.317V32z";

export function CompLogo(props: { className?: string }) {
  return (
    <svg viewBox="0 0 178 43" fill="none" aria-hidden="true" className={props.className}>
      <path d={LOGO_PATH} fill="#09090B" />
    </svg>
  );
}

export function CompWindow(props: { url: string; label: string; children: ReactNode }) {
  return (
    <div
      role="group"
      aria-label={props.label}
      className={cn(
        "@container w-full overflow-hidden rounded-[10px] bg-white text-[11px]/4 antialiased shadow-[0_1px_2px_rgba(0,0,0,0.06),0_8px_24px_-12px_rgba(0,0,0,0.18),0_0_0_0.5px_rgba(0,0,0,0.14)]",
        FONT,
        INK,
      )}
    >
      <div
        className={cn(
          "flex h-7 items-center gap-3 border-b bg-[oklch(0.985_0_0)] px-2.5",
          HAIRLINE,
        )}
      >
        <span aria-hidden="true" className="flex shrink-0 items-center gap-[5px]">
          <span className="size-2 rounded-full bg-[#FF5F57]" />
          <span className="size-2 rounded-full bg-[#FEBC2E]" />
          <span className="size-2 rounded-full bg-[#28C840]" />
        </span>
        <span
          className={cn(
            "mx-auto flex h-[18px] w-full max-w-[260px] min-w-0 items-center justify-center gap-1 rounded-[5px] bg-white px-2 text-[9.5px] shadow-[inset_0_0_0_1px_oklch(0.92_0_0)]",
            MUTED_INK,
          )}
        >
          <Glyph name="lock" className="size-2.5 opacity-60" />
          <span className="truncate">{props.url}</span>
        </span>
        <span aria-hidden="true" className="hidden w-[34px] shrink-0 @min-[400px]:block" />
      </div>
      <div className="flex aspect-4/5 w-full flex-col @min-[420px]:aspect-5/4 @min-[600px]:aspect-16/10">
        {props.children}
      </div>
    </div>
  );
}

const railItems: { id: string; label: string; icon: GlyphName }[] = [
  { id: "compliance", label: "Compliance", icon: "badge" },
  { id: "trust", label: "Trust", icon: "globe" },
  { id: "settings", label: "Settings", icon: "settings" },
];

function ShellNavbar() {
  return (
    <div className="relative flex h-9 shrink-0 items-center gap-2 px-3">
      <div className="z-10 flex min-w-0 items-center">
        <CompLogo className="h-[15px] w-auto shrink-0" />
        <span aria-hidden="true" className={cn("pr-1 pl-2 text-[11px]", MUTED_INK)}>
          /
        </span>
        <span className="flex min-w-0 items-center gap-1.5 px-1 text-[11px]">
          <span
            aria-hidden="true"
            className={cn(
              "flex size-4 shrink-0 items-center justify-center rounded-full text-[7px] font-medium",
              ACCENT_SURFACE,
              MUTED_INK,
            )}
          >
            AI
          </span>
          <span className="truncate">Acme Inc</span>
          <Glyph name="chevronDown" className={cn("size-3", MUTED_INK)} />
        </span>
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden items-center justify-center @min-[600px]:flex"
      >
        <span
          className={cn(
            "flex w-[190px] items-center gap-1.5 rounded-[5px] border bg-white/60 px-2 py-[3px] text-[10px]",
            FIELD_LINE,
            MUTED_INK,
          )}
        >
          <Glyph name="search" className="size-3" />
          <span className="flex-1">Search...</span>
          <span className={cn("rounded-[3px] px-1 text-[9px] leading-[14px]", ACCENT_SURFACE)}>
            &#x2318;K
          </span>
        </span>
      </div>
      <div aria-hidden="true" className={cn("z-10 ml-auto flex items-center gap-0.5", MUTED_INK)}>
        <span className="hidden size-6 items-center justify-center @min-[360px]:flex">
          <Glyph name="sparkle" className="size-3.5" />
        </span>
        <span className="flex size-6 items-center justify-center">
          <Glyph name="bell" className="size-3.5" />
        </span>
        <span
          className={cn(
            "ml-0.5 flex size-5 items-center justify-center rounded-full text-[9px] font-medium",
            ACCENT_SURFACE,
            INK,
          )}
        >
          M
        </span>
      </div>
    </div>
  );
}

function ShellRail(props: { active: string }) {
  return (
    <nav
      aria-label="Sections"
      className="hidden w-10 shrink-0 flex-col items-center gap-1 py-0.5 @min-[480px]:flex"
    >
      {railItems.map((item) => (
        <span
          key={item.id}
          className="relative flex w-full justify-center"
          aria-current={item.id === props.active ? "page" : undefined}
          title={item.label}
        >
          <span
            className={cn(
              "flex size-7 items-center justify-center rounded-[5px]",
              item.id === props.active ? cn(PRIMARY_SURFACE, ON_PRIMARY, "shadow-md") : MUTED_INK,
            )}
          >
            <Glyph name={item.icon} className="size-[15px]" strokeWidth={1.75} />
            <span className="sr-only">{item.label}</span>
          </span>
          {item.id === props.active ? (
            <span
              className={cn(
                "absolute top-1/2 -right-1.5 h-[18px] w-[3px] -translate-y-1/2 rounded-full",
                PRIMARY_SURFACE,
              )}
            />
          ) : null}
        </span>
      ))}
      <span
        aria-hidden="true"
        className={cn("mt-auto mb-1 flex size-7 items-center justify-center", MUTED_INK)}
      >
        <Glyph name="panel" className="size-[15px]" strokeWidth={1.75} />
      </span>
    </nav>
  );
}

export function AppShell(props: { active: string; children: ReactNode }) {
  return (
    <div className={cn("relative flex min-h-0 flex-1 flex-col", MUTED_SURFACE)}>
      <ShellNavbar />
      <div className="flex min-h-0 flex-1">
        <ShellRail active={props.active} />
        <div
          className={cn(
            "relative mx-1.5 mb-1.5 flex min-w-0 flex-1 overflow-hidden rounded-[6px] border bg-white",
            HAIRLINE,
          )}
        >
          {props.children}
        </div>
      </div>
    </div>
  );
}

export function rovingKeyDown<T extends string>(
  event: KeyboardEvent<HTMLElement>,
  ids: readonly T[],
  current: T,
  select: (id: T) => void,
) {
  const index = ids.indexOf(current);
  let next = -1;
  if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (index + 1) % ids.length;
  else if (event.key === "ArrowLeft" || event.key === "ArrowUp")
    next = (index - 1 + ids.length) % ids.length;
  else if (event.key === "Home") next = 0;
  else if (event.key === "End") next = ids.length - 1;
  if (next < 0) return;
  event.preventDefault();
  const id = ids[next];
  if (id === undefined) return;
  select(id);
  const target = event.currentTarget.querySelector<HTMLElement>(`[data-roving="${id}"]`);
  target?.focus();
}

export function useOverflowFade<T extends HTMLElement>(): {
  ref: RefObject<T | null>;
  fade: boolean;
  onScroll: () => void;
} {
  const ref = useRef<T>(null);
  const [fade, setFade] = useState(false);

  const update = () => {
    const el = ref.current;
    if (!el) return;
    setFade(el.scrollHeight - el.scrollTop - el.clientHeight > 2);
  };

  useEffect(() => {
    update();
  });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(() => {
      setFade(el.scrollHeight - el.scrollTop - el.clientHeight > 2);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return { ref, fade, onScroll: update };
}

export function BottomFade(props: { show: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-linear-to-b from-white/0 to-white transition-opacity duration-200 ease-out",
        props.show ? "opacity-100" : "opacity-0",
      )}
    />
  );
}

export function prefersReducedMotion() {
  return typeof window !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function Toast(props: { message: string | null; id: number; align?: "start" | "end" }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "pointer-events-none absolute inset-x-2.5 bottom-2.5 z-30 flex",
        props.align === "start" ? "justify-start" : "justify-end",
      )}
    >
      {props.message ? (
        <div
          key={props.id}
          className={cn(
            "flex max-w-[340px] items-start gap-2 rounded-[6px] border bg-white px-2.5 py-2 text-[10px] leading-[14px] shadow-[0_4px_16px_-6px_rgba(0,0,0,0.18)] transition-[opacity,translate] duration-200 ease-out motion-reduce:transition-opacity starting:translate-y-1.5 starting:opacity-0 motion-reduce:starting:translate-y-0",
            FIELD_LINE,
          )}
        >
          <span
            className={cn(
              "mt-px flex size-3.5 shrink-0 items-center justify-center rounded-full",
              PRIMARY_SURFACE,
              ON_PRIMARY,
            )}
          >
            <Glyph name="check" className="size-2" strokeWidth={3.5} />
          </span>
          <span>{props.message}</span>
        </div>
      ) : null}
    </div>
  );
}

export function useToast() {
  const [toast, setToast] = useState<{ message: string; id: number } | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const show = (message: string) => setToast({ message, id: Date.now() });
  return { message: toast?.message ?? null, id: toast?.id ?? 0, show };
}
