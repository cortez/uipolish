---
name: uipolish
description: "Universal frontend craft sweep for coding agents: consolidate duplicated UI primitives and apply brand-neutral craft rules (spacing, typography, contrast, states, accessibility, motion, responsive, copy) in any stack without overwriting the project's design system."
---

# UI Polish

UI Polish is a universal frontend craft sweep and rule set for coding agents.
Run it on any project to consolidate duplicated primitives and elevate spacing,
typography, contrast, states, accessibility, motion, responsive layout and copy,
**strictly inside the project's own design system, tokens and brand**.

## Run a polish sweep

When asked to run UI Polish (or polish, refine, or audit a frontend):

- **With MCP connected** (`https://uipolish.com/mcp`): call `polish` with any
  known `scope`, `paths`, `framework`, `surface` (pass `"ai-app"` only for AI
  apps), `focus` steps, or `mode` (`"fix"` default, or `"review"` for a
  read-only severity-ranked audit), or use `audit_code(code, filename?)` for a
  fast deterministic static scan on a snippet/file, then follow the ordered sweep:
  1. Inventory routes, tokens, component library, themes and duplicated primitives.
  2. Consolidate duplicated or ad-hoc controls into the project's own canonical
     components without overwriting the project's visual identity.
  3. Load each step's `get_rules` topics (pass `topics: [...]` to batch multiple
     topics in one call) and apply surgical fixes directly in code, working
     natively in the project's tokens and conventions.
- **Without MCP**: follow [references/polish.md](references/polish.md) in order
  and read the referenced rule files below.

Finish with a short, scannable report (one-line bullets, no step-by-step recap):
what changed, anything left for the user (if any), and checks run.

## The rules

{{OPINIONS}}

Before writing or editing UI, read the reference for what you're touching:

| Working on | Read |
|---|---|
| Full frontend polish sweep | [references/polish.md](references/polish.md) |
| Tokens, focus, global CSS | [references/foundations.md](references/foundations.md) |
| Layout, spacing, optical balance, mobile | [references/spacing.md](references/spacing.md) |
| Type scale, leading, wrapping, numbers | [references/typography.md](references/typography.md) |
| Contrast, dark mode, radii, image outlines | [references/surfaces.md](references/surfaces.md) |
| Loading, zero-shift buttons, empty, errors | [references/states.md](references/states.md) |
| Focus traps, keyboard nav, forms, ARIA | [references/accessibility.md](references/accessibility.md) |
| Timing, popovers, tooltip warmup, transitions | [references/motion.md](references/motion.md) |
| Action verbs, errors, counts, punctuation | [references/copy.md](references/copy.md) |
| Affordance lies, CLS traps, worst-case data | [references/antipatterns.md](references/antipatterns.md) |
| Signature craft recipes (`TextMorph`, `::before` press, `linear()` springs) | [references/details.md](references/details.md) |

## Before calling UI done

Go through [references/checklist.md](references/checklist.md). Every item is
a yes or no.
