import "server-only";
import { getWritingChapter } from "~/features/sheet/chapters";
import { getWritingContent, getWritingPosts } from "~/lib/content";

const WORDS_PER_MINUTE = 200;

/**
 * Chapter 06 as the Writing pages print it: the chapter's number and every post with the
 * number the contents gives it, `posts` newest first as the index lists them and `byNumber`
 * oldest first as the contents does.
 */
export function getWriting() {
  const chapter = getWritingChapter();
  const sections = chapter.sections;
  const posts = getWritingPosts().flatMap((post) => {
    const section = sections.find((entry) => entry.href === `/writing/${post.slug}`);
    return section ? [{ ...post, number: section.number, href: section.href }] : [];
  });

  const byNumber = sections.flatMap((section) =>
    posts.filter((post) => post.href === section.href),
  );

  return { number: chapter.number, title: chapter.title, posts, byNumber };
}

/**
 * One post with its number, its source, how long it takes to read, and its neighbours in
 * chapter 06 by number (oldest first), the order its Previous and Next links step in.
 */
export async function getPost(slug: string) {
  const { number, byNumber } = getWriting();
  const index = byNumber.findIndex((entry) => entry.slug === slug);
  const post = byNumber[index];
  if (!post) return undefined;

  const { content } = await getWritingContent(slug);
  const words = content.split(/\s+/).filter(Boolean).length;

  return {
    post,
    content,
    chapter: number,
    minutes: Math.max(1, Math.ceil(words / WORDS_PER_MINUTE)),
    previous: index > 0 ? byNumber[index - 1] : undefined,
    next: byNumber[index + 1],
  };
}

/** A post's date as the masthead prints it: September 25, 2025. */
export function longDate(date: string) {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

/** A post's date as the index prints it: Sep 25, 2025. */
export function shortDate(date: string) {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}
