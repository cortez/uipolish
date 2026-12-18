// Static, deterministic polish pass generator shared by the MCP `polish` tool,
// the /docs/polish page, /llms.txt, the REST API, and the agent skill. Zero I/O
// per call; default output is precomputed and parameter combinations are memoized.

export const FRAMEWORKS = [
  "react",
  "next",
  "vue",
  "svelte",
  "astro",
  "remix",
  "solid",
  "angular",
  "html",
  "tailwind",
  "other",
] as const;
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

export const MODES = ["fix", "review"] as const;
export type PolishMode = (typeof MODES)[number];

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
      "Detect the framework, component library (shadcn/ui, Radix, Base UI, React Aria, Headless UI, MUI, or custom), styling approach (CSS modules, Tailwind, CSS variables, styled system) and existing design tokens.",
      "Identify duplicated, hand-rolled, or inconsistent UI primitives (buttons, inputs, selects, dialogs, menus, tabs, tables, toasts, tooltips, badges) that should be consolidated.",
      "Check whether the project ships light mode only or both light and dark themes, and whether a pre-paint theme script prevents reload flashes.",
    ],
    fixes: [
      "Record existing token names and conventions so every subsequent fix extends the project's system instead of introducing parallel tokens or conflicting styles.",
      "Close global CSS hygiene gaps (`scrollbar-gutter: stable`, `-webkit-font-smoothing: antialiased`, `-webkit-tap-highlight-color: transparent` paired with `:active` feedback, `color-scheme`, and `min-width: 0` overflow guards).",
    ],
  },
  {
    id: "consolidate",
    number: 2,
    title: "Consolidate UI primitives",
    summary: "Unify duplicated or hand-rolled controls into the project's own canonical components and tokens.",
    rules: ["foundations", "surfaces"],
    checks: [
      "Find duplicated implementations of the same primitive (multiple ad-hoc buttons, inconsistent cards, custom modals without focus traps, hand-rolled menus or tooltips) scattered across views.",
      "Find repeated literal colors, radii, border weights, shadows, and durations that should read from the project's existing tokens or theme config.",
    ],
    fixes: [
      "Consolidate duplicate or one-off UI primitives into the project's own canonical components, extending existing variants and props rather than inventing a rival design system.",
      "Preserve the project's visual identity: keep its palette, typefaces, corner style (sharp, rounded, or pill), and border/shadow language intact.",
      "Delete dead duplicate component files and unused ad-hoc styles left behind after consolidation.",
    ],
  },
  {
    id: "layout",
    number: 3,
    title: "Layout, spacing and alignment",
    summary: "Snap gaps to a scale, tighten grouping, align edges and balance icons optically.",
    rules: ["spacing"],
    checks: [
      "Find arbitrary spacing literals (`13px`, `17px`, `22px`, `28px`) that fall off the project's 4px/8px spacing scale.",
      "Check grouping hierarchy: space inside a group must be at most half the space between groups (label→field < field→field < section→section), relying on space before divider lines.",
      "Check leading-edge alignment across headings, prose, cards and form fields, equal control heights across shared toolbar/form rows, and optical alignment on leading-icon buttons and avatars beside multi-line text.",
      "Check for per-child margin leaks where parent flex/grid `gap` should own the rhythm.",
    ],
    fixes: [
      "Snap off-scale margins, paddings and gaps to the project's spacing scale and replace sibling margins with parent `gap`.",
      "Equalize control heights in shared rows, tighten leading-icon inline padding slightly (`2–4px` less than trailing text padding on pills), align avatars/checkboxes to the first text line, and set prose heading space before to `2–3×` space after.",
    ],
  },
  {
    id: "typography",
    number: 4,
    title: "Typography",
    summary: "Fix type hierarchy, heading leading, wrapping, measure, underlines and tabular figures.",
    rules: ["typography"],
    checks: [
      "Check for stray ad-hoc font sizes/weights, headings inheriting loose `1.5` body line-height, or buttons/badges missing tight `line-height: 1`.",
      "Check `text-wrap: balance` on headings/short titles, `text-wrap: pretty` on body copy, and prose reading measure (`max-width: 65ch`).",
      "Check body text under `20px` for unnecessary `letter-spacing` (which disables ligatures and fights optical sizing) and raw `font-feature-settings` where CSS properties exist.",
      "Check counters, timers, prices, percentages, pagination ranges and table numbers for missing `font-variant-numeric: tabular-nums`, and IDs/hashes for distinguishable glyphs.",
      "Check where readable text (names, titles, filenames, chips) is prematurely truncated with `...`, or where webfonts shift layout on swap.",
    ],
    fixes: [
      "Tighten heading line-heights (`1.1–1.25`), consolidate stray type sizes/weights into the project's scale, remove tracking on body copy under `20px`, and cap prose measure around `60–68ch`.",
      "Add `text-wrap: balance` on headings, `text-wrap: pretty` on body copy, descender-clearing link underlines (`text-underline-offset`), and `font-variant-numeric: tabular-nums` on dynamic or aligned numbers.",
      "Let essential labels wrap; reserve single-line truncation for fixed-height cells and read-only tokens with full values reachable.",
    ],
  },
  {
    id: "color",
    number: 5,
    title: "Color, contrast and theming",
    summary: "Check surface separation, WCAG AA contrast, dark-mode lightness elevation and image outlines.",
    rules: ["surfaces"],
    checks: [
      "Verify body text meets WCAG AA contrast (`>= 4.5:1`) and large text, icons, input borders and focus rings meet `>= 3:1` in every theme the project ships.",
      "Check page-vs-surface separation and dark-mode physics (elevated surfaces step slightly lighter in dark mode with crisp borders, never muddy dark drop shadows).",
      "Hunt for hardcoded `#fff`, `#000`, single-theme grays, or screenshots/avatars whose light or dark edges bleed into matching backgrounds.",
      "Check accent and status color restraint: one primary accent for emphasis/selected states, semantic green/amber/red reserved strictly for status (never conveyed by color alone).",
    ],
    fixes: [
      "Replace hardcoded colors with semantic theme tokens, strip dark-mode drop shadows in favor of surface lightness steps, and ensure `color-scheme` and `::selection` match the active theme.",
      "Raise contrast on muted text, placeholders, status badges and control borders that fall below AA in either theme.",
      "Add a subtle `1px` pure-neutral inner outline (`oklch(0 0 0 / 0.08)` light, `oklch(1 0 0 / 0.1)` dark, `outline-offset: -1px`) on screenshots, thumbnails and avatars.",
    ],
  },
  {
    id: "states",
    number: 6,
    title: "States (loading, empty, error, disabled)",
    summary: "Cover all four async states and eliminate button, tab, border and media layout shifts.",
    rules: ["states", "details"],
    checks: [
      "Audit every async fetch, clipboard copy, and mutation for all four states: idle, pending/loading, done, and failed with retry.",
      "Check for loading flashes under `~300ms`, buttons that shrink/reflow when swapping labels or showing a spinner, `1px → 2px` focus/active border jumps, bold active tabs shifting neighbors, and unreserved image/async heights.",
      "Check every list, table, search and filter view for bare 'No data' / '0 results' strings or stranded table headers.",
      "Check forms for keystroke-by-keystroke premature error nagging, blocked paste on password/OTP fields, vague messages ('Invalid input'), or lost user input on error.",
      "Check disabled controls that hide why they cannot be used.",
    ],
    fixes: [
      "Delay loading indicators `~300ms` (hold `>= 400ms` once shown), lock button width by stacking resting label and spinner/copied label in one `grid-area: 1 / 1` cell (`visibility: hidden`), reserve `aspect-ratio` / `min-height` on media and async containers, and consider `TextMorph`-style grapheme/digit morphing (see `details`) on live counters and Copy/Save confirmations.",
      "Replace bare empties with a clear title, one sentence of guidance, and a primary action (or 'Clear filters' echoing the query for search/filter empties).",
      "Validate fields on blur/submit, clear errors immediately once fixed, focus the first invalid field on submit, link via `aria-invalid` + `aria-describedby`, preserve input on failure with Retry, and support `Cmd/Ctrl+Enter` on multi-line composers.",
      "Prefer enabled controls with clear validation over unexplained disabled buttons; when disabled, explain why visibly nearby.",
    ],
  },
  {
    id: "accessibility",
    number: 7,
    title: "Focus, keyboard and accessibility",
    summary: "Fix native semantics, `:focus-visible`, focus traps, roving keyboard nav, form hints and live regions.",
    rules: ["accessibility", "antipatterns"],
    checks: [
      "Find clickable `<div>`/`<span>` elements, `<button>` elements inside forms missing `type=\"button\"`, and nested interactives (button inside clickable card, link inside link).",
      "Verify every interactive control has an un-animated, un-clipped `:focus-visible` indicator (`>= 3:1`) on every surface.",
      "Check keyboard flows: natural tab order (zero positive `tabindex`), dialogs/drawers marking background `inert`, closing on `Escape` and restoring trigger focus, roving Arrow-key nav on tabs/menus/radios, and keyboard access on `overflow-x: auto` tables/code.",
      "Check form `<label htmlFor>`, `autocomplete`, mobile `inputMode` / `enterKeyHint`, icon-only `aria-label`, image `alt`, single `<h1>` heading hierarchy, `role=\"status\"` live announcements, `@media (forced-colors: active)`, and `200%` zoom.",
    ],
    fixes: [
      "Convert clickable `<div>`/`<span>` elements to native `<button type=\"button\">` or `<a href>` and untangle nested card actions using a stretched primary link (`::after { inset: 0 }`).",
      "Add crisp `:focus-visible` rings (fixing any `overflow: hidden` clipping), `aria-label` on icon buttons, `autocomplete` + `inputMode` on inputs, and mounted `role=\"status\"` announcements for silent updates.",
      "Fix modal/drawer focus trapping, background `inert` + `overscroll-behavior: contain`, `Escape` dismissal, and exact trigger focus restoration.",
    ],
  },
  {
    id: "motion",
    number: 8,
    title: "Motion",
    summary: "Keep high-frequency actions instant, transitions interruptible, popovers origin-aware, and reduced motion respected.",
    rules: ["motion", "details"],
    checks: [
      "Check frequency first: remove animations on high-frequency keyboard actions (command palettes, keyboard tab switches) and tame twitchy hover lifts or scales `> 3%`.",
      "Check for transitions declared only on `:hover`, `transition: all`, `@keyframes` used on interruptible toggles, `ease-in` on entrances, or layout-thrashing animations (`width`, `height`, `top`, `left`, `box-shadow`).",
      "Check popovers/menus scaling from `center` instead of their trigger (`transform-origin`) or entering from `scale(0)`, tooltips lacking initial hover delay + instant adjacent warmup, and stateful icon swaps snapping harshly.",
      "Verify every CSS/JS animation and smooth-scroll rule honors `@media (prefers-reduced-motion: reduce)` by resolving cleanly to its end state.",
    ],
    fixes: [
      "Declare exact-property CSS transitions on base selectors, make `:active` press instant (`scale(0.97–0.985)`—ideally on a `::before` shape layer so text stays razor-sharp, see `details`) with eased or CSS `linear()` spring release, and keep exits shorter than entrances under a `380ms` ceiling.",
      "Anchor popovers/menus to their trigger (`transform-origin`, starting from `scale(0.95–0.98)` + `opacity: 0`; keep modals centered), implement tooltip warmup (`~350ms` initial delay, `0ms` while warm), and animate auto-height disclosures via `grid-template-rows: 0fr → 1fr`.",
      "Add `@media (prefers-reduced-motion: reduce)` overrides (and JS `matchMedia` guards) stripping spatial travel while preserving meaning.",
    ],
  },
  {
    id: "responsive",
    number: 9,
    title: "Responsive and touch",
    summary: "Eliminate horizontal overflow, fix `100dvh`, safe areas, `16px` inputs and `40px` touch targets.",
    rules: ["spacing", "antipatterns"],
    checks: [
      "Test narrow mobile widths (`~375px`) and desktop widths for horizontal page scroll, rigid widths `> 320px`, or missing `min-width: 0` on flex/grid children.",
      "Check for `100vh` clipping under mobile browser bars, missing `viewport-fit=cover` / `env(safe-area-inset-*)` on fixed bottom chrome, and sticky headers starving short screens.",
      "Check touch hit areas (`< 40×40px`), mobile input font sizes (`< 16px` triggers iOS focus zoom), and `maximum-scale=1` / `user-scalable=no` zoom locks.",
      "Check for sticky `:hover` styles on touch devices (missing `@media (hover: hover)`) and actions hidden behind hover alone.",
    ],
    fixes: [
      "Wrap wide tables and `<pre>` blocks in `overflow-x: auto` containers, switch rigid tracks to `minmax(0, 1fr)`, and add `min-width: 0` + `overflow-wrap: anywhere` for long identifiers.",
      "Replace `100vh` with `100dvh` (or `100svh`), pad fixed edges with `env(safe-area-inset-*)`, raise mobile form inputs to `>= 16px`, and expand compact touch targets to `>= 40×40px` via `::after` hit areas.",
      "Gate hover effects behind `@media (hover: hover)` and expose hover-only actions on touch and keyboard.",
    ],
  },
  {
    id: "copy",
    number: 10,
    title: "Copy and microcopy",
    summary: "Replace generic labels with specific verbs, fix pluralization and write actionable error text.",
    rules: ["copy", "states"],
    checks: [
      "Check buttons and confirmation dialogs for vague labels ('OK', 'Submit', 'Yes', 'Confirm', 'Click here').",
      "Check error messages, empty states, and pending indicators for raw status codes, developer jargon, blameful or cute filler ('Oops!'), or generic 'Loading...'.",
      "Check count strings for `" + "1 items" + "` pluralization bugs, mixed Title Case vs sentence case, straight quotes/apostrophes, or ASCII `...` in UI prose.",
    ],
    fixes: [
      "Use specific verb+noun labels ('Save changes', 'Delete API key', 'Send invite') with safe default focus on destructive confirmations.",
      "Rewrite errors to state what failed and how to fix it, name the active work in pending states ('Saving…', 'Searching…'), and handle `0` / `1` / `n` counts cleanly.",
      "Standardize on sentence case and real typographic punctuation (`’`, `“`, `”`, `…`, `–`, `×`) in UI copy while keeping straight quotes in code.",
    ],
  },
  {
    id: "consistency",
    number: 11,
    title: "Consistency and cleanup",
    summary: "Align concentric radii and icons, remove affordance lies, and stress-test worst-case data.",
    rules: ["antipatterns", "checklist"],
    checks: [
      "Check nested border-radii for concentric geometry (`inner = outer - padding`) and stray off-scale corner radii.",
      "Check icon stroke weights, optical sizing beside text, `flex-shrink: 0`, and mixed icon sets.",
      "Hunt for affordance lies and redundant UI: duplicate links or CTAs shown twice in the same view (e.g. top bar + footer on one screen), eyebrows echoing the subtitle beneath them, hover/pointer styles on static cards, `title` attributes hiding required info, or links indistinguishable from plain text.",
      "Stress-test views against worst-case real data (60-char unbroken emails/URLs, 1-char names, missing optional fields, `0` items, `999,999+` badge counts), `z-index: 9999` sprawl, and dead CSS.",
    ],
    fixes: [
      "Align radii to one consistent scale with concentric nested corners, unify icon sizing/stroke weight, and collapse doubled `1px` borders.",
      "Remove duplicate links, repeated actions, and echoed copy from the same view, strip false hover/pointer affordances from static elements, harden containers against extreme content lengths, replace `z-index: 9999` with a clean layer scale, and run `get_rules(\"checklist\")`.",
    ],
  },
  {
    id: "report",
    number: 12,
    title: "Report",
    summary: "Verify affected views and summarize what was consolidated, fixed, and left for the user.",
    rules: ["checklist"],
    checks: [
      "Re-verify affected views after edits (typecheck, lint, build, plus live browser, `375px` mobile, dark-mode, `200%` zoom and keyboard Tab check when available).",
      "Confirm zero regressions in brand identity, dark mode, mobile layout, or keyboard flows.",
    ],
    fixes: [
      "Return a tight, scannable final report (bullet points, one line per item, no step-by-step recap; omit empty sections).",
    ],
  },
] as const;

