"use client";

import type { Transition } from "motion/react";
import type { ImageLoader } from "next/image";

import { IconChevronLeftMedium } from "@central-icons-react/round-outlined-radius-2-stroke-1.5/IconChevronLeftMedium";
import { IconChevronRightMedium } from "@central-icons-react/round-outlined-radius-2-stroke-1.5/IconChevronRightMedium";
import { IconCrossMedium } from "@central-icons-react/round-outlined-radius-2-stroke-1.5/IconCrossMedium";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import Image from "next/image";
import { useRef, useState } from "react";

import { cn } from "~/lib/cn";

import type { Roll } from "./rolls";
import type { Scope } from "./tile";

import { Fan, fanScope, pickFan } from "./fan";
import { InfiniteCanvas } from "./infinity";
import { layoutKey, printSizes, Tile } from "./tile";

const grow = { duration: 0.4, ease: [0.23, 1, 0.32, 1] } satisfies Transition;

const fade = { duration: 0.3, ease: "easeOut" } satisfies Transition;

const slide = { type: "spring", duration: 0.3, bounce: 0 } satisfies Transition;

const viewerSizes = "(min-width: 1072px) 1008px, 100vw";

const firstScreen = 6;

const surface = "border border-transparent bg-paper text-type shadow-control";

const glass = "border border-transparent bg-paper/85 text-type shadow-control backdrop-blur-md";

const control =
  "grid size-10 shrink-0 place-items-center rounded-full focus-ring-0 outline-stage transition-[scale,background-color] enabled:hover:bg-paper-sunk disabled:opacity-30 motion-safe:enabled:active:scale-96";

const layouts = { grid: "Grid", infinity: "Infinity" } as const;

type Layout = keyof typeof layouts;

type View = { index: number; scope: Scope; stepped: boolean };

