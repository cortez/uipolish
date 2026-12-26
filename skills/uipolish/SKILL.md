---
name: uipolish
description: "Universal single-run UI & UX craft pass for coding agents: establish visual hierarchy, consolidate duplicated primitives, fix concentric radii, padding, form/table ergonomics, and CLS, and add lightweight fail-safe motion across every screen without overwriting the project's brand."
---

# UI Polish

UI Polish is a universal, single-run UI and UX craft sweep for coding agents.
Run it once on any frontend to clarify visual hierarchy and UX flows,
consolidate duplicated primitives, align concentric radii and padding to the
pixel, eliminate load and post-interaction CLS, elevate flat controls with
lightweight fail-safe motion, and harden accessibility, contrast, states,
responsive layout and copy—**strictly inside the project's own design system,
tokens and brand**.

## Run a complete pass in one shot

When asked to run UI Polish (or polish, refine, or audit a frontend), execute
the **entire pass autonomously from start to finish**—never stop after 1–2
sample files to ask whether to continue to the remaining routes:

- **With MCP connected** (`https://uipolish.com/mcp`): call `polish` with any
  known `scope`, `paths`, `framework`, `surface` (pass `"ai-app"` only for AI
  apps), `focus` steps, and `mode` (`"fix"` default, or `"review"` for a
  read-only severity-ranked audit; active craft rules bundle automatically
  unless `includeRules: false`), then run all four phases end-to-end:
  1. **Baseline scan & complete file ledger (never grep-and-bail):** list and
     read every route, layout, modal/sheet, form, table, toolbar, and shared UI
     primitive in scope, and run a baseline static scan (`npx github:cortez/uipolish`
     in the terminal or batch `audit_code({ files })`) so every deterministic
     defect is queued upfront.
  2. **Upgrade root CSS, shared primitives & strip non-brand clutter first (app-wide leverage):**
     fix global CSS hygiene, consolidate one-off controls and box-in-a-box
     double containers into the project's canonical shared components (`Button`,
     `Input`, `Select`, `Textarea`, `Card`, `Dialog`/`Drawer`, `Menu`/`Popover`,
     `Tabs`/`SegmentedControl`, `Table`, `Badge`, `Toast`, `Tooltip`), and strip
     AI-slop decoration not owned by the brand (colored left accent stripes,
     glowing borders, pulsing dots, sparkle/emoji icons, unactionable KPI tiles,
     default-state badges, and redundant helper sublabels) so every screen
     upgrades at once.
  3. **Polish UI hierarchy, UX flows, micro-geometry, CLS & motion across every
     screen in the ledger:** establish one filled primary CTA per surface,
     exception-only badges, and a 3-tier text contrast hierarchy; use the right
     control for choice count and save model (switches vs checkboxes, segmented
     controls for 2–4 choices), make navigable list/table rows fully clickable
     with a pre-hover cue (`›`), never nest modals, follow natural domain flow
     order, cap long secondary lists with `"Show more"`, right-align numeric
     table columns (`tabular-nums`), reserve monospace strictly for code/IDs,
     add trimmed search with clear/`Escape`, sync tabs/filters to the URL, and
     ensure non-dead-end Back/breadcrumb navigation; enforce concentric nested
     corners (`innerRadius = max(0, outerRadius - inset)`), equal 3-sided insets
     (`(outerHeight - innerHeight) / 2`), pixel-exact sibling control heights
     (`1 : 1` icon buttons), zero load/hydration/interaction CLS (one
     layout-matched skeleton without empty-state flashes), and fail-safe motion
     (sliding pills, `grid-template-rows` disclosures with rotating chevrons,
     origin-aware popovers, grid-stacked icon swaps, `0ms` keyboard &
     context-menu opens).
  4. **Mandatory second-pass adversarial review ("critique, then delete more") & live verification:**
     re-walk every screen to strip any remaining noise and clean up orphaned
     props/CSS from removed UI, re-run batch `audit_code({ files })` (or
     `npx github:cortez/uipolish`) to zero findings, run project
     `typecheck`/`lint`/`test`/`build`, stress-test against the adversarial
     edge-case matrix, inspect live rendered DOM at `1440px` and `375px` in
     light & dark themes whenever a dev server or browser tool is available, and
     verify every item in `get_rules("checklist")`. Fix every remaining `HIGH`,
     `MEDIUM`, and `LOW` detail before reporting.
- **Without MCP**: follow [references/polish.md](references/polish.md) in order,
  read every referenced rule file below (including `surfaces.md` and
  `details.md`), and complete the same single-run workflow and two-pass review
  gate against [references/checklist.md](references/checklist.md).

Finish with a short, scannable report (one-line bullets, no step-by-step recap):
what changed, anything left for the user (if any), and exact checks run.

## The rules

