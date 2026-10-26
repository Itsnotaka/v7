import { notFound } from "next/navigation";
import { Suspense } from "react";

import { DetailDialog } from "~/app/v3/_components/detail-dialog";
import { WritingDetail } from "~/app/v3/_components/writing-detail";
import { getWritingPosts } from "~/lib/content";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getWritingPosts().map((post) => ({ slug: post.slug }));
}

async function WritingModal({ params }: Props) {
  const { slug } = await params;
  const post = getWritingPosts().find((entry) => entry.slug === slug);

  if (!post) notFound();

  return (
    <DetailDialog title={post.title} href={`/v3/writing/${post.slug}`}>
      <WritingDetail slug={post.slug} className="px-6 py-12 md:py-16" />
    </DetailDialog>
  );
}

export default function Page({ params }: Props) {
  return (
    <Suspense fallback={null}>
      <WritingModal params={params} />
    </Suspense>
  );
}
