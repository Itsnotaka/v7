import { IconArrowUpRight } from "@central-icons-react/round-outlined-radius-2-stroke-1.5";
import { resume } from "@workspace/data";
import { Suspense } from "react";

import { Bio } from "~/app/v3/_components/bio";
import { Column } from "~/app/v3/_components/column";
import { LocalTime } from "~/app/v3/_components/local-time";
import { PhotoColumn } from "~/app/v3/_components/photo-column";
import { ProjectCard } from "~/app/v3/_components/project-card";
import { ResumeList } from "~/app/v3/_components/resume-list";
import { SignatureWall } from "~/app/v3/_components/signature-wall";
import { WritingCard } from "~/app/v3/_components/writing-card";
import { getPhotos } from "~/lib/photos";
import { getProjects } from "~/app/v3/_lib/projects";
import { city, sections, timeZone } from "~/app/v3/_lib/site";
import { getWritingPosts } from "~/lib/content";
import { getFooterSignatureLimit, listFooterSignatures } from "~/lib/footer-signatures";
import { cn } from "cn";

async function Photos() {
  const photos = await getPhotos();

  return <PhotoColumn {...sections.photos} photos={photos} />;
}

async function Signatures() {
  const [items, limit] = await Promise.all([listFooterSignatures(), getFooterSignatureLimit()]);

  return <SignatureWall initial={{ items, limit }} />;
}

function Placeholder({ count, className }: { count: number; className: string }) {
  return Array.from({ length: count }, (_, index) => (
    <div key={index} aria-hidden className={cn("rounded-3xl bg-v3-fill", className)} />
  ));
}

export default function Page() {
  return (
    <>
      <Column id="about" title="About" headless className="md:hidden">
        <Bio />
        <LocalTime city={city} timeZone={timeZone} />
      </Column>

      <Column {...sections.projects}>
        {getProjects().map((item, index) => (
          <ProjectCard key={item.slug} item={item} priority={index === 0} />
        ))}
      </Column>

      <Suspense
        fallback={
          <Column {...sections.photos}>
            <Placeholder count={3} className="aspect-[4/5]" />
          </Column>
        }
      >
        <Photos />
      </Suspense>

      <Column {...sections.writing}>
        {getWritingPosts().map((post) => (
          <WritingCard key={post.slug} post={post} />
        ))}
      </Column>

      <Column
        {...sections.resume}
        actions={
          <a
            href={resume.cvUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-9 shrink-0 items-center gap-1 rounded-full px-3 text-base text-v3-muted ring-1 ring-v3-line transition-colors outline-none hover:bg-v3-fill hover:text-v3-fg focus-visible:ring-2 focus-visible:ring-ui-accent"
          >
            Full CV
            <IconArrowUpRight size={14} />
          </a>
        }
      >
        <ResumeList />
      </Column>

      <Column {...sections.signatures}>
        <Suspense fallback={<Placeholder count={2} className="h-28" />}>
          <Signatures />
        </Suspense>
      </Column>
    </>
  );
}
