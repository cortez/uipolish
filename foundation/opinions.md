# Principles

Ten universal frontend craft principles. None of them dictate your brand,
palette, typeface, or corner style. They elevate any existing design system
without overwriting it.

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
