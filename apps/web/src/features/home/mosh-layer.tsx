"use client";

import type { RefObject } from "react";

import { useRef } from "react";

import { drawDom } from "~/components/ui/liquid-glass/dom-snapshot";
import { useMountEffect } from "~/lib/use-mount-effect";

const fps = 12;

const sceneMs = 1600;

const brush = 12;

const margin = 48;

const heat = [
  [20, 8, 60],
  [120, 20, 140],
  [255, 40, 120],
  [255, 120, 40],
  [255, 220, 80],
  [120, 255, 140],
] as const;

const shader = [
  "#define MAX_D 1024",
  "float t = iTime;",
  "vec2 uv = gl_FragCoord.xy / iResolution.xy;",
  "col += hash(int(t)) * 0.02;",
];

const loop = ["// stream", "while (true) {", "  frame();", "  if (quit) break;", "}"];

type Rect = { x: number; y: number; w: number; h: number };

type Strip = { atlasX: number; x: number; y: number; w: number; h: number };

type Scene = {
  ctx: CanvasRenderingContext2D;
  scale: number;
  width: number;
  height: number;
  snap: HTMLCanvasElement;
  atlas: HTMLCanvasElement;
  strips: Strip[];
  heat: { canvas: HTMLCanvasElement; x: number; y: number } | undefined;
  trails: HTMLCanvasElement;
  text: Rect;
  band: { top: number; bottom: number };
  blue: string;
  density: number;
};

