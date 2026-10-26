"use client";

import { Dialog } from "@base-ui/react/dialog";
import {
  IconArrowUpRight,
  IconChevronLeft,
  IconChevronRight,
  IconCrossMedium,
} from "@central-icons-react/round-outlined-radius-2-stroke-1.5";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useEffectEvent, useState, type ReactNode } from "react";

import { cn } from "cn";

import type { DeckRoute } from "../_lib/deck";

/**
 * Inspection panel for intercepted routes. It lives in the intercepted segment's layout, so
 * stepping between items swaps only the page inside and the slide-in plays once.
 */
export function Panel({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [open, setOpen] = useState(true);

  return (
    <Dialog.Root
      open={open}
      onOpenChange={setOpen}
      onOpenChangeComplete={(next) => {
        if (!next) router.back();
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-[oklch(0.1_0.03_294/0.55)] transition-opacity duration-300 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup className="fixed inset-y-0 right-0 z-50 flex w-[min(44rem,100vw)] flex-col border-l border-v4-line bg-v4-rack font-v4-display text-v4-text shadow-[-24px_0_48px_rgb(0_0_0/45%)] outline-none transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] v4-linear data-ending-style:translate-x-full data-starting-style:translate-x-full">
          {children}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

const action =
  "grid size-8 place-items-center rounded-[3px] text-v4-dim outline-none transition-colors hover:bg-v4-raise hover:text-v4-text focus-visible:outline-2 focus-visible:outline-v4-violet";

export function PanelBar({
  code,
  tone,
  title,
  position,
  prev,
  next,
  href,
}: {
  code: string;
  tone: string;
  title: string;
  position: string;
  prev: DeckRoute;
  next: DeckRoute;
  /** Canonical URL; loading it directly renders the standalone page. */
  href: DeckRoute;
}) {
  const router = useRouter();

  // Replace instead of push so Back always closes the panel instead of stepping through the bay.
  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.target instanceof HTMLElement && event.target.closest("input, textarea, select")) return;

    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    const target =
      key === "j" || key === "ArrowRight" ? next : key === "k" || key === "ArrowLeft" ? prev : null;

    if (!target) return;

    event.preventDefault();
    router.replace(target, { scroll: false });
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => onKeyDown(event);

    window.addEventListener("keydown", listener);

    return () => window.removeEventListener("keydown", listener);
  }, []);

  return (
    <header className="flex shrink-0 items-center gap-3 border-b border-v4-line px-4 py-3">
      <span className={cn("rounded-[3px] px-2 py-1 font-v4-mono text-xs font-bold text-v4-ink", tone)}>
        {code}
      </span>
      <Dialog.Title className="min-w-0 flex-1 truncate text-lg font-semibold v4-casual">
        {title}
      </Dialog.Title>
      <span className="font-v4-mono text-xs text-v4-faint tabular-nums max-sm:hidden">{position}</span>
      <div className="flex items-center gap-0.5">
        <Link href={prev} replace scroll={false} aria-label="Previous in bay" className={action}>
          <IconChevronLeft size={16} />
        </Link>
        <Link href={next} replace scroll={false} aria-label="Next in bay" className={action}>
          <IconChevronRight size={16} />
        </Link>
        {/* A plain anchor forces a hard load, which renders the standalone page. */}
        <a href={href} aria-label="Open as page" className={action}>
          <IconArrowUpRight size={16} />
        </a>
        <Dialog.Close aria-label="Close" className={action}>
          <IconCrossMedium size={16} />
        </Dialog.Close>
      </div>
    </header>
  );
}

export function PanelBody({ children }: { children: ReactNode }) {
  return <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{children}</div>;
}

export function PanelSkeleton() {
  return (
    <div aria-hidden className="flex flex-col gap-4 p-4">
      <div className="h-8 w-2/3 rounded-[3px] bg-v4-raise" />
      <div className="aspect-[16/10] rounded-[3px] bg-v4-raise" />
      <div className="h-4 w-full rounded-[3px] bg-v4-raise" />
      <div className="h-4 w-4/5 rounded-[3px] bg-v4-raise" />
    </div>
  );
}
