import { formatAuditMarkdown } from "@/lib/audit";
import { getChecklist, getRule, listRuleTopics } from "@/lib/content";
import { DEFAULT_POLISH_PASS, FRAMEWORKS, MODES, STEP_IDS, SURFACES, buildPolishPass } from "@/lib/polish";
import { rulesMarkdown } from "@/lib/skill";

export const SERVER_INSTRUCTIONS = `UI Polish runs a universal frontend craft sweep from your coding agent, elevating spacing, typography, contrast, states, accessibility, motion, responsive layout and copy while preserving the project's own brand and design system.

Call polish to run the ordered sweep over the user's frontend (marketing sites, dashboards, SaaS, e-commerce, mobile web, internal tools, AI apps). Pass scope, paths, framework, surface, focus, or mode ("fix" default, or "review" for a read-only severity-ranked audit) when known. Consolidate duplicated primitives into the project's own components and tokens; never overwrite the project's visual identity.

Call audit_code(code, filename?) for an instant deterministic static scan of any CSS, HTML, JSX/TSX, Vue, Svelte, or Astro snippet to catch high-signal craft bugs (transition: all, 100vh, missing :focus-visible, clickable divs, layout transitions, small mobile inputs, vague button labels, z-index sprawl).

During the sweep or before writing new UI, call get_rules(topic) (or pass topics: [...] to load multiple topics in one call) for concrete checks on foundations, typography, spacing, surfaces, states, accessibility, motion, copy, antipatterns, details (optional signature craft recipes like TextMorph label/counter morphing, ::before press scaling, CSS linear() springs, and zero-shift busy states), or checklist.`;

type Tool = {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
};

export const TOOLS: Tool[] = [
  {
    name: "polish",
    description:
      "Call polish to run a universal frontend craft sweep over the user's project: consolidate duplicated UI primitives into the project's own system and apply craft rules (spacing, typography, contrast, states, accessibility, motion, responsive, copy) without overwriting the project's brand. Pass mode: \"review\" for a read-only severity-ranked audit.",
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
          description: `Frontend stack if known (${FRAMEWORKS.join(", ")}).`,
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
        mode: {
          type: "string",
          enum: [...MODES],
          description:
            'Execution mode: "fix" (default) edits code directly and reports changes; "review" performs a read-only audit with a Severity/Before/After table.',
        },
      },
    },
  },
  {
    name: "get_rules",
    description:
      "Framework-agnostic, brand-neutral UI Polish craft rules and signature micro-detail recipes for foundations, typography, spacing, surfaces, states, accessibility, motion, copy, antipatterns, and details. Pass topic (or topics array to batch multiple in one call); omit both for the pre-ship checklist and list of topics.",
    inputSchema: {
      type: "object",
      properties: {
        topic: {
          type: "string",
          description:
            'One topic (accessibility, antipatterns, copy, details, foundations, motion, spacing, states, surfaces, typography, checklist, polish, all) or comma-separated topics.',
        },
        topics: {
          type: "array",
          items: { type: "string" },
          description: "Optional list of topics to load together in a single tool call.",
        },
      },
    },
  },
  {
    name: "audit_code",
    description:
      "Run a fast, deterministic static UI craft scan on a CSS, HTML, JSX/TSX, Vue, Svelte, or Astro snippet. Flags concrete high-signal defects (transition: all, 100vh, outline: none without :focus-visible, clickable divs, layout transitions, positive tabIndex, missing img alt, small mobile inputs, vague button labels, z-index sprawl) with line numbers and exact fixes.",
    inputSchema: {
      type: "object",
      required: ["code"],
      properties: {
        code: {
          type: "string",
          description: "Source code snippet or file contents to scan (CSS, SCSS, HTML, JSX/TSX, Vue, Svelte, Astro).",
        },
        filename: {
          type: "string",
          description: 'Optional filename for the report header, e.g. "src/components/Button.tsx".',
        },
      },
    },
  },
];

export type PromptDef = {
  name: string;
  description: string;
  arguments: { name: string; description: string; required?: boolean }[];
};

