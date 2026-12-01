import { animate, type MotionValue } from "motion/react";
import { useEffect, useRef } from "react";

import type { Direction } from "~/lib/neighbours";

type Charges = Record<Direction, MotionValue<number>>;

type Drag = {
  id: number;
  x: number;
  y: number;
  reach: number;
  side?: Direction;
  surface?: HTMLElement;
  axis?: "x" | "y";
  charging?: Direction;
};

type Wheel = {
  last: number;
  x: number;
  y: number;
  reach: number;
  axis?: "x" | "y";
  spent: boolean;
};

const intent = 8;
const wheelRest = 180;
const flick = 2.5;
const browserEdge = 24;

export const owned =
  "input, textarea, select, video, audio, [contenteditable], [role=slider], [role=tablist], [role=listbox], [role=menu], [role=radiogroup], [role=grid], [data-pan]";

export function useChapterSwipe(props: {
  active: boolean;
  charges: Charges;
  go: (direction: Direction) => void;
}) {
  const { active, charges, go } = props;
  const wheel = useRef<Wheel | undefined>(undefined);

  useEffect(() => {
    if (!active) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let drag: Drag | undefined;
    let swallowClick = false;
    let settle: ReturnType<typeof setTimeout> | undefined;

    const begin = (id: number, x: number, y: number, side?: Direction, surface?: HTMLElement) => {
      charges.back.stop();
      charges.forward.stop();
      drag = { id, x, y, side, surface, reach: reach() };
    };

    const pull = (dx: number, span: number, side?: Direction) => {
      const direction: Direction = dx < 0 ? "forward" : "back";
      const pulled = !side || side === direction;
      const level = pulled ? Math.abs(dx) / span : 0;
      charges[direction === "forward" ? "back" : "forward"].set(0);
      charges[direction].set(level <= 1 ? level : 1 + (level - 1) * 0.2);
      return pulled ? direction : undefined;
    };

    const move = (x: number, y: number) => {
      if (!drag) return false;
      const dx = x - drag.x;

      if (!drag.axis) {
        drag.axis = axisOf(dx, y - drag.y);
        if (drag.axis === "x" && drag.surface) drag.surface.dataset.dragging = "";
      }
      if (drag.axis !== "x") return false;

      drag.charging = pull(dx, drag.reach, drag.side);
      return true;
    };

    const end = (commit: boolean) => {
      if (!drag) return;
      const { charging, axis, surface } = drag;
      drag = undefined;
      if (surface) delete surface.dataset.dragging;
      if (axis === "x" && surface) {
        swallowClick = true;
        setTimeout(() => (swallowClick = false));
      }
      if (!charging) return;

      const charge = charges[charging];
      const level = charge.get();
      const ready = level >= 1 || (level > 0.25 && charge.getVelocity() > flick);

      if (commit && ready) fire(charging);
      else release(charge);
    };

    const fire = (direction: Direction) => {
      const charge = charges[direction];
      if (reduced.matches) {
        charge.jump(1);
        go(direction);
        return;
      }
      void animate(charge, 1, { duration: 0.14, ease: "easeOut" }).then(() => go(direction));
    };

    const release = (charge: MotionValue<number>) => {
      if (reduced.matches) charge.jump(0);
      else void animate(charge, 0, { type: "spring", visualDuration: 0.22, bounce: 0 });
    };

    const settleWheel = () => {
      clearTimeout(settle);
      settle = undefined;
      release(charges.back);
      release(charges.forward);
    };

    // A trackpad swipe never says when the fingers lift, and its momentum keeps
    // scrolling after they do. So a gesture lasts until the wheel goes quiet,
    // fires at most once, and lives in a ref so the momentum that outlasts the
    // navigation can't fire a second time.
    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || event.defaultPrevented || drag) return;
      const now = performance.now();
      let gesture = wheel.current;

      if (!gesture || now - gesture.last > wheelRest) {
        gesture = { last: now, x: 0, y: 0, reach: reach(), spent: false };
        if (!swipeable(event.target)) gesture.axis = "y";
        wheel.current = gesture;
      }
      gesture.last = now;
      if (gesture.axis === "y") return;

      const unit = event.deltaMode === 1 ? 16 : 1;
      gesture.x -= event.deltaX * unit;
      gesture.y -= event.deltaY * unit;

      if (!gesture.axis) {
        gesture.axis = axisOf(gesture.x, gesture.y);
        if (gesture.axis !== "x") return;
        charges.back.stop();
        charges.forward.stop();
      }

      event.preventDefault();
      if (gesture.spent) return;

      clearTimeout(settle);
      const direction = pull(gesture.x, gesture.reach);
      if (direction && Math.abs(gesture.x) >= gesture.reach) {
        gesture.spent = true;
        settle = undefined;
        fire(direction);
      } else {
        settle = setTimeout(settleWheel, wheelRest);
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      swallowClick = false;
      if (event.pointerType === "touch" || !event.isPrimary || event.button !== 0 || drag) return;
      if (!(event.target instanceof Element)) return;
      const surface = event.target.closest<HTMLElement>("[data-edge]");
      const side = surface?.dataset.edge;
      if (!surface || (side !== "back" && side !== "forward")) return;
      begin(event.pointerId, event.clientX, event.clientY, side, surface);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.id) return;
      const capture = !drag.axis;
      if (move(event.clientX, event.clientY) && capture) {
        drag.surface?.setPointerCapture(event.pointerId);
      }
    };

    const onPointerUp = (event: PointerEvent) => {
      if (drag && event.pointerId === drag.id) end(true);
    };

    const onPointerCancel = (event: PointerEvent) => {
      if (drag && event.pointerId === drag.id) end(false);
    };

    const onClick = (event: MouseEvent) => {
      if (!swallowClick) return;
      swallowClick = false;
      event.preventDefault();
      event.stopPropagation();
    };

    const onTouchStart = (event: TouchEvent) => {
      if (drag || event.touches.length !== 1) {
        end(false);
        return;
      }
      const touch = event.touches[0];
      if (!touch || !swipeable(event.target)) return;
      if (touch.clientX < browserEdge || touch.clientX > window.innerWidth - browserEdge) return;
      begin(touch.identifier, touch.clientX, touch.clientY);
    };

    const onTouchMove = (event: TouchEvent) => {
      const touch = drag ? find(event.changedTouches, drag.id) : undefined;
      if (touch) move(touch.clientX, touch.clientY);
    };

    const onTouchEnd = (event: TouchEvent) => {
      if (drag && find(event.changedTouches, drag.id)) end(event.type === "touchend");
    };

    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerCancel);
    window.addEventListener("click", onClick, true);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchEnd, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: false });

    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerCancel);
      window.removeEventListener("click", onClick, true);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
      window.removeEventListener("wheel", onWheel);
      end(false);
      if (settle) settleWheel();
    };
  }, [active, charges, go]);
}

function reach() {
  return Math.min(160, window.innerWidth * 0.4);
}

function axisOf(dx: number, dy: number) {
  if (Math.abs(dx) < intent && Math.abs(dy) < intent) return undefined;
  return Math.abs(dx) > Math.abs(dy) * 1.2 ? "x" : "y";
}

function find(touches: TouchList, id: number) {
  for (let index = 0; index < touches.length; index++) {
    const touch = touches[index];
    if (touch?.identifier === id) return touch;
  }
  return undefined;
}

function swipeable(target: EventTarget | null) {
  if (!(target instanceof Element)) return false;
  if (target.closest(owned) || document.querySelector("dialog[open]")) return false;
  if (window.visualViewport && window.visualViewport.scale > 1.01) return false;

  for (
    let node: Element | null = target;
    node && node !== document.body;
    node = node.parentElement
  ) {
    if (node.scrollWidth <= node.clientWidth) continue;
    const overflow = getComputedStyle(node).overflowX;
    if (overflow === "auto" || overflow === "scroll") return false;
  }
  return true;
}
