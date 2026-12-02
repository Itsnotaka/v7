"use client";

import type { PointerEvent, ReactNode } from "react";

import { IconBrowserTabs } from "@central-icons-react/round-outlined-radius-2-stroke-1.5/IconBrowserTabs";
import { IconCode } from "@central-icons-react/round-outlined-radius-2-stroke-1.5/IconCode";
import { IconCursorClick } from "@central-icons-react/round-outlined-radius-2-stroke-1.5/IconCursorClick";
import { track } from "@vercel/analytics";
import { useReducedMotion } from "motion/react";
import Link from "next/link";
import { ViewTransition, useRef, useState } from "react";

import type { Mark } from "~/features/stage/signature-wall";
import type { Signature } from "~/features/stage/signatures";

import { Keyword } from "~/components/ui/keyword";
import { compAi, cursor, firetiger, nyte as nyteArt, partykit } from "~/content/logo-artwork";
import { nyte } from "~/content/nyte";
import { SignatureWall } from "~/features/stage/signature-wall";
import { cn } from "~/lib/cn";

import type { IdeProject } from "./ide-project";
import type { InkCut } from "./ink-cut";

import { canInk } from "./corrosion-layer";
import { Foil, FoilMark, FoilText } from "./foil";
import { IdeCard, ideCard } from "./ide";
import { CutScrap } from "./ink-cut";
import { MoshLayer } from "./mosh-layer";
import { TraceOverlay } from "./trace-overlay";

const works = ["nyte", "comp-ai", "firetiger", "partykit"] as const;

type Work = (typeof works)[number];

type Row = { width: number; height: number };

export type Mode = "trace" | "mosh" | "ide";

const hoverGrow = 1.24;

export function GridHero(props: {
  signatures: Signature[];
  wall: readonly Mark[] | undefined;
  ink: ReactNode;
  more: ReactNode;
  cut: InkCut;
  project: IdeProject;
}) {
  const [mode, setMode] = useState<Mode>();
  const sheet = useRef<HTMLDivElement>(null);

  const go = (next: Mode | undefined, from: Mode) => {
    track("keyword", { mode: next ?? "off", from });
    setMode(next);
  };

  const keyword = (of: Mode) => ({
    ...(of === "ide" ? { expanded: mode === of, controls: ideCard } : { pressed: mode === of }),
    onPress: () => go(mode === of ? undefined : of, of),
  });

  return (
    <div className="@container relative size-full">
      <div
        ref={sheet}
        data-mode={mode}
        className="group/hero relative isolate grid min-h-full grid-cols-2 grid-rows-[auto_minmax(min-content,1fr)] content-stretch gap-4 overflow-clip bg-paper p-5 text-type data-[mode=mosh]:select-none @5xl:grid-cols-6 @5xl:grid-rows-[7.5rem_repeat(3,minmax(min-content,1fr))] @5xl:gap-6 @5xl:p-8"
      >
        <SignatureWall
          signatures={props.signatures}
          marks={props.wall}
          className="-z-10 text-current data-ready:opacity-10"
        />
        {mode === "trace" ? (
          <TraceOverlay root={sheet} onExit={() => go(undefined, "trace")} />
        ) : null}
        {mode === "mosh" ? (
          <MoshLayer root={sheet} focus="web" onExit={() => go(undefined, "mosh")} />
        ) : null}

        <div
          data-spare=""
          className="relative col-span-2 flex flex-col items-center gap-6 pt-16 text-center @5xl:col-start-2 @5xl:col-end-6 @5xl:row-start-2 @5xl:row-end-4 @5xl:gap-8 @5xl:self-center @5xl:pt-0"
        >
          <h1 className="mx-8 max-w-[30ch] text-lede font-medium text-balance @5xl:mx-0 @5xl:text-section">
            <Keyword icon={IconCursorClick} {...keyword("trace")}>
              Interaction designer
            </Keyword>{" "}
            based in NY. Previously at Comp AI and Firetiger, designing and building things for the{" "}
            <Keyword icon={IconBrowserTabs} {...keyword("mosh")}>
              web
            </Keyword>{" "}
            and{" "}
            <Keyword icon={IconCode} {...keyword("ide")}>
              IDEs
            </Keyword>
            .
          </h1>
          {props.more}
          <IdeCard
            project={props.project}
            icons={icons}
            open={mode === "ide"}
            onClose={(via) => {
              track("ide-exit", { via });
              go(undefined, "ide");
            }}
          />
        </div>

        <TileRow cut={props.cut} />

        {props.ink}
      </div>
    </div>
  );
}

