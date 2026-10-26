import { getProjects } from "~/app/v3/_lib/projects";
import { getWritingPosts } from "~/lib/content";
import { listFooterSignatures } from "~/lib/footer-signatures";

const tape =
  "h-8 shrink-0 overflow-hidden border-t border-v4-line bg-v4-bg font-v4-mono text-[11px] tracking-[0.14em] text-v4-dim uppercase";

export function TickerFallback() {
  return <div aria-hidden className={tape} />;
}

/** Recent activity on a looping tape. Two copies scroll by half their width for a seamless loop. */
export async function Ticker({ city }: { city: string }) {
  const signatures = await listFooterSignatures();
  const latest = signatures.at(-1);
  const [post] = getWritingPosts();
  const [project] = getProjects();
  const items = [
    latest ? `Arrival · ${latest.name}` : null,
    post ? `Transmission · ${post.title}` : null,
    project ? `Departure · ${project.title}` : null,
    `${signatures.length} names in the book`,
    `Based in ${city}`,
  ].filter((item): item is string => item !== null);

  return (
    <div className={tape} aria-label="Recent activity">
      <div className="flex w-max animate-v4-marquee hover:[animation-play-state:paused] motion-reduce:animate-none">
        {[0, 1].map((copy) => (
          <ul key={copy} aria-hidden={copy === 1 || undefined} className="flex shrink-0">
            {items.map((item) => (
              <li key={item} className="flex h-8 items-center gap-3 px-6">
                <span className="size-1.5 rounded-full bg-v4-lime" />
                {item}
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
