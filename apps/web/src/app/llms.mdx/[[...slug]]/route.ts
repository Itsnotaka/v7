import { notFound } from "next/navigation";

import { getLlmsPage, getLlmsPages, renderPage } from "~/lib/llms";

/** Target of the `*.md` rewrite and the proxy's `Accept: text/markdown` rewrite. */
export async function GET(_request: Request, { params }: RouteContext<"/llms.mdx/[[...slug]]">) {
  const { slug = [] } = await params;
  const page = getLlmsPage(slug.length === 1 && slug[0] === "index" ? [] : slug);

  if (!page) notFound();

  return new Response(await renderPage(page), {
    headers: { "Content-Type": "text/markdown; charset=utf-8", Vary: "Accept" },
  });
}

export function generateStaticParams() {
  return getLlmsPages().map((page) => ({ slug: page.slugs.length ? page.slugs : ["index"] }));
}
