import "server-only";
import matter from "gray-matter";
import fs from "node:fs";
import path from "node:path";

const root = path.join(process.cwd(), "content/projects");

/**
 * A project post's front matter: the masthead's title, kicker and one-line lede, and an optional
 * link out of the site, printed at the end of the post.
 */
export type ProjectMeta = {
  slug: string;
  title: string;
  kicker: string;
  lede: string;
  link: { href: string; label: string } | undefined;
};

function read(slug: string) {
  const { content, data } = matter(fs.readFileSync(path.join(root, `${slug}.mdx`), "utf-8"));
  const href = typeof data.link === "string" ? data.link : undefined;
  const meta: ProjectMeta = {
    slug,
    title: String(data.title ?? ""),
    kicker: String(data.kicker ?? ""),
    lede: String(data.lede ?? ""),
    link: href ? { href, label: String(data.linkLabel ?? href) } : undefined,
  };

  return { content, meta };
}

/** Every project with a post in `content/projects`, by slug. */
export function getProjectSlugs() {
  if (!fs.existsSync(root)) return [];

  return fs
    .readdirSync(root)
    .filter((file) => file.endsWith(".mdx"))
    .map((file) => file.replace(/\.mdx$/, ""));
}

/** A project's post: its front matter and its MDX body, or nothing when it has no post. */
export function getProject(slug: string) {
  return getProjectSlugs().includes(slug) ? read(slug) : undefined;
}