export const STEP_IDS = POLISH_STEPS.map((s) => s.id);

const FRAMEWORK_NOTES: Record<Framework, string> = {
  react:
    "Stack note (React): Work inside the project's existing components, hooks, styling setup, and visual language. Consolidate duplicate primitives into canonical shared components, avoid unnecessary layout-thrashing effects, and suppress initial mount animations (`initial={false}`) on stateful icons and toggles.",
  next:
    "Stack note (Next.js): Keep Server Components on the server (only add `'use client'` at interactive leaves), preserve `next/image` dimensions/`sizes` and `next/font` zero-CLS variables, and edit inside the project's existing styling conventions.",
  vue:
    "Stack note (Vue): Edit directly in `.vue` SFCs, `<style scoped>` / existing CSS, and Vue `<Transition>` idioms. Consolidate duplicate primitives natively in Vue and apply the universal craft rules directly.",
  svelte:
    "Stack note (Svelte): Edit directly in `.svelte` components, scoped styles, and CSS/Svelte transitions (honoring `prefers-reduced-motion`). Consolidate duplicate primitives natively in Svelte.",
  astro:
    "Stack note (Astro): Keep `.astro` components zero-JS by default, hydrate interactive islands sparingly, scope styles cleanly, and preserve view-transition and reduced-motion hygiene.",
  remix:
    "Stack note (Remix / React Router): Leverage progressive form actions, optimistic/pending navigation states (`useNavigation` / `useFetcher` with ~300ms busy delay), and preserve user form inputs across action errors.",
  solid:
    "Stack note (SolidJS): Preserve fine-grained reactivity (never destructure props), consolidate shared primitives cleanly, and prefer CSS transitions on compositor properties.",
  angular:
    "Stack note (Angular): Edit within existing standalone/module components, host bindings, CDK accessibility primitives (`FocusTrap`, `Overlay`), and component styles without introducing parallel styling systems.",
  html:
    "Stack note (HTML/CSS): Edit semantic HTML and modern native CSS directly (`<dialog>`, `:focus-visible`, `@starting-style`, CSS custom properties, `light-dark()`, `@media (hover: hover)`). Consolidate duplicate rules cleanly without adding a framework.",
  tailwind:
    "Stack note (Tailwind CSS): Express fixes in the project's Tailwind theme tokens (`@theme` / `tailwind.config`) and utilities (`gap-*`, `min-w-0`, `focus-visible:*`, `motion-reduce:*`, `tabular-nums`, `text-balance`, `text-pretty`, `min-h-dvh`, `starting:*`). Do not fight Tailwind with ad-hoc stylesheets.",
  other:
    "Stack note: Match the project's existing framework, component patterns, and styling conventions. Consolidate duplicate primitives natively and apply the universal craft rules directly.",
};

