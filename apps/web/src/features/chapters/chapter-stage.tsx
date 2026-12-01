"use client";

import { Kbd } from "@nyte-ai/ui/kbd";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import { DisplayTitle } from "~/components/ui/display-title";
import { Eyebrow } from "~/components/ui/eyebrow";
import { Lede } from "~/components/ui/lede";
import { Mark } from "~/components/ui/mark";
import { PillButton, PillLink } from "~/components/ui/pill";
import { RoundButton } from "~/components/ui/round-button";
import { Tag } from "~/components/ui/tag";

const SPRING = { type: "spring", duration: 0.6, bounce: 0 } as const;

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const THUMB = 168;
const ACTIVE = 240;
const GAP = 20;

export type StageChapter = {
  slug: string;
  kicker: string;
  name: string;
  years: string;
  title: string;
  lede: string;
  sections: number;
  draft: boolean;
  now: boolean;
  page: boolean;
  backdrop: ReactNode;
  thumb: ReactNode;
};

/**
 * The stage: every chapter is on screen at once in the strip, and the selected one fills the
 * room behind its title. Choosing is cheap and stays here; opening is a real link to the
 * chapter's page. Arrow keys walk the strip, Enter opens, and the address bar remembers the
 * selection without adding history.
 */
export function ChapterStage(props: { chapters: readonly StageChapter[] }) {
  const chapters = props.chapters;
  const router = useRouter();
  const [chosen, setChosen] = useState<number | undefined>();
  const fromUrl = useSyncExternalStore(watchUrl, readUrl, () => null);
  const active =
    chosen ??
    Math.max(
      0,
      chapters.findIndex((item) => item.slug === fromUrl),
    );
  const stripWindow = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(0);
  const chapter = chapters[active] ?? chapters[0];
  const nyte = chapters.findIndex((item) => item.now);
  const total = chapters.length * (THUMB + GAP) - GAP + (ACTIVE - THUMB);
  const shift = Math.max(0, Math.min(active * (THUMB + GAP), total - visible));

  const select = (index: number) => {
    const next = Math.max(0, Math.min(chapters.length - 1, index));
    setChosen(next);
    const slug = chapters[next]?.slug;
    window.history.replaceState(
      null,
      "",
      next === 0 || !slug ? window.location.pathname : `?c=${slug}`,
    );
  };

  const open = useEffectEvent(() => {
    if (chapter?.page) router.push(`/journey-2/${chapter.slug}`);
    else select(1);
  });

  const step = useEffectEvent((delta: number) => select(active + delta));

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (
        event.target instanceof HTMLElement &&
        event.target.closest("input, textarea, [contenteditable]")
      )
        return;

      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault();
        step(event.key === "ArrowRight" ? 1 : -1);
      }

      if (event.key === "Enter" && event.target === document.body) open();
    };

    window.addEventListener("keydown", onKey);

    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const strip = stripWindow.current;
    if (!strip) return;

    const observer = new ResizeObserver(() =>
      setVisible(strip.clientWidth - parseFloat(getComputedStyle(strip).paddingLeft)),
    );
    observer.observe(strip);

    return () => observer.disconnect();
  }, []);

  if (!chapter) return null;

  return (
    <MotionConfig transition={SPRING} reducedMotion="user">
      <main className="relative flex h-svh min-h-[40rem] flex-col overflow-hidden bg-chapter-stage text-chapter-ink">
        <div className="absolute inset-0" aria-hidden="true">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={chapter.slug}
              className="absolute inset-0"
              initial={{ opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1, transition: { duration: 0.7, ease: EASE_OUT } }}
              exit={{ opacity: 0, transition: { duration: 0.22, ease: "easeIn" } }}
            >
              {chapter.backdrop}
            </motion.div>
          </AnimatePresence>
          <div className="absolute inset-0 bg-linear-to-r from-chapter-stage/85 via-chapter-stage/35 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-2/3 bg-linear-to-t from-chapter-stage via-chapter-stage/70 to-transparent" />
        </div>

        <header className="relative flex items-center gap-3 px-6 pt-8 tablet:px-[10vw]">
          <Mark aria-label="Min Chun Fu" />
          <span className="h-6 w-px bg-chapter-ink-faint" />
          <span className="font-chapter-mono text-xs/tight tracking-wide text-chapter-ink-muted">
            Chapters of
            <br />
            Min Chun Fu
          </span>
        </header>

        <div className="relative flex flex-1 flex-col justify-center px-6 tablet:px-[10vw]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.section
              key={chapter.slug}
              aria-live="polite"
              className="flex flex-col gap-6"
              initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
              animate={{
                opacity: 1,
                y: 0,
                filter: "blur(0px)",
                transition: { duration: 0.5, ease: EASE_OUT, delay: 0.08 },
              }}
              exit={{ opacity: 0, transition: { duration: 0.18, ease: "easeIn" } }}
            >
              <div className="flex flex-wrap items-center gap-2">
                <Eyebrow>{chapter.kicker}</Eyebrow>
                {chapter.now ? <Tag variant="now">Now</Tag> : null}
              </div>
              <DisplayTitle size="hero" render="h1" className="max-w-[16ch]">
                {chapter.title}
              </DisplayTitle>
              <Lede>{chapter.lede}</Lede>
              <div className="flex flex-wrap items-center gap-3">
                {chapter.page ? (
                  <PillLink href={`/journey-2/${chapter.slug}`} size="lg">
                    Open chapter
                    <Kbd keys={["↵"]} />
                  </PillLink>
                ) : (
                  <PillButton size="lg" onClick={() => select(1)}>
                    Begin
                    <Kbd keys={["→"]} />
                  </PillButton>
                )}
                {active === 0 && nyte > 0 ? (
                  <PillButton variant="glass" size="lg" onClick={() => select(nyte)}>
                    Skip to what I'm building now
                  </PillButton>
                ) : null}
              </div>
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-base text-chapter-ink-muted">
                <span>{chapter.name}</span>
                <span aria-hidden="true">·</span>
                <span>{chapter.years}</span>
                {chapter.sections > 0 ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{chapter.sections} parts</span>
                  </>
                ) : null}
                {chapter.draft ? <Tag variant="draft">Draft copy</Tag> : null}
              </p>
            </motion.section>
          </AnimatePresence>
        </div>

        <nav aria-label="Chapters" className="relative flex flex-col gap-4 pb-8">
          <div className="flex gap-2 px-6 tablet:px-[10vw]">
            <RoundButton
              icon="arrow-left"
              size="sm"
              aria-label="Previous chapter"
              disabled={active === 0}
              onClick={() => select(active - 1)}
            />
            <RoundButton
              icon="arrow-right"
              size="sm"
              aria-label="Next chapter"
              disabled={active === chapters.length - 1}
              onClick={() => select(active + 1)}
            />
          </div>
          <div ref={stripWindow} className="overflow-hidden px-6 tablet:px-[10vw]">
            <motion.ol className="flex items-end gap-5" animate={{ x: -shift }}>
              {chapters.map((item, index) => (
                <motion.li
                  key={item.slug}
                  className="shrink-0"
                  initial={false}
                  animate={{ width: index === active ? ACTIVE : THUMB }}
                >
                  <Link
                    href={item.page ? `/journey-2/${item.slug}` : "/journey-2"}
                    aria-current={index === active || undefined}
                    onFocus={(event) => {
                      if (event.currentTarget.matches(":focus-visible")) select(index);
                    }}
                    onClick={(event) => {
                      if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0)
                        return;
                      if (index === active && item.page) return;
                      event.preventDefault();
                      select(index);
                    }}
                    className="group flex flex-col gap-2 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-chapter-glow"
                  >
                    <motion.span
                      className="relative block aspect-video w-full overflow-hidden rounded-md ring-1 ring-chapter-glass"
                      initial={false}
                      animate={{ opacity: index === active ? 1 : 0.55 }}
                      whileHover={index === active ? undefined : { opacity: 0.9, y: -4 }}
                    >
                      {item.thumb}
                    </motion.span>
                    <Eyebrow>{item.kicker}</Eyebrow>
                    <span className="-mt-1.5 flex items-center gap-1.5 truncate text-base font-medium">
                      {item.name}
                      {item.now ? (
                        <span className="size-1.5 shrink-0 rounded-full bg-chapter-glow" />
                      ) : null}
                    </span>
                  </Link>
                </motion.li>
              ))}
            </motion.ol>
          </div>
        </nav>
      </main>
    </MotionConfig>
  );
}

function readUrl() {
  return new URLSearchParams(window.location.search).get("c");
}

function watchUrl(change: () => void) {
  window.addEventListener("popstate", change);

  return () => window.removeEventListener("popstate", change);
}
