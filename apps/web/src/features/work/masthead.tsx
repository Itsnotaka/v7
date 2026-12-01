import { ViewTransition } from "react";

import { Outbound } from "~/components/ui/outbound";
import { compAi, firetiger, nyte, partykit, type Artwork } from "~/content/logo-artwork";

import { Scrap } from "./scrap";

const logos: Partial<Record<string, { artwork: Artwork; className: string; wordmark?: string }>> = {
  nyte: { artwork: nyte, className: "size-9", wordmark: "Nyte" },
  "comp-ai": { artwork: compAi, className: "w-40" },
  firetiger: { artwork: firetiger, className: "size-10", wordmark: "Firetiger" },
  partykit: { artwork: partykit, className: "w-31" },
};

export function WorkMasthead(props: {
  slug: string;
  title: string;
  kicker: string;
  lede: string;
  link?: { href: string; label: string };
}) {
  const logo = logos[props.slug];

  return (
    <header className="flex flex-col items-center px-5 pt-20 pb-14 text-center text-ink sm:pt-24">
      <ViewTransition name={`work-${props.slug}`} share="scrap" default="none">
        <Scrap>
          <h1 className="flex items-center gap-2.5 text-type">
            {logo ? (
              <>
                <Logo artwork={logo.artwork} className={logo.className} />
                {logo.wordmark ? (
                  <span className="text-section font-medium">{logo.wordmark}</span>
                ) : (
                  <span className="sr-only">{props.title}</span>
                )}
              </>
            ) : (
              <span className="text-heading font-medium">{props.title}</span>
            )}
          </h1>
        </Scrap>
      </ViewTransition>

      <p className="pt-7 font-mono text-kicker text-ink/90">{props.kicker}</p>
      <p className="max-w-200 pt-7 text-heading font-medium text-balance sm:text-title">
        {props.lede}
      </p>
      {props.link ? (
        <p className="pt-6 text-caption font-medium">
          <Outbound href={props.link.href}>{props.link.label}</Outbound>
        </p>
      ) : null}
    </header>
  );
}

function Logo(props: { artwork: Artwork; className: string }) {
  return (
    <svg
      viewBox={props.artwork.viewBox}
      aria-hidden="true"
      className={props.className}
      overflow="hidden"
    >
      {props.artwork.shapes.map((shape) => {
        if (shape.stroke) {
          return (
            <path
              key={shape.d}
              d={shape.d}
              fill="none"
              stroke="currentColor"
              strokeWidth={shape.stroke}
              strokeLinecap="round"
            />
          );
        }
        if (shape.shade) {
          return (
            <path key={shape.d} d={shape.d} className="fill-paper" fillOpacity={shape.shade} />
          );
        }

        return <path key={shape.d} d={shape.d} fill="currentColor" />;
      })}
    </svg>
  );
}
