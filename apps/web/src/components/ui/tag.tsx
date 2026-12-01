import type { ComponentProps } from "react";

import { cn } from "~/lib/cn";

const variants = {
  now: "bg-chapter-glow text-chapter-stage",
  quiet: "bg-chapter-glass text-chapter-ink-muted",
  draft: "border border-dashed border-current text-chapter-ink-faint",
  "draft-page": "border border-dashed border-current text-chapter-type-muted",
} as const;

/**
 * A short marker: "Now" for the work in progress, or "Draft" on copy that is a placeholder
 * waiting for Daniel's own words.
 */
export function Tag({
  variant = "quiet",
  className,
  ...props
}: ComponentProps<"span"> & { variant?: keyof typeof variants }) {
  return (
    <span
      data-slot="tag"
      className={cn(
        "inline-flex h-5 w-fit items-center self-start rounded-full px-2 font-chapter-mono text-2xs tracking-wide",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
