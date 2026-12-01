import type { ReactNode } from "react";

import Link from "next/link";

import type { Href } from "~/features/sheet/chapters";

/**
 * One line under the sheet's peeled corner: a chapter's number (empty for back matter and for works
 * that have a page but no chapter yet), its title, and for a work its kind and owner.
 */
export type WhatEntry = { number: string; title: string; href: Href; detail?: string };

/** What the peeled corner uncovers: the toybox of works with no tile on the sheet, then the other pages. */
export type WhatEntries = { toybox: readonly WhatEntry[]; pages: readonly WhatEntry[] };

const sheet = ["nav-forward", "sheet"];

/**
 * A link to an entry, carrying `nav-forward` and `sheet` so the page's paper rises over the
 * stage. `onClick` lets the corner fold back down as it goes.
 */
export function EntryLink(props: {
  entry: WhatEntry;
  className?: string;
  onClick?: () => void;
  children: ReactNode;
}) {
  return (
    <Link
      href={props.entry.href}
      transitionTypes={sheet}
      onClick={props.onClick}
      className={props.className}
    >
      {props.children}
    </Link>
  );
}
