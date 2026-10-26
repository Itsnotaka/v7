import { resume } from "@workspace/data";
import {
  getExperienceItem,
  getExperienceItems,
  type ExperienceItem,
} from "@workspace/data/experiences";

export const getProjects = getExperienceItems;
export const getProject = getExperienceItem;

export function getProjectFacts(item: ExperienceItem) {
  const role = resume.experience.find((entry) => entry.organization === item.title);
  const facts = [
    { label: "Year", value: role?.time },
    { label: "Role", value: role?.role ?? item.kind },
    { label: "Company", value: item.owner },
  ];

  return facts.flatMap((fact) => (fact.value ? [{ label: fact.label, value: fact.value }] : []));
}

export function getNextProjects(slug: string, count = 3) {
  const items = getExperienceItems();
  const index = items.findIndex((item) => item.slug === slug);

  return Array.from(
    { length: Math.min(count, items.length - 1) },
    (_, offset) => items[(index + offset + 1) % items.length]!,
  );
}
