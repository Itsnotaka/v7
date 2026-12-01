import type { Metadata } from "next";

import { ChapterEnd, ChapterPage, Masthead } from "~/components/chapter";
import { cloudinaryOrigin } from "~/features/photos/exif";
import { Prints } from "~/features/photos/prints";
import { getRolls } from "~/features/photos/rolls";
import { getChapters } from "~/lib/chapters";

export const metadata: Metadata = { title: "Photographs" };

export default async function Page() {
  const chapter = getChapters().find((entry) => entry.href === "/photos");
  const title = chapter?.title ?? "Photographs";
  const { rolls, count, span } = await getRolls();

  return (
    <ChapterPage
      className="pb-24"
      masthead={
        <Masthead
          size="chapter"
          title={title}
          lede="Photos is my way of showing others the way I see the world. Each frame is a fragment of time I wanted to hold onto — moments that made me stop, look closer, and feel something. Shot on both film and digital, these are the pieces of life that stay with me."
          facts={[`${count} frames`, span].filter(Boolean).join(" · ")}
        />
      }
    >
      <Prints chapter={title} origin={cloudinaryOrigin()} rolls={rolls} />
      <ChapterEnd href="/photos" tone="stage" className="mt-32 px-6 sm:px-0" />
    </ChapterPage>
  );
}
