import { notFound } from "next/navigation";
import { Suspense } from "react";

import { DetailDialog } from "~/app/v3/_components/detail-dialog";
import { PhotoDetail } from "~/app/v3/_components/photo-detail";
import { getPhoto } from "~/lib/photos";

type Props = { params: Promise<{ id: string }> };

async function PhotoModal({ params }: Props) {
  const { id } = await params;
  const photo = await getPhoto(id);

  if (!photo) notFound();

  return (
    <DetailDialog title={photo.title ?? "Photo"} href={`/v3/photo/${photo.id}`}>
      <PhotoDetail photo={photo} className="p-6 md:p-10" />
    </DetailDialog>
  );
}

/** Photo ids come from Cloudinary at runtime, so params are read inside Suspense. */
export default function Page({ params }: Props) {
  return (
    <Suspense fallback={null}>
      <PhotoModal params={params} />
    </Suspense>
  );
}
