import type { Metadata } from "next";

import { compileMDX } from "next-mdx-remote/rsc";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";

import { Paper } from "~/features/sheet/paper";
import { interItalic } from "~/features/writing/italic";
import { Masthead } from "~/features/writing/masthead";
import { postComponents } from "~/features/writing/post-components";
import { PostEnd } from "~/features/writing/post-end";
import { titleName } from "~/features/writing/post-list";
import { getPost, getWriting, longDate } from "~/features/writing/posts";
import { cn } from "~/lib/cn";
import { markdownUrl } from "~/lib/llms";

export function generateStaticParams() {
  return getWriting().posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: PageProps<"/writing/[slug]">) {
  const { slug } = await params;
  const post = getWriting().posts.find((entry) => entry.slug === slug);

  return (
    post
      ? {
          title: post.title,
          description: post.excerpt,
          alternates: { types: { "text/markdown": markdownUrl(["writing", slug]) } },
        }
      : {}
  ) satisfies Metadata;
}

export default async function WritingPage({ params }: PageProps<"/writing/[slug]">) {
  const { slug } = await params;
  const entry = await getPost(slug);
  if (!entry) notFound();

  const { post } = entry;
  const { content } = await compileMDX({ source: entry.content, components: postComponents });

  return (
    <>
      <ViewTransition enter="page-in" exit="page-out" default="none">
        <Masthead
          size="post"
          number={post.number}
          title={post.title}
          titleName={titleName(post.slug)}
          lede={post.excerpt}
          facts={
            <>
              <time dateTime={post.date}>{longDate(post.date)}</time>
              {post.tags.length > 0 ? (
                <>
                  {" · "}
                  <span className="tracking-[0.06em]">{post.tags.join(" · ")}</span>
                </>
              ) : null}
              {` · ${entry.minutes} min read`}
            </>
          }
        />
      </ViewTransition>
      <ViewTransition enter="sheet-in" exit="sheet-out" default="none">
        <main className={cn(interItalic.variable, "pb-24")}>
          <Paper className="px-5 pt-20 min-[840px]:px-10">
            <article className="mx-auto flex w-full max-w-155 flex-col gap-5.5 text-[17px]/7 text-journey-text">
              {content}
            </article>
            <PostEnd chapter={entry.chapter} previous={entry.previous} next={entry.next} />
          </Paper>
        </main>
      </ViewTransition>
    </>
  );
}
