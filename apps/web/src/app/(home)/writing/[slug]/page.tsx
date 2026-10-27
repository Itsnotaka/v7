import type { Metadata } from "next";

import { compileMDX } from "next-mdx-remote/rsc";
import Link from "next/link";
import { notFound } from "next/navigation";

import { components } from "~/components/mdx-components";
import { PageBody, PageCaption, PageHeading, PageSection } from "~/components/page-shell";
import { SectionNav } from "~/components/section-nav";
import { extractHeadings, getWritingContent, getWritingPosts } from "~/lib/content";
import { markdownUrl } from "~/lib/llms";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getWritingPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getWritingPosts().find((p) => p.slug === slug);

  return post
    ? {
        title: post.title,
        description: post.excerpt,
        alternates: { types: { "text/markdown": markdownUrl(["writing", slug]) } },
      }
    : {};
}

export default async function WritingPage({ params }: Props) {
  const { slug } = await params;
  if (!getWritingPosts().some((p) => p.slug === slug)) notFound();

  const { content, meta } = await getWritingContent(slug);
  const { content: rendered } = await compileMDX({ source: content, components });
  const headings = extractHeadings(content);

  return (
    <PageSection id="top">
      <header className="animate-article-enter col-span-8 flex flex-col gap-2 pb-6 tablet:col-span-6 tablet:col-start-2">
        <PageCaption>
          {new Date(meta.date).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </PageCaption>
        <PageHeading>{meta.title}</PageHeading>
        <PageBody>{meta.excerpt}</PageBody>
      </header>

      <article
        className="animate-article-enter col-span-8 tablet:col-span-6 tablet:col-start-2"
        style={{ animationDelay: "80ms" }}
      >
        {rendered}
      </article>

      <div
        className="animate-article-enter col-span-8 mt-4 flex items-center justify-between border-t border-border pt-6 tablet:col-span-6 tablet:col-start-2"
        style={{ animationDelay: "240ms" }}
      >
        <Link href="/" className="text-sm text-foreground/80 underline underline-offset-2">
          Back home
        </Link>
        <Link href="/writing" className="text-sm text-foreground/80 underline underline-offset-2">
          All writing
        </Link>
      </div>

      {headings.length > 0 && <SectionNav items={headings} />}
    </PageSection>
  );
}
