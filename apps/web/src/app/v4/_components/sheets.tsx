import type { ExperienceItem } from "@workspace/data/experiences";
import type { ReactNode } from "react";

import { IconArrowUpRight } from "@central-icons-react/round-outlined-radius-2-stroke-1.5";
import { compileMDX } from "next-mdx-remote/rsc";

import type { Photo } from "~/lib/photos";

import { formatDate } from "~/app/v3/_lib/format";
import { getProjectFacts } from "~/app/v3/_lib/projects";
import { components } from "~/components/mdx-components";
import { ExperienceMedia } from "~/features/experiences/experience-media";
import { getMockup } from "~/features/experiences/mockups";
import { getWritingContent } from "~/lib/content";

import { pad, projectCode, readMinutes } from "../_lib/deck";

function Fields({ rows }: { rows: { label: string; value: string }[] }) {
  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-[3px] bg-v4-line ring-1 ring-v4-line sm:grid-cols-3">
      {rows.map((row) => (
        <div key={row.label} className="bg-v4-rack px-3 py-2.5">
          <dt className="font-v4-mono text-[10px] tracking-[0.14em] text-v4-faint uppercase">
            {row.label}
          </dt>
          <dd className="mt-1 font-v4-mono text-xs text-v4-text">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Case-study copy marks key phrases as `[phrase]`. */
function Emphasis({ text }: { text: string }) {
  return text.split(/\[([^\]]+)\]/g).map((part, index) =>
    index % 2 ? (
      <span key={index} className="text-v4-text">
        {part}
      </span>
    ) : (
      part
    ),
  );
}

function Frame({ index, label, children }: { index: number; label: string; children: ReactNode }) {
  return (
    <figure>
      <div className="flex aspect-[16/10] items-center justify-center overflow-hidden rounded-[3px] bg-v4-film p-4 ring-1 ring-v4-line">
        {children}
      </div>
      <figcaption className="mt-1.5 flex justify-between font-v4-mono text-[10px] tracking-[0.14em] text-v4-faint uppercase">
        <span>Frm {pad(index + 1)}</span>
        <span className="truncate">{label}</span>
      </figcaption>
    </figure>
  );
}

export function ProjectSheet({ item }: { item: ExperienceItem }) {
  const [head, tail] = projectCode(item);
  // Mockup previews repeat the first work's mockup, so only photo and video previews lead.
  const lead = item.preview?.kind !== "mockup" && Boolean(item.preview ?? item.image);
  const frames = [
    ...(lead
      ? [
          {
            label: "Preview",
            node: (
              <ExperienceMedia
                item={item}
                sizes="(max-width: 704px) 100vw, 704px"
                videoFit="contain"
                className="size-full object-contain"
              />
            ),
          },
        ]
      : []),
    ...item.works.map((work) => ({
      label: work.title,
      node: (
        <div className="h-full" style={{ aspectRatio: 16 / 10 }}>
          {getMockup(work.mockup)}
        </div>
      ),
    })),
  ];

  return (
    <article className="flex flex-col gap-8 px-5 py-6 md:px-8">
      <p className="text-2xl/8 font-semibold text-balance v4-casual">{item.description}</p>

      <Fields
        rows={[
          { label: "Code", value: `${head}-${tail}` },
          { label: "Kind", value: item.kind },
          ...getProjectFacts(item),
        ]}
      />

      <div className="flex flex-col gap-5">
        {frames.map((frame, index) => (
          <Frame key={frame.label} index={index} label={frame.label}>
            {frame.node}
          </Frame>
        ))}
      </div>

      {item.works.map((work, index) => (
        <section key={work.title} aria-labelledby={`leg-${index}`}>
          <p className="font-v4-mono text-[10px] tracking-[0.14em] text-v4-lime uppercase">
            Leg {pad(index + 1)}
          </p>
          <h3 id={`leg-${index}`} className="mt-1 text-xl font-semibold v4-casual">
            {work.title}
          </h3>
          <p className="mt-2 text-lg/[1.6] text-pretty text-v4-text/90">{work.description}</p>
          <p className="mt-3 text-base/[1.75] text-pretty text-v4-dim">
            <Emphasis text={work.body} />
          </p>
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {work.tags.map((tag) => (
              <li
                key={tag}
                className="rounded-[3px] px-1.5 py-0.5 font-v4-mono text-[10px] tracking-[0.08em] text-v4-dim uppercase ring-1 ring-v4-line"
              >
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
        className="inline-flex items-center gap-1.5 self-start rounded-[3px] bg-v4-lime px-3 py-2 font-v4-mono text-xs font-bold tracking-[0.08em] text-v4-ink uppercase outline-none transition-transform hover:translate-x-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-v4-violet"
      >
        Visit {item.title}
        <IconArrowUpRight size={14} />
      </a>
    </article>
  );
}

export function PhotoSheet({ photo }: { photo: Photo }) {
  const meta = [formatDate(photo.date), photo.location].filter(Boolean).join(" · ");

  return (
    <figure className="flex flex-col gap-6 px-5 py-6 md:px-8">
      <div className="rounded-[3px] bg-v4-film">
        <span aria-hidden className="v4-sprockets block h-4" />
        <div className="px-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photo.full}
            alt={photo.title ?? ""}
            width={photo.width}
            height={photo.height}
            className="mx-auto block h-auto max-h-[70dvh] w-auto max-w-full rounded-[2px]"
          />
        </div>
        <span aria-hidden className="v4-sprockets block h-4" />
      </div>
      <figcaption className="flex flex-col gap-4">
        <div>
          <p className="text-2xl font-semibold v4-casual">{photo.title ?? "Untitled frame"}</p>
          {meta ? (
            <p className="mt-1 font-v4-mono text-xs tracking-[0.08em] text-v4-dim uppercase">
              {meta}
            </p>
          ) : null}
        </div>
        {photo.exif.length ? <Fields rows={photo.exif} /> : null}
      </figcaption>
    </figure>
  );
}

/** Shared MDX components restyled for the console. The title already sits in the header. */
const prose =
  "[&>h1]:hidden [&_a]:text-v4-lime [&_blockquote]:border-v4-violet [&_blockquote]:text-v4-dim [&_code]:bg-v4-raise [&_code]:text-v4-text [&_h2]:mt-10 [&_h2]:text-xl [&_h2]:text-v4-text [&_h2_span]:bg-v4-line [&_h3]:text-lg [&_h3]:text-v4-text [&_li]:text-lg/[1.75] [&_li]:text-v4-text/85 [&_p]:text-lg/[1.75] [&_p]:text-v4-text/85 [&_strong]:text-v4-text";

export async function WritingSheet({ slug }: { slug: string }) {
  const { content, meta } = await getWritingContent(slug);
  const { content: body } = await compileMDX({ source: content, components });

  return (
    <article className="px-5 py-6 md:px-8">
      <p className="font-v4-mono text-[10px] tracking-[0.14em] text-v4-faint uppercase">
        {[formatDate(meta.date), `${readMinutes(content)} min read`, ...meta.tags]
          .filter(Boolean)
          .join(" · ")}
      </p>
      <p className="mt-3 text-2xl/8 font-semibold text-balance v4-casual">{meta.excerpt}</p>
      <div className={`mt-8 border-t border-v4-line pt-8 ${prose}`}>{body}</div>
    </article>
  );
}
