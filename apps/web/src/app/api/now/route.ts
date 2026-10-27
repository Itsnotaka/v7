import { getNow } from "~/lib/now";

export async function GET() {
  return Response.json(await getNow(), { headers: { "Cache-Control": "no-store" } });
}
