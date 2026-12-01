"use client";

import type { DialConfig } from "dialkit";
import type { ReactNode } from "react";

import { useDialKit } from "dialkit";
import { useEffect, useMemo, useRef, useState } from "react";

import type { WhatEntries } from "~/features/what/entry";
import type { Signature } from "~/lib/signature-wall";

import { Peel, PeelFlap, PeelList, PeelShadow, usePeel } from "~/features/what/peel";
import { cn } from "~/lib/cn";

import { useInkCut } from "./ink-cut";
import { drawMarks, latticeMarks } from "./signature-wall";
import { Sink } from "./sink";

const look = {
  spread: 0.55,
  margin: 6,
  depth: 88,
  intensity: 0.7,
  scale: 260,
  glow: 0.3,
  grain: 1,
  seed: 0,
};

const ink = {
  spread: [look.spread, 0, 1, 0.01],
  margin: [look.margin, 0, 20, 0.5],
  depth: [look.depth, 0, 240, 1],
  intensity: [look.intensity, 0, 1, 0.01],
  scale: [look.scale, 60, 600, 10],
  glow: [look.glow, 0, 1, 0.01],
  grain: [look.grain, 0, 1, 0.01],
  seed: [look.seed, 0, 20, 1],
} satisfies DialConfig;

const useInk =
  process.env.NODE_ENV === "development"
    ? () => useDialKit("Ink spread", ink, { id: "ink-spread", persist: true })
    : () => look;

type Box = { x: number; y: number; width: number; height: number };

type Layout = { stage: { width: number; height: number }; paper: Box };

/**
 * The home page as one still: a sheet of paper lying in the blue paint of the stage the layout
 * draws, its edges eaten by the ink and its top right corner turned down (see `usePeel`).
 * Nothing moves with scroll. Under `next dev` the "Ink spread" DialKit folder sets how far the
 * ink has spread, how much paint shows around the sheet (`margin`, in vmin) and the ink's look.
 * The signatures are one wall laid out over the whole page; the paper shows its window onto
 * that wall in grey, the ink and the stage show theirs in white, so a mark keeps its place and
 * only changes colour where the torn edge crosses it. A click on a link to a case study cuts
 * into that work with the ink (see `useInkCut`). Each frame the ink draws while it isn't
 * flooding is handed to the peel, which shapes the turned-down corner from it.
 */
export function Sheet(props: { signatures: Signature[]; what: WhatEntries; children: ReactNode }) {
  const values = useInk();
  const stage = useRef<HTMLDivElement>(null);
  const paper = useRef<HTMLDivElement>(null);
  const { flood, cut, handlers } = useInkCut(paper);
  const [layout, setLayout] = useState<Layout | undefined>();
  const peel = usePeel(layout?.paper);

  useEffect(() => {
    const outer = stage.current;
    const inner = paper.current;
    if (!outer || !inner) return;

    const measure = () => {
      const a = outer.getBoundingClientRect();
      const place = (element: Element) => {
        const b = element.getBoundingClientRect();

        return {
          x: Math.round(b.left - a.left),
          y: Math.round(b.top - a.top),
          width: Math.round(b.width),
          height: Math.round(b.height),
        } satisfies Box;
      };
      const next = {
        stage: { width: Math.round(a.width), height: Math.round(a.height) },
        paper: place(inner),
      } satisfies Layout;

      setLayout((now) => (now && JSON.stringify(now) === JSON.stringify(next) ? now : next));
    };

    const observer = new ResizeObserver(measure);
    observer.observe(outer);
    observer.observe(inner);

    return () => observer.disconnect();
  }, []);

  const walls = useMemo(() => {
    if (!layout) return undefined;
    const { stage, paper } = layout;
    const page = latticeMarks(props.signatures, stage, 0);

    return {
      paper: page.map((mark) => ({ ...mark, x: mark.x - paper.x, y: mark.y - paper.y })),
      ink: drawMarks(
        page,
        { color: "white", opacity: 0.2, density: Math.min(window.devicePixelRatio || 1, 2) },
        paper,
      ),
    };
  }, [props.signatures, layout]);

  return (
    <div
      ref={stage}
      data-peel={peel.root["data-peel"]}
      style={peel.root.style}
      className={cn("relative h-dvh overflow-clip", peel.root.className)}
    >
      <PeelList
        open={peel.open}
        id={peel.panel.id}
        close={peel.close}
        attach={peel.panel.ref}
        measure={peel.measure}
        paper={layout?.paper}
        stage={layout?.stage}
        entries={props.what}
      />
      <PeelShadow peel={peel} paper={layout?.paper} fade={flood} />
      <div
        ref={paper}
        className="absolute overflow-hidden bg-journey-paper font-journey-sans"
        style={{ inset: `${values.margin}vmin`, clipPath: peel.paperClip }}
        {...handlers}
      >
        <Sink
          value={{
            progress: values.spread,
            flood,
            cut,
            texture: walls?.ink,
            wall: walls?.paper ?? [],
            onDraw: (canvas, bleed) => {
              if (flood.get() === 0) peel.read(canvas, bleed);
            },
            spare: false,
            look: {
              depth: values.depth,
              intensity: values.intensity,
              scale: values.scale,
              glow: values.glow,
              grain: values.grain,
              seed: values.seed,
            },
          }}
        >
          <Peel value={peel}>{props.children}</Peel>
        </Sink>
      </div>
      <PeelFlap peel={peel} paper={layout?.paper} fade={flood} />
    </div>
  );
}
