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

- **Preserve the brand, unify the system.** Work inside the project's existing tokens, fonts, colors, radii, and component library. Consolidate duplicated ad-hoc primitives into the project's own canonical components instead of introducing a rival design system.
- **Leave fast, arrive slower.** Exits resolve faster than entrances (e.g. ~120ms out, 160–200ms in) on ease-out curves. Use CSS transitions over keyframes for interruptible UI, never animate layout properties (`width`, `height`, `top`, `left`), never use `transition: all`, and keep UI transitions under 380ms.
- **Motion only with purpose.** Never animate high-frequency keyboard actions (command palettes, shortcut toggles). Anchor popovers to their trigger (`transform-origin`), never enter from `scale(0)`, keep hover states calm without twitchy lifts, and skip bounce on opacity or color changes.
- **Busy waits 300ms before it shows.** Fast responses never flash a spinner. Once a loading indicator appears, keep it visible at least 400ms so it reads cleanly instead of flickering.
- **Every async action has four states.** Idle, loading, done, and failed with recovery: every fetch, mutation, and list handles all four, preserving user input and stating what failed and how to fix it.
- **Focus is for keyboards.** Every interactive control shows a clear, un-animated `:focus-visible` indicator (>= 3:1 contrast) on every surface it sits on, never `outline: none` without a replacement, never clipped by `overflow: hidden`, and never a distracting ring on mouse click.
- **Nothing shifts.** Stack button labels and spinners in one CSS grid cell so width never changes while busy, use `tabular-nums` on dynamic or aligned numbers, reserve `aspect-ratio` on media, and never grow border width on focus or active tabs.
- **One consistent scale.** Spacing snaps to one rhythm (inner group gap <= half outer gap), controls sharing a row share one height, asymmetric icons align optically, and nested corners stay concentric (`inner = outer - padding`).
- **Native and accessible first.** Native `<button>` and `<a>` over clickable `<div>`s, full keyboard and focus-trap flows, `aria-label` on icon-only controls, `role="status"` for silent updates, >= 40×40px touch targets, >= 16px touch inputs, and WCAG AA contrast in every theme.
- **Reduced motion keeps the meaning.** Honor `prefers-reduced-motion: reduce` everywhere by replacing movement with instant state changes or quiet fades, never by hiding content or leaving elements stuck at `opacity: 0`.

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
