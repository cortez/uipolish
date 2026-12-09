# Principles

Ten universal frontend craft principles. None of them dictate your brand,
palette, typeface, or corner style — they elevate any existing design system
without overwriting it.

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
