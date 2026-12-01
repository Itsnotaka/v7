import * as THREE from "three";

import { Overlay } from "./overlay";
import { fragmentShader, vertexShader } from "./shaders";

export type ReelPhoto = { src: string; width: number; height: number };

export type StageSettings = {
  speed: number;
  gap: number;
  paused: boolean;
  split: number;
  spread: number;
  guide: boolean;
  amount: number;
  strip: number;
  erase: number;
  heat: number;
  crunch: number;
  flicker: number;
  grain: number;
  labels: boolean;
  links: boolean;
  code: boolean;
  density: number;
};

type Slot = {
  photo: ReelPhoto;
  x: number;
  width: number;
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
};

const labelHeight = 760;

/**
 * Photos ride left to right at full height through a reel rendered off-screen, and the shatter
 * pass reads that reel in screen space, so each photo stays clean until it crosses the split.
 * Drag or scroll to scrub. Returns a cleanup.
 */
export function mountStage(
  root: HTMLElement,
  photos: readonly ReelPhoto[],
  read: () => StageSettings,
) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const renderer = new THREE.WebGLRenderer({
    antialias: false,
    powerPreference: "high-performance",
  });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.setClearColor(0x0a0a0a, 1);

  const overlayCanvas = document.createElement("canvas");
  for (const canvas of [renderer.domElement, overlayCanvas]) {
    canvas.style.position = "absolute";
    canvas.style.inset = "0";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
  }
  overlayCanvas.style.pointerEvents = "none";
  root.append(renderer.domElement, overlayCanvas);
  const overlay = new Overlay(overlayCanvas, fragmentShader);

  const reelScene = new THREE.Scene();
  const reelCamera = new THREE.OrthographicCamera(0, 1, 1, 0, -1, 1);
  const plane = new THREE.PlaneGeometry(1, 1);
  const target = new THREE.WebGLRenderTarget(1, 1, {
    depthBuffer: false,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
  });

  const uniforms = {
    tScene: { value: target.texture },
    uRes: { value: new THREE.Vector2(1, 1) },
    uDpr: { value: 1 },
    uTime: { value: 0 },
    uSplit: { value: 0.5 },
    uSpread: { value: 0.4 },
    uAmount: { value: 1 },
    uStrip: { value: 16 },
    uErase: { value: 1 },
    uHeat: { value: 0.8 },
    uCrunch: { value: 0.7 },
    uFlicker: { value: 1 },
    uGrain: { value: 0.05 },
    uGuide: { value: 1 },
  };
  const post = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    depthTest: false,
    depthWrite: false,
    uniforms,
  });
  const postScene = new THREE.Scene();
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post);
  quad.frustumCulled = false;
  postScene.add(quad);
  const postCamera = new THREE.Camera();

  const loader = new THREE.TextureLoader();
  loader.setCrossOrigin("anonymous");

  let width = 1;
  let height = 1;
  let slots: Slot[] = [];
  let cursor = Math.floor(Math.random() * photos.length);

  function place(slot: Slot) {
    slot.mesh.scale.set(slot.width, height, 1);
    slot.mesh.position.set(slot.x + slot.width / 2, height / 2, 0);
  }

  function spawn(right: number) {
    const photo = photos[cursor % photos.length];
    cursor += 1;
    if (!photo) return null;
    const material = new THREE.MeshBasicMaterial({ color: 0x111111 });
    const mesh = new THREE.Mesh(plane, material);
    const slotWidth = (height * photo.width) / photo.height;
    const slot: Slot = { photo, x: right - slotWidth, width: slotWidth, mesh };
    place(slot);
    reelScene.add(mesh);
    slots.unshift(slot);

    loader.load(slot.photo.src, (texture) => {
      if (!slots.includes(slot)) {
        texture.dispose();
        return;
      }
      material.map = texture;
      material.color.set(0xffffff);
      material.needsUpdate = true;
    });
    return slot;
  }

  function release(slot: Slot) {
    reelScene.remove(slot.mesh);
    slot.mesh.material.map?.dispose();
    slot.mesh.material.dispose();
  }

  function refill(gap: number) {
    const gone = slots.filter((slot) => slot.x > width);
    for (const slot of gone) release(slot);
    if (gone.length) slots = slots.filter((slot) => !gone.includes(slot));
    let left = slots[0]?.x ?? width * 0.25 + gap;
    while (left - gap > -width) {
      const slot = spawn(left - gap);
      if (!slot) return;
      left = slot.x;
    }
  }

  function resize() {
    const nextWidth = Math.max(root.clientWidth, 1);
    const nextHeight = Math.max(root.clientHeight, 1);
    const dpr = Math.min(window.devicePixelRatio, 2);
    const scale = nextHeight / height;
    width = nextWidth;
    height = nextHeight;

    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    target.setSize(Math.round(width * dpr), Math.round(height * dpr));
    reelCamera.right = width;
    reelCamera.top = height;
    reelCamera.updateProjectionMatrix();
    uniforms.uRes.value.set(width, height);
    uniforms.uDpr.value = dpr;
    overlay.resize(width, height, dpr);

    for (const slot of slots) {
      slot.x *= scale;
      slot.width = (height * slot.photo.width) / slot.photo.height;
      place(slot);
    }
  }

  const locate = (x: number, y: number) => {
    const slot = slots.find((item) => x >= item.x && x < item.x + item.width);
    if (!slot) return null;
    const scale = labelHeight / height;
    return [(x - slot.x) * scale, y * scale] as const;
  };

  let scrub = 0;
  let drag: { id: number; x: number } | null = null;

  const onPointerDown = (event: PointerEvent) => {
    drag = { id: event.pointerId, x: event.clientX };
    root.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event: PointerEvent) => {
    if (drag?.id !== event.pointerId) return;
    scrub += event.clientX - drag.x;
    drag.x = event.clientX;
  };
  const onPointerUp = (event: PointerEvent) => {
    if (drag?.id === event.pointerId) drag = null;
  };
  const onWheel = (event: WheelEvent) => {
    event.preventDefault();
    scrub += Math.abs(event.deltaX) > Math.abs(event.deltaY) ? -event.deltaX : event.deltaY;
  };

  root.addEventListener("pointerdown", onPointerDown);
  root.addEventListener("pointermove", onPointerMove);
  root.addEventListener("pointerup", onPointerUp);
  root.addEventListener("pointercancel", onPointerUp);
  root.addEventListener("wheel", onWheel, { passive: false });

  const observer = new ResizeObserver(resize);
  observer.observe(root);
  resize();
  refill(read().gap);

  if (reduced && slots.length) {
    const first = slots.at(-1);
    if (first) {
      const offset = read().split * width - (first.x + first.width / 2);
      for (const slot of slots) slot.x += offset;
    }
  }

  const clock = new THREE.Timer();
  let time = 0;

  renderer.setAnimationLoop((timestamp) => {
    clock.update(timestamp);
    const settings = read();
    const dt = Math.min(clock.getDelta(), 0.05);
    const still = settings.paused || reduced;
    if (!still) time += dt;

    const shift = (still ? 0 : settings.speed * dt) + scrub;
    scrub = 0;
    for (const slot of slots) slot.x += shift;
    refill(settings.gap);
    for (const slot of slots) place(slot);

    uniforms.uTime.value = time;
    uniforms.uSplit.value = settings.split;
    uniforms.uSpread.value = settings.spread;
    uniforms.uAmount.value = settings.amount;
    uniforms.uStrip.value = settings.strip;
    uniforms.uErase.value = settings.erase;
    uniforms.uHeat.value = settings.heat;
    uniforms.uCrunch.value = settings.crunch;
    uniforms.uFlicker.value = settings.flicker;
    uniforms.uGrain.value = settings.grain;
    uniforms.uGuide.value = settings.guide ? 1 : 0;

    renderer.setRenderTarget(target);
    renderer.render(reelScene, reelCamera);
    renderer.setRenderTarget(null);
    renderer.render(postScene, postCamera);

    const frame = {
      time,
      shift,
      edge: settings.split * width,
      labels: settings.labels,
      links: settings.links,
      code: settings.code,
      density: settings.density,
      flicker: settings.flicker,
      locate,
    };
    overlay.update(frame);
    overlay.draw(frame);
  });

  return () => {
    renderer.setAnimationLoop(null);
    observer.disconnect();
    root.removeEventListener("pointerdown", onPointerDown);
    root.removeEventListener("pointermove", onPointerMove);
    root.removeEventListener("pointerup", onPointerUp);
    root.removeEventListener("pointercancel", onPointerUp);
    root.removeEventListener("wheel", onWheel);
    for (const slot of slots) release(slot);
    slots = [];
    plane.dispose();
    quad.geometry.dispose();
    post.dispose();
    target.dispose();
    renderer.dispose();
    renderer.domElement.remove();
    overlayCanvas.remove();
  };
}