- **Preserve the brand, unify the system.** Work inside the project's existing tokens, fonts, colors, radii, and component library. Consolidate duplicated ad-hoc primitives and box-in-a-box wrappers into canonical shared components, strip non-brand AI decoration (glowing borders, colored left stripes, pulsing dots, sparkle/emoji icons, default-state badges, redundant helper sublabels, and dead plumbing), and establish clear visual hierarchy: one primary filled CTA per surface, three text-contrast tiers, and whitespace before borders.
- **Leave fast, arrive slower.** Exits resolve faster than entrances (e.g. ~120ms out, 160–220ms in) on strong ease-out curves. Use CSS transitions over keyframes for interruptible UI, set `pointer-events: none` immediately on closing overlays, never animate layout properties (`width`, `height`, `top`, `left`), never use `transition: all`, and keep UI transitions under 380ms.
- **Motion only with purpose.** Never animate high-frequency keyboard actions (command palettes, shortcut toggles, right-click context menus), and never scale or lift static cards or images on hover. Elevate interactive primitives—sliding tab/segmented pills, `grid-template-rows` disclosures, rotating chevrons, origin-aware popovers (`transform-origin`, never `scale(0)`), and stateful icon crossfades—only with fail-safe patterns that never flash on mount, glitch on resize, or desync text contrast.
- **Busy waits 300ms before it shows.** Fast responses never flash a spinner. Once a loading indicator appears, keep it visible at least 400ms so it reads cleanly instead of flickering, and keep previous list data visible while filtering or sorting.
- **Every async action and flow has a complete path.** Idle, loading, done, and failed with recovery: every fetch, mutation, search, and list handles all four without discarding input, picks the right control for the choice count and save model, makes navigable list rows fully clickable with a pre-hover cue, caps long secondary lists with `"Show more"`, never nests modals, follows real-world domain flow order, syncs filter/tab state to the URL, and never strands users on a dead-end screen.
- **Focus is for keyboards.** Every interactive control shows a clear, un-animated `:focus-visible` indicator (>= 3:1 contrast) on every surface it sits on, never `outline: none` without a replacement, never clipped by `overflow: hidden`, and never a distracting ring on mouse click.
- **Nothing shifts.** Eliminate load, hydration, and interaction CLS: match fallback font metrics, size every `<img>`, `<svg>`, and avatar wrapper upfront, use one layout-matched skeleton sized to full `line-height` (never chaining skeletons or flashing an empty state while loading), stack button labels/spinners in one `1 / 1` CSS grid cell, never change `font-weight` or `border-width` on hover/focus/selection, reserve conditional message/button slots, float autocompletes above modals, and right-align numeric table columns with `tabular-nums`.
- **One consistent scale.** Spacing snaps to one proximity rhythm (controls sit beside what they change, inner group gap <= half outer gap), controls sharing a row share one exact pixel height (`1:1` square on icon buttons), monospace is reserved strictly for machine-readable code and IDs, nested corners stay concentric (`outerRadius = innerRadius + inset`), and inner chips or `<kbd>` badges keep equal top, bottom, and inline-edge clearance.
- **Native and accessible first.** Native `<button>` and `<a>` over clickable `<div>`s, full keyboard and focus-trap flows, `aria-label` on icon-only controls, `role="status"` for silent updates, >= 40×40px touch targets, >= 16px touch inputs, and WCAG AA contrast in every theme.
- **Reduced motion keeps the meaning.** Honor `prefers-reduced-motion: reduce` everywhere by replacing spatial movement and stagger delays with instant state changes or quiet opacity fades, never by hiding content or leaving elements stuck at `opacity: 0`.

Before writing or editing UI, read the reference for what you're touching:

| Working on | Read |
|---|---|
| Full frontend polish sweep | [references/polish.md](references/polish.md) |
| Tokens, focus, global CSS | [references/foundations.md](references/foundations.md) |
| Padding, 3-sided insets, height parity, tables, mobile | [references/spacing.md](references/spacing.md) |
| Type scale, leading, wrapping, numbers | [references/typography.md](references/typography.md) |
| Visual hierarchy, concentric radii, contrast, dark mode | [references/surfaces.md](references/surfaces.md) |
| Zero CLS, UX control choice, search/forms, URL state | [references/states.md](references/states.md) |
| Focus traps, keyboard nav, forms, ARIA | [references/accessibility.md](references/accessibility.md) |
| Zero-broken-motion contract, timing, popovers, tooltips | [references/motion.md](references/motion.md) |
| Action verbs, errors, counts, punctuation | [references/copy.md](references/copy.md) |
| Geometry traps, UX traps, CLS traps, stress-test matrix | [references/antipatterns.md](references/antipatterns.md) |
| Fail-safe motion & overlay recipes (sliding pills, disclosures, label morphs, `::before` press) | [references/details.md](references/details.md) |

## Before calling UI done

Go through [references/checklist.md](references/checklist.md) across every view
in scope. Every item must be a yes—fix any no before reporting.
