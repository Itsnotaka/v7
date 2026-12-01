"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";

import { cn } from "~/lib/cn";

const RADIUS = 120;

const SETTLED = 0.05;

type Spring = { x: number; y: number; vx: number; vy: number };

const alphabet: Record<string, string> = {
  a: "🍎",
  b: "🐝",
  c: "🐱",
  d: "🐶",
  e: "🥚",
  f: "🐸",
  g: "🍇",
  h: "🏠",
  i: "🧊",
  j: "🪼",
  k: "🪁",
  l: "🍋",
  m: "🍄",
  n: "🌙",
  o: "🐙",
  p: "🍑",
  q: "👑",
  r: "🌈",
  s: "⭐",
  t: "🌮",
  u: "☂️",
  v: "🎻",
  w: "🌊",
  x: "🎄",
  y: "🪀",
  z: "🦓",
};

/**
 * A word that opens into the sentence it summarises (stretchtext, Nelson 1967). It is a button,
 * not a link: pressing it changes only this paragraph, and the link inside leads to the page.
 * A dotted rule says the word opens in place; a solid one, on the link, says it leaves.
 */
export function Stretch(props: {
  word: string;
  href?: string;
  link?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();

  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
        className="cursor-pointer underline decoration-dotted decoration-[0.06em] underline-offset-[0.14em] after:ml-[0.08em] after:inline-block after:align-super after:text-[0.6em] after:transition-[rotate] after:duration-200 after:ease-[ease-out] after:content-['+'] focus-visible:rounded-[2px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current aria-expanded:after:rotate-45"
      >
        {props.word}
      </button>
      <span
        id={id}
        hidden={!open}
        className="text-[0.6em]/[1.5] tracking-normal text-journey-accent motion-safe:transition-[opacity,filter] motion-safe:duration-260 motion-safe:ease-[ease-out] motion-safe:starting:opacity-0 motion-safe:starting:blur-[4px]"
      >
        {" "}
        ({props.children}
        {props.href ? (
          <>
            {" "}
            <a
              href={props.href}
              className="underline decoration-[0.06em] underline-offset-[0.14em]"
            >
              {props.link}
            </a>
          </>
        ) : null}
        )
      </span>
    </>
  );
}

/**
 * Type that answers the hand, after Maeda's Reactive Books: letters shy from the pointer and
 * spring home, and keys typed outside a field float up the page as emoji, a for 🍎 to z for
 * 🦓. The loop runs only while something moves. It reads the pointer in its own scale, so it
 * works inside a zoomed card.
 */
export function ReactiveHeading(props: { text: string; className?: string }) {
  const heading = useRef<HTMLHeadingElement>(null);
  const letters = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const element = heading.current;
    if (!element || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const springs: Spring[] = letters.current.map(() => ({ x: 0, y: 0, vx: 0, vy: 0 }));
    const pointer = { x: -999, y: -999 };
    const frame = { id: 0 };

    const step = () => {
      const energy = letters.current.reduce((total, letter, index) => {
        const spring = springs[index];
        if (!letter || !spring) return total;

        const dx = letter.offsetLeft + letter.offsetWidth / 2 + spring.x - pointer.x;
        const dy = letter.offsetTop + letter.offsetHeight / 2 + spring.y - pointer.y;
        const distance = Math.max(1, Math.hypot(dx, dy));
        const push = distance < RADIUS ? (1 - distance / RADIUS) * 4 : 0;
        spring.vx = (spring.vx + (dx / distance) * push - spring.x * 0.08) * 0.8;
        spring.vy = (spring.vy + (dy / distance) * push - spring.y * 0.08) * 0.8;
        spring.x += spring.vx;
        spring.y += spring.vy;
        letter.style.translate = `${spring.x.toFixed(1)}px ${spring.y.toFixed(1)}px`;
        letter.style.rotate = `${(spring.vx * 2.4).toFixed(1)}deg`;

        return total + Math.abs(spring.x) + Math.abs(spring.y) + Math.abs(spring.vx) + push;
      }, 0);

      frame.id = energy > SETTLED ? requestAnimationFrame(step) : 0;
    };

    const wake = () => {
      if (frame.id === 0) frame.id = requestAnimationFrame(step);
    };

    const onPointer = (event: PointerEvent) => {
      const rect = element.getBoundingClientRect();
      const scale = rect.width / Math.max(1, element.offsetWidth);
      pointer.x = (event.clientX - rect.left) / scale;
      pointer.y = (event.clientY - rect.top) / scale;
      if (pointer.y > -RADIUS && pointer.y < element.offsetHeight + RADIUS) wake();
    };

    const onLeave = () => {
      pointer.x = -999;
      pointer.y = -999;
      wake();
    };

    const onKey = (event: KeyboardEvent) => {
      if (
        event.key.length !== 1 ||
        event.key === " " ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey
      )
        return;
      if (
        event.target instanceof HTMLElement &&
        event.target.closest("input, textarea, [contenteditable]")
      ) {
        return;
      }

      const letter = document.createElement("span");
      letter.textContent = alphabet[event.key.toLowerCase()] ?? "✨";
      letter.setAttribute("aria-hidden", "true");
      letter.className = "pointer-events-none fixed bottom-0 z-10 text-[9vw] leading-none";
      letter.style.left = `${10 + Math.random() * 80}vw`;
      document.body.append(letter);
      letter
        .animate(
          [
            { translate: "0 20vh", rotate: "0deg", opacity: 1 },
            {
              translate: `0 -${60 + Math.random() * 40}vh`,
              rotate: `${(Math.random() - 0.5) * 90}deg`,
              opacity: 0,
            },
          ],
          { duration: 1800, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" },
        )
        .finished.then(
          () => letter.remove(),
          () => letter.remove(),
        );
    };

    window.addEventListener("pointermove", onPointer, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("keydown", onKey);

    return () => {
      cancelAnimationFrame(frame.id);
      window.removeEventListener("pointermove", onPointer);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <h1
      ref={heading}
      aria-label={props.text}
      className={cn("relative font-semibold tracking-[-0.045em] select-none", props.className)}
    >
      {props.text.split(" ").map((word, wordIndex, words) => {
        const start = words.slice(0, wordIndex).join(" ").length + (wordIndex > 0 ? 1 : 0);

        return (
          <span key={wordIndex} aria-hidden="true">
            {wordIndex > 0 ? " " : null}
            <span className="inline-block whitespace-nowrap">
              {[...word].map((character, index) => (
                <span
                  key={index}
                  ref={(element) => {
                    letters.current[start + index] = element;
                  }}
                  className="inline-block"
                >
                  {character}
                </span>
              ))}
            </span>
          </span>
        );
      })}
    </h1>
  );
}
