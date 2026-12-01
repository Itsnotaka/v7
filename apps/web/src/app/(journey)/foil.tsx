"use client";

import type { DialConfig, ResolvedValues } from "dialkit";
import type { CSSProperties, ReactNode } from "react";

import { useDialKit } from "dialkit";
import { createContext, use, useEffect, useRef, useState } from "react";

import type { Artwork, Shape } from "./logo-artwork";

const finishes = ["glass", "chrome", "solid"] as const;

const tuned = { finish: "glass", tilt: 12, shadow: 0.4, halo: 0.25, sheen: 0.5 };

const config = {
  finish: { type: "select", options: [...finishes], default: tuned.finish },
  tilt: [tuned.tilt, 0, 40, 0.5],
  shadow: [tuned.shadow, 0, 1, 0.01],
  halo: [tuned.halo, 0, 1, 0.01],
  sheen: [tuned.sheen, 0, 1, 0.01],
} satisfies DialConfig;

const fixed = {
  shadow: { blur: 6, distance: 3 },
  halo: { blur: 18 },
  glass: { opacity: 0.16, blur: 6, saturate: 1.6, tint: "#ffffff" },
  base: { opacity: 0.7, solid: "#f9f8f5" },
  sheen: { width: 14, angle: 115 },
  bevel: { opacity: 0.6, width: 3, softness: 2 },
  rim: { opacity: 0.55, width: 1 },
};

type Values = ResolvedValues<typeof config>;

const useFoilDials =
  process.env.NODE_ENV === "development"
    ? () => useDialKit("Logo foil", config, { id: "logo-foil-v2", persist: true })
    : () => tuned satisfies Values;

/** A tile's own colour, for the halo behind its mark. */
export type Brand = { tint: string };

/** Whether the foil sits on a dark stage (silver glass) or light paper (dark graphite ink). */
export type FoilSurface = "dark" | "light";

const Settings = createContext<Values | null>(null);

const Surface = createContext<FoilSurface>("dark");

/** One DialKit folder, "Logo foil", tunes every foil on the page at once under `next dev`. */
export function FoilSettings(props: { children: ReactNode }) {
  const values = useFoilDials();

  return <Settings value={values}>{props.children}</Settings>;
}

function useSettings() {
  const values = use(Settings);
  if (!values) throw new Error("Foil needs a FoilSettings above it.");
  return values;
}

type Motion = { x: number; y: number; targetX: number; targetY: number; hover: boolean };

const layer: CSSProperties = { position: "absolute", inset: 0 };

const highlight =
  "linear-gradient(calc(180deg + (var(--mx, 0.5) - 0.5) * 90deg), #fff 0%, rgb(255 255 255 / 0.15) 45%, rgb(255 255 255 / 0.5) 100%)";

/**
 * A logo tile as a collectible card: every mark inside is painted as a stack of reflective layers
 * that follow the pointer. The tilt is a 3D transform, so it is only set while the pointer is on
 * the tile or the mark is settling back; at rest the marks stay flat and need no GPU layer of
 * their own. The halo in the brand's colour shows only while the tile is pointed at
 * or focused. Under reduced motion the marks hold still.
 */
export function Foil(props: { brand: Brand; surface?: FoilSurface; children: ReactNode }) {
  const surface = props.surface ?? "dark";
  const values = useSettings();
  const stage = useRef<HTMLDivElement>(null);
  const motion = useRef<Motion>({ x: 0.5, y: 0.5, targetX: 0.5, targetY: 0.5, hover: false });

  const frame = useRef(0);

  const tick = () => {
    frame.current = 0;
    const element = stage.current;
    if (!element) return;

    const state = motion.current;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const targetX = state.hover && !still ? state.targetX : 0.5;
    const targetY = state.hover && !still ? state.targetY : 0.5;

    if (Math.abs(targetX - state.x) < 0.0005 && Math.abs(targetY - state.y) < 0.0005) {
      if (!state.hover) element.style.removeProperty("--foil-tilt");
      return;
    }

    element.style.setProperty(
      "--foil-tilt",
      `perspective(600px) rotateX(calc((0.5 - var(--my, 0.5)) * ${values.tilt}deg)) rotateY(calc((var(--mx, 0.5) - 0.5) * ${values.tilt}deg))`,
    );
    state.x += (targetX - state.x) * 0.08;
    state.y += (targetY - state.y) * 0.08;
    element.style.setProperty("--mx", state.x.toFixed(4));
    element.style.setProperty("--my", state.y.toFixed(4));
    element.style.setProperty(
      "--sheen",
      `${((state.x * 0.6 + state.y * 0.4) * 160 - 30).toFixed(2)}%`,
    );
    frame.current = requestAnimationFrame(tick);
  };

  const wake = () => {
    if (frame.current === 0) frame.current = requestAnimationFrame(tick);
  };

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  return (
    <Surface value={surface}>
      <div
        ref={stage}
        style={{ "--foil-tint": props.brand.tint }}
        onPointerMove={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          motion.current.targetX = (event.clientX - rect.left) / rect.width;
          motion.current.targetY = (event.clientY - rect.top) / rect.height;
          wake();
        }}
        onPointerEnter={() => {
          motion.current.hover = true;
          wake();
        }}
        onPointerLeave={() => {
          motion.current.hover = false;
          wake();
        }}
        className="relative flex size-full items-center justify-center group-hover/tile:[--foil-hover:1] group-focus-visible/tile:[--foil-hover:1]"
      >
        {props.children}
      </div>
    </Surface>
  );
}

