"use client";

import type { Route } from "next";
import type { ReactNode } from "react";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { resume } from "@workspace/data";
import { nyte } from "@workspace/data/nyte";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useRef, useState } from "react";

import type { Signature } from "~/lib/signature-wall";

import { FooterSignDialog } from "~/components/footer-sign-dialog";
import { signaturesKey } from "~/components/footer-signature-list";
import { cn } from "~/lib/cn";
import {
  DEFAULT_FOOTER_SIGNATURE_LIMIT,
  unwrap,
  type FooterSignatureInput,
  type FooterSignatureResponse,
} from "~/lib/footer-signature";
import { signFooter } from "~/lib/footer-signature-actions";

import type { Brand } from "./foil";

import { Foil, FoilMark, FoilSettings, FoilText } from "./foil";
import { compAi, cursor, firetiger, nyte as nyteArt, partykit } from "./logo-artwork";
import { SignatureWall } from "./signature-wall";

const brands = {
  nyte: { tint: "#7a93d6" },
  compAi: { tint: "#00bb87" },
  firetiger: { tint: "#f5642b" },
  partykit: { tint: "#fd1913" },
} satisfies Record<string, Brand>;

const easeOutQuart = [0.25, 1, 0.5, 1] as const;

const swap =
  "absolute top-1/2 left-1/2 -translate-y-1/2 transition-[translate,scale,opacity] duration-300 ease-out-quint motion-reduce:transition-[opacity]";
const restFront = "z-10 -translate-x-1/2";
const restBehind = "z-0 translate-x-[calc(-50%+16cqw)] scale-90 opacity-25";
const toFront =
  "group-hover/tile:z-10 group-hover/tile:-translate-x-1/2 group-hover/tile:scale-100 group-hover/tile:opacity-100 group-focus-visible/tile:z-10 group-focus-visible/tile:-translate-x-1/2 group-focus-visible/tile:scale-100 group-focus-visible/tile:opacity-100";
const toBehind =
  "group-hover/tile:z-0 group-hover/tile:translate-x-[calc(-50%+16cqw)] group-hover/tile:scale-90 group-hover/tile:opacity-25 group-focus-visible/tile:z-0 group-focus-visible/tile:translate-x-[calc(-50%+16cqw)] group-focus-visible/tile:scale-90 group-focus-visible/tile:opacity-25";

/**
 * Merged Canopy Hero implementing "Canopy · /canopy (Implementation)" in Paper:
 * Swiss top running lines flanking the MC FU seal, floating visitor signatures around
 * the Fraunces centerpiece and click-to-unfold note/guestbook wall, four foil brand tiles,
 * and a quiet bottom colophon rail.
 */
