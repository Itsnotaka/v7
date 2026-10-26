"use client";

import { Children, useRef, useState, type ReactNode } from "react";

export function MediaCarousel({ label, children }: { label: string; children: ReactNode }) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const slides = Children.toArray(children);

  if (!slides.length) return null;

  const show = (position: number) => {
    const node = track.current;

    if (!node) return;

    node.scrollTo({
      left: position * node.clientWidth,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  };

  return (
    <div role="region" aria-roledescription="carousel" aria-label={label}>
      <div
        ref={track}
        onScroll={(event) => {
          const node = event.currentTarget;
          setIndex(Math.round(node.scrollLeft / node.clientWidth));
        }}
        className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none]"
      >
        {slides.map((slide, position) => (
          <div
            key={position}
            role="group"
            aria-roledescription="slide"
            aria-label={`${position + 1} of ${slides.length}`}
            className="w-full shrink-0 snap-center"
          >
            {slide}
          </div>
        ))}
      </div>

      {slides.length > 1 ? (
        <div className="mt-3 flex justify-center">
          {slides.map((_, position) => (
            <button
              key={position}
              type="button"
              aria-label={`Show slide ${position + 1}`}
              aria-current={position === index || undefined}
              onClick={() => show(position)}
              className="group grid size-6 place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ui-accent"
            >
              <span className="size-2 rounded-full bg-v3-subtle transition-colors group-hover:bg-v3-muted group-aria-current:bg-v3-fg" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
