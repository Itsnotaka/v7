import type { Artwork } from "~/app/(journey)/logo-artwork";

import { compAi, firetiger } from "~/app/(journey)/logo-artwork";

/** The part of a logo a pill carries: the tile's own shapes, seen through `viewBox`. */
export type PillMark = { viewBox: string; shapes: Artwork["shapes"] };

/** Comp AI's diamond: the first two subpaths of its wordmark, before the letters begin. */
export const compAiMark = {
  viewBox: "1.84 3.28 39.94 36.45",
  shapes: compAi.shapes.map((shape) => ({
    ...shape,
    d: shape.d
      .split(/(?=[Mm])/)
      .slice(0, 2)
      .join(""),
  })),
} satisfies PillMark;

/** Firetiger's mark, with its two shaded facets. */
export const firetigerMark = {
  viewBox: firetiger.viewBox,
  shapes: firetiger.shapes,
} satisfies PillMark;
