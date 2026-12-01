"use client";

import type { CentralIconBaseProps } from "@central-icons-react/round-outlined-radius-2-stroke-1.5/CentralIconBase";
import type { ComponentType, CSSProperties, MouseEvent, PointerEvent } from "react";

import { IconArrowUpRight } from "@central-icons-react/round-outlined-radius-2-stroke-1.5/IconArrowUpRight";
import { IconCamera1 } from "@central-icons-react/round-outlined-radius-2-stroke-1.5/IconCamera1";
import { IconPencilLine } from "@central-icons-react/round-outlined-radius-2-stroke-1.5/IconPencilLine";
import { IconPuzzle } from "@central-icons-react/round-outlined-radius-2-stroke-1.5/IconPuzzle";
import { IconUser } from "@central-icons-react/round-outlined-radius-2-stroke-1.5/IconUser";
import Link from "next/link";
import { useId, useRef, useState } from "react";
import { flushSync } from "react-dom";

import type { Mark } from "~/features/stage/signature-wall";
import type { Signature } from "~/features/stage/signatures";

import { GlassButton } from "~/components/ui/liquid-glass/glass-button";
import { GlassLayer } from "~/components/ui/liquid-glass/glass-layer";
import { SignatureWall } from "~/features/stage/signature-wall";
import { cn } from "~/lib/cn";

import type { Live } from "./corrosion";
import type { PaperMask } from "./paper-mask";
import type { WhatEntries, WhatEntry } from "./what-entries";

import { usePaperMask } from "./paper-mask";

export type PeelBox = { x: number; y: number; width: number; height: number };

export type HeroEdge = readonly [right: number, top: number];

type Size = { width: number; height: number };

type Peel = ReturnType<typeof usePeel>;

const gutter = 32;

const dogEar = 34;

const lifted = 78;

const hitReach = 120;

const heroGap = 12;

const underShadow = 48;

const wallReach = 400;

const sheetTypes = ["nav-forward", "sheet"];

const tone = (amount: number) =>
  `color-mix(in oklab, var(--color-paper), var(--color-night) ${amount}%)`;

const shade = (amount: number) => `color-mix(in oklab, var(--color-night) ${amount}%, transparent)`;

const lift = `drop-shadow(-1px 2px 2px ${shade(20)}) drop-shadow(-8px 14px 16px ${shade(16)})`;

const flapShade = `linear-gradient(to bottom, ${tone(19)}, ${tone(11)} 7%, ${tone(4)} 22%, var(--color-paper) 42%, color-mix(in oklab, var(--color-paper), var(--color-ink) 55%) 58%, ${tone(6)} 80%, ${tone(13)})`;

const underShade = `linear-gradient(to bottom, transparent, ${shade(5)} 46%, ${shade(12)} 79%, ${shade(18)})`;

// WARNING: every part on this timing may only translate linearly with the fold, or nested parts stop cancelling their parent mid-flight.
const glide =
  "absolute top-0 left-0 origin-top-left transition-transform duration-280 will-change-transform group-data-[peel=open]/peel:duration-640 group-data-[peel=open]/peel:ease-open motion-reduce:transition-none";

export function usePeel(paper: PeelBox | undefined, hero: readonly HeroEdge[] | undefined) {
  const disclosure = useDisclosure();
  const [peeking, setPeeking] = useState(false);
  const [list, setList] = useState<Size>();
  const { mask, read, attach } = usePaperMask();

  const measureList = (element: HTMLElement | null) => {
    if (!element) return;
    const observer = new ResizeObserver(() => {
      const next = { width: element.offsetWidth, height: element.offsetHeight };
      setList((now) =>
        now && now.width === next.width && now.height === next.height ? now : next,
      );
    });
    observer.observe(element);

    return () => observer.disconnect();
  };

  const geometry = paper ? foldFor(paper, list, mask, hero ?? []) : undefined;
  const fold = !geometry
    ? 0
    : disclosure.open
      ? geometry.open
      : peeking
        ? geometry.peek
        : geometry.rest;

  return {
    ...disclosure,
    geometry,
    fold,
    mask,
    measureList,
    read,
    setPeeking,
    attach,
    root: { "data-peel": disclosure.open ? "open" : "closed", className: "group/peel" },
    covered: disclosure.open && !!geometry?.covers,
  };
}

