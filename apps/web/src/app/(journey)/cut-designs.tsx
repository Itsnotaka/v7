"use client";

import type { DialConfig } from "dialkit";

import { useDialKit } from "dialkit";
import { useEffect } from "react";

import type { CutSettings } from "./ink-cut";

const designs = [
  { value: "tear", label: "Tear (ships)" },
  { value: "circle", label: "Circle from the click" },
  { value: "wipe", label: "Blue takeover wipe" },
  { value: "grow", label: "Tile grows into the page" },
  { value: "fade", label: "Plain crossfade" },
  { value: "peel", label: "Peel the sheet" },
];

const replaced =
  '[data-cut="circle"], [data-cut="wipe"], [data-cut="grow"], [data-cut="fade"], [data-cut="peel"]';

const forward = ":active-view-transition-type(ink):active-view-transition-type(nav-forward)";

const back = ":active-view-transition-type(ink):active-view-transition-type(nav-back)";

function designCss() {
  return `
html:is(${replaced}):active-view-transition-type(ink) body * {
  view-transition-name: none !important;
}

html[data-cut="fade"]:active-view-transition-type(ink)::view-transition-group(root) {
  animation-duration: var(--ink-morph);
}

html[data-cut="circle"]:active-view-transition-type(ink)::view-transition-old(root) {
  animation: none;
  mix-blend-mode: normal;
}

html[data-cut="circle"]:active-view-transition-type(ink)::view-transition-new(root) {
  animation: var(--ink-morph) cubic-bezier(0.4, 0, 0.2, 1) both cut-circle;
  mix-blend-mode: normal;
}

@keyframes cut-circle {
  from {
    clip-path: circle(0 at var(--cut-x, 50%) var(--cut-y, 50%));
  }
  to {
    clip-path: circle(var(--cut-r, 150vmax) at var(--cut-x, 50%) var(--cut-y, 50%));
  }
}

html[data-cut="wipe"]:active-view-transition-type(ink)::view-transition-group(root) {
  background: var(--color-journey-blue);
}

html[data-cut="wipe"]:active-view-transition-type(ink)::view-transition-old(root),
html[data-cut="wipe"]:active-view-transition-type(ink)::view-transition-new(root) {
  mix-blend-mode: normal;
}

html[data-cut="wipe"]${forward}::view-transition-old(root) {
  animation: calc(var(--ink-morph) / 2) cubic-bezier(0.42, 0, 1, 1) both cut-wipe-cover-up;
}

html[data-cut="wipe"]${forward}::view-transition-new(root) {
  animation: calc(var(--ink-morph) / 2) cubic-bezier(0, 0, 0.58, 1) calc(var(--ink-morph) / 2) both
    cut-wipe-uncover-up;
}

html[data-cut="wipe"]${back}::view-transition-old(root) {
  animation: calc(var(--ink-morph) / 2) cubic-bezier(0.42, 0, 1, 1) both cut-wipe-cover-down;
}

html[data-cut="wipe"]${back}::view-transition-new(root) {
  animation: calc(var(--ink-morph) / 2) cubic-bezier(0, 0, 0.58, 1) calc(var(--ink-morph) / 2) both
    cut-wipe-uncover-down;
}

@keyframes cut-wipe-cover-up {
  from { clip-path: inset(0 0 0 0); }
  to { clip-path: inset(0 0 100% 0); }
}

@keyframes cut-wipe-uncover-up {
  from { clip-path: inset(100% 0 0 0); }
  to { clip-path: inset(0 0 0 0); }
}

@keyframes cut-wipe-cover-down {
  from { clip-path: inset(0 0 0 0); }
  to { clip-path: inset(100% 0 0 0); }
}

@keyframes cut-wipe-uncover-down {
  from { clip-path: inset(0 0 100% 0); }
  to { clip-path: inset(0 0 0 0); }
}

html[data-cut="grow"]${forward}::view-transition-group(root) {
  animation-duration: var(--ink-morph);
}

html[data-cut="grow"]${back}::view-transition-old(root) {
  z-index: 1;
  mix-blend-mode: normal;
  animation: var(--ink-morph) cubic-bezier(0.2, 0, 0, 1) both cut-shrink;
}

html[data-cut="grow"]${back}::view-transition-new(root) {
  animation: none;
  mix-blend-mode: normal;
}

@keyframes cut-shrink {
  from { clip-path: inset(0 0 0 0); }
  75% { opacity: 1; }
  to { clip-path: inset(var(--cut-tile, 50% 50% 50% 50%)); opacity: 0; }
}

html[data-cut="peel"]${forward}::view-transition-old(root) {
  z-index: 1;
  mix-blend-mode: normal;
  transform-origin: 50% var(--cut-top, 6vmin);
  clip-path: inset(var(--cut-inset, 6vmin));
  animation: var(--ink-morph) cubic-bezier(0.4, 0, 1, 1) both cut-peel;
}

html[data-cut="peel"]${forward}::view-transition-new(root) {
  animation: none;
  mix-blend-mode: normal;
}

html[data-cut="peel"]${back}::view-transition-new(root) {
  z-index: 1;
  mix-blend-mode: normal;
  transform-origin: 50% var(--cut-top, 6vmin);
  clip-path: inset(var(--cut-inset, 6vmin));
  animation: var(--ink-morph) cubic-bezier(0.4, 0, 1, 1) reverse both cut-peel;
}

html[data-cut="peel"]${back}::view-transition-old(root) {
  animation: none;
  mix-blend-mode: normal;
}

@keyframes cut-peel {
  to {
    transform: perspective(1600px) rotateX(-64deg) translateY(-14%);
    filter: brightness(0.84);
    opacity: 0;
  }
}
`;
}

