import type { Metadata } from "next";

import { notFound } from "next/navigation";
import { Suspense } from "react";

import { SheetHeader } from "~/app/v4/_components/sheet-header";
import { WritingSheet } from "~/app/v4/_components/sheets";
import { getWritingEntry } from "~/app/v4/_lib/entries";
import { getWritingPosts } from "~/lib/content";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getWritingPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const entry = getWritingEntry((await params).slug);

  return entry ? { title: entry.title, description: entry.item.excerpt } : {};
}

async function WritingPage({ params }: Props) {
  const entry = getWritingEntry((await params).slug);

  if (!entry) notFound();

  return (
    <>
      <SheetHeader
        code={entry.code}
        tone={entry.tone}
        title={entry.title}
        position={entry.position}
        prev={entry.prev}
        next={entry.next}
      />
      <WritingSheet slug={entry.item.slug} />
    </>
  );
}

/** Known slugs prerender fully; unknown ones get a static shell, then 404. */
export default function Page({ params }: Props) {
  return (
    <Suspense fallback={<div aria-hidden className="m-8 h-40 rounded-[3px] bg-v4-raise" />}>
      <WritingPage params={params} />
    </Suspense>
  );
}
