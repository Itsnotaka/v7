import { notFound } from "next/navigation";

import { getSourceFile, getSourceFiles } from "~/features/home/ide-project";

export async function GET(_request: Request, { params }: RouteContext<"/source/[...path]">) {
  const { path } = await params;
  const text = getSourceFile(path.map(decodeURIComponent).join("/"));
  if (text === undefined) notFound();

  return new Response(text, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "X-Robots-Tag": "noindex" },
  });
}

export function generateStaticParams() {
  return getSourceFiles().map((file) => ({ path: file.split("/") }));
}
