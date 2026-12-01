"use client";

import { formatForDisplay, useHotkey } from "@tanstack/react-hotkeys";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FocusEvent } from "react";

import { tabs } from "~/components/header";
import { DisplayTitle } from "~/components/ui/display-title";
import { Mark } from "~/components/ui/mark";
import { cn } from "~/lib/cn";

import {
  assign,
  GRID,
  glyphs,
  initialTiles,
  POOL,
  type Corner,
  type Href,
  type Tile,
} from "./glyphs";

const intro = { decodeCap: 1500, spawn: 900, hold: 350, form: 900 };

const swap = { staggerEach: 14, staggerMax: 160 };

const scatter = { radius: GRID * 0.55, falloff: 0.675 };

type Phase = "idle" | "spawn" | "live";

type Point = { x: number; y: number };

const corners = {
  tl: "rounded-tl-[100%]",
  tr: "rounded-tr-[100%]",
  bl: "rounded-bl-[100%]",
  br: "rounded-br-[100%]",
} as const;

function rounded(corner: Corner) {
  return corner ? corners[corner] : undefined;
}

function easeInOut(progress: number) {
  return progress < 0.5 ? 2 * progress ** 2 : 1 - (-2 * progress + 2) ** 2 / 2;
}

function timeWhenEaseInOutReaches(share: number) {
  return share < 0.5 ? Math.sqrt(share / 2) : 1 - Math.sqrt((1 - share) / 2);
}

function shuffled(length: number) {
  const order = Array.from({ length }, (_, index) => index);
  for (let index = order.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [order[index], order[other]] = [order[other] ?? index, order[index] ?? other];
  }
  return order;
}

function spawnPoints() {
  const centre = (GRID - 1) / 2;
  return Array.from({ length: POOL }, () => {
    const distance = scatter.radius * Math.random() ** scatter.falloff;
    const angle = Math.random() * Math.PI * 2;
    return { x: centre + Math.cos(angle) * distance, y: centre + Math.sin(angle) * distance };
  });
}

function staggerMoversTopToBottom(before: readonly Tile[], after: readonly Tile[]) {
  const movers = after
    .map((tile, index) => ({ tile, index }))
    .filter(({ tile, index }) => {
      const was = before[index]?.cell;
      return tile.cell && (!was || was.x !== tile.cell.x || was.y !== tile.cell.y);
    })
    .sort((a, b) => a.tile.y - b.tile.y || a.tile.x - b.tile.x);

  const delays = after.map(() => 0);
  movers.forEach(({ index }, rank) => {
    delays[index] = Math.min(rank * swap.staggerEach, swap.staggerMax);
  });
  return delays;
}

/**
 * The home hero with the mosaic from the /propose recommendation: photographs gather into the
 * Mark the way the Media Lab's hero gathers into its logo (pop in, hold, settle), and pointing
 * at a page in the nav rewrites them into that page's key. Only the cells the two glyphs don't
 * share move, so the change reads as one letter turning into another.
 */
