"use client";

import { useEffect, useEffectEvent, useRef, useState, type MouseEvent } from "react";

import type { Signature } from "~/lib/signature-wall";

import { cn } from "~/lib/cn";

import { GAP, SHRUNK, flightPath, type Camera, type Viewport } from "./camera";
import { PageIndex } from "./page-index";
import { SignatureWall } from "./signature-wall";

/** One page on the canvas stage: its face as an image, and the work's age from 0 (now) to 1. */
export type StagePage = { id: string; title: string; href: string; face: string; age: number };

const looks = [
  { id: "print", label: "Print", code: 1 },
  { id: "halftone", label: "Halftone", code: 2 },
  { id: "barcode", label: "Barcode", code: 3 },
  { id: "depth", label: "Depth", code: 4 },
  { id: "none", label: "Off", code: 0 },
] as const;

type LookId = (typeof looks)[number]["id"];

const blue = [0.07, 0.311, 1] as const;

const faceAspect = 1.6;

const developMs = 160;

const flightMs = { min: 450, max: 1400 };

const maxPixelRatio = 2;

const wheelStep = 90;

const wheelRestMs = 350;

const vertexSource = `#version 300 es
uniform vec4 u_rect;
out vec2 v_uv;
void main() {
  vec2 corner = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1));
  v_uv = corner;
  gl_Position = vec4(mix(u_rect.xy, u_rect.zw, corner), 0.0, 1.0);
}`;

const fragmentSource = `#version 300 es
precision highp float;
in vec2 v_uv;
uniform sampler2D u_face;
uniform vec2 u_cover;
uniform float u_focus;
uniform float u_age;
uniform int u_look;
uniform vec3 u_blue;
out vec4 color;

float lum(vec3 c) { return dot(c, vec3(0.3, 0.59, 0.11)); }

vec3 clipColor(vec3 c) {
  float l = lum(c);
  float n = min(min(c.r, c.g), c.b);
  float x = max(max(c.r, c.g), c.b);
  if (n < 0.0) c = l + (c - l) * l / (l - n);
  if (x > 1.0) c = l + (c - l) * (1.0 - l) / (x - l);
  return c;
}

vec3 printed(vec3 c) {
  return mix(u_blue, clipColor(u_blue + (lum(c) - lum(u_blue))), 0.4);
}

vec2 cover(vec2 uv) { return (uv - 0.5) * u_cover + 0.5; }

vec3 halftone(vec2 uv) {
  vec2 grid = vec2(120.0, 75.0);
  vec2 cell = uv * grid;
  float light = lum(textureLod(u_face, cover((floor(cell) + 0.5) / grid), 3.5).rgb);
  float radius = 0.7 * sqrt(light);
  float d = length(fract(cell) - 0.5);
  float edge = fwidth(d);
  float ink = 1.0 - smoothstep(radius - edge, radius + edge, d);
  float tiny = smoothstep(0.3, 0.6, fwidth(cell.x));
  return mix(u_blue, vec3(1.0), mix(ink, min(1.0, 1.539 * light), tiny) * 0.85);
}

vec3 barcode(vec2 uv) {
  vec3 sum = vec3(0.0);
  for (int i = 0; i < 32; i++) {
    sum += textureLod(u_face, vec2((float(i) + 0.5) / 32.0, uv.y), 2.0).rgb;
  }
  return sum / 32.0;
}

void main() {
  vec2 uv = cover(v_uv);
  vec3 face = texture(u_face, uv).rgb;
  vec3 look = face;
  if (u_look == 1) look = printed(face);
  else if (u_look == 2) look = halftone(v_uv);
  else if (u_look == 3) look = barcode(uv);
  else if (u_look == 4) look = mix(textureLod(u_face, uv, u_age * 6.5).rgb, u_blue, u_age * 0.35);
  color = vec4(mix(look, face, u_focus), 1.0);
}`;

type Gpu = {
  gl: WebGL2RenderingContext;
  faces: (WebGLTexture | undefined)[];
  rect: WebGLUniformLocation | null;
  cover: WebGLUniformLocation | null;
  focus: WebGLUniformLocation | null;
  age: WebGLUniformLocation | null;
  look: WebGLUniformLocation | null;
};

