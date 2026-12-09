import { getChecklist, getRule, listRuleTopics } from "@/lib/content";
import { FRAMEWORKS, STEP_IDS, SURFACES, buildPolishPass } from "@/lib/polish";

export const SERVER_INSTRUCTIONS = `UI Polish runs a universal frontend craft sweep from your coding agent — elevating spacing, typography, contrast, states, accessibility, motion, responsive layout and copy while preserving the project's own brand and design system.

Call polish to run the ordered sweep over the user's frontend (marketing sites, dashboards, SaaS, e-commerce, mobile web, internal tools, AI apps). Pass scope, paths, framework, surface, or focus when known. Consolidate duplicated primitives into the project's own components and tokens; never overwrite the project's visual identity.

During the sweep or before writing new UI, call get_rules(topic) for concrete checks on foundations, typography, spacing, surfaces, states, accessibility, motion, copy, antipatterns, or checklist.`;

type Tool = {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
};

export const TOOLS: Tool[] = [
  {
    name: "polish",
    description:
      "Call polish to run a universal frontend craft sweep over the user's project: consolidate duplicated UI primitives into the project's own system and apply craft rules (spacing, typography, contrast, states, accessibility, motion, responsive, copy) without overwriting the project's brand.",
    inputSchema: {
      type: "object",
      properties: {
        scope: {
          type: "string",
          description: 'What to polish, e.g. "whole app", a route ("/settings"), or a component ("CheckoutForm").',
        },
        paths: {
          type: "array",
          items: { type: "string" },
          description: "Optional file paths or globs to focus the pass on.",
        },
        framework: {
          type: "string",
          enum: [...FRAMEWORKS],
          description: "Frontend stack if known (react, next, vue, svelte, html, tailwind, other).",
        },
        surface: {
          type: "string",
          enum: [...SURFACES],
          description:
            "Kind of frontend surface (marketing, dashboard, saas, ecommerce, mobile-web, internal-tool, ai-app, other). AI interface checks are included only when surface is ai-app.",
        },
        focus: {
          type: "array",
          items: { type: "string", enum: [...STEP_IDS] },
          description: `Optional subset of step ids to run: ${STEP_IDS.join(", ")}.`,
        },
      },
    },
  },
  {
    name: "get_rules",
    description:
      "Framework-agnostic, brand-neutral UI Polish craft rules for foundations, typography, spacing, surfaces, states, accessibility, motion, copy and anti-patterns. Pass a topic for one file; omit it for the pre-ship checklist and list of topics.",
    inputSchema: {
      type: "object",
      properties: {
        topic: {
          type: "string",
          description: "One of: accessibility, antipatterns, copy, foundations, motion, spacing, states, surfaces, typography, checklist.",
        },
      },
    },
  },
];

type ToolResult = { content: { type: "text"; text: string }[]; isError?: boolean };

const text = (t: string, isError = false): ToolResult => ({
  content: [{ type: "text", text: t }],
  ...(isError ? { isError } : {}),
});

const rulesCache = new Map<string, ToolResult>();

async function getRules(topic: unknown): Promise<ToolResult> {
  const key = typeof topic === "string" && topic ? topic : "__default__";
  const hit = rulesCache.get(key);
  if (hit) return hit;

  let res: ToolResult;
  if (topic === "checklist") res = text(await getChecklist());
  else {
    const topics = await listRuleTopics();
    if (typeof topic === "string" && topic) {
      const rule = await getRule(topic);
      if (rule) {
        res = text(rule);
      } else {
        return text(`No rules topic "${topic}". Topics: ${[...topics, "checklist"].join(", ")}.`, true);
      }
    } else {
      res = text(
        [
          `Topics: ${topics.join(", ")}. Call get_rules with one for its full rules.`,
          await getChecklist(),
        ].join("\n\n"),
      );
    }
  }
  rulesCache.set(key, res);
  return res;
}

export async function callTool(name: string, args: Record<string, unknown>): Promise<ToolResult | null> {
  switch (name) {
    case "polish":
      return text(buildPolishPass(args));
    case "get_rules":
      return getRules(args.topic);
    default:
      return null;
  }
}
