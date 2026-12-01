"use client";

import type { CSSProperties, PointerEvent as ReactPointerEvent, ReactNode } from "react";

import { nyte } from "@workspace/data/nyte";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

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
 * Variant 3 — Darkroom Tray
 * Axis: Evolved Canopy darkroom (#0B0B0E) stripped of all 4 redundant perimeter text zones;
 * machined 3D-tilting MC/FU stamp opens the guestbook; cursor-lit cobalt signature flanks;
 * bottom proof plates docked flush as a darkroom tray that springs upward on hover with
 * pointer-tracking 3D tilt, brand foil bloom, and floating speech-bubble role pills.
 */
export function VariantDarkroomTray(props: { signatures: Signature[] }) {
  useUnlockAudio();
  const reduced = useReducedMotion() === true;
  const baseSignatures = props.signatures.length > 0 ? props.signatures : SAMPLE_SIGNATURES;
  const [signatures, setSignatures] = useState<Signature[]>(baseSignatures);
  const [noteOpen, setNoteOpen] = useState(false);
  const [noteHovered, setNoteHovered] = useState(false);
  const [signOpen, setSignOpen] = useState(false);
  const [nudgeDismissed, setNudgeDismissed] = useState(false);
  const [sealTilt, setSealTilt] = useState({ rx: 0, ry: 0 });
  const [spotlight, setSpotlight] = useState<{ x: number; y: number; active: boolean }>({
    x: 50,
    y: 42,
    active: false,
  });

  useEffect(() => {
    if (!signOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSignOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [signOpen]);

  const handleStageMove = (e: ReactPointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    setSpotlight({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
      active: true,
    });
  };

  const handleSealMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (reduced || e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setSealTilt({ rx: -ny * 20, ry: nx * 20 });
  };

  const count = signatures.length;

  return (
    <main
      onPointerMove={handleStageMove}
      onPointerLeave={() => setSpotlight((s) => ({ ...s, active: false }))}
      style={{
        backgroundColor: "var(--proto-dark)",
        color: "var(--proto-cream)",
      }}
      className="proto-stage relative isolate flex min-h-dvh w-full flex-col items-center justify-between overflow-x-clip px-5 pt-20 pb-0 font-chapter-sans sm:px-8 sm:pt-22"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-20 -z-20 h-[470px] [mask-image:radial-gradient(ellipse_38%_72%_at_50%_50%,transparent_50%,black_100%)]"
      >
        <SignatureWall
          signatures={signatures}
          arrangement="scatter"
          className="text-chapter-ink data-ready:opacity-20"
        />
      </div>

      {!reduced ? (
        <div
          aria-hidden="true"
          style={{
            maskImage: `radial-gradient(240px circle at ${spotlight.x}% ${spotlight.y}%, black 0%, transparent 100%)`,
            WebkitMaskImage: `radial-gradient(240px circle at ${spotlight.x}% ${spotlight.y}%, black 0%, transparent 100%)`,
            opacity: spotlight.active ? 0.72 : 0,
            transition: "opacity 240ms ease-out",
          }}
          className="pointer-events-none absolute inset-x-0 top-20 -z-10 h-[470px]"
        >
          <SignatureWall
            signatures={signatures}
            arrangement="scatter"
            className="text-canopy-cobalt data-ready:opacity-100"
          />
        </div>
      ) : null}

      <div className="relative z-20 flex items-center justify-center">
        <AnimatePresence>
          {!nudgeDismissed && !signOpen ? (
            <motion.div
              initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.72, x: 6 }}
              animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1, x: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.85 }}
              transition={{
                opacity: { delay: 0.3, duration: 0.16 },
                scale: reduced
                  ? { duration: 0 }
                  : { delay: 0.3, type: "spring", stiffness: 420, damping: 22 },
              }}
              style={{
                backgroundColor: "var(--proto-cobalt)",
                color: "var(--proto-cream)",
                transformOrigin: "right center",
              }}
              className="proto-popover-shadow pointer-events-none absolute top-1/2 right-full mr-3.5 hidden -translate-y-1/2 items-center rounded-full px-2.5 py-1 font-chapter-mono text-[11px]/3.5 whitespace-nowrap tabular-nums select-none sm:flex"
            >
              <span>{count} marks</span>
              <SpeechTail
                color="var(--proto-cobalt)"
                size={9}
                className="absolute -right-2 -rotate-90"
              />
            </motion.div>
          ) : null}
        </AnimatePresence>

        <button
          type="button"
          onClick={() => {
            setNudgeDismissed(true);
            setSignOpen(true);
            playTactileTick(2500, 1450);
          }}
          onPointerEnter={(e) => {
            if (e.pointerType === "mouse") playTactileTick(2300, 1400);
          }}
          onPointerMove={handleSealMove}
          onPointerLeave={() => setSealTilt({ rx: 0, ry: 0 })}
          aria-label={`Open guestbook and sign, ${count} signatures`}
          style={{
            backgroundColor: "var(--proto-cream)",
            color: "var(--proto-dark)",
            transform: reduced
              ? undefined
              : `perspective(420px) rotateX(${sealTilt.rx}deg) rotateY(${sealTilt.ry}deg)`,
            willChange: "transform",
          }}
          className="proto-popover-shadow flex size-14 cursor-pointer flex-col items-center justify-center rounded-md font-canopy-display text-[13px]/[13px] font-bold tracking-[0.04em] transition-opacity duration-150 hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-chapter-ink"
        >
          <span>MC</span>
          <span>FU</span>
        </button>
      </div>

      <section className="relative z-10 flex w-full flex-1 flex-col items-center justify-center py-8 sm:py-10">
        <motion.h1
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
          animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
          transition={{ duration: reduced ? 0.14 : 0.34, ease: easeOutQuint }}
          className="text-center font-canopy-display text-[clamp(3.6rem,8.2vw,7.5rem)]/[0.9] font-semibold tracking-[-0.04em] text-balance"
        >
          I build to find out.
        </motion.h1>

        <motion.div
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
          animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
          transition={{
            delay: reduced ? 0 : 0.08,
            duration: reduced ? 0.14 : 0.3,
            ease: easeOutQuint,
          }}
          style={{ color: "var(--proto-cream-muted)" }}
          className="mt-7 flex max-w-[50ch] flex-col items-center gap-5 text-center font-chapter-mono text-xs/[1.75] sm:mt-8 sm:text-[13.5px]/[1.75]"
        >
          <p>
            designer at{" "}
            <InlineCraftLink
              href={nyte.url}
              pillLabel="nyte.sh"
              pillBg="var(--proto-cobalt)"
              pillFg="var(--proto-cream)"
              className="text-chapter-ink"
            >
              Nyte
            </InlineCraftLink>{" "}
            in New York. i make interfaces, take{" "}
            <InlineCraftLink
              href="/photos"
              external={false}
              pillLabel="photos"
              pillBg="var(--proto-cobalt)"
              pillFg="var(--proto-cream)"
              className="text-chapter-ink"
            >
              photographs
            </InlineCraftLink>
            , and{" "}
            <InlineCraftLink
              href="/writing"
              external={false}
              pillLabel="notes"
              pillBg="var(--proto-cobalt)"
              pillFg="var(--proto-cream)"
              className="text-chapter-ink"
            >
              write
            </InlineCraftLink>{" "}
            when something won’t leave me alone.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-6">
            <button
              type="button"
              aria-expanded={noteOpen}
              onPointerEnter={(e) => {
                setNoteHovered(true);
                if (e.pointerType === "mouse") playHoverChime();
              }}
              onPointerLeave={() => setNoteHovered(false)}
              onClick={() => {
                playTactileTick(2000, 1250);
                setNoteOpen((prev) => !prev);
              }}
              style={{ color: "var(--proto-cream)" }}
              className="cursor-pointer font-medium focus-visible:outline-2 focus-visible:outline-offset-4"
            >
              <HandUnderline
                active={noteHovered || noteOpen}
                color="var(--proto-cobalt)"
                strokeWidth={1.8}
              >
                {noteOpen ? "close my note" : "read my note"}
              </HandUnderline>
            </button>

            <button
              type="button"
              onClick={() => {
                setNudgeDismissed(true);
                setSignOpen(true);
                playTactileTick(2200, 1300);
              }}
              className="cursor-pointer tabular-nums transition-colors duration-150 hover:text-chapter-ink"
            >
              sign the wall · {count} ↗
            </button>
          </div>
        </motion.div>

        <AnimatePresence initial={false}>
          {noteOpen ? (
            <motion.div
              key="tray-note"
              initial={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
              animate={reduced ? { opacity: 1 } : { opacity: 1, height: "auto" }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
              transition={{ duration: reduced ? 0.14 : 0.38, ease: easeOutQuint }}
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
                  className="flex w-full max-w-[58rem] flex-col gap-5 border-t pt-8 pb-4"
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
                  <div className="relative h-56 w-full">
                    <SignatureWall
                      signatures={signatures}
                      arrangement="grid"
                      className="text-chapter-ink data-ready:opacity-55"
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
        className="relative z-20 grid w-full max-w-[86rem] translate-y-3 grid-cols-2 gap-3 sm:grid-cols-[1.28fr_1fr_1fr_1fr] sm:gap-4"
      >
        <TrayFoilPlate
          href={nyte.url}
          external
          label="Nyte"
          pill="01 · current · local agent runtime"
          active
          glow="-top-1/3 -left-1/3 bg-brand-nyte"
          borderHover="hover:border-brand-nyte/45 focus-visible:border-brand-nyte/45"
        >
          <span className="relative flex items-center gap-2.5">
            <DarkArtworkSvg artwork={nyteArt} className="relative size-8 shrink-0" />
            <span className="font-chapter-sans text-[30px]/8 font-semibold tracking-[-0.04em]">
              {nyte.name}
            </span>
          </span>
        </TrayFoilPlate>

        <TrayFoilPlate
          href="/experiences/comp-ai"
          label="Comp AI"
          pill="02 · founding engineer · 2025–26"
          glow="-top-1/3 -right-1/3 bg-brand-comp-ai"
          borderHover="hover:border-brand-comp-ai/40 focus-visible:border-brand-comp-ai/40"
        >
          <DarkArtworkSvg artwork={compAi} className="relative w-[132px] max-w-[78%]" />
        </TrayFoilPlate>

        <TrayFoilPlate
          href="/experiences/firetiger"
          label="Firetiger with Cursor"
          pill="03 · system engineer · 2025"
          glow="-bottom-1/3 -left-1/3 bg-linear-to-tr from-brand-firetiger-deep from-30% via-brand-firetiger via-55% to-brand-cursor"
          borderHover="hover:border-brand-firetiger/40 focus-visible:border-brand-firetiger/40"
        >
          <span className="relative flex size-[80px] items-center justify-center">
            <DarkArtworkSvg
              artwork={cursor}
              className="absolute top-1/2 left-1/2 z-0 h-[70px] w-[61px] translate-x-[calc(-50%+16px)] -translate-y-1/2 scale-90 opacity-25 transition-[transform,opacity] duration-300 ease-out group-hover/tile:z-10 group-hover/tile:-translate-x-1/2 group-hover/tile:scale-100 group-hover/tile:opacity-100 motion-reduce:transition-[opacity]"
            />
            <DarkArtworkSvg
              artwork={firetiger}
              className="absolute top-1/2 left-1/2 z-10 size-[78px] -translate-x-1/2 -translate-y-1/2 transition-[transform,opacity] duration-300 ease-out group-hover/tile:z-0 group-hover/tile:translate-x-[calc(-50%+16px)] group-hover/tile:scale-90 group-hover/tile:opacity-25 motion-reduce:transition-[opacity]"
            />
          </span>
        </TrayFoilPlate>

        <TrayFoilPlate
          href="/experiences/partykit"
          label="PartyKit"
          pill="04 · community · acq. cloudflare"
          glow="-right-1/3 -bottom-1/3 bg-brand-partykit"
          borderHover="hover:border-brand-partykit/40 focus-visible:border-brand-partykit/40"
        >
          <DarkArtworkSvg artwork={partykit} className="relative w-[108px] max-w-[72%]" />
        </TrayFoilPlate>
      </section>

      <AnimatePresence>
        {signOpen ? (
          <motion.div
            key="tray-sign-backdrop"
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
                Sign the darkroom wall.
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

function TrayFoilPlate(props: {
  href: string;
  external?: boolean;
  label: string;
  pill: string;
  active?: boolean;
  glow: string;
  borderHover: string;
  children: ReactNode;
}) {
  const [hovered, setHovered] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const reduced = useReducedMotion() === true;

  const onMove = (e: ReactPointerEvent<HTMLAnchorElement>) => {
    if (reduced || e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 10, ry: nx * 10 });
  };

  return (
    <div className="relative">
      <AnimatePresence>
        {hovered ? (
          <motion.span
            aria-hidden="true"
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.92 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, y: -6, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.94 }}
            transition={{ duration: reduced ? 0.1 : 0.2, ease: easeOutQuint }}
            style={{
              backgroundColor: "var(--proto-cobalt)",
              color: "var(--proto-cream)",
              transformOrigin: "bottom center",
            }}
            className="proto-popover-shadow pointer-events-none absolute -top-9 left-1/2 z-40 hidden -translate-x-1/2 items-center rounded-full px-3 py-1 font-chapter-mono text-[11px]/3.5 whitespace-nowrap select-none sm:inline-flex"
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
          if (e.pointerType === "mouse") playTactileTick(1700, 1100);
        }}
        onPointerMove={onMove}
        onPointerLeave={() => {
          setHovered(false);
          setTilt({ rx: 0, ry: 0 });
        }}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
        style={
          {
            backgroundColor: "var(--proto-dark-tile)",
            borderColor: props.active ? "rgba(122, 147, 214, 0.28)" : "rgba(255, 255, 255, 0.08)",
          } satisfies CSSProperties
        }
        className={`proto-tray-card group/tile @container relative isolate flex h-44 w-full items-center justify-center overflow-hidden rounded-t-lg border border-b-0 px-5 pb-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-chapter-ink sm:h-52 ${props.borderHover}`}
      >
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute -z-10 size-full rounded-full blur-3xl transition-opacity duration-300 ease-out ${
            props.active
              ? "opacity-22 group-hover/tile:opacity-45 group-focus-visible/tile:opacity-45"
              : "opacity-0 group-hover/tile:opacity-40 group-focus-visible/tile:opacity-40"
          } ${props.glow}`}
        />

        {props.active ? (
          <span
            aria-hidden="true"
            className="absolute top-3.5 right-3.5 size-1.5 rounded-full bg-canopy-cobalt"
          />
        ) : null}

        <span
          style={{
            transform: reduced
              ? undefined
              : `perspective(600px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            transition: hovered ? "transform 80ms ease-out" : "transform 280ms ease-out",
          }}
          className="relative flex size-full items-center justify-center text-chapter-ink opacity-90 transition-opacity duration-150 ease-out group-hover/tile:opacity-100 group-focus-visible/tile:opacity-100"
        >
          {props.children}
        </span>
      </a>
    </div>
  );
}

function DarkArtworkSvg(props: { artwork: Artwork; className?: string }) {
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
          <path key={idx} d={shape.d} fill="var(--proto-dark)" fillOpacity={shape.shade} />
        ) : (
          <path key={idx} d={shape.d} fill="currentColor" />
        ),
      )}
    </svg>
  );
}
