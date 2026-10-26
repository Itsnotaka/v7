import {
  IconChevronLeft,
  IconChevronRight,
} from "@central-icons-react/round-outlined-radius-2-stroke-1.5";
import Link from "next/link";

import { cn } from "cn";

import type { DeckRoute } from "../_lib/deck";

const step =
  "inline-flex items-center gap-1 rounded-[3px] px-2 py-1.5 font-v4-mono text-[11px] tracking-[0.1em] text-v4-dim uppercase outline-none transition-colors hover:bg-v4-raise hover:text-v4-text focus-visible:outline-2 focus-visible:outline-v4-violet";

/** Header for standalone pages: the same strip identity as the panel, with page-level stepping. */
export function SheetHeader({
  code,
  tone,
  title,
  position,
  prev,
  next,
}: {
  code: string;
  tone: string;
  title: string;
  position: string;
  prev: DeckRoute;
  next: DeckRoute;
}) {
  return (
    <header className="border-b border-v4-line px-5 pt-10 pb-6 md:px-8">
      <div className="flex items-center justify-between gap-3">
        <span className={cn("rounded-[3px] px-2 py-1 font-v4-mono text-xs font-bold text-v4-ink", tone)}>
          {code}
        </span>
        <span className="font-v4-mono text-xs text-v4-faint tabular-nums">{position}</span>
      </div>
      <h1 className="mt-4 text-4xl/tight font-semibold text-balance v4-casual">{title}</h1>
      <nav aria-label="Step through bay" className="mt-5 flex gap-2">
        <Link href={prev} className={step}>
          <IconChevronLeft size={14} />
          Previous
        </Link>
        <Link href={next} className={step}>
          Next
          <IconChevronRight size={14} />
        </Link>
      </nav>
    </header>
  );
}
