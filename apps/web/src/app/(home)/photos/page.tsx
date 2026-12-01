import type { Metadata } from "next";

import { ViewTransition } from "react";

import { ChapterEnd } from "~/features/case-study/chapter-end";
import { cloudinaryOrigin } from "~/features/photos/exif";
import { Prints } from "~/features/photos/prints";
import { getRolls } from "~/features/photos/rolls";
import { getChapters, type Chapter } from "~/features/sheet/chapters";
import { Paper } from "~/features/sheet/paper";

export const metadata: Metadata = { title: "Photographs" };

export default async function Page() {
  const chapters: readonly Chapter[] = await getChapters();
  const chapter = chapters.find((entry) => entry.href === "/photos");
  const number = chapter?.number ?? "";
  const title = chapter?.title ?? "Photographs";
  const { rolls, count, span } = await getRolls(number);
  const name = number ? `${number} ${title}` : title;

  return (
    <main>
      <ViewTransition enter="page-in" exit="page-out" default="none">
        <header className="mx-auto flex max-w-225 flex-col items-start gap-4 px-6 pt-22 pb-8 text-journey-ink sm:items-center sm:gap-7 sm:pt-28 sm:pb-18 sm:text-center">
          <h1 className="sr-only">{title}</h1>
          <p className="font-chapter-mono text-xs/4 tracking-[0.04em] text-journey-ink/90 sm:text-[13px]/4">
            {[name, `${count} frames`, span].filter(Boolean).join(" · ")}
          </p>
          <p className="text-xl/6.75 font-medium tracking-[-0.015em] text-balance sm:text-[28px]/9.5 sm:tracking-[-0.02em]">
            Photos is my way of showing others the way I see the world. Each frame is a fragment of
            time I wanted to hold onto — moments that made me stop, look closer, and feel something.
            Shot on both film and digital, these are the pieces of life that stay with me.
          </p>
          <nav aria-label="Parts" className="pt-1 sm:pt-2">
            <ol className="flex flex-wrap gap-x-7 gap-y-2 sm:justify-center sm:gap-x-10">
              {rolls.map((roll) => (
                <li key={roll.id}>
                  <a
                    href={`#${roll.id}`}
                    className="flex items-baseline gap-2 text-[15px]/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-journey-ink"
                  >
                    <span className="font-medium text-journey-ink/90 tabular-nums">
                      {roll.number}
                    </span>
                    <span className="underline decoration-journey-ink/40 underline-offset-4">
                      {roll.title}
                    </span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </header>
      </ViewTransition>

      <ViewTransition enter="sheet-in" exit="sheet-out" default="none">
        <Paper>
          <Prints chapter={name} origin={cloudinaryOrigin()} rolls={rolls} />
          <ChapterEnd href="/photos" className="mt-28 px-6 sm:px-0" />
        </Paper>
      </ViewTransition>
    </main>
  );
}
