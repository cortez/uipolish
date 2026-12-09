// Static, deterministic polish pass generator shared by the MCP `polish` tool,
// the /docs/polish page, /llms.txt, and the agent skill. Zero I/O per call;
// default output is precomputed and parameter combinations are memoized.

export const FRAMEWORKS = ["react", "next", "vue", "svelte", "html", "tailwind", "other"] as const;
export type Framework = (typeof FRAMEWORKS)[number];

export const SURFACES = [
  "marketing",
  "dashboard",
  "saas",
  "ecommerce",
  "mobile-web",
  "internal-tool",
  "ai-app",
  "other",
] as const;
export type Surface = (typeof SURFACES)[number];

export type PolishStep = {
  id: string;
  number: number;
  title: string;
  summary: string;
  rules: string[];
  checks: string[];
  fixes: string[];
};

export const POLISH_STEPS: readonly PolishStep[] = [
  {
    id: "inventory",
    number: 1,
    title: "Inventory",
    summary: "Map routes, components, duplicate primitives, styling system and theme setup.",
    rules: ["foundations"],
    checks: [
      "List the routes, pages, layouts, shared UI components and global stylesheets in scope.",
      "Detect the framework (React, Next.js, Vue, Svelte, plain HTML/CSS), styling approach (CSS modules, Tailwind, CSS variables, styled system) and existing design tokens.",
      "Identify duplicated, hand-rolled, or inconsistent UI primitives (buttons, inputs, selects, dialogs, menus, tabs, tables, toasts, tooltips, badges) that should be consolidated.",
      "Check whether the project ships light mode only or both light and dark themes, and how themes switch.",
    ],
    fixes: [
      "Record existing token names and conventions so every subsequent fix extends the project's system instead of introducing parallel tokens or conflicting styles.",
      "Identify global CSS hygiene gaps (`scrollbar-gutter: stable`, `-webkit-font-smoothing: antialiased`, `-webkit-tap-highlight-color: transparent`, `color-scheme`).",
    ],
  },
  {
    id: "consolidate",
    number: 2,
    title: "Consolidate UI primitives",
    summary: "Unify duplicated or hand-rolled controls into the project's own canonical components and tokens.",
    rules: ["foundations", "surfaces"],
    checks: [
      "Find duplicated implementations of the same primitive (e.g. multiple ad-hoc buttons, inconsistent cards, custom modals without focus traps, hand-rolled selects/menus/tooltips) scattered across views.",
      "Check whether the project already uses a component library (shadcn/ui, Radix, Base UI, MUI, Chakra, Ant, Headless UI) or its own shared UI primitives.",
      "Find repeated literal colors, radii, shadows, and durations that should read from the project's existing tokens or theme config.",
    ],
    fixes: [
      "Consolidate duplicate or one-off UI primitives into the project's own canonical components (extending existing variants/props rather than inventing a second system).",
      "Preserve the project's visual identity — keep its palette, typeface, corner style (sharp, rounded, or pill), and border/shadow language intact.",
      "Delete dead duplicate component files and unused ad-hoc styles left behind after consolidation.",
    ],
  },
  {
    id: "layout",
    number: 3,
    title: "Layout, spacing and alignment",
    summary: "Snap gaps to a scale, tighten grouping and align edges.",
    rules: ["spacing"],
    checks: [
      "Find arbitrary spacing literals (`13px`, `17px`, `22px`) that fall off the 4px/8px spacing scale.",
      "Check grouping hierarchy: space inside a group should be at most half the space between groups (label→field < field→field < section→section).",
      "Check left-edge alignment across headings, prose, cards and form fields, and verify controls sharing a row share one consistent height.",
      "Check for per-child margin leaks where parent flex/grid `gap` should own the rhythm.",
    ],
    fixes: [
      "Snap off-scale margins, paddings and gaps to the project's spacing scale (or clean 4px/8px steps).",
      "Replace sibling margins with parent `gap`, equalize control heights in toolbars and form rows, and give cards consistent internal padding.",
      "Set prose heading spacing so space before a heading is ~2–3× space after it.",
    ],
  },
  {
    id: "typography",
    number: 4,
    title: "Typography",
    summary: "Fix type hierarchy, heading leading, wrapping, measure and tabular figures.",
    rules: ["typography"],
    checks: [
      "Check for inconsistent ad-hoc font sizes/weights or headings inheriting loose 1.5 body line-height.",
      "Check `text-wrap: balance` on headings/short titles, `text-wrap: pretty` on body copy, and prose measure (`max-width: 65ch`).",
      "Check body text under 20px for unnecessary `letter-spacing` (which disables contextual forms and ligatures).",
      "Check counters, timers, prices, file sizes and table numbers for missing `font-variant-numeric: tabular-nums`.",
      "Check where readable text (names, titles, filenames, chips) is prematurely cut with `...` instead of wrapping.",
    ],
    fixes: [
      "Tighten heading line-heights, consolidate stray type sizes/weights into the project's type scale, and cap prose line length at ~65ch.",
      "Add `text-wrap: balance` on headings, `text-wrap: pretty` on body text, and `tabular-nums` on dynamic or aligned numeric figures.",
      "Let essential labels wrap; reserve single-line truncation for fixed-height cells and read-only values, with full text accessible.",
    ],
  },
  {
    id: "color",
    number: 5,
    title: "Color, contrast and theming",
    summary: "Check surface separation, WCAG AA contrast and dark mode parity.",
    rules: ["surfaces"],
    checks: [
      "Verify body text meets WCAG AA contrast (>= 4.5:1) and large text, icons and UI borders meet >= 3:1 in every theme the project ships.",
      "Check page-vs-surface separation (clear surface step, border, or light elevation in light mode; slightly lighter elevated surfaces without heavy drop shadows in dark mode).",
      "Hunt for hardcoded `#fff`, `#000`, light-only shadows, or semi-transparent borders that shift weight over different backgrounds.",
      "Check accent and status color restraint: one accent for primary emphasis/selected states, status tones reserved strictly for success/warning/danger, no heavy glass blur on large surfaces.",
    ],
    fixes: [
      "Replace hardcoded colors with semantic theme tokens and remove drop shadows in dark mode in favor of surface lightness steps and crisp hairlines.",
      "Raise contrast on muted text, placeholders, status text and borders that fall below AA in either theme.",
      "Ensure `::selection` is clearly visible and readable, and `color-scheme` matches the active theme so native controls and scrollbars align.",
    ],
  },
  {
    id: "states",
    number: 6,
    title: "States (loading, empty, error, disabled)",
    summary: "Cover loading, empty, error and disabled states on every view and action.",
    rules: ["states"],
    checks: [
      "Audit every async fetch and mutation for all four states: idle, pending/loading, done, and failed with retry.",
      "Check for loading flashes under ~300ms, buttons that shrink/reflow when swapping text for a spinner, and layout shifts when async content or images load.",
      "Check every list, table, search and filter result for bare 'No data' / '0 results' strings or empty table headers.",
      "Check forms for premature error validation while typing, unhelpful messages ('Invalid input'), or layout jumps when errors appear.",
      "Check disabled controls that hide why they cannot be used.",
    ],
    fixes: [
      "Delay loading indicators ~300ms (keep visible >= 400ms once shown), reserve container space (`min-height` / `aspect-ratio`), and keep button width stable while busy.",
      "Replace bare empties with a clear title, one sentence of guidance, and a primary next action (or 'Clear filters' for search/filter empties).",
      "Validate fields on blur/submit, clear errors immediately on fix, link errors via `aria-describedby` + `aria-invalid`, and surface mutation errors with retry without discarding user input.",
      "Prefer enabled controls with clear validation over unexplained disabled buttons; when truly disabled, show the reason visibly without requiring hover.",
    ],
  },
  {
    id: "accessibility",
    number: 7,
    title: "Focus, keyboard and accessibility",
    summary: "Fix semantics, `:focus-visible`, tab order, overlays and live announcements.",
    rules: ["accessibility", "antipatterns"],
    checks: [
      "Find clickable `<div>` or `<span>` elements acting as buttons or links, and nested interactive elements (button inside clickable card, link inside link).",
      "Verify every interactive control has a clear `:focus-visible` indicator on every surface it sits on (never `outline: none` without replacement, never animated).",
      "Check keyboard flows: logical tab order (no positive `tabindex`), dialogs/drawers trapping focus and returning it on close, Escape dismissing overlays, keyboard scrolling on overflow regions.",
      "Check icon-only buttons for `aria-label`, images for `alt` (or `alt=\"\"` when decorative), heading hierarchy (one `<h1>`, no skipped levels), and visual-only status updates (Copied, Saved) for live regions.",
    ],
    fixes: [
      "Convert clickable `<div>`/`<span>` elements to native `<button type=\"button\">` or `<a>` and untangle nested interactives.",
      "Add a crisp, un-animated `:focus-visible` outline visible in both themes, plus `aria-label` on icon-only controls and `role=\"status\"` live regions for silent state updates.",
      "Fix dialog/modal scroll lock (`overscroll-behavior: contain`), focus return, and Escape handling.",
    ],
  },
  {
    id: "motion",
    number: 8,
    title: "Motion",
    summary: "Keep transitions purposeful, exits faster than entrances, and respect reduced motion.",
    rules: ["motion"],
    checks: [
      "Check for transitions declared only on `:hover` (snappy exit), `transition: all`, or layout-thrashing animations (`width`, `height`, `top`, `left`, `margin`).",
      "Check hover effects on buttons/cards for twitchy lifts, bounces, or scale > 3%; check whether exits run faster than entrances.",
      "Check for scroll reveals that re-animate on scroll-back, decorative ambient loops near reading content, or entrance choreography taxing returning app users.",
      "Verify every animation and smooth-scroll rule honors `@media (prefers-reduced-motion: reduce)` by jumping to the end state rather than hiding elements.",
    ],
    fixes: [
      "Move transitions to the base selector, animate only `transform`, `opacity`, `filter` and color (or `grid-template-rows` for auto-height disclosures), and make `:active` press instant with eased release.",
      "Keep hover to color/border steps; remove gratuitous hover lift/scale and re-triggering scroll animations.",
      "Add `@media (prefers-reduced-motion: reduce)` overrides (and JS `matchMedia` guards where applicable) so every animated element resolves cleanly to its end state.",
    ],
  },
  {
    id: "responsive",
    number: 9,
    title: "Responsive and touch",
    summary: "Eliminate horizontal overflow, fix `100dvh`, safe areas and 40px touch targets.",
    rules: ["spacing", "antipatterns"],
    checks: [
      "Test narrow mobile widths (~375px) and desktop widths for unintended horizontal page scroll, fixed widths wider than 320px, or missing `min-width: 0` on flex/grid children.",
      "Check for `100vh` (clips behind mobile browser chrome), missing `env(safe-area-inset-*)` on fixed bottom bars/chrome, and sticky headers/sidebars crowding short viewports.",
      "Check touch targets (< 40×40px), form input font sizes (< 16px triggers iOS zoom on focus), and `maximum-scale=1` / `user-scalable=no` viewport locks.",
      "Check whether hover styles stick on tap (missing `@media (hover: hover)`) or whether any action is hidden behind hover alone.",
    ],
    fixes: [
      "Contain wide tables and code blocks inside their own `overflow-x: auto` wrappers and replace rigid widths with fluid grids (`minmax(0, 1fr)`).",
      "Replace `100vh` with `100dvh` (or `100svh`), pad fixed chrome with `env(safe-area-inset-*)`, raise touch inputs to >= 16px, and expand small touch hit areas to >= 40×40px.",
      "Gate hover styles with `@media (hover: hover)` and make hover-only actions reachable on touch and keyboard.",
    ],
  },
  {
    id: "copy",
    number: 10,
    title: "Copy and microcopy",
    summary: "Replace generic labels with specific verbs and actionable error text.",
    rules: ["copy", "states"],
    checks: [
      "Check dialog and form buttons for vague labels ('OK', 'Submit', 'Yes', 'Cancel' on destructive confirmations).",
      "Check error messages, empty states, and tooltips for developer jargon, raw status codes, or blameful wording without a fix.",
      "Check loading copy ('Loading...' without naming the work) and typography details in UI strings (straight quotes/apostrophes, `...` instead of `…`).",
    ],
    fixes: [
      "Use specific action verbs ('Delete project', 'Save changes', 'Send invite') with safe default focus on destructive dialogs.",
      "Rewrite errors to state what went wrong and how to fix it; name the work in pending labels ('Saving…', 'Searching…').",
      "Use real apostrophes/quotes (’ “ ”) and ellipsis (`…`) in user-facing copy while keeping straight quotes in code.",
    ],
  },
  {
    id: "consistency",
    number: 11,
    title: "Consistency and cleanup",
    summary: "Align radii, borders and icons, and remove affordance lies.",
    rules: ["antipatterns", "checklist"],
    checks: [
      "Check nested border-radii for concentric alignment (`inner = outer - gap`) and inconsistent corner radii across controls and cards.",
      "Check icon stroke weights and sizes beside text (consistent scale, `shrink-0`, `currentColor`).",
      "Hunt for affordance lies: hover states on non-interactive cards, `cursor: pointer` on disabled/static elements, `title` attributes used as required tooltips, or links styled like plain text.",
      "Check z-index sprawl (`9999`), unnecessary `overflow: hidden` clipping focus rings/shadows, and duplicate CSS tokens or dead styles.",
    ],
    fixes: [
      "Align radii to one consistent scale with concentric nested corners, unify icon sizing/stroke weight, and consolidate duplicate border/surface styles.",
      "Remove hover/pointer affordances from non-interactive elements, replace `z-index: 9999` with a clean layer ladder, and run the final yes/no check in `get_rules(\"checklist\")`.",
    ],
  },
  {
    id: "report",
    number: 12,
    title: "Report",
    summary: "Verify affected views and summarize what was consolidated, fixed, and left for the user.",
    rules: ["checklist"],
    checks: [
      "Re-verify affected views after edits (typecheck, lint, build, and live browser / 375px mobile / dark-mode / keyboard Tab check when available).",
      "Confirm no regressions were introduced in brand identity, dark mode, mobile layout, or keyboard flows.",
    ],
    fixes: [
      "Return a concise final report with three short sections: **Components consolidated**, **Rules & fixes applied** (grouped by step with file paths), and **Left for you** (anything requiring product, copy, backend or brand decisions).",
    ],
  },
] as const;

