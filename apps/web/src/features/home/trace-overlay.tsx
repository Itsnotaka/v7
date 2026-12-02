"use client";

import type { RefObject } from "react";

import { useRef } from "react";

import { useMountEffect } from "~/lib/use-mount-effect";

type Target = { label: string; x: number; y: number; w: number; h: number };

type Point = { x: number; y: number };

const slots = 16;

const nearest = 3;

const followMs = 600;

const moving = new Set(["transform", "translate", "scale"]);

export function TraceOverlay(props: { root: RefObject<HTMLElement | null>; onExit: () => void }) {
  const svg = useRef<SVGSVGElement>(null);

  useMountEffect(() => {
    const root = props.root.current;
    const canvas = svg.current;
    if (!root || !canvas) return;

    const parts = partsOf(canvas);
    let targets: Target[] = [];
    let width = 0;
    let height = 0;
    let pointer: Point | undefined;
    let via = "pointer";
    let stale = true;
    let followUntil = 0;
    let frame = 0;

    const measure = () => {
      const box = root.getBoundingClientRect();
      width = box.width;
      height = box.height;
      targets = [];
      for (const element of root.querySelectorAll("a[href], button")) {
        if (element.closest("[data-trace], [inert]") || targets.length === slots) continue;
        const rect = element.getBoundingClientRect();
        if (rect.width < 2 || rect.height < 2) continue;
        targets.push({
          label: labelOf(element),
          x: rect.left - box.left,
          y: rect.top - box.top,
          w: rect.width,
          h: rect.height,
        });
      }
      stale = false;
    };

    const paint = (now: number) => {
      frame = 0;
      if (stale || now < followUntil) measure();
      draw(parts, { targets, width, height, pointer, via });
      if (now < followUntil) frame = requestAnimationFrame(paint);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };

    const local = (x: number, y: number) => {
      const box = root.getBoundingClientRect();

      return { x: x - box.left, y: y - box.top };
    };
    const move = (event: PointerEvent) => {
      pointer = local(event.clientX, event.clientY);
      via = event.pointerType || "pointer";
      schedule();
    };
    const leave = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      pointer = undefined;
      schedule();
    };
    const focus = (event: FocusEvent) => {
      if (!(event.target instanceof Element) || !event.target.matches(":focus-visible")) return;
      const rect = event.target.getBoundingClientRect();
      pointer = local(rect.left + rect.width / 2, rect.top + rect.height / 2);
      via = "keyboard";
      schedule();
    };
    const transition = (event: TransitionEvent) => {
      if (!moving.has(event.propertyName)) return;
      followUntil = performance.now() + followMs;
      schedule();
    };
    const resize = () => {
      stale = true;
      schedule();
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") props.onExit();
    };

    const observer = new ResizeObserver(resize);
    observer.observe(root);
    root.addEventListener("pointermove", move, { passive: true });
    root.addEventListener("pointerdown", move, { passive: true });
    root.addEventListener("pointerleave", leave);
    root.addEventListener("focusin", focus);
    root.addEventListener("transitionrun", transition);
    window.addEventListener("keydown", escape);
    schedule();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerdown", move);
      root.removeEventListener("pointerleave", leave);
      root.removeEventListener("focusin", focus);
      root.removeEventListener("transitionrun", transition);
      window.removeEventListener("keydown", escape);
    };
  });

  return (
    <svg
      ref={svg}
      data-trace=""
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 size-full overflow-visible font-mono text-kicker text-stage transition-opacity duration-300 select-none motion-reduce:transition-none starting:opacity-0"
    >
      {Array.from({ length: slots }, (_, at) => (
        <g key={at} data-slot="" display="none">
          <rect fill="none" stroke="currentColor" />
          <circle r={2} fill="currentColor" />
          <text fill="currentColor" />
        </g>
      ))}
      <g data-pointer="" display="none">
        <line stroke="currentColor" opacity={0.18} />
        <line stroke="currentColor" opacity={0.18} />
        {Array.from({ length: nearest }, (_, at) => (
          <g key={at} data-link="">
            <line stroke="currentColor" opacity={0.7} />
            <text fill="currentColor" opacity={0.7} />
          </g>
        ))}
        <circle r={4} fill="none" stroke="currentColor" />
        <circle r={1.5} fill="currentColor" />
        <text fill="currentColor" />
      </g>
      <text data-hud="" x={56} y={64} fill="currentColor" opacity={0.8}>
        <tspan x={56}>{"// trace"}</tspan>
        <tspan x={56} dy={16} />
        <tspan x={68} dy={16} />
        <tspan x={56} dy={16}>
          {"}"}
        </tspan>
      </text>
    </svg>
  );
}

type Parts = ReturnType<typeof partsOf>;

