"use client";

import type { MouseEvent, RefObject, SyntheticEvent } from "react";

import { useRouter } from "next/navigation";
import { use, useEffectEvent, useLayoutEffect, useRef, useState } from "react";

import type { Live } from "~/components/corrosion";

import { Corrosion } from "~/components/corrosion";
import { canInk } from "~/components/corrosion-layer";

import type { InkCut } from "./sink";

import { arriveDesign, openDesign, useCutDials } from "./cut-designs";
import { Sink } from "./sink";

const RIP_MS = 160;

const CUT_AT = 0.6;

const RETURN_MS = 400;

const floodEase = cubicBezier(0.42, 0, 1, 1);

const ripEase = cubicBezier(0, 0, 0.58, 1);

const returnEase = cubicBezier(0, 0, 0.58, 1);

const forward = ["nav-forward", "ink"];

/**
 * How the cut from the sheet into a work runs: the design, how long the ink floods the sheet
 * (`floodMs`, or the lead-in for designs without a flood) and how long the morph takes
 * (`morphMs`, which reaches CSS as `--ink-morph`).
 */
export type CutSettings = { design: string; floodMs: number; morphMs: number };

const tear = { design: "tear", floodMs: 420, morphMs: 300 } satisfies CutSettings;

const useCutSettings =
  process.env.NODE_ENV === "development" ? () => useCutDials(tear) : () => tear;

/**
 * The ink cut from the sheet into a work. Spread `handlers` on the host element `root`, and hand
 * `flood` and `cut` to its page through `Sink`. Production runs the tear; under `next dev` the
 * "Transition" DialKit folder swaps the design and its timings (see `useCutDials`).
 *
 * The tear: a plain click on a tile that links to a case study tears its scrap out of the sheet
 * at once. The tile takes `data-cut`, lifts with a shadow and shows its `CutScrap`, whose edge
 * frays into fibres over `RIP_MS` while the sheet shows a torn hole where it lay. The ink floods
 * in from the edges over `floodMs` on an ease-in and fills the hole; at `CUT_AT` of the flood the
 * router pushes with `nav-forward` and `ink`, and the scrap's shared name carries it, tilting,
 * into the masthead over `--ink-morph`. Under reduced motion, or where the sheet has no WebGL 2,
 * it pushes at once with the same types. Pointing at or focusing a tile primes its scrap.
 *
 * Each time the page shows it resets. Reached through `nav-back` and `ink` at `/#{slug}`, it
 * starts flooded, spares that tile and draws the ink back over `RETURN_MS`. Nothing runs between
 * those events.
 */
export function useInkCut(root: RefObject<HTMLElement | null>) {
  const router = useRouter();
  const settings = useCutSettings();
  const [flood] = useState(() => live(0));
  const [spare] = useState(() => live<string | undefined>(undefined));
  const [rip] = useState(() => live(0));
  const [primed, setPrimed] = useState<string>();
  const stop = useRef<(() => void) | undefined>(undefined);
  const busy = useRef(false);

  const arrive = useEffectEvent((element: HTMLElement | null) => {
    for (const tile of element?.querySelectorAll("[data-cut]") ?? []) {
      tile.removeAttribute("data-cut");
    }
    flood.set(0);
    spare.set(undefined);
    rip.set(0);
    busy.current = false;

    const work = /^#([a-z0-9-]+)$/.exec(window.location.hash)?.[1];
    const tile = work ? tileIn(element, work) : undefined;
    const back = arrivingThroughInk();
    if (process.env.NODE_ENV === "development") arriveDesign(settings, element, tile, back);
    if (!work || !tile || !back || reducedMotion() || settings.design !== "tear") return;

    flood.set(1);
    spare.set(tileOf(work));
    stop.current = play(RETURN_MS, (ms) => {
      flood.set(1 - returnEase(ms / RETURN_MS));
      if (ms >= RETURN_MS) spare.set(undefined);
    });
  });

  useLayoutEffect(() => {
    arrive(root.current);

    return () => {
      stop.current?.();
      stop.current = undefined;
    };
  }, [root]);

  const prime = (event: SyntheticEvent<HTMLElement>) => {
    const work = workOf(event.target);
    if (work && work !== primed && settings.design === "tear" && canInk()) setPrimed(work);
  };

  const open = (event: MouseEvent<HTMLElement>) => {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const work = workOf(event.target);
    if (!work) return;

    event.preventDefault();
    if (busy.current) return;

    const push = () => router.push(`/experiences/${work}`, { transitionTypes: forward });
    if (reducedMotion()) {
      push();

      return;
    }

    const element = root.current;
    const tile = tileIn(element, work);
    stop.current?.();

    if (process.env.NODE_ENV === "development" && settings.design !== "tear") {
      busy.current = true;
      stop.current = openDesign(settings, {
        root: element,
        tile,
        point: pointOf(event, tile),
        push,
      });

      return;
    }

    if (!canInk()) {
      push();

      return;
    }

    busy.current = true;
    setPrimed(work);
    if (tile) {
      spare.set(tileOf(work));
      tile.setAttribute("data-cut", "");
    }

    const floodMs = Math.max(settings.floodMs, 1);
    let pushed = false;
    stop.current = play(Math.max(floodMs, RIP_MS), (ms) => {
      flood.set(floodEase(ms / floodMs));
      if (tile) rip.set(ripEase(ms / RIP_MS));
      if (pushed || ms < CUT_AT * floodMs) return;
      pushed = true;
      push();
    });
  };

  return {
    flood,
    cut: { spare, rip, primed } satisfies InkCut,
    handlers: { onClickCapture: open, onPointerOver: prime, onFocus: prime },
  };
}