type Flight = { start: number; duration: number; path: ReturnType<typeof flightPath> };

type Scene = {
  gpu: Gpu;
  view: Viewport;
  camera: Camera;
  flight: Flight | undefined;
  focus: Float32Array;
  ages: Float32Array;
  current: number;
  overview: boolean;
  look: number;
  instant: boolean;
  frame: number;
  last: number;
  alive: boolean;
  loop: FrameRequestCallback;
};

/**
 * The home page's stage drawn on one WebGL canvas: every page is a texture, and a filter decides
 * how the pages you aren't looking at step back. The page in view develops into its own colours
 * as the camera lands on it.
 */
export function PrintStage(props: { pages: StagePage[]; signatures: Signature[] }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<Scene | undefined>(undefined);
  const wheel = useRef({ amount: 0, rest: 0 });
  const [current, setCurrent] = useState(1);
  const [overview, setOverview] = useState(false);
  const [lookId, setLookId] = useState<LookId>("print");
  const count = props.pages.length;
  const page = props.pages[current];

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    const gpu = createGpu(element);
    if (!gpu) return;

    const scene: Scene = {
      gpu,
      view: { width: 1, height: 1 },
      camera: { x: 0, y: 0, zoom: SHRUNK },
      flight: undefined,
      focus: new Float32Array(count),
      ages: Float32Array.from(props.pages, (item) => item.age),
      current: 1,
      overview: false,
      look: 1,
      instant: reducedMotion(),
      frame: 0,
      last: 0,
      alive: true,
      loop: (now) => tick(scene, now),
    };
    sceneRef.current = scene;

    props.pages.forEach((item, index) => loadFace(scene, index, item.face));

    const observer = new ResizeObserver(() => {
      const ratio = Math.min(window.devicePixelRatio, maxPixelRatio);
      scene.view = { width: element.clientWidth, height: element.clientHeight };
      element.width = Math.round(scene.view.width * ratio);
      element.height = Math.round(scene.view.height * ratio);
      scene.flight = undefined;
      scene.camera = target(scene, count);
      wake(scene);
    });
    observer.observe(element);

    return () => {
      observer.disconnect();
      scene.alive = false;
      cancelAnimationFrame(scene.frame);
      sceneRef.current = undefined;
      for (const texture of gpu.faces) if (texture) gpu.gl.deleteTexture(texture);
    };
  }, [count, props.pages]);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    scene.current = current;
    scene.overview = overview;
    scene.instant = reducedMotion();
    fly(scene, target(scene, count));
  }, [current, overview, count]);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    scene.look = looks.find((item) => item.id === lookId)?.code ?? 0;
    wake(scene);
  }, [lookId]);

  const choose = (index: number) => {
    setOverview(false);
    setCurrent(Math.min(count - 1, Math.max(0, index)));
  };

  const stepBy = useEffectEvent((delta: number) => choose(current + delta));

  const openCurrent = useEffectEvent(() => {
    if (page && !overview) window.location.assign(page.href);
  });

  const toggleOverview = useEffectEvent(() => setOverview((now) => !now));

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.defaultPrevented) return;
      if (event.target instanceof HTMLElement && event.target.closest("a, button")) return;
      if (event.key === "ArrowRight") stepBy(1);
      else if (event.key === "ArrowLeft") stepBy(-1);
      else if (event.key === "Escape") toggleOverview();
      else if (event.key === "Enter") openCurrent();
      else return;
      event.preventDefault();
    };

    const onWheel = (event: WheelEvent) => {
      const state = wheel.current;
      if (event.timeStamp < state.rest) return;
      state.amount += Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      if (Math.abs(state.amount) < wheelStep) return;
      stepBy(Math.sign(state.amount));
      state.amount = 0;
      state.rest = event.timeStamp + wheelRestMs;
    };

    window.addEventListener("keydown", onKey);
    window.addEventListener("wheel", onWheel, { passive: true });

    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("wheel", onWheel);
    };
  }, []);

  const pick = (event: MouseEvent<HTMLCanvasElement>) => {
    const scene = sceneRef.current;
    if (!scene) return;
    const box = event.currentTarget.getBoundingClientRect();
    const index = pageUnder(scene, event.clientX - box.left, event.clientY - box.top, count);
    if (index === undefined) return;
    if (index === current && !overview) openCurrent();
    else choose(index);
  };

  return (
    <div className="relative h-dvh overflow-hidden bg-journey-blue font-journey-sans select-none">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <SignatureWall signatures={props.signatures} />
      </div>
      <canvas
        ref={canvas}
        aria-hidden="true"
        className="absolute inset-0 size-full cursor-pointer"
        onClick={pick}
      />
      <PageIndex
        titles={props.pages.map((item) => item.title)}
        current={current}
        onChoose={choose}
      />
      <div className="absolute inset-x-0 bottom-5 z-10 flex items-center justify-between gap-6 px-[3vw] font-mono text-[11px] tracking-wide text-journey-ink">
        <div role="group" aria-label="Filter" className="flex items-center gap-0.5">
          {looks.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={item.id === lookId}
              onClick={() => setLookId(item.id)}
              className={cn(pill, item.id === lookId ? pillOn : pillOff)}
            >
              {item.label}
            </button>
          ))}
          <span className="mx-2 h-3 w-px bg-journey-ink/30" aria-hidden="true" />
          <button
            type="button"
            aria-pressed={overview}
            onClick={() => setOverview((now) => !now)}
            className={cn(pill, overview ? pillOn : pillOff)}
          >
            All
          </button>
        </div>
        {page ? (
          <a
            href={page.href}
            className="inline-flex h-8 shrink-0 items-center rounded-full bg-journey-ink px-3.5 font-journey-sans text-[13px] font-medium tracking-normal whitespace-nowrap text-journey-night outline-none focus-visible:ring-2 focus-visible:ring-journey-ink focus-visible:ring-offset-2 focus-visible:ring-offset-journey-blue"
          >
            Open {page.title}
          </a>
        ) : null}
      </div>
    </div>
  );
}

