"use client";

import { useState } from "react";

import type { Signature } from "~/features/stage/signatures";

import { drawMarks, latticeMarks } from "~/features/stage/signature-wall";
import { cn } from "~/lib/cn";

import type { HeroEdge, PeelBox } from "./peel";
import type { WhatEntries } from "./what-entries";

import { Corrosion } from "./corrosion";
import { GridHero } from "./grid-hero";
import { useInkCut } from "./ink-cut";
import { PeelFlap, PeelList, PeelShadow, PeelUnder, WhatButton, usePeel } from "./peel";

const spreadFraction = 0.55;

type Layout = { stage: { width: number; height: number }; paper: PeelBox; hero: HeroEdge[] };

export function Sheet(props: { signatures: Signature[]; what: WhatEntries }) {
  const [layout, setLayout] = useState<Layout>();
  const { flood, cut, arrive, handlers } = useInkCut();
  const peel = usePeel(layout?.paper, layout?.hero);
  const { attach: attachPeel, read } = peel;
  const walls = layout ? wallsFor(props.signatures, layout) : undefined;

  return (
    <div
      ref={attachPeel}
      data-peel={peel.root["data-peel"]}
      className={cn("relative h-dvh overflow-clip", peel.root.className)}
    >
      <div
        ref={(paper) => {
          if (!paper) return;
          const stopMeasuring = measure(paper, setLayout);
          const leave = arrive(paper);

          return () => {
            stopMeasuring();
            leave();
          };
        }}
        inert={peel.covered}
        className="absolute inset-[6vmin] overflow-x-hidden overflow-y-auto bg-paper"
        {...handlers}
      >
        <GridHero
          signatures={props.signatures}
          wall={walls?.paper}
          cut={cut}
          more={<WhatButton peel={peel} />}
          ink={
            <Corrosion
              progress={spreadFraction}
              flood={flood}
              depth={88}
              intensity={0.7}
              texture={walls?.ink}
              spare={cut.spare}
              rip={cut.rip}
              onDraw={(canvas, bleed, redraw) => {
                read(bleed, () => {
                  if (flood.get() !== 0 || !redraw()) return undefined;

                  return canvas;
                });
              }}
              className="text-stage"
            />
          }
        />
      </div>
      <PeelUnder
        peel={peel}
        paper={layout?.paper}
        signatures={props.signatures}
        wall={walls?.page}
      />
      <PeelList peel={peel} paper={layout?.paper} stage={layout?.stage} entries={props.what} />
      <PeelShadow peel={peel} paper={layout?.paper} fade={flood} />
      <PeelFlap peel={peel} paper={layout?.paper} fade={flood} />
    </div>
  );
}

function measure(paper: HTMLElement, onLayout: (update: (now?: Layout) => Layout) => void) {
  const stage = paper.parentElement;
  if (!stage) return () => {};

  const observer = new ResizeObserver(() => {
    const a = stage.getBoundingClientRect();
    const b = paper.getBoundingClientRect();
    const next = {
      stage: { width: Math.round(a.width), height: Math.round(a.height) },
      paper: {
        x: Math.round(b.left - a.left),
        y: Math.round(b.top - a.top),
        width: Math.round(b.width),
        height: Math.round(b.height),
      },
      hero: heroOf(paper, b),
    } satisfies Layout;

    onLayout((now) => (now && JSON.stringify(now) === JSON.stringify(next) ? now : next));
  });
  observer.observe(stage);
  observer.observe(paper);
  const hero = paper.querySelector("[data-spare]");
  if (hero) observer.observe(hero);

  return () => observer.disconnect();
}

function heroOf(paper: HTMLElement, box: DOMRect) {
  const hero = paper.querySelector("[data-spare]");
  if (!hero) return [];
  const range = document.createRange();
  const edges: HeroEdge[] = [];
  for (const part of hero.children) {
    range.selectNodeContents(part);
    const rects = part.tagName === "H1" ? range.getClientRects() : [part.getBoundingClientRect()];
    for (const rect of rects) {
      if (rect.width > 0)
        edges.push([Math.round(rect.right - box.left), Math.round(rect.top - box.top)]);
    }
  }

  return edges;
}

function wallsFor(signatures: Signature[], { stage, paper }: Layout) {
  const page = latticeMarks(signatures, stage);

  return {
    page,
    paper: page.map((mark) => ({ ...mark, x: mark.x - paper.x, y: mark.y - paper.y })),
    ink: drawMarks(
      page,
      { color: "white", opacity: 0.2, density: Math.min(window.devicePixelRatio || 1, 2) },
      paper,
    ),
  };
}
