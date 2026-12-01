import type { ReactNode } from "react";

import { GeistMono } from "geist/font/mono";
import { GeistSerif } from "geist/font/serif/variable";
import "@nyte-ai/ui/ui.css";

/**
 * Three families on these pages and no more: Inter for sans, Geist Mono and Geist Serif for
 * the rest. Content from elsewhere (key hints, case-study mockups, essays' code) is mapped
 * onto the same three.
 */
export default function ChaptersLayout(props: { children: ReactNode }) {
  return (
    <div
      className={`${GeistMono.variable} ${GeistSerif.variable} font-chapter-sans [&_.font-serif]:font-chapter-serif [&_:is(code,kbd,pre,samp,.font-mono)]:font-chapter-mono`}
    >
      {props.children}
    </div>
  );
}
