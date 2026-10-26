import type { Metadata } from "next";

import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ProjectDetail } from "~/app/v3/_components/project-detail";
import { UpNext } from "~/app/v3/_components/up-next";
import { getNextProjects, getProject, getProjects } from "~/app/v3/_lib/projects";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getProjects().map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = getProject((await params).slug);

  return item ? { title: item.title, description: item.description } : {};
}

async function ProjectView({ params }: Props) {
  const { slug } = await params;
  const item = getProject(slug);

  if (!item) notFound();

  return (
    <>
      <ProjectDetail item={item} toc />
      <UpNext items={getNextProjects(item.slug)} />
    </>
  );
}

/** Known slugs prerender fully; unknown ones get a static shell, then 404. */
export default function Page({ params }: Props) {
  return (
    <Suspense fallback={<div aria-hidden className="aspect-[16/10] rounded-2xl bg-v3-fill" />}>
      <ProjectView params={params} />
    </Suspense>
  );
}
