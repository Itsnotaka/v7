import type { Metadata } from "next";

import { nyte } from "@workspace/data/nyte";

import { getSignatureWall } from "~/lib/signature-wall";

import { PrintStage, type StagePage } from "../print-stage";

export const metadata: Metadata = {
  title: "Canvas stage test",
  robots: { index: false, follow: false },
};

const pages = [
  { id: "daniel", title: "Daniel", href: "/about", face: "/stage/daniel.webp", age: 0 },
  { id: "nyte", title: nyte.name, href: nyte.url, face: "/stage/nyte.webp", age: 0 },
  {
    id: "comp-ai",
    title: "Comp AI",
    href: "/experiences/comp-ai",
    face: "/stage/comp-ai.webp",
    age: 0.2,
  },
  {
    id: "firetiger",
    title: "Firetiger",
    href: "/experiences/firetiger",
    face: "/stage/firetiger.webp",
    age: 0.45,
  },
  {
    id: "partykit",
    title: "PartyKit",
    href: "/experiences/partykit",
    face: "/stage/partykit.webp",
    age: 0.9,
  },
  { id: "photos", title: "Photos", href: "/photos", face: "/stage/photos.webp", age: 0 },
  { id: "writing", title: "Writing", href: "/writing", face: "/stage/writing.webp", age: 0 },
] satisfies StagePage[];

/**
 * The seven-page stage drawn on one canvas, with a switch between filters for the pages out of
 * view. For a side-by-side test with / and /propose-test.
 */
export default async function CanvasTestPage() {
  const signatures = await getSignatureWall();

  return <PrintStage pages={pages} signatures={signatures} />;
}
