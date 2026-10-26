"use client";

import { createContext, use, useEffect, useRef, useState, type ReactNode } from "react";

type BoardValue = {
  active: string | null;
  flash: string | null;
  focus: (id: string) => void;
};

const BoardContext = createContext<BoardValue | null>(null);

export function useBoard() {
  const board = use(BoardContext);

  if (!board) throw new Error("useBoard must be used inside <Board>");

  return board;
}

const SETTLE_MS = 120;
const FLASH_MS = 700;

/**
 * The active column is the one whose left edge sits closest to the scroll position.
 * Columns past the scroll limit can never reach the edge, so their target is clamped and
 * ties go to the column the visitor asked for.
 */
function pickColumn(scroller: HTMLElement, intent: string | null) {
  const columns = [...scroller.querySelectorAll<HTMLElement>("[data-column]")].filter(
    (column) => column.offsetWidth > 0,
  );
  const max = scroller.scrollWidth - scroller.clientWidth;
  const distance = (column: HTMLElement) =>
    Math.abs(Math.min(column.offsetLeft, max) - scroller.scrollLeft);
  const closest = Math.min(...columns.map(distance));
  const ties = columns.filter((column) => distance(column) - closest < 1);
  const match = ties.find((column) => column.dataset.column === intent) ?? ties[0];

  return match?.dataset.column ?? null;
}

export function Board({ sidebar, children }: { sidebar: ReactNode; children: ReactNode }) {
  const scroller = useRef<HTMLElement>(null);
  const intent = useRef<string | null>(null);
  const programmatic = useRef(false);
  const flashTimer = useRef(0);
  const [active, setActive] = useState<string | null>(null);
  const [flash, setFlash] = useState<string | null>(null);

  useEffect(() => {
    const node = scroller.current;

    if (!node) return;

    let frame = 0;
    let settle = 0;

    const sync = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setActive(pickColumn(node, intent.current)));
    };

    // Smooth scrolls triggered by the nav would sweep the indicator across every column
    // in between, so wait for them to settle before reading the position again.
    const onScroll = () => {
      if (!programmatic.current) {
        sync();
        return;
      }

      window.clearTimeout(settle);
      settle = window.setTimeout(() => {
        programmatic.current = false;
        sync();
      }, SETTLE_MS);
    };

    sync();
    node.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", sync);

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(settle);
      node.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", sync);
    };
  }, []);

  useEffect(() => () => window.clearTimeout(flashTimer.current), []);

  const focus = (id: string) => {
    const node = scroller.current;
    const column = node?.querySelector<HTMLElement>(`[data-column="${id}"]`);

    if (!node || !column) return;

    const target = Math.min(column.offsetLeft, node.scrollWidth - node.clientWidth);

    intent.current = id;
    setActive(id);
    setFlash(id);
    window.clearTimeout(flashTimer.current);
    flashTimer.current = window.setTimeout(() => setFlash(null), FLASH_MS);

    if (Math.abs(target - node.scrollLeft) < 1) return;

    programmatic.current = true;
    node.scrollTo({
      left: target,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  };

  return (
    <BoardContext value={{ active, flash, focus }}>
      <div data-v3-board className="flex h-dvh bg-v3-canvas text-v3-fg max-md:flex-col">
        {sidebar}
        <main
          ref={scroller}
          className="relative flex min-h-0 flex-1 snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain max-md:[scrollbar-width:none]"
        >
          {children}
        </main>
      </div>
    </BoardContext>
  );
}
