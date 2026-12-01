import Link from "next/link";

import type { Href } from "~/features/sheet/chapters";

import { cn } from "~/lib/cn";

import { getBrand, Mark } from "./marks";

/**
 * A link to a case study on this site, set as a pill with the study's mark. A pill always means
 * a case study here; other pages are plain text, and links that leave the site are underlined
 * with ↗.
 */
export function CaseStudyPill(props: {
  slug: string;
  title: string;
  href: Href;
  transitionTypes?: string[];
  className?: string;
}) {
  const brand = getBrand(props.slug);

  return (
    <Link
      href={props.href}
      transitionTypes={props.transitionTypes}
      className={cn(
        "inline-flex h-6.5 shrink-0 items-center gap-1.25 rounded-full bg-journey-blue/8 text-[17px]/6.5 font-medium tracking-[-0.01em] whitespace-nowrap text-journey-blue transition-colors hover:bg-journey-blue/14 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-journey-blue",
        brand ? "pr-2 pl-1.25" : "px-2.5",
        props.className,
      )}
    >
      {brand ? <Mark artwork={brand.pill} className="h-3.75 w-auto text-journey-text" /> : null}
      {props.title}
    </Link>
  );
}
