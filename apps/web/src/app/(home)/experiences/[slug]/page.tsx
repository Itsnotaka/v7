import type { Metadata } from "next";

import { getExperienceItem } from "@workspace/data/experiences";
import { compileMDX } from "next-mdx-remote/rsc";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import remarkGfm from "remark-gfm";

import { ChapterEnd } from "~/features/case-study/chapter-end";
import { Masthead } from "~/features/case-study/masthead";
import { ExperienceMedia } from "~/features/experiences/experience-media";
import { projectComponents } from "~/features/projects/mdx";
import { getProject, getProjectSlugs } from "~/features/projects/posts";
import { getChapters, type Chapter, type Href } from "~/features/sheet/chapters";
import { Paper } from "~/features/sheet/paper";
import { interItalic } from "~/features/writing/italic";
import { cn } from "~/lib/cn";
import { markdownUrl } from "~/lib/llms";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getProjectSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};

  return {
    title: `${project.meta.title} — ${project.meta.kicker}`,
    description: project.meta.lede,
    alternates: getExperienceItem(slug)
      ? { types: { "text/markdown": markdownUrl(["experiences", slug]) } }
      : undefined,
  } satisfies Metadata;
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const { meta } = project;
  const href: Href = `/experiences/${slug}`;
  const chapters: readonly Chapter[] = await getChapters();
  const chapter = chapters.find((entry) => entry.href === href);
  const item = getExperienceItem(slug);
  const { content } = await compileMDX({
    source: project.content,
    components: projectComponents,
    options: { blockJS: false, mdxOptions: { remarkPlugins: [remarkGfm] } },
  });

  return (
    <main className={interItalic.variable}>
      <ViewTransition enter="page-in" exit="page-out" default="none">
        <Masthead
          slug={slug}
          title={meta.title}
          kicker={meta.kicker}
          lede={meta.lede}
          number={chapter?.number ?? ""}
        />
      </ViewTransition>

      <ViewTransition enter="sheet-in" exit="sheet-out" default="none">
        <Paper>
          {item?.preview || item?.image ? (
            <figure className="mx-auto w-full max-w-268 px-5 pt-10 sm:px-12 sm:pt-16">
              <ExperienceMedia
                item={item}
                sizes="(min-width: 1264px) 1072px, 100vw"
                className="h-auto w-full"
                preload
              />
            </figure>
          ) : null}

          <article
            className={cn(
              "mx-auto flex w-full max-w-155 flex-col gap-5.5 px-5 text-[17px]/7 text-journey-text min-[840px]:px-0",
              item?.preview || item?.image ? "pt-14" : "pt-20",
            )}
          >
            {content}
            {meta.link ? (
              <p>
                <a
                  href={meta.link.href}
                  className="font-medium text-journey-blue underline decoration-journey-blue/40 underline-offset-3 hover:decoration-journey-blue"
                >
                  {meta.link.label} ↗
                </a>
              </p>
            ) : null}
          </article>

          <ChapterEnd href={href} className="mt-24 px-5 sm:px-0" />
        </Paper>
      </ViewTransition>
    </main>
  );
}
