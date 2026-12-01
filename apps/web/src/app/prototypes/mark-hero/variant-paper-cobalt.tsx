"use client";

import type { CSSProperties, PointerEvent as ReactPointerEvent, ReactNode } from "react";

import { nyte } from "@workspace/data/nyte";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

import type { Signature } from "~/lib/signature-wall";

import {
  compAi,
  cursor,
  firetiger,
  nyte as nyteArt,
  partykit,
  type Artwork,
} from "~/app/(journey)/logo-artwork";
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

/**
 * Variant 1 — Paper Ink
 * Axis: Warm cream paper ground + single cobalt ink (#1E4BFF), interactive 3-bar M stamp
 * at top center that spring-morphs into a live draw-your-mark overlay, monumental Fraunces
 * statement over centered Geist Mono bio, and stripped-down proof cards along the bottom.
 */
export function VariantPaperCobalt(props: { signatures: Signature[] }) {
  useUnlockAudio();
  const reduced = useReducedMotion() === true;
  const baseSignatures = props.signatures.length > 0 ? props.signatures : SAMPLE_SIGNATURES;
  const [signatures, setSignatures] = useState<Signature[]>(baseSignatures);
  const [markOpen, setMarkOpen] = useState(false);
  const [nudgeDismissed, setNudgeDismissed] = useState(false);
  const [markHovered, setMarkHovered] = useState(false);
  const [blinkOn, setBlinkOn] = useState(true);
  const [noteOpen, setNoteOpen] = useState(false);
  const [noteHover, setNoteHover] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [lastSigner, setLastSigner] = useState<string | null>(null);
  const markRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!markHovered || reduced) return;
    let state = true;
    const id = window.setInterval(() => {
      state = !state;
      setBlinkOn(state);
      if (state) playTactileTick(2500, 1500);
    }, 520);
    return () => window.clearInterval(id);
  }, [markHovered, reduced]);

  const effectiveBlink = markHovered && !reduced ? blinkOn : true;

  useEffect(() => {
    if (!markOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMarkOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [markOpen]);

  const handleMarkMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (reduced || e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 18, ry: nx * 18 });
  };

  const openMark = () => {
    setNudgeDismissed(true);
    setMarkOpen(true);
    playTactileTick(2600, 1500);
  };

  const count = signatures.length;

  return (
    <main
      style={{
        backgroundColor: "var(--proto-paper)",
        color: "var(--proto-cobalt)",
      }}
      className="proto-stage relative isolate flex min-h-dvh w-full flex-col items-center justify-between overflow-x-clip px-6 pt-20 pb-8 font-chapter-sans sm:px-10 sm:pt-22 sm:pb-9"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-24 -z-10 h-[440px] [mask-image:radial-gradient(ellipse_40%_74%_at_50%_50%,transparent_54%,black_100%)]"
      >
        <SignatureWall
          signatures={signatures}
          arrangement="scatter"
          className="text-canopy-cobalt data-ready:opacity-15"
        />
      </div>

      <div className="relative flex items-center justify-center">
        <AnimatePresence>
          {!nudgeDismissed && !markOpen ? (
            <motion.div
              initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.72, x: 6 }}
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
                color: "var(--proto-paper)",
                transformOrigin: "right center",
                willChange: "transform, opacity",
              }}
              className="proto-paper-shadow pointer-events-none absolute top-1/2 right-full mr-3.5 hidden -translate-y-1/2 items-center rounded-full px-2.5 py-1 font-chapter-mono text-[11px]/3.5 whitespace-nowrap select-none sm:flex"
            >
              <span>leave a mark</span>
              <SpeechTail
                color="var(--proto-cobalt)"
                size={9}
                className="absolute -right-2 -rotate-90"
              />
            </motion.div>
          ) : null}
        </AnimatePresence>

        <motion.button
          ref={markRef}
          type="button"
          layout={!reduced}
          layoutId={reduced ? undefined : "paper-cobalt-mark"}
          onClick={openMark}
          onPointerEnter={(e) => {
            setMarkHovered(true);
            if (e.pointerType === "mouse") playTactileTick(2400, 1500);
          }}
          onPointerMove={handleMarkMove}
          onPointerLeave={() => {
            setMarkHovered(false);
            setTilt({ rx: 0, ry: 0 });
          }}
          aria-label={`Open mark stamp and guestbook, ${count} signatures`}
          style={{
            backgroundColor: "var(--proto-paper-surface)",
            borderColor: "var(--proto-cobalt-border)",
            transform: reduced
              ? undefined
              : `perspective(420px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            willChange: "transform",
          }}
          className="proto-paper-shadow group relative flex size-[84px] cursor-pointer items-center justify-center rounded-2xl border p-4 transition-shadow duration-200 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-canopy-cobalt"
        >
          <ThreeBarStamp blinkOn={effectiveBlink} hovered={markHovered} />
        </motion.button>
      </div>

      <section className="flex w-full flex-1 flex-col items-center justify-center py-8 sm:py-10">
        <motion.h1
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
          animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
          transition={{ duration: reduced ? 0.14 : 0.34, ease: easeOutQuint }}
          style={{ willChange: "transform, opacity" }}
          className="text-center font-canopy-display text-[clamp(3.75rem,9.2vw,8.5rem)]/[0.88] font-semibold tracking-[-0.04em] text-balance"
        >
          <span className="block">I build</span>
          <span className="block">to find out.</span>
        </motion.h1>

        <motion.div
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
          animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
          transition={{
            delay: reduced ? 0 : 0.08,
            duration: reduced ? 0.14 : 0.32,
            ease: easeOutQuint,
          }}
          className="mt-8 flex max-w-[50ch] flex-col items-center gap-5 text-center font-chapter-mono text-xs/[1.75] sm:mt-10 sm:text-[13.5px]/[1.75]"
        >
          <p>
            min chun fu, product designer currently building{" "}
            <InlineCraftLink
              href={nyte.url}
              pillLabel="nyte.sh"
              pillBg="var(--proto-cobalt)"
              pillFg="var(--proto-paper)"
            >
              Nyte
            </InlineCraftLink>{" "}
            in New York. previously at{" "}
            <InlineCraftLink
              href="/experiences/comp-ai"
              external={false}
              pillLabel="case study"
              pillBg="var(--proto-cobalt)"
              pillFg="var(--proto-paper)"
            >
              Comp AI
            </InlineCraftLink>
            ,{" "}
            <InlineCraftLink
              href="/experiences/firetiger"
              external={false}
              pillLabel="case study"
              pillBg="var(--proto-cobalt)"
              pillFg="var(--proto-paper)"
            >
              Firetiger
            </InlineCraftLink>{" "}
            and{" "}
            <InlineCraftLink
              href="/experiences/partykit"
              external={false}
              pillLabel="case study"
              pillBg="var(--proto-cobalt)"
              pillFg="var(--proto-paper)"
            >
              PartyKit
            </InlineCraftLink>{" "}
            designing interfaces for agents and real-time software.
          </p>

          <p className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <span>
              also,{" "}
              <InlineCraftLink
                href="/photos"
                external={false}
                pillLabel="see gallery"
                pillBg="var(--proto-cobalt)"
                pillFg="var(--proto-paper)"
              >
                i take photos sometimes
              </InlineCraftLink>
              .
            </span>

            <button
              type="button"
              aria-expanded={noteOpen}
              onPointerEnter={(e) => {
                setNoteHover(true);
                if (e.pointerType === "mouse") playHoverChime();
              }}
              onPointerLeave={() => setNoteHover(false)}
              onClick={() => {
                playTactileTick(2100, 1300);
                setNoteOpen((prev) => !prev);
              }}
              className="cursor-pointer font-medium focus-visible:outline-2 focus-visible:outline-offset-4"
            >
              <HandUnderline active={noteHover || noteOpen} strokeWidth={1.6}>
                {noteOpen ? "close my note" : "read my note"}
              </HandUnderline>
            </button>

            <button
              type="button"
              onClick={openMark}
              className="cursor-pointer tabular-nums opacity-75 transition-opacity duration-150 hover:opacity-100"
            >
              {lastSigner ? `signed by ${lastSigner} · ` : ""}
              {count} marks ↗
            </button>
          </p>
        </motion.div>

        <AnimatePresence initial={false}>
          {noteOpen ? (
            <motion.div
              key="paper-note"
              initial={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
              animate={reduced ? { opacity: 1 } : { opacity: 1, height: "auto" }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
              transition={{ duration: reduced ? 0.14 : 0.36, ease: easeOutQuint }}
              className="w-full overflow-hidden"
            >
              <div className="flex flex-col items-center pt-10 pb-4">
                <PersonalEssay
                  headingColor="var(--proto-cobalt)"
                  bodyColor="rgba(30, 75, 255, 0.84)"
                  ruleColor="var(--proto-cobalt-border)"
                  mutedColor="rgba(30, 75, 255, 0.58)"
                  inkColor="var(--proto-cobalt)"
                />
                <div
                  style={{ borderColor: "var(--proto-cobalt-border)" }}
                  className="flex w-full max-w-[56rem] flex-col gap-5 border-t pt-8 pb-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-chapter-mono text-xs tabular-nums">
                      guestbook · {count} marks
                    </span>
                    <button
                      type="button"
                      onClick={openMark}
                      style={{
                        backgroundColor: "var(--proto-cobalt)",
                        color: "var(--proto-paper)",
                      }}
                      className="cursor-pointer rounded-full px-3.5 py-1.5 font-chapter-mono text-xs transition-opacity duration-150 hover:opacity-90"
                    >
                      add your mark
                    </button>
                  </div>
                  <div className="relative h-56 w-full">
                    <SignatureWall
                      signatures={signatures}
                      arrangement="grid"
                      className="text-canopy-cobalt data-ready:opacity-70"
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </section>

      <section
        aria-label="Selected work"
        className="grid w-full max-w-[82rem] grid-cols-2 gap-3.5 sm:grid-cols-[1.24fr_1fr_1fr_1fr] sm:gap-4"
      >
        <PaperProofTile
          href={nyte.url}
          external
          label="Nyte"
          pill="01 · current · nyte.sh"
          wash="rgba(30, 75, 255, 0.11)"
          accent
        >
          <span className="flex items-center gap-2.5">
            <ArtworkSvg artwork={nyteArt} className="size-7 shrink-0" />
            <span className="font-chapter-sans text-[26px]/7 font-semibold tracking-[-0.04em]">
              Nyte
            </span>
          </span>
        </PaperProofTile>

        <PaperProofTile
          href="/experiences/comp-ai"
          label="Comp AI"
          pill="02 · founding engineer · 2025–26"
          wash="rgba(0, 168, 120, 0.12)"
        >
          <ArtworkSvg artwork={compAi} className="w-[122px] max-w-[76%]" />
        </PaperProofTile>

        <PaperProofTile
          href="/experiences/firetiger"
          label="Firetiger with Cursor"
          pill="03 · system engineer · 2025"
          wash="rgba(245, 100, 43, 0.12)"
        >
          <span className="relative flex size-[72px] items-center justify-center">
            <ArtworkSvg
              artwork={cursor}
              className="absolute h-[58px] w-[50px] translate-x-3 scale-90 opacity-25 transition-[transform,opacity] duration-250 ease-out group-hover/plate:translate-x-0 group-hover/plate:scale-100 group-hover/plate:opacity-100 motion-reduce:transition-opacity"
            />
            <ArtworkSvg
              artwork={firetiger}
              className="relative size-[68px] transition-[transform,opacity] duration-250 ease-out group-hover/plate:translate-x-3 group-hover/plate:scale-90 group-hover/plate:opacity-25 motion-reduce:transition-opacity"
            />
          </span>
        </PaperProofTile>

        <PaperProofTile
          href="/experiences/partykit"
          label="PartyKit"
          pill="04 · community · acq. cloudflare"
          wash="rgba(234, 51, 35, 0.11)"
        >
          <ArtworkSvg artwork={partykit} className="w-[100px] max-w-[70%]" />
        </PaperProofTile>
      </section>

      <AnimatePresence>
        {markOpen ? (
          <motion.div
            key="paper-mark-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0.12 : 0.22 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setMarkOpen(false);
            }}
            style={{ backgroundColor: "rgba(247, 243, 234, 0.82)" }}
            className="fixed inset-0 z-100 flex items-center justify-center p-6 backdrop-blur-md"
          >
            <motion.div
              initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 12 }}
              animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: reduced ? 0.12 : 0.28, ease: easeOutQuint }}
              style={{
                backgroundColor: "var(--proto-paper-surface)",
                borderColor: "var(--proto-cobalt-border)",
              }}
              className="proto-paper-shadow flex w-full max-w-[26rem] flex-col items-center gap-5 rounded-2xl border p-6"
            >
              <motion.div
                layout={!reduced}
                layoutId={reduced ? undefined : "paper-cobalt-mark"}
                style={{
                  backgroundColor: "var(--proto-paper)",
                  borderColor: "var(--proto-cobalt-border)",
                }}
                className="flex size-24 items-center justify-center rounded-2xl border p-4"
              >
                <ThreeBarStamp blinkOn hovered />
              </motion.div>

              <div className="text-center">
                <p className="font-canopy-display text-2xl font-semibold tracking-[-0.03em]">
                  Leave a mark on the wall.
                </p>
                <p className="mt-1 font-chapter-mono text-xs opacity-70">
                  {count} visitors have signed this sheet.
                </p>
              </div>

              <InteractiveSignPad
                inkColor="#1e4bff"
                surfaceBg="#f7f3ea"
                borderColor="rgba(30, 75, 255, 0.24)"
                textColor="#1e4bff"
                mutedColor="rgba(30, 75, 255, 0.62)"
                accentBg="#1e4bff"
                accentFg="#f7f3ea"
                onClose={() => setMarkOpen(false)}
                onSave={({ name, signature }) => {
                  setSignatures((prev) => [...prev, signature]);
                  setLastSigner(name);
                  setMarkOpen(false);
                }}
              />
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </main>
  );
}

function ThreeBarStamp(props: { blinkOn: boolean; hovered: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-full fill-current">
      <rect x="0" y="0" width="6" height="24" rx="1" />
      <rect
        x="9"
        y="6"
        width="6"
        height="12"
        rx="3"
        style={{
          opacity: props.hovered ? (props.blinkOn ? 1 : 0.24) : 1,
          transition: "opacity 120ms ease-out",
        }}
      />
      <rect x="18" y="0" width="6" height="24" rx="1" />
    </svg>
  );
}

function PaperProofTile(props: {
  href: string;
  external?: boolean;
  label: string;
  pill: string;
  wash: string;
  accent?: boolean;
  children: ReactNode;
}) {
  const [hovered, setHovered] = useState(false);
  const reduced = useReducedMotion() === true;

  return (
    <div className="relative">
      <AnimatePresence>
        {hovered ? (
          <motion.span
            aria-hidden="true"
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 5, scale: 0.92 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.94 }}
            transition={{ duration: reduced ? 0.1 : 0.2, ease: easeOutQuint }}
            style={{
              backgroundColor: "var(--proto-cobalt)",
              color: "var(--proto-paper)",
              transformOrigin: "bottom center",
            }}
            className="proto-paper-shadow pointer-events-none absolute -top-10 left-1/2 z-30 hidden -translate-x-1/2 items-center rounded-full px-3 py-1 font-chapter-mono text-[11px]/3.5 whitespace-nowrap select-none sm:inline-flex"
          >
            <span>{props.pill}</span>
            <SpeechTail
              color="var(--proto-cobalt)"
              size={9}
              className="absolute -bottom-2 left-1/2 -translate-x-1/2 -scale-x-100"
            />
          </motion.span>
        ) : null}
      </AnimatePresence>

      <a
        href={props.href}
        target={props.external ? "_blank" : undefined}
        rel={props.external ? "noreferrer" : undefined}
        aria-label={props.label}
        onPointerEnter={(e) => {
          setHovered(true);
          if (e.pointerType === "mouse") playHoverChime();
        }}
        onPointerLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        style={
          {
            backgroundColor: hovered ? props.wash : "var(--proto-paper-surface)",
            borderColor: props.accent ? "rgba(30, 75, 255, 0.34)" : "var(--proto-cobalt-border)",
          } satisfies CSSProperties
        }
        className="group/plate relative flex h-36 w-full items-center justify-center overflow-hidden rounded-lg border transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-canopy-cobalt sm:h-40"
      >
        {props.accent ? (
          <span
            aria-hidden="true"
            style={{ backgroundColor: "var(--proto-cobalt)" }}
            className="absolute top-3 right-3 size-1.5 rounded-full"
          />
        ) : null}
        <span className="opacity-90 transition-opacity duration-150 group-hover/plate:opacity-100">
          {props.children}
        </span>
      </a>
    </div>
  );
}

function ArtworkSvg(props: { artwork: Artwork; className?: string }) {
  const [, , vw = 1, vh = 1] = props.artwork.viewBox.split(" ").map(Number);
  return (
    <svg
      aria-hidden="true"
      viewBox={props.artwork.viewBox}
      style={{ aspectRatio: `${vw} / ${vh}` }}
      className={props.className}
    >
      {props.artwork.shapes.map((shape, idx) =>
        shape.stroke ? (
          <path
            key={idx}
            d={shape.d}
            fill="none"
            stroke="currentColor"
            strokeWidth={shape.stroke}
            strokeLinecap="round"
          />
        ) : shape.shade ? (
          <path
            key={idx}
            d={shape.d}
            fill="var(--proto-paper)"
            fillOpacity={Math.min(0.9, shape.shade * 1.15)}
          />
        ) : (
          <path key={idx} d={shape.d} fill="currentColor" />
        ),
      )}
    </svg>
  );
}
