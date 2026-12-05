import {
  getChecklist,
  getComponentFiles,
  getComponentGuide,
  getComponentMeta,
  getRule,
  getShadcn,
  getTailwind,
  getTokens,
  installLine,
  listComponents,
  listRuleTopics,
  packagesOf,
  type ComponentMeta,
} from "@/lib/content";
import { FRAMEWORKS, STEP_IDS, SURFACES, buildPolishPass } from "@/lib/polish";

export const SERVER_INSTRUCTIONS = `UI Polish polishes any frontend from your coding agent.

Call polish to run a structured, ordered polish pass over the user's frontend (marketing sites, dashboards, SaaS, e-commerce, mobile web, internal tools, AI apps). Pass scope, paths, framework, surface, or focus when known. Make changes in the user's own stack and conventions; do not force-install UI Polish components.

During a polish pass or before writing new UI, call get_rules(topic) for concrete values on foundations, typography, spacing, surfaces, states, motion, antipatterns, tokens, checklist, tailwind, or shadcn.

When the project uses React and the user wants ready-made components, call list_components and get_component(name). Write every file it returns, keeping the relative paths, and add foundation/tokens.css once (or map --ui-* tokens onto existing variables). Pass tailwind: true in Tailwind CSS v4 projects.`;

type Tool = {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
};

export const TOOLS: Tool[] = [
  {
    name: "polish",
    description:
      "Call polish to run an ordered design polish pass over the user's frontend (any framework or surface). Returns concrete steps to inspect, fix issues in the user's own stack and conventions, load relevant get_rules topics, and finish with a short report.",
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
      "Framework-agnostic UI Polish design rules with concrete values for foundations, typography, spacing, surfaces, states, motion and anti-patterns. Pass a topic for one file; omit it for tokens, the pre-ship checklist and the list of topics.",
    inputSchema: {
      type: "object",
      properties: {
        topic: {
          type: "string",
          description:
            "One of: antipatterns, foundations, motion, spacing, states, surfaces, typography, tokens, checklist, tailwind (setup for Tailwind CSS v4 projects), shadcn (using the components on a shadcn/ui theme).",
        },
      },
    },
  },
  {
    name: "list_components",
    description:
      "List every optional UI Polish React component with a one-line summary and version. Only use when the project is React and the user wants ready-made components.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "get_component",
    description:
      "Get the React code and guide for one UI Polish component: when and when not to use it, every state, motion specs, accessibility notes, dependencies and npm packages to install.",
    inputSchema: {
      type: "object",
      properties: {
        name: { type: "string", description: "Component name from list_components, e.g. button." },
        stack: { type: "string", enum: ["react"], description: "Target stack. Only react (CSS modules) for now." },
        tailwind: {
          type: "boolean",
          description:
            "True for a Tailwind CSS v4 project: each CSS module comes inside Tailwind's components layer, so utility classes passed in className override it. Leave out otherwise.",
        },
      },
      required: ["name"],
    },
  },
];

type ToolResult = { content: { type: "text"; text: string }[]; isError?: boolean };

const text = (t: string, isError = false): ToolResult => ({
  content: [{ type: "text", text: t }],
  ...(isError ? { isError } : {}),
});

/** `events` collects anonymous usage counts. */
export type CallContext = { events?: string[] };

// Module-level memoization for static tool responses: zero disk I/O and no
// repeated formatting across calls.
const rulesCache = new Map<string, ToolResult>();
let componentListResult: ToolResult | null = null;
const componentCache = new Map<string, ToolResult>();

async function getRules(topic: unknown): Promise<ToolResult> {
  const key = typeof topic === "string" && topic ? topic : "__default__";
  const hit = rulesCache.get(key);
  if (hit) return hit;

  let res: ToolResult;
  if (topic === "tokens") res = text(await getTokens());
  else if (topic === "checklist") res = text(await getChecklist());
  else if (topic === "tailwind") res = text(await getTailwind());
  else if (topic === "shadcn") res = text(await getShadcn());
  else {
    const topics = await listRuleTopics();
    if (typeof topic === "string" && topic) {
      const rule = await getRule(topic);
      if (rule) {
        res = text(rule);
      } else {
        return text(`No rules topic "${topic}". Topics: ${[...topics, "tokens", "checklist", "tailwind", "shadcn"].join(", ")}.`, true);
      }
    } else {
      res = text(
        [
          `Topics: ${topics.join(", ")}. Call get_rules with one for its full rules.`,
          "## tokens.css",
          "```css\n" + (await getTokens()) + "```",
          await getChecklist(),
        ].join("\n\n"),
      );
    }
  }
  rulesCache.set(key, res);
  return res;
}

