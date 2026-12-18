import { skillMarkdown } from "@/lib/skill";

export const dynamic = "force-static";

export async function GET() {
  return new Response(await skillMarkdown(), {
    headers: {
      "content-type": "text/markdown; charset=utf-8",
      "access-control-allow-origin": "*",
      "cache-control": "public, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}
