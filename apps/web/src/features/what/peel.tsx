"use client";

import type { CSSProperties, MouseEvent } from "react";

import { IconArrowUpRight } from "@central-icons-react/round-outlined-radius-2-stroke-1.5/IconArrowUpRight";
import { createContext, use, useEffect, useId, useRef, useState } from "react";

import type { Live } from "~/components/corrosion";

import { cn } from "~/lib/cn";

import type { WhatEntries, WhatEntry } from "./entry";

import { EntryLink } from "./entry";
import { useDisclosure } from "./use-disclosure";

/** A box in the stage's own pixels. */
export type PeelBox = { x: number; y: number; width: number; height: number };

type Size = { width: number; height: number };

type Mask = { url: string; soak: string; tip: number };

const gutter = 32;

const dogEar = 34;

const lifted = 78;

const hitReach = 120;

const tone = (amount: number) =>
  `color-mix(in oklab, var(--color-journey-paper), var(--color-journey-night) ${amount}%)`;

const shade = (amount: number) =>
  `color-mix(in oklab, var(--color-journey-night) ${amount}%, transparent)`;

const lift = `drop-shadow(-0.5px 1px 1px ${shade(18)}) drop-shadow(-4px 7px 9px ${shade(16)}) drop-shadow(-10px 18px 22px ${shade(10)})`;

/**
 * The sheet's top right corner, peeling. At rest it is a dog-ear; pointing at it, or at “What?”,
 * lifts it a little; opening peels it back into a curl until what is printed on the blue under
 * that corner shows. Everything follows one number, `--peel`, from 0 (flat) to 1 (open),
 * registered so it transitions. The fold runs at 45°, `--peel × open` from the corner: the sheet
 * is clipped along it, and the curl is the sheet's back mirrored over it (at 45° the mirror
 * swaps x and y) and cut to a band as wide as the curl, so a small fold is a flat dog-ear and a
 * large one rolls up. The fold is measured from the corner of the sheet's box.
 *
 * The ink has eaten the sheet's edges, so the paper's own corner sits well inside the box. Hand
 * `read` each frame the ink draws at rest: it copies the frame, and once the ink settles it turns
 * it into a mask of what is still paper. The curl and its shadow wear that mask, so the torn edge
 * folds over with the corner; the curl also wears the frame itself, so the ink's halo shows
 * through the back of the paper the way it soaks the front; and the dog-ear is measured from
 * where the paper's corner really is. Until there is a mask the corner lies flat.
 */
export function usePeel(paper: PeelBox | undefined) {
  const disclosure = useDisclosure();
  const [peeking, setPeeking] = useState(false);
  const [byKey, setByKey] = useState(false);
  const [list, setList] = useState<Size | undefined>();
  const [listElement, measure] = useState<HTMLElement | null>(null);
  const [mask, setMask] = useState<Mask | undefined>();
  const copy = useRef<HTMLCanvasElement | null>(null);
  const settle = useRef(0);

  useEffect(
    () => () => {
      window.clearTimeout(settle.current);
      if (!mask) return;
      URL.revokeObjectURL(mask.url);
      URL.revokeObjectURL(mask.soak);
    },
    [mask],
  );

  const read = (source: HTMLCanvasElement, bleed: number) => {
    const scale = source.width / Math.max(source.clientWidth, 1);
    const width = Math.round((source.clientWidth - 2 * bleed) / 2);
    const height = Math.round((source.clientHeight - 2 * bleed) / 2);
    if (width <= 0 || height <= 0) return;

    const target = copy.current ?? document.createElement("canvas");
    copy.current = target;
    target.width = width;
    target.height = height;
    const context = target.getContext("2d", { willReadFrequently: true });
    if (!context) return;
    const inset = bleed * scale;
    context.drawImage(
      source,
      inset,
      inset,
      source.width - 2 * inset,
      source.height - 2 * inset,
      0,
      0,
      width,
      height,
    );

    window.clearTimeout(settle.current);
    settle.current = window.setTimeout(() => {
      void paperOf(context, width, height).then((next) => {
        if (next) setMask(next);
      });
    }, 160);
  };

  useEffect(() => {
    if (!listElement) return;

    const observer = new ResizeObserver(() => {
      const next = { width: listElement.offsetWidth, height: listElement.offsetHeight };
      setList((now) =>
        now && now.width === next.width && now.height === next.height ? now : next,
      );
    });
    observer.observe(listElement);

    return () => observer.disconnect();
  }, [listElement]);

  useEffect(() => {
    if (!disclosure.open || !byKey) return;
    const first = disclosure.panelElement?.querySelector("a");
    const timer = window.setTimeout(() => first?.focus({ preventScroll: true }), 0);

    return () => window.clearTimeout(timer);
  }, [disclosure.open, disclosure.panelElement, byKey]);

  const geometry = paper ? foldFor(paper, list, mask) : undefined;
  const peel = !geometry ? 0 : disclosure.open ? 1 : peeking ? geometry.peek : geometry.rest;

  return {
    ...disclosure,
    trigger: {
      ...disclosure.trigger,
      onClick: (event: MouseEvent<HTMLButtonElement>) => {
        setByKey(event.detail === 0);
        disclosure.trigger.onClick();
      },
    },
    geometry,
    mask,
    measure,
    read,
    setPeeking,
    root: {
      "data-peel": disclosure.open ? "open" : "closed",
      style: { "--peel": peel } satisfies CSSProperties,
      className:
        "[transition-property:--peel] duration-280 ease-out-cubic data-[peel=open]:duration-640 data-[peel=open]:ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:duration-0 motion-reduce:data-[peel=open]:duration-0",
    },
    paperClip: geometry?.paperClip,
  };
}

