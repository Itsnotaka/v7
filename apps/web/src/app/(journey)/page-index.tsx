"use client";

import { AnimatePresence, LayoutGroup, MotionConfig, motion } from "motion/react";

import { cn } from "~/lib/cn";

const SPRING = { type: "spring", duration: 0.45, bounce: 0 } as const;

/**
 * Every page by name along the top of the stage, with the one in view marked. Choosing a name
 * flies the camera there. It stays out of the way on the intro, which is a page of its own.
 */
export function PageIndex(props: {
  titles: readonly string[];
  current: number;
  onChoose: (index: number) => void;
}) {
  const now = props.titles[props.current] ?? "";

  return (
    <MotionConfig reducedMotion="user" transition={SPRING}>
      <nav
        aria-label="Pages"
        className="absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-8 px-[3vw] pt-5 text-journey-ink transition-opacity duration-300 ease-out group-data-intro/journey:pointer-events-none group-data-intro/journey:opacity-0"
      >
        <Morph text={now} />
        <LayoutGroup>
          <ol className="flex min-w-0 flex-wrap justify-end gap-x-0.5 gap-y-1">
            {props.titles.map((title, index) => {
              const here = index === props.current;

              return (
                <li key={title}>
                  <button
                    type="button"
                    aria-current={here || undefined}
                    title={title}
                    onClick={() => props.onChoose(index)}
                    className={cn(
                      "relative flex h-7 max-w-[19ch] cursor-pointer items-center rounded-full px-2.5 font-mono text-[11px] tracking-wide transition-colors duration-150 ease-out outline-none focus-visible:ring-2 focus-visible:ring-journey-ink",
                      here ? "text-journey-blue" : "text-journey-ink/60 hover:text-journey-ink",
                    )}
                  >
                    {here ? (
                      <motion.span
                        layoutId="page-index-marker"
                        className="absolute inset-0 rounded-full bg-journey-ink"
                      />
                    ) : null}
                    <span className="relative truncate">{title}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </LayoutGroup>
      </nav>
    </MotionConfig>
  );
}

function Morph(props: { text: string }) {
  const seen = new Map<string, number>();
  const letters = [...props.text].map((char) => {
    const n = seen.get(char) ?? 0;
    seen.set(char, n + 1);

    return { char, key: `${char}${n}` };
  });

  return (
    <p className="relative shrink-0 font-journey-sans text-[28px]/none font-semibold tracking-[-0.03em]">
      <span className="sr-only">{props.text}</span>
      <span aria-hidden="true" className="relative inline-flex whitespace-pre">
        <AnimatePresence mode="popLayout" initial={false}>
          {letters.map((letter) => (
            <motion.span
              key={letter.key}
              layout="position"
              className="inline-block"
              initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
            >
              {letter.char}
            </motion.span>
          ))}
        </AnimatePresence>
      </span>
    </p>
  );
}
