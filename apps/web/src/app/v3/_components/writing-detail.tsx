import { compileMDX } from "next-mdx-remote/rsc";

import { components } from "~/components/mdx-components";
import { getWritingContent } from "~/lib/content";
import { cn } from "cn";

import { formatDate } from "../_lib/format";

/** Scales the shared MDX components up to the board's reading size. The title is already in the header. */
const prose =
  "[&>h1]:hidden [&_blockquote]:text-lg/[1.7] [&_h2]:mt-12 [&_h2]:text-xl [&_h3]:text-lg [&_li]:text-lg/[1.7] [&_li]:text-v3-ink [&_p]:text-lg/[1.7] [&_p]:text-v3-ink";

export async function WritingDetail({ slug, className }: { slug: string; className?: string }) {
  const { content, meta } = await getWritingContent(slug);
  const { content: body } = await compileMDX({ source: content, components });

  return (
    <article className={cn("mx-auto w-full max-w-2xl", className)}>
      <header className="border-b border-v3-line pb-10">
        <time dateTime={meta.date} className="text-lg text-v3-muted">
          {formatDate(meta.date)}
        </time>
        <h1 className="mt-3 text-3xl/tight font-semibold text-balance text-v3-fg">{meta.title}</h1>
        <p className="mt-4 text-xl/[1.6] text-pretty text-v3-ink">{meta.excerpt}</p>
      </header>
      <div className={cn("mt-10", prose)}>{body}</div>
    </article>
  );
}
