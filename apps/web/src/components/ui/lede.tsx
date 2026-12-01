import type { ComponentProps } from "react";

import { cn } from "~/lib/cn";

const sizes = {
  lede: "text-chapter-lede max-w-[34rem]",
  body: "text-chapter-body max-w-[40rem]",
} as const;

const tones = {
  stage: "text-chapter-ink-muted",
  page: "text-chapter-type-muted",
} as const;

/** Running text: the lede under a title, or the body of a section. */
export function Lede({
  size = "lede",
  tone = "stage",
  className,
  ...props
}: ComponentProps<"p"> & { size?: keyof typeof sizes; tone?: keyof typeof tones }) {
  return (
    <p
      data-slot="lede"
      className={cn("text-pretty", sizes[size], tones[tone], className)}
      {...props}
    />
  );
}
