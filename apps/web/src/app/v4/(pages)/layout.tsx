import type { ReactNode } from "react";

import { IconChevronLeft } from "@central-icons-react/round-outlined-radius-2-stroke-1.5";
import Link from "next/link";

import { name } from "~/app/v3/_lib/site";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-v4-bg font-v4-display text-v4-text v4-linear">
      <header className="sticky top-0 z-40 flex h-12 items-center gap-3 border-b border-v4-line bg-v4-bg/90 px-4 backdrop-blur-md">
        <Link
          href="/v4"
          className="inline-flex items-center gap-1 rounded-[3px] px-2 py-1.5 font-v4-mono text-[11px] tracking-[0.1em] text-v4-dim uppercase outline-none transition-colors hover:bg-v4-raise hover:text-v4-text focus-visible:outline-2 focus-visible:outline-v4-violet"
        >
          <IconChevronLeft size={14} />
          Deck
        </Link>
        <span className="grid h-7 place-items-center rounded-[3px] bg-v4-lime px-1.5 font-v4-mono text-xs font-bold text-v4-ink">
          DF
        </span>
        <span className="text-lg font-semibold v4-casual">{name}</span>
      </header>
      <main className="mx-auto w-full max-w-3xl pb-24">{children}</main>
    </div>
  );
}
