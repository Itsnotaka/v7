import type { ReactNode } from "react";

import { resume } from "./resume";

export default function Page() {
  const { education } = resume;

  return (
    <main className="isolate min-h-dvh bg-sheet px-6 py-10 sm:mx-auto sm:min-h-sheet-height sm:w-sheet-width sm:px-margin-x sm:py-margin-y print:min-h-sheet-print-height print:w-auto print:bg-white print:p-0">
      <header className="mb-10 grid gap-6 sm:grid-cols-rail sm:gap-x-6 sm:gap-y-0 print:mb-8 print:grid-cols-rail print:gap-x-6 print:gap-y-0">
        <h1 className="text-5xl font-semibold tracking-tight whitespace-nowrap">Daniel Fu</h1>
        <div className="grid grid-cols-1 content-start gap-4 border-b border-rule pb-5 sm:min-h-masthead sm:grid-cols-contact sm:gap-6 print:min-h-masthead print:grid-cols-contact print:gap-6">
          <div className="grid content-start text-base">
            <a
              href={resume.site}
              rel="noopener noreferrer"
              target="_blank"
              className="w-fit font-medium underline underline-offset-4"
            >
              Site: nameisdaniel.com
            </a>
            <p className="text-ink-secondary">{resume.title}</p>
          </div>
          <address className="grid content-start text-base not-italic">
            <a href={`mailto:${resume.email}`}>{resume.email}</a>
            <a href={`tel:${resume.phone}`}>{resume.phone}</a>
            <a href={resume.linkedIn} rel="noopener noreferrer" target="_blank">
              LinkedIn @nameisdaniel
            </a>
          </address>
        </div>
      </header>

      <div className="grid gap-9 print:gap-7">
        <Section label="Experiences">
          <EntryList entries={resume.experience} />
        </Section>

        <Section label="Projects">
          <EntryList entries={resume.projects} />
        </Section>

        <Section label="Education">
          <Entry
            entry={{
              organization: education.institution,
              time: education.time,
              summary: education.degree,
            }}
          />
        </Section>
      </div>
    </main>
  );
}

type EntryData = {
  organization: string;
  role?: string;
  time: string;
  note?: string;
  href?: string;
  summary: string;
};

const linkClass = "underline decoration-ink/25 underline-offset-2 hover:decoration-ink";

function EntryList({ entries }: { entries: EntryData[] }) {
  return (
    <div className="grid gap-6 print:gap-5">
      {entries.map((entry) => (
        <Entry key={entry.organization} entry={entry} />
      ))}
    </div>
  );
}

function Entry({ entry }: { entry: EntryData }) {
  return (
    <article className="break-inside-avoid">
      <h3 className="text-lg font-semibold text-pretty">
        {entry.href ? (
          <a href={entry.href} rel="noopener noreferrer" target="_blank" className={linkClass}>
            {entry.organization}
          </a>
        ) : (
          entry.organization
        )}
        {entry.role ? `, ${entry.role}` : ""}
      </h3>
      <p className="mt-0.5 text-sm text-ink-muted">
        <time>{entry.time}</time>
        {entry.note ? ` · ${entry.note}` : ""}
      </p>
      <p className="text-sm text-pretty">{withLinks(entry.summary)}</p>
    </article>
  );
}

function Section({ children, label }: { children: ReactNode; label: string }) {
  return (
    <section className="grid gap-3 sm:grid-cols-rail sm:gap-x-6 sm:gap-y-0 print:grid-cols-rail print:gap-x-6 print:gap-y-0">
      <h2 className="font-mono text-xs text-ink-muted uppercase sm:pt-0.5 print:pt-0.5">{label}</h2>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

function withLinks(text: string) {
  const parts = text.split(/\[([^\]]+)\]\(([^)]+)\)/);
  const out: ReactNode[] = [];
  for (let i = 0; i < parts.length; i += 3) {
    out.push(parts[i]);
    const label = parts[i + 1];
    const href = parts[i + 2];
    if (label && href) {
      out.push(
        <a key={i} href={href} rel="noopener noreferrer" target="_blank" className={linkClass}>
          {label}
        </a>,
      );
    }
  }
  return out;
}
