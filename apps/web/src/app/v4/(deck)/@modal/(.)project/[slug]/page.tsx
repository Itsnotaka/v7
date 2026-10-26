import { notFound } from "next/navigation";
import { Suspense } from "react";

import { getProjects } from "~/app/v3/_lib/projects";
import { PanelBar, PanelBody, PanelSkeleton } from "~/app/v4/_components/panel";
import { ProjectSheet } from "~/app/v4/_components/sheets";
import { getProjectEntry } from "~/app/v4/_lib/entries";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getProjects().map((item) => ({ slug: item.slug }));
}

async function ProjectPanel({ params }: Props) {
  const entry = getProjectEntry((await params).slug);

  if (!entry) notFound();

  const { item, ...bar } = entry;

  return (
    <>
      <PanelBar {...bar} />
      <PanelBody>
        <ProjectSheet item={item} />
      </PanelBody>
    </>
  );
}

export default function Page({ params }: Props) {
  return (
    <Suspense fallback={<PanelSkeleton />}>
      <ProjectPanel params={params} />
    </Suspense>
  );
}
