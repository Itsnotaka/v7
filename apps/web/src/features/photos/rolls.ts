import "server-only";
import { getPhotos, type Photo } from "./cloudinary";
import { readExif, type Exif } from "./exif";

export type Print = {
  id: string;
  alt: string;
  path: string;
  width: number;
  height: number;
  date: string;
  camera: string;
  exposure: string;
};

export type Roll = { id: string; title: string; summary: string; prints: Print[] };

const calendar = new Intl.DateTimeFormat("en-US", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const scan = "Film, lab scan";

export async function getRolls() {
  const photos = await getPhotos();
  const read = await Promise.all(
    photos.map(async (photo) => {
      const exif: Exif = (await readExif(photo.publicId)) ?? {};
      return { photo, exif, taken: exif.taken ?? photo.date ?? "" };
    }),
  );
  const sorted = read.toSorted((a, b) => b.taken.localeCompare(a.taken));
  const entries = sorted.map((entry) => ({
    year: entry.taken.slice(0, 4),
    print: toPrint(entry.photo, entry.exif, entry.taken),
  }));
  const years = [...new Set(entries.map((entry) => entry.year))];

  const rolls = years.map((year) => {
    const prints = entries.filter((entry) => entry.year === year).map((entry) => entry.print);

    return {
      id: year,
      title: year,
      summary: [prints.length === 1 ? "1 frame" : `${prints.length} frames`, cameras(prints)]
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

function toPrint(photo: Photo, exif: Exif, taken: string) {
  const camera = cameraName(exif);
  const builtIn = Boolean(exif.lens && exif.model && exif.lens.startsWith(exif.model));
  const date = taken ? dated(taken, true) : "";

  return {
    id: photo.id,
    alt: photo.title ?? (date ? `Photograph, ${date}` : "Photograph"),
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