const SURFACE_NOTES: Record<Exclude<Surface, "ai-app">, string> = {
  marketing:
    "Surface focus (marketing): Prioritize hero hierarchy, vertical section rhythm, readable prose measure (~65ch), crisp above-the-fold legibility without `opacity: 0` traps, one-shot scroll reveals, neutral outlines on product screenshots, and clear CTA contrast.",
  dashboard:
    "Surface focus (dashboard): Prioritize dense-but-scannable alignment, equal control heights in toolbars/filter bars, `tabular-nums` on metrics and table columns, contained table scrolling with keyboard access, structured empty/filter-empty states, instant keyboard actions, and dark-mode parity.",
  saas:
    "Surface focus (SaaS): Prioritize form validation and error recovery, zero-shift busy buttons on mutations, origin-aware menus/popovers, tooltip warmup on toolbars, destructive action confirmations, and clear empty/onboarding states.",
  ecommerce:
    "Surface focus (e-commerce): Prioritize `tabular-nums` on prices/totals, reserved `aspect-ratio` and neutral inner outlines on product media (zero CLS), `>= 40×40px` touch targets and `inputMode`/`autocomplete` in cart/checkout forms, actionable validation errors, and instant add-to-cart feedback.",
  "mobile-web":
    "Surface focus (mobile web): Prioritize `100dvh`, `viewport-fit=cover` + `env(safe-area-inset-*)` on fixed chrome, `>= 40×40px` touch targets, `>= 16px` inputs with mobile `inputMode`, zero horizontal scroll at `375px`, `@media (hover: hover)`, and `overscroll-behavior: contain` on sheets.",
  "internal-tool":
    "Surface focus (internal tool): Prioritize keyboard speed (zero animation on command palettes and shortcut actions), dense table/list clarity, explicit status and error recovery, zero decorative entrance choreography for repeat users, and crisp focus indicators.",
  other:
    "Surface focus: Apply the polish pass evenly across the views and components in scope.",
};

