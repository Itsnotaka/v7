import type { Metadata } from "next";

import { Suspense } from "react";

import { getPhotos, photoUrl } from "~/lib/photos";

import type { ReelPhoto } from "./stage";

import { Shatter } from "./shatter";

export const metadata: Metadata = {
  title: "Shatter test",
  robots: { index: false, follow: false },
};

const fallback: ReelPhoto[] = ["photos", "daniel", "nyte", "firetiger", "partykit"].map((name) => ({
  src: `/stage/${name}.webp`,
  width: 1440,
  height: 900,
}));

async function Reel() {
  const photos = (await getPhotos()).map((photo) => ({
    src: photoUrl(photo.publicId, 1600),
    width: photo.width,
    height: photo.height,
  }));

  return <Shatter photos={photos.length ? photos : fallback} />;
}

/** Photos slide in from the left and shatter as they cross the middle. */
export default function ShatterPage() {
  return (
    <Suspense fallback={null}>
      <Reel />
    </Suspense>
  );
}