function partsOf(svg: SVGSVGElement) {
  const pointer = svg.querySelector<SVGGElement>("[data-pointer]");
  const hud = svg.querySelector<SVGTextElement>("[data-hud]");
  const links = [...svg.querySelectorAll<SVGGElement>("[data-link]")].map((group) => ({
    line: group.querySelector("line"),
    text: group.querySelector("text"),
  }));
  const [crossX, crossY] = pointer ? [...pointer.querySelectorAll(":scope > line")] : [];
  const [ring, dot] = pointer ? [...pointer.querySelectorAll(":scope > circle")] : [];

  return {
    svg,
    slots: [...svg.querySelectorAll<SVGGElement>("[data-slot]")].map((group) => ({
      group,
      rect: group.querySelector("rect"),
      dot: group.querySelector("circle"),
      text: group.querySelector("text"),
    })),
    pointer,
    crossX,
    crossY,
    ring,
    dot,
    label: pointer?.querySelector(":scope > text"),
    links,
    hud: hud ? [...hud.querySelectorAll("tspan")] : [],
  };
}

function draw(
  parts: Parts,
  scene: { targets: Target[]; width: number; height: number; pointer?: Point; via: string },
) {
  const { pointer } = scene;
  const ranked = pointer
    ? scene.targets
        .map((target, at) => ({ at, d: distance(pointer, centre(target)) }))
        .toSorted((a, b) => a.d - b.d)
        .slice(0, nearest)
    : [];
  const locked = new Set(ranked.map((entry) => entry.at));

  for (const [at, slot] of parts.slots.entries()) {
    const target = scene.targets[at];
    if (!target) {
      slot.group.setAttribute("display", "none");
      continue;
    }
    const hot = locked.has(at);
    const c = centre(target);
    slot.group.removeAttribute("display");
    slot.group.setAttribute("opacity", hot ? "1" : "0.4");
    set(slot.rect, { x: target.x + 0.5, y: target.y + 0.5, width: target.w, height: target.h });
    if (hot) slot.rect?.removeAttribute("stroke-dasharray");
    else slot.rect?.setAttribute("stroke-dasharray", "2 3");
    set(slot.dot, { cx: c.x, cy: c.y });
    set(slot.text, { x: target.x, y: target.y - 4 });
    if (slot.text)
      slot.text.textContent = `${hot ? `${target.label} ` : ""}${Math.round(c.x)},${Math.round(c.y)}`;
  }

  if (!pointer) parts.pointer?.setAttribute("display", "none");
  else {
    parts.pointer?.removeAttribute("display");
    set(parts.crossX, { x1: 0, x2: scene.width, y1: pointer.y, y2: pointer.y });
    set(parts.crossY, { x1: pointer.x, x2: pointer.x, y1: 0, y2: scene.height });
    set(parts.ring, { cx: pointer.x, cy: pointer.y });
    set(parts.dot, { cx: pointer.x, cy: pointer.y });
    set(parts.label, { x: pointer.x + 8, y: pointer.y + 16 });
    if (parts.label) parts.label.textContent = `${Math.round(pointer.x)},${Math.round(pointer.y)}`;
    for (const [at, link] of parts.links.entries()) {
      const entry = ranked[at];
      const target = entry ? scene.targets[entry.at] : undefined;
      if (!entry || !target) {
        link.line?.setAttribute("display", "none");
        link.text?.setAttribute("display", "none");
        continue;
      }
      const c = centre(target);
      link.line?.removeAttribute("display");
      link.text?.removeAttribute("display");
      set(link.line, { x1: pointer.x, y1: pointer.y, x2: c.x, y2: c.y });
      set(link.text, { x: (pointer.x + c.x) / 2 + 4, y: (pointer.y + c.y) / 2 - 4 });
      if (link.text) link.text.textContent = String(Math.round(entry.d));
    }
  }

  const first = ranked[0];
  const near = first ? scene.targets[first.at] : undefined;
  const [, loop, body] = parts.hud;
  const hud = loop?.parentElement;
  if (scene.width < 640) hud?.setAttribute("display", "none");
  else hud?.removeAttribute("display");
  if (loop) loop.textContent = `while (${scene.via}) {`;
  if (body)
    body.textContent =
      first && near ? `near = "${near.label}"; d = ${Math.round(first.d)};` : "wait();";
}

function set(element: Element | null | undefined, values: Record<string, number>) {
  if (!element) return;
  for (const name in values) element.setAttribute(name, String(Math.round(values[name] ?? 0)));
}

function centre(target: Target) {
  return { x: target.x + target.w / 2, y: target.y + target.h / 2 };
}

function distance(a: Point, b: Point) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function labelOf(element: Element) {
  const text = element.getAttribute("aria-label") ?? element.textContent ?? "";
  const label = text.replaceAll(/\s+/g, " ").trim();

  return label.length > 22 ? `${label.slice(0, 21)}…` : label;
}
