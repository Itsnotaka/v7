import type { ComponentProps } from "react";

import { cn } from "cn";

const tones = {
  default: "bg-card text-card-foreground ring-border",
  muted: "bg-muted text-foreground ring-border",
} as const;

export function Surface({
  tone = "default",
  className,
  ...props
}: ComponentProps<"div"> & { tone?: keyof typeof tones }) {
  return <div {...props} className={cn("rounded-sm shadow-xs ring", tones[tone], className)} />;
}
