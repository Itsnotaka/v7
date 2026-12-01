import Link from "next/link";

import type { Href } from "~/features/sheet/chapters";

import { cn } from "~/lib/cn";

type Neighbour = { number: string; title: string; href: Href };

/**
 * The foot of a post: the previous and next posts by number either side, and the way back to
 * the chapter between them. It replaces "Back home · All writing"; the sheet is a tap away on
 * the MCFU block and the contents.
 */
export function PostEnd(props: {
  chapter: string;
  previous: Neighbour | undefined;
  next: Neighbour | undefined;
}) {
  return (
    <nav
      aria-label="More writing"
      className="mx-auto mt-18 grid w-full max-w-195 grid-cols-2 gap-x-6 gap-y-6 border-t border-journey-text/10 pt-6 font-journey-sans text-journey-text min-[840px]:grid-cols-3"
    >
      {props.previous ? (
        <End
          caption="Previous"
          entry={props.previous}
          transitionTypes={["nav-across", "to-prev"]}
          className="col-start-1 row-start-1 items-start text-left"
        />
      ) : null}
      <End
        caption="Chapter"
        entry={{ number: props.chapter, title: "All writing", href: "/writing" }}
        transitionTypes={["nav-back", "sheet"]}
        className="col-span-2 row-start-2 items-center text-center min-[840px]:col-span-1 min-[840px]:col-start-2 min-[840px]:row-start-1"
      />
      {props.next ? (
        <End
          caption="Next"
          entry={props.next}
          transitionTypes={["nav-across", "to-next"]}
          className="col-start-2 row-start-1 items-end text-right min-[840px]:col-start-3"
        />
      ) : null}
    </nav>
  );
}

function End(props: {
  caption: string;
  entry: Neighbour;
  transitionTypes: string[];
  className: string;
}) {
  return (
    <Link
      href={props.entry.href}
      transitionTypes={props.transitionTypes}
      className={cn(
        "group flex min-w-0 flex-col gap-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-journey-blue",
        props.className,
      )}
    >
      <span className="text-[13px]/5 text-journey-muted">{props.caption}</span>
      <span className="max-w-full truncate text-base/6 group-hover:text-journey-blue">
        <span className="font-medium tabular-nums">{props.entry.number}</span> {props.entry.title}
      </span>
    </Link>
  );
}
