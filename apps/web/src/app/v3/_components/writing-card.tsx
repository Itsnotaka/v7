import type { WritingMeta } from "@workspace/data/writing";

import Link from "next/link";

import { formatDate } from "../_lib/format";

export function WritingCard({ post }: { post: WritingMeta }) {
  return (
    <Link
      href={`/v3/writing/${post.slug}`}
      className="group block rounded-3xl bg-v3-surface p-6 shadow-[0_1px_2px_rgb(0_0_0/4%)] ring-1 ring-v3-line outline-none transition-[box-shadow,scale] duration-200 hover:shadow-md focus-visible:ring-2 focus-visible:ring-ui-accent active:scale-[0.99]"
    >
      <time dateTime={post.date} className="text-base text-v3-muted">
        {formatDate(post.date)}
      </time>
      <h3 className="mt-3 text-xl/7 font-medium text-pretty text-v3-fg">{post.title}</h3>
      <p className="mt-2 line-clamp-3 text-lg/[1.6] text-pretty text-v3-ink">{post.excerpt}</p>
    </Link>
  );
}