const pill =
  "flex h-7 cursor-pointer items-center rounded-full px-2.5 transition-colors duration-150 ease-out outline-none focus-visible:ring-2 focus-visible:ring-journey-ink";

const pillOn = "bg-journey-ink text-journey-blue";

const pillOff = "text-journey-ink/60 hover:text-journey-ink";

function createGpu(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { antialias: false });
  if (!gl) return undefined;

  const program = gl.createProgram();
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, vertexSource));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, fragmentSource));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) ?? "The stage's shaders did not link.");
  }

  gl.useProgram(program);
  gl.bindVertexArray(gl.createVertexArray());
  gl.uniform3f(gl.getUniformLocation(program, "u_blue"), blue[0], blue[1], blue[2]);
  gl.uniform1i(gl.getUniformLocation(program, "u_face"), 0);

  return {
    gl,
    faces: [],
    rect: gl.getUniformLocation(program, "u_rect"),
    cover: gl.getUniformLocation(program, "u_cover"),
    focus: gl.getUniformLocation(program, "u_focus"),
    age: gl.getUniformLocation(program, "u_age"),
    look: gl.getUniformLocation(program, "u_look"),
  } satisfies Gpu;
}

function compile(gl: WebGL2RenderingContext, type: GLenum, source: string) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("The stage could not create a shader.");
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(shader) ?? "A stage shader did not compile.");
  }

  return shader;
}

function loadFace(scene: Scene, index: number, src: string) {
  const image = new Image();
  image.src = src;
  void image.decode().then(
    () => {
      if (!scene.alive) return;
      const { gpu } = scene;
      const { gl } = gpu;
      const texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gpu.faces[index] = texture;
      wake(scene);
    },
    () => undefined,
  );
}

function target(scene: Scene, count: number) {
  const { width, height } = scene.view;
  const step = width * (1 + GAP);

  if (scene.overview) {
    const row = (count - 1) * step + width;

    return {
      x: row / 2,
      y: height / 2,
      zoom: Math.min(SHRUNK, (width * 0.9) / row),
    } satisfies Camera;
  }

  return { x: scene.current * step + width / 2, y: height / 2, zoom: SHRUNK } satisfies Camera;
}

