import type { Metadata } from "next";

import { Suspense } from "react";

import { getPhotos, photoUrl } from "~/lib/photos";
import { getSignatureWall } from "~/lib/signature-wall";

import { MarkHeroPrototypeHarness } from "./harness";

export const metadata: Metadata = {
  title: "Mark Hero Prototypes",
  robots: { index: false, follow: false },
};

export default async function MarkHeroPrototypePage() {
  const [signatures, photos] = await Promise.all([getSignatureWall(), getPhotos()]);
  const photoUrls = photos.slice(0, 25).map((photo) => photoUrl(photo.publicId, 240));

  return (
    <Suspense fallback={null}>
      <MarkHeroPrototypeHarness signatures={signatures} photos={photoUrls} />
    </Suspense>
  );
}