function kindOf(c: ComponentMeta) {
  return c.kit === "agent" ? " (AI interfaces)" : "";
}

async function listAll(): Promise<ToolResult> {
  if (componentListResult) return componentListResult;
  const components = (await listComponents()).filter((c) => !c.primitive);
  const line = (c: ComponentMeta) => `- ${c.name}${kindOf(c)}, v${c.version}: ${c.summary}`;
  componentListResult = text(components.map(line).join("\n"));
  return componentListResult;
}

// Depth-first so dependencies are written before the files that import them.
export async function collect(name: string, seen = new Set<string>()): Promise<ComponentMeta[]> {
  if (seen.has(name)) return [];
  seen.add(name);
  const meta = await getComponentMeta(name);
  if (!meta) return [];
  const deps = (await Promise.all(meta.dependencies.map((d) => collect(d, seen)))).flat();
  return [...deps, meta];
}

async function getComponent(name: unknown, stack: unknown, tailwind: unknown, ctx: CallContext): Promise<ToolResult> {
  if (typeof name !== "string" || !name) return text("Pass a component name, e.g. button.", true);
  if (stack !== undefined && stack !== "react") return text(`Stack "${stack}" isn't supported yet. Use react.`, true);

  const meta = await getComponentMeta(name);
  if (!meta) {
    const names = (await listComponents()).filter((c) => !c.primitive).map((c) => c.name);
    return text(`No component "${name}". Components: ${names.join(", ")}.`, true);
  }
  const tw = tailwind === true;
  ctx.events?.push(`component.${meta.name}.served`, ...(tw ? ["component.tailwind"] : []));

  const key = `${meta.name}:${tw ? "tw" : "plain"}`;
  const hit = componentCache.get(key);
  if (hit) return hit;

  const parts = await collect(name);
  const install = installLine(packagesOf(parts));
  const sections = await Promise.all(
    parts.map(async (part) => {
      const files = await getComponentFiles(part.name, { tailwind: tw });
      return files
        .map((f) => {
          const lang = f.path.endsWith(".css") ? "css" : f.path.endsWith(".ts") ? "ts" : "tsx";
          return `### ${f.path}\n\n\`\`\`${lang}\n${f.content}\`\`\``;
        })
        .join("\n\n");
    }),
  );
  const where = `Write each file below at the path shown, under the project's components directory (for example components/ui/${parts[0].name}/...). The relative imports between them depend on those paths. The components read --ui-* tokens only; add foundation/tokens.css once (get_rules topic "tokens") or map those roles onto existing variables.`;

  const res = text(
    [
      `# ${meta.title} v${meta.version}`,
      ...(install
        ? [
            `Install its package${packagesOf(parts).length > 1 ? "s" : ""} first (pnpm, yarn and bun work too): \`${install}\`. The behavior (focus, keyboard, positioning, dismissal) comes from Base UI; the look, motion and states are in the files below.`,
          ]
        : []),
      where +
        (tw
          ? ` These CSS modules are in Tailwind's components layer, so utility classes in className override them. Set up the bridge once if the project doesn't have it (get_rules topic "tailwind").`
          : ""),
      await getComponentGuide(name),
      "## Files",
      ...sections,
    ].join("\n\n"),
  );
  componentCache.set(key, res);
  return res;
}

export async function callTool(
  name: string,
  args: Record<string, unknown>,
  ctx: CallContext = {},
): Promise<ToolResult | null> {
  if (TOOLS.some((t) => t.name === name)) ctx.events?.push(`tool.${name}`);
  switch (name) {
    case "polish":
      return text(buildPolishPass(args));
    case "get_rules":
      return getRules(args.topic);
    case "list_components":
      return listAll();
    case "get_component":
      return getComponent(args.name, args.stack, args.tailwind, ctx);
    default:
      return null;
  }
}
