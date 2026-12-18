# Motion & microinteractions

Goal: purposeful, interruptible, CSS-first motion that makes interactions feel
instant and physical without taxing repeat users or dropping frames.

## 1. Restraint & frequency first

Before animating anything, judge how often a user triggers it:

- **100+ times a day (keyboard shortcuts, command palettes, tab switching via
  keys):** zero open/close animation. Instant response feels sharpest.
- **Dozens of times a day (hover states, list selection, toggles):** instant or
  `<= 150ms` opacity/color transition; never entrance choreography or bounce.
- **Occasional overlays & state changes (popovers, drawers, modals, toasts,
  disclosures):** crisp, short spatial transitions (`120–280ms`).
- **Motion is never the sole cue:** every animated state change also needs a
  static indicator (color, icon, border, or text).

## 2. Timing, easing & interruptibility

Match the project's motion tokens if defined; otherwise establish a tight scale:

- **Press down (`:active`):** instant (`0–80ms`), `scale(0.97–0.985)` on buttons
  (never below `0.95`, and skip scale on menu triggers or disabled controls).
- **Color & hover shifts:** `100–150ms`, ease-out (`cubic-bezier(0.2, 0, 0, 1)`).
- **Tooltips, menus & popovers:** `130–180ms` enter, `100–120ms` exit.
- **Dialogs, sheets & disclosures:** `200–280ms` enter, `150–200ms` exit.
- **Ceiling:** keep UI transitions at or under `380ms` (drawers/sheets up to
  `450ms` when physics-driven).
- **Exits faster than entrances, never `ease-in` on enter:** entrances start
  fast with a strong ease-out (`cubic-bezier(0.2, 1, 0.3, 1)` or
  `cubic-bezier(0.23, 1, 0.32, 1)`); exits accelerate away (`cubic-bezier(0.4, 0, 1, 1)`)
  over a shorter duration. Never use `ease-in` on an arriving element (it delays
  initial movement and feels laggy), and reserve `linear` for continuous sweeps
  or progress bars.
- **CSS transitions over `@keyframes` for interactive state:** transitions can
  be interrupted and smoothly reverse mid-flight when a user clicks rapidly or
  presses `Escape`; `@keyframes` snap and restart from zero. Use
  `@starting-style` (or `data-state` / `data-starting-style` attributes) for
  zero-JS entry transitions.

## 3. Popovers, tooltips, icons & disclosures

- **Origin-aware popovers, centered modals:**
  - Anchor dropdowns, menus, comboboxes, and popovers to their trigger
    (`transform-origin: var(--transform-origin)` in Base UI,
    `var(--radix-popover-content-transform-origin)` /
    `var(--radix-dropdown-menu-content-transform-origin)` in Radix, or explicit
    placement side). Keep unanchored centered modals at `transform-origin: center`.
  - **Never animate from `scale(0)`:** start overlays from `scale(0.95–0.98)`
    paired with `opacity: 0` so elements emerge naturally rather than popping out
    of a single pixel.
- **Tooltip warmup:** delay the first tooltip `~300–400ms` so sweeping the
  pointer across a toolbar doesn't trigger visual noise; once a tooltip is open,
  subsequent adjacent tooltips should open immediately (`0ms` delay,
  `transition-duration: 0ms`).
- **Contextual icon swaps:** when morphing stateful icons (Copy → Check,
  Play → Pause, Sun → Moon), crossfade with `opacity` (`0 → 1`), `scale`
  (`0.6–0.8 → 1`), and subtle `filter: blur(2px)` (keeping both icons mounted or
  suppressing initial-render animation via `initial={false}`).
- **Auto-height disclosures:** animate `grid-template-rows: 0fr → 1fr` on the
  wrapper (with `overflow: hidden` on the inner child) instead of `height` or
  `max-height`.
- **One-shot scroll reveals:** fire scroll entrances at most once, disconnect
  the observer, keep travel tiny (`4–8px`), and never leave above-the-fold
  content stuck at `opacity: 0` before JS hydrates.

## 4. Compositor performance

- **Declare transitions on the base selector** (never only on `:hover`) and
  **never write `transition: all`**: always list exact properties
  (`transition-property: transform, opacity` or `background-color, color`).
- **Compositor-only properties:** animate `transform` and `opacity` (plus subtle
  color transitions, `clip-path: inset(...)`, and `grid-template-rows` for
  disclosures). Never animate `width`, `height`, `top`, `left`, `margin`,
  `padding`, `border-width`, `box-shadow`, or large-area `filter: blur()`.
- **Avoid CSS-variable cascade thrashing:** during pointer/drag tracking, write
  `element.style.transform = ...` directly on the moving node rather than
  updating an inherited `--drag-y` variable on a parent with dozens of children.
- Use `will-change: transform` sparingly (only where first-frame stutter occurs),
  and batch DOM measurements (`getBoundingClientRect`) before DOM writes.

## 5. Reduced motion (non-negotiable)

Every animation, transition, JS spring, and smooth-scroll rule must honor
`@media (prefers-reduced-motion: reduce)` by resolving cleanly to its end state
(keeping brief opacity/color fades that aid comprehension while stripping spatial
movement, zoom, and parallax):

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
  }
  html { scroll-behavior: auto; }
}
```

In component CSS and JS (`matchMedia("(prefers-reduced-motion: reduce)").matches`),
strip `transform` travel and jump or gently crossfade directly to the settled
state, never leaving content invisible.