export const STEP_IDS = POLISH_STEPS.map((s) => s.id);

const FRAMEWORK_NOTES: Record<Framework, string> = {
  react:
    "Stack note (React): Work inside the project's existing components, styling setup, and visual language. Consolidate duplicate primitives into the project's own canonical components and tokens.",
  next:
    "Stack note (Next.js): Respect Server vs Client Component boundaries (avoid adding `'use client'` unless interactivity requires it), preserve `next/image` dimensions/aspect ratios, and edit in the project's existing styling conventions.",
  vue:
    "Stack note (Vue): Edit directly in `.vue` SFCs, `<style scoped>` / existing CSS, and Vue idioms. Consolidate duplicate primitives natively in Vue and apply the universal craft rules directly.",
  svelte:
    "Stack note (Svelte): Edit directly in `.svelte` components, scoped styles, and Svelte transitions/CSS. Consolidate duplicate primitives natively in Svelte and apply the universal craft rules directly.",
  html:
    "Stack note (HTML/CSS): Edit the project's semantic HTML and CSS directly using modern native features (`<dialog>`, `:focus-visible`, CSS custom properties, `@media (hover: hover)`). Consolidate duplicate styles cleanly without adding a framework.",
  tailwind:
    "Stack note (Tailwind CSS): Prefer the project's Tailwind theme tokens and utilities (`gap-*`, `focus-visible:*`, `motion-reduce:*`, `tabular-nums`, `text-balance`, `text-pretty`, `min-h-dvh`). Do not fight Tailwind with ad-hoc CSS files.",
  other:
    "Stack note: Match the project's existing framework, component patterns, and styling conventions. Consolidate duplicate primitives natively and apply the universal craft rules directly.",
};

