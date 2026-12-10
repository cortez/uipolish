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

- **Preserve the brand, unify the system.** Work inside the project's existing tokens, fonts, colors, radii, and component library. Consolidate duplicated ad-hoc primitives into the project's own canonical components instead of introducing a rival design system.
- **Leave fast, arrive slower.** Exits resolve faster than entrances (e.g. ~120ms out, 160–200ms in) on ease-out curves. Never animate layout properties (`width`, `height`, `top`, `left`), never use `transition: all`, and keep every UI transition under 380ms.
- **Motion only with purpose.** Springs and movement belong where physical elements shift position or size. Opacity and color transitions never bounce; hover states stay calm without gratuitous lifts or scales.
- **Busy waits 300ms before it shows.** Fast responses never flash a spinner. Once a loading indicator appears, keep it visible at least 400ms so it reads cleanly instead of flickering.
- **Every async action has four states.** Idle, loading, done, and failed with recovery — every fetch, mutation, and list handles all four, with errors stating what happened and what to do next.
- **Focus is for keyboards.** Every interactive control shows a clear, un-animated `:focus-visible` indicator on every surface it sits on, never `outline: none` without a replacement, and never a distracting ring on mouse click.
- **Nothing shifts.** Buttons hold their width while busy, dynamic or aligned numbers use `tabular-nums`, media reserves its `aspect-ratio`, and async containers reserve height so the page never jumps.
- **One consistent scale.** Spacing snaps to one rhythm (inner group gap <= half outer gap), controls sharing a row share one height, and nested corners stay concentric (`inner = outer - gap`).
- **Native and accessible first.** Native `<button>` and `<a>` over clickable `<div>`s, full keyboard navigation, `aria-label` on icon-only controls, `role="status"` for silent updates, >= 40×40px touch targets, and WCAG AA contrast in every theme.
- **Reduced motion keeps the meaning.** Honor `prefers-reduced-motion: reduce` everywhere by replacing movement with instant state changes or quiet fades — never by hiding content or breaking transitions.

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
