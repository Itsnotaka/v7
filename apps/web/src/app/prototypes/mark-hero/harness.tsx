"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

import type { Signature } from "~/lib/signature-wall";

import { VariantCroppedPoster } from "./variant-cropped-poster";
import { VariantDarkroomTray } from "./variant-darkroom-tray";
import { VariantPaperCobalt } from "./variant-paper-cobalt";

const VARIANTS = [
  { id: "paper-ink", name: "Paper Ink" },
  { id: "cropped-poster", name: "Cropped Poster" },
  { id: "darkroom-tray", name: "Darkroom Tray" },
] as const;

export function MarkHeroPrototypeHarness(props: { signatures: Signature[]; photos: string[] }) {
  const searchParams = useSearchParams();
  const parsed = (Number.parseInt(searchParams.get("v") ?? "", 10) || 1) - 1;
  const initial = parsed >= 0 && parsed < VARIANTS.length ? parsed : 0;

  const [current, setCurrent] = useState(initial);
  const [mountKey, setMountKey] = useState(0);
  const [ready, setReady] = useState(false);

  const pickerRef = useRef<HTMLElement>(null);
  const highlightRef = useRef<HTMLSpanElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const moveHighlight = useCallback((index: number) => {
    const el = itemRefs.current[index];
    const highlight = highlightRef.current;
    if (!el || !highlight) return;
    highlight.style.width = `${el.offsetWidth}px`;
    highlight.style.transform = `translateX(${el.offsetLeft}px)`;
  }, []);

  const selectVariant = useCallback((index: number) => {
    if (index < 0 || index >= VARIANTS.length) return;
    setCurrent(index);
    setMountKey((k) => k + 1);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("v", String(index + 1));
      window.history.replaceState(null, "", url);
    }
  }, []);

  const replay = useCallback(() => {
    setMountKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      moveHighlight(initial);
      raf2 = requestAnimationFrame(() => {
        setReady(true);
      });
    });

    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [moveHighlight, initial]);

  useLayoutEffect(() => {
    moveHighlight(current);
  }, [current, moveHighlight]);

  useEffect(() => {
    const onResize = () => moveHighlight(current);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [current, moveHighlight]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) || target.isContentEditable)
      ) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const num = Number.parseInt(e.key, 10);
      if (num >= 1 && num <= VARIANTS.length) {
        selectVariant(num - 1);
      } else if (e.key === "ArrowRight") {
        selectVariant((current + 1) % VARIANTS.length);
      } else if (e.key === "ArrowLeft") {
        selectVariant((current - 1 + VARIANTS.length) % VARIANTS.length);
      } else if (e.key === "r" || e.key === "R") {
        replay();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [current, replay, selectVariant]);

  return (
    <>
      <div key={`${VARIANTS[current]?.id}-${mountKey}`}>
        {current === 0 ? <VariantPaperCobalt signatures={props.signatures} /> : null}
        {current === 1 ? (
          <VariantCroppedPoster signatures={props.signatures} photos={props.photos} />
        ) : null}
        {current === 2 ? <VariantDarkroomTray signatures={props.signatures} /> : null}
      </div>

      <nav
        ref={pickerRef}
        className="proto-picker"
        data-position="top"
        data-ready={ready ? "" : undefined}
        aria-label="Prototype variants"
      >
        <span ref={highlightRef} className="proto-picker-highlight" aria-hidden="true" />
        {VARIANTS.map((variant, index) => {
          const active = index === current;
          return (
            <button
              key={variant.id}
              ref={(node) => {
                itemRefs.current[index] = node;
              }}
              type="button"
              className="proto-picker-item"
              data-active={active ? "" : undefined}
              aria-current={active ? "true" : undefined}
              onClick={() => selectVariant(index)}
            >
              {variant.name}
            </button>
          );
        })}
        <span className="proto-picker-divider" aria-hidden="true" />
        <button
          type="button"
          className="proto-picker-item proto-picker-replay"
          aria-label="Replay animation (R)"
          onClick={replay}
        >
          ↻
        </button>
      </nav>
    </>
  );
}
