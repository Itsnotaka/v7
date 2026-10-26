import type { Metadata } from "next";

import { notFound } from "next/navigation";
import { Suspense } from "react";

import { getProjects } from "~/app/v3/_lib/projects";
import { SheetHeader } from "~/app/v4/_components/sheet-header";
import { ProjectSheet } from "~/app/v4/_components/sheets";
import { getProjectEntry } from "~/app/v4/_lib/entries";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getProjects().map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const entry = getProjectEntry((await params).slug);

  return entry ? { title: entry.title, description: entry.item.description } : {};
}

async function ProjectPage({ params }: Props) {
  const entry = getProjectEntry((await params).slug);

  if (!entry) notFound();

  return (
    <>
      <SheetHeader
        code={entry.code}
        tone={entry.tone}
        title={entry.title}
        position={entry.position}
        prev={entry.prev}
        next={entry.next}
      />
      <ProjectSheet item={entry.item} />
    </>
  );
}

/** Known slugs prerender fully; unknown ones get a static shell, then 404. */
export default function Page({ params }: Props) {
  return (
    <Suspense fallback={<div aria-hidden className="m-8 aspect-[16/10] rounded-[3px] bg-v4-raise" />}>
      <ProjectPage params={params} />
    </Suspense>
  );
}