const icons = { IconCursorClick, IconBrowserTabs, IconCode };

function TileRow(props: { cut: InkCut }) {
  const [hovered, setHovered] = useState<Work>();
  const [row, setRow] = useState<Row>();
  const reducedMotion = useReducedMotion();

  const measureRow = (element: HTMLElement | null) => {
    const first = element?.firstElementChild;
    if (!element || !(first instanceof HTMLElement)) return;
    const observer = new ResizeObserver(() => {
      const next =
        getComputedStyle(element).display === "flex"
          ? { width: first.offsetWidth, height: first.offsetHeight }
          : undefined;
      setRow((now) => (now?.width === next?.width && now?.height === next?.height ? now : next));
    });
    observer.observe(element);
    observer.observe(first);

    return () => observer.disconnect();
  };

  const tile = (work: Work) => ({
    work,
    cut: props.cut,
    transform: spread(work, reducedMotion ? undefined : hovered, row),
    lifted: hovered === work,
    onPointerEnter: (event: PointerEvent) => {
      if (event.pointerType === "mouse" && matchMedia("(hover: hover)").matches) setHovered(work);
    },
  });

  return (
    <div
      ref={measureRow}
      onPointerLeave={() => setHovered(undefined)}
      className="col-span-2 grid grid-cols-2 gap-3 self-end @md:flex @md:h-44 @md:flex-row @md:gap-4 @5xl:col-span-full @5xl:row-start-4 @5xl:h-auto @5xl:gap-6 @5xl:self-stretch"
    >
      <Tile {...tile("nyte")} label={nyte.name} glow="bg-brand-nyte">
        <span className="flex items-center gap-[4.9cqmin]">
          <FoilMark artwork={nyteArt} className="relative size-[15.7cqmin] shrink-0" />
          <FoilText className="text-foil font-semibold">{nyte.name}</FoilText>
        </span>
      </Tile>

      <Tile {...tile("comp-ai")} label="Comp AI" glow="bg-brand-comp-ai">
        <FoilMark artwork={compAi} className="relative w-[66.7cqmin]" />
      </Tile>

      <Tile
        {...tile("firetiger")}
        label="Firetiger, with Cursor"
        glow="bg-linear-to-tr from-brand-firetiger-deep from-30% via-brand-firetiger via-55% to-brand-cursor"
      >
        <FoilMark
          artwork={cursor}
          className={cn(swap, restBehind, toFront, "h-[35.3cqmin] w-[31cqmin]")}
        />
        <FoilMark
          artwork={firetiger}
          className={cn(swap, restFront, toBehind, "size-[39.5cqmin]")}
        />
      </Tile>

      <Tile {...tile("partykit")} label="PartyKit" glow="bg-brand-partykit">
        <FoilMark artwork={partykit} className="relative w-[58.8cqmin]" />
      </Tile>
    </div>
  );
}

const swap =
  "absolute top-1/2 left-1/2 -translate-y-1/2 transition duration-300 ease-out-quint motion-reduce:transition-opacity";

const restFront = "z-10 -translate-x-1/2";

const restBehind = "z-0 translate-x-[calc(-50%+16cqmin)] scale-90 opacity-25";

