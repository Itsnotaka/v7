import Link from "next/link";

import { getChapters, type Chapter, type Href, type SiteChapter } from "~/features/sheet/chapters";
import { cn } from "~/lib/cn";

import { CaseStudyPill } from "./pill";

/**
 * The last row of a chapter, after the Writing pattern: the chapter before, the sheet, and the
 * chapter after, in contents order and stepping over chapters that leave the site. Case studies
 * are pills; other pages are plain. The first chapter has no previous one, because the sheet is
 * already the middle link.
 */
export async function ChapterEnd(props: { href: Href; className?: string }) {
  const chapters: readonly Chapter[] = await getChapters();
  const stops = chapters.flatMap((chapter, index) =>
    chapter.external ? [] : [{ chapter, index }],
  );
  const here = chapters.findIndex((chapter) => chapter.href === props.href);
  const sheet = stops[0]?.chapter;
  const before = here > 0 ? stops.findLast((stop) => stop.index < here)?.chapter : undefined;
  const after = here >= 0 ? stops.find((stop) => stop.index > here)?.chapter : undefined;
  const previous = before === sheet ? undefined : before;

  return (
    <nav
      aria-label="Chapters"
      className={cn(
        "mx-auto grid w-full max-w-195 grid-cols-2 items-start gap-y-6 border-t border-black/10 pt-6 sm:grid-cols-3",
        props.className,
      )}
    >
      {previous ? (
        <Neighbour
          label="Previous"
          direction="to-prev"
          chapter={previous}
          className="col-start-1 row-start-1"
        />
      ) : null}
      {sheet ? (
        <div className="col-span-2 row-start-2 flex flex-col items-center gap-1 sm:col-span-1 sm:col-start-2 sm:row-start-1">
          <span className="text-[13px]/5 text-black/55">Contents</span>
          <Link
            href={props.href.startsWith("/experiences/") ? `/#${props.href.slice(13)}` : "/"}
            transitionTypes={["nav-back", "ink"]}
            className="text-base/6 text-journey-text underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-journey-blue"
          >
            <span className="font-medium tabular-nums">{sheet.number}</span> {sheet.title}
          </Link>
        </div>
      ) : null}
      {after ? (
        <Neighbour
          label="Next"
          direction="to-next"
          chapter={after}
          className="col-start-2 row-start-1 items-end text-right sm:col-start-3"
        />
      ) : null}
    </nav>
  );
}

function Neighbour(props: {
  label: string;
  direction: "to-prev" | "to-next";
  chapter: SiteChapter;
  className: string;
}) {
  const types = ["nav-across", props.direction];
  const slug = props.chapter.href.startsWith("/experiences/")
    ? props.chapter.href.slice("/experiences/".length)
    : undefined;

  return (
    <div className={cn("flex flex-col gap-1", props.className)}>
      <span className="text-[13px]/5 text-black/55">{props.label}</span>
      {slug ? (
        <span className="flex items-center gap-2">
          <span className="text-base/6 font-medium text-journey-text tabular-nums">
            {props.chapter.number}
          </span>
          <CaseStudyPill
            slug={slug}
            title={props.chapter.title}
            href={props.chapter.href}
            transitionTypes={types}
          />
        </span>
      ) : (
        <Link
          href={props.chapter.href}
          transitionTypes={types}
          className="text-base/6 text-journey-text underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-journey-blue"
        >
          {props.chapter.number ? (
            <>
              <span className="font-medium tabular-nums">{props.chapter.number}</span>{" "}
            </>
          ) : null}
          {props.chapter.title}
        </Link>
      )}
    </div>
  );
}
