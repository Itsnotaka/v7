import type { Route } from "next";
import type { ComponentProps } from "react";

import { cn } from "cn";
import Link from "next/link";

const sizes = {
  xs: "h-5 gap-1 rounded-sm px-1.5 text-xs",
  sm: "h-6.5 gap-1 rounded-md px-2 text-xs",
  base: "h-9 gap-1.5 rounded-lg px-3 text-base",
  lg: "h-10 gap-2 rounded-lg px-4 text-base",
} as const;

const variants = {
  primary: "bg-primary text-primary-foreground hover:opacity-95 disabled:opacity-60",
  secondary:
    "bg-background text-foreground ring ring-border hover:bg-muted disabled:text-muted-foreground",
  ghost: "bg-transparent text-foreground shadow-none hover:bg-muted",
  destructive: "bg-destructive text-destructive-foreground hover:opacity-90",
  outline: "bg-transparent text-foreground ring ring-border hover:bg-muted",
} as const;

const base =
  "group inline-flex w-max shrink-0 items-center justify-center font-medium select-none shadow-xs transition-colors duration-150 ease-out cursor-pointer disabled:cursor-not-allowed disabled:opacity-50";

type Style = { size?: keyof typeof sizes; variant?: keyof typeof variants };

export type ButtonProps = ComponentProps<"button"> & Style;

export function Button({
  className,
  size = "base",
  variant = "secondary",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        base,
        variants[variant],
        sizes[size],
        "outline-none focus-visible:ring-1 focus-visible:ring-ring",
        className,
      )}
      {...props}
    />
  );
}

type LinkButtonProps = Omit<ComponentProps<"a">, "href"> &
  Style &
  ({ external: true; href: string } | { external?: false; href: Route });

/** Internal routes navigate client-side; external URLs open a new tab as a plain anchor. */
export function LinkButton({
  className,
  size = "base",
  variant = "ghost",
  ...props
}: LinkButtonProps) {
  const classes = cn(base, variants[variant], sizes[size], "no-underline", className);

  if (props.external) {
    const { external: _, ...anchor } = props;
    return <a target="_blank" rel="noopener noreferrer" className={classes} {...anchor} />;
  }

  const { external: _, ...link } = props;
  return <Link className={classes} {...link} />;
}
