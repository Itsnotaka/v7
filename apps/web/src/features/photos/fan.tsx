"use client";

import type { ImageLoader } from "next/image";

import { motion } from "motion/react";
import Image from "next/image";
import { useLayoutEffect, useRef, useState } from "react";

import type { Print } from "./rolls";
import type { Scope } from "./tile";

export const fanScope: Scope = "fan";

type Lay = { offset: number; spread: number };

const deal = { type: "spring", duration: 0.8, bounce: 0 } as const;

const ease = { type: "spring", duration: 0.45, bounce: 0 } as const;

type Pose = "hidden" | "rest" | "open" | "lift";

function pose(state: Pose, { offset, spread }: Lay) {
  const reach = state === "rest" ? spread : spread * 1.22;

  if (state === "hidden") return { opacity: 0, x: 0, y: 80, rotate: offset * 2 };
  if (state === "lift") return { opacity: 1, x: reach * offset, y: -14, rotate: offset * 2 };

  return {
    opacity: 1,
    x: reach * offset,
    y: Math.abs(offset) * (state === "rest" ? 12 : 16),
    rotate: offset * (state === "rest" ? 6 : 8),
  };
}

/**
 * A handful of prints dealt across the top of the page. Each one opens in the viewer, which fades
 * in rather than growing out of the print: a shared-element morph can't measure through the
 * rotation.
 */
export function Fan(props: {
  prints: readonly { print: Print; index: number }[];
  loader: ImageLoader;
  onOpen: (index: number, scope: Scope) => void;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const [spread, setSpread] = useState<number | null>(null);
  const [dealt, setDealt] = useState(false);
  const [open, setOpen] = useState(false);
  const [lifted, setLifted] = useState<number | null>(null);
  const middle = (props.prints.length - 1) / 2;

  useLayoutEffect(() => {
    const node = frame.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setSpread(Math.min(150, Math.round(entry.contentRect.width / 6.2)));
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={frame}
      onPointerEnter={(event) => event.pointerType === "mouse" && setOpen(true)}
      onPointerLeave={() => setOpen(false)}
      className="relative mx-auto flex h-52 w-full max-w-240 items-start justify-center sm:h-80"
    >
      {props.prints.map(({ print, index }, order) => {
        const offset = order - middle;
        const lay = { offset, spread: spread ?? 0 } satisfies Lay;
        const state: Pose =
          spread === null ? "hidden" : lifted === order ? "lift" : open ? "open" : "rest";

        return (
          <motion.button
            key={print.id}
            type="button"
            initial={pose("hidden", lay)}
            animate={pose(state, lay)}
            transition={dealt ? ease : { ...deal, delay: 0.2 + Math.abs(offset) * 0.07 }}
            onAnimationComplete={() => setDealt(true)}
            onPointerEnter={(event) => event.pointerType === "mouse" && setLifted(order)}
            onPointerLeave={() => setLifted((current) => (current === order ? null : current))}
            onFocus={(event) => event.currentTarget.matches(":focus-visible") && setLifted(order)}
            onBlur={() => setLifted((current) => (current === order ? null : current))}
            onClick={() => props.onOpen(index, fanScope)}
            aria-label={`Open ${print.alt}`}
            style={{
              aspectRatio: `${print.width} / ${print.height}`,
              "--z": props.prints.length - Math.abs(Math.round(offset * 2)),
              willChange: "transform",
            }}
            className="absolute top-0 z-(--z) h-40 cursor-zoom-in bg-ink p-1.5 shadow-print focus-ring-4 outline-ink hover:z-20 focus-visible:z-20 sm:h-64 sm:p-2"
          >
            <span className="relative block size-full overflow-hidden bg-night/10">
              <Image
                loader={props.loader}
                src={print.path}
                alt=""
                fill
                sizes="(min-width: 640px) 400px, 240px"
                preload
                draggable={false}
                className="object-cover"
              />
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}

/** Five prints from across the whole set, so the fan shows its range rather than one week. */
export function pickFan(prints: readonly Print[], count = 5) {
  if (prints.length <= count) return prints.map((print, index) => ({ print, index }));
  const step = (prints.length - 1) / (count - 1);

  return Array.from({ length: count }, (_, slot) => {
    const index = Math.round(slot * step);
    return { print: prints[index] as Print, index };
  });
}