const SURFACE_NOTES: Record<Exclude<Surface, "ai-app">, string> = {
  marketing:
    "Surface focus (marketing): Prioritize hero hierarchy, vertical section rhythm, readable prose measure (~65ch), crisp above-the-fold legibility without opacity-0 traps, one-shot reveals, and clear CTA contrast.",
  dashboard:
    "Surface focus (dashboard): Prioritize dense-but-scannable alignment, equal control heights in toolbars/filter bars, `tabular-nums` on metrics and table columns, contained table scrolling, empty/filter-empty states, and dark-mode parity.",
  saas:
    "Surface focus (SaaS): Prioritize form validation and error recovery, destructive action confirmations, settings/navigation clarity, loading states on mutations, and consistent empty/onboarding states.",
  ecommerce:
    "Surface focus (e-commerce): Prioritize `tabular-nums` on prices/totals, reserved `aspect-ratio` on product media (zero CLS), generous touch targets in cart/checkout flows, clear form errors, and instant add-to-cart feedback.",
  "mobile-web":
    "Surface focus (mobile web): Prioritize `100dvh`, `env(safe-area-inset-*)` on fixed chrome, >= 40×40px touch targets, >= 16px form inputs, zero horizontal scroll at 375px, `@media (hover: hover)`, and bottom-anchored sheets/dialogs.",
  "internal-tool":
    "Surface focus (internal tool): Prioritize keyboard efficiency, dense table/list clarity, explicit status and error recovery, zero unnecessary entrance choreography for repeat visits, and crisp focus indicators.",
  other:
    "Surface focus: Apply the generic polish pass evenly across the views and components in scope.",
};

