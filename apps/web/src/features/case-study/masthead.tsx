import { ViewTransition } from "react";

import { getBrand, Mark } from "./marks";
import { Scrap } from "./scrap";

/**
 * The top of a case study, on the blue: the torn scrap with the study's logo (or its number and
 * name when it has none) as the page's title, the kicker and the lede in white. The scrap carries the view-transition name the sheet's tile has, `experience-{slug}`,
 * so the tile becomes it.
 */
export function Masthead(props: {
  slug: string;
  title: string;
  kicker: string;
  lede: string;
  number: string;
}) {
  const brand = getBrand(props.slug);

  return (
    <header className="flex flex-col items-center px-5 pt-20 pb-14 text-center text-journey-ink sm:pt-24">
      <ViewTransition name={`experience-${props.slug}`} share="scrap" default="none">
        <Scrap>
          <h1 className="flex items-center gap-2.5 text-journey-text">
            {brand ? (
              <>
                <Mark artwork={brand.scrap.artwork} className={brand.scrap.className} />
                {brand.scrap.wordmark ? (
                  <span className="text-[28px]/8 font-medium tracking-[-0.02em]">
                    {brand.scrap.wordmark}
                  </span>
                ) : (
                  <span className="sr-only">{props.title}</span>
                )}
              </>
            ) : (
              <>
                {props.number ? (
                  <span className="pt-0.5 text-sm font-semibold tabular-nums">{props.number}</span>
                ) : null}
                <span className="text-2xl/7.5 font-medium tracking-[-0.02em]">{props.title}</span>
              </>
            )}
          </h1>
        </Scrap>
      </ViewTransition>

      <p className="pt-7 font-chapter-mono text-[13px]/4 tracking-[0.04em] text-journey-ink/90">
        {props.kicker}
      </p>
      <p className="max-w-200 pt-7 text-2xl/8 font-medium tracking-[-0.02em] text-balance sm:text-[32px]/10">
        {props.lede}
      </p>
    </header>
  );
}
