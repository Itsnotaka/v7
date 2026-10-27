"use client";

import Link from "next/link";
import { useRef, type PointerEvent } from "react";

type Props = {
  slug: string;
  title: string;
  /** ISO date, for the time element. */
  date: string;
  /** The date as written on the disc in marker. */
  written: string;
  minutes: number;
};

/** Titles past this length get written smaller, the way you would when running out of room. */
const crowded = 30;

/** A burned CD-R for one essay. With a mouse, the reflection follows the cursor like a desk lamp. */
export function Disc(props: Props) {
  const glare = useRef(215);

  function aim(event: PointerEvent<HTMLAnchorElement>) {
    if (event.pointerType !== "mouse") return;

    const box = event.currentTarget.getBoundingClientRect();
    const radians = Math.atan2(
      event.clientY - box.top - box.height / 2,
      event.clientX - box.left - box.width / 2,
    );
    const target = (radians * 180) / Math.PI + 78;
    // Unwrap the angle so the reflection takes the short way round.
    const next = target + Math.round((glare.current - target) / 360) * 360;

    glare.current = next;
    event.currentTarget.style.setProperty("--desk-glare", `${next}deg`);
  }

  return (
    <Link href={`/writing/${props.slug}`} onPointerMove={aim} className="desk-object desk-disc">
      <span aria-hidden className="desk-disc-face" />
      <span aria-hidden className="desk-disc-hub" />
      <svg aria-hidden viewBox="0 0 120 120" className="desk-disc-print">
        <path
          d="M9 45h35c4 0 5-5 9-5h14c4 0 5 5 9 5h35"
          fill="none"
          stroke="currentColor"
          strokeWidth="0.35"
          opacity="0.55"
        />
        <text x="15" y="63" fill="currentColor" fontSize="7.4" fontWeight="800" letterSpacing="0.2">
          CD-R
        </text>
        <rect
          x="80"
          y="54.5"
          width="24"
          height="10"
          rx="2"
          fill="none"
          stroke="currentColor"
          strokeWidth="0.6"
        />
        <text x="92" y="61.6" fill="currentColor" fontSize="5" fontWeight="700" textAnchor="middle">
          {props.minutes} MIN
        </text>
        <path
          d="M18 87h84M22 94h76M28 101h64"
          stroke="currentColor"
          strokeWidth="0.3"
          opacity="0.4"
        />
      </svg>
      <span
        data-crowded={props.title.length > crowded ? "" : undefined}
        className="desk-hand desk-disc-title"
      >
        {props.title}
        <time dateTime={props.date} className="desk-disc-date">
          {props.written}
        </time>
      </span>
      <span aria-hidden className="desk-glare" />
      <span aria-hidden className="desk-sheen" />
    </Link>
  );
}
