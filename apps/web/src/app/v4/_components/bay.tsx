"use client";

import { IconChevronDoubleLeft } from "@central-icons-react/round-outlined-radius-2-stroke-1.5";
import type { ReactNode } from "react";

import { cn } from "cn";

import { bayMeta, pad, type BayId } from "../_lib/deck";
import { useDeck } from "./deck";

export function Bay({
  id,
  count,
  action,
  children,
}: {
  id: BayId;
  count?: number;
  action?: ReactNode;
  children: ReactNode;
}) {
  const deck = useDeck();
  const meta = bayMeta[id];
  const collapsed = deck.collapsed.includes(id);

  return (
    <section
      aria-label={meta.title}
      data-bay={id}
      data-active={deck.active === id || undefined}
      className={cn(
        "group/bay flex h-full shrink-0 snap-start flex-col bg-v4-rack max-md:w-full",
        collapsed ? "md:w-12" : "md:w-[25rem]",
      )}
    >
      {/* Collapse only applies on wide screens; on mobile each bay is a full-width page. */}
      {collapsed ? (
        <button
          type="button"
          data-bay-toggle
          aria-expanded={false}
          aria-label={`Expand ${meta.title}`}
          onClick={() => deck.toggleCollapsed(id)}
          className="flex h-full w-full flex-col items-center gap-3 py-4 text-v4-dim outline-none transition-colors hover:bg-v4-raise hover:text-v4-text focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-v4-violet max-md:hidden"
        >
          <span className={cn("h-4 w-1.5 rounded-[1px]", meta.tone)} />
          <span className="font-v4-mono text-[10px] text-v4-faint">{meta.index}</span>
          <span className="text-lg font-semibold [writing-mode:vertical-rl] v4-casual">
            {meta.title}
          </span>
          {count === undefined ? null : (
            <span className="mt-auto font-v4-mono text-[11px] tabular-nums">{pad(count)}</span>
          )}
        </button>
      ) : null}

      <div className={cn("flex min-h-0 flex-1 flex-col", collapsed && "md:hidden")}>
        <header className="shrink-0 border-t-2 border-b border-t-transparent border-b-v4-line px-4 pt-3.5 pb-3 transition-colors group-data-active/bay:border-t-v4-lime">
          <div className="flex min-h-7 items-center gap-2">
            <span className={cn("h-4 w-1.5 shrink-0 rounded-[1px]", meta.tone)} />
            <span className="font-v4-mono text-[11px] text-v4-faint">{meta.index}</span>
            <h2 className="truncate text-xl font-semibold v4-casual">{meta.title}</h2>
            {count === undefined ? null : (
              <span className="rounded-[3px] bg-v4-raise px-1.5 py-0.5 font-v4-mono text-[11px] text-v4-dim tabular-nums">
                {pad(count)}
              </span>
            )}
            <div className="ml-auto flex items-center gap-1">
              {action}
              <button
                type="button"
                aria-expanded
                aria-label={`Collapse ${meta.title}`}
                onClick={() => deck.toggleCollapsed(id)}
                className="grid size-7 place-items-center rounded-[3px] text-v4-faint outline-none transition-colors hover:bg-v4-raise hover:text-v4-text focus-visible:outline-2 focus-visible:outline-v4-violet max-md:hidden"
              >
                <IconChevronDoubleLeft size={16} />
              </button>
            </div>
          </div>
          <p className="mt-1.5 text-base/5 text-pretty text-v4-dim group-data-[density=compact]/deck:hidden">
            {meta.note}
          </p>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain px-3 pt-3 pb-16 [scrollbar-color:var(--v4-line)_transparent] [scrollbar-width:thin]">
          <div className="flex flex-col gap-2.5 group-data-[density=compact]/deck:gap-1.5">
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}
