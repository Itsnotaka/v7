import type { Metadata } from "next";

import { getSignatureWall } from "~/lib/signature-wall";

import { CanopyHero } from "../canopy-hero";

export const metadata: Metadata = {
  title: "Canopy",
  description: "Merged Swiss mark hero and unfolded note canopy, from Paper /canopy.",
};

/**
 * Live implementation of the "Canopy · /canopy (Implementation)" artboards in Paper
 * (01 rest, 01b hover foil states, 01c unfolded note + guestbook wall).
 */
export default async function CanopyPage() {
  const signatures = await getSignatureWall();

  return <CanopyHero signatures={signatures} />;
}
