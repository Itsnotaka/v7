"use client";

import { IconArrowLeft } from "@central-icons-react/round-outlined-radius-2-stroke-1.5/IconArrowLeft";
import { IconArrowRight } from "@central-icons-react/round-outlined-radius-2-stroke-1.5/IconArrowRight";
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
  type MotionValue,
} from "motion/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useRef, type RefObject } from "react";

import type { Chapter } from "~/lib/chapters";

import { LogoMark } from "~/components/ui/logo-mark";
import { markOf } from "~/content/logo-artwork";
import { cn } from "~/lib/cn";
import { neighboursOf, type Direction, type Neighbour } from "~/lib/neighbours";
import { useMountEffect } from "~/lib/use-mount-effect";

import { owned, useChapterSwipe, type Wheel } from "./use-chapter-swipe";

const keys = { ArrowLeft: "back", ArrowRight: "forward" } as const;

type Neighbours = NonNullable<ReturnType<typeof neighboursOf>>;

export function ChapterEdges(props: { chapters: Chapter[] }) {
  const pathname = usePathname();
  const wheel = useRef<Wheel | undefined>(undefined);
  const neighbours = neighboursOf(props.chapters, pathname);
  if (!neighbours || neighbours.here === 0) return null;

  return <Edges key={pathname} active={neighbours} wheel={wheel} />;
}

function Edges(props: { active: Neighbours; wheel: RefObject<Wheel | undefined> }) {
  const { active } = props;
  const router = useRouter();
  const back = useMotionValue(0);
  const forward = useMotionValue(0);

  const go = (direction: Direction) => {
    const neighbour = direction === "back" ? active.previous : active.next;
    router.push(neighbour.href, { transitionTypes: neighbour.transitionTypes });
  };

  useChapterSwipe({ charges: { back, forward }, go, wheel: props.wheel });

  useMountEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const direction = keys[event.key as keyof typeof keys];
      if (!direction || event.defaultPrevented || event.repeat) return;
      if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
      if (event.target instanceof Element && event.target.closest(owned)) return;
      if (document.querySelector("dialog[open]")) return;

      event.preventDefault();
      go(direction);
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <>
      <Edge neighbour={active.previous} direction="back" charge={back} />
      <Edge neighbour={active.next} direction="forward" charge={forward} />
    </>
  );
}

let narrow: MediaQueryList | undefined;

function isNarrow() {
  narrow ??= window.matchMedia("(width < 52.5rem)");
  return narrow.matches;
}

function Edge(props: { neighbour: Neighbour; direction: Direction; charge: MotionValue<number> }) {
  const back = props.direction === "back";
  const Arrow = back ? IconArrowLeft : IconArrowRight;
  const mark = markOf(props.neighbour.slug);
  const { chapter } = props.neighbour;
  const inward = back ? 1 : -1;
  const surface = useRef<HTMLDivElement>(null);

  const fill = useTransform(props.charge, [0, 1], [0, 1]);
  const lit = useTransform(props.charge, [0, 0.02], [0, 1]);
  const x = useTransform(props.charge, (charge) => {
    if (charge === 0) return 0;
    if (isNarrow()) return -inward * (1 - Math.min(charge, 1)) * 40;
    return inward * charge * 12;
  });
  const opacity = useTransform(props.charge, (charge) =>
    charge === 0 || !isNarrow() ? 1 : Math.min(charge * 6, 1),
  );

  useMotionValueEvent(props.charge, "change", (charge) => {
    const node = surface.current;
    if (!node) return;
    node.toggleAttribute("data-charging", charge > 0);
    node.toggleAttribute("data-charged", charge >= 1);
  });

  return (
    <div
      ref={surface}
      data-edge={props.direction}
      className={cn(
        "group/gutter pointer-events-none fixed inset-y-0 z-20 flex w-gutter items-center justify-center select-none max-wide:invisible max-wide:data-charging:visible wide:pointer-events-auto wide:cursor-grab wide:data-dragging:cursor-grabbing",
        back ? "left-0" : "right-0",
      )}
    >
      <motion.div style={{ x, opacity, willChange: "transform, opacity" }}>
        <Link
          href={props.neighbour.href}
          prefetch
          draggable={false}
          transitionTypes={props.neighbour.transitionTypes}
          aria-keyshortcuts={back ? "ArrowLeft" : "ArrowRight"}
          className="group/edge relative flex size-11 items-center justify-center rounded-full border border-ink/25 text-ink/60 focus-ring-2 outline-ink transition-colors group-data-charged/gutter:border-ink group-data-charged/gutter:bg-ink group-data-charged/gutter:text-stage group-data-dragging/gutter:cursor-grabbing hover:border-ink hover:bg-ink hover:text-stage focus-visible:border-ink focus-visible:bg-ink focus-visible:text-stage"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 44 44"
            className={cn(
              "pointer-events-none absolute -top-px -left-px size-11 -rotate-90 overflow-visible",
              back && "-scale-y-100",
            )}
          >
            <motion.circle
              cx="22"
              cy="22"
              r="21.25"
              fill="none"
              strokeWidth="1.5"
              strokeLinecap="round"
              className="stroke-ink"
              style={{ pathLength: fill, opacity: lit }}
            />
          </svg>
          <Arrow aria-hidden="true" className="size-5" />
          <span
            className={cn(
              "pointer-events-none absolute top-1/2 flex h-8 -translate-y-1/2 items-center gap-2 rounded-full bg-night px-3 whitespace-nowrap text-ink opacity-0 shadow-control transition group-hover/edge:translate-x-0 group-hover/edge:opacity-100 group-focus-visible/edge:translate-x-0 group-focus-visible/edge:opacity-100 group-data-charging/gutter:translate-x-0 group-data-charging/gutter:opacity-100 motion-reduce:translate-x-0",
              back ? "left-full ml-3 -translate-x-1" : "right-full mr-3 translate-x-1",
            )}
          >
            <span className="sr-only">{props.neighbour.caption}: </span>
            <span className="flex items-center gap-1.5 text-caption font-medium">
              {mark ? <LogoMark mark={mark} size="label" /> : null}
              {chapter.title}
            </span>
          </span>
        </Link>
      </motion.div>
    </div>
  );
}
