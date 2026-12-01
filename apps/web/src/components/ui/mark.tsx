import type { ComponentProps } from "react";

import { cn } from "~/lib/cn";

const sizes = {
  sm: "h-5",
  md: "h-7",
  lg: "h-12",
} as const;

const tones = {
  paper: "fill-chapter-paper",
  ink: "fill-current",
} as const;

/**
 * Daniel's mark: an M in three paper blocks, after MIT's bars. The outer two stand full
 * height; the middle one is short, centred and rounded, so the eye draws the M's curves.
 * `paper` suits the dark stage; `ink` takes the text colour around it, for light grounds.
 */
export function Mark({
  size = "md",
  tone = "paper",
  className,
  ...props
}: Omit<ComponentProps<"svg">, "children"> & {
  size?: keyof typeof sizes;
  tone?: keyof typeof tones;
}) {
  return (
    <svg
      data-slot="mark"
      viewBox="0 0 24 24"
      role="img"
      aria-label="M"
      className={cn("aspect-square w-auto shrink-0", tones[tone], sizes[size], className)}
      {...props}
    >
      <rect x="0" y="0" width="6" height="24" />
      <rect x="9" y="6" width="6" height="12" rx="3" />
      <rect x="18" y="0" width="6" height="24" />
    </svg>
  );
}