const AI_APP_SECTION = `## AI interface checks (\`surface: "ai-app"\`)

Run these additional checks alongside steps 6 (States), 7 (Accessibility) and 8 (Motion):

- **Streaming & layout stability**: Reserve container height before tokens arrive so content below never jumps while text streams. Auto-scroll should follow new output only while the reader is at the bottom; once they scroll up, hold position and show a clear "Jump to latest" control.
- **Agent states & tool steps**: Distinguish thinking/reasoning, running tool calls, paused, completed and failed states with clear labels and consistent status colors (accent for active work, success for done, danger for failed). Collapse finished reasoning/tool traces cleanly while letting users inspect raw input/output on demand.
- **Approvals & human-in-the-loop**: Before high-impact tool actions, show what the agent intends to do, the exact diff or parameters, and specific Approve / Edit / Reject controls with safe default focus.
- **Stop, retry & regenerate**: Keep Stop immediately reachable in the composer during generation, allow retrying failed turns or individual failed tool steps without losing user input, and keep branch/version switching stable when regenerating replies.
- **Prompt composer & limits**: Keep Send/Stop in a steady slot (no button jumping), support \`Cmd/Ctrl+Enter\` or \`Enter\` conventions cleanly, handle pasted content/attachments with clear removal and error feedback, and surface context/usage limits before the user hits a wall.
- **Code blocks & diffs**: Verify syntax contrast in both light and dark themes, contained horizontal scrolling (\`overflow-x: auto\` with keyboard access), width-locked Copy with a \`role="status"\` announcement, and zero flicker while streaming.`;

