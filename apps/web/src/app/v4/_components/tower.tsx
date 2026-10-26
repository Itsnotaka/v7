import { resume } from "@workspace/data";

const channels = [
  { label: "Email", value: resume.email, href: `mailto:${resume.email}` },
  ...(resume.x ? [{ label: "X", value: resume.x, href: `https://x.com/${resume.x.slice(1)}` }] : []),
  ...resume.links.map((link) => ({
    label: link.name,
    value: link.url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""),
    href: link.url,
  })),
  { label: "CV", value: resume.cvUrl.replace(/^https?:\/\//, ""), href: resume.cvUrl },
];

export function Tower() {
  return (
    <div className="flex flex-col gap-5 px-1 pt-1">
      <p className="text-2xl/8 font-semibold text-balance v4-casual">
        Product designer in {resume.location}, building interfaces for real-time work.
      </p>
      <div className="flex flex-col gap-3 text-lg/[1.6] text-pretty text-v4-dim group-data-[density=compact]/deck:hidden">
        <p>
          Finishing an M.S. in Computer Engineering at NYU. Lately designing how people steer AI
          agents without losing the thread.
        </p>
        <p>
          Previously a founding engineer at Comp AI. Before that, investigation interfaces at
          Firetiger and multiplayer demos at PartyKit.
        </p>
      </div>

      <section aria-labelledby="v4-channels">
        <h3
          id="v4-channels"
          className="font-v4-mono text-[10px] tracking-[0.14em] text-v4-faint uppercase"
        >
          Channels
        </h3>
        <ul className="mt-2 flex flex-col gap-px overflow-hidden rounded-[3px] bg-v4-line ring-1 ring-v4-line">
          {channels.map((channel) => (
            <li key={channel.label}>
              <a
                href={channel.href}
                data-strip
                target={channel.href.startsWith("http") ? "_blank" : undefined}
                rel={channel.href.startsWith("http") ? "noreferrer" : undefined}
                className="flex items-center justify-between gap-4 bg-v4-rack px-3 py-2.5 font-v4-mono text-xs outline-none transition-colors hover:bg-v4-raise focus-visible:bg-v4-raise focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-v4-violet"
              >
                <span className="tracking-[0.12em] text-v4-faint uppercase">{channel.label}</span>
                <span className="truncate text-v4-text">{channel.value}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
