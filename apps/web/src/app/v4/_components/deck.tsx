"use client";

import {
  createContext,
  use,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { createStoredValue } from "../_lib/stored";
import { Shortcuts } from "./shortcuts";

type Density = "comfortable" | "compact";

const densityStore = createStoredValue<Density>("v4:density", "comfortable", (raw) =>
  raw === "compact" || raw === "comfortable" ? raw : null,
);

const collapsedStore = createStoredValue<readonly string[]>("v4:collapsed", [], (raw) =>
  Array.isArray(raw) && raw.every((id) => typeof id === "string") ? raw : null,
);

type DeckValue = {
  active: string | null;
  density: Density;
  collapsed: readonly string[];
  focusBay: (id: string, options?: { focusStrip?: boolean; expand?: boolean }) => void;
  toggleCollapsed: (id: string) => void;
  toggleDensity: () => void;
  showShortcuts: () => void;
};

const DeckContext = createContext<DeckValue | null>(null);

export function useDeck() {
  const deck = use(DeckContext);

  if (!deck) throw new Error("useDeck must be used inside <Deck>");

  return deck;
}

const SETTLE_MS = 120;

const motion = (): ScrollBehavior =>
  matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";

function visibleBays(scroller: HTMLElement) {
  return [...scroller.querySelectorAll<HTMLElement>("[data-bay]")].filter(
    (bay) => bay.offsetWidth > 0,
  );
}

/** Closest bay to the scroll position; bays past the scroll limit are clamped and ties go to intent. */
function pickBay(scroller: HTMLElement, intent: string | null) {
  const bays = visibleBays(scroller);
  const max = scroller.scrollWidth - scroller.clientWidth;
  const distance = (bay: HTMLElement) => Math.abs(Math.min(bay.offsetLeft, max) - scroller.scrollLeft);
  const closest = Math.min(...bays.map(distance));
  const ties = bays.filter((bay) => distance(bay) - closest < 1);

  return (ties.find((bay) => bay.dataset.bay === intent) ?? ties[0])?.dataset.bay ?? null;
}

const typing = "input, textarea, select, [contenteditable='true']";

export function Deck({
  bar,
  ticker,
  children,
}: {
  bar: ReactNode;
  ticker: ReactNode;
  children: ReactNode;
}) {
  const scroller = useRef<HTMLElement>(null);
  const intent = useRef<string | null>(null);
  const programmatic = useRef(false);
  const [active, setActive] = useState<string | null>(null);
  const [shortcuts, setShortcuts] = useState(false);
  const density = densityStore.useValue();
  const collapsed = collapsedStore.useValue();

  useEffect(() => {
    const node = scroller.current;

    if (!node) return;

    let frame = 0;
    let settle = 0;

    const sync = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setActive(pickBay(node, intent.current)));
    };

    const onScroll = () => {
      if (!programmatic.current) {
        sync();
        return;
      }

      window.clearTimeout(settle);
      settle = window.setTimeout(() => {
        programmatic.current = false;
        sync();
      }, SETTLE_MS);
    };

    sync();
    node.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", sync);

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(settle);
      node.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", sync);
    };
  }, []);

  const toggleCollapsed = (id: string) => {
    const current = collapsedStore.read();

    collapsedStore.write(
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  };

  const toggleDensity = () =>
    densityStore.write(densityStore.read() === "compact" ? "comfortable" : "compact");

  const focusBay: DeckValue["focusBay"] = (id, options = {}) => {
    const node = scroller.current;
    const bay = node?.querySelector<HTMLElement>(`[data-bay="${id}"]`);

    if (!node || !bay) return;

    if (options.expand && collapsedStore.read().includes(id)) toggleCollapsed(id);

    intent.current = id;
    setActive(id);

    const target = Math.min(bay.offsetLeft, node.scrollWidth - node.clientWidth);

    if (Math.abs(target - node.scrollLeft) >= 1) {
      programmatic.current = true;
      node.scrollTo({ left: target, behavior: motion() });
    }

    if (options.focusStrip) {
      bay.querySelector<HTMLElement>("[data-strip], [data-bay-toggle]")?.focus({ preventScroll: true });
    }
  };

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    const node = scroller.current;

    if (!node || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;

    const target = event.target instanceof HTMLElement ? event.target : null;

    if (target?.closest(typing) || document.querySelector("[role='dialog']")) return;

    const order = visibleBays(node).map((bay) => bay.dataset.bay ?? "");
    const current = target?.closest<HTMLElement>("[data-bay]")?.dataset.bay ?? active ?? order[0];
    // Arrow keys keep their native scrolling unless the visitor is already moving between strips.
    const arrows = !target || target === document.body || target.hasAttribute("data-strip");

    if (!current) return;

    const step = (delta: number) => {
      const next = order[Math.min(order.length - 1, Math.max(0, order.indexOf(current) + delta))];

      if (next) focusBay(next, { focusStrip: true });
    };

    const moveStrip = (delta: number) => {
      const strips = [
        ...node.querySelectorAll<HTMLElement>(`[data-bay="${current}"] [data-strip]`),
      ].filter((strip) => strip.offsetParent !== null);
      const index = target ? strips.indexOf(target) : -1;
      const next =
        strips[
          index === -1
            ? delta > 0
              ? 0
              : strips.length - 1
            : Math.min(strips.length - 1, Math.max(0, index + delta))
        ];

      next?.focus({ preventScroll: true });
      next?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: motion() });
    };

    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;

    switch (key) {
      case "h":
        step(-1);
        break;
      case "l":
        step(1);
        break;
      case "j":
        moveStrip(1);
        break;
      case "k":
        moveStrip(-1);
        break;
      case "ArrowLeft":
      case "ArrowRight":
      case "ArrowDown":
      case "ArrowUp":
        if (!arrows) return;
        if (key === "ArrowLeft" || key === "ArrowRight") step(key === "ArrowLeft" ? -1 : 1);
        else moveStrip(key === "ArrowUp" ? -1 : 1);
        break;
      case "c":
        toggleCollapsed(current);
        // The focused strip may have just been hidden; hand focus to the bay's toggle.
        requestAnimationFrame(() =>
          node
            .querySelector<HTMLElement>(
              `[data-bay="${current}"] [data-bay-toggle], [data-bay="${current}"] [data-strip]`,
            )
            ?.focus({ preventScroll: true }),
        );
        break;
      case "d":
        toggleDensity();
        break;
      case "?":
        setShortcuts(true);
        break;
      default:
        return;
    }

    event.preventDefault();
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => onKeyDown(event);

    window.addEventListener("keydown", listener);

    return () => window.removeEventListener("keydown", listener);
  }, []);

  return (
    <DeckContext
      value={{
        active,
        density,
        collapsed,
        focusBay,
        toggleCollapsed,
        toggleDensity,
        showShortcuts: () => setShortcuts(true),
      }}
    >
      <div
        data-v4-deck
        data-density={density}
        className="group/deck flex h-dvh flex-col bg-v4-bg font-v4-display text-v4-text v4-linear"
      >
        {bar}
        <main
          ref={scroller}
          onFocus={(event) => {
            const bay = (event.target as HTMLElement).closest<HTMLElement>("[data-bay]")?.dataset.bay;

            if (!bay) return;

            intent.current = bay;
            setActive(bay);
          }}
          className="relative flex min-h-0 flex-1 snap-x snap-mandatory gap-px overflow-x-auto overflow-y-hidden overscroll-x-contain bg-v4-line max-md:[scrollbar-width:none]"
        >
          {children}
          <div aria-hidden className="min-w-0 flex-1 bg-v4-bg" />
        </main>
        {ticker}
      </div>
      <Shortcuts open={shortcuts} onOpenChange={setShortcuts} />
    </DeckContext>
  );
}
