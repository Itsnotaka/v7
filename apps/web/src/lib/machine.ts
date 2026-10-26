import "server-only";
import { resume } from "@workspace/data";
import { getExperienceItems } from "@workspace/data/experiences";

import { getWritingPosts } from "~/lib/content";

const ORIGIN = "https://nameisdaniel.com";

export interface MachineRow {
  label: string;
  url: string;
  note?: string;
  extra?: {
    label: string;
    url: string;
  };
}

interface MachineSection {
  title: string;
  rows: MachineRow[];
}

function href(path: string) {
  return new URL(path, ORIGIN).toString();
}

function external(url: string) {
  if (!url || url === "#") return null;
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("mailto:")) {
    return url;
  }

  return href(url);
}

export function getMachineSections(): MachineSection[] {
  const posts = getWritingPosts();
  const items = getExperienceItems();
  const x = resume.x ? `https://x.com/${resume.x.replace("@", "")}` : null;
  const linkedin = resume.links.find((item) => item.name === "LinkedIn")?.url ?? null;
  const github = resume.links.find((item) => item.name === "GitHub")?.url ?? null;

  const main: MachineRow[] = [
    {
      label: "Home",
      url: href("/"),
      note: "Daniel's portfolio homepage with selected product, interface, and system design work.",
    },
    {
      label: "Home v2",
      url: href("/v2"),
      note: "Night mist home — interactive refracted light revealed by touch.",
    },
    {
      label: "About",
      url: href("/about"),
      note: "Background, contact details, timeline, interests, and context on Daniel's work.",
    },
    {
      label: "Writing",
      url: href("/writing"),
      note: "Essays and notes on design engineering, interaction, memory, and building.",
    },
    {
      label: "Photos",
      url: href("/photos"),
      note: "A photography page showing how Daniel frames and sees the world.",
    },
    {
      label: "Design System",
      url: href("/design-system"),
      note: "A compact reference for the shared UI package and interaction patterns used across the site.",
    },
    {
      label: "Mist",
      url: href("/mist"),
      note: "Interactive mist and refracted light experiment.",
    },
  ];

  const contact: MachineRow[] = [
    {
      label: "Email",
      url: `mailto:${resume.email}`,
      note: "Direct contact for work, collaborations, or opportunities.",
    },
    ...(linkedin ? [{ label: "LinkedIn", url: linkedin, note: "Professional profile." }] : []),
    ...(github
      ? [{ label: "GitHub", url: github, note: "Code, experiments, and open-source work." }]
      : []),
    ...(x ? [{ label: "X", url: x, note: "Work-in-public updates and smaller thoughts." }] : []),
    {
      label: "CV",
      url: resume.cvUrl,
      note: "Full curriculum vitae.",
    },
  ];

  const experience = items.map((item) => {
    const url = external(item.href);

    return {
      label: item.title,
      url: href(`/experiences/${item.slug}`),
      note: item.description,
      ...(url ? { extra: { label: "External", url } } : {}),
    };
  });

  const writing = posts.map((post) => ({
    label: post.title,
    url: href(`/writing/${post.slug}`),
    note: `${post.excerpt} Published ${post.date}.`,
  }));

  return [
    { title: "Main Pages", rows: main },
    { title: "Contact", rows: contact },
    { title: "Experience", rows: experience },
    { title: "Writing", rows: writing },
  ];
}
