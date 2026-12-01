import BackgroundPlayer from "next-video/background-player";
import Image from "next/image";

import type { WorkItem } from "~/content/work";

import { getMockup } from "./mockups";

export function WorkMedia(props: { item: WorkItem }) {
  const media = props.item.preview;

  if (media?.kind === "mockup") {
    return (
      <div aria-hidden="true" className="pointer-events-none flex select-none">
        <div className="w-full" style={{ aspectRatio: media.aspect ?? 16 / 10 }}>
          {getMockup(media.mockup)}
        </div>
      </div>
    );
  }

  if (media?.kind === "video") {
    return (
      <div
        className="pointer-events-none relative overflow-hidden"
        style={media.aspect ? { aspectRatio: media.aspect } : undefined}
      >
        <BackgroundPlayer
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 size-full min-h-0 [&_video]:size-full"
          src={media.src}
        />
      </div>
    );
  }

  const src = media?.kind === "image" ? media.src : props.item.image;
  if (!src) return null;

  return (
    <Image
      src={src}
      alt={(media?.kind === "image" ? media.alt : undefined) ?? props.item.title}
      width={1200}
      height={630}
      sizes="(min-width: 1264px) 1072px, 100vw"
      preload
      className="pointer-events-none h-auto w-full"
    />
  );
}
