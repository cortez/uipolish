---
name: ui-polish
description: "Universal frontend craft sweep for coding agents: consolidate duplicated UI primitives and apply brand-neutral craft rules (spacing, typography, contrast, states, accessibility, motion, responsive, copy) in any stack without overwriting the project's design system."
---

# UI Polish

UI Polish is a universal frontend craft sweep and rule set for coding agents.
Run it on any project to consolidate duplicated primitives and elevate spacing,
typography, contrast, states, accessibility, motion, responsive layout and copy
— **inside the project's own design system, tokens and brand**.

## Run a polish sweep

When asked to run UI Polish (or polish/audit a frontend):

- **With MCP connected** (`https://uipolish.com/mcp`): call `polish` with any
  known `scope`, `paths`, `framework`, `surface` (pass `"ai-app"` only for AI
  apps), or `focus` steps, then follow the ordered sweep:
  1. Inventory routes, tokens, component library, themes and duplicated primitives.
  2. Consolidate duplicated/ad-hoc controls into the project's own canonical
     components — never overwrite the project's visual identity.
  3. Load each step's `get_rules(topic)` doc and apply fixes directly in code,
     working natively in the project's tokens and conventions.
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
| Layout, spacing and touch | [references/spacing.md](references/spacing.md) |
| Text, sizes, numbers | [references/typography.md](references/typography.md) |
| Cards, borders, contrast, radius | [references/surfaces.md](references/surfaces.md) |
| Loading, empty, error, disabled | [references/states.md](references/states.md) |
| Focus, keyboard, ARIA, zoom | [references/accessibility.md](references/accessibility.md) |
| Anything that moves | [references/motion.md](references/motion.md) |
| Microcopy, labels and errors | [references/copy.md](references/copy.md) |
| Review before you ship | [references/antipatterns.md](references/antipatterns.md) |

## Before calling UI done

Go through [references/checklist.md](references/checklist.md). Every item is
a yes or no.
