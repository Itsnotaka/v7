import type { Metadata } from "next";

import { GridHero } from "~/app/(journey)/grid-hero";
import { Sheet } from "~/app/(journey)/sheet";
import { getWhatEntries } from "~/features/what/entries";
import { markdownUrl } from "~/lib/llms";
import { getSignatureWall } from "~/lib/signature-wall";

export const metadata: Metadata = {
  alternates: { types: { "text/markdown": markdownUrl([]) } },
};

export default async function HomePage() {
  const [signatures, what] = await Promise.all([getSignatureWall(), getWhatEntries()]);

  return (
    <Sheet signatures={signatures} what={what}>
      <GridHero signatures={signatures} className="size-full" />
    </Sheet>
  );
}
