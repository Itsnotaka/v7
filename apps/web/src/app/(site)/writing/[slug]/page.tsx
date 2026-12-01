import type { Metadata } from "next";

import { compileMDX } from "next-mdx-remote/rsc";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ChapterPage, Masthead } from "~/components/chapter";
import { Paper } from "~/components/ui/paper";
import { Article } from "~/features/writing/article";
import { postComponents } from "~/features/writing/post-components";
import { PostEnd } from "~/features/writing/post-end";
import { titleName } from "~/features/writing/post-list";
import { getPost, getWriting, longDate } from "~/features/writing/posts";
import { markdownUrl } from "~/lib/llms";

type Params = PageProps<"/writing/[slug]">["params"];

export function generateStaticParams() {
  return getWriting().posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata(props: { params: Params }) {
  const { slug } = await props.params;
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

export default function Page(props: { params: Params }) {
  return (
    <Suspense>
      <Post params={props.params} />
    </Suspense>
  );
}

async function Post(props: { params: Params }) {
  const { slug } = await props.params;
  const entry = getPost(slug);
  if (!entry) notFound();

  const { post } = entry;
  const { content } = await compileMDX({ source: entry.content, components: postComponents });

  return (
    <ChapterPage
      className="pb-24"
      masthead={
        <Masthead
          size="post"
          title={post.title}
          titleName={titleName(post.slug)}
          lede={post.excerpt}
          facts={
            <>
              <time dateTime={post.date}>{longDate(post.date)}</time>
              {` · ${[...post.tags, `${entry.minutes} min read`].join(" · ")}`}
            </>
          }
        />
      }
    >
      <Paper inset="column">
        <Article className="mt-10">{content}</Article>
        <PostEnd previous={entry.previous} next={entry.next} />
      </Paper>
    </ChapterPage>
  );
}
