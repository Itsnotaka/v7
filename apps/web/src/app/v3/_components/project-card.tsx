import type { ExperienceItem } from "@workspace/data/experiences";

import Link from "next/link";

import { ExperienceMedia } from "~/features/experiences/experience-media";

export function ProjectCard({ item, priority = false }: { item: ExperienceItem; priority?: boolean }) {
  return (
    <Link
      href={`/v3/project/${item.slug}`}
      className="group block overflow-hidden rounded-3xl bg-neutral-900 text-white outline-none transition-transform duration-200 ease-ui-out focus-visible:ring-2 focus-visible:ring-ui-accent focus-visible:ring-offset-2 focus-visible:ring-offset-v3-canvas active:scale-[0.99]"
    >
      <div className="aspect-[4/3] overflow-hidden bg-black">
        <ExperienceMedia
          item={item}
          sizes="(max-width: 768px) 100vw, 480px"
          priority={priority}
          className="size-full object-cover transition-transform duration-500 ease-ui-out group-hover:scale-[1.02]"
        />
      </div>
      <div className="flex flex-col gap-2 p-6">
        {item.kind === "Work" ? null : (
          <p className="text-xs font-medium tracking-wider text-white/45 uppercase">{item.kind}</p>
        )}
        <h3 className="text-xl/7 font-medium text-pretty">{item.title}</h3>
        <p className="line-clamp-3 text-lg/[1.6] text-pretty text-white/65">{item.description}</p>
      </div>
    </Link>
  );
}
