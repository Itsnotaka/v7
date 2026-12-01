"use client";

import type { ReactNode } from "react";

import { Corrosion } from "~/components/corrosion";

/**
 * A torn scrap of the sheet left on the stage: a small box of paper the blue floods entirely
 * except a ragged margin around its contents. Until the ink draws, and wherever WebGL 2 is
 * missing, it is the plain paper box, the same card the sheet's tile was.
 */
export function Scrap(props: { children: ReactNode }) {
  return (
    <div className="relative isolate flex items-center justify-center bg-journey-paper px-16 py-12 text-journey-text">
      <div data-scrap-spare="" className="relative z-10 flex items-center justify-center">
        {props.children}
      </div>
      <Corrosion progress={1} spare="[data-scrap-spare]" className="text-journey-blue" />
    </div>
  );
}
