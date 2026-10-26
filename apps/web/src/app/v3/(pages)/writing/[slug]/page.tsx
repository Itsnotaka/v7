import type { Metadata } from "next";

import { notFound } from "next/navigation";
import { Suspense } from "react";

import { WritingDetail } from "~/app/v3/_components/writing-detail";
import { getWritingPosts } from "~/lib/content";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getWritingPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getWritingPosts().find((entry) => entry.slug === slug);

  return post ? { title: post.title, description: post.excerpt } : {};
}

async function WritingView({ params }: Props) {
  const { slug } = await params;

  if (!getWritingPosts().some((entry) => entry.slug === slug)) notFound();

  return <WritingDetail slug={slug} />;
}

/** Known slugs prerender fully; unknown ones get a static shell, then 404. */
export default function Page({ params }: Props) {
  return (
    <Suspense fallback={<div aria-hidden className="mx-auto h-40 max-w-2xl rounded-2xl bg-v3-fill" />}>
      <WritingView params={params} />
    </Suspense>
  );
}
