import "server-only";
import { slugify } from "~/lib/content";
import { getPhotos, type Photo } from "~/lib/photos";

import { readExif, type Exif } from "./exif";

/**
 * A photograph as it lies on the sheet: its frame number, its path on Cloudinary for the image
 * loader, its size, and a caption read from the file.
 */
export type Print = {
  id: string;
  number: string;
  alt: string;
  path: string;
  width: number;
  height: number;
  date: string;
  camera: string;
  exposure: string;
};

/** A year of photographs, one part of the Photographs chapter. */
export type Roll = { id: string; number: string; title: string; summary: string; prints: Print[] };

const calendar = new Intl.DateTimeFormat("en-US", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const scan = "Film, lab scan";

/**
 * Every photograph, newest first by when its file says it was taken, numbered from 01 and
 * grouped into one part per year. `chapter` is the chapter's number, so `"05"` numbers the parts
 * 5.1, 5.2. Captions come from each original's EXIF, since the folder's search results carry
 * none.
 */
export async function getRolls(chapter: string) {
  const photos = await getPhotos();
  const read = await Promise.all(
    photos.map(async (photo) => {
      const exif: Exif = (await readExif(photo.publicId)) ?? {};
      return { photo, exif, taken: exif.taken ?? photo.date ?? "" };
    }),
  );
  const sorted = read.toSorted((a, b) => b.taken.localeCompare(a.taken));
  const width = Math.max(2, String(sorted.length).length);
  const entries = sorted.map((entry, index) => ({
    year: entry.taken.slice(0, 4),
    print: toPrint(entry.photo, entry.exif, entry.taken, String(index + 1).padStart(width, "0")),
  }));
  const years = [...new Set(entries.map((entry) => entry.year))];

  const rolls = years.map((year, index) => {
    const prints = entries.filter((entry) => entry.year === year).map((entry) => entry.print);
    const first = prints[0]?.number ?? "";
    const last = prints.at(-1)?.number ?? "";

    return {
      id: slugify(year),
      number: `${Number(chapter)}.${index + 1}`,
      title: year,
      summary: [first === last ? first : `${first}–${last}`, cameras(prints)]
        .filter(Boolean)
        .join(" · "),
      prints,
    } satisfies Roll;
  });

  const newest = sorted[0]?.taken;
  const oldest = sorted.at(-1)?.taken;
  const span =
    oldest && newest ? [...new Set([dated(oldest, false), dated(newest, false)])].join(" – ") : "";

  return { rolls, count: sorted.length, span };
}

/**
 * The parts of the Photographs chapter for the contents, one per year, newest first: for
 * `chapters.ts`, numbered 5.1, 5.2 and linking to each year.
 */
export async function getPhotoSections(chapter: string) {
  const { rolls } = await getRolls(chapter);

  return rolls.map((roll) => ({
    number: roll.number,
    title: roll.title,
    href: `/photos#${roll.id}` satisfies `/photos#${string}`,
  }));
}

function toPrint(photo: Photo, exif: Exif, taken: string, number: string) {
  const camera = cameraName(exif);
  const builtIn = Boolean(exif.lens && exif.model && exif.lens.startsWith(exif.model));
  const date = taken ? dated(taken, true) : "";

  return {
    id: photo.id,
    number,
    alt: photo.title ?? (date ? `Frame ${number}, ${date}` : `Frame ${number}`),
    path: photo.publicId.split("/").map(encodeURIComponent).join("/"),
    width: photo.width,
    height: photo.height,
    date,
    camera: [camera, exif.focal && !builtIn ? `${Math.round(exif.focal)} mm` : undefined]
      .filter(Boolean)
      .join(" · "),
    exposure: [
      exif.aperture ? `ƒ/${Number(exif.aperture.toFixed(1))}` : undefined,
      exif.exposure ? exposureTime(exif.exposure) : undefined,
      exif.iso ? `ISO ${exif.iso}` : undefined,
    ]
      .filter(Boolean)
      .join(" · "),
  } satisfies Print;
}

function dated(value: string, withDay: boolean) {
  const parts = calendar.formatToParts(new Date(value));
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((entry) => entry.type === type)?.value;

  return [withDay ? part("day") : undefined, part("month"), part("year")].filter(Boolean).join(" ");
}

function cameraName(exif: Exif) {
  const make = exif.make ?? "";
  const model = exif.model ?? "";
  if (/noritsu|frontier/i.test(`${make} ${model}`)) return scan;
  if (model === "ILCE-7CM2") return "Sony α7C II";
  if (!model || model.toLowerCase().startsWith(make.toLowerCase())) return model || make;
  if (make.toLowerCase() === "apple") return model;

  return `${make} ${model}`;
}

function exposureTime(exposure: readonly [number, number]) {
  const [numerator, denominator] = exposure;
  if (numerator === 1) return `1/${denominator}`;

  const seconds = numerator / denominator;
  const inverse = 1 / seconds;
  if (seconds < 1 && Math.abs(inverse - Math.round(inverse)) < 0.01) {
    return `1/${Math.round(inverse)}`;
  }

  return `${Number(seconds.toFixed(1))} s`;
}

function cameras(prints: readonly Print[]) {
  const counts = new Map<string, number>();
  for (const print of prints) {
    const name = print.camera.split(" · ")[0];
    if (name) counts.set(name, (counts.get(name) ?? 0) + 1);
  }

  return [...counts]
    .toSorted((a, b) => b[1] - a[1])
    .map(([name]) => (name === scan ? "film" : name))
    .join(", ");
}
