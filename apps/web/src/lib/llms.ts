import "server-only";
import { getWebsiteTimeline, resume } from "@workspace/data";
import { getExperienceItem, getExperienceItems } from "@workspace/data/experiences";
import { nyte } from "@workspace/data/nyte";

import { getWritingContent, getWritingPosts } from "~/lib/content";

/**
 * The site as Markdown for agents, after fumadocs' llms integration: every page has a Markdown
 * twin at `<path>.md` (or `/index.md` for home), `/llms.txt` indexes them and `/llms-full.txt`
 * joins them. The proxy serves the twin in place of the HTML when `Accept` prefers Markdown.
 */

export const origin = "https://nameisdaniel.com";

const name = resume.preferredName ?? resume.name;

export type LlmsPage = {
  /** Route segments; `[]` is home. */
  slugs: string[];
  title: string;
  description: string;
  section: "Main" | "Work" | "Writing";
  body: () => Promise<string>;
};

function url(slugs: string[]) {
  return `/${slugs.join("/")}`;
}

/** `/about` → `/about.md`, `/` → `/index.md`. */
export function markdownUrl(slugs: string[]) {
  return `${slugs.length ? url(slugs) : "/index"}.md`;
}

function list(rows: string[]) {
  return rows.map((row) => `- ${row}`).join("\n");
}

function link(title: string, href: string, note?: string) {
  return `[${title}](${href.startsWith("/") ? origin + href : href})${note ? `: ${note}` : ""}`;
}

const home: LlmsPage = {
  slugs: [],
  title: `${name} — ${resume.title}`,
  description: resume.about,
  section: "Main",
  body: async () =>
    [
      `${name} is a graduate student in Human-Computer Interaction at NYU. Previously a design engineer, now exploring how humans and AI can work together.`,
      `## Building: ${nyte.name}`,
      `${nyte.description}\n\n${list([link("Website", nyte.url), link("Source", nyte.repo), `Install: \`${nyte.install}\``])}`,
      `## Work\n\n${list(getExperienceItems().map((item) => link(item.title, `/experiences/${item.slug}`, item.description)))}`,
      `## Writing\n\n${list(getWritingPosts().map((post) => link(post.title, `/writing/${post.slug}`, post.excerpt)))}`,
      `## Contact\n\n${list([link("Email", `mailto:${resume.email}`), ...resume.links.map((item) => link(item.name, item.url)), link("CV", resume.cvUrl)])}`,
    ].join("\n\n"),
};

const about: LlmsPage = {
  slugs: ["about"],
  title: "About",
  description: `Background, education, and timeline for ${name}.`,
  section: "Main",
  body: async () =>
    [
      resume.about,
      `## Education\n\n${list(resume.education.map((item) => `${item.institution}, ${item.degree} (${item.time})`))}`,
      `## Experience\n\n${list(resume.experience.map((item) => `${item.role}, ${item.organization} (${item.time})`))}`,
      ...getWebsiteTimeline().map(
        (group) =>
          `## ${group.title}\n\n${list(group.rows.map((row) => `${row.title} (${row.time})`))}`,
      ),
    ].join("\n\n"),
};

const writing: LlmsPage = {
  slugs: ["writing"],
  title: "Writing",
  description: "Essays and notes on design engineering, interaction, memory, and building.",
  section: "Main",
  body: async () =>
    list(
      getWritingPosts().map((post) =>
        link(post.title, markdownUrl(["writing", post.slug]), `${post.excerpt} (${post.date})`),
      ),
    ),
};

function post(slug: string): LlmsPage {
  const meta = getWritingPosts().find((item) => item.slug === slug);

  return {
    slugs: ["writing", slug],
    title: meta?.title ?? slug,
    description: meta?.excerpt ?? "",
    section: "Writing",
    body: async () => {
      const { content, meta: data } = await getWritingContent(slug);

      return `Published ${data.date}.\n\n${content.trim()}`;
    },
  };
}

function experience(slug: string): LlmsPage | undefined {
  const item = getExperienceItem(slug);

  if (!item) return undefined;

  return {
    slugs: ["experiences", slug],
    title: item.owner === item.title ? item.title : `${item.title} — ${item.owner}`,
    description: item.description,
    section: "Work",
    body: async () =>
      [
        `${item.kind} at ${item.owner}.${item.href && item.href !== "#" ? ` ${link("Visit", item.href)}` : ""}`,
        item.description,
        ...item.works.map(
          (work) =>
            `## ${work.title}\n\n${work.description}\n\n${work.body}${work.tags.length ? `\n\nTags: ${work.tags.join(", ")}` : ""}`,
        ),
      ].join("\n\n"),
  };
}

export function getLlmsPages(): LlmsPage[] {
  return [
    home,
    about,
    writing,
    ...getExperienceItems().flatMap((item) => experience(item.slug) ?? []),
    ...getWritingPosts().map((item) => post(item.slug)),
  ];
}

export function getLlmsPage(slugs: string[]): LlmsPage | undefined {
  const key = url(slugs);

  return getLlmsPages().find((page) => url(page.slugs) === key);
}

/** One page, the way fumadocs' `renderPage` does it: title, canonical URL, then the body. */
export async function renderPage(page: LlmsPage) {
  return `# ${page.title} (${origin}${url(page.slugs)})\n\n${await page.body()}\n`;
}

export function renderIndex() {
  const sections = (["Main", "Work", "Writing"] as const).map((section) => {
    const rows = getLlmsPages()
      .filter((page) => page.section === section)
      .map((page) => link(page.title, markdownUrl(page.slugs), page.description));

    return `## ${section}\n\n${list(rows)}`;
  });

  return [
    `# ${name}`,
    `> ${resume.title} in ${resume.location}. ${resume.about}`,
    `Building ${link(nyte.name, nyte.url, nyte.tagline)}.`,
    ...sections,
    `## Optional\n\n${list([link("Everything in one file", "/llms-full.txt"), link("CV", resume.cvUrl)])}`,
  ].join("\n\n");
}

export async function renderFull() {
  const pages = await Promise.all(getLlmsPages().map(renderPage));

  return pages.join("\n---\n\n");
}