export const PROMPTS: PromptDef[] = [
  {
    name: "polish",
    description: "Run the ordered 12-step UI Polish sweep in-place, preserving the project's brand and design system.",
    arguments: [
      { name: "scope", description: 'Target scope, e.g. "whole app", "/checkout", or "Sidebar".' },
      { name: "framework", description: `Optional stack (${FRAMEWORKS.join(", ")}).` },
      { name: "surface", description: `Optional surface (${SURFACES.join(", ")}).` },
    ],
  },
  {
    name: "review",
    description: "Run a read-only, severity-ranked UI Polish audit (Before / After / Why table) without editing files.",
    arguments: [
      { name: "scope", description: 'Target scope or PR area, e.g. "settings flow" or "src/components".' },
      { name: "framework", description: `Optional stack (${FRAMEWORKS.join(", ")}).` },
      { name: "surface", description: `Optional surface (${SURFACES.join(", ")}).` },
    ],
  },
  {
    name: "polish-ai-app",
    description: "Polish an AI chat, streaming, or agent interface (composer stability, streaming scroll, tool traces, approvals).",
    arguments: [
      { name: "scope", description: 'Target scope, e.g. "chat workspace" or "whole app".' },
      { name: "framework", description: `Optional stack (${FRAMEWORKS.join(", ")}).` },
    ],
  },
  {
    name: "polish-diff",
    description: "Run UI Polish strictly on the UI files changed in the current git branch or working tree before opening a PR.",
    arguments: [
      { name: "base", description: 'Git base ref to diff against (default: "main").' },
      { name: "framework", description: `Optional stack (${FRAMEWORKS.join(", ")}).` },
    ],
  },
  {
    name: "review-diff",
    description: "Run a read-only, severity-ranked UI Polish PR review strictly on the UI files changed in the current git diff.",
    arguments: [
      { name: "base", description: 'Git base ref to diff against (default: "main").' },
      { name: "framework", description: `Optional stack (${FRAMEWORKS.join(", ")}).` },
    ],
  },
];

export function getPrompt(name: string, args: Record<string, unknown> = {}) {
  const scope = typeof args.scope === "string" && args.scope.trim() ? args.scope.trim() : "whole app";
  const framework = typeof args.framework === "string" ? args.framework.trim() : undefined;
  const surface = typeof args.surface === "string" ? args.surface.trim() : undefined;

  if (name === "polish") {
    return {
      description: PROMPTS[0].description,
      messages: [
        {
          role: "user" as const,
          content: {
            type: "text" as const,
            text: buildPolishPass({ scope, framework, surface, mode: "fix" }),
          },
        },
      ],
    };
  }
  if (name === "review") {
    return {
      description: PROMPTS[1].description,
      messages: [
        {
          role: "user" as const,
          content: {
            type: "text" as const,
            text: buildPolishPass({ scope, framework, surface, mode: "review" }),
          },
        },
      ],
    };
  }
  if (name === "polish-ai-app") {
    return {
      description: PROMPTS[2].description,
      messages: [
        {
          role: "user" as const,
          content: {
            type: "text" as const,
            text: buildPolishPass({ scope, framework, surface: "ai-app", mode: "fix" }),
          },
        },
      ],
    };
  }
  if (name === "polish-diff" || name === "review-diff") {
    const base = typeof args.base === "string" && args.base.trim() ? args.base.trim() : "main";
    const isReview = name === "review-diff";
    const preamble = [
      `First, run \`git diff --name-only ${base}...HEAD\` (plus \`git status --short\` for uncommitted changes) and restrict this ${isReview ? "review" : "polish pass"} strictly to the changed frontend UI files (components, pages, layouts, styles). Do not touch unrelated files.`,
      "",
    ].join("\n");
    return {
      description: (isReview ? PROMPTS[4] : PROMPTS[3]).description,
      messages: [
        {
          role: "user" as const,
          content: {
            type: "text" as const,
            text:
              preamble +
              buildPolishPass({
                scope: `git diff against ${base}`,
                framework,
                mode: isReview ? "review" : "fix",
              }),
          },
        },
      ],
    };
  }
  return null;
}

export type ResourceDef = {
  uri: string;
  name: string;
  description: string;
  mimeType: string;
};

const RESOURCE_DESCRIPTIONS: Record<string, string> = {
  foundations: "Tokens, focus indicators, global CSS hygiene, touch targets and semantic HTML.",
  spacing: "4px/8px scale, grouping ratios, optical alignment, adaptive breakpoints and mobile safe areas.",
  typography: "Type scale, leading by role, untracked body copy, wrapping, measure and tabular numbers.",
  surfaces: "WCAG AA contrast, dark-mode lightness elevation, concentric radii and neutral image outlines.",
  states: "300ms busy delay, zero-shift grid-stacked buttons, empty states, form errors and destructive confirms.",
  accessibility: "Native controls, modal focus traps, roving keyboard navigation, mobile input hints and ARIA.",
  motion: "Frequency restraint, interruptible CSS transitions, origin-aware popovers, tooltip warmup and reduced motion.",
  copy: "Specific action verbs, actionable errors, pluralization and real typographic punctuation.",
  antipatterns: "Affordance lies, layout-shift traps, motion traps and worst-case content stress checks.",
  details: "Optional signature craft recipes: TextMorph label/counter morphing, ::before press scaling, CSS linear() springs, delayed busy, touch hit-area expansion.",
};

