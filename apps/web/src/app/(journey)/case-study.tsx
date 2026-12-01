import type { ReactNode } from "react";

import { cn } from "~/lib/cn";

export type Fact = { label: string; values: readonly string[] };

export type CaseLink = { label: string; href: string };

/**
 * The reactive type pages' ground: graph paper, Inter, and details that can open to `auto`.
 */
export const typeGround =
  "bg-journey-ground bg-journey-grid bg-size-[10vw_10vw] font-journey-sans [interpolate-size:allow-keywords]";

/**
 * A page's story in the reactive type grammar: a heading that inks in as it scrolls into view,
 * the story, the facts in a row, links out, then each project as an entry that opens in place.
 * Everything is native: entries are <details>, so the keyboard and find-in-page reach them.
 */
export function CaseStudy(props: {
  name: string;
  category: string;
  story: ReactNode;
  facts: readonly Fact[];
  links: readonly CaseLink[];
  children?: ReactNode;
}) {
  return (
    <section
      className={cn(
        typeGround,
        "grid gap-12 px-[6vw] pt-[14vh] pb-[24vh] text-black md:grid-cols-[1fr_2fr]",
      )}
    >
      <header className="flex flex-col gap-2">
        <h2 className="text-[clamp(48px,6vw,96px)]/[0.9] font-[650] tracking-[-0.045em] scroll-driven:animate-journey-ink scroll-driven:[animation-range:entry_0%_cover_35%] scroll-driven:[animation-timeline:view()]">
          {props.name}
        </h2>
        <p className="font-mono text-xs text-black/50">{props.category}</p>
      </header>
      <div className="flex flex-col gap-12">
        <div className="max-w-[44ch] text-[clamp(20px,1.8vw,28px)]/[1.35] tracking-[-0.01em] text-pretty">
          {props.story}
        </div>
        {props.facts.length > 0 ? (
          <dl className="grid grid-cols-2 gap-8 lg:grid-cols-4">
            {props.facts.map((fact) => (
              <div key={fact.label} className="flex flex-col gap-1">
                <dt className="font-mono text-xs text-black/50">{fact.label}</dt>
                {fact.values.map((value) => (
                  <dd key={value} className="text-lg/snug">
                    {value}
                  </dd>
                ))}
              </div>
            ))}
          </dl>
        ) : null}
        {props.links.length > 0 ? (
          <p className="flex flex-wrap gap-x-8 gap-y-2 text-lg">
            {props.links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="underline decoration-[0.06em] underline-offset-[0.14em] hover:text-[oklch(0.5_0.2_265)]"
              >
                {link.label}
              </a>
            ))}
          </p>
        ) : null}
        {props.children ? <div>{props.children}</div> : null}
      </div>
    </section>
  );
}

/**
 * One project inside a case study, closed to its title until asked for. A picture of an
 * interface is `illustration`: hidden from assistive tech and out of the tab order. A live
 * piece, like a session to try, is not.
 */
export function CaseSection(props: {
  title: string;
  story: string;
  open?: boolean;
  illustration?: boolean;
  children: ReactNode;
}) {
  return (
    <details
      open={props.open}
      className="border-t border-black/10 details-content:h-0 details-content:overflow-clip last:border-b open:details-content:h-auto motion-safe:details-content:transition-[height,content-visibility] motion-safe:details-content:transition-discrete motion-safe:details-content:duration-360 motion-safe:details-content:ease-[cubic-bezier(0.32,0.72,0,1)]"
    >
      <summary className="flex cursor-pointer list-none items-baseline justify-between gap-6 py-4 text-2xl/snug tracking-[-0.01em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current [&::-webkit-details-marker]:hidden">
        {props.title}
      </summary>
      <div className="flex flex-col gap-6 pb-10">
        <p className="max-w-[56ch] text-lg/snug text-pretty text-black/75">{props.story}</p>
        <div
          className="grid place-items-center rounded-lg bg-black/[0.035] p-[clamp(16px,4vw,56px)]"
          aria-hidden={props.illustration || undefined}
          inert={props.illustration}
        >
          {props.children}
        </div>
      </div>
    </details>
  );
}