export function GlyphHero({ photos }: { photos: string[] }) {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("idle");
  const [href, setHref] = useState<Href>("/");
  const [tiles, setTiles] = useState(initialTiles);
  const [delays, setDelays] = useState<number[]>(() => tiles.map(() => 0));
  const [spawn, setSpawn] = useState<{ points: Point[]; rank: number[] } | null>(null);
  const [shown, setShown] = useState(0);
  const [painted, setPainted] = useState(() => tiles.map((_, index) => index));
  const images = useRef<(HTMLImageElement | null)[]>([]);
  const target = useRef<Href>("/");

  useHotkey("H", () => router.push("/"));
  useHotkey("P", () => router.push("/photos"));
  useHotkey("R", () => router.push("/writing"));
  useHotkey("A", () => router.push("/about"));

  useEffect(() => {
    let cancelled = false;
    let frame = 0;
    const timers: number[] = [];
    const wait = (ms: number) =>
      new Promise<void>((resolve) => timers.push(window.setTimeout(resolve, ms)));
    const decoded = Promise.all(
      images.current.map((image) => image?.decode().catch(() => undefined)),
    );

    void Promise.race([decoded, wait(intro.decodeCap)]).then(() => {
      if (cancelled) return;

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setPhase("live");
        return;
      }

      const points = spawnPoints();
      const order = shuffled(POOL);
      const rank = order.map(() => 0);
      order.forEach((tile, position) => {
        rank[tile] = position;
      });

      setSpawn({ points, rank });
      setShown(0);
      setPhase("spawn");

      const start = performance.now();
      const reveal = (now: number) => {
        const progress = Math.min(1, (now - start) / intro.spawn);
        setShown(Math.ceil(easeInOut(progress) * POOL));
        if (progress < 1) {
          frame = requestAnimationFrame(reveal);
          return;
        }

        void wait(intro.hold).then(() => {
          if (cancelled) return;
          const scattered = points.map((point) => ({ cell: null, ...point }));
          setTiles(assign(scattered, glyphs[target.current]));
          setDelays(rank.map((position) => intro.form * timeWhenEaseInOutReaches(position / POOL)));
          setPhase("live");
        });
      };
      frame = requestAnimationFrame(reveal);
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  const show = (next: Href) => {
    target.current = next;
    if (next === href) return;
    setHref(next);
    if (phase !== "live") return;

    const moved = assign(tiles, glyphs[next]);
    setDelays(staggerMoversTopToBottom(tiles, moved));
    setTiles(moved);
  };

  const leave = (event: FocusEvent<HTMLElement>) => {
    const next = event.relatedTarget;
    if (next instanceof Node && event.currentTarget.contains(next)) return;
    show("/");
  };

  const repaint = (index: number) => {
    if (phase !== "live" || photos.length < 2) return;
    setPainted((current) => {
      const next = [...current];
      const was = current[index] ?? index;
      const offset = 1 + Math.floor(Math.random() * (photos.length - 1));
      next[index] = (was + offset) % photos.length;
      return next;
    });
  };

  return (
    <div className="grid min-h-dvh grid-rows-[auto_1fr_auto] gap-10 bg-chapter-stage px-5 pt-8 pb-8 font-chapter-sans text-chapter-ink desktop:px-10">
      <header className="flex flex-col gap-6 desktop:grid desktop:grid-cols-[1fr_auto_1fr] desktop:items-start">
        <Link href="/" className="flex items-start gap-3 self-start" aria-label="Daniel, home">
          <Mark size="lg" />
          <span
            aria-hidden="true"
            className="flex flex-col pt-1.5 text-base/4 font-bold tracking-tight"
          >
            <span>name</span>
            <span>is</span>
            <span>daniel</span>
          </span>
        </Link>

        <nav
          aria-label="Primary"
          onPointerLeave={() => show("/")}
          onBlur={leave}
          className="flex flex-wrap items-center gap-x-8 gap-y-2 desktop:pt-3"
        >
          {tabs.map((tab) => (
            <Link
              key={tab.href}
              href={tab.href}
              onPointerEnter={() => show(tab.href)}
              onFocus={() => show(tab.href)}
              aria-keyshortcuts={tab.key}
              className="flex items-baseline gap-2 text-xl font-bold tracking-tight focus-visible:rounded-xs focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-chapter-ink"
            >
              <span className="hidden font-chapter-mono text-xs font-normal tracking-normal text-chapter-ink-muted desktop:inline">
                [{formatForDisplay(tab.key)}]
              </span>
              <span>{tab.text}</span>
            </Link>
          ))}
        </nav>
      </header>

      <main className="grid content-center items-center gap-10 desktop:grid-cols-[1fr_auto_1fr]">
        <DisplayTitle render="h1" size="title" className="max-w-[12ch]">
          I design how people and agents work together.
        </DisplayTitle>

        <div
          role="img"
          aria-label={`Photographs gathering into ${glyphs[href].label}`}
          data-phase={phase}
          className="group/mosaic relative size-[calc(var(--cell)*8)] justify-self-center [--cell:min(4rem,calc((100vw-2.5rem)/8))]"
        >
          {tiles.map((tile, index) => {
            const point = phase === "spawn" ? spawn?.points[index] : undefined;
            const at = point ?? tile;
            const visible = phase === "spawn" ? (spawn?.rank[index] ?? 0) < shown : !!tile.cell;
            const photo = photos.length ? photos[(painted[index] ?? index) % photos.length] : null;

            return (
              <span
                key={index}
                onPointerEnter={() => repaint(index)}
                style={{
                  transform: `translate(calc(${at.x} * var(--cell)), calc(${at.y} * var(--cell)))`,
                  transitionDelay: phase === "live" ? `${delays[index] ?? 0}ms` : undefined,
                }}
                className={cn(
                  "absolute top-0 left-0 size-(--cell) overflow-hidden bg-chapter-glass will-change-transform",
                  phase === "live"
                    ? "transition-[transform,opacity,border-radius] duration-500 ease-out-quint motion-reduce:transition-none"
                    : "transition-none",
                  visible ? "opacity-100" : "pointer-events-none opacity-0",
                  phase !== "spawn" && rounded(tile.cell?.corner ?? null),
                  "motion-safe:group-data-[phase=idle]/mosaic:opacity-0",
                )}
              >
                {photo && (
                  <img
                    ref={(node) => {
                      images.current[index] = node;
                    }}
                    src={photo}
                    alt=""
                    draggable={false}
                    className="size-full object-cover select-none"
                  />
                )}
              </span>
            );
          })}
        </div>

        <DisplayTitle
          render="p"
          size="title"
          className="max-w-[12ch] desktop:justify-self-end desktop:text-right"
        >
          At Nyte, I build to find out.
        </DisplayTitle>
      </main>

      <footer className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-3">
        <DisplayTitle size="title">Photographs from the places I walk.</DisplayTitle>
        <Link
          href="/photos"
          className="text-sm font-semibold underline underline-offset-4 hover:text-chapter-ink-muted"
        >
          All photos
        </Link>
      </footer>
    </div>
  );
}
