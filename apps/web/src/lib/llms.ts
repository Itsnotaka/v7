import "server-only";
import { nyte } from "~/content/nyte";
import { resume } from "~/content/resume";
import { getWorkItems } from "~/content/work";

import { getProject, getWritingContent, getWritingPosts } from "./content";

const origin = "https://nameisdaniel.com";

type LlmsPage = {
  slugs: string[];
  title: string;
  description: string;
  section: "Main" | "Work" | "Writing";
  body: () => Promise<string>;
};

function path(slugs: string[]) {
  return `/${slugs.join("/")}`;
}

export function markdownUrl(slugs: string[]) {
  return `${slugs.length ? path(slugs) : "/index"}.md`;
}

function list(rows: string[]) {
  return rows.map((row) => `- ${row}`).join("\n");
}

function link(title: string, href: string, note?: string) {
  return `[${title}](${href.startsWith("/") ? origin + href : href})${note ? `: ${note}` : ""}`;
}

function getProjects() {
  return ["nyte", ...getWorkItems().map((item) => item.slug)].flatMap((slug) => {
    const project = getProject(slug);
    return project ? [{ slug, ...project }] : [];
  });
}

const home: LlmsPage = {
  slugs: [],
  title: `${resume.name} — ${resume.title}`,
  description: resume.about,
  section: "Main",
  body: async () =>
    [
      `${resume.name} is a graduate student in Human-Computer Interaction at NYU. Previously a design engineer, now exploring how humans and AI can work together.`,
      `## Building: ${nyte.name}`,
      `${nyte.description}\n\n${list([link("Website", nyte.url), link("Source", nyte.repo), `Install: \`${nyte.install}\``])}`,
      `## Work\n\n${list(getProjects().map((project) => link(project.meta.title, `/work/${project.slug}`, project.meta.lede)))}`,
      `## Writing\n\n${list(getWritingPosts().map((post) => link(post.title, `/writing/${post.slug}`, post.excerpt)))}`,
      `## Contact\n\n${list([link("Email", `mailto:${resume.email}`), ...resume.links.map((item) => link(item.name, item.url)), link("CV", resume.cvUrl)])}`,
    ].join("\n\n"),
};

const about: LlmsPage = {
  slugs: ["about"],
  title: "About",
  description: `Background, education, and timeline for ${resume.name}.`,
  section: "Main",
  body: async () =>
    [
      resume.about,
      `## Education\n\n${list(resume.education.map((item) => `${item.institution}, ${item.degree} (${item.time})`))}`,
      `## Experience\n\n${list(resume.experience.map((item) => `${item.role}, ${item.organization} (${item.time})`))}`,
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

export function getLlmsPages() {
  const projects = getProjects().map(
    ({ slug, meta, content }) =>
      ({
        slugs: ["work", slug],
        title: meta.title,
        description: meta.lede,
        section: "Work",
        body: async () =>
          [meta.lede, content.trim(), meta.link ? link(meta.link.label, meta.link.href) : ""]
            .filter(Boolean)
            .join("\n\n"),
      }) satisfies LlmsPage,
  );

  const posts = getWritingPosts().map(
    (post) =>
      ({
        slugs: ["writing", post.slug],
        title: post.title,
        description: post.excerpt,
        section: "Writing",
        body: async () => {
          const { content } = await getWritingContent(post.slug);
          return `Published ${post.date}.\n\n${content.trim()}`;
        },
      }) satisfies LlmsPage,
  );

  return [home, about, writing, ...projects, ...posts];
}

export function getLlmsPage(slugs: string[]) {
  return getLlmsPages().find((page) => path(page.slugs) === path(slugs));
}

export async function renderPage(page: LlmsPage) {
  return `# ${page.title} (${origin}${path(page.slugs)})\n\n${await page.body()}\n`;
}

export function renderIndex() {
  const sections = (["Main", "Work", "Writing"] as const).map((section) => {
    const rows = getLlmsPages()
      .filter((page) => page.section === section)
      .map((page) => link(page.title, markdownUrl(page.slugs), page.description));

    return `## ${section}\n\n${list(rows)}`;
  });

  return [
    `# ${resume.name}`,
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