const AI_APP_SECTION = `## AI interface checks (\`surface: "ai-app"\`)

Run these additional checks alongside steps 6 (States), 7 (Accessibility) and 8 (Motion):

- **Streaming & layout stability**: Reserve container height before tokens arrive so content below never jumps while text streams. Auto-scroll should follow new output only while the reader is at the bottom; once they scroll up, hold position and show a clear "Jump to latest" control.
- **Agent states & tool steps**: Distinguish thinking/reasoning, running tool calls, paused, completed and failed states with clear labels and consistent status colors (accent for active work, success for done, danger for failed). Collapse finished reasoning/tool traces cleanly while letting users inspect raw input/output on demand.
- **Approvals & human-in-the-loop**: Before high-impact tool actions, show what the agent intends to do, the exact diff or parameters, and specific Approve / Edit / Reject controls with safe default focus.
- **Stop, retry & regenerate**: Keep Stop immediately reachable in the composer during generation, allow retrying failed turns or individual failed tool steps without losing user input, and keep branch/version switching stable when regenerating replies.
- **Prompt composer & limits**: Keep Send/Stop in a steady slot (no button jumping), handle pasted content/attachments with clear removal and error feedback, and surface context/usage limits before the user hits a wall.
- **Code blocks & diffs**: Verify syntax contrast in both light and dark themes, contained horizontal scrolling (\`overflow-x: auto\` with keyboard access), Copy with a screen-reader status announcement, and zero flicker while streaming.`;

