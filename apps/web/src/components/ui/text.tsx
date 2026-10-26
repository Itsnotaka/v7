import type { ComponentProps, ElementType } from "react";

import { cn } from "cn";

const variants = {
  heading1: "text-3xl font-semibold text-foreground",
  heading2: "text-2xl font-semibold text-foreground",
  heading3: "text-lg font-semibold text-foreground",
  body: "text-foreground",
  secondary: "text-muted-foreground",
  success: "text-primary",
  error: "text-destructive",
  mono: "font-mono text-foreground",
  "mono-secondary": "font-mono text-muted-foreground",
} as const;

const sizes = { xs: "text-xs", sm: "text-sm", base: "text-base", lg: "text-lg" } as const;

type Variant = keyof typeof variants;

const tags: Partial<Record<Variant, ElementType>> = {
  heading1: "h1",
  heading2: "h2",
  heading3: "h3",
  mono: "span",
  "mono-secondary": "span",
};

/** Headings ignore `size`; mono text only steps between sm and base. */
function sizeClass(variant: Variant, size: keyof typeof sizes) {
  if (variant === "mono" || variant === "mono-secondary")
    return size === "lg" ? sizes.base : sizes.sm;
  if (variant.startsWith("heading")) return "";
  return sizes[size];
}

export function Text({
  as,
  className,
  variant = "body",
  size = "base",
  ...props
}: ComponentProps<"p"> & { as?: ElementType; variant?: Variant; size?: keyof typeof sizes }) {
  const Component = as ?? tags[variant] ?? "p";

  return (
    <Component className={cn(variants[variant], sizeClass(variant, size), className)} {...props} />
  );
}
