import "server-only";
import { cacheLife, cacheTag } from "next/cache";

import { env } from "~/env";

/** What a photograph's file says about how it was taken, as far as the caption needs. */
export type Exif = {
  make?: string;
  model?: string;
  lens?: string;
  taken?: string;
  focal?: number;
  aperture?: number;
  exposure?: readonly [number, number];
  iso?: number;
};

const tags = {
  make: 0x010f,
  model: 0x0110,
  exif: 0x8769,
  exposure: 0x829a,
  aperture: 0x829d,
  iso: 0x8827,
  taken: 0x9003,
  focal: 0x920a,
  lens: 0xa434,
};

const sizes: Partial<Record<number, number>> = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1, 9: 4, 10: 8 };

/**
 * Reads the EXIF block at the head of a photograph's original on Cloudinary, which keeps the
 * file as uploaded. Only the first 64 KB are fetched, the most an EXIF segment can hold. Returns
 * nothing when the file has no EXIF or can't be read.
 */
export async function readExif(publicId: string) {
  "use cache";
  cacheLife("max");
  cacheTag("photos");

  const path = publicId.split("/").map(encodeURIComponent).join("/");
  const url = `${cloudinaryOrigin()}/${path}`;

  try {
    const response = await fetch(url, { headers: { Range: "bytes=0-65535" } });
    if (!response.ok) return null;

    return parse(new DataView(await response.arrayBuffer()));
  } catch {
    return null;
  }
}

/** Where a photograph's files live on Cloudinary: the original at `/{path}`, sizes after a transformation. */
export function cloudinaryOrigin() {
  return `https://res.cloudinary.com/${env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`;
}

function parse(view: DataView) {
  if (view.byteLength < 4 || view.getUint16(0) !== 0xffd8) return null;

  let offset = 2;
  while (offset + 4 <= view.byteLength) {
    const marker = view.getUint16(offset);
    if (marker >> 8 !== 0xff || marker === 0xffda) return null;
    const length = view.getUint16(offset + 2);
    if (marker === 0xffe1 && ascii(view, offset + 4, 4) === "Exif") return tiff(view, offset + 10);
    offset += 2 + length;
  }

  return null;
}

function tiff(view: DataView, start: number) {
  if (start + 8 > view.byteLength) return null;
  const little = view.getUint16(start) === 0x4949;
  const u16 = (at: number) => view.getUint16(start + at, little);
  const u32 = (at: number) => view.getUint32(start + at, little);
  if (u16(2) !== 42) return null;

  const directory = (at: number) => {
    const found = new Map<number, number>();
    if (start + at + 2 > view.byteLength) return found;
    const count = u16(at);
    for (let index = 0; index < count; index++) {
      const entry = at + 2 + index * 12;
      if (start + entry + 12 > view.byteLength) break;
      found.set(u16(entry), entry);
    }

    return found;
  };

  const value = (entries: Map<number, number>, tag: number) => {
    const entry = entries.get(tag);
    if (entry === undefined) return undefined;
    const type = u16(entry + 2);
    const count = u32(entry + 4);
    const size = (sizes[type] ?? 0) * count;
    const data = size <= 4 ? entry + 8 : u32(entry + 8);
    if (size === 0 || start + data + size > view.byteLength) return undefined;

    return { type, data, count };
  };

  const text = (entries: Map<number, number>, tag: number) => {
    const found = value(entries, tag);
    if (found?.type !== 2) return undefined;
    const read = ascii(view, start + found.data, found.count)
      .replace(/\0[\s\S]*$/, "")
      .trim();

    return read || undefined;
  };

  const whole = (entries: Map<number, number>, tag: number) => {
    const found = value(entries, tag);
    if (found?.type === 3) return u16(found.data);
    if (found?.type === 4) return u32(found.data);
    return undefined;
  };

  const ratio = (entries: Map<number, number>, tag: number) => {
    const found = value(entries, tag);
    if (found?.type !== 5) return undefined;
    const numerator = u32(found.data);
    const denominator = u32(found.data + 4);

    return denominator > 0 ? ([numerator, denominator] satisfies [number, number]) : undefined;
  };

  const first = directory(u32(4));
  const pointer = whole(first, tags.exif);
  const exif = pointer === undefined ? new Map<number, number>() : directory(pointer);
  const focal = ratio(exif, tags.focal);
  const aperture = ratio(exif, tags.aperture);
  const taken = text(exif, tags.taken)?.match(/^(\d{4}):(\d{2}):(\d{2}) (\d{2}:\d{2}:\d{2})/);

  return {
    make: text(first, tags.make),
    model: text(first, tags.model),
    lens: text(exif, tags.lens),
    taken: taken ? `${taken[1]}-${taken[2]}-${taken[3]}T${taken[4]}Z` : undefined,
    focal: focal && focal[0] / focal[1],
    aperture: aperture && aperture[0] / aperture[1],
    exposure: ratio(exif, tags.exposure),
    iso: whole(exif, tags.iso),
  } satisfies Exif;
}

function ascii(view: DataView, at: number, length: number) {
  let read = "";
  for (let index = 0; index < length && at + index < view.byteLength; index++) {
    read += String.fromCharCode(view.getUint8(at + index));
  }

  return read;
}
