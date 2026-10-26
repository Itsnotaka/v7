import type { ExperienceItem } from "@workspace/data/experiences";

import Link from "next/link";

import { ExperienceMedia } from "~/features/experiences/experience-media";

export function UpNext({ items }: { items: ExperienceItem[] }) {
  if (!items.length) return null;

  return (
    <section aria-labelledby="up-next" className="mt-20 border-t border-v3-line pt-10">
      <h2 id="up-next" className="text-2xl font-semibold text-v3-fg">
        Up next
      </h2>
      <ul className="mt-6 grid gap-6 sm:grid-cols-3">
        {items.map((item) => (
          <li key={item.slug}>
            <Link href={`/v3/project/${item.slug}`} className="group block outline-none">
              <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-neutral-900 ring-offset-2 ring-offset-v3-canvas group-focus-visible:ring-2 group-focus-visible:ring-ui-accent">
                <ExperienceMedia
                  item={item}
                  sizes="(max-width: 640px) 100vw, 240px"
                  className="size-full object-cover transition-transform duration-500 ease-ui-out group-hover:scale-[1.03]"
                />
              </div>
              <p className="mt-3 text-lg font-medium text-v3-fg">{item.title}</p>
              <p className="mt-1 line-clamp-2 text-base text-v3-muted">{item.description}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
