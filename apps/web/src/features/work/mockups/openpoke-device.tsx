"use client";

import type { ReactNode, Ref } from "react";

import {
  AnimatePresence,
  MotionConfig,
  motion,
  useIsPresent,
  usePresenceData,
  useReducedMotion,
} from "motion/react";
import { useEffect, useRef, useState } from "react";

import { cn } from "~/lib/cn";

import { Lucide, StatusGlyphs } from "./openpoke-icons";

export const BLUE = "#0A7CFF";

export const SPRING = { type: "spring", duration: 0.42, bounce: 0 } as const;

const FONT =
  "font-[-apple-system,BlinkMacSystemFont,'SF_Pro_Text',var(--font-inter),system-ui,sans-serif]";

type Tone = "dark" | "light";

export function Phone(props: {
  label: string;
  tone: Tone;
  rootRef?: Ref<HTMLDivElement>;
  children: ReactNode;
}) {
  const light = props.tone === "light";

  return (
    <div
      ref={props.rootRef}
      role="group"
      aria-label={props.label}
      className={cn("relative mx-auto w-full max-w-[300px] antialiased", FONT)}
    >
      <span
        aria-hidden="true"
        className="absolute top-[19%] left-[-2px] h-[4.5%] w-[3px] rounded-l-[2px] bg-[#3a3a3d]"
      />
      <span
        aria-hidden="true"
        className="absolute top-[27%] left-[-2px] h-[8%] w-[3px] rounded-l-[2px] bg-[#3a3a3d]"
      />
      <span
        aria-hidden="true"
        className="absolute top-[37%] left-[-2px] h-[8%] w-[3px] rounded-l-[2px] bg-[#3a3a3d]"
      />
      <span
        aria-hidden="true"
        className="absolute top-[30%] right-[-2px] h-[12%] w-[3px] rounded-r-[2px] bg-[#3a3a3d]"
      />

      <div className="relative aspect-1/2 rounded-[50px] bg-[#2b2b2e] p-[1.5px] shadow-[0_1px_1px_rgb(0_0_0/0.1),0_14px_28px_-10px_rgb(52_40_24/0.35),0_40px_80px_-32px_rgb(52_40_24/0.4)]">
        <div className="size-full rounded-[48.5px] bg-black p-[5px] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.07)]">
          <div className="relative isolate size-full overflow-hidden rounded-[43.5px] bg-white text-black [-webkit-tap-highlight-color:transparent]">
            <MotionConfig reducedMotion="user">{props.children}</MotionConfig>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-[10px] left-1/2 z-50 h-[25px] w-[84px] -translate-x-1/2 rounded-full bg-black"
            />
            <StatusBar light={light} />
            <div
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute bottom-[7px] left-1/2 z-50 h-[4px] w-[100px] -translate-x-1/2 rounded-full transition-colors duration-300",
                light ? "bg-white/90" : "bg-black/85",
              )}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function StatusBar(props: { light: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-x-0 top-0 z-40 flex h-[44px] items-center justify-between pr-[26px] pb-px pl-[34px] transition-colors duration-300",
        props.light ? "text-white" : "text-black",
      )}
    >
      <span className="text-[14px] leading-none font-semibold tracking-[-0.01em] tabular-nums">
        9:41
      </span>
      <StatusGlyphs />
    </div>
  );
}

function Layer(props: { id: string; children: ReactNode }) {
  const present = useIsPresent();
  const data: unknown = usePresenceData();
  const back = data === "back";
  const reduce = useReducedMotion();

  const variants = {
    from: (d: unknown) => (reduce ? { opacity: 0 } : { x: d === "back" ? "-28%" : "100%" }),
    here: { x: "0%", opacity: 1 },
    gone: (d: unknown) => (reduce ? { opacity: 0 } : { x: d === "back" ? "100%" : "-28%" }),
  };

  const onTop = present !== back;

  return (
    <motion.div
      data-layer={props.id}
      inert={!present}
      custom={data}
      variants={variants}
      initial="from"
      animate="here"
      exit="gone"
      transition={reduce ? { duration: 0.15 } : SPRING}
      className={cn(
        "absolute inset-0 overflow-hidden",
        onTop ? "z-20 shadow-[-12px_0_32px_rgb(0_0_0/0.12)]" : "z-10",
      )}
    >
      {props.children}
    </motion.div>
  );
}

export type Direction = "forward" | "back";

type Route = { key: string; kind: string };

type NavState<R extends Route> = {
  stack: readonly [R, ...R[]];
  direction: Direction;
  focus: boolean;
  left: string | null;
  version: number;
};