const toFront =
  "group-hover/tile:z-10 group-hover/tile:-translate-x-1/2 group-hover/tile:scale-100 group-hover/tile:opacity-100 group-focus-visible/tile:z-10 group-focus-visible/tile:-translate-x-1/2 group-focus-visible/tile:scale-100 group-focus-visible/tile:opacity-100 group-data-lifted/tile:z-10 group-data-lifted/tile:-translate-x-1/2 group-data-lifted/tile:scale-100 group-data-lifted/tile:opacity-100";

const toBehind =
  "group-hover/tile:z-0 group-hover/tile:translate-x-[calc(-50%+16cqmin)] group-hover/tile:scale-90 group-hover/tile:opacity-25 group-focus-visible/tile:z-0 group-focus-visible/tile:translate-x-[calc(-50%+16cqmin)] group-focus-visible/tile:scale-90 group-focus-visible/tile:opacity-25 group-data-lifted/tile:z-0 group-data-lifted/tile:translate-x-[calc(-50%+16cqmin)] group-data-lifted/tile:scale-90 group-data-lifted/tile:opacity-25";

function spread(work: Work, hovered: Work | undefined, row: Row | undefined) {
  if (!hovered || !row || row.width === 0) return "translate(0%, 0%) scale(1)";
  const at = works.indexOf(work);
  const lead = works.indexOf(hovered);
  const share = works.length / (works.length + hoverGrow - 1);
  const width = at === lead ? hoverGrow * share : share;
  const scale = Math.min(width * row.width, row.height) / Math.min(row.width, row.height);
  const shift = at * (share - 1) + (at > lead ? (hoverGrow - 1) * share : 0) + (width - scale) / 2;

  return `translate(${(shift * 100).toFixed(2)}%, ${((1 - scale) * 50).toFixed(2)}%) scale(${scale.toFixed(4)})`;
}

function Tile(props: {
  work: Work;
  label: string;
  glow: string;
  cut: InkCut;
  transform: string;
  lifted: boolean;
  onPointerEnter: (event: PointerEvent) => void;
  children: ReactNode;
}) {
  const name = `work-${props.work}`;
  const [armed, setArmed] = useState(false);
  const arm = () => {
    if (!armed && canInk()) setArmed(true);
  };

  return (
    <ViewTransition name={name} share={{ ink: "scrap", default: "none" }} default="none">
      <div
        data-scrap={name}
        style={{ transform: props.transform }}
        onPointerEnter={(event) => {
          arm();
          props.onPointerEnter(event);
        }}
        onFocus={arm}
        className="aspect-square min-w-0 grow basis-0 origin-top-left transition-transform duration-400 ease-open data-cut:relative data-cut:z-10 data-cut:-translate-y-1.5 data-cut:scale-102 data-cut:rotate-[-1.5deg] data-cut:transition-[translate,rotate,scale] data-cut:duration-160 data-cut:ease-out-gentle @md:aspect-auto"
      >
        <Link
          href={`/work/${props.work}`}
          prefetch
          aria-label={props.label}
          data-lifted={props.lifted ? "" : undefined}
          className="group/tile @container-size relative isolate flex size-full items-center justify-center focus-ring-4 outline-type select-none hover:[--foil-hover:1] focus-visible:[--foil-hover:1] data-lifted:[--foil-hover:1]"
        >
          {armed ? <CutScrap cut={props.cut} /> : null}
          <span
            aria-hidden="true"
            className={cn(
              "absolute inset-[22%] -z-10 rounded-full opacity-0 blur-2xl transition-opacity duration-300 ease-out group-hover/tile:opacity-35 group-focus-visible/tile:opacity-35 group-data-lifted/tile:opacity-35",
              props.glow,
            )}
          />
          <span className="flex size-full items-center justify-center opacity-90 transition-opacity ease-out group-hover/tile:opacity-100 group-focus-visible/tile:opacity-100 group-data-lifted/tile:opacity-100">
            <Foil tint={`var(--color-brand-${props.work})`}>{props.children}</Foil>
          </span>
        </Link>
      </div>
    </ViewTransition>
  );
}
