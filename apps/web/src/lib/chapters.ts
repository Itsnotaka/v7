import "server-only";
import { getProject } from "~/lib/content";

export type Href =
  | "/"
  | "/photos"
  | "/writing"
  | "/about"
  | `/work/${string}`
  | `/writing/${string}`;

export type Chapter = { title: string; href: Href };

export const writingChapter = {
  title: "Writing",
  href: "/writing",
} satisfies Chapter;

export function getChapters() {
  return [
    { title: "The sheet", href: "/" },
    ...caseStudies(["nyte", "comp-ai", "firetiger", "partykit"]),
    { title: "Photographs", href: "/photos" },
    writingChapter,
    ...caseStudies(["interface-projects", "openpoke"]),
    { title: "About", href: "/about" },
  ] satisfies Chapter[];
}

function caseStudies(slugs: readonly string[]) {
  return slugs.flatMap((slug) => {
    const project = getProject(slug);
    return project ? [{ title: project.meta.title, href: `/work/${slug}` } satisfies Chapter] : [];
  });
}