export type PolishArgs = {
  scope?: string;
  paths?: string[];
  framework?: Framework;
  surface?: Surface;
  focus?: string[];
};

const STEP_MAP = new Map<string, PolishStep>(POLISH_STEPS.map((s) => [s.id, s]));

function normalizeArgs(raw: Record<string, unknown> = {}): {
  scope: string;
  paths: string[];
  framework?: Framework;
  surface?: Surface;
  focus: string[];
  invalidFocus: string[];
} {
  const scope = typeof raw.scope === "string" && raw.scope.trim() ? raw.scope.trim() : "whole app";
  const paths = Array.isArray(raw.paths)
    ? raw.paths.filter((p): p is string => typeof p === "string" && p.trim().length > 0).map((p) => p.trim())
    : [];
  const framework =
    typeof raw.framework === "string" && (FRAMEWORKS as readonly string[]).includes(raw.framework)
      ? (raw.framework as Framework)
      : undefined;
  const surface =
    typeof raw.surface === "string" && (SURFACES as readonly string[]).includes(raw.surface)
      ? (raw.surface as Surface)
      : undefined;
  const rawFocus = Array.isArray(raw.focus)
    ? [...new Set(raw.focus.filter((f): f is string => typeof f === "string" && f.trim().length > 0).map((f) => f.trim().toLowerCase()))]
    : [];
  const focus = rawFocus.filter((id) => STEP_MAP.has(id));
  const invalidFocus = rawFocus.filter((id) => !STEP_MAP.has(id));
  return { scope, paths, framework, surface, focus, invalidFocus };
}

function renderStep(step: PolishStep): string {
  const ruleRefs = step.rules.map((r) => `\`get_rules("${r}")\``).join(", ");
  return [
    `### ${step.number}. ${step.title} (\`${step.id}\`)`,
    `Load rules: ${ruleRefs}`,
    "",
    "**Check:**",
    ...step.checks.map((c) => `- ${c}`),
    "",
    "**Fix:**",
    ...step.fixes.map((f) => `- ${f}`),
  ].join("\n");
}

