import type { Metadata } from "next";

import { notFound } from "next/navigation";
import { Suspense } from "react";

import { PhotoDetail } from "~/app/v3/_components/photo-detail";
import { getPhoto } from "~/lib/photos";

type Props = { params: Promise<{ id: string }> };

export const metadata: Metadata = { title: "Photo" };

async function PhotoView({ params }: Props) {
  const { id } = await params;
  const photo = await getPhoto(id);

  if (!photo) notFound();

  return <PhotoDetail photo={photo} />;
}

/** Photo ids come from Cloudinary at runtime, so params are read inside Suspense. */
export default function Page({ params }: Props) {
  return (
    <Suspense fallback={<div aria-hidden className="aspect-[4/3] rounded-2xl bg-v3-fill" />}>
      <PhotoView params={params} />
    </Suspense>
  );
}
