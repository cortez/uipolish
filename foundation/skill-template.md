---
name: uipolish
description: "Universal frontend craft sweep for coding agents: consolidate duplicated UI primitives, fix concentric radii, padding, and CLS, and add lightweight fail-safe motion across spacing, typography, contrast, states, accessibility, responsive layout, and copy without overwriting the project's design system."
---

# UI Polish

UI Polish is a universal frontend craft sweep and rule set for coding agents.
Run it on any project to consolidate duplicated primitives, align concentric
radii and padding to the pixel, eliminate load and post-interaction CLS, elevate
flat UI controls with lightweight fail-safe motion, and harden accessibility,
contrast, states, responsive layout and copy—**strictly inside the project's own
design system, tokens and brand**.

## Run a polish sweep

When asked to run UI Polish (or polish, refine, or audit a frontend):

- **With MCP connected** (`https://uipolish.com/mcp`): call `polish` with any
  known `scope`, `paths`, `framework`, `surface` (pass `"ai-app"` only for AI
  apps), `focus` steps, `mode` (`"fix"` default, or `"review"` for a read-only
  severity-ranked audit), and optional `includeRules: true` to bundle all active
  rule references in one round-trip, then execute the full two-pass workflow:
  1. **Build a complete component & route ledger (never grep-and-bail):** list
     and read every route, modal/sheet, toolbar, card, and shared UI primitive
     in scope. Regex greps alone miss pinched nested radii, 3-sided inset
     mismatches, uneven paddings, height drift, double containers, and post-click CLS.
  2. **Load all referenced rules:** if not already bundled via `includeRules: true`,
     call `get_rules({ topics: [...] })` (never skipping `surfaces` or `details`)
     and consolidate one-off controls and box-in-a-box double containers into
     the project's canonical components.
  3. **Fix micro-geometry, eliminate CLS, and elevate motion safely:** enforce
     concentric nested corners (`innerRadius = max(0, outerRadius - inset)`),
     equal 3-sided insets (`(outerHeight - innerHeight) / 2`) on inner chips,
     buttons, and `<kbd>` hints, pixel-exact sibling control heights (`1 : 1`
     icon buttons), zero load/hydration/interaction CLS, and lightweight
     fail-safe motion (sliding tab/segmented pills, `grid-template-rows`
     disclosures with rotating chevrons, origin-aware popovers, grid-stacked
     icon swaps, `0ms` keyboard actions & context-menu opens) that **never**
     flashes on mount, lags on resize, smears on theme switch, or locks clicks.
  4. **Mandatory second-pass adversarial review before reporting:** batch-scan
     all touched UI files in one call via `audit_code({ files: [{ filename, code }, ...] })`
     (passing actual file contents, never shell `$(cat ...)`—or run
     `npx github:cortez/uipolish` in the terminal), stress-test against the
     `break-ui` edge-case matrix, inspect live rendered DOM at `1440px` and
     `375px` whenever a dev server or browser tool is available, and re-walk
     every file in your ledger against `get_rules("checklist")`. Fix every
     remaining `HIGH`, `MEDIUM`, and `LOW` craft detail before summarizing.
- **Without MCP**: follow [references/polish.md](references/polish.md) in order,
  read every referenced rule file below (including `surfaces.md` and
  `details.md`), and complete the same two-pass review gate against
  [references/checklist.md](references/checklist.md).

Finish with a short, scannable report (one-line bullets, no step-by-step recap):
what changed, anything left for the user (if any), and exact checks run.

## The rules

{{OPINIONS}}

Before writing or editing UI, read the reference for what you're touching:

| Working on | Read |
|---|---|
| Full frontend polish sweep | [references/polish.md](references/polish.md) |
| Tokens, focus, global CSS | [references/foundations.md](references/foundations.md) |
| Padding, 3-sided insets, height parity, mobile | [references/spacing.md](references/spacing.md) |
| Type scale, leading, wrapping, numbers | [references/typography.md](references/typography.md) |
| Concentric radii, contrast, dark mode, image outlines | [references/surfaces.md](references/surfaces.md) |
| Zero load/interaction CLS, loading, empty, errors | [references/states.md](references/states.md) |
| Focus traps, keyboard nav, forms, ARIA | [references/accessibility.md](references/accessibility.md) |
| Zero-broken-motion contract, timing, popovers, tooltips | [references/motion.md](references/motion.md) |
| Action verbs, errors, counts, punctuation | [references/copy.md](references/copy.md) |
| Geometry traps, affordance lies, CLS traps, worst-case data | [references/antipatterns.md](references/antipatterns.md) |
| Fail-safe motion & craft recipes (sliding pills, disclosures, `TextMorph`, `::before` press) | [references/details.md](references/details.md) |

## Before calling UI done

Go through [references/checklist.md](references/checklist.md) across every view
in scope. Every item must be a yes—fix any no before reporting.
