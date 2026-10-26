"use client";

import { IconChevronRightSmall } from "@central-icons-react/round-outlined-radius-2-stroke-1.5";
import type { Route } from "next";

import Link from "next/link";
import { useState, type CSSProperties, type ReactNode } from "react";

import { cn } from "cn";

import { useBoard } from "./board";
import { ColumnResizer, useColumnWidth } from "./column-width";

type ColumnProps = {
  id: string;
  title: string;
  href?: Route;
  description?: string;
  actions?: ReactNode;
  /** Render without the title block (the mobile About column). */
  headless?: boolean;
  className?: string;
  children: ReactNode;
};

export function Column(props: ColumnProps) {
  const board = useBoard();
  const width = useColumnWidth(props.id);
  const [scrolled, setScrolled] = useState(false);

  return (
    <section
      aria-label={props.title}
      data-column={props.id}
      data-flash={board.flash === props.id || undefined}
      style={{ "--column-width": `${width}px` } as CSSProperties}
      className={cn(
        "relative flex h-full shrink-0 snap-start flex-col overflow-hidden border-v3-line data-flash:animate-v3-flash max-md:w-full md:w-(--column-width) md:border-r",
        props.className,
      )}
    >
      <div
        aria-hidden
        data-visible={scrolled || undefined}
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-16 bg-linear-to-b from-v3-canvas to-transparent opacity-0 transition-opacity duration-200 data-visible:opacity-100"
      />

      <div
        onScroll={(event) => setScrolled(event.currentTarget.scrollTop > 4)}
        className="h-full overflow-x-hidden overflow-y-auto overscroll-y-contain px-8 pt-8 pb-24 max-md:px-5 max-md:pt-6"
      >
        {props.headless ? null : (
          <header className="border-b border-v3-line pb-8">
            <div className="flex min-h-9 items-center justify-between gap-4">
              <h2 className="text-2xl font-semibold text-v3-fg">
                {props.href ? (
                  <Link
                    href={props.href}
                    className="group/title inline-flex items-center gap-1 transition-colors hover:text-v3-muted"
                  >
                    {props.title}
                    <IconChevronRightSmall
                      size={20}
                      className="text-v3-subtle transition-transform duration-200 group-hover/title:translate-x-0.5"
                    />
                  </Link>
                ) : (
                  props.title
                )}
              </h2>
              {props.actions}
            </div>
            {props.description ? (
              <p className="mt-4 text-lg/[1.6] text-pretty text-v3-ink">{props.description}</p>
            ) : null}
          </header>
        )}

        <div className={cn("flex flex-col gap-8", !props.headless && "mt-8")}>{props.children}</div>
      </div>

      <ColumnResizer id={props.id} label={props.title} />
    </section>
  );
}