/** A mark cut from a logo's own shapes, so every logo takes the same finish. */
export function FoilMark(props: { artwork: Artwork; surface?: FoilSurface; className?: string }) {
  const values = useSettings();
  const inherited = use(Surface);
  const surface = props.surface ?? inherited;
  const light = surface === "light";
  const box = useRef<HTMLSpanElement>(null);
  const [size, setSize] = useState(120);
  const [, , viewWidth = 1, viewHeight = 1] = props.artwork.viewBox.split(" ").map(Number);
  const { shadow, halo, glass, base, sheen, bevel, rim } = fixed;
  const unit = viewWidth / size;
  const images = masks(props.artwork, size, unit);
  const fill = masked("var(--foil-fill)");
  const bevelEdge = masked("var(--foil-bevel)");
  const rimEdge = masked("var(--foil-rim)");

  useEffect(() => {
    const element = box.current;
    if (!element) return;

    const observer = new ResizeObserver(([entry]) => {
      if (entry && entry.contentRect.width > 0) setSize(Math.round(entry.contentRect.width));
    });

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return (
    <span
      ref={box}
      aria-hidden="true"
      className={props.className}
      style={{
        aspectRatio: `${viewWidth} / ${viewHeight}`,
        "--foil-fill": images.fill,
        "--foil-bevel": images.bevel,
        "--foil-rim": images.rim,
      }}
    >
      <span
        style={{
          ...layer,
          transform: "var(--foil-tilt, none)",
        }}
      >
        <span
          style={{
            ...layer,
            opacity: light ? values.shadow * 0.32 : values.shadow,
            filter: `blur(${shadow.blur}px)`,
            transform: `translate(calc((0.5 - var(--mx, 0.5)) * ${shadow.distance * 2}px), calc((0.5 - var(--my, 0.5)) * ${shadow.distance * 2}px + ${shadow.distance}px))`,
          }}
        >
          <span
            style={{
              ...layer,
              ...fill,
              background: light ? "oklch(0.2 0.01 265)" : "#000",
            }}
          />
        </span>
        <span
          style={{
            ...layer,
            opacity: `calc(${light ? values.halo * 1.1 : values.halo} * var(--foil-hover, 0))`,
            filter: `blur(${halo.blur}px)`,
            transition: "opacity 300ms ease-out",
          }}
        >
          <span style={{ ...layer, ...fill, background: "var(--foil-tint)" }} />
        </span>
        <span
          style={{
            ...layer,
            ...fill,
            backdropFilter: light ? undefined : `blur(${glass.blur}px) saturate(${glass.saturate})`,
            background: light
              ? `color-mix(in srgb, #181b22 ${Math.min(100, (glass.opacity + 0.38) * 100)}%, transparent)`
              : `color-mix(in srgb, ${glass.tint} ${glass.opacity * 100}%, transparent)`,
          }}
        />
        <span
          style={{
            ...layer,
            ...fill,
            backgroundImage: finishImage(values.finish, base.solid, surface),
            opacity: base.opacity,
          }}
        />
        <span
          style={{
            ...layer,
            ...fill,
            opacity: values.sheen,
            mixBlendMode: "overlay",
            background: sheenGradient(sheen.angle, sheen.width, "#fff"),
          }}
        />
        <span
          style={{
            ...layer,
            ...bevelEdge,
            opacity: bevel.opacity,
            mixBlendMode: "soft-light",
            background: highlight,
          }}
        />
        <span
          style={{
            ...layer,
            ...rimEdge,
            opacity: light ? rim.opacity * 0.42 : rim.opacity,
            mixBlendMode: light ? "soft-light" : undefined,
            background: highlight,
          }}
        />
      </span>
    </span>
  );
}

/** Type set in the same finish and sheen as the marks, for a wordmark that is live text. */
export function FoilText(props: {
  children: ReactNode;
  surface?: FoilSurface;
  className?: string;
}) {
  const values = useSettings();
  const { base, sheen } = fixed;
  const inherited = use(Surface);
  const surface = props.surface ?? inherited;
  const light = surface === "light";

  return (
    <span
      className={props.className}
      style={{
        color: "transparent",
        backgroundClip: "text",
        WebkitBackgroundClip: "text",
        backgroundImage: `${sheenGradient(sheen.angle, sheen.width, `rgb(255 255 255 / ${light ? values.sheen * 0.55 : values.sheen})`)}, ${finishImage(values.finish, base.solid, surface)}`,
      }}
    >
      {props.children}
    </span>
  );
}

function sheenGradient(angle: number, width: number, color: string) {
  return `linear-gradient(${angle}deg, transparent calc(var(--sheen, 50%) - ${width}%), ${color} var(--sheen, 50%), transparent calc(var(--sheen, 50%) + ${width}%))`;
}

const maskCache = new Map<string, { fill: string; bevel: string; rim: string }>();

function masks(artwork: Artwork, size: number, unit: number) {
  const key = `${artwork.viewBox}|${size}`;
  const cached = maskCache.get(key);
  if (cached) return cached;

  const { bevel, rim } = fixed;
  const made = {
    fill: svgUrl(artwork.viewBox, fillBody(artwork.shapes)),
    bevel: svgUrl(
      artwork.viewBox,
      edgeBody(artwork.shapes, bevel.width * unit, bevel.softness * unit),
    ),
    rim: svgUrl(artwork.viewBox, edgeBody(artwork.shapes, rim.width * unit, 0)),
  };
  maskCache.set(key, made);

  return made;
}

function masked(image: string) {
  return {
    maskImage: image,
    maskMode: "luminance",
    maskSize: "100% 100%",
    maskRepeat: "no-repeat",
  } satisfies CSSProperties;
}

function fillBody(shapes: readonly Shape[]) {
  return shapes
    .map((shape) => {
      if (shape.stroke) {
        return `<path d="${shape.d}" fill="none" stroke="#fff" stroke-width="${shape.stroke}" stroke-linecap="round"/>`;
      }
      if (shape.shade) return `<path d="${shape.d}" fill="#000" fill-opacity="${shape.shade}"/>`;
      return `<path d="${shape.d}" fill="#fff"/>`;
    })
    .join("");
}

function edgeBody(shapes: readonly Shape[], width: number, softness: number) {
  const solid = shapes.filter((shape) => !shape.stroke && !shape.shade);
  const blur =
    softness > 0
      ? `<filter id="s" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${softness}"/></filter>`
      : "";
  const filter = softness > 0 ? ' filter="url(#s)"' : "";
  const clip = solid.map((shape) => `<path d="${shape.d}"/>`).join("");
  const edges = solid
    .map(
      (shape) =>
        `<path d="${shape.d}" fill="none" stroke="#fff" stroke-width="${width * 2}"${filter}/>`,
    )
    .join("");

  return `${blur}<clipPath id="c">${clip}</clipPath><g clip-path="url(#c)">${edges}</g>`;
}

function svgUrl(viewBox: string, body: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${body}</svg>`;

  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

function finishImage(finish: string, solid: string, surface: FoilSurface) {
  const kind = finishes.find((entry) => entry === finish) ?? "glass";

  if (surface === "light") {
    switch (kind) {
      case "glass":
        return "linear-gradient(170deg, #4b5263 0%, #242833 48%, #12141b 100%)";
      case "chrome":
        return "linear-gradient(calc(170deg + (var(--mx, 0.5) - 0.5) * 40deg), #727b8e 0%, #2d323e 26%, #12141a calc(40% + var(--my, 0.5) * 14%), #0a0b0f calc(45% + var(--my, 0.5) * 14%), #51596a calc(52% + var(--my, 0.5) * 14%), #262b35 76%, #3f4656 100%)";
      case "solid": {
        const ink = solid === fixed.base.solid ? "#1f222a" : solid;
        return `linear-gradient(${ink}, ${ink})`;
      }
    }
  }

  switch (kind) {
    case "glass":
      return "linear-gradient(170deg, #fff 0%, #e8ecf5 50%, #c9cfdc 100%)";
    case "chrome":
      return "linear-gradient(calc(170deg + (var(--mx, 0.5) - 0.5) * 40deg), #fff 0%, #c6ceda 26%, #5b6474 calc(40% + var(--my, 0.5) * 14%), #2e333d calc(45% + var(--my, 0.5) * 14%), #9aa4b4 calc(52% + var(--my, 0.5) * 14%), #dde3ec 76%, #f4f6fa 100%)";
    case "solid":
      return `linear-gradient(${solid}, ${solid})`;
  }
}
