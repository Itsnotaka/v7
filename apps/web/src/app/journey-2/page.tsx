import type { Metadata } from "next";

import { ChapterArt } from "~/features/chapters/chapter-art";
import { ChapterStage } from "~/features/chapters/chapter-stage";
import { getChapters } from "~/features/chapters/chapters";
import { getPhotos } from "~/lib/photos";
export const metadata: Metadata = {
  title: "Chapters",
  description: "Daniel's life in chapters: the toys he was handed, and what he made with them.",
};

export default async function ChaptersPage() {
  const photos = (await getPhotos()).map((photo) => photo.thumbnail);

  return (
    <ChapterStage
      chapters={getChapters().map((chapter, index) => ({
        slug: chapter.slug,
        kicker: chapter.kicker,
        name: chapter.name,
        years: chapter.years,
        title: chapter.title,
        lede: chapter.lede,
        sections: chapter.sections.length,
        draft: chapter.draft ?? false,
        now: chapter.now ?? false,
        page: index > 0,
        backdrop: <ChapterArt art={chapter.art} mode="backdrop" photos={photos} />,
        thumb: <ChapterArt art={chapter.art} mode="thumb" photos={photos} />,
      }))}
    />
  );
}
