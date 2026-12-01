import "server-only";
import { resume } from "@workspace/data";
import { getExperienceItem, type ExperienceItem, type MockupId } from "@workspace/data/experiences";
import { nyte } from "@workspace/data/nyte";

import { shots } from "~/features/about/shots";
import { getWritingPosts } from "~/lib/content";

/**
 * What a chapter shows as its picture. Images are real; the rest are drawn: a terminal for the
 * first program, the Nyte moon at night, the essays' titles on paper.
 */
export type Art =
  | { kind: "image"; src: string; alt: string }
  | { kind: "terminal" }
  | { kind: "nyte" }
  | { kind: "letters"; titles: readonly string[] }
  | { kind: "photos" };

/**
 * One part of a chapter's page. `draft` marks words Daniel has not written yet: they render
 * with a dashed "Draft" tag so a placeholder is never mistaken for the real thing.
 */
export type Section =
  | { kind: "facts"; facts: readonly { label: string; values: readonly string[] }[] }
  | { kind: "spark"; text: string; caption?: string; draft?: boolean }
  | { kind: "work"; title: string; story: string; tags: readonly string[]; mockup: MockupId }
  | { kind: "session" }
  | { kind: "bot" }
  | { kind: "photos" }
  | { kind: "essays" }
  | { kind: "links"; links: readonly { label: string; href: string }[] };

export type Chapter = {
  slug: string;
  kicker: string;
  name: string;
  years: string;
  title: string;
  lede: string;
  draft?: boolean;
  now?: boolean;
  art: Art;
  sections: readonly Section[];
};

const name = resume.preferredName ?? resume.name;

/**
 * Daniel's life as chapters, each a gift he was handed and what he made with it. The order is
 * the story's order; the introduction is the stage itself and has no page.
 */
