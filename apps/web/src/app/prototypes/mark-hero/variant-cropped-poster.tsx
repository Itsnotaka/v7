"use client";

import type { CSSProperties } from "react";

import { nyte } from "@workspace/data/nyte";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";

import type { Signature } from "~/lib/signature-wall";

import { SignatureWall } from "~/app/(journey)/signature-wall";

import {
  HandUnderline,
  InlineCraftLink,
  InteractiveSignPad,
  PersonalEssay,
  playHoverChime,
  playTactileTick,
  SAMPLE_SIGNATURES,
  SpeechTail,
  useUnlockAudio,
} from "./shared";

const easeOutQuint = [0.23, 1, 0.32, 1] as const;

const FALLBACK_SWATCHES = [
  "linear-gradient(135deg, #273c75, #487eb0)",
  "linear-gradient(135deg, #b33939, #cd6133)",
  "linear-gradient(135deg, #218c74, #33d9b2)",
  "linear-gradient(135deg, #40407a, #706fd3)",
  "linear-gradient(135deg, #cc8e35, #ffb142)",
  "linear-gradient(135deg, #2c2c54, #474787)",
  "linear-gradient(135deg, #1e4bff, #7a93d6)",
  "linear-gradient(135deg, #84817a, #d1ccc0)",
];

const GLYPH_5X5: Record<string, readonly string[]> = {
  a: [".###.", "#...#", "#####", "#...#", "#...#"],
  b: ["####.", "#...#", "####.", "#...#", "####."],
  c: [".####", "#....", "#....", "#....", ".####"],
  d: ["####.", "#...#", "#...#", "#...#", "####."],
  e: ["#####", "#....", "####.", "#....", "#####"],
  f: ["#####", "#....", "####.", "#....", "#...."],
  g: [".####", "#....", "#..##", "#...#", ".####"],
  h: ["#...#", "#...#", "#####", "#...#", "#...#"],
  i: ["#####", "..#..", "..#..", "..#..", "#####"],
  j: ["#####", "...#.", "...#.", "#..#.", ".##.."],
  k: ["#...#", "#..#.", "###..", "#..#.", "#...#"],
  l: ["#....", "#....", "#....", "#....", "#####"],
  m: ["#...#", "##.##", "#.#.#", "#...#", "#...#"],
  n: ["#...#", "##..#", "#.#.#", "#..##", "#...#"],
  o: [".###.", "#...#", "#...#", "#...#", ".###."],
  p: ["####.", "#...#", "####.", "#....", "#...."],
  q: [".###.", "#...#", "#.#.#", "#..#.", ".##.#"],
  r: ["####.", "#...#", "####.", "#..#.", "#...#"],
  s: [".####", "#....", ".###.", "....#", "####."],
  t: ["#####", "..#..", "..#..", "..#..", "..#.."],
  u: ["#...#", "#...#", "#...#", "#...#", ".###."],
  v: ["#...#", "#...#", "#...#", ".#.#.", "..#.."],
  w: ["#...#", "#...#", "#.#.#", "##.##", "#...#"],
  x: ["#...#", ".#.#.", "..#..", ".#.#.", "#...#"],
  y: ["#...#", ".#.#.", "..#..", "..#..", "..#.."],
  z: ["#####", "...#.", "..#..", ".#...", "#####"],
};

const LOWER_MAP: Record<string, string> = {
  A: "a",
  B: "b",
  C: "c",
  D: "d",
  E: "e",
  F: "f",
  G: "g",
  H: "h",
  I: "i",
  J: "j",
  K: "k",
  L: "l",
  M: "m",
  N: "n",
  O: "o",
  P: "p",
  Q: "q",
  R: "r",
  S: "s",
  T: "t",
  U: "u",
  V: "v",
  W: "w",
  X: "x",
  Y: "y",
  Z: "z",
};

function normalizeLetter(raw: string) {
  const ch = raw.slice(-1);
  if (!ch) return null;
  if (ch in GLYPH_5X5) return ch;
  return LOWER_MAP[ch] ?? null;
}

/**
 * Variant 2 — Cropped Poster
 * Axis: Pure zine poster with zero work cards on frame one, an interactive 5x5 photo-mosaic
 * mark that morphs to any typed initial A-Z, an inline unfolding essay sheet, and a giant
 * bottom-cropped Fraunces footer with a hand-drawn squiggle and signature-cluster tooltip.
 */
