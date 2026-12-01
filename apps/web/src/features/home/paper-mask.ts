"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";

export type PaperMask = { url: string; tip: number };

const settleMs = 160;

const shrink = 2;

const haloAlpha = 0.32;

const inkAlpha = 0.92;

export function usePaperMask() {
  const [mask, setMask] = useState<PaperMask>();
  const shown = useRef<PaperMask>(undefined);
  const copy = useRef<HTMLCanvasElement>(null);
  const settle = useRef(0);
  const latest = useRef(0);

  // WARNING: `snapshot` must draw the ink in the task it returns the canvas in; a presented WebGL canvas reads back blank.
  const read = (bleed: number, snapshot: () => HTMLCanvasElement | undefined) => {
    window.clearTimeout(settle.current);
    settle.current = window.setTimeout(() => {
      const source = snapshot();
      if (!source) return;
      const scale = source.width / Math.max(source.clientWidth, 1);
      const width = Math.round((source.clientWidth - 2 * bleed) / shrink);
      const height = Math.round((source.clientHeight - 2 * bleed) / shrink);
      if (width <= 0 || height <= 0) return;

      const target = copy.current ?? document.createElement("canvas");
      copy.current = target;
      target.width = width;
      target.height = height;
      const context = target.getContext("2d", { willReadFrequently: true });
      if (!context) return;
      const inset = bleed * scale;
      context.drawImage(
        source,
        inset,
        inset,
        source.width - 2 * inset,
        source.height - 2 * inset,
        0,
        0,
        width,
        height,
      );

      const ticket = ++latest.current;
      void paperOf(context, width, height).then((next) => {
        if (!next) return;
        if (ticket !== latest.current) {
          URL.revokeObjectURL(next.url);

          return;
        }
        const old = shown.current;
        shown.current = next;
        flushSync(() => setMask(next));
        if (old) URL.revokeObjectURL(old.url);
      });
    }, settleMs);
  };

  const attach = () => () => {
    window.clearTimeout(settle.current);
    latest.current++;
    if (shown.current) URL.revokeObjectURL(shown.current.url);
    shown.current = undefined;
  };

  return { mask, read, attach };
}

async function paperOf(context: CanvasRenderingContext2D, width: number, height: number) {
  const sheet = context.getImageData(0, 0, width, height);
  const pixels = sheet.data;
  let tip = Number.POSITIVE_INFINITY;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const at = (y * width + x) * 4;
      const ink = ((pixels[at + 3] ?? 0) / 255 - haloAlpha) / (inkAlpha - haloAlpha);
      const left = 1 - Math.min(1, Math.max(0, ink));
      pixels[at] = 0;
      pixels[at + 1] = 0;
      pixels[at + 2] = 0;
      pixels[at + 3] = Math.round(left * 255);
      if (left > 0.5) tip = Math.min(tip, width - x + y);
    }
  }
  if (!Number.isFinite(tip)) return undefined;

  context.putImageData(sheet, 0, 0);
  const cut = await new Promise<Blob | null>((resolve) => context.canvas.toBlob(resolve));
  if (!cut) return undefined;

  return { url: URL.createObjectURL(cut), tip: (tip * shrink) / Math.SQRT2 } satisfies PaperMask;
}
