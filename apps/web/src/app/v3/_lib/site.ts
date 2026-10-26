import type { Route } from "next";

import { resume } from "@workspace/data";

export const name = `${resume.preferredName ?? resume.name.split(" ").at(0)} ${resume.name.split(" ").at(-1)}`;
export const city = resume.location;
export const timeZone = "America/New_York";

export type Section = { id: string; title: string; href?: Route; description: string };

export const sections = {
  projects: {
    id: "projects",
    title: "Projects",
    href: "/v3/project",
    description: "Products I've designed and built, from compliance tools to agent workspaces.",
  },
  photos: {
    id: "photos",
    title: "Photos",
    href: "/v3/photos",
    description: "Fragments of time worth holding onto, shot on film and digital.",
  },
  writing: {
    id: "writing",
    title: "Writing",
    href: "/v3/writing",
    description: "Longer notes on work, life, and the things in between.",
  },
  resume: {
    id: "resume",
    title: "Resume",
    description: "The short version. The full CV has the details.",
  },
  signatures: {
    id: "signatures",
    title: "Signatures",
    description: "Leave your mark before you go. Every name here was drawn by hand.",
  },
} satisfies Record<string, Section>;

export type NavItem = { id: string; label: string; mobileOnly?: boolean };

export const navItems: NavItem[] = [
  { id: "about", label: name, mobileOnly: true },
  ...Object.values(sections).map((section) => ({ id: section.id, label: section.title })),
];
