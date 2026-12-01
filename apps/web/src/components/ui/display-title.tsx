import type { ComponentProps } from "react";

import { cn } from "~/lib/cn";

const sizes = {
  hero: "text-chapter-hero font-semibold",
  title: "text-chapter-title font-semibold",
  section: "text-chapter-section font-medium",
} as const;

const tones = {
  stage: "text-chapter-ink",
  page: "text-chapter-type",
} as const;

/**
 * The type scale's display steps. Hero opens a chapter on the stage, title opens a page, and
 * section names a part of one. Pages may set type on it; colour comes from `tone`.
 */
export function DisplayTitle({
  size = "title",
  tone = "stage",
  render = "h2",
  className,
  ...props
}: ComponentProps<"h2"> & {
  size?: keyof typeof sizes;
  tone?: keyof typeof tones;
  render?: "h1" | "h2" | "h3" | "p";
}) {
  const Tag = render;

  return (
    <Tag
      data-slot="display-title"
      className={cn("text-balance", sizes[size], tones[tone], className)}
      {...props}
    />
  );
}
