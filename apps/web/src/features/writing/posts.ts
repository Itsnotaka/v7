import "server-only";
import { writingChapter, type Href } from "~/lib/chapters";
import { getWritingContent, getWritingPosts } from "~/lib/content";

const WORDS_PER_MINUTE = 200;

export function getWriting() {
  const all = getWritingPosts();
  const posts = all.map((post) => ({
    ...post,
    href: `/writing/${post.slug}` satisfies Href,
  }));

  return { title: writingChapter.title, posts };
}

export function getPost(slug: string) {
  const { posts } = getWriting();
  const index = posts.findIndex((entry) => entry.slug === slug);
  const post = posts[index];
  if (!post) return undefined;

  const { content } = getWritingContent(slug);
  const words = content.split(/\s+/).filter(Boolean).length;

  return {
    post,
    content,
    minutes: Math.max(1, Math.ceil(words / WORDS_PER_MINUTE)),
    previous: posts[index + 1],
    next: index > 0 ? posts[index - 1] : undefined,
  };
}

export function longDate(date: string) {
  return format(date, "long");
}

export function shortDate(date: string) {
  return format(date, "short");
}

function format(date: string, month: "long" | "short") {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month,
    day: "numeric",
    timeZone: "UTC",
  });
}
