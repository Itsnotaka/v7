import type { Metadata } from "next";

import { notFound } from "next/navigation";
import { Suspense } from "react";

import { SheetHeader } from "~/app/v4/_components/sheet-header";
import { PhotoSheet } from "~/app/v4/_components/sheets";
import { getPhotoEntry } from "~/app/v4/_lib/entries";

type Props = { params: Promise<{ id: string }> };

export const metadata: Metadata = { title: "Exposure" };

async function PhotoPage({ params }: Props) {
  const entry = await getPhotoEntry((await params).id);

  if (!entry) notFound();

  return (
    <>
      <SheetHeader
        code={entry.code}
        tone={entry.tone}
        title={entry.title}
        position={entry.position}
        prev={entry.prev}
        next={entry.next}
      />
      <PhotoSheet photo={entry.item} />
    </>
  );
}

/** Photo ids come from Cloudinary at runtime, so params are read inside Suspense. */
export default function Page({ params }: Props) {
  return (
    <Suspense fallback={<div aria-hidden className="m-8 aspect-[4/3] rounded-[3px] bg-v4-raise" />}>
      <PhotoPage params={params} />
    </Suspense>
  );
}
