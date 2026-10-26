import type { Metadata } from "next";

import { PageHeader } from "~/app/v3/_components/page-header";
import { WritingCard } from "~/app/v3/_components/writing-card";
import { sections } from "~/app/v3/_lib/site";
import { getWritingPosts } from "~/lib/content";

export const metadata: Metadata = {
  title: sections.writing.title,
  description: sections.writing.description,
};

export default function Page() {
  return (
    <>
      <PageHeader title={sections.writing.title} description={sections.writing.description} />
      <div className="mt-10 flex flex-col gap-6">
        {getWritingPosts().map((post) => (
          <WritingCard key={post.slug} post={post} />
        ))}
      </div>
    </>
  );
}