/**
 * Where a design's moving parts start, for `openDesign`: the sheet, the clicked tile, the point
 * the cut grows from, and the navigation to run when the lead-in is done.
 */
export type DesignCut = {
  root: HTMLElement | null;
  tile: HTMLElement | undefined;
  point: { x: number; y: number };
  push: () => void;
};

/**
 * The "Transition" DialKit folder, for `next dev` only: a select between the cut designs and
 * dials for `floodMs` and `morphMs`, starting from `defaults`. The design reaches CSS as
 * `data-cut` on `<html>` and the morph as `--ink-morph`, so the way back from a case study, whose
 * link this module does not touch, runs the same design. It also adds the other designs' CSS to
 * the page and tracks the last pointer press as `--cut-x`, `--cut-y` and `--cut-r`, once.
 */
export function useCutDials(defaults: CutSettings) {
  const values = useDialKit(
    "Transition",
    {
      design: { type: "select", options: designs, default: defaults.design },
      floodMs: [defaults.floodMs, 0, 1200, 10],
      morphMs: [defaults.morphMs, 80, 1200, 10],
    } satisfies DialConfig,
    { id: "transition", persist: true },
  );

  useEffect(() => {
    const html = document.documentElement;
    html.dataset.cut = values.design;
    html.style.setProperty("--ink-morph", `${values.morphMs}ms`);
    install();
  }, [values.design, values.morphMs]);

  return {
    design: values.design,
    floodMs: values.floodMs,
    morphMs: values.morphMs,
  } satisfies CutSettings;
}

/**
 * Starts the cut for a design other than the tear and returns a function that stops its
 * lead-in. Every design pushes with the tear's types; CSS keyed on `data-cut` turns them into its
 * own transition. Only "grow" has a lead-in: a blue container opens out of the tile to the whole
 * screen over `floodMs`, then pushes. The others push at once.
 */
export function openDesign(settings: CutSettings, cut: DesignCut) {
  place(cut.point.x, cut.point.y);
  if (cut.root) frame(cut.root);

  if (settings.design !== "grow" || !cut.tile || !cut.root) {
    cut.push();

    return undefined;
  }

  const box = cut.tile.getBoundingClientRect();
  const container = document.createElement("div");
  container.dataset.cutLayer = "";
  container.setAttribute("aria-hidden", "true");
  Object.assign(container.style, {
    position: "fixed",
    inset: "0",
    zIndex: "50",
    pointerEvents: "none",
    background: "var(--color-journey-blue)",
  });
  cut.root.append(container);

  const opening = container.animate(
    [
      { clipPath: insetOf(box), opacity: 0 },
      { opacity: 1, offset: 0.2 },
      { clipPath: "inset(0px 0px 0px 0px)", opacity: 1 },
    ],
    {
      duration: Math.max(settings.floodMs, 1),
      easing: "cubic-bezier(0.2, 0, 0, 1)",
      fill: "forwards",
    },
  );
  opening.onfinish = cut.push;

  return () => {
    opening.onfinish = null;
  };
}

/**
 * Readies the sheet for a design each time it shows: clears what a lead-in left behind and,
 * arriving `back` from a case study, measures where "grow" shrinks the page to (the tile) and
 * where "peel" lays the sheet down (the sheet).
 */
export function arriveDesign(
  settings: CutSettings,
  root: HTMLElement | null,
  tile: HTMLElement | undefined,
  back: boolean,
) {
  for (const layer of root?.querySelectorAll("[data-cut-layer]") ?? []) layer.remove();
  if (!back) return;
  if (root) frame(root);
  if (settings.design === "grow" && tile) {
    document.documentElement.style.setProperty("--cut-tile", edgesOf(tile.getBoundingClientRect()));
  }
}

function edgesOf(box: DOMRect) {
  const right = window.innerWidth - box.right;
  const bottom = window.innerHeight - box.bottom;

  return `${box.top}px ${right}px ${bottom}px ${box.left}px`;
}

function insetOf(box: DOMRect) {
  return `inset(${edgesOf(box)})`;
}

function frame(root: HTMLElement) {
  const box = root.getBoundingClientRect();
  const html = document.documentElement;
  html.style.setProperty("--cut-inset", edgesOf(box));
  html.style.setProperty("--cut-top", `${box.top}px`);
}

function place(x: number, y: number) {
  const html = document.documentElement;
  const reach = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  html.style.setProperty("--cut-x", `${x}px`);
  html.style.setProperty("--cut-y", `${y}px`);
  html.style.setProperty("--cut-r", `${Math.ceil(reach)}px`);
}

function install() {
  const present = document.head.querySelector("style[data-cut-designs]");
  const style = present ?? document.createElement("style");
  style.setAttribute("data-cut-designs", "");
  style.textContent = designCss();
  if (present) return;

  document.head.append(style);
  document.addEventListener("pointerdown", (event) => place(event.clientX, event.clientY), {
    capture: true,
    passive: true,
  });
}