export type PolishArgs = {
  scope?: string;
  paths?: string[];
  framework?: Framework;
  surface?: Surface;
  focus?: string[];
  mode?: PolishMode;
};

const STEP_MAP = new Map<string, PolishStep>(POLISH_STEPS.map((s) => [s.id, s]));

function normalizeArgs(raw: Record<string, unknown> = {}): {
  scope: string;
  paths: string[];
  framework?: Framework;
  surface?: Surface;
  focus: string[];
  invalidFocus: string[];
  mode: PolishMode;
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
  const mode: PolishMode =
    typeof raw.mode === "string" && (MODES as readonly string[]).includes(raw.mode)
      ? (raw.mode as PolishMode)
      : "fix";
  return { scope, paths, framework, surface, focus, invalidFocus, mode };
}

function renderStep(step: PolishStep, mode: PolishMode): string {
  const ruleRefs = step.rules.map((r) => `\`get_rules("${r}")\``).join(", ");
  return [
    `### ${step.number}. ${step.title} (\`${step.id}\`)`,
    `Load rules: ${ruleRefs}`,
    "",
    "**Check:**",
    ...step.checks.map((c) => `- ${c}`),
    "",
    mode === "review" ? "**Recommend when violated:**" : "**Fix:**",
    ...step.fixes.map((f) => `- ${f}`),
  ].join("\n");
}

