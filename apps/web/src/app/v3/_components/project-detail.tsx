import type { ExperienceItem } from "@workspace/data/experiences";
import type { ReactNode } from "react";

import { IconArrowUpRight } from "@central-icons-react/round-outlined-radius-2-stroke-1.5";

import { ExperienceMedia } from "~/features/experiences/experience-media";
import { getMockup } from "~/features/experiences/mockups";
import { slugify } from "~/lib/content";
import { cn } from "cn";

import { getProjectFacts } from "../_lib/projects";
import { MediaCarousel } from "./media-carousel";

/** Case-study copy marks key phrases as `[phrase]`. */
function Emphasis({ text }: { text: string }) {
  return text.split(/\[([^\]]+)\]/g).map((part, index) =>
    index % 2 ? (
      <span key={index} className="font-medium text-v3-fg">
        {part}
      </span>
    ) : (
      part
    ),
  );
}

function Slide({ children }: { children: ReactNode }) {
  return (
    <div className="flex aspect-[16/10] items-center justify-center overflow-hidden rounded-2xl bg-neutral-900 p-6 md:p-10">
      {children}
    </div>
  );
}

function slides(item: ExperienceItem) {
  // Mockup previews repeat the first work's mockup, so only photo and video previews lead.
  const lead =
    item.preview?.kind !== "mockup" && (item.preview ?? item.image) ? (
      <Slide key="preview">
        <ExperienceMedia
          item={item}
          sizes="(max-width: 1024px) 100vw, 1024px"
          videoFit="contain"
          className="size-full rounded-lg object-contain"
        />
      </Slide>
    ) : null;

  return [
    lead,
    ...item.works.map((work) => (
      <Slide key={work.title}>
        <div className="h-full" style={{ aspectRatio: 16 / 10 }}>
          {getMockup(work.mockup)}
        </div>
      </Slide>
    )),
  ];
}

export function ProjectDetail({
  item,
  toc = false,
  className,
}: {
  item: ExperienceItem;
  toc?: boolean;
  className?: string;
}) {
  const facts = getProjectFacts(item);

  return (
    <article className={className}>
      <MediaCarousel label={`${item.title} gallery`}>{slides(item)}</MediaCarousel>

      <div className="mx-auto mt-12 max-w-2xl">
        <p className="text-xs font-medium tracking-wider text-v3-muted uppercase">{item.kind}</p>
        <h1 className="mt-3 text-3xl/tight font-semibold text-balance text-v3-fg">{item.title}</h1>
        <p className="mt-4 text-xl/[1.6] text-pretty text-v3-ink">{item.description}</p>

        <dl className="mt-10 grid grid-cols-2 gap-6 border-y border-v3-line py-6 sm:grid-cols-3">
          {facts.map((fact) => (
            <div key={fact.label}>
              <dt className="text-base text-v3-muted">{fact.label}</dt>
              <dd className="mt-1 text-lg text-v3-fg">{fact.value}</dd>
            </div>
          ))}
        </dl>

        {toc && item.works.length > 1 ? (
          <nav aria-label="On this page" className="mt-8">
            <p className="text-base text-v3-muted">On this page</p>
            <ol className="mt-3 flex flex-col gap-1.5">
              {item.works.map((work) => (
                <li key={work.title}>
                  <a
                    href={`#${slugify(work.title)}`}
                    className="text-lg text-v3-ink underline decoration-v3-subtle underline-offset-4 transition-colors hover:text-v3-fg"
                  >
                    {work.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        ) : null}

        {item.works.map((work) => (
          <section key={work.title} id={slugify(work.title)} className="mt-14 scroll-mt-20">
            <h2 className="text-2xl font-semibold text-v3-fg">{work.title}</h2>
            <p className="mt-3 text-xl/[1.6] text-pretty text-v3-fg">{work.description}</p>
            <p className="mt-4 text-lg/[1.7] text-pretty text-v3-ink">
              <Emphasis text={work.body} />
            </p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {work.tags.map((tag) => (
                <li key={tag} className="rounded-full bg-v3-fill px-3 py-1 text-base text-v3-ink">
                  {tag}
                </li>
              ))}
            </ul>
          </section>
        ))}

        <a
          href={item.href}
          target="_blank"
          rel="noreferrer"
          className={cn(
            "mt-14 inline-flex items-center gap-1.5 text-lg font-medium text-v3-fg underline decoration-v3-subtle underline-offset-4 transition-colors hover:decoration-v3-fg",
          )}
        >
          Visit {item.title}
          <IconArrowUpRight size={16} />
        </a>
      </div>
    </article>
  );
}
