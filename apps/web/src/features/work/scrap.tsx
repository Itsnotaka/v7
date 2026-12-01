"use client";

import type { ReactNode } from "react";

import { Corrosion } from "~/features/home/corrosion";

export function Scrap(props: { children: ReactNode }) {
  return (
    <div className="relative isolate flex items-center justify-center bg-paper px-16 py-12 text-type data-inked:bg-transparent">
      <div data-scrap-spare="" className="relative z-10 flex items-center justify-center">
        {props.children}
      </div>
      <Corrosion
        progress={1}
        spare="[data-scrap-spare]"
        cutout
        onDraw={(canvas) => canvas.parentElement?.setAttribute("data-inked", "")}
        className="text-paper"
      />
    </div>
  );
}
