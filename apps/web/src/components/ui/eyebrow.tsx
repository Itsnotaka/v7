import type { ComponentProps } from "react";

import { cn } from "~/lib/cn";

const tones = {
  stage: "text-chapter-ink-faint",
  page: "text-chapter-type-muted",
} as const;

/** The small mono line above a title: which chapter, which year. */
export function Eyebrow({
  tone = "stage",
  className,
  ...props
}: ComponentProps<"p"> & { tone?: keyof typeof tones }) {
  return (
    <p
      data-slot="eyebrow"
      className={cn("font-chapter-mono text-xs tracking-wide", tones[tone], className)}
      {...props}
    />
  );
}
