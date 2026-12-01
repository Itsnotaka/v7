import type { ReactNode } from "react";

import { sectionAnchor } from "~/features/sheet/section";
import { cn } from "~/lib/cn";
import { slugify } from "~/lib/content";

/**
 * One of About's parts after the opening: Experience, Education, Shots. Its id is
 * `slugify(title)`, the same slug `getChapters()` links to. `quiet` keeps the heading for screen
 * readers only.
 */
export function Part(props: {
  title: string;
  quiet?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const anchor = sectionAnchor(slugify(props.title));

  return (
    <section
      {...anchor}
      aria-labelledby={`${anchor.id}-title`}
      className={cn("scroll-mt-28", props.className)}
    >
      <h2
        id={`${anchor.id}-title`}
        className={
          props.quiet
            ? "sr-only"
            : "border-b border-chapter-rule pb-2.5 text-[0.8125rem]/[1.125rem] font-medium text-journey-text/70"
        }
      >
        {props.title}
      </h2>
      {props.children}
    </section>
  );
}
