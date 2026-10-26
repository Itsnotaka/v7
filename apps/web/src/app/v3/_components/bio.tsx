import type { ReactNode } from "react";

import { resume } from "@workspace/data";

function InlineLink({ href, children }: { href?: string; children: ReactNode }) {
  if (!href) return children;

  const external = /^https?:/.test(href);

  return (
    <a
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
      className="font-medium text-v3-fg underline decoration-v3-subtle underline-offset-[3px] transition-colors hover:decoration-v3-fg"
    >
      {children}
    </a>
  );
}

const orgUrl = (organization: string) =>
  resume.experience.find((role) => role.organization === organization)?.url;
const linkUrl = (label: string) => resume.links.find((link) => link.name === label)?.url;

export function Bio() {
  return (
    <div className="flex flex-col gap-6 text-lg/[1.6] text-pretty text-v3-ink">
      <p>
        I'm a product designer in {resume.location}, studying Computer Engineering at NYU. I design
        interfaces for real-time work, lately for AI agents.
      </p>
      <p>
        Most recently I was a founding engineer at{" "}
        <InlineLink href={orgUrl("Comp AI")}>Comp AI</InlineLink>. Before that I worked on agent
        investigations at <InlineLink href={orgUrl("Firetiger")}>Firetiger</InlineLink> and
        multiplayer demos at <InlineLink href={orgUrl("PartyKit")}>PartyKit</InlineLink>.
      </p>
      <p>
        Find me on{" "}
        <InlineLink href={resume.x ? `https://x.com/${resume.x.slice(1)}` : undefined}>X</InlineLink>,{" "}
        <InlineLink href={linkUrl("GitHub")}>GitHub</InlineLink>, and{" "}
        <InlineLink href={linkUrl("LinkedIn")}>LinkedIn</InlineLink>, or reach me by{" "}
        <InlineLink href={`mailto:${resume.email}`}>email</InlineLink>.
      </p>
    </div>
  );
}
