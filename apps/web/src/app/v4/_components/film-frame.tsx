import Link from "next/link";

import type { Photo } from "~/lib/photos";

import { formatDate } from "~/app/v3/_lib/format";

import { photoCode } from "../_lib/deck";

/** A frame cut from a negative strip, with edge markings in place of a caption card. */
export function FilmFrame({ photo, position }: { photo: Photo; position: number }) {
  const [prefix, number] = photoCode(position);
  const date = formatDate(photo.date);

  return (
    <Link
      href={`/v4/photo/${photo.id}`}
      data-strip
      className="group/film block rounded-[3px] bg-v4-film ring-1 ring-black/40 outline-none transition-transform duration-150 ease-out hover:translate-x-1 focus-visible:translate-x-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-v4-violet"
    >
      <span aria-hidden className="v4-sprockets block h-3" />
      <span className="block px-3">
        {/* Cloudinary already sizes and encodes these, so a plain img skips a second optimizer pass. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photo.thumbnail}
          alt={photo.title ?? ""}
          width={photo.width}
          height={photo.height}
          loading="lazy"
          decoding="async"
          className="block h-auto w-full rounded-[2px] saturate-[0.85] transition-[filter] duration-300 group-hover/film:saturate-100 group-data-[density=compact]/deck:aspect-[3/1] group-data-[density=compact]/deck:object-cover"
        />
      </span>
      <span className="flex items-center justify-between gap-3 px-3 pt-1.5 font-v4-mono text-[10px] tracking-[0.14em] text-v4-lime uppercase">
        <span className="shrink-0">
          {prefix} {number}
          {date ? ` ▸ ${date}` : null}
        </span>
        <span className="truncate text-v4-lime/65">{photo.location ?? photo.title}</span>
      </span>
      <span aria-hidden className="v4-sprockets block h-3" />
    </Link>
  );
}
