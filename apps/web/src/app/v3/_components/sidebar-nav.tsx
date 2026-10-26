"use client";

import { motion } from "motion/react";
import { useEffect, useRef } from "react";

import { cn } from "cn";

import type { NavItem } from "../_lib/site";

import { useBoard } from "./board";

export function SidebarNav({ items, className }: { items: NavItem[]; className?: string }) {
  const board = useBoard();
  const nav = useRef<HTMLElement>(null);

  // On mobile the nav is a horizontal strip; keep the active item in view as columns swipe.
  useEffect(() => {
    const node = nav.current;
    const item = node?.querySelector<HTMLElement>(`[data-item="${board.active}"]`);

    if (!node || !item || node.scrollWidth <= node.clientWidth) return;

    node.scrollTo({ left: item.offsetLeft - 8, behavior: "smooth" });
  }, [board.active]);

  return (
    <nav
      ref={nav}
      aria-label="Sections"
      className={cn(
        "relative flex gap-1 px-5 [scrollbar-width:none] max-md:overflow-x-auto max-md:px-3 max-md:pb-3 md:flex-col",
        className,
      )}
    >
      {items.map((item) => {
        const active = board.active === item.id;

        return (
          <button
            key={item.id}
            type="button"
            data-item={item.id}
            aria-current={active || undefined}
            onClick={() => board.focus(item.id)}
            className={cn(
              "relative isolate inline-flex shrink-0 items-center self-start rounded-full px-3 py-1 text-lg/6 whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ui-accent",
              active ? "font-medium text-v3-fg" : "text-v3-muted hover:text-v3-fg",
              item.mobileOnly && "md:hidden",
            )}
          >
            {active ? (
              <motion.span
                layoutId="v3-nav-pill"
                aria-hidden
                className="absolute inset-0 -z-10 rounded-full bg-v3-fill"
                transition={{ type: "spring", bounce: 0.15, duration: 0.4 }}
              />
            ) : null}
            {item.label}
          </button>
        );
      })}
    </nav>
  );
}
