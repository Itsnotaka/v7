import "server-only";
import type { WritingMeta } from "@workspace/data/writing";

import matter from "gray-matter";
import fs from "node:fs";
import path from "node:path";

const root = path.join(process.cwd(), "content/writing");

function read(slug: string) {
  const { content, data } = matter(fs.readFileSync(path.join(root, `${slug}.mdx`), "utf-8"));
  const meta: WritingMeta = {
    slug,
    title: String(data.title ?? ""),
    date: String(data.date ?? ""),
    excerpt: String(data.excerpt ?? ""),
    featured: Boolean(data.featured),
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
  };

  return { content, meta };
}

export function getWritingPosts(): WritingMeta[] {
  if (!fs.existsSync(root)) return [];

  return fs
    .readdirSync(root)
    .filter((file) => file.endsWith(".mdx"))
    .map((file) => read(file.replace(/\.mdx$/, "")).meta)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export async function getWritingContent(slug: string) {
  return read(slug);
}

/** Heading and section ids, shared by MDX headings, case-study sections, and their nav. */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function extractHeadings(content: string): { id: string; label: string }[] {
  return [...content.matchAll(/^##\s+(.+)$/gm)].map((match) => {
    const label = match[1]!.trim();
    return { id: slugify(label), label };
  });
}
