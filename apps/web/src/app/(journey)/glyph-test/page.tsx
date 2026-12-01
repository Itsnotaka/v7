import type { Metadata } from "next";

import { Suspense } from "react";

import { getPhotos, photoUrl } from "~/lib/photos";

import { GlyphHero } from "../glyph-hero";

export const metadata: Metadata = {
  title: "Glyph test",
  robots: { index: false, follow: false },
};

async function Photographed() {
  const photos = (await getPhotos()).map((photo) => photoUrl(photo.publicId, 240));

  return <GlyphHero photos={photos} />;
}

/**
 * The Media Lab hero rebuilt on the Mark, with the glyph following the nav: the /propose pick
 * over a timed cycle. For a side-by-side test with /.
 */
export default function GlyphTestPage() {
  return (
    <Suspense fallback={<GlyphHero photos={[]} />}>
      <Photographed />
    </Suspense>
  );
}
