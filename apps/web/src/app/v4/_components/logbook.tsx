import { resume } from "@workspace/data";

type Entry = { when?: string; title: string; detail?: string; href?: string };

const sections: { label: string; entries: Entry[] }[] = [
  {
    label: "Hours",
    entries: resume.experience.map((entry) => ({
      when: entry.time.replace(/\s*–\s*/, " → "),
      title: entry.organization,
      detail: [entry.role, entry.location].filter(Boolean).join(" · "),
      href: entry.url,
    })),
  },
  {
    label: "Training",
    entries: resume.education.map((entry) => ({
      when: entry.time,
      title: entry.institution,
      detail: entry.degree,
    })),
  },
  {
    label: "Off duty",
    entries: resume.notes.map((note) => {
      const [title = note.text, detail] = note.text.split(" — ");
      return { title, detail };
    }),
  },
];

export function Logbook() {
  return sections.map((section) => (
    <section key={section.label} aria-label={section.label} className="px-1">
      <h3 className="font-v4-mono text-[10px] tracking-[0.14em] text-v4-faint uppercase">
        {section.label}
      </h3>
      <ol className="mt-1.5 flex flex-col">
        {section.entries.map((entry) => (
          <li key={entry.title} className="border-b border-v4-line py-2.5 last:border-b-0">
            {entry.when ? (
              <p className="font-v4-mono text-[11px] tracking-[0.06em] text-v4-lime/80 uppercase">
                {entry.when}
              </p>
            ) : null}
            <p className="mt-0.5 text-lg/6 font-semibold v4-casual">
              {entry.href ? (
                <a
                  href={entry.href}
                  target="_blank"
                  rel="noreferrer"
                  className="underline decoration-v4-line underline-offset-4 transition-colors hover:decoration-v4-lime"
                >
                  {entry.title}
                </a>
              ) : (
                entry.title
              )}
            </p>
            {entry.detail ? <p className="mt-0.5 text-base/5 text-v4-dim">{entry.detail}</p> : null}
          </li>
        ))}
      </ol>
    </section>
  ));
}
