import type { ReactNode } from "react";

/**
 * One page of the site as the gallery draws it, rendered on the server. `face` is the card in
 * the gallery and the first screen once the page opens; `sections` follow it as the page
 * scrolls. A `live` page has no sections: its face is the page, usable where it stands, and
 * it is the first screen of the journey. `title` names the page for assistive tech only.
 */
export type Page = {
  id: string;
  title: string;
  href: string;
  face: ReactNode;
} & ({ live: true } | { live?: false; sections: ReactNode });
