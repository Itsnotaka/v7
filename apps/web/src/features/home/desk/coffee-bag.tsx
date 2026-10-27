"use client";

import { useRef, useState } from "react";

type Props = {
  /** Lines written on the bag in marker, one per shake. */
  notes: readonly string[];
  brand: string;
  role: string;
  tasting: string;
  origin: string;
};

const shake: Keyframe[] = [
  { rotate: "0deg", translate: "0 0" },
  { rotate: "-5deg", translate: "-3px 1px" },
  { rotate: "4deg", translate: "3px -1px" },
  { rotate: "-3deg", translate: "-2px 0" },
  { rotate: "1.5deg", translate: "1px 0" },
  { rotate: "0deg", translate: "0 0" },
];

/**
 * A bag of beans with a printed label. Shaking it turns up the next note.
 * The bag is artwork; a plain button laid over it does the shaking, so its name stays short.
 */
export function CoffeeBag(props: Props) {
  const [index, setIndex] = useState(0);
  const body = useRef<HTMLSpanElement>(null);
  const note = props.notes[index % props.notes.length];

  function next() {
    setIndex((value) => value + 1);

    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    body.current?.animate(shake, {
      duration: 520,
      easing: "cubic-bezier(0.36, 0.07, 0.19, 0.97)",
    });
  }

  return (
    <div>
      <div className="desk-object desk-bag">
        <span ref={body} aria-hidden className="desk-bag-body">
          <span className="desk-bag-seal" />
          <span className="desk-bag-zip" />
          <span className="desk-bag-valve" />
          <span className="desk-hand desk-bag-note">{note}</span>
          <span className="desk-bag-label">
            <span className="desk-bag-brand">{props.brand}</span>
            <span>{props.role}</span>
            <span className="desk-bag-rule" />
            <span>Tasting notes</span>
            <span>{props.tasting}</span>
            <span className="desk-bag-rule" />
            <span>{props.origin}</span>
          </span>
        </span>
        <button
          type="button"
          onClick={next}
          aria-label="Shake the coffee bag"
          className="desk-bag-shake"
        />
      </div>
      <p aria-live="polite" className="sr-only">
        {note}
      </p>
    </div>
  );
}
