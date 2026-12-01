"use client";

import { useEffect, useRef, useState } from "react";

import type { Signature } from "~/lib/signature-wall";

import { cn } from "~/lib/cn";

const inkShare = 0.3;

const largestArea = 9000;

const jitter = 0.8;

type Size = { width: number; height: number };

export type Mark = { id: string; d: string; x: number; y: number; scale: number; inside?: boolean };

/** Room around a box, in CSS pixels, that a lattice should carry its grid into. */
export type Margin = { left: number; top: number; right: number; bottom: number };

/**
 * Visitors' signatures spread over the positioned parent like a logo wall: one SVG, sized to
 * the parent. Cells follow the signatures' median shape and fill in a golden-ratio stride, so
 * gaps scatter; each signature gets the same ink area, shrunk only to fit its cell, and a seeded
 * offset inside the cell's slack, so nothing overlaps and every reload draws the same wall.
 * `grid` fills the cells in order and centres each signature, for an even logo wall. `reach`
 * carries the grid's rows and columns past each edge by that share of the box, so a wall laid
 * behind a page of the same size continues the page's own wall. `marks` draws a layout made
 * elsewhere instead, in the SVG's own pixels, so several layers can share one wall.
 */
export function SignatureWall(props: {
  signatures: Signature[];
  arrangement?: Arrangement;
  reach?: number;
  marks?: readonly Mark[];
  className?: string;
}) {
  const svg = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState<Size>({ width: 0, height: 0 });

  useEffect(() => {
    const element = svg.current;
    if (!element) return;

    const observer = new ResizeObserver((entries) => {
      const box = entries[0]?.contentRect;
      if (box) setSize({ width: box.width, height: box.height });
    });
    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  const marks =
    props.marks ??
    (props.reach === undefined
      ? placeSignatures(props.signatures, size, props.arrangement ?? "scatter")
      : latticeMarks(props.signatures, size, props.reach));
  const spills = props.marks !== undefined || props.reach !== undefined;

  return (
    <svg
      ref={svg}
      aria-hidden="true"
      focusable="false"
      data-ready={marks.length > 0 ? "" : undefined}
      overflow={spills ? "visible" : undefined}
      className={cn(
        "pointer-events-none absolute inset-0 size-full text-journey-ink opacity-0 transition-opacity duration-700 ease-out select-none data-ready:opacity-20 motion-reduce:transition-none",
        props.className,
      )}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {marks.map((mark) => (
        <path
          key={mark.id}
          d={mark.d}
          transform={`translate(${mark.x.toFixed(1)} ${mark.y.toFixed(1)}) scale(${mark.scale.toFixed(4)})`}
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  );
}

type Arrangement = "scatter" | "grid";

function cells(signatures: Signature[], size: Size) {
  const aspects = signatures
    .map((signature) => signature.w / signature.h)
    .toSorted((a, b) => a - b);

  const cellAspect = aspects[Math.floor(aspects.length / 2)] ?? 1;

  const columns = Math.min(
    signatures.length,
    Math.max(
      1,
      Math.round(Math.sqrt((signatures.length * size.width) / (size.height * cellAspect))),
    ),
  );

  const rows = Math.ceil(signatures.length / columns);
  const width = size.width / columns;
  const height = size.height / rows;

  return { columns, rows, width, height, area: Math.min(width * height * inkShare, largestArea) };
}

function centred(
  signature: Signature,
  cell: ReturnType<typeof cells>,
  column: number,
  row: number,
) {
  const aspect = signature.w / signature.h;

  const fit = Math.min(
    1,
    (cell.width * 0.9) / Math.sqrt(cell.area * aspect),
    (cell.height * 0.8) / Math.sqrt(cell.area / aspect),
  );

  const width = Math.sqrt(cell.area * aspect) * fit;
  const height = width / aspect;

  return {
    x: column * cell.width + (cell.width - width) / 2,
    y: row * cell.height + (cell.height - height) / 2,
    scale: width / signature.w,
  };
}

/**
 * The `grid` wall, carried past the box by `reach` of its size on every side. Cells inside the
 * box hold the same signatures as the plain grid; cells outside pick one by their position.
 */
export function latticeMarks(signatures: Signature[], size: Size, reach: number) {
  const x = size.width * reach;
  const y = size.height * reach;

  return latticeAround(signatures, size, { left: x, top: y, right: x, bottom: y });
}

/**
 * The `grid` wall for a box of `size`, carried past each edge by `margin` pixels. Marks inside
 * the box are flagged `inside`: the same signatures, in the same places, as the plain grid.
 */
export function latticeAround(signatures: Signature[], size: Size, margin: Margin) {
  if (signatures.length === 0 || size.width === 0 || size.height === 0) return [];

  const cell = cells(signatures, size);
  const order = signatures.toSorted((a, b) => hash(a.id) - hash(b.id));
  const before = {
    columns: Math.ceil(Math.max(0, margin.left) / cell.width),
    rows: Math.ceil(Math.max(0, margin.top) / cell.height),
  };
  const after = {
    columns: Math.ceil(Math.max(0, margin.right) / cell.width),
    rows: Math.ceil(Math.max(0, margin.bottom) / cell.height),
  };

  return Array.from(
    { length: cell.rows + before.rows + after.rows },
    (_, index) => index - before.rows,
  ).flatMap((row) =>
    Array.from(
      { length: cell.columns + before.columns + after.columns },
      (_, index) => index - before.columns,
    ).flatMap((column) => {
      const inside = column >= 0 && column < cell.columns && row >= 0 && row < cell.rows;
      const signature = inside
        ? order[row * cell.columns + column]
        : order[hash(`${column},${row}`) % order.length];

      return signature
        ? [
            {
              id: `${signature.id}@${column},${row}`,
              d: signature.d,
              inside,
              ...centred(signature, cell, column, row),
            } satisfies Mark,
          ]
        : [];
    }),
  );
}

/**
 * The `grid` wall for a box of `size`, drawn onto a canvas at `density` pixels per CSS pixel.
 * `frame` crops it to a part of the box, so a layer over that part continues the wall behind it.
 */
export function signatureSheet(
  signatures: Signature[],
  size: Size,
  ink: { color: string; opacity: number; density: number },
  frame: { x: number; y: number; width: number; height: number } = { x: 0, y: 0, ...size },
) {
  return drawMarks(latticeMarks(signatures, size, 0), ink, frame);
}

/**
 * Marks drawn onto a canvas covering `frame`, in the marks' own pixels: one stroke, so crossing
 * signatures don't darken where they meet, as on the SVG wall.
 */
export function drawMarks(
  marks: readonly Mark[],
  ink: { color: string; opacity: number; density: number },
  frame: { x: number; y: number; width: number; height: number },
) {
  const sheet = document.createElement("canvas");
  sheet.width = Math.max(1, Math.round(frame.width * ink.density));
  sheet.height = Math.max(1, Math.round(frame.height * ink.density));
  const pen = sheet.getContext("2d");
  if (!pen) return undefined;

  const path = new Path2D();
  for (const mark of marks) {
    path.addPath(new Path2D(mark.d), new DOMMatrix([mark.scale, 0, 0, mark.scale, mark.x, mark.y]));
  }

  pen.scale(ink.density, ink.density);
  pen.translate(-frame.x, -frame.y);
  pen.globalAlpha = ink.opacity;
  pen.strokeStyle = ink.color;
  pen.lineWidth = 1.5;
  pen.lineCap = "round";
  pen.lineJoin = "round";
  pen.stroke(path);

  return sheet;
}

function placeSignatures(signatures: Signature[], size: Size, arrangement: Arrangement) {
  if (signatures.length === 0 || size.width === 0 || size.height === 0) return [];

  const { columns, rows, width: cellWidth, height: cellHeight, area } = cells(signatures, size);

  const total = columns * rows;

  const offset = arrangement === "grid" ? 0 : jitter;

  const stride =
    arrangement === "grid"
      ? 1
      : (Array.from({ length: total }, (_, step) => Math.round(total * 0.618) + step).find(
          (step) => divisor(step, total) === 1,
        ) ?? 1);

  return signatures
    .toSorted((a, b) => hash(a.id) - hash(b.id))
    .map((signature, index) => {
      const random = seeded(hash(signature.id));
      const aspect = signature.w / signature.h;

      const fit = Math.min(
        1,
        (cellWidth * 0.9) / Math.sqrt(area * aspect),
        (cellHeight * 0.8) / Math.sqrt(area / aspect),
      );

      const width = Math.sqrt(area * aspect) * fit;
      const height = width / aspect;
      const cell = (index * stride) % total;

      const x =
        (cell % columns) * cellWidth + (cellWidth - width) * (0.5 + (random() - 0.5) * offset);

      const y =
        Math.floor(cell / columns) * cellHeight +
        (cellHeight - height) * (0.5 + (random() - 0.5) * offset);

      return { id: signature.id, d: signature.d, x, y, scale: width / signature.w };
    });
}

function divisor(a: number, b: number) {
  if (b === 0) return a;
  const next: number = divisor(b, a % b);
  return next;
}

function hash(text: string) {
  const mixed = Array.from({ length: text.length }, (_, index) => text.charCodeAt(index)).reduce(
    (value, code) => Math.imul(value ^ code, 16777619),
    2166136261,
  );

  const spread = Math.imul(mixed ^ (mixed >>> 16), 0x85ebca6b);
  const folded = Math.imul(spread ^ (spread >>> 13), 0xc2b2ae35);

  return (folded ^ (folded >>> 16)) >>> 0;
}

function seeded(seed: number) {
  const state = { value: seed };

  return () => {
    state.value = (state.value + 0x6d2b79f5) >>> 0;
    const mixed = Math.imul(state.value ^ (state.value >>> 15), state.value | 1);
    const spread = (mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61)) ^ mixed;

    return ((spread ^ (spread >>> 14)) >>> 0) / 4294967296;
  };
}