export function PeelUnder(props: {
  peel: Peel;
  paper: PeelBox | undefined;
  signatures: Signature[];
  wall: readonly Mark[] | undefined;
}) {
  const { geometry, fold } = props.peel;
  const { paper } = props;
  if (!geometry || !paper) return null;
  const { span, under } = geometry;
  const left = paper.x + paper.width - under.width;
  const marks = props.wall
    ?.filter(
      (mark) =>
        mark.x > left - wallReach &&
        mark.x < left + under.width &&
        mark.y > paper.y - wallReach &&
        mark.y < paper.y + under.height,
    )
    .map((mark) => ({ ...mark, x: mark.x - left, y: mark.y - paper.y }));

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute overflow-clip"
      style={{ left: paper.x, top: paper.y, width: paper.width, height: paper.height }}
    >
      <div
        className={cn(glide, "overflow-clip")}
        style={{
          left: paper.width,
          width: 2 * span,
          height: span,
          transform: `rotate(45deg) translate(${-span}px, ${round(fold - span + 0.5)}px)`,
        }}
      >
        <div
          className={cn(glide, "pointer-events-auto overflow-clip bg-stage")}
          style={{
            width: under.width,
            height: under.height,
            transform: `translate(${span}px, ${round(span - fold - 0.5)}px) rotate(-45deg) translate(${-under.width}px, 0)`,
          }}
        >
          <SignatureWall signatures={props.signatures} marks={marks} />
        </div>
      </div>
    </div>
  );
}

export function PeelList(props: {
  peel: Peel;
  paper: PeelBox | undefined;
  stage: Size | undefined;
  entries: WhatEntries;
}) {
  const { peel, paper, stage } = props;
  const { attachPanel, measureList } = peel;
  const first = props.entries.toybox[0] ?? props.entries.pages[0];
  const [lit, setLit] = useState(first?.href);
  const [fading, setFading] = useState<WhatEntry["href"]>();
  const light = (href: WhatEntry["href"]) => {
    if (href === lit) return;
    setFading(lit);
    setLit(href);
  };
  const faded = (href: WhatEntry["href"]) => setFading((now) => (now === href ? undefined : now));
  const place =
    paper && stage
      ? { top: paper.y + gutter, right: stage.width - paper.x - paper.width + gutter }
      : { top: 0, right: 0 };

  return (
    <nav
      ref={attachPanel}
      id={peel.id}
      aria-label="More pages"
      inert={!peel.open}
      className="absolute text-ink"
      style={place}
    >
      <div
        ref={measureList}
        className={cn(
          "flex w-max flex-col gap-6 text-left opacity-0 transition-opacity duration-100 ease-out motion-reduce:transition-none",
          peel.open && "opacity-100 delay-150 duration-200",
        )}
      >
        <Group
          title="Toybox"
          icon={IconPuzzle}
          entries={props.entries.toybox}
          lit={lit}
          fading={fading}
          onLight={light}
          onFaded={faded}
          onPick={peel.close}
        />
        <Group
          title="Pages"
          entries={props.entries.pages}
          lit={lit}
          fading={fading}
          onLight={light}
          onFaded={faded}
          onPick={peel.close}
        />
      </div>
    </nav>
  );
}

export function PeelShadow(props: { peel: Peel; paper: PeelBox | undefined; fade: Live<number> }) {
  const { geometry, fold, mask } = props.peel;
  const { paper } = props;
  if (!geometry || !paper) return null;

  return (
    <span
      ref={fadeWith(props.fade)}
      aria-hidden="true"
      className="pointer-events-none absolute overflow-clip"
      style={{
        left: paper.x,
        top: paper.y,
        width: paper.width,
        height: paper.height,
        ...masked(mask?.url),
      }}
    >
      <span
        className={glide}
        style={{
          left: paper.width,
          width: 2 * geometry.span,
          height: underShadow,
          backgroundImage: underShade,
          transform: `rotate(45deg) translate(${-geometry.span}px, ${round(fold - underShadow)}px)`,
        }}
      />
    </span>
  );
}

