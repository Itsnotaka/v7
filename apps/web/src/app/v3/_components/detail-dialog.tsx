"use client";

import { Dialog } from "@base-ui/react/dialog";
import {
  IconArrowUpRight,
  IconCrossMedium,
} from "@central-icons-react/round-outlined-radius-2-stroke-1.5";
import { Tooltip } from "@v7/ui/components";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";

import { cn } from "cn";

import { hand } from "../_lib/fonts";

const action =
  "pointer-events-auto grid size-10 place-items-center rounded-full bg-v3-surface text-v3-fg shadow-sm ring-1 ring-black/5 transition-[background-color,scale] outline-none hover:bg-v3-fill focus-visible:ring-2 focus-visible:ring-ui-accent active:scale-95";

/**
 * Shell for intercepted detail routes. Closing plays the exit transition first, then pops
 * history so the board underneath is exactly where the visitor left it.
 */
export function DetailDialog({
  title,
  href,
  children,
}: {
  title: string;
  /** Canonical URL; loading it directly skips interception and renders the full page. */
  href: string;
  children: ReactNode;
}) {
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
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/35 backdrop-blur-md transition-opacity duration-300 ease-ui-float data-ending-style:opacity-0 data-starting-style:opacity-0" />
        {/* The popup spans the viewport but ignores the pointer, so clicks in the margins
            reach the backdrop and dismiss. Only the card and the actions take input. */}
        <Dialog.Popup
          className={cn(
            hand.variable,
            "group pointer-events-none fixed inset-0 z-50 outline-none transition-opacity duration-300 ease-ui-float data-ending-style:opacity-0 data-starting-style:opacity-0",
          )}
        >
          <div className="pointer-events-auto absolute inset-x-4 top-10 bottom-10 mx-auto flex max-w-5xl flex-col overflow-hidden rounded-3xl bg-v3-canvas text-v3-fg shadow-2xl ring-1 ring-black/5 transition-transform duration-300 ease-ui-float group-data-ending-style:translate-y-6 group-data-starting-style:translate-y-6 max-md:inset-x-0 max-md:top-16 max-md:bottom-0 max-md:rounded-b-none">
            <Dialog.Title className="sr-only">{title}</Dialog.Title>
            <div className="flex-1 overflow-y-auto overscroll-contain">{children}</div>
          </div>

          <div className="absolute top-4 right-4 flex gap-2 max-md:top-3">
            <Tooltip label="View fullscreen" side="bottom">
              {/* A plain anchor forces a hard load, which renders the standalone page. */}
              <a href={href} aria-label="View fullscreen" className={action}>
                <IconArrowUpRight size={18} />
              </a>
            </Tooltip>
            <Dialog.Close aria-label="Close" className={action}>
              <IconCrossMedium size={18} />
            </Dialog.Close>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
