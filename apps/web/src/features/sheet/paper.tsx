import type { ComponentProps } from "react";

import { cn } from "~/lib/cn";

/**
 * A fresh sheet of paper laid on the stage: 1264px wide with 88px of blue either side on a
 * 1440 screen, 10px on a phone, and room at the bottom under the last line.
 */
export function Paper({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      {...props}
      className={cn(
        "relative mx-2.5 bg-journey-paper pb-22 font-journey-sans text-journey-text shadow-[0_0_0_1px_#0000000d,0_-2px_0_#ffffff59,0_30px_60px_-10px_#03124f80] min-[840px]:mx-auto min-[840px]:w-[min(1264px,100%-176px)]",
        className,
      )}
    />
  );
}
