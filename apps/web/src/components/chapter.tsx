import type { ReactNode } from "react";

import { ViewTransition } from "react";

import { NextUp } from "~/components/ui/next-up";
import { markOf } from "~/content/logo-artwork";
import { getChapters, type Href } from "~/lib/chapters";
import { cn } from "~/lib/cn";
import { neighboursOf } from "~/lib/neighbours";

export function ChapterPage(props: {
  masthead?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <main>
      {props.masthead ? (
        <ViewTransition enter="page-in" exit="page-out" default="none">
          {props.masthead}
        </ViewTransition>
      ) : null}
      <ViewTransition enter="sheet-in" exit="sheet-out" default="none">
        <div className={props.className}>{props.children}</div>
      </ViewTransition>
    </main>
  );
}

export function Masthead(props: {
  title: string;
  lede: string;
  facts?: ReactNode;
  size: "chapter" | "post";
  titleName?: string;
}) {
  const post = props.size === "post";
  const title = (
    <h1 className="text-display font-medium text-balance wide:text-headline">{props.title}</h1>
  );

  return (
    <div
      className={cn(
        "mx-auto flex max-w-215 flex-col items-center gap-3 px-6 pt-24 text-center text-ink",
        post ? "pb-14" : "pb-18",
      )}
    >
      {props.titleName ? (
        <ViewTransition name={props.titleName} share="title" default="none">
          {title}
        </ViewTransition>
      ) : (
        title
      )}
      <p
        className={cn(
          "text-body text-balance wide:text-lede",
          post ? "max-w-measure pt-1.5" : "max-w-160 pt-2",
        )}
      >
        {props.lede}
      </p>
      {props.facts ? (
        <p className="pt-2 text-caption text-ink/90 tabular-nums">{props.facts}</p>
      ) : null}
    </div>
  );
}

export function ChapterEnd(props: { href: Href; tone?: "paper" | "stage"; className?: string }) {
  const neighbours = neighboursOf(getChapters(), props.href);
  if (!neighbours) return null;

  const { next } = neighbours;

  return (
    <nav aria-label="Chapters" className={cn("mx-auto w-full max-w-column", props.className)}>
      <NextUp
        caption={next.caption === "Contents" ? "Back to the start" : next.caption}
        title={next.chapter.title}
        href={next.href}
        mark={markOf(next.slug)}
        transitionTypes={next.transitionTypes}
        tone={props.tone}
      />
    </nav>
  );
}
