import { NextResponse, type NextRequest } from "next/server";

/**
 * Content negotiation, after fumadocs: an agent that prefers `text/markdown` over `text/html` gets
 * the page's Markdown twin at the same URL. The matcher only fires when `Accept` mentions
 * Markdown, so browsers never run this.
 */

function quality(accept: string, types: readonly string[]) {
  let best = 0;

  for (const part of accept.split(",")) {
    const [type = "", ...params] = part.trim().toLowerCase().split(";");
    if (!types.includes(type.trim())) continue;

    const q = params.map((param) => param.trim()).find((param) => param.startsWith("q="));
    best = Math.max(best, q ? Number(q.slice(2)) || 0 : 1);
  }

  return best;
}

function prefersMarkdown(accept: string) {
  const markdown = quality(accept, ["text/markdown", "text/x-markdown"]);

  return markdown > 0 && markdown >= quality(accept, ["text/html"]);
}

export function proxy(request: NextRequest) {
  if (!prefersMarkdown(request.headers.get("accept") ?? "")) return NextResponse.next();

  const path = request.nextUrl.pathname.replace(/\/$/, "");
  const target = new URL(`/llms.mdx${path || "/index"}`, request.nextUrl);

  return NextResponse.rewrite(target, { headers: { Vary: "Accept" } });
}

export const config = {
  matcher: [
    {
      source: "/((?!_next|api|llms|.*\\..*).*)",
      has: [{ type: "header", key: "accept", value: ".*text/(x-)?markdown.*" }],
    },
  ],
};
