import type { Metadata } from "next";

import { Label, Section, Text, theme } from "@v7/ui";
import { Suspense } from "react";

import { getPhotos, photoUrl } from "~/lib/photos";

export const metadata: Metadata = {
  title: "Photos",
  description: "Fragments of time worth holding onto — shot on film and digital.",
};

async function PhotoGrid() {
  const photos = (await getPhotos()).slice(0, 30);

  return (
    <div className="grid grid-cols-1 items-start gap-4 px-4 sm:grid-cols-4 sm:px-6">
      {photos.map((photo, index) => {
        const wide = index % 7 === 3;
        return (
          <a
            key={photo.publicId}
            href={photoUrl(photo.publicId, 1600)}
            target="_blank"
            rel="noreferrer"
            className={`group block overflow-hidden border ${theme.hairline} ${theme.ring} ${
              wide ? "aspect-[4/3] sm:col-span-2 sm:aspect-[8/3]" : "aspect-[4/3]"
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photo.thumbnail}
              alt=""
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
            />
          </a>
        );
      })}
    </div>
  );
}

function PhotoGridFallback() {
  return (
    <div className="grid grid-cols-1 items-start gap-4 px-4 sm:grid-cols-4 sm:px-6">
      {Array.from({ length: 8 }, (_, index) => (
        <div key={index} className={`aspect-[4/3] border bg-muted ${theme.hairline}`} />
      ))}
    </div>
  );
}

export default function Page() {
  return (
    <>
      <Section className="pt-12 sm:pt-16">
        <div className="px-4 sm:px-6">
          <Label as="h1">photos</Label>
          <Text as="p" variant="heading" className="mt-4 text-primary">
            The way I see the world — fragments of time worth holding onto, shot on film and
            digital.
          </Text>
        </div>
      </Section>
      <Section className="py-8 sm:py-10">
        <Suspense fallback={<PhotoGridFallback />}>
          <PhotoGrid />
        </Suspense>
      </Section>
    </>
  );
}
