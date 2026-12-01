"use client";

import { useEffectEvent, useLayoutEffect, useRef } from "react";

import { cn } from "~/lib/cn";

import {
  createCorrosionLayer,
  type CorrosionLayer,
  type CorrosionLook,
  type Spare,
} from "./corrosion-layer";

const bleed = 4;

/**
 * A value that changes without a re-render, such as a motion value: `get` reads it now, and
 * `on("change")` hears every new value until the function it returns is called.
 */
export type Live<T> = {
  get: () => T;
  on: (event: "change", listener: (value: T) => void) => () => void;
};

export type CorrosionProps = {
  /** How far the ink has eaten in: 0 is a clean edge, 1 is the full bite. Pass a live value to drive it every frame without re-rendering. */
  progress: number | Live<number>;
  /**
   * How far the ink floods on from the edge `progress` leaves: 0 is that edge, 1 covers the whole
   * parent except a torn margin around each `spare` match. Defaults to 1 with `spare` and 0
   * without, so a `spare` alone leaves just the scraps. Takes a live value like `progress`.
   */
  flood?: number | Live<number>;
  /** The deepest the ink reaches into the box at full progress, in CSS pixels. */
  depth?: number;
  /** How much of the edge the ink takes: near 0 leaves scattered bites, 1 takes nearly all of it. */
  intensity?: number;
  /** The size of the ink's fingers and pools, in CSS pixels. Smaller is busier. */
  scale?: number;
  /** The strength of the halo the ink casts ahead of itself, 0 to 1. Shows at progress 0 too. */
  glow?: number;
  /** The wet rim and pigment speckle inside the ink, 0 to 1. 0 is flat colour. */
  grain?: number;
  /** Picks a different ink pattern. */
  seed?: number;
  /** Drawn over the ink wherever it has eaten, stretched to the box: a pattern the ink reveals. */
  texture?: TexImageSource;
  /**
   * A CSS selector for what must survive, matched inside the parent; up to four boxes. The ink
   * leaves a torn margin around each match once it floods, growing in over the first quarter of
   * `flood`, so a spare changes nothing while the ink only bites. A live selector is matched
   * again each time it changes; undefined spares nothing.
   */
  spare?: string | Live<string | undefined>;
  /**
   * How far the spares are torn, 0 to 1, as a number or a live value. Above 0 each spare's
   * island is torn out of the sheet, leaving a hole of ink whose rim frays into white fibres as
   * `rip` grows; with `cutout` it frays the scrap's own edge.
   */
  rip?: number | Live<number>;
  /**
   * Draw the scrap instead of the ink: paper in the layer's CSS `color` wherever the ink has not
   * reached, and nothing where it has. Read once, when the layer mounts.
   */
  cutout?: boolean;
  /**
   * Called right after each draw, in the same task, while the canvas still holds the frame, so it
   * can be copied with `drawImage`. The canvas reaches `bleed` CSS pixels past the parent on
   * every side.
   */
  onDraw?: (canvas: HTMLCanvasElement, bleed: number) => void;
  className?: string;
};

/**
 * A layer that corrodes the edges of its positioned parent: ink eats in from every side through
 * a warped noise field, with a halo ahead of it, a darker wet rim and pigment grain. It fills
 * the parent and ignores the pointer. The ink is the layer's CSS `color`, so set it with a text
 * colour class. It reaches a few pixels past the parent so the ink covers the parent's own
 * anti-aliased edge instead of letting it show through as a hairline. Without WebGL 2 it
 * draws nothing. It sets up and draws in layout effects, because React holds a new tree's
 * passive effects until a view transition finishes: a layer that mounts with a navigation is
 * inked in the frames the transition shows. It draws at most once per task, and only when
 * something changes.
 */
export function Corrosion({
  progress,
  flood,
  depth = 56,
  intensity = 0.6,
  scale = 260,
  glow = 0.3,
  grain = 1,
  seed = 0,
  texture,
  spare,
  rip = 0,
  cutout = false,
  onDraw,
  className,
}: CorrosionProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const layer = useRef<CorrosionLayer | undefined>(undefined);
  const bite = useRef(0);
  const flooded = useRef(0);
  const torn = useRef(0);
  const cut = useRef(cutout);
  const look = useRef<CorrosionLook>({ depth, intensity, scale, glow, grain, seed });
  const queued = useRef(false);

  const drawn = useEffectEvent(() => {
    if (canvas.current) onDraw?.(canvas.current, bleed);
  });

  const paint = useEffectEvent(() => {
    if (queued.current) return;
    queued.current = true;
    queueMicrotask(() => {
      queued.current = false;
      if (!layer.current) return;
      layer.current.draw(
        { progress: bite.current, flood: flooded.current, rip: torn.current },
        look.current,
      );
      drawn();
    });
  });

  useLayoutEffect(() => {
    const element = canvas.current;
    if (!element) return;

    const created = createCorrosionLayer(element, bleed, { cutout: cut.current });
    element.hidden = !created;
    if (!created) return;

    layer.current = created;
    const observer = new ResizeObserver(() => paint());
    observer.observe(element);

    return () => {
      observer.disconnect();
      created.dispose();
      layer.current = undefined;
    };
  }, []);

  useLayoutEffect(() => {
    const element = canvas.current;
    const parent = element?.parentElement;
    const current = layer.current;
    if (!element || !parent || !current) return;

    let observer: ResizeObserver | undefined;

    const watch = (selector: string | undefined) => {
      observer?.disconnect();
      const targets = selector ? [...parent.querySelectorAll<HTMLElement>(selector)] : [];

      const measure = () => {
        const box = element.getBoundingClientRect();
        const zoom = element.offsetWidth > 0 ? box.width / element.offsetWidth : 1;
        const spares = targets.map((target) => {
          const rect = target.getBoundingClientRect();

          return [
            (rect.left - box.left) / zoom - bleed,
            (rect.top - box.top) / zoom - bleed,
            (rect.right - box.left) / zoom - bleed,
            (rect.bottom - box.top) / zoom - bleed,
          ] satisfies Spare;
        });

        current.setSpares(spares);
        paint();
      };

      observer = new ResizeObserver(measure);
      observer.observe(element);
      for (const target of targets) observer.observe(target);
    };

    const stop = follow(spare, watch);

    return () => {
      stop?.();
      observer?.disconnect();
      current.setSpares([]);
    };
  }, [spare]);

  useLayoutEffect(() => {
    layer.current?.setTexture(texture);
    paint();
  }, [texture]);

  useLayoutEffect(() => {
    look.current = { depth, intensity, scale, glow, grain, seed };
    paint();
  }, [depth, intensity, scale, glow, grain, seed]);

  useLayoutEffect(
    () =>
      follow(progress, (value) => {
        bite.current = value;
        paint();
      }),
    [progress],
  );

  useLayoutEffect(
    () =>
      follow(rip, (value) => {
        torn.current = value;
        paint();
      }),
    [rip],
  );

  const floodSource = flood ?? (spare ? 1 : 0);

  useLayoutEffect(
    () =>
      follow(floodSource, (value) => {
        flooded.current = value;
        paint();
      }),
    [floodSource],
  );

  return (
    <canvas
      ref={canvas}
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

function follow<T extends number | string | undefined>(
  source: T | Live<T>,
  apply: (value: T) => void,
) {
  if (typeof source !== "object") {
    apply(source);

    return undefined;
  }

  apply(source.get());

  return source.on("change", apply);
}
