import type { ReactNode } from "react";

import Link from "next/link";

import { cn } from "cn";

import type { DeckRoute } from "../_lib/deck";

/**
 * A flight strip: colored code block, the subject, and a column of mono fields.
 * Hovering or focusing pulls the strip half out of the rack.
 */
export function Strip({
  href,
  code,
  tone,
  title,
  body,
  fields,
  media,
}: {
  href: DeckRoute;
  code: [string, string];
  tone: string;
  title: string;
  body?: string;
  fields: string[];
  media?: ReactNode;
}) {
  return (
    <Link
      href={href}
      data-strip
      className="group/strip block rounded-[3px] bg-v4-paper text-v4-ink shadow-[0_1px_0_var(--v4-paper-edge),0_3px_8px_rgb(0_0_0/35%)] outline-none transition-transform duration-150 ease-out hover:translate-x-1 focus-visible:translate-x-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-v4-violet active:translate-x-0.5"
    >
      <span className="flex items-stretch">
        <span
          className={cn(
            "flex w-16 shrink-0 flex-col justify-between rounded-l-[3px] border-r border-v4-ink/15 px-2 py-2 font-v4-mono",
            tone,
          )}
        >
          <span className="text-sm leading-none font-bold">{code[0]}</span>
          <span className="text-[11px] leading-none">{code[1]}</span>
        </span>

        <span className="flex min-w-0 flex-1 flex-col justify-center gap-1 px-3 py-2">
          <span className="text-lg/6 font-semibold text-pretty v4-casual group-data-[density=compact]/deck:truncate">
            {title}
          </span>
          {body ? (
            <span className="line-clamp-2 text-base/5 text-v4-ink-dim group-data-[density=compact]/deck:hidden">
              {body}
            </span>
          ) : null}
        </span>

        {fields.length ? (
          <span className="flex w-24 shrink-0 flex-col border-l border-v4-ink/15 font-v4-mono text-[10px] tracking-[0.06em] uppercase">
            {fields.map((field) => (
              <span
                key={field}
                className="flex flex-1 items-center truncate border-b border-v4-ink/10 px-2 py-1 last:border-b-0"
              >
                {field}
              </span>
            ))}
          </span>
        ) : null}
      </span>

      {media ? (
        <span className="block border-t border-v4-ink/15 p-1.5 group-data-[density=compact]/deck:hidden">
          <span className="block aspect-[16/9] overflow-hidden rounded-[2px] bg-v4-film">{media}</span>
        </span>
      ) : null}
    </Link>
  );
}