/**
 * What lies under the corner: the toybox and the other pages, in white on the blue, set in from
 * the sheet's top right corner. It shows, and joins the tab order, only while the corner is
 * open, so the dog-ear never shows a stray word; opening from the keyboard moves focus to its
 * first link.
 */
export function PeelList(props: {
  open: boolean;
  id: string;
  close: (restore: boolean) => void;
  attach: (element: HTMLElement | null) => void;
  measure: (element: HTMLElement | null) => void;
  paper: PeelBox | undefined;
  stage: Size | undefined;
  entries: WhatEntries;
}) {
  const { open, id, close, attach, measure, paper, stage, entries } = props;
  const place =
    paper && stage
      ? { top: paper.y + gutter, right: stage.width - paper.x - paper.width + gutter }
      : { top: 0, right: 0 };

  return (
    <nav
      ref={attach}
      id={id}
      aria-label="More in the book"
      inert={!open}
      className="absolute font-journey-sans text-journey-ink"
      style={place}
    >
      <div
        ref={measure}
        className={cn(
          "flex w-max flex-col gap-6 text-left opacity-0 transition-opacity duration-100 ease-out motion-reduce:transition-none",
          open && "opacity-100 delay-150 duration-200",
        )}
      >
        <Group title="Toybox" entries={entries.toybox} onPick={() => close(false)} />
        <Group title="Pages" entries={entries.pages} onPick={() => close(false)} />
      </div>
    </nav>
  );
}

/**
 * The shadow the lifted corner throws on the blue just past the fold, only where there was paper
 * to lift. It lies under the sheet, which hides the part of it that would fall on the paper, and
 * fades with the curl while the ink floods.
 */
export function PeelShadow(props: {
  peel: ReturnType<typeof usePeel>;
  paper: PeelBox | undefined;
  fade: Live<number>;
}) {
  const { geometry, mask } = props.peel;
  const { paper } = props;
  const faded = useFade(props.fade, geometry !== undefined && paper !== undefined);
  if (!geometry || !paper) return null;

  return (
    <span
      ref={faded}
      aria-hidden="true"
      className="pointer-events-none absolute"
      style={{
        left: paper.x,
        top: paper.y,
        width: paper.width,
        height: paper.height,
        backgroundImage: geometry.shadow,
        ...masked(mask?.url),
      }}
    />
  );
}

/**
 * The curl: the back of the sheet, mirrored over the fold, cut to the curl's width and to what
 * the ink left of the paper, shaded like a roll, with a soft shadow on the paper below. It fades while `fade` (the ink flooding
 * the sheet) rises, so a cut into a work never leaves a paper corner floating on the ink. The
 * corner it starts from is a pointer-only button, a triangle reaching a little past the dog-ear
 * (half as far on touch screens, so it doesn't swallow taps meant for the sheet), that lifts the
 * corner while pointed at and opens the peel when pressed; keyboards and screen
 * readers use `WhatButton`.
 */
