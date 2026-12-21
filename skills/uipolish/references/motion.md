# Motion & microinteractions

Goal: purposeful, lightweight, CSS-first motion that makes UI components feel
alive, responsive, and cohesive—engineered so animations can **never** appear
broken on initial mount, resize, rapid interruption, or reduced motion.

## 1. Restraint, frequency & where motion elevates UI

Judge frequency and purpose before animating anything:

- **100+ times a day (keyboard shortcuts, command palettes, keyboard list/tab
  jumps):** zero open/close animation (`0ms`). Instant response is sharpest.
- **Static containers & content:** never lift (`translateY`), move, or scale
  cards, rows, dropdown triggers, or images on `:hover` or click.
- **Where lightweight motion genuinely elevates a UI:** when polishing flat,
  snapping primitives, upgrade high-leverage moments using fail-safe recipes
  (see [details.md](details.md)):
  - **Segmented controls, tabs & active nav pills:** a smooth sliding active
    pill (`clip-path` mask or `ResizeObserver`-backed `translate3d` indicator).
  - **Accordions, expandable forms & tiered sidebars:** `grid-template-rows: 0fr → 1fr`
    height disclosure paired with a single rotating chevron SVG (`180ms`).
  - **Menus, selects, popovers & tooltips:** trigger-anchored `@starting-style`
    / `data-starting-style` scale (`0.96 → 1`) + opacity (`150–200ms`), with
    `0ms` warmup on adjacent tooltips.
  - **Stateful action feedback:** tactile button press (`scale(0.97–0.985)` on
    `:active:not(:disabled)`), grid-stacked blur-crossfade icon swaps
    (`Copy` → `Check`), and optional `TextMorph` label/digit rolls.
- **One entrance per container:** if a drawer, modal, or sidebar slides in, its
  children arrive *with* it—never animate a container and stagger its inner rows
  on top. Motion is never the sole cue; pair every state change with color,
  icon, or text.

## 2. The Zero-Broken-Motion Contract (non-negotiable)

An animation that flashes, flies in from `(0, 0)`, lags on resize, drops text
contrast, or locks clicks is worse than no animation. **Every animation must
pass all six guarantees—or remain static:**

1. **Zero mount flash or `(0, 0)` fly-in:** default active tabs, icons, toggles,
   and step-1 views must paint in their settled state on frame 0 (including SSR
   and hydration). Measured sliding indicators must show a static active
   fallback until measured and enable `transition` only on the frame *after*
   initial measurement (`data-ready="true"`), and Motion groups must set
   `initial={false}` on stateful UI.
2. **Live `ResizeObserver` sync without lag:** any measured pill or underline
   must re-measure via `ResizeObserver` when fonts swap, labels change, or the
   viewport resizes, updating geometry immediately without an awkward resize
   transition.
3. **Bulletproof mid-flight interruption:** clicking 5× in a second, switching
   to tab C while tab B is mid-slide, or pressing `Escape` at 30% open must
   reverse smoothly from the current position. Use CSS transitions (or
   velocity-preserving springs), never `@keyframes` on toggles, never
   `isAnimating` click guards, and set `pointer-events: none` the instant an
   overlay begins closing so clicks behind it are never swallowed.
4. **Legible at every intermediate frame:** active text must never turn
   unreadable while a dark or accent pill slides underneath it (use dual-layer
   `clip-path` masking when active text inverts color against the pill).
5. **Zero layout shift:** animate only compositor-friendly properties
   (`transform`, `opacity`, `clip-path`) plus `grid-template-rows` for
   disclosures. Never animate `width`, `height`, `top`, `left`, `margin`,
   `padding`, `border-width`, or `box-shadow` on surrounding flow.
6. **Clean reduced-motion & pointer gating:** ship `@media (prefers-reduced-motion: reduce)`
   and `@media (hover: hover) and (pointer: fine)` alongside the rule, never as
   an afterthought.

## 3. Timing, easing & origin

Match the project's existing motion tokens if defined; otherwise use crisp,
deliberate curves (built-in CSS `ease-out` is too weak for spatial motion):

- **Strong UI ease-out (entrances & state snaps):** `cubic-bezier(0.23, 1, 0.32, 1)`
- **On-screen glide (sliding tab pills & view morphs):** `cubic-bezier(0.22, 1, 0.36, 1)` or `cubic-bezier(0.77, 0, 0.175, 1)`
- **Sheet / drawer curve:** `cubic-bezier(0.32, 0.72, 0, 1)`
- **Durations (exits ~25–35% faster than entrances, never `ease-in` on enter):**
  - Press down (`:active`): `0–80ms` down, `160ms` release (`scale(0.97–0.985)`, never `< 0.95`, never on menu triggers or cards).
  - Hover / color shifts: `100–150ms` ease-out.
  - Tooltips: `125–150ms` enter, `100ms` exit (`0ms` when `[data-instant]` warm).
  - Menus, selects & popovers: `150–200ms` enter, `110–140ms` exit, anchored to `transform-origin` (`var(--transform-origin)` / `var(--radix-popover-content-transform-origin)`), starting from `scale(0.96)` + `opacity: 0` (never `scale(0)`).
  - Sliding segmented/tab indicators & disclosures: `180–240ms`.
  - Modals (`transform-origin: center`): `200–250ms` enter, `150ms` exit.
  - Drawers & toasts: `320–420ms` (stay under `380ms` for all standard UI).

## 4. Compositor performance & reduced motion

- **Exact `transition-property` on the base selector:** never declare transitions
  only on `:hover` (snaps on pointer leave), never use `transition: all`, and
  never update an inherited CSS variable on a parent during drag (set
  `element.style.transform` directly on the moving node).
- **Reduced motion preserves comprehension:** under
  `@media (prefers-reduced-motion: reduce)` (and `matchMedia` in JS), collapse
  spatial travel, sliding pills, and stagger delays into instant state updates
  or brief (`<= 150ms`) opacity fades—never leaving elements stuck at
  `opacity: 0` and resetting `scroll-behavior: auto`.