export function MoshLayer(props: {
  root: RefObject<HTMLElement | null>;
  focus: string;
  onExit: () => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useMountEffect(() => {
    const root = props.root.current;
    const element = canvas.current;
    const ctx = element?.getContext("2d");
    if (!root || !element || !ctx) return;

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let scene: Scene | undefined;
    let alive = true;
    let timer = 0;
    let seed = 1;
    let layout = 1;
    let layoutAt = 0;
    let last: { x: number; y: number } | undefined;

    const tick = () => {
      timer = 0;
      if (!scene || !alive) return;
      const now = performance.now();
      if (now - layoutAt > sceneMs) {
        layout++;
        layoutAt = now;
      }
      compose(scene, random(layout), random(seed++));
      if (!still && !document.hidden) timer = window.setTimeout(tick, 1000 / fps);
    };

    const build = async () => {
      scene = undefined;
      await nextPaint();
      const built = await prepare(root, element, ctx, props.focus, () => alive);
      if (!built || !alive) return;
      scene = built;
      layoutAt = performance.now();
      window.clearTimeout(timer);
      tick();
    };
    void build();

    const down = (event: PointerEvent) => {
      if (event.button !== 0 || !scene) return;
      if (event.pointerType === "touch") {
        layout++;
        layoutAt = performance.now();
        if (still) tick();
        return;
      }
      last = local(root, event);
    };
    const move = (event: PointerEvent) => {
      if (!last || !scene || event.pointerType === "touch") return;
      const at = local(root, event);
      smear(scene, at.x, at.y, Math.max(48, Math.abs(at.y - last.y) * 6 + 80));
      last = at;
    };
    const up = () => {
      last = undefined;
    };
    const visible = () => {
      if (!document.hidden && !timer && !still) tick();
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") props.onExit();
    };
    let resized = 0;
    const observer = new ResizeObserver(() => {
      if (!scene) return;
      window.clearTimeout(resized);
      resized = window.setTimeout(() => void build(), 200);
    });

    observer.observe(root);
    root.addEventListener("pointerdown", down);
    root.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerup", up);
    window.addEventListener("keydown", escape);
    document.addEventListener("visibilitychange", visible);

    return () => {
      alive = false;
      window.clearTimeout(timer);
      window.clearTimeout(resized);
      observer.disconnect();
      root.removeEventListener("pointerdown", down);
      root.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("keydown", escape);
      document.removeEventListener("visibilitychange", visible);
    };
  });

  return (
    <canvas
      ref={canvas}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 size-full transition-opacity duration-200 [image-rendering:pixelated] motion-reduce:transition-none starting:opacity-0"
    />
  );
}

async function prepare(
  root: HTMLElement,
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  focus: string,
  alive: () => boolean,
): Promise<Scene | undefined> {
  const box = root.getBoundingClientRect();
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.round(box.width);
  const height = Math.round(box.height);
  const density = Math.min(1, Math.max(0.4, width / 1100));
  canvas.width = width * scale;
  canvas.height = height * scale;

  const local = (rect: DOMRect | undefined) =>
    rect
      ? { x: rect.left - box.left, y: rect.top - box.top, w: rect.width, h: rect.height }
      : undefined;
  const pill = root.querySelector(`[data-keyword="${focus}"]`);
  const text = local(root.querySelector("h1")?.getBoundingClientRect()) ?? {
    x: width * 0.3,
    y: height * 0.35,
    w: width * 0.4,
    h: height * 0.2,
  };
  const target = local(pill?.getBoundingClientRect());
  const band = {
    top: Math.max(margin, Math.round(text.y - 80)),
    bottom: Math.min(height - margin, Math.round(text.y + text.h + 200)),
  };

  const snap = layer(width, height);
  const paint = snap.getContext("2d", { willReadFrequently: true });
  if (!paint) return undefined;
  paint.fillStyle = getComputedStyle(root).backgroundColor;
  paint.fillRect(0, 0, width, height);
  drawDom(paint, root, {
    origin: box,
    region: {
      left: box.left,
      right: box.right,
      top: box.top + band.top,
      bottom: box.top + band.bottom,
    },
    skip: (element) =>
      element === canvas ||
      element.hasAttribute("data-wall") ||
      element.hasAttribute("data-scrap") ||
      element.hasAttribute("data-trace"),
  });
  await nextTask();
  if (!alive()) return undefined;

  const pixels = paint.getImageData(0, band.top, width, band.bottom - band.top);
  const rng = random(7);
  const between = (lo: number, hi: number) => lo + rng() * (hi - lo);
  const strips: Strip[] = [];
  let atlasWidth = 0;
  for (let i = 0; i < Math.round(44 * density); i++) {
    const near = target && rng() > 0.35;
    const x = Math.round(
      near
        ? target.x + between(-90, target.w + 90)
        : between(Math.max(margin, text.x - 40), Math.min(width - margin, text.x + text.w + 40)),
    );
    const w = Math.round(between(2, 10));
    const y = Math.round(between(band.top, band.bottom - 60));
    const h = Math.round(Math.min(between(60, 360), band.bottom - y));
    if (x < 0 || x + w > width || h < 8) continue;
    strips.push({ atlasX: atlasWidth, x, y, w, h });
    atlasWidth += w;
  }
  const atlas = layer(Math.max(1, atlasWidth), band.bottom - band.top);
  const atlasCtx = atlas.getContext("2d");
  for (const strip of strips) {
    const sorted = sortStrip(pixels, strip.x, strip.y - band.top, strip.w, strip.h, rng() > 0.3);
    atlasCtx?.putImageData(sorted, strip.atlasX, 0);
  }
  await nextTask();
  if (!alive()) return undefined;

  const heatArea = target
    ? {
        x: Math.round(target.x - 80 * density),
        y: Math.round(target.y - 56 * density),
        w: Math.round(target.w + 160 * density),
        h: Math.round(target.h + 112 * density),
      }
    : undefined;

  return {
    ctx,
    scale,
    width,
    height,
    snap,
    atlas,
    strips,
    heat: heatArea ? thermal(pixels, heatArea, band.top) : undefined,
    trails: layer(width, height),
    text,
    band,
    blue: pill ? getComputedStyle(pill).color : "blue",
    density,
  };
}

function compose(scene: Scene, layout: () => number, flicker: () => number) {
  const { ctx, scale, width, height, text, band, density } = scene;
  const count = (n: number) => Math.round(n * density);
  const between = (rng: () => number, lo: number, hi: number) => lo + rng() * (hi - lo);
  const left = margin;
  const right = width - margin;
  const bottom = height - margin;

  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.clearRect(0, 0, width, height);
  ctx.imageSmoothingEnabled = false;

  for (let i = 0; i < count(12); i++) {
    const w = between(flicker, 40, 200);
    const h = between(flicker, 12, 70);
    const sx = between(
      flicker,
      Math.max(left, text.x - 60),
      Math.min(right, text.x + text.w + 60) - w,
    );
    const sy = between(flicker, band.top, band.bottom - h);
    const dx = Math.min(Math.max(sx + between(flicker, -80, 80), left), right - w);
    const dy = sy + between(flicker, -12, 12);
    ctx.drawImage(scene.snap, sx, sy, w, h, Math.round(dx), Math.round(dy), w, h);
  }

  for (const strip of scene.strips) {
    if (flicker() < 0.35) continue;
    const h = Math.round(strip.h * between(flicker, 0.6, 1));
    ctx.drawImage(
      scene.atlas,
      strip.atlasX,
      strip.y - band.top,
      strip.w,
      h,
      strip.x,
      strip.y,
      strip.w,
      h,
    );
  }

  if (scene.heat) {
    const jitter = Math.round(between(flicker, -3, 3));
    ctx.drawImage(scene.heat.canvas, scene.heat.x + jitter, scene.heat.y);
  }

  ctx.fillStyle = scene.blue;
  let x = Math.max(left, text.x - between(layout, 20, 60));
  let y = Math.min(bottom - 40, text.y + text.h + between(layout, 30, 70));
  while (x > left && y < bottom) {
    const w = Math.min(between(layout, 60, 150), x - left);
    const h = between(layout, 36, 90);
    ctx.fillRect(
      Math.round(x - w),
      Math.round(y),
      Math.round(w),
      Math.round(Math.min(h, bottom - y)),
    );
    ctx.fillRect(
      Math.round(x - w),
      Math.round(y + h),
      Math.round(between(layout, 20, 60)),
      Math.round(Math.max(0, bottom - y - h)),
    );
    x -= w;
    y += h * between(layout, 0.5, 0.9);
  }

  ctx.drawImage(scene.trails, 0, 0, width, height);

  ctx.strokeStyle = scene.blue;
  ctx.lineWidth = 1;
  ctx.font = "10px ui-monospace, monospace";
  ctx.beginPath();
  let previous: { x: number; y: number } | undefined;
  for (let i = 0; i < count(8); i++) {
    const px = Math.round(
      between(flicker, Math.max(left, text.x - 120), Math.min(right - 100, text.x + text.w + 120)),
    );
    const py = Math.round(between(flicker, band.top, band.bottom));
    ctx.globalAlpha = 0.6;
    ctx.strokeRect(
      px + 0.5,
      py + 0.5,
      Math.round(between(flicker, 30, 120)),
      Math.round(between(flicker, 16, 60)),
    );
    ctx.globalAlpha = 1;
    ctx.fillRect(px - 1.5, py - 1.5, 3, 3);
    ctx.fillText(`${px},${py}`, px + 5, py - 4);
    if (previous) {
      ctx.moveTo(previous.x, previous.y);
      ctx.lineTo(px, py);
    }
    previous = { x: px, y: py };
  }
  ctx.globalAlpha = 0.35;
  ctx.stroke();
  ctx.globalAlpha = 0.85;
  for (const [at, line] of shader.entries()) ctx.fillText(line, left + 8, margin + 16 + at * 13);
  for (const [at, line] of loop.entries()) ctx.fillText(line, left + 8, bottom - 76 + at * 13);
  ctx.globalAlpha = 1;
}

function sortStrip(pixels: ImageData, x: number, y: number, w: number, h: number, rising: boolean) {
  const out = new ImageData(w, h);
  const source = new Uint32Array(pixels.data.buffer);
  const target = new Uint32Array(out.data.buffer);
  const column = new Uint32Array(h);
  const light = new Float32Array(h);
  const order = new Uint32Array(h);
  for (let cx = 0; cx < w; cx++) {
    for (let cy = 0; cy < h; cy++) {
      const value = source[(y + cy) * pixels.width + x + cx] ?? 0;
      column[cy] = value;
      light[cy] =
        (value & 0xff) * 0.3 + ((value >> 8) & 0xff) * 0.59 + ((value >> 16) & 0xff) * 0.11;
      order[cy] = cy;
    }
    order.sort((a, b) =>
      rising ? (light[a] ?? 0) - (light[b] ?? 0) : (light[b] ?? 0) - (light[a] ?? 0),
    );
    for (let cy = 0; cy < h; cy++) target[cy * w + cx] = column[order[cy] ?? cy] ?? 0;
  }

  return out;
}

function thermal(pixels: ImageData, area: Rect, top: number) {
  const canvas = layer(area.w, area.h);
  const ctx = canvas.getContext("2d");
  const out = new ImageData(area.w, area.h);
  for (let cy = 0; cy < area.h; cy++) {
    const sy = area.y - top + cy;
    if (sy < 0 || sy >= pixels.height) continue;
    for (let cx = 0; cx < area.w; cx++) {
      const sx = area.x + cx;
      if (sx < 0 || sx >= pixels.width) continue;
      const i = (sy * pixels.width + sx) * 4;
      const o = (cy * area.w + cx) * 4;
      const d = pixels.data;
      const light = 1 - ((d[i] ?? 0) * 0.3 + (d[i + 1] ?? 0) * 0.59 + (d[i + 2] ?? 0) * 0.11) / 255;
      const at = Math.min(
        heat.length - 1.001,
        Math.max(0, light * 1.6 + 0.4) * (heat.length - 1) * 0.5,
      );
      const lo = heat[Math.floor(at)] ?? heat[0];
      const hi = heat[Math.ceil(at)] ?? lo;
      const t = at - Math.floor(at);
      out.data[o] = lo[0] + (hi[0] - lo[0]) * t;
      out.data[o + 1] = lo[1] + (hi[1] - lo[1]) * t;
      out.data[o + 2] = lo[2] + (hi[2] - lo[2]) * t;
      out.data[o + 3] = 255;
    }
  }
  ctx?.putImageData(out, 0, 0);

  return { canvas, x: area.x, y: area.y };
}

function smear(scene: Scene, x: number, y: number, length: number) {
  const read = scene.snap.getContext("2d", { willReadFrequently: true });
  const write = scene.trails.getContext("2d");
  const sx = Math.round(Math.max(0, x - brush / 2));
  const sy = Math.round(Math.max(0, y));
  const h = Math.round(Math.min(length, scene.height - sy));
  if (!read || !write || h < 2) return;
  const pixels = read.getImageData(sx, sy, brush, h);
  const sorted = sortStrip(pixels, 0, 0, brush, h, true);
  write.putImageData(sorted, sx, sy);
  scene.ctx.setTransform(scene.scale, 0, 0, scene.scale, 0, 0);
  scene.ctx.imageSmoothingEnabled = false;
  scene.ctx.drawImage(scene.trails, sx, sy, brush, h, sx, sy, brush, h);
}

function layer(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  return canvas;
}

function local(root: HTMLElement, event: PointerEvent) {
  const box = root.getBoundingClientRect();

  return { x: event.clientX - box.left, y: event.clientY - box.top };
}

function nextPaint() {
  return new Promise<void>((resolve) => requestAnimationFrame(() => setTimeout(resolve)));
}

function nextTask() {
  return new Promise<void>((resolve) => setTimeout(resolve));
}

function random(seed: number) {
  let state = seed * 2654435761;

  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;

    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
