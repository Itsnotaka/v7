import type { Metadata } from "next";

import Link from "next/link";

import { PageSection, Section } from "~/components/page-shell";
import { getWritingPosts } from "~/lib/content";
import { markdownUrl } from "~/lib/llms";

export const metadata: Metadata = {
  title: "Writing",
  alternates: { types: { "text/markdown": markdownUrl(["writing"]) } },
};

function WritingCard({
  post,
}: {
  post: { slug: string; title: string; date: string; excerpt: string; tags: string[] };
}) {
  return (
    <Link
      href={`/writing/${post.slug}`}
      className="group flex flex-col gap-1.5 border-b border-border/50 py-5 last:border-b-0"
    >
      <p className="text-2xs tracking-widest text-muted-foreground">
        {post.date}
        {post.tags.length > 0 && <span className="text-border"> — </span>}
        {post.tags.join(", ")}
      </p>
      <h3 className="text-lg font-medium tracking-tight text-foreground transition-colors group-hover:text-foreground/70">
        {post.title}
      </h3>
      <p className="line-clamp-2 text-sm/5 text-foreground/50">{post.excerpt}</p>
    </Link>
  );
}

export default function Page() {
  const posts = getWritingPosts();

  return (
    <>
      <Section className="relative mt-8">
        <div className="col-span-8 tablet:col-span-5">
          <p className="text-2xl/[1.5] tracking-wide text-balance first-letter:pr-1 first-letter:[-webkit-initial-letter:2] first-letter:[initial-letter:2]">
            Writing is how I think out loud. Notes on design engineering, interaction, and the
            things I notice while building.
          </p>
        </div>
      </Section>
      <PageSection>
        <div className="col-span-8 flex flex-col">
          <div className="flex flex-col">
            {posts.map((post) => (
              <WritingCard key={post.slug} post={post} />
            ))}
          </div>
        </div>
      </PageSection>
    </>
  );
}
