import { compAi, firetiger, nyte, partykit, type Artwork } from "~/app/(journey)/logo-artwork";

/** How a case study's logo is drawn: whole on its masthead scrap, cropped to the mark on a pill. */
export type Brand = {
  scrap: { artwork: Artwork; className: string; wordmark?: string };
  pill: Artwork;
};

const brands: Partial<Record<string, Brand>> = {
  nyte: {
    scrap: { artwork: nyte, className: "size-9", wordmark: "Nyte" },
    pill: nyte,
  },
  "comp-ai": {
    scrap: { artwork: compAi, className: "w-40" },
    pill: { viewBox: "1.84 3.28 39.94 36.45", shapes: compAi.shapes },
  },
  firetiger: {
    scrap: { artwork: firetiger, className: "size-10", wordmark: "Firetiger" },
    pill: firetiger,
  },
  partykit: {
    scrap: { artwork: partykit, className: "w-31" },
    pill: { viewBox: "740 418 422 512", shapes: partykit.shapes.slice(-1) },
  },
};

/** The logo a case study is shown with, or nothing for the ones that have none. */
export function getBrand(slug: string) {
  return brands[slug];
}

/**
 * A logo drawn from its artwork in one ink, `currentColor`, with shaded facets lifted in paper
 * so a mark keeps its depth without a gradient.
 */
export function Mark(props: { artwork: Artwork; className?: string }) {
  return (
    <svg
      viewBox={props.artwork.viewBox}
      aria-hidden="true"
      className={props.className}
      overflow="hidden"
    >
      {props.artwork.shapes.map((shape) => {
        if (shape.stroke) {
          return (
            <path
              key={shape.d}
              d={shape.d}
              fill="none"
              stroke="currentColor"
              strokeWidth={shape.stroke}
              strokeLinecap="round"
            />
          );
        }

        if (shape.shade) {
          return (
            <path
              key={shape.d}
              d={shape.d}
              fill="var(--color-journey-paper)"
              fillOpacity={shape.shade}
            />
          );
        }

        return <path key={shape.d} d={shape.d} fill="currentColor" />;
      })}
    </svg>
  );
}
