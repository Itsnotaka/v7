import type { ReactNode } from "react";

import Link from "next/link";

import type { PillMark } from "~/features/pills/marks";

import { PillFace } from "~/features/pills/pill";
import { cn } from "~/lib/cn";

const row = "flex items-start justify-between gap-4 py-3.25";

const name =
  "text-[1rem]/[1.5] font-medium tracking-[-0.01em] min-[840px]:text-chapter-body/[1.53]";

const detail = "text-[0.875rem]/[1.43] text-journey-text/70 min-[840px]:text-[0.9375rem]/[1.47]";

const date =
  "font-chapter-mono text-[0.75rem]/[1.5rem] whitespace-nowrap text-journey-text/70 tabular-nums min-[840px]:text-[0.8125rem]/[1.625rem]";

/** A list of timeline rows, divided by hairlines. */
export function Timeline(props: { children: ReactNode }) {
  return <ul className="flex flex-col">{props.children}</ul>;
}

/**
 * One row in Alasdair Monk's shape: the name, what it was under it, and the dates on the right.
 * With `study` the whole row opens the case study and its name is the same pill the home sheet
 * uses, which fills while the row is pointed at or focused; without one, it is plain text.
 */
export function TimelineRow(props: {
  name: string;
  detail: string;
  time: string;
  study?: { href: `/experiences/${string}`; mark: PillMark };
}) {
  const text = (
    <span className="flex min-w-0 flex-col items-start gap-0.75">
      {props.study ? (
        <PillFace mark={props.study.mark} className={cn(name, "gap-1.25 pr-2 pl-1.25")}>
          {props.name}
        </PillFace>
      ) : (
        <span className={name}>{props.name}</span>
      )}
      <span className={detail}>{props.detail}</span>
    </span>
  );

  return (
    <li className="border-b border-chapter-rule last:border-b-0">
      {props.study ? (
        <Link
          href={props.study.href}
          className={cn(
            "group/pill rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-journey-blue",
            row,
          )}
        >
          {text}
          <span className={date}>{props.time}</span>
        </Link>
      ) : (
        <div className={row}>
          {text}
          <span className={date}>{props.time}</span>
        </div>
      )}
    </li>
  );
}
