import type { ExperienceItem } from "@workspace/data/experiences";
import type { WritingMeta } from "@workspace/data/writing";

import { IconArrowUpRight } from "@central-icons-react/round-outlined-radius-2-stroke-1.5";
import { resume } from "@workspace/data";
import { Suspense } from "react";

import { formatDate } from "~/app/v3/_lib/format";
import { getPhotos } from "~/lib/photos";
import { getProjectFacts, getProjects } from "~/app/v3/_lib/projects";
import { Arrivals } from "~/app/v4/_components/arrivals";
import { Bay } from "~/app/v4/_components/bay";
import { FilmFrame } from "~/app/v4/_components/film-frame";
import { Logbook } from "~/app/v4/_components/logbook";
import { Strip } from "~/app/v4/_components/strip";
import { Tower } from "~/app/v4/_components/tower";
import { bayMeta, projectCode, readMinutes, writingCode } from "~/app/v4/_lib/deck";
import { ExperienceMedia } from "~/features/experiences/experience-media";
import { getWritingContent, getWritingPosts } from "~/lib/content";
import { getFooterSignatureLimit, listFooterSignatures } from "~/lib/footer-signatures";
import { cn } from "cn";

function Placeholder({ count, className }: { count: number; className: string }) {
  return Array.from({ length: count }, (_, index) => (
    <div key={index} aria-hidden className={cn("rounded-[3px] bg-v4-raise", className)} />
  ));
}

function ProjectStrip({ item }: { item: ExperienceItem }) {
  const facts = getProjectFacts(item);
  const role = facts.find((fact) => fact.label === "Role")?.value;
  const started = facts.find((fact) => fact.label === "Year")?.value.split(/\s*–\s*/)[0];

  return (
    <Strip
      href={`/v4/project/${item.slug}`}
      code={projectCode(item)}
      tone={bayMeta.projects.tone}
      title={item.title}
      body={item.description}
      fields={[...new Set([item.kind, role, started].filter((field) => field !== undefined))]}
      media={
        item.preview || item.image ? (
          <ExperienceMedia item={item} sizes="400px" className="size-full object-cover" />
        ) : undefined
      }
    />
  );
}

async function WritingStrip({ post }: { post: WritingMeta }) {
  const { content } = await getWritingContent(post.slug);
  const date = formatDate(post.date);

  return (
    <Strip
      href={`/v4/writing/${post.slug}`}
      code={writingCode(post.date)}
      tone={bayMeta.writing.tone}
      title={post.title}
      body={post.excerpt}
      fields={[`${readMinutes(content)} min`, ...(date ? [date] : []), ...post.tags.slice(0, 1)]}
    />
  );
}

async function PhotosBay() {
  const photos = await getPhotos();

  return (
    <Bay id="photos" count={photos.length}>
      {photos.map((photo, index) => (
        <FilmFrame key={photo.id} photo={photo} position={photos.length - index} />
      ))}
      {photos.length ? null : (
        <p className="px-1 text-base text-v4-dim">No frames developed yet.</p>
      )}
    </Bay>
  );
}

async function ArrivalsBoard() {
  const [items, limit] = await Promise.all([listFooterSignatures(), getFooterSignatureLimit()]);

  return <Arrivals initial={{ items, limit }} />;
}

export default function Page() {
  const projects = getProjects();
  const posts = getWritingPosts();

  return (
    <>
      <Bay id="tower">
        <Tower />
      </Bay>

      <Bay id="projects" count={projects.length}>
        {projects.map((item) => (
          <ProjectStrip key={item.slug} item={item} />
        ))}
      </Bay>

      <Suspense
        fallback={
          <Bay id="photos">
            <Placeholder count={3} className="aspect-[4/3]" />
          </Bay>
        }
      >
        <PhotosBay />
      </Suspense>

      <Bay id="writing" count={posts.length}>
        {posts.map((post) => (
          <WritingStrip key={post.slug} post={post} />
        ))}
      </Bay>

      <Bay
        id="logbook"
        action={
          <a
            href={resume.cvUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-7 items-center gap-1 rounded-[3px] bg-v4-raise px-2 font-v4-mono text-[11px] tracking-[0.1em] text-v4-dim uppercase outline-none transition-colors hover:text-v4-text focus-visible:outline-2 focus-visible:outline-v4-violet"
          >
            CV
            <IconArrowUpRight size={12} />
          </a>
        }
      >
        <Logbook />
      </Bay>

      <Bay id="arrivals">
        <Suspense fallback={<Placeholder count={3} className="h-14" />}>
          <ArrivalsBoard />
        </Suspense>
      </Bay>
    </>
  );
}
