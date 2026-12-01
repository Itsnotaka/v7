import Link from "next/link";
import { ViewTransition } from "react";

import type { getWriting } from "./posts";

import { shortDate } from "./posts";

type Post = ReturnType<typeof getWriting>["posts"][number];

export function PostList(props: { posts: readonly Post[] }) {
  return (
    <ol className="mx-auto flex w-full max-w-column flex-col text-type">
      {props.posts.map((post) => (
        <li
          key={post.slug}
          className="relative flex items-baseline gap-6 border-t border-rule py-6 last:border-b wide:gap-6"
        >
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <ViewTransition name={titleName(post.slug)} share="title" default="none">
              <h2 className="text-heading font-medium text-balance">
                <Link
                  href={post.href}
                  prefetch
                  className="after:absolute after:inset-0 hover:text-stage focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-stage"
                >
                  {post.title}
                </Link>
              </h2>
            </ViewTransition>
            <p className="text-ui text-pretty text-type/80">{post.excerpt}</p>
            <p className="font-mono text-kicker text-type-muted">
              <time dateTime={post.date} className="tabular-nums wide:hidden">
                {shortDate(post.date)} ·{" "}
              </time>
              {post.tags.join(" · ")}
            </p>
          </div>
          <time
            dateTime={post.date}
            className="hidden w-27 shrink-0 text-right text-caption text-type-muted tabular-nums wide:block"
          >
            {shortDate(post.date)}
          </time>
        </li>
      ))}
    </ol>
  );
}

export function titleName(slug: string) {
  return `post-title-${slug}`;
}
