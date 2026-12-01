/** The carousel's panel scale once the first page has shrunk away from the edges. */
export const SHRUNK = 8 / 11;

/** Space between pages in a row, as a share of a page's width. */
export const GAP = 0.06;

/** Scroll distance the shrink takes, as a share of the viewport's height. */
export const SHRINK = 0.6;

/** How far past the first page the viewport sees once it has shrunk, as a share of its size. */
export const REACH = (1 / SHRUNK - 1) / 2;

export type Viewport = { width: number; height: number };

/** The world point at the viewport's centre, and the scale the world is drawn at. */
export type Camera = { x: number; y: number; zoom: number };

export function carouselCamera(scroll: number, viewport: Viewport, count: number) {
  const distance = viewport.height * SHRINK;
  const travel = Math.max(0, scroll - distance) / SHRUNK;

  return {
    x: viewport.width / 2 + Math.min((count - 1) * viewport.width * (1 + GAP), travel),
    y: viewport.height / 2,
    zoom: 1 - (1 - SHRUNK) * Math.min(1, Math.max(0, scroll / distance)),
  } satisfies Camera;
}

/** How far the first page has sunk into the stage: 0 while it fills the viewport, 1 once shrunk. */
export function sinking(camera: Camera, viewport: Viewport) {
  const shrunk = (1 - camera.zoom) / (1 - SHRUNK);
  const away = Math.abs(camera.x - viewport.width / 2) / (viewport.width / 2);

  return Math.min(1, Math.max(0, shrunk, away));
}

export function cameraTransform(camera: Camera, viewport: Viewport) {
  const x = viewport.width / 2 - camera.x * camera.zoom;
  const y = viewport.height / 2 - camera.y * camera.zoom;

  return `translate3d(${x}px, ${y}px, 0) scale(${camera.zoom})`;
}

/** The page whose centre the camera is nearest to, given a scroll position. */
export function pageAt(scroll: number, viewport: Viewport, count: number) {
  const distance = viewport.height * SHRINK;
  if (scroll < distance / 2) return 0;
  const travel = Math.max(0, scroll - distance) / SHRUNK;
  const index = Math.round(travel / (viewport.width * (1 + GAP)));

  return Math.min(count - 1, Math.max(0, index));
}

/** The scroll position that rests the camera on a page: the intro at full size, others shrunk. */
export function scrollFor(index: number, viewport: Viewport) {
  if (index <= 0) return 0;

  return viewport.height * SHRINK + index * viewport.width * (1 + GAP) * SHRUNK;
}

/** A view of the world: its centre and how wide a slice of it fills the viewport. */
type View = readonly [x: number, y: number, width: number];

const RHO = Math.SQRT2;

/**
 * The smooth, efficient path between two views (van Wijk and Nuij, 2003, as in d3-zoom): far
 * jumps pull back to show both ends, then settle in, so the eye never loses the way. Returns
 * the view at t in [0, 1] and a duration that keeps the perceived speed constant.
 */
export function flightPath(from: View, to: View) {
  const [ux0, uy0, w0] = from;
  const [ux1, uy1, w1] = to;
  const dx = ux1 - ux0;
  const dy = uy1 - uy0;
  const d2 = dx * dx + dy * dy;

  if (d2 < 1e-12) {
    const length = Math.log(w1 / w0) / RHO;

    return {
      duration: Math.abs(length) * 1000,
      at: (t: number) => [ux0 + t * dx, uy0 + t * dy, w0 * Math.exp(RHO * t * length)] as const,
    };
  }

  const d1 = Math.sqrt(d2);
  const b0 = (w1 * w1 - w0 * w0 + RHO ** 4 * d2) / (2 * w0 * RHO ** 2 * d1);
  const b1 = (w1 * w1 - w0 * w0 - RHO ** 4 * d2) / (2 * w1 * RHO ** 2 * d1);
  const r0 = Math.log(Math.sqrt(b0 * b0 + 1) - b0);
  const r1 = Math.log(Math.sqrt(b1 * b1 + 1) - b1);
  const length = (r1 - r0) / RHO;

  return {
    duration: (length * 1000 * RHO) / Math.SQRT2,
    at: (t: number) => {
      const s = t * length;
      const u = (w0 / (RHO ** 2 * d1)) * (Math.cosh(r0) * Math.tanh(RHO * s + r0) - Math.sinh(r0));

      return [ux0 + u * dx, uy0 + u * dy, (w0 * Math.cosh(r0)) / Math.cosh(RHO * s + r0)] as const;
    },
  };
}
