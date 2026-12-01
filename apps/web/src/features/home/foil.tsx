"use client";

import type { ReactNode } from "react";

import { useRef, useState } from "react";

import type { Artwork, Shape } from "~/content/logo-artwork";

import { maskOf, svgUrl, viewSize } from "~/content/logo-artwork";
import { cn } from "~/lib/cn";

const tilt = 12;

const graphite = {
  glass: "color-mix(in srgb, #181b22 54%, transparent)",
  shadow: "oklch(0.2 0.01 265)",
};

const highlight =
  "linear-gradient(calc(180deg + (var(--mx, 0.5) - 0.5) * 90deg), #fff 0%, rgb(255 255 255 / 0.15) 45%, rgb(255 255 255 / 0.5) 100%)";

const sheen = (color: string) =>
  `linear-gradient(115deg, transparent calc(var(--sheen, 50%) - 14%), ${color} var(--sheen, 50%), transparent calc(var(--sheen, 50%) + 14%))`;

const layer = "absolute inset-0 mask-(--mask) mask-luminance mask-size-[100%_100%] mask-no-repeat";

type Motion = { x: number; y: number; targetX: number; targetY: number; hover: boolean };

export function Foil(props: { tint: string; children: ReactNode }) {
  const motion = useRef<Motion>({ x: 0.5, y: 0.5, targetX: 0.5, targetY: 0.5, hover: false });
  const stage = useRef<HTMLDivElement>(null);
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
      `perspective(600px) rotateX(calc((0.5 - var(--my, 0.5)) * ${tilt}deg)) rotateY(calc((var(--mx, 0.5) - 0.5) * ${tilt}deg))`,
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

  return (
    <div
      ref={(element) => {
        stage.current = element;

        return () => {
          cancelAnimationFrame(frame.current);
          frame.current = 0;
          stage.current = null;
        };
      }}
      style={{ "--foil-tint": props.tint }}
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
      className="relative flex size-full items-center justify-center"
    >
      {props.children}
    </div>
  );
}

export function FoilMark(props: { artwork: Artwork; className?: string }) {
  const [size, setSize] = useState(120);
  const view = viewSize(props.artwork);
  const images = masks(props.artwork, size, view.width / size);

  return (
    <span
      ref={(element) => {
        if (!element) return;
        const observer = new ResizeObserver(([entry]) => {
          if (entry && entry.contentRect.width > 0) setSize(Math.round(entry.contentRect.width));
        });
        observer.observe(element);

        return () => observer.disconnect();
      }}
      aria-hidden="true"
      className={props.className}
      style={{ aspectRatio: view.aspect }}
    >
      <span className="absolute inset-0 transform-(--foil-tilt)">
        <span className="absolute inset-0 translate-x-[calc((0.5-var(--mx,0.5))*6px)] translate-y-[calc((0.5-var(--my,0.5))*6px+3px)] opacity-[0.128] blur-shade">
          <span className={layer} style={{ "--mask": images.fill, background: graphite.shadow }} />
        </span>
        <span className="absolute inset-0 opacity-[calc(0.275*var(--foil-hover,0))] blur-glow transition-opacity duration-300 ease-out-gentle">
          <span className={cn(layer, "bg-(--foil-tint)")} style={{ "--mask": images.fill }} />
        </span>
        <span className={layer} style={{ "--mask": images.fill, background: graphite.glass }} />
        <span
          className={cn(layer, "bg-(image:--gradient-graphite) opacity-70")}
          style={{ "--mask": images.fill }}
        />
        <span
          className={cn(layer, "opacity-50 mix-blend-overlay")}
          style={{ "--mask": images.fill, background: sheen("#fff") }}
        />
        <span
          className={cn(layer, "opacity-60 mix-blend-soft-light")}
          style={{ "--mask": images.bevel, background: highlight }}
        />
        <span
          className={cn(layer, "opacity-[0.231] mix-blend-soft-light")}
          style={{ "--mask": images.rim, background: highlight }}
        />
      </span>
    </span>
  );
}

export function FoilText(props: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn("bg-clip-text text-transparent", props.className)}
      style={{ backgroundImage: `${sheen("rgb(255 255 255 / 0.275)")}, var(--gradient-graphite)` }}
    >
      {props.children}
    </span>
  );
}

const maskCache = new Map<string, { fill: string; bevel: string; rim: string }>();

function masks(artwork: Artwork, size: number, unit: number) {
  const key = `${artwork.viewBox}|${size}`;
  const cached = maskCache.get(key);
  if (cached) return cached;

  const made = {
    fill: maskOf(artwork),
    bevel: svgUrl(artwork.viewBox, edgeBody(artwork.shapes, 3 * unit, 2 * unit)),
    rim: svgUrl(artwork.viewBox, edgeBody(artwork.shapes, unit, 0)),
  };
  maskCache.set(key, made);

  return made;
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
