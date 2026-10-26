import { notFound } from "next/navigation";
import { Suspense } from "react";

import { PanelBar, PanelBody, PanelSkeleton } from "~/app/v4/_components/panel";
import { PhotoSheet } from "~/app/v4/_components/sheets";
import { getPhotoEntry } from "~/app/v4/_lib/entries";

type Props = { params: Promise<{ id: string }> };

async function PhotoPanel({ params }: Props) {
  const entry = await getPhotoEntry((await params).id);

  if (!entry) notFound();

  const { item, ...bar } = entry;

  return (
    <>
      <PanelBar {...bar} />
      <PanelBody>
        <PhotoSheet photo={item} />
      </PanelBody>
    </>
  );
}

/** Photo ids come from Cloudinary at runtime, so params are read inside Suspense. */
export default function Page({ params }: Props) {
  return (
    <Suspense fallback={<PanelSkeleton />}>
      <PhotoPanel params={params} />
    </Suspense>
  );
}