function fly(scene: Scene, to: Camera) {
  const from = scene.camera;
  const width = scene.view.width;

  if (scene.instant) {
    scene.flight = undefined;
    scene.camera = to;
    wake(scene);

    return;
  }

  const path = flightPath([from.x, from.y, width / from.zoom], [to.x, to.y, width / to.zoom]);
  const duration = Math.min(flightMs.max, Math.max(flightMs.min, path.duration * 0.6));
  scene.flight = { start: performance.now(), duration, path };
  wake(scene);
}

function wake(scene: Scene) {
  if (scene.alive && scene.frame === 0) scene.frame = requestAnimationFrame(scene.loop);
}

function tick(scene: Scene, now: number) {
  scene.frame = 0;
  const elapsed = scene.last === 0 ? 16 : now - scene.last;
  scene.last = now;
  let moving = false;

  const flight = scene.flight;
  if (flight) {
    const t = Math.min(1, (now - flight.start) / flight.duration);
    const [x, y, width] = flight.path.at(easeInOut(t));
    scene.camera.x = x;
    scene.camera.y = y;
    scene.camera.zoom = scene.view.width / width;
    if (t < 1) moving = true;
    else scene.flight = undefined;
  }

  const step = scene.view.width * (1 + GAP);
  const blend = scene.instant ? 1 : 1 - Math.exp(-elapsed / developMs);

  for (let index = 0; index < scene.focus.length; index++) {
    const centre = index * step + scene.view.width / 2;
    const near = Math.max(0, 1 - Math.abs(scene.camera.x - centre) / (step / 2));
    const goal = index !== scene.current ? 0 : scene.overview ? 1 : near;
    const was = scene.focus[index] ?? 0;
    const next = was + (goal - was) * blend;
    const settled = Math.abs(goal - next) < 0.002;
    scene.focus[index] = settled ? goal : next;
    if (!settled) moving = true;
  }

  draw(scene);

  if (moving) scene.frame = requestAnimationFrame(scene.loop);
  else scene.last = 0;
}

function draw(scene: Scene) {
  const { gpu, view, camera } = scene;
  const { gl } = gpu;
  const step = view.width * (1 + GAP);
  const aspect = view.width / view.height;
  const width = view.width * camera.zoom;
  const height = view.height * camera.zoom;
  const top = (0 - camera.y) * camera.zoom + view.height / 2;

  gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.uniform1i(gpu.look, scene.look);
  gl.uniform2f(
    gpu.cover,
    aspect > faceAspect ? 1 : aspect / faceAspect,
    aspect > faceAspect ? faceAspect / aspect : 1,
  );

  for (let index = 0; index < scene.focus.length; index++) {
    const texture = gpu.faces[index];
    const left = (index * step - camera.x) * camera.zoom + view.width / 2;
    if (!texture || left > view.width || left + width < 0) continue;

    gl.uniform4f(
      gpu.rect,
      (left / view.width) * 2 - 1,
      1 - (top / view.height) * 2,
      ((left + width) / view.width) * 2 - 1,
      1 - ((top + height) / view.height) * 2,
    );
    gl.uniform1f(gpu.focus, scene.focus[index] ?? 0);
    gl.uniform1f(gpu.age, scene.ages[index] ?? 0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
}

function pageUnder(scene: Scene, x: number, y: number, count: number) {
  const { view, camera } = scene;
  const step = view.width * (1 + GAP);
  const worldX = (x - view.width / 2) / camera.zoom + camera.x;
  const worldY = (y - view.height / 2) / camera.zoom + camera.y;
  const index = Math.floor(worldX / step);
  const inside = worldX - index * step <= view.width && worldY >= 0 && worldY <= view.height;

  return inside && index >= 0 && index < count ? index : undefined;
}

function easeInOut(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

function reducedMotion() {
  return matchMedia("(prefers-reduced-motion: reduce)").matches;
}
