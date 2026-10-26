import { notFound } from "next/navigation";
import { Suspense } from "react";

import { PanelBar, PanelBody, PanelSkeleton } from "~/app/v4/_components/panel";
import { WritingSheet } from "~/app/v4/_components/sheets";
import { getWritingEntry } from "~/app/v4/_lib/entries";
import { getWritingPosts } from "~/lib/content";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getWritingPosts().map((post) => ({ slug: post.slug }));
}

async function WritingPanel({ params }: Props) {
  const entry = getWritingEntry((await params).slug);

  if (!entry) notFound();

  const { item, ...bar } = entry;

  return (
    <>
      <PanelBar {...bar} />
      <PanelBody>
        <WritingSheet slug={item.slug} />
      </PanelBody>
    </>
  );
}

export default function Page({ params }: Props) {
  return (
    <Suspense fallback={<PanelSkeleton />}>
      <WritingPanel params={params} />
    </Suspense>
  );
}
