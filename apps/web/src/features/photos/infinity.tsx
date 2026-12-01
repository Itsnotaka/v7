"use client";

import type { MotionValue } from "motion/react";
import type { ImageLoader } from "next/image";
import type { ReactNode, PointerEvent as ReactPointerEvent } from "react";

import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";

import type { Print } from "./rolls";
import type { Scope } from "./tile";

import { Tile } from "./tile";

type Size = { width: number; height: number };

type Placed = { print: Print; index: number; x: number; width: number };

type Row = { tiles: Placed[]; length: number; shift: number };

type Grab = { id: number; x: number; y: number; fromX: number; fromY: number; moved: boolean };

const threshold = 4;

const glide = { type: "inertia", power: 0.35, timeConstant: 320 } as const;

const settle = { type: "spring", duration: 0.5, bounce: 0 } as const;

/**
 * Every print on one canvas that pans forever in both directions. Rows share a fixed height and
 * keep each frame's own proportions; each row loops at its own length, so nothing is stretched
 * to line the rows up.
 */
export function InfiniteCanvas(props: {
  prints: readonly Print[];
  loader: ImageLoader;
  lifted: (index: number, scope: Scope) => boolean;
  onOpen: (index: number, scope: Scope) => void;
}) {
  const viewport = useRef<HTMLDivElement>(null);
  const grab = useRef<Grab | null>(null);
  const dragged = useRef(false);
  const [size, setSize] = useState<Size | null>(null);
  const reduced = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  useLayoutEffect(() => {
    const node = viewport.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return;
      const { width, height } = entry.contentRect;
      setSize((current) =>
        current?.width === width && current.height === height ? current : { width, height },
      );
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const node = viewport.current;
    if (!node) return;
    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey) return;
      event.preventDefault();
      const unit = event.deltaMode === 1 ? 16 : 1;
      x.stop();
      y.stop();
      x.set(x.get() - event.deltaX * unit);
      y.set(y.get() - event.deltaY * unit);
    };
    node.addEventListener("wheel", onWheel, { passive: false });
    return () => node.removeEventListener("wheel", onWheel);
  }, [x, y]);

  const layout = size ? arrange(props.prints, size) : null;

  const pan = (dx: number, dy: number) => {
    const options = reduced ? { duration: 0 } : settle;
    animate(x, x.get() + dx, options);
    animate(y, y.get() + dy, options);
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    x.stop();
    y.stop();
    dragged.current = false;
    grab.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      fromX: x.get(),
      fromY: y.get(),
      moved: false,
    };
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const current = grab.current;
    if (!current || current.id !== event.pointerId) return;
    const dx = event.clientX - current.x;
    const dy = event.clientY - current.y;
    if (!current.moved) {
      if (Math.hypot(dx, dy) < threshold) return;
      current.moved = true;
      dragged.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    x.set(current.fromX + dx);
    y.set(current.fromY + dy);
  };

  const onPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const current = grab.current;
    if (!current || current.id !== event.pointerId) return;
    grab.current = null;
    if (!current.moved || reduced) return;
    animate(x, x.get(), { ...glide, velocity: x.getVelocity() });
    animate(y, y.get(), { ...glide, velocity: y.getVelocity() });
  };

  const reveal = (node: HTMLButtonElement) => {
    const frame = viewport.current;
    if (!frame || !node.matches(":focus-visible")) return;
    const outer = frame.getBoundingClientRect();
    const inner = node.getBoundingClientRect();
    const margin = 48;
    const dx =
      inner.left < outer.left + margin
        ? outer.left + margin - inner.left
        : inner.right > outer.right - margin
          ? outer.right - margin - inner.right
          : 0;
    const dy =
      inner.top < outer.top + margin
        ? outer.top + margin - inner.top
        : inner.bottom > outer.bottom - margin
          ? outer.bottom - margin - inner.bottom
          : 0;
    if (dx || dy) pan(dx, dy);
  };

  return (
    <div
      ref={viewport}
      role="region"
      data-pan
      aria-label="All frames. Drag, scroll or use the arrow keys to move around."
      tabIndex={0}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onKeyDown={(event) => {
        const step = 240;
        const moves: Record<string, [number, number]> = {
          ArrowLeft: [step, 0],
          ArrowRight: [-step, 0],
          ArrowUp: [0, step],
          ArrowDown: [0, -step],
        };
        const move = moves[event.key];
        if (!move) return;
        event.preventDefault();
        pan(...move);
      }}
      className="relative h-[70dvh] cursor-grab touch-none overflow-clip overscroll-contain mask-y-from-94% mask-x-from-94% focus-ring-4 outline-ink select-none active:cursor-grabbing sm:h-[calc(100dvh-8rem)]"
    >
      {layout ? (
        <Stack layout={layout} y={y}>
          {(copy, top) =>
            layout.rows.map((row, rowIndex) => (
              <Strip
                key={`${copy}-${rowIndex}-${row.length}`}
                row={row}
                top={top + rowIndex * layout.pitch}
                height={layout.height}
                copies={Math.ceil(layout.width / row.length) + 1}
                x={x}
              >
                {(tile, column) => {
                  const scope = `infinity-${copy}-${column}`;
                  const original = copy === 0 && column === 0;

                  return (
                    <Tile
                      print={tile.print}
                      scope={scope}
                      loader={props.loader}
                      lifted={props.lifted(tile.index, scope)}
                      tabIndex={original ? 0 : -1}
                      onFocus={reveal}
                      onOpen={(event) => {
                        if (dragged.current) {
                          event.preventDefault();
                          return;
                        }
                        props.onOpen(tile.index, scope);
                      }}
                      style={{
                        left: column * row.length + tile.x,
                        width: tile.width,
                        height: layout.height,
                      }}
                      className="absolute top-0"
                    />
                  );
                }}
              </Strip>
            ))
          }
        </Stack>
      ) : null}
    </div>
  );
}

