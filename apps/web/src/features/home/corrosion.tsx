"use client";

import { cn } from "~/lib/cn";

import { createCorrosionLayer, type Spare } from "./corrosion-layer";

const bleed = 4;

export type Live<T> = {
  get: () => T;
  on: (event: "change", listener: (value: T) => void) => () => void;
};

type CorrosionProps = {
  progress: number;
  flood?: Live<number>;
  depth?: number;
  intensity?: number;
  texture?: TexImageSource;
  spare?: string | Live<string | undefined>;
  rip?: Live<number>;
  cutout?: boolean;
  onDraw?: (canvas: HTMLCanvasElement, bleed: number, redraw: () => boolean) => void;
  className?: string;
};

export function Corrosion({
  progress,
  flood,
  depth = 56,
  intensity = 0.6,
  texture,
  spare,
  rip,
  cutout = false,
  onDraw,
  className,
}: CorrosionProps) {
  const attach = (canvas: HTMLCanvasElement | null) => {
    if (!canvas) return;
    let layer = createCorrosionLayer(canvas, bleed, { cutout });
    canvas.hidden = !layer;
    if (!layer) return;

    const state = { progress, flood: 0, rip: 0 };
    let spares: readonly Spare[] = [];
    let live = true;
    let queued = false;
    const redraw = () => live && !!layer?.draw(state, { depth, intensity });
    const paint = () => {
      if (queued) return;
      queued = true;
      queueMicrotask(() => {
        queued = false;
        if (redraw()) onDraw?.(canvas, bleed, redraw);
      });
    };

    layer.setTexture(texture);
    const keep = (event: Event) => event.preventDefault();
    const rebuild = () => {
      layer = createCorrosionLayer(canvas, bleed, { cutout });
      canvas.hidden = !layer;
      layer?.setTexture(texture);
      layer?.setSpares(spares);
      paint();
    };
    canvas.addEventListener("webglcontextlost", keep);
    canvas.addEventListener("webglcontextrestored", rebuild);
    const resized = new ResizeObserver(paint);
    resized.observe(canvas);

    let spared: ResizeObserver | undefined;
    const watch = (selector: string | undefined) => {
      spared?.disconnect();
      const parent = canvas.parentElement;
      const targets = selector && parent ? [...parent.querySelectorAll(selector)] : [];

      spared = new ResizeObserver(() => {
        const box = canvas.getBoundingClientRect();
        const zoom = canvas.offsetWidth > 0 ? box.width / canvas.offsetWidth : 1;
        spares = targets.map((target) => {
          const rect = target.getBoundingClientRect();

          return [
            (rect.left - box.left) / zoom - bleed,
            (rect.top - box.top) / zoom - bleed,
            (rect.right - box.left) / zoom - bleed,
            (rect.bottom - box.top) / zoom - bleed,
          ] satisfies Spare;
        });
        layer?.setSpares(spares);
        paint();
      });
      spared.observe(canvas);
      for (const target of targets) spared.observe(target);
    };

    const stops = [
      follow(spare, watch),
      follow(flood ?? (spare ? 1 : 0), (value) => {
        state.flood = value;
        paint();
      }),
      follow(rip ?? 0, (value) => {
        state.rip = value;
        paint();
      }),
    ];

    return () => {
      live = false;
      for (const stop of stops) stop?.();
      resized.disconnect();
      spared?.disconnect();
      canvas.removeEventListener("webglcontextlost", keep);
      canvas.removeEventListener("webglcontextrestored", rebuild);
      layer?.dispose();
    };
  };

  return (
    <canvas
      ref={attach}
      aria-hidden="true"
      style={{
        top: -bleed,
        left: -bleed,
        width: `calc(100% + ${2 * bleed}px)`,
        height: `calc(100% + ${2 * bleed}px)`,
      }}
      className={cn("pointer-events-none absolute", className)}
    />
  );
}

function follow<T>(source: T | Live<T>, apply: (value: T) => void) {
  if (!isLive(source)) {
    apply(source);

    return undefined;
  }

  apply(source.get());

  return source.on("change", apply);
}

function isLive<T>(source: T | Live<T>): source is Live<T> {
  return typeof source === "object" && source !== null && "on" in source;
}
