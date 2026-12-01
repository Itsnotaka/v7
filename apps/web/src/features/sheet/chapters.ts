import "server-only";
import { getPhotoSections } from "~/features/photos/rolls";
import { getProject } from "~/features/projects/posts";
import { getWritingPosts, slugify } from "~/lib/content";

/** A link inside the site the contents can point at. */
export type Href =
  | "/"
  | "/photos"
  | `/photos#${string}`
  | "/writing"
  | "/about"
  | `/about#${string}`
  | `/experiences/${string}`
  | `/writing/${string}`;

/**
 * A part of a chapter: a work, a post, a year of photographs, a part of About. A part that lives
 * on its chapter's page has an `href` ending in `#id`, the id `sectionAnchor` puts on it.
 */
export type Section = { number: string; title: string; href: Href };

/**
 * One entry in the site's contents. `00` is the sheet itself, `01`–`08` follow the order the
 * sheet shows its work in, and About is back matter with no number. An `external` chapter
 * leaves the site, so neighbour links step over it. `running` is the chapter's running head.
 */
export type Chapter =
  | {
      external: false;
      number: string;
      title: string;
      running: string;
      href: Href;
      sections: readonly Section[];
    }
  | {
      external: true;
      number: string;
      title: string;
      running: string;
      href: string;
      sections: readonly [];
    };

/** A chapter that stays on the site, the only kind a page can be in. */
export type SiteChapter = Extract<Chapter, { external: false }>;

const caseStudies = [
  { number: "01", slug: "nyte" },
  { number: "02", slug: "comp-ai" },
  { number: "03", slug: "firetiger" },
  { number: "04", slug: "partykit" },
  { number: "07", slug: "interface-projects" },
  { number: "08", slug: "openpoke" },
] as const;

/**
 * The site as a book's contents, for chapter masthead numbers and neighbour links. A project is
 * one post with no parts; Photographs numbers its rolls, Writing its posts oldest first so a new
 * post never renumbers the others, and About names its parts.
 */
export async function getChapters() {
  const studies = caseStudies.flatMap((study) => {
    const project = getProject(study.slug);
    if (!project) return [];
    const href: Href = `/experiences/${study.slug}`;

    return [
      {
        number: study.number,
        title: project.meta.title,
        running: project.meta.kicker,
        href,
        external: false,
        sections: [],
      } satisfies Chapter,
    ];
  });

  const rolls = await getPhotoSections("05");
  const [nyte, compAi, firetiger, partykit, ...toybox] = studies;

  return [
    {
      number: "00",
      title: "The sheet",
      running: "The sheet",
      href: "/",
      external: false,
      sections: [],
    },
    ...[nyte, compAi, firetiger, partykit].flatMap((study) => (study ? [study] : [])),
    {
      number: "05",
      title: "Photographs",
      running: "Photographs",
      href: "/photos",
      external: false,
      sections: rolls satisfies Section[],
    },
    getWritingChapter(),
    ...toybox,
    {
      number: "",
      title: "About",
      running: "About",
      href: "/about",
      external: false,
      sections: ["Experience", "Education", "Shots"].map((title) => ({
        number: "",
        title,
        href: `/about#${slugify(title)}`,
      })) satisfies Section[],
    },
  ] satisfies Chapter[];
}

/**
 * Chapter 06, Writing, with its posts numbered oldest first. It reads only the posts, so the
 * Writing pages can number themselves without loading the rest of the book.
 */
export function getWritingChapter() {
  const posts = getWritingPosts()
    .toSorted((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .map((post, index) => ({
      number: `6.${index + 1}`,
      title: post.title,
      href: `/writing/${post.slug}`,
    })) satisfies Section[];

  return {
    number: "06",
    title: "Writing",
    running: "Writing",
    href: "/writing",
    external: false,
    sections: posts,
  } satisfies SiteChapter;
}
