import "server-only";
import { getExperienceItem, getExperienceItems } from "@workspace/data/experiences";

import type { Href } from "~/features/sheet/chapters";

import { getChapters } from "~/features/sheet/chapters";

import type { WhatEntry } from "./entry";

const onTheSheet: readonly Href[] = [
  "/",
  "/experiences/nyte",
  "/experiences/comp-ai",
  "/experiences/firetiger",
  "/experiences/partykit",
];

/**
 * The parts of the book the sheet doesn't reach, for what the sheet's peeled corner uncovers. The toybox is
 * every work chapter without a tile on the sheet, in contents order, then every work that has a
 * page but no chapter yet, unnumbered, in the order the data gives them. The pages are every other
 * chapter that stays on the site. Titles and numbers come from `getChapters()` and the experience
 * data, so a renumbered or new chapter shows up without touching this. `onTheSheet` mirrors the
 * sheet's tiles and must change with them.
 */
export async function getWhatEntries() {
  const chapters = await getChapters();
  const site = chapters.flatMap((chapter) => (chapter.external ? [] : [chapter]));
  const numbered = new Set<string>(chapters.map((chapter) => chapter.href));
  const off = site.filter((chapter) => !onTheSheet.includes(chapter.href));

  const chaptered = off
    .filter((chapter) => chapter.href.startsWith("/experiences/"))
    .map((chapter) => ({
      number: chapter.number,
      title: chapter.title,
      href: chapter.href,
      detail: detailOf(chapter.href.slice("/experiences/".length)),
    })) satisfies WhatEntry[];

  const unnumbered = getExperienceItems()
    .map((item) => ({ item, href: `/experiences/${item.slug}` satisfies Href }))
    .filter(({ href }) => !numbered.has(href) && !onTheSheet.includes(href))
    .map(({ item, href }) => ({
      number: "",
      title: item.title,
      href,
      detail: detailOf(item.slug),
    })) satisfies WhatEntry[];

  const pages = off
    .filter((chapter) => !chapter.href.startsWith("/experiences/"))
    .map((chapter) => ({
      number: chapter.number,
      title: chapter.title,
      href: chapter.href,
    })) satisfies WhatEntry[];

  return { toybox: [...chaptered, ...unnumbered], pages };
}

function detailOf(slug: string) {
  const item = getExperienceItem(slug);

  return item ? `${item.kind} · ${item.owner}` : undefined;
}
