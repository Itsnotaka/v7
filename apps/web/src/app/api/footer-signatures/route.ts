import { toFooterSignature } from "~/lib/footer-signature";
import { getFooterSignatureLimit, listFooterSignatures } from "~/lib/footer-signatures";

export async function GET() {
  const [items, limit] = await Promise.all([listFooterSignatures(), getFooterSignatureLimit()]);

  return Response.json(
    { items: items.map(toFooterSignature), limit },
    { headers: { "Cache-Control": "no-store" } },
  );
}
