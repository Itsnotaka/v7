import { renderIndex } from "~/lib/llms";

export function GET() {
  return new Response(renderIndex(), {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
}
