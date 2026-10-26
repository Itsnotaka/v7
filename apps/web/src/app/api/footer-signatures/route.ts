import { getFooterSignatureLimit, listFooterSignatures } from "~/lib/footer-signatures";

export async function GET() {
  const [items, limit] = await Promise.all([listFooterSignatures(), getFooterSignatureLimit()]);

  return Response.json(
    { items, limit },
    {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
        Pragma: "no-cache",
        Expires: "0",
      },
    },
  );
}
