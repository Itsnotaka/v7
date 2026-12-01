"use client";

import type { MouseEvent, SyntheticEvent } from "react";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

import type { Live } from "./corrosion";

import { Corrosion } from "./corrosion";
import { canInk } from "./corrosion-layer";

const FLOOD_MS = 420;

const RIP_MS = 160;

const CUT_AT = 0.6;

const RETURN_MS = 400;

const floodEase = cubicBezier(0.42, 0, 1, 1);

const ripEase = cubicBezier(0, 0, 0.58, 1);

const returnEase = cubicBezier(0, 0, 0.58, 1);

const forward = ["nav-forward", "ink"];

export type InkCut = {
  spare: Live<string | undefined>;
  rip: Live<number>;
  primed: string | undefined;
};

export function useInkCut() {
  const router = useRouter();
  const [flood] = useState(() => live(0));
  const [spare] = useState(() => live<string | undefined>(undefined));
  const [rip] = useState(() => live(0));
  const [primed, setPrimed] = useState<string>();
  const stop = useRef<(() => void) | undefined>(undefined);
  const busy = useRef(false);

  const arrive = (sheet: HTMLElement) => {
    for (const tile of sheet.querySelectorAll("[data-cut]")) tile.removeAttribute("data-cut");
    flood.set(0);
    spare.set(undefined);
    rip.set(0);
    busy.current = false;

    const work = /^#([a-z0-9-]+)$/.exec(window.location.hash)?.[1];
    if (work && tileIn(sheet, work) && arrivingThroughInk() && !reducedMotion()) {
      flood.set(1);
      spare.set(tileOf(work));
      stop.current = play(RETURN_MS, (ms) => {
        flood.set(1 - returnEase(ms / RETURN_MS));
        if (ms >= RETURN_MS) spare.set(undefined);
      });
    }

    return () => {
      stop.current?.();
      stop.current = undefined;
    };
  };

  const prime = (event: SyntheticEvent<HTMLElement>) => {
    const work = workOf(event.target);
    if (work && work !== primed && canInk()) setPrimed(work);
  };

  const open = (event: MouseEvent<HTMLElement>) => {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const work = workOf(event.target);
    if (!work) return;

    event.preventDefault();
    if (busy.current) return;

    const push = () => router.push(`/work/${work}`, { transitionTypes: forward });
    if (reducedMotion() || !canInk()) {
      push();

      return;
    }

    busy.current = true;
    setPrimed(work);
    const tile = tileIn(event.currentTarget, work);
    if (tile) {
      spare.set(tileOf(work));
      tile.setAttribute("data-cut", "");
    }

    let pushed = false;
    stop.current?.();
    stop.current = play(Math.max(FLOOD_MS, RIP_MS), (ms) => {
      flood.set(floodEase(ms / FLOOD_MS));
      if (tile) rip.set(ripEase(ms / RIP_MS));
      if (pushed || ms < CUT_AT * FLOOD_MS) return;
      pushed = true;
      push();
    });
  };

  return {
    flood,
    cut: { spare, rip, primed } satisfies InkCut,
    arrive,
    handlers: { onClickCapture: open, onPointerOver: prime, onFocus: prime },
  };
}

export function CutScrap(props: { cut: InkCut; work: string }) {
  if (props.cut.primed !== props.work) return null;

  return (
    <span
      aria-hidden="true"
      className="pointer-events-none invisible absolute -inset-8 -z-20 transition-[filter] duration-160 ease-out-gentle in-data-cut:visible in-data-cut:drop-shadow-scrap"
    >
      <span data-cut-keep="" className="absolute inset-8" />
      <Corrosion
        progress={1}
        spare="[data-cut-keep]"
        rip={props.cut.rip}
        cutout
        className="text-paper"
      />
    </span>
  );
}

function tileOf(work: string) {
  return `[data-scrap="work-${work}"]`;
}

function tileIn(sheet: HTMLElement, work: string) {
  const tile = sheet.querySelector(tileOf(work));

  return tile instanceof HTMLElement ? tile : undefined;
}

function workOf(target: EventTarget | null) {
  if (!(target instanceof Element)) return undefined;
  const link = target.closest("a[href]");
  if (!(link instanceof HTMLAnchorElement) || link.hasAttribute("download")) return undefined;
  if (link.origin !== window.location.origin) return undefined;
  if (link.target && link.target !== "_self") return undefined;

  return /^\/work\/([a-z0-9-]+)\/?$/.exec(link.pathname)?.[1];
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