function Stack(props: {
  layout: ReturnType<typeof arrange>;
  y: MotionValue<number>;
  children: (copy: number, top: number) => ReactNode;
}) {
  const block = props.layout.rows.length * props.layout.pitch;
  const offset = useTransform(props.y, (value) => wrap(value, block));
  const copies = Math.ceil(props.layout.viewHeight / block) + 1;

  return (
    <motion.div style={{ y: offset, willChange: "transform" }} className="absolute inset-x-0 top-0">
      {Array.from({ length: copies }, (_, copy) => props.children(copy, copy * block))}
    </motion.div>
  );
}

function Strip(props: {
  row: Row;
  top: number;
  height: number;
  copies: number;
  x: MotionValue<number>;
  children: (tile: Placed, column: number) => ReactNode;
}) {
  const offset = useTransform(props.x, (value) => wrap(value + props.row.shift, props.row.length));

  return (
    <motion.div
      style={{ x: offset, top: props.top, height: props.height, willChange: "transform" }}
      className="absolute left-0"
    >
      {Array.from({ length: props.copies }, (_, column) =>
        props.row.tiles.map((tile) => (
          <Fragment key={`${column}-${tile.print.id}`}>{props.children(tile, column)}</Fragment>
        )),
      )}
    </motion.div>
  );
}

/** Splits the prints, in order, into rows of about equal length, each at least as wide as the view. */
function arrange(prints: readonly Print[], size: Size) {
  const narrow = size.width < 640;
  const height = narrow ? 176 : 280;
  const gap = narrow ? 12 : 24;
  const widths = prints.map((print) => Math.round((print.width / print.height) * height));
  const total = widths.reduce((sum, width) => sum + width + gap, 0);
  const count = Math.max(1, Math.min(prints.length, Math.floor(total / (size.width * 1.25))));
  const target = total / count;

  const rows: Row[] = Array.from({ length: count }, () => ({ tiles: [], length: 0, shift: 0 }));
  let travelled = 0;
  prints.forEach((print, index) => {
    const width = widths[index] ?? height;
    const row = rows[Math.min(count - 1, Math.floor((travelled + width / 2) / target))];
    travelled += width + gap;
    if (!row) return;
    row.tiles.push({ print, index, x: row.length, width });
    row.length += width + gap;
  });

  const filled = rows.filter((row) => row.tiles.length > 0);
  filled.forEach((row, index) => {
    row.shift = -Math.round(((index * 0.38) % 1) * row.length);
  });

  return {
    rows: filled,
    height,
    pitch: height + gap,
    width: size.width,
    viewHeight: size.height,
  };
}

function wrap(value: number, length: number) {
  return (((value % length) + length) % length) - length;
}