export function VariantCroppedPoster(props: { signatures: Signature[]; photos: string[] }) {
  useUnlockAudio();
  const reduced = useReducedMotion() === true;
  const baseSignatures = props.signatures.length > 0 ? props.signatures : SAMPLE_SIGNATURES;
  const [signatures, setSignatures] = useState<Signature[]>(baseSignatures);
  const [letter, setLetter] = useState("m");
  const [mosaicOpen, setMosaicOpen] = useState(false);
  const [nudgeDismissed, setNudgeDismissed] = useState(false);
  const [mosaicHovered, setMosaicHovered] = useState(false);
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [noteOpen, setNoteOpen] = useState(false);
  const [signOpen, setSignOpen] = useState(false);
  const [footerHovered, setFooterHovered] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!mosaicHovered || reduced) return;
    const id = window.setInterval(() => {
      setShuffleSeed((n) => n + 1);
      playTactileTick(2500, 1500);
    }, 560);
    return () => window.clearInterval(id);
  }, [mosaicHovered, reduced]);

  useEffect(() => {
    if (!mosaicOpen) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 140);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMosaicOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
    };
  }, [mosaicOpen]);

  useEffect(() => {
    if (!signOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSignOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [signOpen]);

  const openMosaic = () => {
    setNudgeDismissed(true);
    setMosaicOpen(true);
    playTactileTick(2600, 1500);
  };

  const count = signatures.length;

  return (
    <main
      style={{
        backgroundColor: "var(--proto-dark)",
        color: "var(--proto-cream)",
      }}
      className="proto-stage relative isolate flex min-h-dvh w-full flex-col items-center overflow-x-clip px-6 pt-22 pb-28 font-chapter-sans sm:px-10 sm:pt-24 sm:pb-[8.5vw]"
    >
      <div className="relative flex items-center justify-center">
        <AnimatePresence>
          {!nudgeDismissed && !mosaicOpen ? (
            <motion.div
              initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.7, x: 6 }}
              animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1, x: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.85 }}
              transition={{
                opacity: { delay: 0.28, duration: 0.16, ease: [0.25, 0.46, 0.45, 0.94] },
                scale: reduced
                  ? { duration: 0 }
                  : { delay: 0.28, type: "spring", stiffness: 420, damping: 22 },
              }}
              style={{
                backgroundColor: "var(--proto-cobalt)",
                color: "var(--proto-cream)",
                transformOrigin: "right center",
              }}
              className="proto-popover-shadow pointer-events-none absolute top-1/2 right-full mr-3.5 hidden -translate-y-1/2 items-center rounded-full px-2.5 py-1 font-chapter-mono text-[11px]/3.5 whitespace-nowrap select-none sm:flex"
            >
              <span>click here!</span>
              <SpeechTail
                color="var(--proto-cobalt)"
                size={9}
                className="absolute -right-2 -rotate-90"
              />
            </motion.div>
          ) : null}
        </AnimatePresence>

        <motion.button
          type="button"
          layout={!reduced}
          layoutId={reduced ? undefined : "poster-mosaic-toy"}
          onClick={openMosaic}
          onPointerEnter={(e) => {
            setMosaicHovered(true);
            setShuffleSeed((n) => n + 1);
            if (e.pointerType === "mouse") playTactileTick(2600, 1500);
          }}
          onPointerLeave={() => setMosaicHovered(false)}
          aria-label="Inspect photo mosaic initial"
          style={{
            backgroundColor: "var(--proto-dark-tile)",
            borderColor: "var(--proto-cream-faint)",
            willChange: "transform",
          }}
          className="relative flex size-[88px] cursor-pointer items-center justify-center rounded-2xl border p-2.5 transition-colors duration-200 hover:border-canopy-cobalt/60 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-chapter-ink"
        >
          <PhotoMosaicGlyph
            letter={letter}
            photos={props.photos}
            seed={shuffleSeed}
            size="sm"
            reduced={reduced}
          />
        </motion.button>
      </div>

      <motion.h1
        initial={reduced ? { opacity: 0 } : { opacity: 0, y: 14 }}
        animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
        transition={{ duration: reduced ? 0.14 : 0.36, ease: easeOutQuint }}
        className="mt-10 text-center font-canopy-display text-[clamp(4.25rem,11.5vw,10.5rem)]/[0.82] font-semibold tracking-[-0.045em] text-balance sm:mt-12"
      >
        <span className="block">min chun</span>
        <span className="block">fu</span>
      </motion.h1>

      <motion.div
        initial={reduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
        animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
        transition={{
          delay: reduced ? 0 : 0.08,
          duration: reduced ? 0.14 : 0.32,
          ease: easeOutQuint,
        }}
        style={{ color: "var(--proto-cream)" }}
        className="flex flex-1 flex-col items-center justify-center py-10 sm:py-12"
      >
        <div className="flex max-w-[52ch] flex-col items-center gap-6 text-center font-chapter-mono text-xs/[1.75] sm:text-[13.5px]/[1.75]">
          <p>
            i build to find out. product designer at{" "}
            <InlineCraftLink
              href={nyte.url}
              pillLabel="nyte.sh"
              pillBg="var(--proto-cobalt)"
              pillFg="var(--proto-cream)"
            >
              Nyte
            </InlineCraftLink>
            . previously at{" "}
            <InlineCraftLink
              href="/experiences/comp-ai"
              external={false}
              pillLabel="founding eng"
              pillBg="var(--proto-cobalt)"
              pillFg="var(--proto-cream)"
            >
              Comp AI
            </InlineCraftLink>
            ,{" "}
            <InlineCraftLink
              href="/experiences/firetiger"
              external={false}
              pillLabel="system eng"
              pillBg="var(--proto-cobalt)"
              pillFg="var(--proto-cream)"
            >
              Firetiger
            </InlineCraftLink>{" "}
            and{" "}
            <InlineCraftLink
              href="/experiences/partykit"
              external={false}
              pillLabel="acq. cloudflare"
              pillBg="var(--proto-cobalt)"
              pillFg="var(--proto-cream)"
            >
              PartyKit
            </InlineCraftLink>{" "}
            designing software people don’t have to babysit.
          </p>

          <p className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <span>
              also,{" "}
              <InlineCraftLink
                href="/photos"
                external={false}
                pillLabel="open photos"
                pillBg="var(--proto-cobalt)"
                pillFg="var(--proto-cream)"
              >
                i take photos sometimes
              </InlineCraftLink>
              .
            </span>
            <InlineCraftLink
              onClick={() => setNoteOpen((prev) => !prev)}
              external={false}
              pillLabel={noteOpen ? "collapse" : "3 min read"}
              pillBg="var(--proto-cobalt)"
              pillFg="var(--proto-cream)"
            >
              {noteOpen ? "close my note" : "read my note"}
            </InlineCraftLink>
          </p>
        </div>

        <AnimatePresence initial={false}>
          {noteOpen ? (
            <motion.div
              key="poster-note"
              initial={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
              animate={reduced ? { opacity: 1 } : { opacity: 1, height: "auto" }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
              transition={{ duration: reduced ? 0.14 : 0.36, ease: easeOutQuint }}
              className="w-full overflow-hidden"
            >
              <div className="flex flex-col items-center pt-10 pb-8">
                <PersonalEssay
                  headingColor="var(--proto-cream)"
                  bodyColor="var(--proto-cream-muted)"
                  ruleColor="var(--proto-cream-faint)"
                  mutedColor="rgba(247, 239, 228, 0.45)"
                  inkColor="var(--proto-cream)"
                />
                <div
                  style={{ borderColor: "var(--proto-cream-faint)" }}
                  className="flex w-full max-w-[54rem] flex-col gap-5 border-t pt-8"
                >
                  <div className="flex items-center justify-between">
                    <span
                      style={{ color: "var(--proto-cream-muted)" }}
                      className="font-chapter-mono text-xs tabular-nums"
                    >
                      guestbook · {count} marks
                    </span>
                    <button
                      type="button"
                      onClick={() => setSignOpen(true)}
                      style={{
                        backgroundColor: "var(--proto-cream)",
                        color: "var(--proto-dark)",
                      }}
                      className="cursor-pointer rounded-full px-3.5 py-1.5 font-chapter-mono text-xs font-medium"
                    >
                      add your signature
                    </button>
                  </div>
                  <div className="relative h-52 w-full">
                    <SignatureWall
                      signatures={signatures}
                      arrangement="grid"
                      className="text-chapter-ink data-ready:opacity-60"
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </motion.div>

      <footer className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center overflow-hidden">
        <div className="relative flex items-end justify-center pt-20">
          <AnimatePresence>
            {footerHovered ? (
              <motion.div
                aria-hidden="true"
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.92 }}
                animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.94 }}
                transition={{ duration: reduced ? 0.1 : 0.22, ease: easeOutQuint }}
                style={{
                  backgroundColor: "var(--proto-dark-tile)",
                  borderColor: "var(--proto-cream-faint)",
                  transformOrigin: "bottom center",
                }}
                className="proto-popover-shadow pointer-events-none absolute right-[12%] bottom-[82%] z-40 hidden w-56 flex-col gap-2 rounded-2xl border p-3 sm:flex"
              >
                <div className="relative h-16 w-full">
                  <SignatureWall
                    signatures={signatures.slice(0, 6)}
                    arrangement="grid"
                    className="text-chapter-ink data-ready:opacity-80"
                  />
                </div>
                <span
                  style={{ color: "var(--proto-cream-muted)" }}
                  className="text-center font-chapter-mono text-[10px] tabular-nums"
                >
                  {count} marks on the wall
                </span>
              </motion.div>
            ) : null}
          </AnimatePresence>

          <p className="pointer-events-auto translate-y-[0.18em] text-center font-canopy-display text-[clamp(2.5rem,7.2vw,6.8rem)]/[0.95] font-semibold tracking-[-0.04em] whitespace-nowrap select-none">
            say hi or{" "}
            <button
              type="button"
              onPointerEnter={(e) => {
                setFooterHovered(true);
                if (e.pointerType === "mouse") playHoverChime();
              }}
              onPointerLeave={() => setFooterHovered(false)}
              onFocus={() => setFooterHovered(true)}
              onBlur={() => setFooterHovered(false)}
              onClick={() => {
                playTactileTick(2300, 1400);
                setSignOpen(true);
              }}
              className="cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4"
            >
              <HandUnderline
                active
                color="var(--proto-cobalt)"
                strokeWidth={3}
                className="relative inline-flex items-baseline pb-1"
              >
                leave a mark
              </HandUnderline>
            </button>
            .
          </p>
        </div>
      </footer>

      <AnimatePresence>
        {mosaicOpen ? (
          <motion.div
            key="poster-mosaic-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0.12 : 0.22 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setMosaicOpen(false);
            }}
            style={{ backgroundColor: "rgba(11, 11, 14, 0.78)" }}
            className="fixed inset-0 z-100 flex flex-col items-center justify-center gap-7 p-6 backdrop-blur-md"
          >
            <motion.div
              layout={!reduced}
              layoutId={reduced ? undefined : "poster-mosaic-toy"}
              style={{
                backgroundColor: "var(--proto-dark-tile)",
                borderColor: "var(--proto-cream-faint)",
              }}
              onClick={() => {
                setShuffleSeed((n) => n + 1);
                playTactileTick(2500, 1500);
              }}
              className="proto-popover-shadow flex size-[240px] cursor-pointer items-center justify-center rounded-3xl border p-5"
            >
              <PhotoMosaicGlyph
                letter={letter}
                photos={props.photos}
                seed={shuffleSeed}
                size="lg"
                reduced={reduced}
              />
            </motion.div>

            <motion.div
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
              animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
              transition={{ duration: reduced ? 0.12 : 0.26, ease: easeOutQuint }}
              className="flex flex-col items-center gap-3 text-center"
            >
              <label
                htmlFor="poster-initial-input"
                style={{ color: "var(--proto-cream-muted)" }}
                className="font-chapter-mono text-xs"
              >
                type your initial
              </label>
              <input
                id="poster-initial-input"
                ref={inputRef}
                type="text"
                value={letter}
                maxLength={2}
                onFocus={(e) => e.currentTarget.select()}
                onChange={(e) => {
                  const next = normalizeLetter(e.target.value);
                  if (next) {
                    setLetter(next);
                    setShuffleSeed((n) => n + 1);
                    playTactileTick(2600, 1500);
                  }
                }}
                style={{
                  backgroundColor: "var(--proto-dark-tile)",
                  borderColor: "var(--proto-cream-faint)",
                  color: "var(--proto-cream)",
                }}
                className="h-12 w-14 rounded-xl border text-center font-chapter-mono text-xl outline-none focus-visible:border-canopy-cobalt focus-visible:ring-2 focus-visible:ring-canopy-cobalt/40"
              />
              <button
                type="button"
                onClick={() => setMosaicOpen(false)}
                style={{ color: "var(--proto-cream-muted)" }}
                className="mt-1 cursor-pointer font-chapter-mono text-[11px] underline-offset-3 hover:underline"
              >
                press esc or click outside to close
              </button>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {signOpen ? (
          <motion.div
            key="poster-sign-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0.12 : 0.22 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setSignOpen(false);
            }}
            style={{ backgroundColor: "rgba(11, 11, 14, 0.78)" }}
            className="fixed inset-0 z-100 flex items-center justify-center p-6 backdrop-blur-md"
          >
            <motion.div
              initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 12 }}
              animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: reduced ? 0.12 : 0.26, ease: easeOutQuint }}
              style={{
                backgroundColor: "var(--proto-dark-tile)",
                borderColor: "var(--proto-cream-faint)",
              }}
              className="proto-popover-shadow flex w-full max-w-[25rem] flex-col items-center gap-4 rounded-2xl border p-6"
            >
              <p className="font-canopy-display text-2xl font-semibold tracking-[-0.03em]">
                Leave a mark on the wall.
              </p>
              <InteractiveSignPad
                inkColor="#f7efe4"
                surfaceBg="#0b0b0e"
                borderColor="rgba(247, 239, 228, 0.18)"
                textColor="#f7efe4"
                mutedColor="rgba(247, 239, 228, 0.56)"
                accentBg="#1e4bff"
                accentFg="#f7efe4"
                onClose={() => setSignOpen(false)}
                onSave={({ signature }) => {
                  setSignatures((prev) => [...prev, signature]);
                  setSignOpen(false);
                }}
              />
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </main>
  );
}