export function getChapters() {
  const partykit = getExperienceItem("partykit");
  const firetiger = getExperienceItem("firetiger");
  const comp = getExperienceItem("comp-ai");
  const toys = ["interface-projects", "openpoke", "honk", "open-paradigm"].flatMap((slug) => {
    const item = getExperienceItem(slug);

    return item ? [item] : [];
  });

  const chapters: Chapter[] = [
    {
      slug: "hello",
      kicker: "Introduction",
      name,
      years: "New York",
      title: `Hello Hello, I'm ${name}.`,
      lede: "Some gifts you never forget: the first Wii, the first iPad, the first program that ran. This site is made of those. Each chapter is a toy I was handed, and what I built with it.",
      draft: true,
      art: { kind: "image", src: shots[0].src, alt: shots[0].label },
      sections: [],
    },
    {
      slug: "first-program",
      kicker: "Chapter 01",
      name: "Sneaker bots",
      years: "High school",
      title: "The first program that worked",
      lede: "I nearly dropped out of high school, and learned to code through sneaker botting. It was the first time a computer did something because I told it to.",
      art: { kind: "terminal" },
      sections: [
        {
          kind: "spark",
          text: "A script I wrote checked out a pair of shoes before I could. That was the whole lesson: the machine will do what you mean, if you can say it.",
          draft: true,
        },
        { kind: "bot" },
        {
          kind: "links",
          links: [{ label: "Read “So I Resigned”", href: "/writing/so-i-resigned" }],
        },
      ],
    },
    ...(partykit
      ? [
          work(partykit, {
            slug: "partykit",
            kicker: "Chapter 02",
            title: "Rooms full of cursors",
            spark:
              "The first time a stranger's cursor moved across something I'd made, the internet felt like a room again.",
          }),
        ]
      : []),
    {
      slug: "toybox",
      kicker: "Chapter 03",
      name: "Toybox",
      years: "2019 – now",
      title: "Toys I built for myself",
      lede: "Between jobs, and during them, I build interfaces nobody asked for: an email agent, a coding workspace, a spreadsheet that thinks. They are how I find out what I believe.",
      art: toys[0]?.image
        ? { kind: "image", src: toys[0].image, alt: toys[0].title }
        : { kind: "terminal" },
      sections: [
        {
          kind: "spark",
          text: "Every toy here started as a question I couldn't answer by reading. So I built it and played with it until it answered.",
          draft: true,
        },
        ...toys.flatMap((item) => item.works.map((piece) => workSection(piece))),
      ],
    },
    ...(firetiger
      ? [
          work(firetiger, {
            slug: "firetiger",
            kicker: "Chapter 04",
            title: "Agents on call",
            spark:
              "Watching an agent read a runbook at 3 a.m. so a person didn't have to: that was the moment agents stopped being a demo to me.",
          }),
        ]
      : []),
    ...(comp
      ? [
          work(comp, {
            slug: "comp-ai",
            kicker: "Chapter 05",
            title: "The first team",
            spark:
              "Life never follows the script. I just left the company I helped shape from early days.",
            sparkIsReal: true,
          }),
        ]
      : []),
    {
      slug: "nyte",
      kicker: "Chapter 06",
      name: nyte.name,
      years: "Now",
      now: true,
      title: "Agents that keep working",
      lede: nyte.description,
      art: { kind: "nyte" },
      sections: [
        {
          kind: "facts",
          facts: [
            { label: "Clients", values: ["Desktop", "Terminal", "Web", "iOS"] },
            { label: "Chats", values: ["Kept on your machine"] },
            { label: "License", values: [nyte.license] },
            { label: "Install", values: ["nyte.sh/install"] },
          ],
        },
        {
          kind: "spark",
          text: "Every other chapter is a gift I was given. This one I'm making to give away.",
          draft: true,
        },
        { kind: "session" },
        {
          kind: "links",
          links: [
            { label: "nyte.sh", href: nyte.url },
            { label: "Source", href: nyte.repo },
          ],
        },
      ],
    },
    {
      slug: "photos",
      kicker: "Chapter 07",
      name: "Photos",
      years: "Film and digital",
      title: "Through the lens",
      lede: "Each frame is a fragment of time I wanted to hold onto: moments that made me stop, look closer, and feel something.",
      art: { kind: "photos" },
      sections: [{ kind: "photos" }],
    },
    {
      slug: "letters",
      kicker: "Chapter 08",
      name: "Letters",
      years: "Essays",
      title: "Things I wrote down",
      lede: "On memory, on endings, on leaving. Three essays, one after another, the way they were lived.",
      draft: true,
      art: { kind: "letters", titles: getWritingPosts().map((post) => post.title) },
      sections: [{ kind: "essays" }],
    },
  ];

  return chapters satisfies readonly Chapter[];
}

function work(
  item: ExperienceItem,
  story: { slug: string; kicker: string; title: string; spark: string; sparkIsReal?: boolean },
) {
  const job = resume.experience.find(
    (entry) => entry.organization === item.title || entry.organization === item.owner,
  );

  return {
    slug: story.slug,
    kicker: story.kicker,
    name: item.title,
    years: job?.time ?? item.kind,
    title: story.title,
    lede: item.description,
    art: item.image ? { kind: "image", src: item.image, alt: item.title } : { kind: "terminal" },
    sections: [
      {
        kind: "facts",
        facts: [
          { label: "Role", values: [job?.role ?? item.kind] },
          { label: "When", values: job ? [job.time] : [] },
          { label: "With", values: [item.owner] },
          {
            label: "Made with",
            values: [...new Set(item.works.flatMap((piece) => piece.tags))].slice(0, 4),
          },
        ].filter((fact) => fact.values.length > 0),
      },
      { kind: "spark", text: story.spark, draft: !story.sparkIsReal },
      ...item.works.map((piece) => workSection(piece)),
      {
        kind: "links",
        links: [
          { label: "Full case study", href: `/experiences/${item.slug}` },
          ...(item.href && item.href !== "#" ? [{ label: "Visit", href: item.href }] : []),
        ],
      },
    ],
  } satisfies Chapter;
}

function workSection(piece: ExperienceItem["works"][number]) {
  return {
    kind: "work" as const,
    title: piece.title,
    story: piece.body.replaceAll(/[[\]]/g, ""),
    tags: piece.tags,
    mockup: piece.mockup,
  } satisfies Section;
}
