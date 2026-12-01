import type { ReactNode } from "react";

import Link from "next/link";

import type { Href } from "~/lib/chapters";

import { maskOf, viewSize, type Artwork } from "~/content/logo-artwork";
import { cn } from "~/lib/cn";

const faces = {
  glass:
    "group-hover/pill:bg-stage group-hover/pill:text-paper group-focus-visible/pill:bg-stage group-focus-visible/pill:text-paper",
  flat: "group-hover/pill:bg-stage/14",
};

const layer = "absolute inset-0 mask-(--mark) mask-luminance mask-size-[100%_100%] mask-no-repeat";

export function Pill(props: {
  variant: keyof typeof faces;
  mark: Artwork | undefined;
  href?: Href;
  transitionTypes?: string[];
  children: ReactNode;
}) {
  const body = (
    <span
      className={cn(
        "inline-flex items-center gap-1.25 rounded-full bg-stage/8 font-medium whitespace-nowrap text-stage transition-colors",
        props.mark ? "pr-2 pl-1.25" : "px-2.5",
        faces[props.variant],
      )}
    >
      {props.mark ? <Mark mark={props.mark} variant={props.variant} /> : null}
      <span className="self-baseline">{props.children}</span>
    </span>
  );

  if (!props.href) return body;

  return (
    <Link
      href={props.href}
      prefetch
      transitionTypes={props.transitionTypes}
      className="group/pill inline-flex shrink-0 rounded-full focus-ring-2 outline-stage"
    >
      {body}
    </Link>
  );
}

function Mark(props: { mark: Artwork; variant: keyof typeof faces }) {
  return (
    <span
      aria-hidden="true"
      className="relative h-[0.9em] shrink-0"
      style={{ aspectRatio: viewSize(props.mark).aspect, "--mark": maskOf(props.mark) }}
    >
      {props.variant === "glass" ? (
        <>
          <span className={cn(layer, "bg-(image:--gradient-graphite)")} />
          <span
            className={cn(
              layer,
              "bg-paper opacity-0 transition-opacity group-hover/pill:opacity-100 group-focus-visible/pill:opacity-100",
            )}
          />
        </>
      ) : (
        <span className={cn(layer, "bg-type")} />
      )}
    </span>
  );
}
