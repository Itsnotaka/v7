import Link from "next/link";
import { ViewTransition } from "react";

import type { getWriting } from "./posts";

import { shortDate } from "./posts";

type Post = ReturnType<typeof getWriting>["posts"][number];

/**
 * The Writing index on its sheet: one ruled row per post, newest first, each with the number the
 * contents gives it, its title, excerpt and tags, and its date in the right margin (under the
 * tags on a phone). The title is the link and covers the row, and it shares its view
 * transition name with the post's masthead title.
 */
export function PostList(props: { posts: readonly Post[] }) {
  return (
    <ol className="mx-auto flex w-full max-w-195 flex-col font-journey-sans text-journey-text">
      {props.posts.map((post) => (
        <li
          key={post.slug}
          className="relative flex items-baseline gap-4 border-t border-journey-text/10 py-6 last:border-b min-[840px]:gap-6"
        >
          <span className="w-8 shrink-0 text-[15px]/5 font-medium tabular-nums min-[840px]:w-10">
            {post.number}
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <ViewTransition name={titleName(post.slug)} share="title" default="none">
              <h2 className="text-xl/[26px] font-medium tracking-[-0.02em] text-balance min-[840px]:text-2xl/[30px]">
                <Link
                  href={post.href}
                  className="after:absolute after:inset-0 hover:text-journey-blue focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-journey-blue"
                >
                  {post.title}
                </Link>
              </h2>
            </ViewTransition>
            <p className="text-base/[26px] text-pretty text-journey-text/80">{post.excerpt}</p>
            <p className="text-xs/4 tracking-[0.06em] text-journey-muted">
              <time
                dateTime={post.date}
                className="tracking-normal tabular-nums min-[840px]:hidden"
              >
                {shortDate(post.date)} ·{" "}
              </time>
              {post.tags.join(" · ")}
            </p>
          </div>
          <time
            dateTime={post.date}
            className="hidden w-27 shrink-0 text-right text-sm/5 text-journey-muted tabular-nums min-[840px]:block"
          >
            {shortDate(post.date)}
          </time>
        </li>
      ))}
    </ol>
  );
}

/** The view transition name a post's title carries on the index and in its masthead. */
export function titleName(slug: string) {
  return `post-title-${slug}`;
}
