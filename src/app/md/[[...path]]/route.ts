import { listRuleTopics } from "@/lib/content";
import { markdownFor, notFoundMarkdown } from "@/lib/seo/markdown-pages";

export const runtime = "nodejs";

export async function generateStaticParams() {
  const topics = await listRuleTopics();
  return [
    { path: [] },
    { path: ["skill"] },
    { path: ["rules"] },
    { path: ["docs", "polish"] },
    { path: ["rules", "checklist"] },
    ...topics.map((t) => ({ path: ["rules", t] })),
  ];
}

// The Markdown twin of every page. src/proxy.ts rewrites a page request
// here when it asks for text/markdown or ends in .md; /md/<path> works
// directly too. Known paths prerender statically at build time; an unknown
// path answers 404 with a Markdown body that says where to go instead.
export async function GET(_request: Request, { params }: { params: Promise<{ path?: string[] }> }) {
  const segments = (await params).path ?? [];
  const path = "/" + segments.join("/");
  const body = await markdownFor(path);
  return new Response(body ?? notFoundMarkdown(path), {
    status: body ? 200 : 404,
    headers: {
      "content-type": "text/markdown; charset=utf-8",
      vary: "Accept",
      "cache-control": body ? "public, s-maxage=86400, stale-while-revalidate=604800" : "no-store",
      "x-robots-tag": "noindex",
    },
  });
}