let cachedResources: ResourceDef[] | null = null;

export async function listResources(): Promise<ResourceDef[]> {
  if (cachedResources) return cachedResources;
  const topics = await listRuleTopics();
  cachedResources = [
    {
      uri: "uipolish://polish",
      name: "UI Polish 12-step pass",
      description: "Ordered 12-step frontend craft sweep preserving the project's brand and design system.",
      mimeType: "text/markdown",
    },
    ...topics.map((t) => ({
      uri: `uipolish://rules/${t}`,
      name: `Rules: ${t}`,
      description: RESOURCE_DESCRIPTIONS[t] ?? `Brand-neutral craft rules for ${t}.`,
      mimeType: "text/markdown",
    })),
    {
      uri: "uipolish://rules/checklist",
      name: "Pre-ship checklist",
      description: "18 yes/no checks to verify before calling frontend UI done.",
      mimeType: "text/markdown",
    },
  ];
  return cachedResources;
}

export async function readResource(uri: string): Promise<{ uri: string; mimeType: string; text: string } | null> {
  if (uri === "uipolish://polish") {
    return { uri, mimeType: "text/markdown", text: DEFAULT_POLISH_PASS };
  }
  if (uri === "uipolish://rules/checklist") {
    return { uri, mimeType: "text/markdown", text: await getChecklist() };
  }
  const match = /^uipolish:\/\/rules\/([a-z-]+)$/.exec(uri);
  if (match) {
    const content = await getRule(match[1]);
    if (content) return { uri, mimeType: "text/markdown", text: content };
  }
  return null;
}

type ToolResult = { content: { type: "text"; text: string }[]; isError?: boolean };

const text = (t: string, isError = false): ToolResult => ({
  content: [{ type: "text", text: t }],
  ...(isError ? { isError } : {}),
});

const rulesCache = new Map<string, ToolResult>();

async function resolveSingleTopic(t: string): Promise<string | null> {
  if (t === "checklist") return getChecklist();
  if (t === "polish") return DEFAULT_POLISH_PASS;
  if (t === "all") return rulesMarkdown();
  return getRule(t);
}

async function getRules(rawTopic: unknown, rawTopics: unknown): Promise<ToolResult> {
  const requested: string[] = [];
  if (typeof rawTopic === "string" && rawTopic.trim()) {
    for (const part of rawTopic.split(",")) {
      const clean = part.trim().toLowerCase();
      if (clean) requested.push(clean);
    }
  }
  if (Array.isArray(rawTopics)) {
    for (const item of rawTopics) {
      if (typeof item === "string" && item.trim()) requested.push(item.trim().toLowerCase());
    }
  }
  const unique = [...new Set(requested)];
  const key = unique.length ? unique.join(",") : "__default__";
  const hit = rulesCache.get(key);
  if (hit) return hit;

  const validTopics = await listRuleTopics();
  const allValid = [...validTopics, "checklist", "polish", "all"];

  if (unique.length === 0) {
    const res = text(
      [
        `Topics: ${validTopics.join(", ")}. Call get_rules with topic (or topics: [...] to batch multiple) for full rules.`,
        await getChecklist(),
      ].join("\n\n"),
    );
    rulesCache.set(key, res);
    return res;
  }

  const docs: string[] = [];
  const unknown: string[] = [];
  for (const t of unique) {
    const doc = await resolveSingleTopic(t);
    if (doc) docs.push(doc.trim());
    else unknown.push(t);
  }

  if (unknown.length) {
    return text(`No rules topic "${unknown.join(", ")}". Topics: ${allValid.join(", ")}.`, true);
  }

  const res = text(docs.join("\n\n---\n\n") + "\n");
  if (rulesCache.size < 128) rulesCache.set(key, res);
  return res;
}

const MAX_AUDIT_CHARS = 200_000;

function runAuditCode(rawCode: unknown, rawFilename: unknown): ToolResult {
  if (typeof rawCode !== "string" || !rawCode.trim()) {
    return text('Pass a non-empty `code` string to audit_code.', true);
  }
  if (rawCode.length > MAX_AUDIT_CHARS) {
    return text(`Input exceeds ${MAX_AUDIT_CHARS} characters. Pass one file or snippet at a time.`, true);
  }
  const filename = typeof rawFilename === "string" ? rawFilename : undefined;
  return text(formatAuditMarkdown(rawCode, filename));
}

export async function callTool(name: string, args: Record<string, unknown>): Promise<ToolResult | null> {
  switch (name) {
    case "polish":
      return text(buildPolishPass(args));
    case "get_rules":
      return getRules(args.topic, args.topics);
    case "audit_code":
      return runAuditCode(args.code, args.filename);
    default:
      return null;
  }
}
