import { ruleTopics } from "@/lib/api/catalog";
import { CACHED, json, methodNotAllowed, preflight } from "@/lib/api/respond";
import { abs } from "@/lib/seo/site";

export const runtime = "nodejs";
export const dynamic = "force-static";

let cachedPayload: { topics: { topic: string; url: string }[] } | null = null;

export async function GET() {
  if (!cachedPayload) {
    const topics = await ruleTopics();
    cachedPayload = { topics: topics.map((topic) => ({ topic, url: abs(`/api/rules/${topic}`) })) };
  }
  return json(cachedPayload, { headers: CACHED });
}

export { preflight as OPTIONS, methodNotAllowed as POST, methodNotAllowed as PUT, methodNotAllowed as PATCH, methodNotAllowed as DELETE };
