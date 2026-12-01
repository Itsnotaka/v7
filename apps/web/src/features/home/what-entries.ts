import "server-only";
import type { Chapter, Href } from "~/lib/chapters";

import { getWorkItems } from "~/content/work";
import { getChapters } from "~/lib/chapters";

export type WhatEntry = Chapter;

export type WhatEntries = { toybox: readonly WhatEntry[]; pages: readonly WhatEntry[] };

const onTheSheet: readonly Href[] = [
  "/",
  "/work/nyte",
  "/work/comp-ai",
  "/work/firetiger",
  "/work/partykit",
];

export function getWhatEntries() {
  const chapters = getChapters();
  const listed = new Set<string>(chapters.map((chapter) => chapter.href));
  const off = chapters.filter((chapter) => !onTheSheet.includes(chapter.href));
  const unlisted = getWorkItems()
    .map((item) => ({ title: item.title, href: `/work/${item.slug}` satisfies Href }))
    .filter((entry) => !listed.has(entry.href) && !onTheSheet.includes(entry.href));

  return {
    toybox: [...off.filter((chapter) => isWork(chapter.href)), ...unlisted],
    pages: off.filter((chapter) => !isWork(chapter.href)),
  } satisfies WhatEntries;
}

function isWork(href: Href) {
  return href.startsWith("/work/");
}
