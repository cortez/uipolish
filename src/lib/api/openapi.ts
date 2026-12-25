import { ruleTopics } from "@/lib/api/catalog";
import { FRAMEWORKS, MODES, STEP_IDS, SURFACES } from "@/lib/polish";
import { GITHUB_URL, SITE_NAME, abs, siteUrl } from "@/lib/seo/site";

// OpenAPI 3.1 for the read-only REST API.

const ref = (name: string) => ({ $ref: `#/components/schemas/${name}` });
const jsonBody = (schema: object, description: string) => ({ description, content: { "application/json": { schema } } });
const error = (description: string) => jsonBody(ref("ApiError"), description);

let cachedSpec: Record<string, unknown> | null = null;

export async function openApiDocument() {
  if (cachedSpec) return cachedSpec;
  const topics = await ruleTopics();

  cachedSpec = {
    openapi: "3.1.0",
    info: {
      title: `${SITE_NAME} API`,
      version: "2.1.0",
      summary: "Framework-agnostic, brand-neutral frontend craft rules and polish sweep as JSON.",
      description: `Read-only access to the ${SITE_NAME} polish sweep and craft rules: the same content the MCP server at ${abs("/mcp")} serves. Every error is JSON with a stable \`code\`, a \`message\` and a \`hint\`.`,
      contact: { name: SITE_NAME, url: GITHUB_URL },
      license: { name: "MIT", identifier: "MIT" },
    },
    servers: [{ url: siteUrl() }],
    externalDocs: { description: "Docs", url: abs("/llms.txt") },
    tags: [{ name: "rules", description: "Framework-agnostic craft rules, pre-ship checklist and polish sweep." }],
    paths: {
      "/api/rules": {
        get: {
          operationId: "listRuleTopics",
          tags: ["rules"],
          summary: "List rule topics",
          description: "The craft-rule topics, plus polish (the ordered frontend polish sweep) and checklist (yes/no checks before calling UI done).",
          responses: {
            "200": jsonBody({ type: "object", required: ["topics"], properties: { topics: { type: "array", items: ref("RuleTopic") } } }, "The topics."),
          },
        },
      },
      "/api/rules/{topic}": {
        get: {
          operationId: "getRule",
          tags: ["rules"],
          summary: "Get the rules for one topic (or a tailored polish pass)",
          description:
            "Concrete checks and guidance for one topic, as Markdown. When topic is `polish`, optional query parameters (`mode`, `framework`, `surface`, `focus`, `scope`, `paths`, `includeRules`) tailor the generated pass or read-only audit.",
          parameters: [
            { name: "topic", in: "path", required: true, description: "Topic from listRuleTopics.", schema: { type: "string", enum: topics } },
            { name: "mode", in: "query", required: false, description: 'For topic=polish: "fix" (default) or "review" (read-only audit).', schema: { type: "string", enum: [...MODES] } },
            { name: "framework", in: "query", required: false, description: "For topic=polish: frontend stack.", schema: { type: "string", enum: [...FRAMEWORKS] } },
            { name: "surface", in: "query", required: false, description: "For topic=polish: kind of UI surface.", schema: { type: "string", enum: [...SURFACES] } },
            { name: "focus", in: "query", required: false, description: `For topic=polish: comma-separated step ids (${STEP_IDS.join(", ")}).`, schema: { type: "string" } },
            { name: "scope", in: "query", required: false, description: "For topic=polish: target route, flow or component.", schema: { type: "string" } },
            { name: "paths", in: "query", required: false, description: "For topic=polish: comma-separated file paths or globs.", schema: { type: "string" } },
            { name: "includeRules", in: "query", required: false, description: "For topic=polish: bundle active craft rule Markdown files in the same response.", schema: { type: "boolean" } },
          ],
          responses: {
            "200": jsonBody(ref("Rule"), "The rules."),
            "404": error("No such topic (code topic_not_found). Includes available topics."),
          },
        },
      },
    },
    components: {
      schemas: {
        RuleTopic: {
          type: "object",
          required: ["topic", "url"],
          properties: { topic: { type: "string" }, url: { type: "string", format: "uri" } },
        },
        Rule: {
          type: "object",
          required: ["topic", "format", "content"],
          properties: {
            topic: { type: "string" },
            format: { type: "string", enum: ["markdown"] },
            content: { type: "string" },
          },
        },
        ApiError: {
          type: "object",
          required: ["error"],
          properties: {
            error: {
              type: "object",
              required: ["code", "message", "hint", "docs"],
              properties: {
                code: {
                  type: "string",
                  description: "Stable identifier to branch on.",
                  enum: ["not_found", "method_not_allowed", "topic_not_found"],
                },
                message: { type: "string", description: "What went wrong." },
                hint: { type: "string", description: "How to fix the request." },
                docs: { type: "string", format: "uri" },
                available: { type: "array", items: { type: "string" }, description: "Valid topics, on a not-found error." },
              },
            },
          },
        },
      },
    },
  };
  return cachedSpec;
}