export function PeelFlap(props: {
  peel: ReturnType<typeof usePeel>;
  paper: PeelBox | undefined;
  fade: Live<number>;
}) {
  const { geometry, mask } = props.peel;
  const { paper } = props;
  const wrapper = useFade(props.fade, geometry !== undefined && paper !== undefined);
  if (!geometry || !paper) return null;

  return (
    <>
      <div
        ref={wrapper}
        aria-hidden="true"
        className="pointer-events-none absolute"
        style={{
          left: paper.x,
          top: paper.y,
          width: paper.width,
          height: paper.height,
          filter: lift,
        }}
      >
        <div
          className="absolute inset-0 origin-top-left bg-journey-paper"
          style={{
            transform: geometry.flapTransform,
            clipPath: geometry.flapClip,
            backgroundImage: mask ? `url(${mask.soak}), ${geometry.flapShade}` : geometry.flapShade,
            backgroundSize: "100% 100%",
            backgroundRepeat: "no-repeat",
            ...masked(mask?.url),
          }}
        />
      </div>
      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        onClick={props.peel.trigger.onClick}
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") props.peel.setPeeking(true);
        }}
        onPointerLeave={() => props.peel.setPeeking(false)}
        className={cn(
          "absolute size-(--hit) -translate-x-full cursor-pointer [clip-path:polygon(0_0,100%_0,100%_100%)] pointer-coarse:size-(--hit-touch)",
          props.peel.open && "hidden",
        )}
        style={
          {
            left: paper.x + paper.width,
            top: paper.y,
            "--hit": `${geometry.hit}px`,
            "--hit-touch": `${geometry.hitTouch}px`,
          } satisfies CSSProperties
        }
      />
    </>
  );
}

/** The peel, for `WhatButton` inside the sheet. */
export const Peel = createContext<ReturnType<typeof usePeel> | undefined>(undefined);

/**
 * The button that peels the corner, and the one a keyboard or screen reader reaches: a quiet chip
 * under the lede whose arrow points at the corner, and turns back once it is open. Pointing at
 * it lifts the corner a little, as the corner itself does.
 */
export function WhatButton() {
  const peel = use(Peel);
  if (!peel) return null;

  return (
    <button
      {...peel.trigger}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") peel.setPeeking(true);
      }}
      onPointerLeave={() => peel.setPeeking(false)}
      onFocus={(event) => {
        if (event.currentTarget.matches(":focus-visible")) peel.setPeeking(true);
      }}
      onBlur={() => peel.setPeeking(false)}
      className="group/what inline-flex h-8 items-center gap-1.5 rounded-full bg-journey-text/5 pr-2.5 pl-3 text-[0.875rem]/5 font-medium text-journey-text/75 transition-colors duration-150 ease-out-cubic hover:bg-journey-text/9 hover:text-journey-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chapter-type aria-expanded:bg-journey-text/9 aria-expanded:text-journey-text"
    >
      <span aria-hidden="true">👀</span>
      <span>There&rsquo;s more under the corner</span>
      <IconArrowUpRight
        ariaHidden
        mode="raw"
        size="1em"
        className="shrink-0 opacity-60 transition-transform duration-200 ease-out-cubic group-hover/what:translate-x-px group-hover/what:-translate-y-px group-aria-expanded/what:rotate-180 motion-reduce:transition-none"
      />
    </button>
  );
}

function Group(props: { title: string; entries: readonly WhatEntry[]; onPick: () => void }) {
  const id = useId();
  if (props.entries.length === 0) return null;

  return (
    <section aria-labelledby={id} className="flex flex-col gap-1.5">
      <h2 id={id} className="font-chapter-mono text-[0.75rem]/4 tracking-[0.04em] text-white/70">
        {props.title}
      </h2>
      <ul className="flex flex-col">
        {props.entries.map((entry) => (
          <li key={entry.href}>
            <EntryLink
              entry={entry}
              onClick={props.onPick}
              className="group/row flex items-baseline gap-2.5 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-journey-ink"
            >
              <span className="w-5 shrink-0 font-chapter-mono text-[0.75rem]/7 text-white/60 tabular-nums">
                {entry.number}
              </span>
              <span className="text-[1rem]/7 font-medium tracking-[-0.01em] decoration-white/50 underline-offset-3 group-hover/row:underline">
                {entry.title}
              </span>
            </EntryLink>
          </li>
        ))}
      </ul>
    </section>
  );
}

