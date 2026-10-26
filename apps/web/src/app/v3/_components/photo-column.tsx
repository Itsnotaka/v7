"use client";

import { useState } from "react";

import type { Photo } from "~/lib/photos";
import type { Section } from "../_lib/site";

import { Column } from "./column";
import { PhotoCard } from "./photo-card";
import { TagFilter } from "./tag-filter";

export function PhotoColumn({ photos, ...section }: Section & { photos: Photo[] }) {
  const [selected, setSelected] = useState<string[]>([]);
  const tags = [...new Set(photos.flatMap((photo) => photo.tags))].sort();
  const visible = selected.length
    ? photos.filter((photo) => photo.tags.some((tag) => selected.includes(tag)))
    : photos;

  return (
    <Column
      {...section}
      actions={
        tags.length ? <TagFilter tags={tags} selected={selected} onChange={setSelected} /> : null
      }
    >
      {visible.map((photo) => (
        <PhotoCard key={photo.id} photo={photo} />
      ))}
      {photos.length ? null : <p className="text-lg text-v3-muted">Photos are on their way.</p>}
    </Column>
  );
}
