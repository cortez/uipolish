import { formatAuditMarkdown, formatBatchAuditMarkdown, type BatchFileEntry } from "@/lib/audit";
import { getChecklist, getRule, listRuleTopics } from "@/lib/content";
import {
  DEFAULT_POLISH_PASS,
  FRAMEWORKS,
  MODES,
  STEP_IDS,
  SURFACES,
  activeRuleTopicsForPass,
  buildPolishPass,
} from "@/lib/polish";
import { rulesMarkdown } from "@/lib/skill";

export const SERVER_INSTRUCTIONS = `UI Polish runs a complete, single-run UI and UX craft sweep from your coding agent: clarifying visual hierarchy and UX flows, consolidating duplicated primitives, aligning concentric border-radii, paddings, and 3-sided insets, eliminating load and post-interaction CLS, adding lightweight fail-safe component motion, and hardening typography, contrast, states, accessibility, responsive layout and copy—strictly inside the project's own brand and design system.

Call polish to run the ordered sweep over the user's frontend (marketing sites, dashboards, SaaS, e-commerce, mobile web, internal tools, AI apps). Pass scope, paths, framework, surface, focus, or mode ("fix" default, or "review" for a read-only severity-ranked audit) when known; active craft rule guides bundle automatically in the same response (pass includeRules: false only if you want the step outline alone). Upgrade shared primitives first for app-wide leverage, then walk every route, modal, form, and table in scope end-to-end in one complete run (never grep-and-bail or stop after 1–2 sample files), finishing with an adversarial second-pass review against checklist.

Call audit_code({ code, filename? }) for one file or audit_code({ files: [{ filename, code }, ...] }) to batch-scan up to 25 files in a single call (pass actual source contents, never shell substitutions like $(cat ...)). Deterministically flags 38 UI/UX craft bugs across CSS, HTML, JSX/TSX, Vue, Svelte, and Astro: pinched nested border-radii, lopsided 3-sided <kbd>/button insets, non-square icon buttons, unlabeled <input> fields, fake role="button" elements missing keyboard handlers, nested interactive elements, icon buttons missing aria-label, form buttons missing type="button", blocked paste, ease-in UI transitions, :hover-only transitions, ungated hover transforms, unreduced smooth scroll, heavy backdrop blurs, body user-select: none, off-scale spacing/radius literals, uncontrolled textarea resize, 100vh/100vw, image/border/font-weight CLS shifts, transition: all, missing :focus-visible, clickable divs, <a href="#">, small mobile inputs, vague button labels, placeholder Lorem ipsum, and z-index sprawl.

When writing new UI or drilling into specific topics, call get_rules(topic) (or pass topics: [...] to load multiple topics in one call, always including surfaces and details) for concrete rules on foundations, spacing, surfaces, typography, states, accessibility, motion, details (sliding tab/segmented pills, grid-template-rows disclosures with rotating chevrons, origin-aware popovers, zero-shift icon crossfades, hold-to-delete clip-path, bounded modals, drawer & stacked toast physics, character-anchored label morphs, ::before press scaling, CSS linear() springs), copy, antipatterns (with the adversarial stress-test matrix), or checklist.`;

type Tool = {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
};

