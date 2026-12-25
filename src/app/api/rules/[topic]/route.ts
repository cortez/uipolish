import { rule, ruleTopics } from "@/lib/api/catalog";
import { apiError, CACHED, json, methodNotAllowed, preflight } from "@/lib/api/respond";
import { buildPolishPassWithRules } from "@/lib/mcp/tools";

export const runtime = "nodejs";

export async function GET(request: Request, { params }: { params: Promise<{ topic: string }> }) {
  const { topic } = await params;

  if (topic === "polish") {
    const url = new URL(request.url);
    if (url.searchParams.size > 0) {
      const focusParam = url.searchParams.get("focus");
      const pathsParam = url.searchParams.get("paths");
      const inc = url.searchParams.get("includeRules") ?? url.searchParams.get("include_rules");
      const content = await buildPolishPassWithRules({
        scope: url.searchParams.get("scope") ?? undefined,
        framework: url.searchParams.get("framework") ?? undefined,
        surface: url.searchParams.get("surface") ?? undefined,
        mode: url.searchParams.get("mode") ?? undefined,
        focus: focusParam ? focusParam.split(",") : undefined,
        paths: pathsParam ? pathsParam.split(",") : undefined,
        includeRules: inc === "true" || inc === "1",
      });
      return json({ topic, format: "markdown" as const, content }, { headers: CACHED });
    }
  }

  const found = await rule(topic);
  if (!found) {
    return apiError(404, "topic_not_found", `No rules topic "${topic}".`, "Use a topic from GET /api/rules.", {
      available: await ruleTopics(),
    });
  }
  return json({ topic, ...found }, { headers: CACHED });
}

export { preflight as OPTIONS, methodNotAllowed as POST, methodNotAllowed as PUT, methodNotAllowed as PATCH, methodNotAllowed as DELETE };