function renderPolishPass(args: ReturnType<typeof normalizeArgs>): string {
  const isReview = args.mode === "review";
  const selectedSteps = args.focus.length
    ? POLISH_STEPS.filter((s) => args.focus.includes(s.id))
    : isReview
      ? POLISH_STEPS.filter((s) => s.id !== "report")
      : [...POLISH_STEPS];

  const out: string[] = [
    isReview ? "# UI Polish review" : "# UI Polish pass",
    "",
    isReview
      ? "Run a read-only, severity-ranked frontend craft audit across the project's UI: inspect primitive consistency, spacing, typography, contrast, states, accessibility, motion, responsive layout and copy without modifying source files, and return an actionable findings table."
      : "Run a universal frontend craft sweep: consolidate the project's duplicated UI primitives, fix spacing, typography, contrast, states, accessibility, motion, responsive layout and copy directly in the codebase, and finish with a short report, without overwriting the project's brand or design system.",
    "",
    "## Target & ground rules",
    `- **Scope:** ${args.scope}`,
    ...(isReview ? [`- **Mode:** review (read-only audit; do not edit source files)`] : []),
    ...(args.paths.length ? [`- **Paths:** ${args.paths.map((p) => `\`${p}\``).join(", ")}`] : []),
    ...(args.framework ? [`- **Framework:** ${args.framework}`] : []),
    ...(args.surface ? [`- **Surface:** ${args.surface}`] : []),
    ...(args.focus.length ? [`- **Focused steps:** ${args.focus.join(", ")}`] : []),
    ...(args.invalidFocus.length
      ? [`- **Ignored unknown focus ids:** ${args.invalidFocus.join(", ")} (valid: ${STEP_IDS.join(", ")})`]
      : []),
    "- **Preserve the project's design system:** Keep the project's own brand colors, font families, corner-radius personality (sharp, rounded, or pill), borders/shadows, and component library. Fix inconsistencies and craft defects rather than imposing a rival aesthetic.",
    isReview
      ? "- **Cite exact evidence:** Every finding must cite `path/to/file:line`, show the concrete Before and After code/value in the project's own stack, and consolidate repeated systemic defects into one row."
      : "- **Consolidate natively:** Unify duplicated or ad-hoc UI controls into the project's own canonical components and tokens without breaking public props or routing.",
    "- **Load rules as you go:** Before auditing or editing a category, call `get_rules` for the topics listed in that step (pass `topics: [...]` to batch multiple topics in one call).",
    isReview
      ? "- **Severity scale:** `HIGH` blocks users, breaks keyboard/touch/theme usability, or causes disruptive layout shifts; `MEDIUM` hurts hierarchy, state clarity, or system consistency; `LOW` is isolated visual or typographic polish."
      : "- **Fix, don't just audit:** Apply clean, surgical fixes directly in the codebase, then verify they compile and hold up across light/dark themes, keyboard navigation, and `375px` mobile viewports.",
    "",
    args.framework
      ? FRAMEWORK_NOTES[args.framework]
      : "Stack note: Detect the project's framework, component library, and styling system in step 1 and work natively inside it, preserving its visual identity.",
    ...(args.surface && args.surface !== "ai-app" ? ["", SURFACE_NOTES[args.surface]] : []),
    "",
    isReview ? "## Ordered review checks" : "## Ordered polish steps",
    "",
    ...selectedSteps.flatMap((step, i) => {
      const blocks = [renderStep(step, args.mode), ""];
      if (args.surface === "ai-app" && step.id !== "report" && selectedSteps[i + 1]?.id === "report") {
        blocks.push(AI_APP_SECTION, "");
      }
      return blocks;
    }),
  ];

  if (args.surface === "ai-app" && !selectedSteps.some((s) => s.id === "report")) {
    out.push(AI_APP_SECTION, "");
  }

  if (isReview) {
    out.push(
      "## Review output format",
      "",
      "Present findings grouped by area in one scannable Markdown table (omit areas with zero findings), ordered `HIGH` → `MEDIUM` → `LOW`:",
      "",
      "| Severity | Location | Before | After | Why |",
      "| --- | --- | --- | --- | --- |",
      "| `HIGH` / `MEDIUM` / `LOW` | `path/to/file:line` | Current code or value | Concrete replacement in the project's stack | Violated craft principle and user impact |",
      "",
      "End with:",
      "1. **Verification** — checks run (live viewport widths, themes, keyboard flow, or static inspection limits).",
      "2. **Verdict** — `Block` if any `HIGH` finding remains, `Needs changes` if only `MEDIUM`/`LOW` remain, or `Approve` when zero actionable findings remain.",
    );
  } else {
    out.push(
      "## Final report format",
      "",
      "Keep the final report short and scannable: one-line bullets, no step-by-step recap, no repeating unchanged rules, and omit any section that has nothing to report:",
      "1. **Changed** — key consolidations and craft fixes made (brief bullets with file paths, grouped by area rather than all 12 steps).",
      "2. **Left for you** — only if needed: open product/copy/brand decisions or unverified items.",
      "3. **Checks** — one line with what ran and passed (e.g. typecheck, lint, build).",
    );
  }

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
