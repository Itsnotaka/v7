import type { Metadata } from "next";

import { PageHeader } from "~/app/v3/_components/page-header";
import { ProjectCard } from "~/app/v3/_components/project-card";
import { getProjects } from "~/app/v3/_lib/projects";
import { sections } from "~/app/v3/_lib/site";

export const metadata: Metadata = {
  title: sections.projects.title,
  description: sections.projects.description,
};

export default function Page() {
  return (
    <>
      <PageHeader title={sections.projects.title} description={sections.projects.description} />
      <div className="mt-10 grid gap-8 sm:grid-cols-2">
        {getProjects().map((item, index) => (
          <ProjectCard key={item.slug} item={item} priority={index < 2} />
        ))}
      </div>
    </>
  );
}
