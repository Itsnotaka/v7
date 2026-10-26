import { getPhotos } from "~/lib/photos";
import { getProjects } from "~/app/v3/_lib/projects";
import { getWritingPosts } from "~/lib/content";

import { around, bayMeta, pad, photoCode, projectCode, writingCode, type DeckRoute } from "./deck";

/** Everything a panel or standalone page needs to render one strip and step to its neighbors. */
export type Entry<T> = {
  item: T;
  code: string;
  tone: string;
  title: string;
  position: string;
  href: DeckRoute;
  prev: DeckRoute;
  next: DeckRoute;
};

function locate<T>(
  list: T[],
  index: number,
  toHref: (item: T) => DeckRoute,
  describe: (item: T, index: number) => { code: string; title: string },
  tone: string,
): Entry<T> | null {
  const item = list[index];

  if (!item) return null;

  const { prev, next } = around(list, index);

  return {
    item,
    tone,
    ...describe(item, index),
    position: `${pad(index + 1)} / ${pad(list.length)}`,
    href: toHref(item),
    prev: prev ? toHref(prev) : toHref(item),
    next: next ? toHref(next) : toHref(item),
  };
}

export function getProjectEntry(slug: string) {
  const list = getProjects();

  return locate(
    list,
    list.findIndex((item) => item.slug === slug),
    (item) => `/v4/project/${item.slug}`,
    (item) => ({ code: projectCode(item).join("-"), title: item.title }),
    bayMeta.projects.tone,
  );
}

export function getWritingEntry(slug: string) {
  const list = getWritingPosts();

  return locate(
    list,
    list.findIndex((post) => post.slug === slug),
    (post) => `/v4/writing/${post.slug}`,
    (post) => ({ code: writingCode(post.date).join("-"), title: post.title }),
    bayMeta.writing.tone,
  );
}

export async function getPhotoEntry(id: string) {
  const list = await getPhotos();

  return locate(
    list,
    list.findIndex((photo) => photo.id === id),
    (photo) => `/v4/photo/${photo.id}`,
    (photo, index) => ({
      code: photoCode(list.length - index).join("-"),
      title: photo.title ?? "Untitled frame",
    }),
    bayMeta.photos.tone,
  );
}
