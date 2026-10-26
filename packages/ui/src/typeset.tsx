import type { ComponentProps } from "react";

import { cn } from "cn";

const presets = {
  default: "",
  compact: "typeset-compact",
  reading: "typeset-reading",
} as const;

type TypesetProps = ComponentProps<"div"> & { preset?: keyof typeof presets };

export function Typeset({ className, preset = "default", ...props }: TypesetProps) {
  return (
    <div data-slot="typeset" className={cn("typeset", presets[preset], className)} {...props} />
  );
}
