import type { ReactNode } from "react";

import { ViewTransition } from "react";

import { cn } from "~/lib/cn";

/**
 * A Writing page's title, set in white straight on the blue stage above its sheet: the number
 * the contents gives it, the title, a lede, and for a post a line of facts. The index sets the
 * title at 48px, a post at 56px. A post's title carries `titleName`, the view transition name
 * its row on the index uses, so the title travels from the list into the masthead.
 */
export function Masthead(props: {
  number: string;
  title: string;
  lede: string;
  facts?: ReactNode;
  size: "chapter" | "post";
  titleName?: string;
}) {
  const post = props.size === "post";
  const title = (
    <h1
      className={cn(
        "font-medium text-balance",
        post
          ? "text-[40px]/[46px] tracking-[-0.03em] min-[840px]:text-[56px]/[62px]"
          : "text-[40px]/[48px] tracking-[-0.025em] min-[840px]:text-5xl/14",
      )}
    >
      {props.title}
    </h1>
  );

  return (
    <div
      className={cn(
        "mx-auto flex max-w-215 flex-col items-center gap-3 px-6 pt-24 text-center font-journey-sans text-journey-ink",
        post ? "pb-14" : "pb-18",
      )}
    >
      <p className="text-[15px]/5 font-medium text-journey-ink/90 tabular-nums">{props.number}</p>
      {props.titleName ? (
        <ViewTransition name={props.titleName} share="title" default="none">
          {title}
        </ViewTransition>
      ) : (
        title
      )}
      <p
        className={cn(
          "text-lg/7 text-balance min-[840px]:text-xl/[30px]",
          post ? "max-w-155 pt-1.5" : "max-w-160 pt-2",
        )}
      >
        {props.lede}
      </p>
      {props.facts ? (
        <p className="pt-2 text-[13px]/5 text-journey-ink/90 tabular-nums">{props.facts}</p>
      ) : null}
    </div>
  );
}
