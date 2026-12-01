import type { Metadata } from "next";

import { ViewTransition } from "react";

import { ChapterEnd } from "~/features/case-study/chapter-end";
import { Paper } from "~/features/sheet/paper";
import { Masthead } from "~/features/writing/masthead";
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
    <>
      <ViewTransition enter="page-in" exit="page-out" default="none">
        <Masthead
          size="chapter"
          number={writing.number}
          title={writing.title}
          lede="Writing is how I think out loud. Notes on design engineering, interaction, and the things I notice while building."
        />
      </ViewTransition>
      <ViewTransition enter="sheet-in" exit="sheet-out" default="none">
        <main className="pb-24">
          <Paper className="px-5 pt-10 min-[840px]:px-10">
            <PostList posts={writing.posts} />
            <ChapterEnd href="/writing" className="mt-28 px-1 sm:px-0" />
          </Paper>
        </main>
      </ViewTransition>
    </>
  );
}
