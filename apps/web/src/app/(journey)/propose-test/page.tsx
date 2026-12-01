import type { Metadata } from "next";

import { getSignatureWall } from "~/lib/signature-wall";

import "@nyte-ai/ui/ui.css";

import { Journey } from "../journey";
import { getGalleryPages } from "../site";

export const metadata: Metadata = {
  title: "Page index test",
  robots: { index: false, follow: false },
};

/**
 * The home page with the page index from the /propose recommendation: every page named along
 * the top, the one in view marked, and a flight to any of them. For a side-by-side test with /.
 */
export default async function ProposeTestPage() {
  const [pages, signatures] = await Promise.all([getGalleryPages(), getSignatureWall()]);

  return <Journey pages={pages} signatures={signatures} index />;
}
