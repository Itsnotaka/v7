import type { ReactNode } from "react";

import Link from "next/link";

import { Pill } from "~/components/ui/pill";
import { markOf } from "~/content/logo-artwork";
import { cn } from "~/lib/cn";

const row = "flex items-baseline justify-between gap-4 py-3.25";

export function Timeline(props: { title: string; children: ReactNode }) {
  const id = props.title.toLowerCase();

  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-28">
      <h2
        id={`${id}-title`}
        className="border-b border-rule pb-2.5 text-caption font-medium text-type-muted"
      >
        {props.title}
      </h2>
      <ul className="flex flex-col">{props.children}</ul>
    </section>
  );
}

export function TimelineRow(props: { name: string; detail: string; time: string; study?: string }) {
  const body = (
    <>
      <span className="flex min-w-0 flex-col items-start gap-0.75 text-body">
        {props.study ? (
          <Pill variant="glass" mark={markOf(props.study)}>
            {props.name}
          </Pill>
        ) : (
          <span className="font-medium">{props.name}</span>
        )}
        <span className="text-ui text-type-muted">{props.detail}</span>
      </span>
      <span className="font-mono text-kicker whitespace-nowrap text-type-muted tabular-nums">
        {props.time}
      </span>
    </>
  );

  return (
    <li className="border-b border-rule last:border-b-0">
      {props.study ? (
        <Link
          href={`/work/${props.study}`}
          prefetch
          className={cn(row, "group/pill rounded-sm focus-ring-2 outline-stage")}
        >
          {body}
        </Link>
      ) : (
        <div className={row}>{body}</div>
      )}
    </li>
  );
}
