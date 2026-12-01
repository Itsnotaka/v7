import type { Metadata } from "next";

import { compileMDX } from "next-mdx-remote/rsc";
import Link from "next/link";
import { notFound } from "next/navigation";

import { components } from "~/components/mdx-components";
import { DisplayTitle } from "~/components/ui/display-title";
import { Eyebrow } from "~/components/ui/eyebrow";
import { Frame } from "~/components/ui/frame";
import { Lede } from "~/components/ui/lede";
import { Mark } from "~/components/ui/mark";
import { PillLink } from "~/components/ui/pill";
import { Tag } from "~/components/ui/tag";
import { ChapterArt } from "~/features/chapters/chapter-art";
import { getChapters } from "~/features/chapters/chapters";
import { ChapterSection, type Essay } from "~/features/chapters/sections";
import { getWritingContent, getWritingPosts } from "~/lib/content";
import { getPhotos } from "~/lib/photos";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getChapters()
    .slice(1)
    .map((chapter) => ({ slug: chapter.slug }));
}

export async function generateMetadata(props: Props) {
  const slug = (await props.params).slug;
  const chapter = getChapters().find((item) => item.slug === slug);

  return (
    chapter ? { title: `${chapter.kicker}: ${chapter.title}`, description: chapter.lede } : {}
  ) satisfies Metadata;
}

export default async function ChapterPage(props: Props) {
  const slug = (await props.params).slug;
  const chapters = getChapters();
  const index = chapters.findIndex((item) => item.slug === slug);
  const chapter = chapters[index];
  if (index < 1 || !chapter) notFound();

  const next = chapters[index + 1];
  const photos = (await getPhotos()).map((photo) => photo.thumbnail);
  const essays: Essay[] = chapter.sections.some((section) => section.kind === "essays")
    ? await Promise.all(
        getWritingPosts().map(async (post) => {
          const content = await getWritingContent(post.slug);
          const rendered = await compileMDX({ source: content.content, components });

          return { slug: post.slug, title: post.title, date: post.date, body: rendered.content };
        }),
      )
    : [];

  return (
    <main className="min-h-svh bg-chapter-paper">
      <header className="relative overflow-hidden bg-chapter-stage text-chapter-ink">
        <div className="absolute inset-0" aria-hidden="true">
          <ChapterArt art={chapter.art} mode="backdrop" photos={photos} />
          <div className="absolute inset-0 bg-linear-to-t from-chapter-stage via-chapter-stage/60 to-chapter-stage/30" />
        </div>
        <nav className="relative flex items-center justify-between px-6 pt-8 tablet:px-[10vw]">
          <Link
            href={`/journey-2?c=${chapter.slug}`}
            className="flex items-center gap-3 font-chapter-mono text-xs tracking-wide text-chapter-ink-muted hover:text-chapter-ink"
          >
            <Mark size="sm" aria-hidden="true" />
            All chapters
          </Link>
          <Eyebrow>
            {chapter.kicker} of {String(chapters.length - 1).padStart(2, "0")}
          </Eyebrow>
        </nav>
        <div className="relative grid gap-12 px-6 pt-[14vh] pb-16 tablet:px-[10vw] desktop:grid-cols-[1fr_1.1fr] desktop:items-end">
          <div className="flex flex-col gap-6">
            <div className="flex flex-wrap items-center gap-2">
              <Eyebrow>
                {chapter.name} · {chapter.years}
              </Eyebrow>
              {chapter.now ? <Tag variant="now">Now</Tag> : null}
              {chapter.draft ? <Tag variant="draft">Draft copy</Tag> : null}
            </div>
            <DisplayTitle size="hero" render="h1">
              {chapter.title}
            </DisplayTitle>
            <Lede>{chapter.lede}</Lede>
          </div>
          <Frame variant="hero" aspect="video">
            <ChapterArt art={chapter.art} mode="hero" photos={photos} />
          </Frame>
        </div>
      </header>

      <div className="px-6 pb-24 tablet:px-[10vw]">
        {chapter.sections.map((section, at) => (
          <ChapterSection key={at} section={section} photos={photos} essays={essays} />
        ))}
      </div>

      {next ? (
        <footer className="relative overflow-hidden bg-chapter-stage text-chapter-ink">
          <div className="absolute inset-0" aria-hidden="true">
            <ChapterArt art={next.art} mode="backdrop" photos={photos} />
            <div className="absolute inset-0 bg-linear-to-r from-chapter-stage via-chapter-stage/70 to-transparent" />
          </div>
          <div className="relative flex flex-col gap-6 px-6 py-24 tablet:px-[10vw]">
            <Eyebrow>Next · {next.kicker}</Eyebrow>
            <DisplayTitle size="title">{next.title}</DisplayTitle>
            <Lede>{next.lede}</Lede>
            <PillLink href={`/journey-2/${next.slug}`} size="lg">
              Open {next.kicker.toLowerCase()}
            </PillLink>
          </div>
        </footer>
      ) : (
        <footer className="flex flex-col items-start gap-6 bg-chapter-stage px-6 py-24 text-chapter-ink tablet:px-[10vw]">
          <Eyebrow>The end, for now</Eyebrow>
          <DisplayTitle size="title">That's every chapter so far.</DisplayTitle>
          <PillLink href="/journey-2" size="lg">
            Back to all chapters
          </PillLink>
        </footer>
      )}
    </main>
  );
}