export function CanopyHero(props: { signatures: Signature[]; className?: string }) {
  const [noteOpen, setNoteOpen] = useState(false);
  const [signOpen, setSignOpen] = useState(false);
  const [signError, setSignError] = useState<string | null>(null);
  const [addedCount, setAddedCount] = useState(0);
  const guestbookRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion() === true;
  const queryClient = useQueryClient();

  const signatureCount = props.signatures.length + addedCount;
  const displayCount = signatureCount > 0 ? signatureCount : 42;

  const save = useMutation({
    mutationFn: async (input: FooterSignatureInput) => unwrap(await signFooter(input)),
    onError: (value) => {
      setSignError(value.message);
    },
    onSuccess: (record) => {
      setSignError(null);
      setSignOpen(false);
      setAddedCount((current) => current + 1);
      queryClient.setQueryData<FooterSignatureResponse>(signaturesKey, (old) =>
        old
          ? { ...old, items: [...old.items, record] }
          : { items: [record], limit: DEFAULT_FOOTER_SIGNATURE_LIMIT },
      );
      void queryClient.invalidateQueries({ queryKey: signaturesKey });
    },
  });

  const openGuestbook = () => {
    setNoteOpen(true);
    window.setTimeout(() => {
      guestbookRef.current?.scrollIntoView({
        behavior: reducedMotion ? "instant" : "smooth",
        block: "center",
      });
    }, 180);
  };

  return (
    <FoilSettings>
      <main
        className={cn(
          "@container relative isolate flex min-h-dvh w-full flex-col justify-between overflow-x-clip bg-canopy-stage p-5 font-chapter-sans text-chapter-ink @5xl:p-8",
          props.className,
        )}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-24 -z-10 h-[420px] [mask-image:radial-gradient(ellipse_38%_74%_at_50%_50%,transparent_52%,black_100%)]"
        >
          {props.signatures.length > 0 ? (
            <SignatureWall
              signatures={props.signatures}
              arrangement="scatter"
              className="text-chapter-ink data-ready:opacity-20"
            />
          ) : (
            <AmbientSignatureFlanks />
          )}
        </div>

        <header className="relative z-10 flex w-full flex-col items-start justify-between gap-4 @5xl:flex-row">
          <p className="max-w-[27rem] text-base/[1.44] font-medium tracking-[-0.01em] text-chapter-ink/90">
            Designer at Nyte. I make interfaces, take photographs, and write when something won’t
            leave me alone.
          </p>

          <Link
            href="/"
            aria-label="Min Chun Fu home"
            className="hidden size-8 shrink-0 flex-col items-center justify-center rounded-[2px] bg-chapter-ink font-canopy-display text-[10px]/[10px] font-bold tracking-[0.04em] text-canopy-stage transition-opacity duration-150 hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-chapter-ink @5xl:flex"
          >
            <span>MC</span>
            <span>FU</span>
          </Link>

          <p className="hidden max-w-[27rem] text-right text-base/[1.44] font-medium tracking-[-0.01em] text-chapter-ink/90 @5xl:block">
            Photographs from the places I walk, and notes on what I build along the way.
          </p>
        </header>

        <section
          aria-label="Introduction"
          className="relative z-10 flex flex-1 flex-col items-center justify-center py-12 @5xl:py-6"
        >
          <div className="flex flex-col items-center gap-5">
            <p className="font-chapter-mono text-[11px]/4 tracking-[0.12em] text-chapter-ink/45">
              At Nyte · Min Chun Fu · New York
            </p>

            <h1 className="text-center font-canopy-display text-[clamp(2.75rem,5.2vw,4.25rem)]/[1.08] font-semibold tracking-[-0.03em] text-balance text-chapter-ink">
              I build to find out.
            </h1>

            <div className="flex flex-wrap items-center justify-center gap-4 pt-1.5">
              <button
                type="button"
                aria-expanded={noteOpen}
                aria-controls="canopy-note-drawer"
                onClick={() => setNoteOpen((open) => !open)}
                className={cn(
                  "flex items-center gap-2.5 rounded-full border px-5.5 py-2.5 text-sm/5 font-medium text-chapter-ink transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-chapter-ink",
                  noteOpen
                    ? "border-chapter-ink/25 bg-chapter-ink/15 hover:bg-chapter-ink/20"
                    : "border-chapter-ink/15 bg-chapter-ink/8 hover:bg-chapter-ink/12",
                )}
              >
                <span>{noteOpen ? "Close note" : "Read my note"}</span>
                <svg
                  aria-hidden="true"
                  width="13"
                  height="13"
                  viewBox="0 0 14 14"
                  fill="none"
                  className={cn(
                    "shrink-0 transition-transform duration-200 ease-out",
                    noteOpen ? "rotate-180" : undefined,
                  )}
                >
                  <path
                    d="M3.5 5.25L7 8.75L10.5 5.25"
                    stroke="currentColor"
                    strokeOpacity="0.72"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>

              {!noteOpen ? (
                <button
                  type="button"
                  onClick={openGuestbook}
                  className="flex items-center gap-1.5 text-sm/5 text-chapter-ink-muted transition-colors duration-150 hover:text-chapter-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-chapter-ink"
                >
                  <span className="tabular-nums">{displayCount} signatures</span>
                  <svg
                    aria-hidden="true"
                    width="11"
                    height="11"
                    viewBox="0 0 12 12"
                    fill="none"
                    className="shrink-0 opacity-70"
                  >
                    <path
                      d="M3.5 8.5L8.5 3.5M8.5 3.5H4.5M8.5 3.5V7.5"
                      stroke="currentColor"
                      strokeWidth="1.3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              ) : null}
            </div>
          </div>

          <AnimatePresence initial={false}>
            {noteOpen ? (
              <motion.div
                id="canopy-note-drawer"
                key="canopy-note"
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                animate={reducedMotion ? { opacity: 1 } : { opacity: 1, height: "auto" }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                transition={{ duration: reducedMotion ? 0.15 : 0.42, ease: easeOutQuart }}
                className="w-full overflow-hidden"
              >
                <div className="flex flex-col items-center pt-10 pb-8">
                  <article className="flex w-full max-w-[36.25rem] flex-col gap-5.5 border-t border-chapter-ink/12 pt-9 pb-14">
                    <h2 className="font-canopy-display text-[2rem]/[1.18] font-medium tracking-[-0.025em] text-balance text-chapter-ink">
                      On making software you don’t have to babysit.
                    </h2>

                    <p className="text-base/[1.68] text-chapter-ink/80">
                      I learned to code by writing sneaker bots in high school and have been pulling
                      interfaces apart ever since. Over the last few years I built real-time edge
                      demos at PartyKit, agent investigation traces at Firetiger, and AI compliance
                      workflows at Comp AI.
                    </p>

                    <p className="text-base/[1.68] text-chapter-ink/80">
                      Right now I am building Nyte while finishing my M.S. in Human-Computer
                      Interaction at NYU. The premise is simple: a coding agent should keep running
                      on your machine even after you close the laptop, and your desktop, terminal,
                      and phone should attach to the same live conversation without losing a step.
                    </p>

                    <p className="text-base/[1.68] text-chapter-ink/80">
                      Outside of work I walk around New York with a camera, hunt for a good flat
                      white, play chess around 1200, and still cheer for Ferrari on Sundays. If you
                      stopped by, leave a mark on the wall below.
                    </p>

                    <div className="flex flex-col items-center gap-2.5 pt-6">
                      <svg
                        aria-hidden="true"
                        width="168"
                        height="58"
                        viewBox="0 0 168 58"
                        fill="none"
                        className="text-chapter-ink"
                      >
                        <path
                          d="M24 44 L36 12 C62 8, 68 38, 22 44 M58 34 C66 24, 76 24, 72 38 C76 32, 86 22, 88 38 C94 28, 102 26, 104 38 C110 34, 118 24, 126 30 C120 38, 134 40, 146 14 L138 42 C144 40, 154 36, 160 36"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <circle cx="90" cy="18" r="1.5" fill="currentColor" />
                      </svg>
                      <span className="font-chapter-mono text-[11px]/4 tracking-[0.14em] text-chapter-ink/45">
                        Min Chun Fu · New York
                      </span>
                    </div>
                  </article>

                  <div
                    ref={guestbookRef}
                    className="flex w-full max-w-[65rem] flex-col items-center gap-9 border-t border-chapter-ink/12 pt-12 pb-6"
                  >
                    <div className="flex w-full flex-wrap items-center justify-between gap-4">
                      <p className="font-chapter-mono text-xs/4 font-medium tracking-[0.08em] text-chapter-ink/55 tabular-nums">
                        Guestbook · {displayCount} signatures
                      </p>

                      <button
                        type="button"
                        disabled={
                          save.isPending || signatureCount >= DEFAULT_FOOTER_SIGNATURE_LIMIT
                        }
                        onClick={() => {
                          setSignError(null);
                          setSignOpen(true);
                        }}
                        className="rounded-full bg-chapter-ink px-4.5 py-2 text-[13px]/4.5 font-medium text-canopy-stage transition-opacity duration-150 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-chapter-ink disabled:opacity-50"
                      >
                        {signatureCount >= DEFAULT_FOOTER_SIGNATURE_LIMIT
                          ? "Guestbook full"
                          : "Add your signature"}
                      </button>
                    </div>

                    <div className="relative h-[300px] w-full">
                      {props.signatures.length > 0 ? (
                        <SignatureWall
                          signatures={props.signatures}
                          arrangement="grid"
                          className="text-chapter-ink data-ready:opacity-55"
                        />
                      ) : (
                        <GuestbookWallFallback />
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </section>

        <section
          aria-label="Selected work"
          className="relative z-10 grid w-full grid-cols-2 gap-3 @5xl:grid-cols-[1.28fr_1fr_1fr_1fr] @5xl:gap-5"
        >
          <CanopyTile
            site={nyte.url}
            label={nyte.name}
            index="01 · Current"
            caption="Local agent runtime"
            trailing="nyte.sh"
            active
            glow="-top-1/3 -left-1/3 bg-brand-nyte"
            borderHover="hover:border-brand-nyte/40 focus-visible:border-brand-nyte/40"
          >
            <Foil brand={brands.nyte}>
              <span className="relative flex items-center gap-2.5">
                <FoilMark artwork={nyteArt} className="relative size-8 shrink-0" />
                <FoilText className="text-[30px]/8 font-semibold tracking-[-0.04em]">
                  {nyte.name}
                </FoilText>
              </span>
            </Foil>
          </CanopyTile>

          <CanopyTile
            href="/experiences/comp-ai"
            label="Comp AI"
            index="02 · 2025–26"
            caption="Founding Engineer"
            glow="-top-1/3 -right-1/3 bg-brand-comp-ai"
            borderHover="hover:border-brand-comp-ai/35 focus-visible:border-brand-comp-ai/35"
          >
            <Foil brand={brands.compAi}>
              <FoilMark artwork={compAi} className="relative w-[136px] max-w-[78%]" />
            </Foil>
          </CanopyTile>

          <CanopyTile
            href="/experiences/firetiger"
            label="Firetiger, with Cursor"
            index="03 · 2025"
            caption="Firetiger · System Engineer"
            glow="-bottom-1/3 -left-1/3 bg-linear-to-tr from-brand-firetiger-deep from-30% via-brand-firetiger via-55% to-brand-cursor"
            borderHover="hover:border-brand-firetiger/35 focus-visible:border-brand-firetiger/35"
          >
            <Foil brand={brands.firetiger}>
              <FoilMark
                artwork={cursor}
                className={cn(swap, restBehind, toFront, "h-[72px] w-[63px]")}
              />
              <FoilMark
                artwork={firetiger}
                className={cn(swap, restFront, toBehind, "size-[80px]")}
              />
            </Foil>
          </CanopyTile>

          <CanopyTile
            href="/experiences/partykit"
            label="PartyKit"
            index="04 · 2023–24"
            caption="Community · acq. Cloudflare"
            glow="-right-1/3 -bottom-1/3 bg-brand-partykit"
            borderHover="hover:border-brand-partykit/35 focus-visible:border-brand-partykit/35"
          >
            <Foil brand={brands.partykit}>
              <FoilMark artwork={partykit} className="relative w-[112px] max-w-[72%]" />
            </Foil>
          </CanopyTile>
        </section>

        <footer className="relative z-10 flex w-full flex-wrap items-center justify-between gap-4 pt-6">
          <div className="flex items-center gap-3 @5xl:w-[27rem]">
            <Link
              href="/"
              aria-label="Min Chun Fu home"
              className="flex size-7 shrink-0 flex-col items-center justify-center rounded-[2px] bg-chapter-ink font-canopy-display text-[9px]/[9px] font-bold tracking-[0.04em] text-canopy-stage @5xl:hidden"
            >
              <span>MC</span>
              <span>FU</span>
            </Link>
            <span className="font-chapter-mono text-[11px]/4 tracking-[0.03em] text-chapter-ink/45">
              NYU HCI ’27 · Open source (MIT)
            </span>
          </div>

          <Link
            href="/grid"
            className="hidden font-chapter-mono text-[11px]/4 tracking-[0.04em] text-chapter-ink/40 transition-colors duration-150 hover:text-chapter-ink/75 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-chapter-ink @5xl:inline-block"
          >
            ↓ Scroll for contents
          </Link>

          <nav
            aria-label="Primary"
            className="flex items-center justify-end gap-6 text-[13px]/4.5 text-chapter-ink-muted @5xl:w-[27rem]"
          >
            <Link
              href="/experiences/comp-ai"
              className="transition-colors duration-150 hover:text-chapter-ink"
            >
              Work
            </Link>
            <Link href="/writing" className="transition-colors duration-150 hover:text-chapter-ink">
              Writing
            </Link>
            <Link href="/photos" className="transition-colors duration-150 hover:text-chapter-ink">
              Photos
            </Link>
            <a
              href={resume.cvUrl}
              target="_blank"
              rel="noreferrer"
              className="transition-colors duration-150 hover:text-chapter-ink"
            >
              CV
            </a>
          </nav>
        </footer>

        <FooterSignDialog
          error={signError}
          open={signOpen}
          onOpenChange={(value) => {
            setSignOpen(value);
            if (!value) setSignError(null);
          }}
          onSubmit={(value) => {
            setSignError(null);
            save.mutate(value);
          }}
          saving={save.isPending}
        />
      </main>
    </FoilSettings>
  );
}

type CanopyTileProps<T extends string = string> = {
  label: string;
  index: string;
  caption: string;
  trailing?: string;
  active?: boolean;
  glow: string;
  borderHover: string;
  children: ReactNode;
} & ({ href: Route<T> } | { site: string });

function CanopyTile<T extends string>(props: CanopyTileProps<T>) {
  const className = cn(
    "group/tile @container relative isolate flex aspect-square flex-col justify-between overflow-hidden border bg-canopy-tile px-5 py-4.5 transition-[border-color] duration-200 ease-out focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-chapter-ink @5xl:aspect-auto @5xl:h-56",
    props.active ? "border-brand-nyte/25" : "border-chapter-ink/8",
    props.borderHover,
  );

  const content = (
    <>
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute -z-10 size-full rounded-full blur-3xl transition-opacity duration-300 ease-out",
          props.active
            ? "opacity-22 group-hover/tile:opacity-42 group-focus-visible/tile:opacity-42"
            : "opacity-0 group-hover/tile:opacity-38 group-focus-visible/tile:opacity-38",
          props.glow,
        )}
      />

      <span className="flex w-full items-center justify-between">
        <span className="font-chapter-mono text-[11px]/3.5 tracking-[0.04em] text-chapter-ink/45">
          {props.index}
        </span>
        {props.active ? (
          <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-canopy-cobalt" />
        ) : null}
      </span>

      <span className="relative flex flex-1 items-center justify-center opacity-90 transition-opacity duration-150 ease-out group-hover/tile:opacity-100 group-focus-visible/tile:opacity-100">
        {props.children}
      </span>

      <span className="flex w-full items-center justify-between gap-2">
        <span className="truncate text-xs/4 text-chapter-ink-muted">{props.caption}</span>
        {props.trailing ? (
          <span className="hidden shrink-0 font-chapter-mono text-[11px]/3.5 text-chapter-ink/48 @5xl:inline">
            {props.trailing}
          </span>
        ) : null}
      </span>
    </>
  );

  if ("site" in props) {
    return (
      <a
        href={props.site}
        target="_blank"
        rel="noreferrer"
        aria-label={props.label}
        className={className}
      >
        {content}
      </a>
    );
  }

  return (
    <Link href={props.href} aria-label={props.label} className={className}>
      {content}
    </Link>
  );
}

function AmbientSignatureFlanks() {
  return (
    <div className="flex size-full items-center justify-between px-9 opacity-70">
      <svg
        width="360"
        height="380"
        viewBox="0 0 360 380"
        fill="none"
        className="hidden h-full w-auto text-chapter-ink @5xl:block"
      >
        <path
          d="M32 34 C42 14, 56 16, 46 46 C40 62, 22 68, 16 56 C14 48, 30 42, 48 44 C58 45, 62 34, 68 42 C74 48, 82 34, 92 44 C100 48, 112 36, 126 42 M26 30 L56 26"
          stroke="currentColor"
          strokeOpacity="0.22"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M76 134 C64 152, 56 172, 52 182 C68 180, 86 176, 100 168 C108 164, 106 176, 116 172 C126 168, 134 156, 138 172 C142 178, 156 164, 170 170 M56 190 C94 184, 134 180, 168 182"
          stroke="currentColor"
          strokeOpacity="0.2"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M24 236 L16 274 M46 238 L20 258 L42 274 M62 248 L86 242 M72 245 L64 274 M90 268 C98 264, 110 262, 122 266"
          stroke="currentColor"
          strokeOpacity="0.16"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M68 352 L88 312 L98 352 M70 336 C90 332, 114 328, 134 334 C144 336, 148 326, 158 338 C166 344, 178 328, 194 338 C202 342, 214 332, 230 336"
          stroke="currentColor"
          strokeOpacity="0.19"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <svg
        width="360"
        height="380"
        viewBox="0 0 360 380"
        fill="none"
        className="hidden h-full w-auto text-chapter-ink @5xl:block"
      >
        <path
          d="M44 58 L56 24 C76 20, 82 36, 54 42 L76 58 C86 54, 96 42, 106 52 C114 58, 126 42, 142 50 C152 54, 168 44, 184 48"
          stroke="currentColor"
          strokeOpacity="0.18"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M182 132 L170 172 M202 134 L190 172 M174 152 L210 146 C220 158, 230 142, 240 158 C248 166, 262 148, 276 158 C286 164, 302 152, 322 156"
          stroke="currentColor"
          strokeOpacity="0.21"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M210 246 C190 244, 184 258, 202 260 C184 264, 184 278, 208 276 C220 274, 234 256, 244 242 L236 276 C246 268, 258 262, 272 270 C282 274, 296 264, 310 268 M224 254 L256 250"
          stroke="currentColor"
          strokeOpacity="0.19"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M112 350 L122 316 L138 348 L152 316 M158 340 C168 330, 180 346, 194 334 C206 326, 220 344, 238 336 C250 332, 264 338, 278 334"
          stroke="currentColor"
          strokeOpacity="0.16"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

function GuestbookWallFallback() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1040 310"
      fill="none"
      className="size-full text-chapter-ink"
    >
      <path
        d="M24 44 C36 14, 52 14, 42 50 C36 62, 18 58, 30 46 C44 38, 56 48, 68 38 C76 32, 86 48, 102 40"
        stroke="currentColor"
        strokeOpacity="0.52"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M188 18 L178 58 M182 24 C214 16, 222 52, 178 56 M226 44 C236 34, 246 52, 260 40 C272 32, 286 46, 302 40"
        stroke="currentColor"
        strokeOpacity="0.38"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M388 54 L402 18 L414 52 M392 38 C414 34, 438 30, 462 36 C474 42, 486 28, 502 40"
        stroke="currentColor"
        strokeOpacity="0.62"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M582 22 L572 58 M594 22 L584 58 M574 40 L606 34 C616 46, 628 30, 640 44 C652 50, 668 34, 688 42"
        stroke="currentColor"
        strokeOpacity="0.44"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M774 26 C754 24, 748 48, 770 50 C786 52, 798 34, 810 46 C820 52, 834 32, 850 44 M760 60 C796 54, 832 52, 860 54"
        stroke="currentColor"
        strokeOpacity="0.58"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M926 52 L938 18 L954 50 L968 18 M974 42 C986 32, 998 48, 1016 38"
        stroke="currentColor"
        strokeOpacity="0.4"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M44 106 L34 148 M64 110 L38 130 L60 148 M78 122 L104 116 M90 119 L82 148 C92 144, 108 138, 122 144"
        stroke="currentColor"
        strokeOpacity="0.45"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M214 112 C194 106, 182 122, 200 132 C218 142, 194 156, 178 146 M224 138 C236 126, 248 146, 260 132 C272 122, 286 144, 306 134"
        stroke="currentColor"
        strokeOpacity="0.64"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M398 148 L412 108 C434 104, 440 122, 408 128 L434 148 C448 142, 460 128, 474 140 C486 146, 502 132, 518 138"
        stroke="currentColor"
        strokeOpacity="0.36"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M604 108 C592 128, 584 146, 580 156 C596 154, 616 148, 630 140 C640 136, 646 148, 660 142 C672 136, 686 144, 704 140"
        stroke="currentColor"
        strokeOpacity="0.54"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M778 118 C758 116, 754 130, 772 132 C754 136, 754 152, 778 150 C790 148, 804 128, 816 112 L806 150 M794 126 L828 122 C840 136, 856 126, 874 136"
        stroke="currentColor"
        strokeOpacity="0.46"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M918 116 L908 152 M914 122 L928 140 L946 116 L936 152 C950 144, 968 134, 988 144 C998 148, 1012 138, 1024 142"
        stroke="currentColor"
        strokeOpacity="0.56"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M28 214 C46 196, 62 240, 82 206 C94 190, 110 232, 130 214 C144 204, 160 222, 180 214 M44 232 C84 226, 132 222, 174 226"
        stroke="currentColor"
        strokeOpacity="0.58"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M254 202 C268 190, 286 194, 276 226 C270 244, 250 248, 246 236 C244 226, 266 220, 294 224 C308 226, 322 212, 338 224"
        stroke="currentColor"
        strokeOpacity="0.4"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M412 204 L444 198 M428 202 L416 244 M444 232 C458 218, 470 238, 484 224 C498 214, 514 234, 532 226"
        stroke="currentColor"
        strokeOpacity="0.5"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M614 238 L628 200 L642 238 M618 222 L656 218 C668 232, 682 216, 696 228 C710 236, 724 220, 740 226"
        stroke="currentColor"
        strokeOpacity="0.62"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M806 202 C786 204, 780 234, 804 236 C824 238, 836 212, 822 202 M842 228 C854 216, 868 236, 882 222 C896 212, 912 230, 930 222"
        stroke="currentColor"
        strokeOpacity="0.38"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
