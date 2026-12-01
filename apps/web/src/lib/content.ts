import "server-only";
import matter from "gray-matter";
import fs from "node:fs";
import path from "node:path";

const writingRoot = path.join(process.cwd(), "src/content/writing");

const workRoot = path.join(process.cwd(), "src/content/work");

function slugsIn(root: string) {
  if (!fs.existsSync(root)) return [];

  return fs
    .readdirSync(root)
    .filter((file) => file.endsWith(".mdx"))
    .map((file) => file.replace(/\.mdx$/, ""));
}

function read(root: string, slug: string) {
  return matter(fs.readFileSync(path.join(root, `${slug}.mdx`), "utf-8"));
}

function readPost(slug: string) {
  const { content, data } = read(writingRoot, slug);
  const meta = {
    slug,
    title: String(data.title ?? ""),
    date: String(data.date ?? ""),
    excerpt: String(data.excerpt ?? ""),
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
  };

  return { content, meta };
}

export function getWritingPosts() {
  return slugsIn(writingRoot)
    .map((slug) => readPost(slug).meta)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export function getWritingContent(slug: string) {
  return readPost(slug);
}

export function getProjectSlugs() {
  return slugsIn(workRoot);
}

export function getProject(slug: string) {
  if (!getProjectSlugs().includes(slug)) return undefined;

  const { content, data } = read(workRoot, slug);
  const href = typeof data.link === "string" ? data.link : undefined;
  const meta = {
    slug,
    title: String(data.title ?? ""),
    kicker: String(data.kicker ?? ""),
    lede: String(data.lede ?? ""),
    link: href ? { href, label: String(data.linkLabel ?? href) } : undefined,
  };

  return { content, meta };
}
