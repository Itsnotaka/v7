import type { ComponentProps } from "react";

import Link, { type LinkProps } from "next/link";

import { cn } from "~/lib/cn";

const variants = {
  light: "bg-chapter-ink text-chapter-stage hover:bg-chapter-ink-muted",
  glass: "bg-chapter-glass text-chapter-ink backdrop-blur-md hover:bg-chapter-glass-strong",
  ink: "bg-chapter-type text-chapter-paper hover:bg-chapter-type-muted",
} as const;

const sizes = {
  md: "h-10 gap-2 px-4 text-base",
  lg: "h-12 gap-2.5 pr-3 pl-5 text-lg font-medium",
} as const;

type Look = { variant?: keyof typeof variants; size?: keyof typeof sizes };

function pill(look: Look, className: string | undefined) {
  return cn(
    "inline-flex w-fit shrink-0 items-center rounded-full whitespace-nowrap transition-[background-color,scale] duration-150 ease-out outline-none select-none focus-visible:ring-2 focus-visible:ring-chapter-glow focus-visible:ring-offset-2 focus-visible:ring-offset-chapter-stage active:scale-[0.97]",
    variants[look.variant ?? "light"],
    sizes[look.size ?? "md"],
    className,
  );
}

/** The call to action, as a link: "Open chapter", with room for a key hint after the label. */
export function PillLink<RouteType>({
  variant,
  size,
  className,
  ...props
}: Omit<ComponentProps<"a">, "href"> & LinkProps<RouteType> & Look) {
  return <Link data-slot="pill" className={pill({ variant, size }, className)} {...props} />;
}

/** The same pill for an action that stays on the page. */
export function PillButton({
  variant,
  size,
  className,
  type = "button",
  ...props
}: ComponentProps<"button"> & Look) {
  return (
    <button
      data-slot="pill"
      type={type}
      className={pill({ variant, size }, className)}
      {...props}
    />
  );
}
