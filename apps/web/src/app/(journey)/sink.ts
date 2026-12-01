"use client";

import type { MotionValue } from "motion/react";

import { createContext } from "react";

import type { Live } from "~/components/corrosion";
import type { CorrosionLook } from "~/components/corrosion-layer";

import type { Mark } from "./signature-wall";

/**
 * What a host running the ink cut into a work tells its page: the selector the ink spares at
 * this moment and how far that spare has been torn out, both changing without a re-render, and
 * the work whose scrap should be mounted, hidden, ahead of a click. `primed` is a work's slug, as
 * in `/experiences/{slug}`.
 */
export type InkCut = {
  spare: Live<string | undefined>;
  rip: Live<number>;
  primed: string | undefined;
};

/**
 * How far the ink has spread over the page a host shows, as a fixed number or a scroll-driven
 * value, with the wall the ink reveals, the ink's look, and whether it should spare the page's
 * `[data-spare]` elements. `flood` carries the ink on past its bitten edge, and leaves the
 * `Corrosion` default when undefined; `cut` is set by a host that cuts into works (see
 * `useInkCut`) and takes over what the ink spares. `wall` is the page's own signatures, laid out
 * by the host in the page wall's pixels, so the page, the ink and the stage share one wall.
 * `onDraw` hears every frame the page's ink draws (see `CorrosionProps.onDraw`). A page outside a
 * host reads undefined and stays plain paper.
 */
export const Sink = createContext<
  | {
      progress: number | MotionValue<number>;
      flood?: number | Live<number>;
      texture?: TexImageSource;
      spare: boolean;
      cut?: InkCut;
      look?: Partial<CorrosionLook>;
      wall?: readonly Mark[];
      onDraw?: (canvas: HTMLCanvasElement, bleed: number) => void;
    }
  | undefined
>(undefined);
