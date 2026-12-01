import type { Chapter, Href } from "./chapters";

export type Direction = "back" | "forward";

export type Neighbour = {
  chapter: Chapter;
  caption: "Contents" | "Previous" | "Next";
  href: Href | `/#${string}`;
  slug: string;
  transitionTypes: string[];
};

const toSheet = ["nav-back", "ink"];

export function neighboursOf(chapters: Chapter[], href: string) {
  const here = chapters.findIndex((chapter) => chapter.href === href);
  const sheet = chapters[0];
  if (here < 0 || !sheet) return undefined;

  const sheetHref: Neighbour["href"] = href.startsWith("/work/") ? `/#${slugOf(href)}` : "/";
  const hrefOf = (chapter: Chapter) => (chapter === sheet ? sheetHref : chapter.href);
  const typesOf = (index: number) =>
    index === 0 ? toSheet : ["nav-across", index < here ? "to-prev" : "to-next"];

  const neighbour = (index: number, direction: Direction) => {
    const wrapped = chapters[index] ? index : 0;
    const chapter = chapters[wrapped] ?? sheet;
    return {
      chapter,
      caption: chapter === sheet ? "Contents" : direction === "back" ? "Previous" : "Next",
      href: hrefOf(chapter),
      slug: slugOf(chapter.href),
      transitionTypes: typesOf(wrapped),
    } satisfies Neighbour;
  };

  return {
    here,
    previous: neighbour(here - 1, "back"),
    next: neighbour(here + 1, "forward"),
    hrefOf,
    typesOf,
  };
}

function slugOf(href: string) {
  return href.startsWith("/work/") ? href.slice("/work/".length) : "";
}
