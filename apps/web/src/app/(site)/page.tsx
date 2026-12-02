import type { Metadata } from "next";

import { getIdeProject } from "~/features/home/ide-project";
import { Sheet } from "~/features/home/sheet";
import { getWhatEntries } from "~/features/home/what-entries";
import { getSignatureWall } from "~/features/stage/signatures";
import { markdownUrl } from "~/lib/llms";

export const metadata: Metadata = {
  alternates: { types: { "text/markdown": markdownUrl([]) } },
};

export default async function HomePage() {
  return (
    <Sheet
      signatures={await getSignatureWall()}
      what={getWhatEntries()}
      project={getIdeProject()}
    />
  );
}
