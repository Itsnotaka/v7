import type { Metadata } from "next";

import { Suspense } from "react";

import { PageHeader } from "~/app/v3/_components/page-header";
import { PhotoCard } from "~/app/v3/_components/photo-card";
import { getPhotos } from "~/lib/photos";
import { sections } from "~/app/v3/_lib/site";

export const metadata: Metadata = {
  title: sections.photos.title,
  description: sections.photos.description,
};

async function Grid() {
  const photos = await getPhotos();

  if (!photos.length) return <p className="mt-10 text-lg text-v3-muted">Photos are on their way.</p>;

  return (
    <div className="mt-10 columns-1 gap-6 sm:columns-2 [&>*]:mb-6 [&>*]:break-inside-avoid">
      {photos.map((photo) => (
        <PhotoCard key={photo.id} photo={photo} />
      ))}
    </div>
  );
}

export default function Page() {
  return (
    <>
      <PageHeader title={sections.photos.title} description={sections.photos.description} />
      <Suspense fallback={null}>
        <Grid />
      </Suspense>
    </>
  );
}