function PhotoMosaicGlyph(props: {
  letter: string;
  photos: string[];
  seed: number;
  size: "sm" | "lg";
  reduced: boolean;
}) {
  const rows = GLYPH_5X5[props.letter] ?? GLYPH_5X5.m;
  const cells = useMemo(() => {
    const out: { x: number; y: number; active: boolean; idx: number }[] = [];
    if (!rows) return out;
    rows.forEach((row, y) => {
      Array.from(row).forEach((char, x) => {
        out.push({ x, y, active: char === "#", idx: y * 5 + x });
      });
    });
    return out;
  }, [rows]);

  const gap = props.size === "lg" ? "gap-1.5" : "gap-0.5";
  const radius = props.size === "lg" ? "rounded-md" : "rounded-[2px]";

  return (
    <div className={`grid size-full grid-cols-5 grid-rows-5 ${gap}`} aria-hidden="true">
      {cells.map((cell) => {
        const photoIndex = (cell.idx + props.seed * 7) % Math.max(1, props.photos.length);
        const photo = props.photos[photoIndex];
        const swatch = FALLBACK_SWATCHES[(cell.idx + props.seed * 3) % FALLBACK_SWATCHES.length];

        const cellStyle: CSSProperties = {
          opacity: cell.active ? 1 : 0.08,
          transform:
            !props.reduced && cell.active ? "scale(1)" : props.reduced ? undefined : "scale(0.62)",
          background: cell.active && !photo ? swatch : "rgba(247, 239, 228, 0.25)",
          transition: props.reduced
            ? "opacity 140ms ease-out"
            : "opacity 220ms cubic-bezier(0.23, 1, 0.32, 1), transform 240ms cubic-bezier(0.23, 1, 0.32, 1)",
        };

        return (
          <span key={cell.idx} style={cellStyle} className={`relative overflow-hidden ${radius}`}>
            {cell.active && photo ? (
              <img
                src={photo}
                alt=""
                draggable={false}
                className="size-full object-cover select-none"
              />
            ) : null}
          </span>
        );
      })}
    </div>
  );
}
