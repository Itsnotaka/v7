import { Suspense } from "react";

import { Section } from "~/components/page-shell";
import { getPhotos, photoUrl } from "~/lib/photos";

import { PhotosPage } from "./_components/photos";

async function Gallery() {
  const photos = (await getPhotos()).slice(0, 30).map((photo) => ({
    thumbnail: photoUrl(photo.publicId, 400),
    full: photoUrl(photo.publicId, 1600),
  }));

  return <PhotosPage photos={photos} />;
}

export default function Page() {
  return (
    <>
      <Section className="relative mt-8">
        <div className="col-span-8 tablet:col-span-5">
          <p className="text-2xl/[1.5] tracking-wide text-balance first-letter:pr-1 first-letter:[-webkit-initial-letter:2] first-letter:[initial-letter:2]">
            Photos is my way of showing others the way I see the world. Each frame is a fragment of
            time I wanted to hold onto — moments that made me stop, look closer, and feel something.
            Shot on both film and digital, these are the pieces of life that stay with me.
          </p>
        </div>
      </Section>

      <Suspense fallback={null}>
        <Gallery />
      </Suspense>
    </>
  );
}