function renderPolishPass(args: ReturnType<typeof normalizeArgs>): string {
  const selectedSteps = args.focus.length
    ? POLISH_STEPS.filter((s) => args.focus.includes(s.id))
    : [...POLISH_STEPS];

  const out: string[] = [
    "# UI Polish pass",
    "",
    "Run a universal frontend craft sweep: consolidate the project's duplicated UI primitives, fix spacing, typography, contrast, states, accessibility, motion, responsive layout and copy directly in the codebase, and finish with a short report — without overwriting the project's brand or design system.",
    "",
    "## Target & ground rules",
    `- **Scope:** ${args.scope}`,
    ...(args.paths.length ? [`- **Paths:** ${args.paths.map((p) => `\`${p}\``).join(", ")}`] : []),
    ...(args.framework ? [`- **Framework:** ${args.framework}`] : []),
    ...(args.surface ? [`- **Surface:** ${args.surface}`] : []),
    ...(args.focus.length ? [`- **Focused steps:** ${args.focus.join(", ")}`] : []),
    ...(args.invalidFocus.length
      ? [`- **Ignored unknown focus ids:** ${args.invalidFocus.join(", ")} (valid: ${STEP_IDS.join(", ")})`]
      : []),
    "- **Preserve the project's design system:** Keep the project's own brand colors, font families, corner-radius personality (sharp, rounded, or pill), borders/shadows, and component library. Fix inconsistencies and craft defects — never impose a rival aesthetic.",
    "- **Consolidate natively:** Unify duplicated or ad-hoc UI controls into the project's own canonical components and tokens without breaking public props or routing.",
    "- **Load rules as you go:** Before editing a category, call the `get_rules(topic)` doc listed in that step for concrete checks and values.",
    "- **Fix, don't just audit:** Apply clean, surgical fixes directly in the codebase, then verify they compile and don't break light/dark themes or mobile layouts.",
    "",
    args.framework
      ? FRAMEWORK_NOTES[args.framework]
      : "Stack note: Detect the project's framework, component library, and styling system in step 1 and work natively inside it, preserving its visual identity.",
    ...(args.surface && args.surface !== "ai-app" ? ["", SURFACE_NOTES[args.surface]] : []),
    "",
    "## Ordered polish steps",
    "",
    ...selectedSteps.flatMap((step, i) => {
      const blocks = [renderStep(step), ""];
      // Insert AI interface checks right before Report (or at the end if Report was filtered out) ONLY when surface === "ai-app".
      if (args.surface === "ai-app" && step.id !== "report" && selectedSteps[i + 1]?.id === "report") {
        blocks.push(AI_APP_SECTION, "");
      }
      return blocks;
    }),
  ];

  if (args.surface === "ai-app" && !selectedSteps.some((s) => s.id === "report")) {
    out.push(AI_APP_SECTION, "");
  }

  out.push(
    "## Final report format",
    "",
    "End with a concise report covering:",
    "1. **Components consolidated** — which duplicate or hand-rolled primitives were replaced or unified, and which files were removed or updated.",
    "2. **Rules & fixes applied** — what design rule fixes were made, grouped by step with file paths.",
    "3. **Left for you** — anything intentionally untouched (brand/product decisions, copy approvals, backend constraints) with concrete next steps.",
  );

  return out.join("\n").trimEnd() + "\n";
}

// Module-level memoization (bounded so arbitrary scope/paths cannot grow memory).
const CACHE_LIMIT = 128;
const cache = new Map<string, string>();
const DEFAULT_KEY = JSON.stringify(normalizeArgs({}));
const DEFAULT_PASS = renderPolishPass(normalizeArgs({}));
cache.set(DEFAULT_KEY, DEFAULT_PASS);

/** Deterministic, zero-I/O polish pass markdown for the given arguments. */
export function buildPolishPass(raw: Record<string, unknown> = {}): string {
  const norm = normalizeArgs(raw);
  const key = JSON.stringify(norm);
  const hit = cache.get(key);
  if (hit !== undefined) return hit;
  const result = renderPolishPass(norm);
  if (cache.size >= CACHE_LIMIT) {
    const oldest = cache.keys().next().value;
    if (oldest && oldest !== DEFAULT_KEY) cache.delete(oldest);
  }
  cache.set(key, result);
  return result;
}

/** Static default polish pass for docs, llms.txt and the agent skill. */
export const DEFAULT_POLISH_PASS = DEFAULT_PASS;
