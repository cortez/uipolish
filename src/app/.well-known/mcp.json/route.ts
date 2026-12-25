import { PROMPTS, TOOLS } from "@/lib/mcp/tools";
import { GITHUB_URL, SITE_NAME, SITE_VERSION, abs, siteUrl } from "@/lib/seo/site";

export const dynamic = "force-static";

export function GET() {
  const card = {
    name: "com.uipolish/mcp",
    title: SITE_NAME,
    version: SITE_VERSION,
    description: "Polish any frontend from your coding agent without touching your brand.",
    websiteUrl: siteUrl(),
    documentationUrl: abs("/docs/polish"),
    license: "MIT",
    repository: {
      url: GITHUB_URL,
      source: "github",
    },
    remotes: [
      {
        type: "streamable-http",
        url: abs("/mcp"),
      },
    ],
    authentication: {
      required: false,
    },
    tools: TOOLS.map((t) => ({ name: t.name, description: t.description })),
    prompts: PROMPTS.map((p) => ({ name: p.name, description: p.description })),
  };

  return new Response(JSON.stringify(card, null, 2) + "\n", {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "access-control-allow-origin": "*",
      "cache-control": "public, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}
