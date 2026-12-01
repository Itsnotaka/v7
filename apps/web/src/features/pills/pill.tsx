import type { CSSProperties, ReactNode } from "react";

import { cn } from "~/lib/cn";

import type { PillMark } from "./marks";

const glass = "linear-gradient(170deg, #4b5263 0%, #242833 48%, #12141b 100%)";

const filled =
  "group-hover/pill:bg-journey-blue group-hover/pill:text-journey-paper group-focus-visible/pill:bg-journey-blue group-focus-visible/pill:text-journey-paper group-data-lit/pill:bg-journey-blue group-data-lit/pill:text-journey-paper";

const layer =
  "absolute inset-0 [mask-image:var(--pill-mask)] [mask-mode:luminance] [mask-size:100%_100%] [mask-repeat:no-repeat]";

const paperMark =
  "group-hover/pill:opacity-100 group-focus-visible/pill:opacity-100 group-data-lit/pill:opacity-100";

/**
 * A company named in running text: its logo's mark at 0.9em in the glass finish, then the name
 * in ink blue on an 8% tint. It fills with the blue, and its mark turns paper, while the nearest
 * `group/pill` ancestor is hovered, focused or carries `data-lit`, so a whole row can drive it.
 * The fill takes 150ms on the ease-out cubic; touch screens never hover, so there it stays a link.
 */
export function PillFace(props: { mark: PillMark; children: ReactNode; className?: string }) {
  const [, , width = 1, height = 1] = props.mark.viewBox.split(" ").map(Number);
  const box = {
    aspectRatio: `${width} / ${height}`,
    "--pill-mask": maskOf(props.mark),
  } satisfies CSSProperties & Record<"--pill-mask", string>;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-[0.2em] rounded-full bg-journey-blue/8 pr-[0.36em] pl-[0.25em] leading-[1.14] whitespace-nowrap text-journey-blue transition-[background-color,color] duration-150 ease-out-cubic",
        filled,
        props.className,
      )}
    >
      <span aria-hidden="true" className="relative h-[0.9em] shrink-0" style={box}>
        <span className={layer} style={{ backgroundImage: glass }} />
        <span
          className={cn(
            layer,
            "bg-journey-paper opacity-0 transition-opacity duration-150 ease-out-cubic",
            paperMark,
          )}
        />
      </span>
      <span className="self-baseline">{props.children}</span>
    </span>
  );
}

function maskOf(mark: PillMark) {
  const body = mark.shapes
    .map((shape) => {
      if (shape.stroke) {
        return `<path d="${shape.d}" fill="none" stroke="#fff" stroke-width="${shape.stroke}" stroke-linecap="round"/>`;
      }
      if (shape.shade) return `<path d="${shape.d}" fill="#000" fill-opacity="${shape.shade}"/>`;
      return `<path d="${shape.d}" fill="#fff"/>`;
    })
    .join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${mark.viewBox}">${body}</svg>`;

  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
