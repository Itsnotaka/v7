import type { Metadata } from "next";

import { getSignatureWall } from "~/lib/signature-wall";

import { GridHero } from "../grid-hero";

export const metadata: Metadata = {
  title: "Grid",
  robots: { index: false, follow: false },
};

/** The Swiss-grid study of the home hero, from the "01 — Home hero" artboard in Paper. */
export default async function GridPage() {
  const signatures = await getSignatureWall();

  return <GridHero book signatures={signatures} className="min-h-dvh" />;
}
