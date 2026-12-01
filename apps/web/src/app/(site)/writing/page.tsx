import type { Metadata } from "next";

import { ChapterEnd, ChapterPage, Masthead } from "~/components/chapter";
import { Paper } from "~/components/ui/paper";
import { PostList } from "~/features/writing/post-list";
import { getWriting } from "~/features/writing/posts";
import { markdownUrl } from "~/lib/llms";

export const metadata: Metadata = {
  title: "Writing",
  alternates: { types: { "text/markdown": markdownUrl(["writing"]) } },
};

export default function Page() {
  const writing = getWriting();

  return (
    <ChapterPage
      className="pb-24"
      masthead={
        <Masthead
          size="chapter"
          title={writing.title}
          lede="Writing is how I think out loud. Notes on design engineering, interaction, and the things I notice while building."
        />
      }
    >
      <Paper inset="column">
        <PostList posts={writing.posts} />
        <ChapterEnd href="/writing" className="mt-28 px-1 sm:px-0" />
      </Paper>
    </ChapterPage>
  );
}
