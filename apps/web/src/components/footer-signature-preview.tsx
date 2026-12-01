"use client";

import { useLayoutEffect, useRef } from "react";

import { cn } from "~/lib/cn";
import {
  FOOTER_SIGNATURE_OFFSET_DEFAULT,
  FOOTER_SIGNATURE_SCALE_DEFAULT,
} from "~/lib/footer-signature";

const DRAW_MS = 1400;
const DRAW_EASE = "cubic-bezier(0.16, 1, 0.3, 1)";

/**
 * A signature painted in the current text color. The SVG is a CSS mask over a `currentColor`
 * fill, so it follows the theme, the browser caches the file, and the markup never enters the DOM.
 */
export function FooterSignaturePreview(props: {
  /** URL of the SVG, usually `footerSignatureSrc(id)`. */
  src: string;
  scale?: number;
  x?: number;
  y?: number;
  className?: string;
  animate?: number;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);

  useLayoutEffect(() => {
    const box = ref.current;

    if (!box || props.animate === undefined) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const animation = box.animate(
      [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)" }],
      { duration: DRAW_MS, easing: DRAW_EASE },
    );

    return () => {
      animation.cancel();
    };
  }, [props.animate]);

  const scale = props.scale ?? FOOTER_SIGNATURE_SCALE_DEFAULT;
  const x = props.x ?? FOOTER_SIGNATURE_OFFSET_DEFAULT;
  const y = props.y ?? FOOTER_SIGNATURE_OFFSET_DEFAULT;
  const mask = `url("${props.src}") center / contain no-repeat`;

  return (
    <span className={cn("block h-full w-full overflow-visible", props.className)}>
      <span
        ref={ref}
        aria-hidden
        className="block h-full w-full origin-center bg-current text-foreground transition-transform"
        style={{
          mask,
          WebkitMask: mask,
          transform: `translate(${x}%, ${y}%) scale(${scale})`,
        }}
      />
    </span>
  );
}
