import "server-only";
import { v2 as cloudinary } from "cloudinary";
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
  width: number;
  height: number;
};

type Resource = {
  asset_id: string;
  public_id: string;
  width: number;
  height: number;
  created_at: string;
  context?: Record<string, unknown>;
  image_metadata?: Record<string, string>;
};

function text(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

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

function toPhoto(resource: Resource) {
  const context = readContext(resource.context);

  return {
    id: resource.asset_id,
    publicId: resource.public_id,
    title: context("caption") ?? context("alt") ?? context("title"),
    date: exifDate(resource.image_metadata?.DateTimeOriginal) ?? resource.created_at,
    width: resource.width,
    height: resource.height,
  } satisfies Photo;
}

export async function getPhotos() {
  "use cache";
  cacheLife("hours");
  cacheTag("photos");

  try {
    const result = await cloudinary.search
      .expression("folder:v7")
      .sort_by("created_at", "desc")
      .with_field(["context", "image_metadata"])
      .max_results(60)
      .execute();

    return (result.resources as Resource[]).map(toPhoto);
  } catch (error) {
    console.error("Unable to load photos", error);
    return [];
  }
}
