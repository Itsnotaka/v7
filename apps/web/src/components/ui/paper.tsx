import type { ComponentProps } from "react";

import { cn } from "~/lib/cn";

const insets = {
  none: "",
  column: "px-5 pt-10 wide:px-10",
};

export function Paper({
  inset = "none",
  className,
  ...props
}: ComponentProps<"div"> & { inset?: keyof typeof insets }) {
  return (
    <div
      {...props}
      className={cn(
        "relative mx-2.5 bg-paper pb-22 text-type shadow-paper wide:mx-auto wide:w-frame",
        insets[inset],
        className,
      )}
    />
  );
}
