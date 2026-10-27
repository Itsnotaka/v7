import { getFooterSignatureSvg } from "~/lib/footer-signatures";

/**
 * One signature as an SVG file. The footer paints it through a CSS mask, so the markup never
 * runs as a document; the CSP and sandbox cover anyone opening the URL directly.
 */
export async function GET(
  _request: Request,
  { params }: RouteContext<"/api/footer-signatures/[id]">,
) {
  const { id } = await params;
  const svg = await getFooterSignatureSvg(id);

  if (!svg) return new Response("Not found", { status: 404 });

  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=31536000, immutable",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
