"use client";

import type { Route } from "next";
import type { CSSProperties, MouseEvent, PointerEvent, ReactNode } from "react";

import { IconBrowserTabs } from "@central-icons-react/round-outlined-radius-2-stroke-1.5/IconBrowserTabs";
import { IconCode } from "@central-icons-react/round-outlined-radius-2-stroke-1.5/IconCode";
import { IconCursorClick } from "@central-icons-react/round-outlined-radius-2-stroke-1.5/IconCursorClick";
import { nyte } from "@workspace/data/nyte";
import Link from "next/link";
import {
  ViewTransition,
  use,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { flushSync } from "react-dom";

import type { Signature } from "~/lib/signature-wall";

import { Corrosion } from "~/components/corrosion";
import { Keyword } from "~/features/pills/keyword";
import { isHoverPointer } from "~/features/pills/linked-hover";
import { WhatButton } from "~/features/what/peel";
import { cn } from "~/lib/cn";

import type { Brand } from "./foil";

import { Foil, FoilMark, FoilSettings, FoilText } from "./foil";
import { CutScrap } from "./ink-cut";
import { compAi, cursor, firetiger, nyte as nyteArt, partykit } from "./logo-artwork";
import { SignatureWall } from "./signature-wall";
import { Sink } from "./sink";

type Page = "hero" | "spread";

type Direction = "forward" | "back" | "still";

type Cell = { left: number; top: number; size: number };

type Fold = "comp-ai" | "firetiger" | "partykit";

type TileId = "nyte" | Fold;

const WIDE = 1024;

const TOTAL = 600;

const EASE = "cubic-bezier(0.65, 0, 0.35, 1)";

const HOVER_GROW = 1.24;

const enter = 0.15;

const leave = 0.85;

/**
 * The home hero as a Swiss modular grid on warm light paper: six columns, a header row, then three
 * rows that share the remaining height, with the four work tiles in a bottom flex-row that subtly
 * widens the hovered tile. With `book`, scrolling past the hero turns it into pages 2–3 on the
 * dark cinema stage on the same grid: three tiles fold into the contents rows on the right-hand
 * page, then the Nyte tile grows into the chapter plate on the left (see "T — Transition spec" in
 * Paper). Visitors' signatures sit behind it as an even wall at a tenth of the ink, one wall for
 * both pages. Without `book` it is the static hero the journey shows as a card.
 */
export function GridHero(props: { signatures?: Signature[]; className?: string; book?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const main = useRef<HTMLElement>(null);
  const [page, setPage] = useState<Page>("hero");
  const [direction, setDirection] = useState<Direction>("still");
  const [wide, setWide] = useState(false);
  const [cells, setCells] = useState<Partial<Record<Fold, Cell>>>({});
  const [hovered, setHovered] = useState<TileId | null>(null);
  const reducedMotion = useReducedMotion();
  const turn = useRef(0);
  const book = props.book === true;
  const sink = use(Sink);
  const flat = sink !== undefined;

  const spread = book && wide && page === "spread";
  const hero = !spread;

  const go = useEffectEvent((next: Page, animate: boolean) => {
    const stage = main.current;
    if (!stage || next === page) return;

    const moving = [...stage.querySelectorAll<HTMLElement>("[data-flip]")];
    const first = moving.map((element) => element.getBoundingClientRect());
    const still = !animate || matchMedia("(prefers-reduced-motion: reduce)").matches;
    const towards: Direction = still ? "still" : next === "spread" ? "forward" : "back";

    for (const element of moving) {
      for (const animation of element.getAnimations()) {
        if (!(animation instanceof CSSTransition)) animation.cancel();
      }
    }

    flushSync(() => {
      setHovered(null);
      setDirection(towards);
      setPage(next);
    });

    if (towards === "still") return;

    const current = (turn.current += 1);
    window.setTimeout(() => {
      if (turn.current === current) setDirection("still");
    }, TOTAL + 50);

    moving.forEach((element, index) => {
      const from = first[index];
      const to = element.getBoundingClientRect();
      if (!from || to.width === 0 || to.height === 0) return;

      const [start, end] = element.dataset.flip === "grow" ? [240, 600] : [0, 240];
      const timing = span(towards, start, end);

      element.animate(
        [
          {
            transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})`,
          },
          { transform: "none" },
        ],
        { delay: timing.delay, duration: timing.duration, easing: EASE, fill: "backwards" },
      );
    });
  });

  const follow = useEffectEvent(() => {
    if (!wide) return;
    const progress = window.scrollY / window.innerHeight;
    if (page === "hero" && progress > enter) go("spread", true);
    if (page === "spread" && progress < leave) go("hero", true);
  });

  const measure = useEffectEvent(() => {
    const stage = main.current;
    const box = root.current;
    if (!stage || !box) return;

    const isWide = box.clientWidth >= WIDE;
    setWide(isWide);
    if (!isWide && page === "spread") go("hero", false);

    const base = stage.getBoundingClientRect();
    const next: Partial<Record<Fold, Cell>> = {};

    for (const cell of stage.querySelectorAll<HTMLElement>("[data-cell]")) {
      const rect = cell.getBoundingClientRect();
      const slug = folds.find((fold) => fold === cell.dataset.cell);
      if (slug)
        next[slug] = { left: rect.left - base.left, top: rect.top - base.top, size: rect.height };
    }

    setCells(next);
  });

  useEffect(() => {
    if (!book) return;
    const box = root.current;
    if (!box) return;

    const html = document.documentElement;
    const observer = new ResizeObserver(() => measure());
    const onScroll = () => follow();

    html.style.scrollSnapType = "y proximity";
    observer.observe(box);
    window.addEventListener("scroll", onScroll, { passive: true });

    if (window.scrollY > window.innerHeight * enter && box.clientWidth >= WIDE) go("spread", false);

    return () => {
      html.style.scrollSnapType = "";
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [book]);

  const fade = (start: number, end: number) => {
    if (direction === "still") return undefined;
    const timing = span(direction, start, end);
    return {
      transitionDelay: `${timing.delay}ms`,
      transitionDuration: `${timing.duration}ms`,
      transitionTimingFunction: EASE,
    } satisfies CSSProperties;
  };

  const openChapter = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!book || !wide || page !== "hero") return;
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    event.preventDefault();
    window.scrollTo({
      top: window.innerHeight,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  };

  const fold = (slug: Fold) => {
    const cell = cells[slug];
    if (!spread || !cell) return undefined;
    return {
      position: "absolute",
      gridColumn: "auto",
      gridRow: "auto",
      left: cell.left,
      top: cell.top,
      width: cell.size,
      height: cell.size,
    } satisfies CSSProperties;
  };

  const hoverTile = (id: TileId) => (event: PointerEvent<HTMLDivElement>) => {
    if (!isHoverPointer(event) || spread) return;
    setHovered(id);
  };

  const leaveTiles = () => setHovered(null);

  const expanded = (id: TileId) => !spread && !reducedMotion && hovered === id;

  const lifted = (id: TileId) => !spread && hovered === id;

  return (
    <FoilSettings>
      <div ref={root} className={cn("@container relative", props.className)}>
        {book ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px snap-start"
          />
        ) : null}

        <main
          ref={main}
          data-page={spread ? "spread" : "hero"}
          style={fade(0, 360)}
          className={cn(
            "group/book relative isolate grid min-h-[inherit] grid-cols-2 content-start gap-4 bg-chapter-paper p-5 font-chapter-sans text-chapter-type transition-[background-color,color] duration-0 @5xl:grid-cols-6 @5xl:grid-rows-[7.5rem_repeat(3,minmax(0,1fr))] @5xl:content-stretch @5xl:gap-6 @5xl:p-8 @5xl:data-[page=spread]:bg-chapter-stage @5xl:data-[page=spread]:text-chapter-ink",
            book
              ? "@5xl:sticky @5xl:top-0 @5xl:h-dvh"
              : "h-full grid-rows-[auto_minmax(0,1fr)] content-stretch",
          )}
        >
          {props.signatures ? (
            <SignatureWall
              signatures={props.signatures}
              arrangement="grid"
              marks={sink?.wall}
              className="-z-10 text-current data-ready:opacity-10"
            />
          ) : null}

          {book ? (
            <span
              aria-hidden="true"
              style={fade(0, 240)}
              className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-px bg-chapter-ink/10 opacity-0 transition-opacity @5xl:block @5xl:group-data-[page=spread]/book:opacity-100"
            />
          ) : null}

          <div
            data-spare=""
            inert={spread}
            style={fade(0, 240)}
            className="col-span-2 flex flex-col items-center gap-6 pt-16 pb-10 text-center transition-opacity @5xl:col-start-2 @5xl:col-end-6 @5xl:row-start-2 @5xl:row-end-4 @5xl:gap-8 @5xl:self-center @5xl:py-0 @5xl:group-data-[page=spread]/book:opacity-0"
          >
            <p className="max-w-[30ch] text-chapter-lede/[1.4] font-medium tracking-[-0.015em] text-balance @5xl:text-chapter-section/[1.3]">
              <Keyword icon={IconCursorClick}>Interaction designer</Keyword> based in NY. Previously
              at Comp AI and Firetiger, designing and building things for the{" "}
              <Keyword icon={IconBrowserTabs}>web</Keyword> and{" "}
              <Keyword icon={IconCode}>IDEs</Keyword>.
            </p>
            <WhatButton />
          </div>

          <div
            onPointerLeave={leaveTiles}
            className="col-span-2 grid grid-cols-2 gap-3 self-end @md:flex @md:h-44 @md:flex-row @md:gap-4 @5xl:col-span-full @5xl:row-start-4 @5xl:h-auto @5xl:gap-6 @5xl:self-stretch @5xl:group-data-[page=spread]/book:contents"
          >
            <Tile
              flat={flat}
              href="/experiences/nyte"
              morph="experience-nyte"
              label={nyte.name}
              flip="grow"
              expanded={expanded("nyte")}
              lifted={lifted("nyte")}
              onPointerEnter={hoverTile("nyte")}
              onClick={openChapter}
              surface={fade(0, 360)}
              glow="-top-1/3 -left-1/3 bg-brand-nyte"
              lit={fade(240, 600)}
              className="@5xl:group-data-[page=spread]/book:col-start-2 @5xl:group-data-[page=spread]/book:col-end-4 @5xl:group-data-[page=spread]/book:row-start-2 @5xl:group-data-[page=spread]/book:row-end-4"
            >
              <Foil brand={brands.nyte} surface="light">
                <span className="relative grid place-items-center">
                  <span
                    style={fade(0, 360)}
                    className={cn(
                      "col-start-1 row-start-1 flex items-center gap-[4.9cqmin]",
                      book &&
                        "transition-opacity duration-0 group-data-[page=spread]/book:opacity-0",
                    )}
                  >
                    <FoilMark artwork={nyteArt} className="relative size-[15.7cqmin] shrink-0" />
                    <FoilText className="text-[14.7cqmin]/[1.07] font-semibold tracking-[-0.04em]">
                      {nyte.name}
                    </FoilText>
                  </span>
                  {book ? (
                    <span
                      aria-hidden="true"
                      style={fade(0, 360)}
                      className="col-start-1 row-start-1 flex items-center gap-[4.9cqmin] opacity-0 transition-opacity duration-0 group-data-[page=spread]/book:opacity-100"
                    >
                      <FoilMark
                        artwork={nyteArt}
                        surface="dark"
                        className="relative size-[15.7cqmin] shrink-0"
                      />
                      <FoilText
                        surface="dark"
                        className="text-[14.7cqmin]/[1.07] font-semibold tracking-[-0.04em]"
                      >
                        {nyte.name}
                      </FoilText>
                    </span>
                  ) : null}
                </span>
              </Foil>
            </Tile>

            <Tile
              flat={flat}
              href="/experiences/comp-ai"
              morph="experience-comp-ai"
              label="Comp AI"
              flip="fold"
              expanded={expanded("comp-ai")}
              lifted={lifted("comp-ai")}
              onPointerEnter={hoverTile("comp-ai")}
              inert={spread}
              style={fold("comp-ai")}
              surface={fade(160, 240)}
              logo={fade(0, 160)}
              glow="-top-1/3 -right-1/3 bg-brand-comp-ai"
            >
              <Foil brand={brands.compAi} surface="light">
                <FoilMark artwork={compAi} className="relative w-[66.7cqmin]" />
              </Foil>
            </Tile>

            <Tile
              flat={flat}
              href="/experiences/firetiger"
              morph="experience-firetiger"
              label="Firetiger, with Cursor"
              flip="fold"
              expanded={expanded("firetiger")}
              lifted={lifted("firetiger")}
              onPointerEnter={hoverTile("firetiger")}
              inert={spread}
              style={fold("firetiger")}
              surface={fade(160, 240)}
              logo={fade(0, 160)}
              glow="-bottom-1/3 -left-1/3 bg-linear-to-tr from-brand-firetiger-deep from-30% via-brand-firetiger via-55% to-brand-cursor"
            >
              <Foil brand={brands.firetiger} surface="light">
                <FoilMark
                  artwork={cursor}
                  className={cn(swap, restBehind, toFront, "h-[35.3cqmin] w-[31cqmin]")}
                />
                <FoilMark
                  artwork={firetiger}
                  className={cn(swap, restFront, toBehind, "size-[39.5cqmin]")}
                />
              </Foil>
            </Tile>

            <Tile
              flat={flat}
              href="/experiences/partykit"
              morph="experience-partykit"
              label="PartyKit"
              flip="fold"
              expanded={expanded("partykit")}
              lifted={lifted("partykit")}
              onPointerEnter={hoverTile("partykit")}
              inert={spread}
              style={fold("partykit")}
              surface={fade(160, 240)}
              logo={fade(0, 160)}
              glow="-right-1/3 -bottom-1/3 bg-brand-partykit"
            >
              <Foil brand={brands.partykit} surface="light">
                <FoilMark artwork={partykit} className="relative w-[58.8cqmin]" />
              </Foil>
            </Tile>
          </div>

          {book ? (
            <>
              <h2
                inert={wide && hero}
                style={fade(0, 240)}
                className={cn(
                  running,
                  "text-chapter-type @max-5xl:pt-10 @5xl:col-span-3 @5xl:col-start-4 @5xl:row-start-1 @5xl:text-chapter-ink",
                  arrives,
                )}
              >
                Contents
              </h2>

              <ol
                inert={wide && hero}
                className="col-span-2 grid grid-cols-[2.5rem_minmax(0,1fr)_auto] gap-x-4 @5xl:col-span-3 @5xl:col-start-4 @5xl:row-span-2 @5xl:row-start-2 @5xl:grid-cols-subgrid @5xl:gap-x-6 @5xl:self-start"
              >
                {chapters.map((chapter) => (
                  <li
                    key={chapter.number}
                    style={fade(160, 240)}
                    className={cn(
                      "relative col-span-full grid grid-cols-subgrid items-center border-t border-chapter-rule py-3.5 last:border-b @5xl:border-chapter-ink/10",
                      arrives,
                      "transition-[opacity,clip-path]",
                      chapter.fold
                        ? "@5xl:[clip-path:inset(0_100%_0_0)] @5xl:group-data-[page=spread]/book:[clip-path:inset(0)]"
                        : undefined,
                    )}
                  >
                    {chapter.fold ? (
                      <span
                        data-cell={chapter.fold}
                        aria-hidden="true"
                        className="absolute inset-y-0 left-0 aspect-square"
                      />
                    ) : null}
                    <span className="text-chapter-body/[1.41] font-medium text-chapter-type-muted @5xl:text-chapter-ink-muted">
                      {chapter.number}
                    </span>
                    <ChapterLink chapter={chapter} />
                    <span className="justify-self-end text-chapter-body/[1.41] font-medium text-chapter-type-muted tabular-nums @5xl:text-chapter-ink-muted">
                      {chapter.page}
                    </span>
                  </li>
                ))}
              </ol>

              <p
                inert={wide && hero}
                style={fade(0, 240)}
                className={cn(
                  running,
                  "text-chapter-type-muted @max-5xl:pt-10 @5xl:col-span-3 @5xl:col-start-1 @5xl:row-start-1 @5xl:text-chapter-ink-muted",
                  arrives,
                )}
              >
                01 — {nyte.name}
              </p>

              <h2
                inert={wide && hero}
                style={fade(456, 600)}
                className={cn(
                  "col-span-2 text-chapter-section/[1.07] font-bold tracking-[-0.03em] text-balance @5xl:col-span-1 @5xl:col-start-1 @5xl:row-start-2 @5xl:self-start",
                  arrives,
                )}
              >
                {nyte.tagline}
              </h2>

              <p
                inert={wide && hero}
                style={fade(456, 600)}
                className={cn(
                  "col-span-2 text-[0.9375rem]/[1.47] font-medium text-pretty text-chapter-type-muted @5xl:col-span-1 @5xl:col-start-1 @5xl:row-start-3 @5xl:self-start @5xl:text-chapter-ink-muted",
                  arrives,
                )}
              >
                A desktop app, a terminal client and an iOS app, all attached to one host on your
                machine.
              </p>

              <p
                inert={wide && hero}
                style={fade(456, 600)}
                className={cn(
                  "col-span-2 flex flex-col gap-1.5 text-[0.8125rem]/[1.38] font-medium text-chapter-type-muted @5xl:col-span-1 @5xl:col-start-1 @5xl:row-start-4 @5xl:self-start @5xl:text-chapter-ink-muted",
                  arrives,
                )}
              >
                <span>Open source, {nyte.license}</span>
                <a href={nyte.url} className="underline-offset-4 hover:underline">
                  nyte.sh
                </a>
              </p>

              <span
                aria-hidden="true"
                style={fade(456, 600)}
                className="absolute bottom-8 left-8 hidden text-chapter-body/[1.41] font-medium text-chapter-ink-muted tabular-nums opacity-0 transition-opacity @5xl:block @5xl:group-data-[page=spread]/book:opacity-100"
              >
                2
              </span>
              <span
                aria-hidden="true"
                style={fade(456, 600)}
                className="absolute right-8 bottom-8 hidden text-chapter-body/[1.41] font-medium text-chapter-ink-muted tabular-nums opacity-0 transition-opacity @5xl:block @5xl:group-data-[page=spread]/book:opacity-100"
              >
                3
              </span>
            </>
          ) : null}

          {sink ? (
            <Corrosion
              progress={sink.progress}
              flood={sink.flood}
              depth={sink.look?.depth ?? 88}
              intensity={sink.look?.intensity ?? 0.7}
              scale={sink.look?.scale}
              glow={sink.look?.glow ?? 0.3}
              grain={sink.look?.grain}
              seed={sink.look?.seed}
              texture={sink.texture}
              spare={sink.cut?.spare ?? (sink.spare ? "[data-spare]" : undefined)}
              rip={sink.cut?.rip}
              onDraw={sink.onDraw}
              className="text-journey-blue"
            />
          ) : null}
        </main>

        {book ? <div aria-hidden="true" className="hidden h-dvh snap-start @5xl:block" /> : null}
      </div>
    </FoilSettings>
  );
}

const folds = ["comp-ai", "firetiger", "partykit"] as const;

const brands = {
  nyte: {
    tint: "#7a93d6",
  },
  compAi: {
    tint: "#00bb87",
  },
  firetiger: {
    tint: "#f5642b",
  },
  partykit: {
    tint: "#fd1913",
  },
} satisfies Record<string, Brand>;

type Chapter = { number: string; title: string; page: number; fold?: Fold } & (
  | { href: Route }
  | { site: string }
);

const chapters: Chapter[] = [
  { number: "01", title: nyte.name, page: 3, site: nyte.url },
  {
    number: "02",
    title: "Comp AI",
    page: 9,
    fold: "comp-ai",
    href: "/experiences/comp-ai" as Route,
  },
  {
    number: "03",
    title: "Firetiger",
    page: 15,
    fold: "firetiger",
    href: "/experiences/firetiger" as Route,
  },
  {
    number: "04",
    title: "PartyKit",
    page: 21,
    fold: "partykit",
    href: "/experiences/partykit" as Route,
  },
  { number: "05", title: "Photographs", page: 27, href: "/photos" },
  { number: "06", title: "Writing", page: 41, href: "/writing" },
];

function ChapterLink(props: { chapter: Chapter }) {
  const className =
    "text-chapter-section/[1.07] font-bold tracking-[-0.03em] after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-chapter-type @5xl:focus-visible:after:outline-chapter-ink";

  if ("site" in props.chapter) {
    return (
      <a href={props.chapter.site} className={className}>
        {props.chapter.title}
      </a>
    );
  }

  return (
    <Link href={props.chapter.href} className={className}>
      {props.chapter.title}
    </Link>
  );
}

function span(direction: Direction, start: number, end: number) {
  if (direction === "still") return { delay: 0, duration: 0 };
  if (direction === "forward") return { delay: start, duration: end - start };
  return { delay: TOTAL - end, duration: end - start };
}

const running =
  "col-span-2 text-chapter-body/[1.41] font-medium tracking-[-0.01em] [text-box:trim-both_cap_alphabetic] no-text-box:-mt-1.5";

const arrives = "transition-opacity @5xl:opacity-0 @5xl:group-data-[page=spread]/book:opacity-100";

const swap =
  "absolute top-1/2 left-1/2 -translate-y-1/2 transition-[translate,scale,opacity] duration-300 ease-out-quint motion-reduce:transition-[opacity]";

const restFront = "z-10 -translate-x-1/2";

const restBehind = "z-0 translate-x-[calc(-50%+16cqmin)] scale-90 opacity-25";

const toFront =
  "group-hover/tile:z-10 group-hover/tile:-translate-x-1/2 group-hover/tile:scale-100 group-hover/tile:opacity-100 group-focus-visible/tile:z-10 group-focus-visible/tile:-translate-x-1/2 group-focus-visible/tile:scale-100 group-focus-visible/tile:opacity-100 group-data-lifted/tile:z-10 group-data-lifted/tile:-translate-x-1/2 group-data-lifted/tile:scale-100 group-data-lifted/tile:opacity-100";

const toBehind =
  "group-hover/tile:z-0 group-hover/tile:translate-x-[calc(-50%+16cqmin)] group-hover/tile:scale-90 group-hover/tile:opacity-25 group-focus-visible/tile:z-0 group-focus-visible/tile:translate-x-[calc(-50%+16cqmin)] group-focus-visible/tile:scale-90 group-focus-visible/tile:opacity-25 group-data-lifted/tile:z-0 group-data-lifted/tile:translate-x-[calc(-50%+16cqmin)] group-data-lifted/tile:scale-90 group-data-lifted/tile:opacity-25";

const tile =
  "aspect-square min-w-0 basis-0 origin-top-left bg-chapter-paper-sunk transition-[background-color,flex-grow] ease-[cubic-bezier(0.4,0,0.2,1),cubic-bezier(0.22,1,0.36,1)] @md:aspect-auto";

const tileFace =
  "group/tile [container-type:size] relative isolate flex size-full items-center justify-center overflow-hidden data-lifted:[--foil-hover:1] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-chapter-type @5xl:group-data-[page=spread]/book:focus-visible:outline-chapter-ink";

type TileProps = {
  label: string;
  glow: string;
  className?: string;
  children: ReactNode;
  flip: "fold" | "grow";
  expanded: boolean;
  lifted: boolean;
  morph?: string;
  inert?: boolean;
  flat?: boolean;
  style?: CSSProperties;
  surface?: CSSProperties;
  logo?: CSSProperties;
  lit?: CSSProperties;
  onPointerEnter?: (event: PointerEvent<HTMLDivElement>) => void;
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
};

function Tile<T extends string>(props: TileProps & ({ href: Route<T> } | { site: string })) {
  const folding = props.flip === "fold";
  const className = cn(
    tile,
    props.flat && "bg-transparent",
    folding
      ? "duration-[150ms,400ms] @5xl:group-data-[page=spread]/book:pointer-events-none @5xl:group-data-[page=spread]/book:bg-transparent"
      : "duration-[0ms,400ms] @5xl:group-data-[page=spread]/book:bg-chapter-tile",
    props.className,
  );
  const style = {
    ...props.surface,
    ...props.style,
    flexGrow: props.expanded ? HOVER_GROW : 1,
  } satisfies CSSProperties;

  const face = (
    <>
      <CutScrap name={props.morph} />
      <span
        aria-hidden="true"
        style={props.lit}
        className={cn(
          "absolute -z-10 size-full rounded-full opacity-0 blur-3xl transition-opacity duration-300 ease-out group-hover/tile:opacity-35 group-focus-visible/tile:opacity-35 group-data-lifted/tile:opacity-35",
          !folding && "group-data-[page=spread]/book:opacity-35",
          props.glow,
          props.flat && "inset-[22%] size-auto blur-2xl",
        )}
      />
      <span
        style={props.logo}
        className={cn(
          "flex size-full items-center justify-center opacity-90 transition-opacity duration-150 ease-out group-hover/tile:opacity-100 group-focus-visible/tile:opacity-100 group-data-lifted/tile:opacity-100",
          folding && "group-data-[page=spread]/book:opacity-0",
        )}
      >
        {props.children}
      </span>
    </>
  );

  const card = (
    <div
      data-flip={props.flip}
      data-scrap={props.morph}
      inert={props.inert}
      style={style}
      onPointerEnter={props.onPointerEnter}
      className={cn(className, "data-cut:relative data-cut:z-10")}
    >
      {"site" in props ? (
        <a
          href={props.site}
          aria-label={props.label}
          data-lifted={props.lifted ? "" : undefined}
          onClick={props.onClick}
          className={cn(tileFace, props.flat && "overflow-visible")}
        >
          {face}
        </a>
      ) : (
        <Link
          href={props.href}
          aria-label={props.label}
          data-lifted={props.lifted ? "" : undefined}
          onClick={props.onClick}
          className={cn(tileFace, props.flat && "overflow-visible")}
        >
          {face}
        </Link>
      )}
    </div>
  );

  return props.morph ? (
    <ViewTransition name={props.morph} share={{ ink: "scrap", default: "none" }} default="none">
      {card}
    </ViewTransition>
  ) : (
    card
  );
}

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function useReducedMotion() {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(reducedMotionQuery);
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => window.matchMedia(reducedMotionQuery).matches,
    () => false,
  );
}