export function useNav<R extends Route>(initial: readonly [R, ...R[]]) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<NavState<R>>({
    stack: initial,
    direction: "forward",
    focus: false,
    left: null,
    version: 0,
  });
  const [first, ...rest] = state.stack;
  const route = rest.at(-1) ?? first;

  useEffect(() => {
    if (!state.focus || state.version === 0) return;
    const id = window.setTimeout(() => {
      const layer = rootRef.current?.querySelector(`[data-layer="${route.key}"]`);
      const opener = state.left ? layer?.querySelector(`[data-opens="${state.left}"]`) : null;
      const target = opener ?? layer?.querySelector("[data-autofocus]");
      if (target instanceof HTMLElement) target.focus({ preventScroll: true });
    }, 40);
    return () => window.clearTimeout(id);
  }, [state.version, state.focus, state.left, route.key]);

  function focusInside() {
    const active = document.activeElement;
    return Boolean(active && active !== document.body && rootRef.current?.contains(active));
  }

  function push(next: R) {
    const focus = focusInside();
    setState((s) => ({
      stack: [...s.stack, next],
      direction: "forward",
      focus,
      left: null,
      version: s.version + 1,
    }));
  }

  function pop() {
    const focus = focusInside();
    setState((s) => {
      const [head, ...tail] = s.stack;
      const gone = tail.pop();
      if (!gone) return s;
      return {
        stack: [head, ...tail],
        direction: "back",
        focus,
        left: gone.key,
        version: s.version + 1,
      };
    });
  }

  return { route, depth: state.stack.length, direction: state.direction, push, pop, rootRef };
}

export function Stack(props: { routeKey: string; direction: Direction; children: ReactNode }) {
  return (
    <AnimatePresence initial={false} custom={props.direction}>
      <Layer key={props.routeKey} id={props.routeKey}>
        {props.children}
      </Layer>
    </AnimatePresence>
  );
}

export function useTimers() {
  const [timers] = useState(() => {
    const ids = new Set<number>();
    return {
      after(ms: number, run: () => void) {
        const id = window.setTimeout(() => {
          ids.delete(id);
          run();
        }, ms);
        ids.add(id);
      },
      clear() {
        for (const id of ids) window.clearTimeout(id);
        ids.clear();
      },
    };
  });

  useEffect(() => () => timers.clear(), [timers]);

  return timers.after;
}

export function useToast() {
  const after = useTimers();
  const [toast, setToast] = useState<{ message: string | null; id: number }>({
    message: null,
    id: 0,
  });

  function show(message: string) {
    let mine = 0;
    setToast((t) => {
      mine = t.id + 1;
      return { message, id: mine };
    });
    after(2200, () => setToast((t) => (t.id === mine ? { ...t, message: null } : t)));
  }

  return { ...toast, show };
}

const PRESS =
  "transition-[transform,background-color,opacity] duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A7CFF] active:scale-[0.97]";

export const pressable = PRESS;

export function NavBar(props: {
  title?: ReactNode;
  onBack?: () => void;
  backLabel?: string;
  close?: boolean;
  backRef?: Ref<HTMLButtonElement>;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative z-20 shrink-0 border-b border-black/6 bg-white/92 pt-[44px] backdrop-blur-xl backdrop-saturate-150",
        props.className,
      )}
    >
      <div className="flex h-[44px] items-center px-2">
        <div className="flex w-12 shrink-0">
          {props.onBack && !props.close ? (
            <button
              ref={props.backRef}
              type="button"
              aria-label={props.backLabel ?? "Back"}
              onClick={props.onBack}
              className={cn(
                "flex size-9 items-center justify-center rounded-full text-[#3c3c43] hover:bg-black/4",
                PRESS,
              )}
            >
              <Lucide icon="chevronLeft" className="size-[22px]" strokeWidth={2.2} />
            </button>
          ) : null}
        </div>
        <div className="flex min-w-0 flex-1 items-center justify-center">{props.title}</div>
        <div className="flex w-12 shrink-0 justify-end">
          {props.onBack && props.close ? (
            <button
              ref={props.backRef}
              type="button"
              aria-label={props.backLabel ?? "Close"}
              onClick={props.onBack}
              className={cn(
                "flex size-8 items-center justify-center rounded-full bg-black/6 text-[#3c3c43]",
                PRESS,
              )}
            >
              <Lucide icon="x" className="size-4" strokeWidth={2.4} />
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function Spinner(props: { className?: string }) {
  return (
    <Lucide
      icon="loaderCircle"
      strokeWidth={2.6}
      className={cn("size-3.5 animate-spin motion-reduce:animate-none", props.className ?? "")}
    />
  );
}

export function Toast(props: { message: string | null; id: number }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none absolute inset-x-0 top-[50px] z-30 flex justify-center px-6"
    >
      <AnimatePresence>
        {props.message ? (
          <motion.div
            key={props.id}
            initial={{ opacity: 0, y: -12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ type: "spring", duration: 0.35, bounce: 0.15 }}
            className="flex items-center gap-2 rounded-full bg-white px-3.5 py-2 text-[12.5px] leading-[16px] font-medium text-black shadow-[0_0_0_0.5px_rgb(0_0_0/0.06),0_6px_20px_rgb(0_0_0/0.12)]"
          >
            <span className="flex size-4 items-center justify-center rounded-full bg-[#34C759] text-white">
              <Lucide icon="check" className="size-2.5" strokeWidth={3.5} />
            </span>
            {props.message}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
