import type { ComponentProps } from "react";

import { Icon, type IconName } from "@nyte-ai/ui/icon";

import { cn } from "~/lib/cn";

const sizes = {
  sm: "size-8",
  md: "size-10",
} as const;

/** An icon-only control on the stage, like the strip's previous and next. */
export function RoundButton({
  icon,
  size = "md",
  className,
  type = "button",
  ...props
}: Omit<ComponentProps<"button">, "children"> & {
  icon: IconName;
  size?: keyof typeof sizes;
  "aria-label": string;
}) {
  return (
    <button
      data-slot="round-button"
      type={type}
      className={cn(
        "grid shrink-0 place-items-center rounded-full bg-chapter-glass text-chapter-ink backdrop-blur-md transition-[background-color,opacity,scale] duration-150 ease-out outline-none hover:bg-chapter-glass-strong focus-visible:ring-2 focus-visible:ring-chapter-glow active:scale-95 disabled:pointer-events-none disabled:opacity-30",
        sizes[size],
        className,
      )}
      {...props}
    >
      <Icon name={icon} size={size === "sm" ? 14 : 16} />
    </button>
  );
}