/**
 * The torn scrap a tile becomes when the ink cut takes it, for the tile whose shared name is
 * `name` (`experience-{slug}`): the tile's paper with a torn margin round it and nothing beyond,
 * fraying as the cut rips it. It mounts, draws and stays hidden once the host primes that work,
 * so its WebGL is ready before the click, and shows, casting a shadow, while an ancestor carries
 * `data-cut`. Render it inside the tile under its contents. Give the tile `data-scrap={name}` so
 * the cut can find it, and lift it above the sheet's ink while it carries `data-cut`.
 */
export function CutScrap(props: { name: string | undefined }) {
  const cut = use(Sink)?.cut;
  if (!cut?.primed || props.name !== scrapName(cut.primed)) return null;

  return (
    <span
      aria-hidden="true"
      data-cut-scrap=""
      className="pointer-events-none invisible absolute -inset-8 -z-20 in-data-cut:visible"
    >
      <span data-cut-keep="" className="absolute inset-8" />
      <Corrosion
        progress={1}
        spare="[data-cut-keep]"
        rip={cut.rip}
        cutout
        className="text-journey-paper"
      />
    </span>
  );
}

function scrapName(work: string) {
  return `experience-${work}`;
}

function tileOf(work: string) {
  return `[data-scrap="${scrapName(work)}"]`;
}

function tileIn(root: HTMLElement | null, work: string) {
  const tile = root?.querySelector(tileOf(work));

  return tile instanceof HTMLElement ? tile : undefined;
}

function workOf(target: EventTarget | null) {
  if (!(target instanceof Element)) return undefined;
  const link = target.closest("a[href]");
  if (!(link instanceof HTMLAnchorElement) || link.hasAttribute("download")) return undefined;
  if (link.origin !== window.location.origin) return undefined;
  if (link.target && link.target !== "_self") return undefined;

  return /^\/experiences\/([a-z0-9-]+)\/?$/.exec(link.pathname)?.[1];
}

function pointOf(event: MouseEvent<HTMLElement>, tile: HTMLElement | undefined) {
  if (event.detail > 0 || !tile) return { x: event.clientX, y: event.clientY };
  const box = tile.getBoundingClientRect();

  return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
}

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function arrivingThroughInk() {
  try {
    return document.documentElement.matches(
      ":active-view-transition-type(nav-back):active-view-transition-type(ink)",
    );
  } catch {
    return false;
  }
}

function live<T>(initial: T) {
  let value = initial;
  const listeners = new Set<(value: T) => void>();

  return {
    get: () => value,
    set: (next: T) => {
      if (Object.is(next, value)) return;
      value = next;
      for (const listener of listeners) listener(next);
    },
    on: (_event: "change", listener: (value: T) => void) => {
      listeners.add(listener);

      return () => {
        listeners.delete(listener);
      };
    },
  } satisfies Live<T> & { set: (next: T) => void };
}

function play(duration: number, frame: (ms: number) => void) {
  const start = performance.now();
  let id = 0;

  const tick = (now: number) => {
    const ms = Math.min(Math.max(now - start, 0), duration);
    frame(ms);
    if (ms < duration) id = requestAnimationFrame(tick);
  };
  id = requestAnimationFrame(tick);

  return () => cancelAnimationFrame(id);
}

function cubicBezier(x1: number, y1: number, x2: number, y2: number) {
  const curve = (a: number, b: number, t: number) =>
    ((1 + 3 * a - 3 * b) * t + (3 * b - 6 * a)) * t * t + 3 * a * t;

  return (x: number) => {
    if (!(x > 0)) return 0;
    if (x >= 1) return 1;
    let low = 0;
    let high = 1;
    let t = x;
    for (let step = 0; step < 24; step++) {
      const at = curve(x1, x2, t);
      if (Math.abs(at - x) < 1e-6) break;
      if (at < x) low = t;
      else high = t;
      t = (low + high) / 2;
    }

    return curve(y1, y2, t);
  };
}
