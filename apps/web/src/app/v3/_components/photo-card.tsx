import Link from "next/link";

import type { Photo } from "~/lib/photos";

import { formatDate } from "../_lib/format";

export function PhotoCard({ photo }: { photo: Photo }) {
  const meta = [formatDate(photo.date), photo.location].filter(Boolean).join(" · ");

  return (
    <Link
      href={`/v3/photo/${photo.id}`}
      className="group block rounded-3xl bg-v3-surface p-3 shadow-[0_1px_2px_rgb(0_0_0/4%)] ring-1 ring-v3-line outline-none transition-[box-shadow,scale] duration-200 hover:shadow-md focus-visible:ring-2 focus-visible:ring-ui-accent active:scale-[0.99]"
    >
      {/* Cloudinary already sizes and encodes these, so a plain img skips a second optimizer pass. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={photo.thumbnail}
        alt={photo.title ?? ""}
        width={photo.width}
        height={photo.height}
        loading="lazy"
        decoding="async"
        className="h-auto w-full rounded-2xl bg-v3-fill outline-1 -outline-offset-1 outline-black/5"
      />
      <div className="flex flex-col gap-0.5 px-2 pt-4 pb-1 font-hand text-xl/6">
        {photo.title ? <p className="truncate text-v3-fg">{photo.title}</p> : null}
        {meta ? <p className="truncate text-lg text-v3-muted">{meta}</p> : null}
      </div>
    </Link>
  );
}
