import { listRuleTopics } from "@/lib/content";
import { markdownFor, notFoundMarkdown } from "@/lib/seo/markdown-pages";
import { abs } from "@/lib/seo/site";

export const runtime = "nodejs";

const HTML_CANONICALS = new Set(["/", "/docs/polish"]);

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
  const clean = path.replace(/\/+$/, "") || "/";
  const body = await markdownFor(clean);
  const headers: Record<string, string> = {
    "content-type": "text/markdown; charset=utf-8",
    "access-control-allow-origin": "*",
    vary: "Accept",
    "cache-control": body ? "public, s-maxage=86400, stale-while-revalidate=604800" : "no-store",
    "x-robots-tag": "noindex",
  };
  if (body && HTML_CANONICALS.has(clean)) {
    headers.link = `<${abs(clean)}>; rel="canonical"`;
  }
  return new Response(body ?? notFoundMarkdown(path), {
    status: body ? 200 : 404,
    headers,
  });
}
