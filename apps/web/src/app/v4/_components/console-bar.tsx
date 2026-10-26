"use client";

import { motion } from "motion/react";
import { useSyncExternalStore } from "react";

import { cn } from "cn";

import { bays } from "../_lib/deck";
import { useDeck } from "./deck";

const formats = new Map<string, Intl.DateTimeFormat>();

function clockFormat(timeZone: string) {
  let format = formats.get(timeZone);

  if (!format) {
    format = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
      timeZone,
    });
    formats.set(timeZone, format);
  }

  return format;
}

/** Ticks on each second boundary. */
function subscribeSeconds(onChange: () => void) {
  let timer = 0;

  const schedule = () => {
    timer = window.setTimeout(() => {
      onChange();
      schedule();
    }, 1000 - (Date.now() % 1000));
  };

  schedule();

  return () => window.clearTimeout(timer);
}

function Clocks({ cityCode, timeZone }: { cityCode: string; timeZone: string }) {
  const reading = useSyncExternalStore(
    subscribeSeconds,
    () => {
      const now = Date.now();
      return `${clockFormat(timeZone).format(now)}|${clockFormat("UTC").format(now)}`;
    },
    () => null,
  );
  const [local = "--:--:--", utc = "--:--:--"] = reading?.split("|") ?? [];

  return (
    <div className="flex items-center gap-3 font-v4-mono text-xs tabular-nums max-sm:hidden">
      <span>
        <span className="text-v4-faint">{cityCode} </span>
        <span className="text-v4-text">{local}</span>
      </span>
      <span>
        <span className="text-v4-faint">UTC </span>
        <span className="text-v4-dim">{utc}</span>
      </span>
    </div>
  );
}

const control =
  "grid h-7 place-items-center rounded-[3px] px-2 font-v4-mono text-[11px] tracking-[0.1em] uppercase outline-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-v4-violet";

export function ConsoleBar({
  name,
  role,
  cityCode,
  timeZone,
}: {
  name: string;
  role: string;
  cityCode: string;
  timeZone: string;
}) {
  const deck = useDeck();

  return (
    <header className="flex shrink-0 items-center gap-4 border-b border-v4-line bg-v4-bg px-4 max-md:flex-wrap max-md:gap-y-2 max-md:py-2 md:h-12">
      <div className="flex shrink-0 items-center gap-2.5">
        <span className="grid h-7 place-items-center rounded-[3px] bg-v4-lime px-1.5 font-v4-mono text-xs font-bold text-v4-ink">
          DF
        </span>
        <span className="text-lg/6 font-semibold v4-casual">{name}</span>
        <span className="font-v4-mono text-[11px] tracking-[0.12em] text-v4-faint uppercase max-lg:hidden">
          {role}
        </span>
      </div>

      <nav
        aria-label="Bays"
        className="flex min-w-0 flex-1 items-stretch gap-1 self-stretch overflow-x-auto [scrollbar-width:none] max-md:order-last max-md:basis-full max-md:self-auto md:justify-center"
      >
        {bays.map((bay) => {
          const active = deck.active === bay.id;

          return (
            <button
              key={bay.id}
              type="button"
              aria-current={active || undefined}
              onClick={() => deck.focusBay(bay.id, { expand: true })}
              className={cn(
                "relative flex shrink-0 items-center gap-1.5 px-2.5 text-base whitespace-nowrap outline-none transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-v4-violet max-md:h-8",
                active ? "text-v4-text" : "text-v4-faint hover:text-v4-dim",
              )}
            >
              <span className="font-v4-mono text-[10px]">{bay.index}</span>
              {bay.title}
              {active ? (
                <motion.span
                  layoutId="v4-bay-tab"
                  aria-hidden
                  className="absolute inset-x-2 bottom-0 h-0.5 bg-v4-lime"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.35 }}
                />
              ) : null}
            </button>
          );
        })}
      </nav>

      <div className="ml-auto flex shrink-0 items-center gap-2 md:ml-0">
        <Clocks cityCode={cityCode} timeZone={timeZone} />
        <div role="group" aria-label="Density" className="flex rounded-[4px] bg-v4-raise p-0.5">
          {(["comfortable", "compact"] as const).map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={deck.density === value}
              onClick={() => {
                if (deck.density !== value) deck.toggleDensity();
              }}
              className={cn(
                control,
                deck.density === value ? "bg-v4-paper text-v4-ink" : "text-v4-faint hover:text-v4-dim",
              )}
            >
              {value === "comfortable" ? "Comfy" : "Dense"}
            </button>
          ))}
        </div>
        <button
          type="button"
          aria-label="Keyboard shortcuts"
          onClick={deck.showShortcuts}
          className={cn(control, "bg-v4-raise text-v4-dim hover:text-v4-text")}
        >
          ?
        </button>
      </div>
    </header>
  );
}
