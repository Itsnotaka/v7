"use client";

import { useState } from "react";

import { cn } from "~/lib/cn";

import type { Signature } from "./signatures";

const inkShare = 0.3;

const largestArea = 9000;

type Size = { width: number; height: number };

export type Mark = { id: string; d: string; x: number; y: number; scale: number };

export function SignatureWall(props: {
  signatures: Signature[];
  marks?: readonly Mark[];
  className?: string;
}) {
  const [width, setWidth] = useState(0);
  const [height, setHeight] = useState(0);

  const marks = props.marks ?? latticeMarks(props.signatures, { width, height });

  return (
    <svg
      ref={(svg) => {
        if (!svg) return;

        const observer = new ResizeObserver(([entry]) => {
          if (!entry) return;
          setWidth(entry.contentRect.width);
          setHeight(entry.contentRect.height);
        });
        observer.observe(svg);

        return () => observer.disconnect();
      }}
      aria-hidden="true"
      focusable="false"
      data-wall=""
      data-ready={marks.length > 0 ? "" : undefined}
      overflow="visible"
      className={cn(
        "pointer-events-none absolute inset-0 size-full text-ink opacity-0 transition-opacity duration-700 ease-out select-none data-ready:opacity-20 motion-reduce:transition-none",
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

export function latticeMarks(signatures: Signature[], size: Size) {
  if (signatures.length === 0 || size.width === 0 || size.height === 0) return [];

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
  const cellWidth = size.width / columns;
  const cellHeight = size.height / Math.ceil(signatures.length / columns);
  const area = Math.min(cellWidth * cellHeight * inkShare, largestArea);

  return signatures
    .toSorted((a, b) => hash(a.id) - hash(b.id))
    .map((signature, index) => {
      const aspect = signature.w / signature.h;
      const fit = Math.min(
        1,
        (cellWidth * 0.9) / Math.sqrt(area * aspect),
        (cellHeight * 0.8) / Math.sqrt(area / aspect),
      );
      const width = Math.sqrt(area * aspect) * fit;
      const height = width / aspect;

      return {
        id: signature.id,
        d: signature.d,
        x: (index % columns) * cellWidth + (cellWidth - width) / 2,
        y: Math.floor(index / columns) * cellHeight + (cellHeight - height) / 2,
        scale: width / signature.w,
      } satisfies Mark;
    });
}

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

function hash(text: string) {
  const mixed = Array.from({ length: text.length }, (_, index) => text.charCodeAt(index)).reduce(
    (value, code) => Math.imul(value ^ code, 16777619),
    2166136261,
  );

  const spread = Math.imul(mixed ^ (mixed >>> 16), 0x85ebca6b);
  const folded = Math.imul(spread ^ (spread >>> 13), 0xc2b2ae35);

  return (folded ^ (folded >>> 16)) >>> 0;
}
