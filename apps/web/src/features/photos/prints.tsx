"use client";

import type { Transition } from "motion/react";
import type { ImageLoader } from "next/image";

import { AnimatePresence, MotionConfig, motion } from "motion/react";
import Image from "next/image";
import { useRef, useState } from "react";

import { sectionAnchor } from "~/features/sheet/section";

import type { Print, Roll } from "./rolls";

const grow = { duration: 0.4, ease: [0.23, 1, 0.32, 1] } satisfies Transition;

const fade = { duration: 0.3, ease: "easeOut" } satisfies Transition;

const printSizes = "(min-width: 1024px) 232px, (min-width: 640px) 40vw, 90vw";

const viewerSizes = "(min-width: 1072px) 1008px, 100vw";

const firstScreen = 4;

type View = { index: number; stepped: boolean };

/**
 * The photographs laid on the sheet as prints, a part per year, each captioned with what the
 * camera recorded. A print opens where it lies: it grows out of its slot over a paper scrim,
 * steps to its neighbours with the arrow keys or the buttons, and goes back to its slot on Esc,
 * the close button or a click on the scrim. `origin` is where the loader finds each print's
 * sizes on Cloudinary.
 */
export function Prints(props: { chapter: string; origin: string; rolls: readonly Roll[] }) {
  const prints = props.rolls.flatMap((roll) => roll.prints);
  const [view, setView] = useState<View | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const shown = view ? prints[view.index] : undefined;
  const roll = shown ? props.rolls.find((entry) => entry.prints.includes(shown)) : undefined;
  const loader = (({ src, width }) =>
    `${props.origin}/c_limit,w_${width}/f_auto/q_auto/${src}`) satisfies ImageLoader;

  const open = (index: number) => {
    if (!dialog.current?.open) dialog.current?.showModal();
    setView({ index, stepped: false });
  };

  const step = (delta: number) =>
    setView((current) =>
      current && prints[current.index + delta]
        ? { index: current.index + delta, stepped: true }
        : current,
    );

  return (
    <MotionConfig transition={grow} reducedMotion="user">
      {props.rolls.map((entry) => (
        <section
          key={entry.id}
          {...sectionAnchor(entry.id)}
          aria-labelledby={`${entry.id}-title`}
          className="scroll-mt-20 px-6 pt-18 sm:px-12 lg:px-24"
        >
          <header className="flex flex-col items-center gap-1 text-center">
            <p className="text-[15px]/5 font-medium tabular-nums">{entry.number}</p>
            <h2
              id={`${entry.id}-title`}
              className="text-[28px]/9 font-medium tracking-[-0.02em] sm:text-[32px]/10"
            >
              {entry.title}
            </h2>
            <p className="pt-1 text-[13px]/5 text-journey-text/60">{entry.summary}</p>
          </header>

          <ol className="grid grid-cols-1 gap-x-12 gap-y-10 pt-12 sm:grid-cols-2 lg:grid-cols-4">
            {entry.prints.map((print) => {
              const index = prints.indexOf(print);

              return (
                <li key={print.id} className="row-span-2 grid grid-rows-subgrid gap-y-3.5">
                  <button
                    type="button"
                    onClick={() => open(index)}
                    aria-label={`Open ${print.alt}`}
                    style={{
                      aspectRatio: `${print.width} / ${print.height}`,
                      width:
                        print.width >= print.height
                          ? "100%"
                          : `${(print.width / print.height) * 100}%`,
                    }}
                    className="block cursor-zoom-in self-end focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-journey-blue"
                  >
                    {view?.index === index ? null : (
                      <motion.span
                        layoutId={print.id}
                        className="relative block size-full bg-journey-text/5 shadow-[0_1px_0_#0000000f,0_12px_22px_-14px_#03124f73]"
                      >
                        <Image
                          loader={loader}
                          src={print.path}
                          alt=""
                          fill
                          sizes={printSizes}
                          preload={index < firstScreen}
                          className="object-cover"
                        />
                      </motion.span>
                    )}
                  </button>
                  <Caption print={print} />
                </li>
              );
            })}
          </ol>
        </section>
      ))}

      <dialog
        ref={dialog}
        aria-label={shown ? `Frame ${shown.number} of ${prints.length}` : undefined}
        onCancel={(event) => {
          event.preventDefault();
          setView(null);
        }}
        onClose={() => setView(null)}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") step(-1);
          if (event.key === "ArrowRight") step(1);
        }}
        className="fixed inset-0 m-0 size-full max-h-none max-w-none overflow-hidden border-0 bg-transparent p-0 font-journey-sans text-journey-text backdrop:bg-transparent"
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
                className="absolute inset-0 bg-journey-paper/70 backdrop-blur-sm"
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
                    layoutId={shown.id}
                    initial={view.stepped ? { opacity: 0 } : undefined}
                    animate={{ opacity: 1 }}
                    transition={view.stepped ? { layout: { duration: 0 }, opacity: fade } : grow}
                    style={{ aspectRatio: `${shown.width} / ${shown.height}` }}
                    className="relative w-full bg-journey-text/5"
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
                    className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 text-[15px]/5"
                  >
                    <span className="flex flex-wrap items-baseline gap-x-3">
                      <span className="font-semibold tabular-nums">{shown.number}</span>
                      <span>{shown.date}</span>
                      <span className="text-journey-text/70">
                        {[shown.camera, shown.exposure].filter(Boolean).join(" · ")}
                      </span>
                    </span>
                    {roll ? (
                      <span className="text-journey-text/70 tabular-nums">
                        {roll.number} · {roll.title}
                      </span>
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
                <span aria-hidden="true" className="hidden text-xs text-journey-text/70 lg:block">
                  Esc
                </span>
                <button
                  type="button"
                  ref={(node) => node?.focus()}
                  onClick={() => setView(null)}
                  aria-label="Close"
                  className="grid size-10 place-items-center rounded-full border border-journey-text/5 bg-journey-paper shadow-[0_14px_28px_-6px_#00000040] focus-visible:outline-2 focus-visible:outline-journey-blue"
                >
                  <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4">
                    <path
                      d="M4 4l8 8M12 4l-8 8"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={fade}
                className="absolute bottom-[calc(24px+env(safe-area-inset-bottom))] left-1/2 flex h-10 w-[min(380px,100%-48px)] -translate-x-1/2 items-center rounded-full border border-journey-text/5 bg-journey-paper text-sm shadow-[0_14px_28px_-6px_#00000040]"
              >
                <Arrow direction="previous" disabled={view.index === 0} onClick={() => step(-1)} />
                <span className="min-w-0 flex-1 truncate text-center">
                  <span className="text-journey-text/55">{props.chapter} › </span>
                  <span className="tabular-nums">
                    {shown.number} of {prints.length}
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

function Caption(props: { print: Print }) {
  return (
    <div className="flex flex-col gap-0.5 self-start">
      <p className="flex items-baseline gap-2.5 text-[13px]/4.5">
        <span className="font-semibold tabular-nums">{props.print.number}</span>
        <span>{props.print.date}</span>
      </p>
      {props.print.camera ? (
        <p className="text-xs/4.25 text-journey-text/70">{props.print.camera}</p>
      ) : null}
      {props.print.exposure ? (
        <p className="text-xs/4.25 text-journey-text/70 tabular-nums">{props.print.exposure}</p>
      ) : null}
    </div>
  );
}

function Arrow(props: { direction: "previous" | "next"; disabled: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={props.onClick}
      disabled={props.disabled}
      aria-label={props.direction === "previous" ? "Previous photo" : "Next photo"}
      className="grid size-10 shrink-0 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-journey-blue disabled:opacity-30"
    >
      <span aria-hidden="true">{props.direction === "previous" ? "‹" : "›"}</span>
    </button>
  );
}
