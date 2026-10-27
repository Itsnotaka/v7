import { renderFull } from "~/lib/llms";

export async function GET() {
  return new Response(await renderFull(), {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
}
