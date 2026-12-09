# Motion & microinteractions

Goal: purposeful, CSS-first motion that confirms actions and connects states
without slowing down repeat users or imposing a heavy animation library.

## 1. Timing & easing

Match the project's existing motion tokens if it has them; otherwise define a
small, consistent ladder:

- **Color / hover feedback:** `~100–150ms`, ease-out (`cubic-bezier(0.2, 0, 0, 1)`).
- **Small overlays (tooltips, menus, popovers):** `~140–180ms` enter, `~100–120ms` exit.
- **Dialogs, drawers, accordions:** `~200–280ms` enter, `~150–200ms` exit.
- **Ceiling:** keep standard UI transitions under `380ms`.
- **Exits faster than entrances:** entering eases out (`cubic-bezier(0.2, 1, 0.3, 1)`);
  exiting accelerates away cleanly (`cubic-bezier(0.4, 0, 1, 1)`) so departing
  elements never linger half-visible.
- **Never `linear` for UI movement** (reserve `linear` for continuous progress
  sweeps or scroll-linked timelines).

## 2. Hover, press & focus

- **Declare transitions on the base selector**, never only inside `:hover`, so
  both hover-in and hover-out ease smoothly.
- **Calm hover states:** prefer subtle color, background, or border shifts on
  hover. Avoid twitchy hover lifts (`translateY`), bounces, or scales > 3% on
  standard buttons and cards.
- **Instant press, eased release:** `:active` feedback should land immediately
  (`transition-duration: 0s` or `~60ms`) and ease back on release. Keep any
  press scale subtle (`>= 0.97`) and skip scaling on menu triggers or disabled
  controls.
- **Never animate `:focus-visible`** — keyboard focus must appear instantly.

## 3. Entrances, disclosures & removals

- **Keep travel short:** subtle rises (`2–6px`) or gentle scale (`0.97 → 1`)
  from the relevant origin (trigger side for popovers; center or bottom edge on
  mobile for dialogs).
- **Auto-height disclosures:** animate `grid-template-rows: 0fr → 1fr` (with
  `overflow: hidden` on the inner child) instead of `height` or `max-height`.
- **One-shot reveals only:** scroll reveals should fire once and disconnect
  their observer — never re-animate on scroll-back, and never trap above-the-fold
  content at `opacity: 0` if JS fails.
- **Don't tax repeat users:** skip decorative entrance choreography on app
  chrome (sidebars, navbars, dense dashboards opened dozens of times a day).
- **Capped stagger:** only stagger when order matters, with small steps
  (`40–80ms`) capped after ~6 items.

## 4. Performance discipline

- Animate compositor-friendly properties only: **`transform` and `opacity`**
  (plus lightweight color transitions and `grid-template-rows` for disclosures).
- Never use `transition: all` — list the exact properties being transitioned.
- Never animate layout properties (`width`, `height`, `top`, `left`, `margin`,
  `padding`) or heavy paint properties (`box-shadow`, `border-radius`,
  `background-position`, or large-area `filter: blur()`).
- In JS animations, batch DOM reads (`getBoundingClientRect`, `offsetHeight`)
  before DOM writes to avoid forced synchronous layout thrashing.
- Pause offscreen or background ambient animations (via `IntersectionObserver`
  or `visibilitychange`) and avoid permanent global `will-change: transform`.

## 5. Reduced motion (non-negotiable)

Every animation, transition, and smooth-scroll rule must honor
`@media (prefers-reduced-motion: reduce)` by resolving cleanly to its **end
state** (never hiding elements or leaving them stuck at `opacity: 0`):

```css
@media (prefers-reduced-motion: reduce) {
  .animated { animation: none; transition-duration: 0.01ms; opacity: 1; transform: none; }
  html { scroll-behavior: auto; }
}
```

For JS-driven animations, check `matchMedia("(prefers-reduced-motion: reduce)").matches`
and jump straight to the final state.
