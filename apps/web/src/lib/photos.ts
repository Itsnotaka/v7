import "server-only";
import { v2 as cloudinary } from "cloudinary";
import { getCldImageUrl } from "next-cloudinary";
import { cacheLife, cacheTag } from "next/cache";

import { env } from "~/env";

cloudinary.config({
  cloud_name: env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: env.CLOUDINARY_API_KEY,
  api_secret: env.CLOUDINARY_API_SECRET,
});

export type Photo = {
  id: string;
  publicId: string;
  title: string | null;
  date: string | null;
  location: string | null;
  tags: string[];
  width: number;
  height: number;
  thumbnail: string;
  full: string;
  exif: { label: string; value: string }[];
};

type Resource = {
  asset_id: string;
  public_id: string;
  width: number;
  height: number;
  created_at: string;
  tags?: string[];
  context?: Record<string, unknown>;
  image_metadata?: Record<string, string>;
};

export function photoUrl(publicId: string, width: number) {
  return getCldImageUrl({ src: publicId, width, quality: "auto", format: "auto" });
}

function text(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

/** Search returns context flat; the Admin API nests it under `custom`. Accept both. */
function readContext(context: Resource["context"]) {
  const custom = context?.custom;
  const source =
    typeof custom === "object" && custom !== null
      ? (custom as Record<string, unknown>)
      : (context ?? {});

  return (key: string) => text(source[key]);
}

function exifDate(value: string | undefined) {
  const match = value?.match(/^(\d{4}):(\d{2}):(\d{2})/);

  return match ? `${match[1]}-${match[2]}-${match[3]}` : null;
}

function readExif(meta: Record<string, string> = {}) {
  const make = text(meta.Make);
  const model = text(meta.Model);
  const camera =
    make && model && !model.toLowerCase().startsWith(make.toLowerCase())
      ? `${make} ${model}`
      : (model ?? make);
  const aperture = text(meta.FNumber);
  const shutter = text(meta.ExposureTime);
  const rows = [
    { label: "Camera", value: camera },
    { label: "Lens", value: text(meta.LensModel) },
    { label: "Focal length", value: text(meta.FocalLength) },
    { label: "Aperture", value: aperture && `ƒ/${aperture}` },
    { label: "Shutter", value: shutter && `${shutter}s` },
    { label: "ISO", value: text(meta.ISO) ?? text(meta.ISOSpeedRatings) },
  ];

  return rows.flatMap((row) => (row.value ? [{ label: row.label, value: row.value }] : []));
}

function toPhoto(resource: Resource): Photo {
  const context = readContext(resource.context);

  return {
    id: resource.asset_id,
    publicId: resource.public_id,
    title: context("caption") ?? context("alt") ?? context("title"),
    date: exifDate(resource.image_metadata?.DateTimeOriginal) ?? resource.created_at,
    location: context("location"),
    tags: resource.tags ?? [],
    width: resource.width,
    height: resource.height,
    thumbnail: photoUrl(resource.public_id, 800),
    full: photoUrl(resource.public_id, 2000),
    exif: readExif(resource.image_metadata),
  };
}

export async function getPhotos(): Promise<Photo[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("photos");

  try {
    const result = await cloudinary.search
      .expression("folder:v7")
      .sort_by("created_at", "desc")
      .with_field(["context", "tags", "image_metadata"])
      .max_results(60)
      .execute();

    return (result.resources as Resource[]).map(toPhoto);
  } catch (error) {
    console.error("Unable to load photos", error);
    return [];
  }
}

export async function getPhoto(id: string) {
  const photos = await getPhotos();

  return photos.find((photo) => photo.id === id) ?? null;
}