export function Prints(props: { chapter: string; origin: string; rolls: readonly Roll[] }) {
  const prints = props.rolls.flatMap((roll) => roll.prints);
  const [layout, setLayout] = useState<Layout>("grid");
  const [view, setView] = useState<View | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const shown = view ? prints[view.index] : undefined;
  const roll = shown ? props.rolls.find((entry) => entry.prints.includes(shown)) : undefined;
  const loader = (({ src, width }) =>
    `${props.origin}/c_limit,w_${width}/f_auto/q_auto/${src}`) satisfies ImageLoader;

  const open = (index: number, scope: Scope) => {
    if (!dialog.current?.open) dialog.current?.showModal();
    setView({ index, scope, stepped: false });
  };

  const lifted = (index: number, scope: Scope) => view?.index === index && view.scope === scope;

  const step = (delta: number) =>
    setView((current) =>
      current && prints[current.index + delta]
        ? { ...current, index: current.index + delta, stepped: true }
        : current,
    );

  return (
    <MotionConfig transition={grow} reducedMotion="user">
      <div className="overflow-x-clip px-6 pt-4 pb-10 sm:pb-16">
        <Fan prints={pickFan(prints)} loader={loader} onOpen={open} />
      </div>

      <div className="sticky top-4 z-10 flex flex-wrap items-center justify-center gap-2 px-6">
        <Switch value={layout} onChange={setLayout} />
        {layout === "grid" && props.rolls.length > 1 ? (
          <nav aria-label="Years" className={cn("flex rounded-full p-1", glass)}>
            {props.rolls.map((entry) => (
              <a
                key={entry.id}
                href={`#${entry.id}`}
                className="flex h-9 items-center rounded-full px-3.5 text-ui font-medium text-type-muted tabular-nums focus-ring-0 outline-stage transition-colors hover:bg-paper-sunk hover:text-type"
              >
                {entry.title}
              </a>
            ))}
          </nav>
        ) : null}
      </div>

      <div className="mx-4 wide:mx-auto wide:w-frame">
        {layout === "grid" ? (
          props.rolls.map((entry) => (
            <section
              key={entry.id}
              id={entry.id}
              aria-labelledby={`${entry.id}-title`}
              className="@container scroll-mt-24 pt-14 first:pt-10"
            >
              <header className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-ink/25 pb-3 text-ink">
                <h2 id={`${entry.id}-title`} className="text-heading font-medium tabular-nums">
                  {entry.title}
                </h2>
                <p className="text-caption text-ink-muted">{entry.summary}</p>
              </header>

              <ol className="flex flex-wrap gap-3 pt-6 [--row:calc(100cqw/1.55)] after:grow-1000 @lg:gap-5 @lg:pt-8 @lg:[--row:calc((100cqw-1.25rem)/3.05)] @4xl:[--row:calc((100cqw-2.5rem)/4.55)]">
                {entry.prints.map((print) => {
                  const index = prints.indexOf(print);
                  const ratio = print.width / print.height;

                  return (
                    <li
                      key={print.id}
                      style={{
                        flexGrow: ratio,
                        flexBasis: `calc(var(--row) * ${ratio})`,
                        maxWidth: `min(100%, calc(var(--row) * ${ratio * 1.5}))`,
                      }}
                      className="h-(--row)"
                    >
                      <Tile
                        print={print}
                        scope="grid"
                        loader={loader}
                        lifted={lifted(index, "grid")}
                        preload={index < firstScreen}
                        onOpen={() => open(index, "grid")}
                        className="size-full"
                      />
                    </li>
                  );
                })}
              </ol>
            </section>
          ))
        ) : (
          <div className="pt-8">
            <InfiniteCanvas prints={prints} loader={loader} lifted={lifted} onOpen={open} />
          </div>
        )}
      </div>

      <dialog
        ref={dialog}
        aria-label={view && shown ? `Frame ${view.index + 1} of ${prints.length}` : undefined}
        onCancel={(event) => {
          event.preventDefault();
          setView(null);
        }}
        onClose={() => setView(null)}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") step(-1);
          if (event.key === "ArrowRight") step(1);
        }}
        className="fixed inset-0 m-0 size-full max-h-none max-w-none overflow-hidden border-0 bg-transparent p-0 text-type backdrop:bg-transparent"
      >
        <AnimatePresence onExitComplete={() => dialog.current?.close()}>
          {view && shown ? (
            <motion.div key="viewer" className="absolute inset-0" exit={{ opacity: 1 }}>
              <motion.div
                aria-hidden="true"
                onClick={() => setView(null)}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={fade}
                className="absolute inset-0 bg-paper/70 backdrop-blur-sm"
              />

              <figure className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-4 pt-16 pb-24 sm:px-8">
                <div
                  style={{
                    width: `min(1008px, 100%, calc((100dvh - 12rem) * ${shown.width / shown.height}))`,
                  }}
                  className="pointer-events-auto flex flex-col gap-3"
                >
                  <motion.div
                    key={shown.id}
                    layoutId={view.scope === fanScope ? undefined : layoutKey(view.scope, shown)}
                    initial={
                      view.stepped
                        ? { opacity: 0 }
                        : view.scope === fanScope
                          ? { opacity: 0, scale: 0.96 }
                          : undefined
                    }
                    animate={{ opacity: 1, scale: 1 }}
                    exit={view.scope === fanScope ? { opacity: 0, scale: 0.96 } : undefined}
                    transition={view.stepped ? { layout: { duration: 0 }, opacity: fade } : grow}
                    style={{ aspectRatio: `${shown.width} / ${shown.height}` }}
                    className="relative w-full bg-type/5"
                  >
                    <Image
                      loader={loader}
                      src={shown.path}
                      alt=""
                      fill
                      sizes={printSizes}
                      className="object-cover"
                    />
                    <Image
                      loader={loader}
                      src={shown.path}
                      alt={shown.alt}
                      fill
                      sizes={viewerSizes}
                      className="object-cover"
                    />
                  </motion.div>
                  <motion.figcaption
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={fade}
                    className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 text-ui"
                  >
                    <span className="flex flex-wrap items-baseline gap-x-3">
                      <span className="font-medium">{shown.date}</span>
                      <span className="text-type-muted">
                        {[shown.camera, shown.exposure].filter(Boolean).join(" · ")}
                      </span>
                    </span>
                    {roll ? (
                      <span className="text-type-muted tabular-nums">{roll.title}</span>
                    ) : null}
                  </motion.figcaption>
                </div>
              </figure>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={fade}
                className="absolute top-5 right-5 flex items-center gap-3 lg:top-8 lg:right-8"
              >
                <kbd
                  aria-hidden="true"
                  className="hidden rounded-md bg-paper/60 px-1.5 py-0.5 text-kicker text-type-muted ring-1 ring-rule ring-inset lg:block"
                >
                  Esc
                </kbd>
                <button
                  type="button"
                  ref={(node) => node?.focus()}
                  onClick={() => setView(null)}
                  aria-label="Close"
                  aria-keyshortcuts="Escape"
                  className={cn(control, surface)}
                >
                  <IconCrossMedium aria-hidden="true" className="size-5" />
                </button>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={fade}
                className={cn(
                  "absolute bottom-[calc(24px+env(safe-area-inset-bottom))] left-1/2 flex h-10 w-[min(380px,100%-48px)] -translate-x-1/2 items-center rounded-full text-caption",
                  surface,
                )}
              >
                <Arrow direction="previous" disabled={view.index === 0} onClick={() => step(-1)} />
                <span className="min-w-0 flex-1 truncate text-center">
                  <span className="text-type-muted">{props.chapter} › </span>
                  <span className="tabular-nums">
                    {view.index + 1} of {prints.length}
                  </span>
                </span>
                <Arrow
                  direction="next"
                  disabled={view.index === prints.length - 1}
                  onClick={() => step(1)}
                />
              </motion.div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </dialog>
    </MotionConfig>
  );
}

function Arrow(props: { direction: "previous" | "next"; disabled: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={props.onClick}
      disabled={props.disabled}
      aria-label={props.direction === "previous" ? "Previous photo" : "Next photo"}
      aria-keyshortcuts={props.direction === "previous" ? "ArrowLeft" : "ArrowRight"}
      className={cn(control, "-m-px")}
    >
      {props.direction === "previous" ? (
        <IconChevronLeftMedium aria-hidden="true" className="size-5" />
      ) : (
        <IconChevronRightMedium aria-hidden="true" className="size-5" />
      )}
    </button>
  );
}

function Switch(props: { value: Layout; onChange: (layout: Layout) => void }) {
  return (
    <div role="group" aria-label="Layout" className={cn("flex gap-0.5 rounded-full p-1", glass)}>
      {(Object.keys(layouts) as Layout[]).map((option) => {
        const active = option === props.value;

        return (
          <button
            key={option}
            type="button"
            aria-pressed={active}
            onClick={() => props.onChange(option)}
            className={cn(
              "relative h-9 rounded-full px-4 text-ui font-medium focus-ring-0 outline-stage transition-colors",
              active ? "text-type" : "text-type-muted hover:text-type",
            )}
          >
            {active ? (
              <motion.span
                layoutId="layout-thumb"
                transition={slide}
                className="absolute inset-0 rounded-full bg-paper-sunk"
              />
            ) : null}
            <span className="relative">{layouts[option]}</span>
          </button>
        );
      })}
    </div>
  );
}
