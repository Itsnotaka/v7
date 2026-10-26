import { resume } from "@workspace/data";

type Row = { title: string; meta?: string; href?: string };

const groups: { title: string; rows: Row[] }[] = [
  {
    title: "Experience",
    rows: resume.experience.map((entry) => ({
      title: entry.organization,
      meta: `${entry.role}, ${entry.time}`,
      href: entry.url,
    })),
  },
  {
    title: "Education",
    rows: resume.education.map((entry) => ({
      title: entry.institution,
      meta: `${entry.degree}, ${entry.time}`,
    })),
  },
  {
    title: "Off the clock",
    rows: resume.notes.map((note) => {
      const [title = note.text, meta] = note.text.split(" — ");
      return { title, meta };
    }),
  },
];

export function ResumeList() {
  return groups.map((group) => (
    <section key={group.title} aria-labelledby={`resume-${group.title}`}>
      <h3 id={`resume-${group.title}`} className="text-lg font-semibold text-v3-fg">
        {group.title}
      </h3>
      <ul className="mt-3 flex flex-col gap-2.5">
        {group.rows.map((row) => (
          <li key={row.title} className="text-lg/[1.6] text-pretty text-v3-ink">
            {row.href ? (
              <a
                href={row.href}
                target="_blank"
                rel="noreferrer"
                className="text-v3-fg underline decoration-v3-subtle underline-offset-[3px] transition-colors hover:decoration-v3-fg"
              >
                {row.title}
              </a>
            ) : (
              <span className="text-v3-fg">{row.title}</span>
            )}
            {row.meta ? (
              <>
                <span className="text-v3-subtle"> — </span>
                {row.meta}
              </>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  ));
}