export function PeelFlap(props: { peel: Peel; paper: PeelBox | undefined; fade: Live<number> }) {
  const { geometry, fold, mask } = props.peel;
  const { paper, peel } = props;
  if (!geometry || !paper) return null;
  const { span, curl } = geometry;

  return (
    <>
      <div
        ref={fadeWith(props.fade)}
        aria-hidden="true"
        className={cn("pointer-events-none absolute", !mask && "invisible")}
        style={{ left: paper.x + paper.width, top: paper.y, filter: lift }}
      >
        <div
          className={cn(glide, "overflow-clip")}
          style={{
            width: 2 * span,
            height: curl,
            transform: `rotate(45deg) translate(${-span}px, ${fold}px)`,
          }}
        >
          <div
            className={cn(glide, "bg-paper")}
            style={{
              width: paper.width,
              height: paper.height,
              transform: `translate(${span}px, ${fold}px) rotate(-45deg) translate(0, ${-paper.width}px) matrix(0, 1, 1, 0, 0, 0)`,
              ...masked(mask?.url),
            }}
          >
            <div
              className={cn(glide, peel.open && "pointer-events-auto cursor-nesw-resize")}
              style={{
                width: 2 * span,
                height: curl,
                backgroundImage: flapShade,
                transform: `matrix(0, 1, 1, 0, 0, 0) translate(0, ${paper.width}px) rotate(45deg) translate(${-span}px, ${-fold}px)`,
              }}
            />
          </div>
        </div>
      </div>
      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        onClick={peel.toggle}
        onPointerEnter={(event) => peekWithMouse(peel, event)}
        onPointerLeave={() => peel.setPeeking(false)}
        className={cn(
          "absolute size-(--hit) -translate-x-full cursor-nesw-resize [clip-path:polygon(0_0,100%_0,100%_100%)] pointer-coarse:size-(--hit-touch)",
          peel.open && "hidden",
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

type Glyph = ComponentType<CentralIconBaseProps>;

const glyphs: Partial<Record<string, Glyph>> = {
  "/photos": IconCamera1,
  "/writing": IconPencilLine,
  "/about": IconUser,
};

const corner: readonly Glyph[] = [IconCamera1, IconPencilLine, IconUser, IconPuzzle];

export function WhatButton(props: { peel: Peel }) {
  const { peel } = props;
  const { attachTrigger } = peel;

  return (
    <GlassButton asChild material="tinted">
      <button
        ref={attachTrigger}
        type="button"
        aria-expanded={peel.open}
        aria-controls={peel.id}
        onClick={peel.toggle}
        onPointerEnter={(event) => peekWithMouse(peel, event)}
        onPointerLeave={() => peel.setPeeking(false)}
        onFocus={(event) => {
          if (event.currentTarget.matches(":focus-visible")) peel.setPeeking(true);
        }}
        onBlur={() => peel.setPeeking(false)}
        className="group/what bg-stage text-ui text-ink focus-ring-2 outline-type"
      >
        <span className="sr-only">Photographs, writing, about and the toybox</span>
        {corner.map((Glyph, index) => (
          <Glyph
            key={index}
            ariaHidden
            mode="raw"
            size="1.125em"
            style={{ transitionDelay: `${index * 30}ms` }}
            className="shrink-0 transition-transform duration-200 group-hover/what:-translate-y-px motion-reduce:transition-none"
          />
        ))}
        <IconArrowUpRight
          ariaHidden
          mode="raw"
          size="1em"
          className="shrink-0 opacity-60 transition-transform duration-200 *:stroke-2 *:[vector-effect:non-scaling-stroke] group-hover/what:translate-x-px group-hover/what:-translate-y-px group-aria-expanded/what:rotate-180 motion-reduce:transition-none"
        />
      </button>
    </GlassButton>
  );
}

function Group(props: {
  title: string;
  icon?: Glyph;
  entries: readonly WhatEntry[];
  lit: WhatEntry["href"] | undefined;
  fading: WhatEntry["href"] | undefined;
  onLight: (href: WhatEntry["href"]) => void;
  onFaded: (href: WhatEntry["href"]) => void;
  onPick: () => void;
}) {
  const id = useId();
  if (props.entries.length === 0) return null;

  return (
    <section aria-labelledby={id} className="flex flex-col gap-1.5">
      <h2 id={id} className="flex items-center gap-1.5 px-3 font-mono text-kicker text-ink/90">
        {props.icon ? (
          <props.icon ariaHidden mode="raw" size="1.125em" className="shrink-0" />
        ) : null}
        {props.title}
      </h2>
      <ul className="flex flex-col">
        {props.entries.map((entry) => (
          <li key={entry.href}>
            <Link
              href={entry.href}
              prefetch
              transitionTypes={sheetTypes}
              onClick={props.onPick}
              onPointerEnter={() => props.onLight(entry.href)}
              onFocus={() => props.onLight(entry.href)}
              onTransitionEnd={(event) => {
                if (event.target instanceof HTMLCanvasElement && props.lit !== entry.href)
                  props.onFaded(entry.href);
              }}
              data-glass-host=""
              data-lit={props.lit === entry.href ? "" : undefined}
              className="flex items-center gap-1.5 rounded-full px-3 py-1 focus-ring-2 outline-ink [&>canvas]:opacity-0 [&>canvas]:transition-opacity [&>canvas]:duration-200 [&>canvas]:ease-out-gentle data-lit:[&>canvas]:opacity-100 motion-reduce:[&>canvas]:transition-none data-lit:[&>canvas]:starting:opacity-0"
            >
              {props.lit === entry.href || props.fading === entry.href ? (
                <GlassLayer tint={0.12} pull={false} />
              ) : null}
              <RowGlyph href={entry.href} />
              <span className="text-body font-medium">{entry.title}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function RowGlyph(props: { href: string }) {
  const Glyph = glyphs[props.href];
  if (!Glyph) return null;

  return <Glyph ariaHidden mode="raw" size="1.125em" className="shrink-0 opacity-80" />;
}

function peekWithMouse(peel: Peel, event: PointerEvent) {
  if (event.pointerType === "mouse") peel.setPeeking(true);
}

function fadeWith(fade: Live<number>) {
  return (element: HTMLElement | null) => {
    if (!element) return;
    const apply = (value: number) => {
      element.style.opacity = String(Math.max(0, 1 - value * 4));
    };
    apply(fade.get());

    return fade.on("change", apply);
  };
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

function foldFor(
  paper: PeelBox,
  list: Size | undefined,
  mask: PaperMask | undefined,
  hero: readonly HeroEdge[],
) {
  const { width: w, height: h } = paper;
  const tip = mask?.tip ?? 0;
  const reach = list ? (list.width + list.height + 2 * gutter) / Math.SQRT2 + 12 : 360;
  const open = Math.max(Math.min(Math.max(reach, tip + 160), (w + h) / Math.SQRT2 - 40), 0);
  const curl = Math.round(Math.min(Math.max(Math.min(w, h) * 0.1, 48), 88));
  const band = curl * Math.SQRT2;
  const edge = tip / Math.SQRT2;
  let safe = Number.POSITIVE_INFINITY;
  for (const [right, top] of hero) {
    const flap = Math.max(Math.max(w - right, top) + edge, w - band - right + top);
    safe = Math.min(safe, flap, w - right + top);
  }
  const settle = (reach: number) =>
    round(Math.min(reach, Math.max((safe - heroGap) / Math.SQRT2, 0)));
  const side = Math.ceil(open * Math.SQRT2) + 2;

  return {
    open: round(open),
    curl,
    span: Math.ceil(open) + 2,
    under: { width: Math.min(side, w), height: Math.min(side, h) },
    rest: mask ? settle(tip + dogEar) : 0,
    peek: mask ? settle(tip + lifted) : 0,
    covers: open * Math.SQRT2 >= safe,
    hit: Math.round((tip + hitReach) * Math.SQRT2),
    hitTouch: Math.round((tip + hitReach / 2) * Math.SQRT2),
  };
}

function round(value: number) {
  return Math.round(value * 10) / 10;
}

function useDisclosure() {
  const [open, setOpen] = useState(false);
  const id = useId();
  const trigger = useRef<HTMLElement>(null);
  const panel = useRef<HTMLElement>(null);

  const toggle = (event: MouseEvent<HTMLElement>) => {
    const opening = !open;
    setOpen(opening);
    if (!opening || event.detail !== 0) return;
    window.setTimeout(() => panel.current?.querySelector("a")?.focus({ preventScroll: true }), 0);
  };

  const attachTrigger = (element: HTMLElement | null) => {
    trigger.current = element;
  };

  const attachPanel = (element: HTMLElement | null) => {
    panel.current = element;
    if (!element || !open) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      flushSync(() => setOpen(false));
      trigger.current?.focus({ preventScroll: true });
    };
    const onPress = (event: globalThis.PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (element.contains(target) || trigger.current?.contains(target)) return;
      setOpen(false);
    };

    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPress);

    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPress);
    };
  };

  return { open, id, toggle, close: () => setOpen(false), attachTrigger, attachPanel };
}