export const TOOLS: Tool[] = [
  {
    name: "polish",
    description:
      "Call polish to run a complete, single-run UI and UX craft sweep over the user's project: build a full component/route ledger, upgrade shared primitives first, clarify visual hierarchy and UX control flows, align concentric border-radii and 3-sided insets, eliminate load and interaction CLS, add lightweight fail-safe motion, and verify with a two-pass review without overwriting the project's brand. Active craft rules are bundled automatically in one call (set includeRules: false to omit). Pass mode: \"review\" for a read-only severity-ranked audit.",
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
        includeRules: {
          type: "boolean",
          description:
            "Defaults to true over MCP so active Markdown craft rules arrive in the same single call; set false to return only the step checklist.",
        },
      },
    },
  },
  {
    name: "get_rules",
    description:
      "Framework-agnostic, brand-neutral UI Polish craft rules and micro-detail recipes for foundations, typography, spacing, surfaces, states, accessibility, motion, copy, antipatterns, and details. Pass topic (or topics array to batch multiple in one call); omit both for the pre-ship checklist and list of topics.",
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
      "Run a fast, deterministic 40-rule static UI/UX craft scan on one file (`code` + optional `filename`) or a batch of up to 25 files (`files: [{ filename, code }]`) across CSS, HTML, JSX/TSX, Vue, Svelte, or Astro (pass actual source text, never file paths or shell substitutions). Flags pinched nested border-radii, lopsided 3-sided <kbd>/button insets, non-square icon buttons, nested modals, decorative colored left accent stripes, unlabeled <input> fields, fake role=\"button\" elements missing keyboard handlers, nested interactives, icon buttons missing aria-label, form buttons missing type=\"button\", blocked paste, ease-in UI transitions, :hover-only transitions, ungated hover transforms, unreduced smooth scroll, heavy backdrop blurs, body user-select: none, off-scale spacing/radius literals, uncontrolled textarea resize, 100vh/100vw, image/border/selection-font-weight CLS traps, transition: all, outline: none without :focus-visible, clickable divs, <a href=\"#\">, positive tabIndex, missing img alt, small mobile inputs, vague button labels, placeholder Lorem ipsum, and z-index sprawl.",
    inputSchema: {
      type: "object",
      properties: {
        code: {
          type: "string",
          description:
            "Actual source code contents of a single file to scan (CSS, SCSS, HTML, JSX/TSX, Vue, Svelte, Astro). Omit when passing `files`.",
        },
        filename: {
          type: "string",
          description: 'Optional filename for a single-file scan, e.g. "src/components/Button.tsx".',
        },
        files: {
          type: "array",
          description: "Optional batch of up to 25 UI files ({ filename, code }) to scan together in one call.",
          items: {
            type: "object",
            required: ["code"],
            properties: {
              filename: { type: "string", description: 'Relative file path, e.g. "src/components/Tabs.tsx".' },
              code: { type: "string", description: "Actual source code contents of the file." },
            },
          },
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
    description: "Run the complete 12-step UI & UX Polish sweep in one run, preserving the project's brand and design system.",
    arguments: [
      { name: "scope", description: 'Target scope, e.g. "whole app", "/checkout", or "Sidebar".' },
      { name: "framework", description: `Optional stack (${FRAMEWORKS.join(", ")}).` },
      { name: "surface", description: `Optional surface (${SURFACES.join(", ")}).` },
    ],
  },
  {
    name: "review",
    description: "Run a read-only, severity-ranked UI & UX Polish audit (Before / After / Why table) without editing files.",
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
  {
    name: "polish-component",
    description: "Surgically polish a single UI component or primitive (concentric radii, 3-sided insets, zero CLS, keyboard/ARIA, fail-safe motion, worst-case stress data).",
    arguments: [
      { name: "component", description: 'Target component name or file path, e.g. "src/components/Tabs.tsx" or "SearchDialog".', required: true },
      { name: "framework", description: `Optional stack (${FRAMEWORKS.join(", ")}).` },
    ],
  },
  {
    name: "polish-motion",
    description: "Run a focused motion & micro-interaction pass (frequency gate, Zero-Broken-Motion Contract, sliding pills, disclosures, origin-aware popovers, press feedback).",
    arguments: [
      { name: "scope", description: 'Target scope, e.g. "navigation & modals" or "whole app".' },
      { name: "framework", description: `Optional stack (${FRAMEWORKS.join(", ")}).` },
    ],
  },
  {
    name: "stress-test",
    description: "Stress-test UI against the adversarial edge-case matrix, zero-CLS state shifts, 320px/200% zoom, dark mode, and 5x/sec mid-flight motion interruption.",
    arguments: [
      { name: "scope", description: 'Target view or component, e.g. "/members" or "whole app".' },
      { name: "framework", description: `Optional stack (${FRAMEWORKS.join(", ")}).` },
    ],
  },
];

export async function getPrompt(name: string, args: Record<string, unknown> = {}) {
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
            text: await buildPolishPassWithRules({ scope, framework, surface, mode: "fix" }, true),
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
            text: await buildPolishPassWithRules({ scope, framework, surface, mode: "review" }, true),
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
            text: await buildPolishPassWithRules({ scope, framework, surface: "ai-app", mode: "fix" }, true),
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
              (await buildPolishPassWithRules(
                {
                  scope: `git diff against ${base}`,
                  framework,
                  mode: isReview ? "review" : "fix",
                },
                true,
              )),
          },
        },
      ],
    };
  }
  if (name === "polish-component") {
    const component =
      typeof args.component === "string" && args.component.trim() ? args.component.trim() : scope;
    return {
      description: PROMPTS[5].description,
      messages: [
        {
          role: "user" as const,
          content: {
            type: "text" as const,
            text: await buildPolishPassWithRules(
              {
                scope: `component: ${component}`,
                framework,
                focus: ["layout", "typography", "color", "states", "accessibility", "motion", "consistency", "report"],
                mode: "fix",
              },
              true,
            ),
          },
        },
      ],
    };
  }
  if (name === "polish-motion") {
    return {
      description: PROMPTS[6].description,
      messages: [
        {
          role: "user" as const,
          content: {
            type: "text" as const,
            text: await buildPolishPassWithRules(
              {
                scope,
                framework,
                focus: ["inventory", "motion", "states", "consistency", "report"],
                mode: "fix",
              },
              true,
            ),
          },
        },
      ],
    };
  }
  if (name === "stress-test") {
    return {
      description: PROMPTS[7].description,
      messages: [
        {
          role: "user" as const,
          content: {
            type: "text" as const,
            text: await buildPolishPassWithRules(
              {
                scope,
                framework,
                focus: ["states", "accessibility", "motion", "responsive", "consistency", "report"],
                mode: "fix",
              },
              true,
            ),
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
  foundations: "Tokens, focus indicators, global CSS hygiene, Windows dark-mode selects, touch targets and semantic HTML.",
  spacing: "4px/8px scale, uniform container paddings, 3-sided concentric insets, control height parity, table alignment and mobile safe areas.",
  typography: "Type scale, leading by role, untracked body copy, diacritic clearance, wrapping, measure, font-swap fallbacks and tabular numbers.",
  surfaces: "Focal-point CTA restraint, three-tier text contrast hierarchy, exact concentric border-radii math, dark-mode lightness elevation, oklab gradients and neutral image outlines.",
  states: "Zero load, hydration and post-interaction CLS, UX control selection, search/form ergonomics, URL state sync, wayfinding, floating modal autocompletes and empty/error states.",
  accessibility: "Native controls, labeled inputs, modal focus traps, roving keyboard navigation, gesture parity, mobile input hints, forced-colors and ARIA.",
  motion: "Zero-Broken-Motion Contract, frequency restraint, strict easing decision tree, interruptible CSS transitions, origin-aware popovers, tooltip warmup and reduced motion.",
  copy: "Specific action verbs with flow continuity, actionable errors, Intl formatting, pluralization and real typographic punctuation.",
  antipatterns: "Pinched radii, lopsided insets, double containers, competing CTAs, CLS traps, broken-motion traps, affordance lies and the adversarial stress-test matrix.",
  details: "Fail-safe motion & overlay recipes: sliding tab/segmented pills (clip-path & ResizeObserver), grid-template-rows disclosures, rotating chevrons, icon crossfades, hold-to-delete, bounded modals, drawer & stacked toast physics, character-anchored label morphs, ::before press scaling, CSS linear() springs.",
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
      description: "Pre-ship yes/no checks to verify across every screen and component before calling frontend UI done.",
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

const bundledPassCache = new Map<string, string>();

export async function buildPolishPassWithRules(
  args: Record<string, unknown> = {},
  defaultIncludeRules = false,
): Promise<string> {
  const pass = buildPolishPass(args);
  const shouldBundle =
    args.includeRules === true ||
    args.includeRules === "true" ||
    (defaultIncludeRules && args.includeRules !== false && args.includeRules !== "false");
  if (!shouldBundle) return pass;

  const topics = activeRuleTopicsForPass(args);
  if (!topics.length) return pass;

  const cacheKey = `${topics.join(",")}|${pass.length}|${pass.slice(0, 180)}`;
  const hit = bundledPassCache.get(cacheKey);
  if (hit) return hit;

  const docs: string[] = [];
  for (const t of topics) {
    const doc = await resolveSingleTopic(t);
    if (doc) docs.push(doc.trim());
  }
  if (!docs.length) return pass;
  const combined = `${pass.trimEnd()}\n\n---\n\n## Bundled craft rules (${topics.join(", ")})\n\n${docs.join("\n\n---\n\n")}\n`;
  if (bundledPassCache.size < 64) bundledPassCache.set(cacheKey, combined);
  return combined;
}

const MAX_AUDIT_CHARS = 200_000;
const MAX_BATCH_FILES = 25;
const MAX_BATCH_CHARS = 500_000;

function validateCodeInput(rawCode: string): string | null {
  const trimmed = rawCode.trim();
  if (/^\$\([^)]+\)$/.test(trimmed) || /^`[^`]+`$/.test(trimmed)) {
    return 'Pass the file\'s actual source contents in `code` (JSON tool arguments do not expand shell substitutions like `$(cat ...)`). Read the file first, or run `npx github:cortez/uipolish` in the terminal to scan files directly.';
  }
  if (
    !trimmed.includes("\n") &&
    /^[\w./\\-]+\.(css|scss|sass|less|tsx|jsx|ts|js|vue|svelte|astro|html)$/i.test(trimmed)
  ) {
    return `\`code\` looks like a file path ("${trimmed}") rather than source code. Read the file and pass its contents in \`code\`, or run \`npx github:cortez/uipolish ${trimmed}\` in the terminal.`;
  }
  return null;
}

function runAuditCode(args: Record<string, unknown>): ToolResult {
  if (Array.isArray(args.files) && args.files.length > 0) {
    if (args.files.length > MAX_BATCH_FILES) {
      return text(`Pass at most ${MAX_BATCH_FILES} files per audit_code batch call.`, true);
    }
    const entries: BatchFileEntry[] = [];
    let totalChars = 0;
    for (let i = 0; i < args.files.length; i++) {
      const item = args.files[i] as Record<string, unknown> | null;
      if (!item || typeof item.code !== "string" || !item.code.trim()) {
        return text(`files[${i}] must include a non-empty \`code\` string.`, true);
      }
      const bad = validateCodeInput(item.code);
      if (bad) return text(bad, true);
      totalChars += item.code.length;
      if (totalChars > MAX_BATCH_CHARS) {
        return text(`Batch input exceeds ${MAX_BATCH_CHARS} characters. Split into smaller batches.`, true);
      }
      entries.push({
        filename: typeof item.filename === "string" ? item.filename : `file-${i + 1}`,
        code: item.code,
      });
    }
    return text(formatBatchAuditMarkdown(entries));
  }

  const rawCode = args.code;
  if (typeof rawCode !== "string" || !rawCode.trim()) {
    return text('Pass a non-empty `code` string (or `files: [{ filename, code }]`) to audit_code.', true);
  }
  const bad = validateCodeInput(rawCode);
  if (bad) return text(bad, true);
  if (rawCode.length > MAX_AUDIT_CHARS) {
    return text(`Input exceeds ${MAX_AUDIT_CHARS} characters. Pass one file or snippet at a time.`, true);
  }
  const filename = typeof args.filename === "string" ? args.filename : undefined;
  return text(formatAuditMarkdown(rawCode, filename));
}

export async function callTool(name: string, args: Record<string, unknown>): Promise<ToolResult | null> {
  switch (name) {
    case "polish":
      return text(await buildPolishPassWithRules(args, true));
    case "get_rules":
      return getRules(args.topic, args.topics);
    case "audit_code":
      return runAuditCode(args);
    default:
      return null;
  }
}
