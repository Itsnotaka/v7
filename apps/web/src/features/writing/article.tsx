import type { ReactNode } from "react";

import localFont from "next/font/local";

import { cn } from "~/lib/cn";

/** Inter's true italic. Only the routes that render an `Article` import this module, so no other page preloads it. */
const interItalic = localFont({
  src: "../../../public/fonts/InterVariable-Italic.woff2",
  style: "italic",
  weight: "100 900",
  variable: "--font-inter-italic",
  display: "swap",
});

export function Article(props: { className?: string; children: ReactNode }) {
  return (
    <article
      className={cn(
        interItalic.variable,
        "mx-auto flex w-full max-w-measure flex-col gap-5.5 text-body",
        props.className,
      )}
    >
      {props.children}
    </article>
  );
}