function useFade(fade: Live<number>, ready: boolean) {
  const element = useRef<HTMLDivElement & HTMLSpanElement>(null);

  useEffect(() => {
    const apply = (value: number) => {
      element.current?.style.setProperty("opacity", String(Math.max(0, 1 - value * 4)));
    };
    apply(fade.get());

    return fade.on("change", apply);
  }, [fade, ready]);

  return element;
}

function masked(url: string | undefined) {
  return url
    ? ({
        maskImage: `url(${url})`,
        maskSize: "100% 100%",
        maskRepeat: "no-repeat",
      } satisfies CSSProperties)
    : {};
}

async function paperOf(context: CanvasRenderingContext2D, width: number, height: number) {
  const ink = context.getImageData(0, 0, width, height).data;
  const paper = new ImageData(width, height);
  let tip = Number.POSITIVE_INFINITY;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const at = (y * width + x) * 4;
      const left = 1 - Math.min(1, Math.max(0, ((ink[at + 3] ?? 0) / 255 - 0.35) / 0.3));
      paper.data[at + 3] = Math.round(left * 255);
      if (left > 0.5) tip = Math.min(tip, width - x + y);
    }
  }

  const out = document.createElement("canvas");
  out.width = width;
  out.height = height;
  out.getContext("2d")?.putImageData(paper, 0, 0);
  const [cut, soak] = await Promise.all([blobOf(out), blobOf(context.canvas)]);
  if (!cut || !soak || !Number.isFinite(tip)) return undefined;

  return {
    url: URL.createObjectURL(cut),
    soak: URL.createObjectURL(soak),
    tip: tip * Math.SQRT2,
  } satisfies Mask;
}

function blobOf(canvas: HTMLCanvasElement) {
  return new Promise<Blob | null>((resolve) => canvas.toBlob(resolve));
}

function foldFor(paper: PeelBox, list: Size | undefined, mask: Mask | undefined) {
  const { width: w, height: h } = paper;
  const tip = mask?.tip ?? 0;
  const reach = list ? (list.width + list.height + 2 * gutter) / Math.SQRT2 + 12 : 360;
  const open = Math.min(Math.max(reach, tip + 160), (w + h) / Math.SQRT2 - 40);
  const curl = Math.round(Math.min(Math.max(Math.min(w, h) * 0.1, 48), 88));
  const big = 4 * (w + h);
  const at = (back: number) =>
    `calc(var(--peel) * ${round(open)}px${back ? ` - ${round(back)}px` : ""})`;
  const q = `var(--peel) * ${round(open * Math.SQRT2)}px`;
  const fold = (offset: number, y: number) => `calc(${round(w + y + offset)}px - ${q}) ${y}px`;
  const band = round(curl * Math.SQRT2);

  return {
    paperClip: `polygon(${fold(0, -big)}, ${fold(0, big)}, ${-3 * big}px ${big}px, ${-3 * big}px ${-big}px)`,
    flapClip: `polygon(${fold(0, -big)}, ${fold(0, big)}, ${fold(band, big)}, ${fold(band, -big)})`,
    flapTransform: `translate(calc(${w}px - ${q}), calc(${q} - ${w}px)) matrix(0, 1, 1, 0, 0, 0)`,
    flapShade: `linear-gradient(225deg, ${tone(13)} ${at(curl)}, ${tone(6)} ${at(curl * 0.8)}, color-mix(in oklab, var(--color-journey-paper), var(--color-journey-ink) 55%) ${at(curl * 0.58)}, var(--color-journey-paper) ${at(curl * 0.42)}, ${tone(4)} ${at(curl * 0.22)}, ${tone(11)} ${at(curl * 0.07)}, ${tone(19)} ${at(0)})`,
    shadow: `linear-gradient(225deg, transparent ${at(48)}, ${shade(5)} ${at(26)}, ${shade(12)} ${at(10)}, ${shade(18)} ${at(0)})`,
    rest: mask ? (tip + dogEar) / open : 0,
    peek: mask ? (tip + lifted) / open : 0,
    hit: Math.round((tip + hitReach) * Math.SQRT2),
    hitTouch: Math.round((tip + hitReach / 2) * Math.SQRT2),
  };
}

function round(value: number) {
  return Math.round(value * 10) / 10;
}
