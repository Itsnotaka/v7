import type { ComponentProps } from "react";

import { cn } from "~/lib/cn";

const variants = {
  thumb: "rounded-md bg-chapter-glass ring-1 ring-chapter-glass",
  hero: "rounded-xl bg-chapter-glass shadow-2xl shadow-chapter-stage/60 ring-1 ring-chapter-glass",
  plate: "grid place-items-center rounded-xl bg-chapter-paper-sunk p-4 tablet:p-10",
} as const;

const aspects = {
  video: "aspect-video",
  wide: "aspect-[16/10]",
  portrait: "aspect-[4/5]",
  free: "",
} as const;

/** The edge around a piece of work or art: a thumbnail, a hero, or a plate the work sits on. */
export function Frame({
  variant = "thumb",
  aspect = "video",
  className,
  ...props
}: ComponentProps<"div"> & { variant?: keyof typeof variants; aspect?: keyof typeof aspects }) {
  return (
    <div
      data-slot="frame"
      className={cn("relative overflow-hidden", variants[variant], aspects[aspect], className)}
      {...props}
    />
  );
}
