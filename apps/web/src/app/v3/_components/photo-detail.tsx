import type { Photo } from "~/lib/photos";

import { cn } from "cn";

import { formatDate } from "../_lib/format";

export function PhotoDetail({ photo, className }: { photo: Photo; className?: string }) {
  const meta = [formatDate(photo.date), photo.location].filter(Boolean).join(" · ");

  return (
    <figure className={cn("flex flex-col gap-8", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={photo.full}
        alt={photo.title ?? ""}
        width={photo.width}
        height={photo.height}
        className="mx-auto h-auto max-h-[72dvh] w-auto max-w-full rounded-2xl object-contain"
      />
      <figcaption className="mx-auto w-full max-w-2xl">
        <h1 className="font-hand text-4xl text-v3-fg">{photo.title ?? "Untitled"}</h1>
        {meta ? <p className="mt-2 text-lg text-v3-muted">{meta}</p> : null}
        {photo.exif.length ? (
          <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-v3-line pt-8 sm:grid-cols-3">
            {photo.exif.map((row) => (
              <div key={row.label}>
                <dt className="text-base text-v3-muted">{row.label}</dt>
                <dd className="mt-1 text-lg text-v3-fg">{row.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </figcaption>
    </figure>
  );
}
