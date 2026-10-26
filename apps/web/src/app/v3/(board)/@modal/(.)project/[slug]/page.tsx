import { notFound } from "next/navigation";
import { Suspense } from "react";

import { DetailDialog } from "~/app/v3/_components/detail-dialog";
import { ProjectDetail } from "~/app/v3/_components/project-detail";
import { getProject, getProjects } from "~/app/v3/_lib/projects";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getProjects().map((item) => ({ slug: item.slug }));
}

async function ProjectModal({ params }: Props) {
  const { slug } = await params;
  const item = getProject(slug);

  if (!item) notFound();

  return (
    <DetailDialog title={item.title} href={`/v3/project/${item.slug}`}>
      <ProjectDetail item={item} className="px-6 pt-6 pb-16 md:px-10 md:pt-10" />
    </DetailDialog>
  );
}

export default function Page({ params }: Props) {
  return (
    <Suspense fallback={null}>
      <ProjectModal params={params} />
    </Suspense>
  );
}
