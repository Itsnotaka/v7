import type { Metadata } from "next";

import { Hero } from "~/features/home/hero";
import { markdownUrl } from "~/lib/llms";

export const metadata: Metadata = {
  alternates: { types: { "text/markdown": markdownUrl([]) } },
};

export default function Page() {
  return <Hero />;
}
