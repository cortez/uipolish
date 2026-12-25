# Motion & microinteractions

Goal: purposeful, lightweight, CSS-first motion that makes UI components feel
alive, responsive, and cohesive—engineered so animations can **never** appear
broken on initial mount, resize, rapid interruption, or reduced motion.

## 1. Restraint, frequency & where motion elevates UI

Ask *"how often will a user see this, and why does it move?"* before writing a
single transition:

- **100+ times a day (keyboard shortcuts, command palettes, keyboard list/tab
  jumps, right-click context menu entrances):** zero open animation (`0ms`).
  Keyboard actions are mechanical and high-frequency; even `150ms` feels like
  input lag by the fiftieth press. Context menus open in `0ms` where the cursor
  already rests and use only a subtle `100–120ms` exit fade.
- **Static containers & content:** never lift (`translateY`), move, or scale
  cards, table rows, dropdown triggers, or images on `:hover` or click. Hover
  flourishes on every card read as noisy template chrome.
- **Where lightweight motion genuinely elevates a UI:** when polishing flat,
  snapping primitives, upgrade high-leverage moments using fail-safe recipes
  (see [details.md](details.md)):
  - **Segmented controls, tabs & active nav pills:** a smooth sliding active
    pill (`clip-path: inset(... round R)` mask or `ResizeObserver`-backed
    `translate3d` indicator).
  - **Accordions, expandable forms & tiered sidebars:** `grid-template-rows: 0fr → 1fr`
    height disclosure paired with a single rotating chevron SVG (`180ms`).
  - **Menus, selects, popovers & tooltips:** trigger-anchored `@starting-style`
    / `data-starting-style` scale (`0.96 → 1`) + opacity (`150–200ms`), with
    `0ms` `[data-instant]` warmup on adjacent tooltips.
  - **Stateful action feedback:** tactile button press (`scale(0.97–0.985)` on
    `:active:not(:disabled)`), grid-stacked blur-crossfade icon swaps
    (`Copy` → `Check`), `clip-path` hold-to-confirm overlays, and
    character-anchored label morphs or rolling-digit counters.
- **One entrance per container (no double choreography):** if a drawer, modal,
  or sidebar slides in, its children arrive *with* it—never animate a container
  and stagger its inner rows on top. Reserve short staggers (`30–60ms` step,
  capped under `200ms` total, never blocking clicks) strictly for small
  first-contact groups (`<= 6` items). Motion is never the sole cue; pair every
  state change with color, icon, or text.

## 2. The Zero-Broken-Motion Contract (non-negotiable)

An animation that flashes, flies in from `(0, 0)`, lags on resize, drops text
contrast, or locks clicks is worse than no animation. **Every animation must
pass all six guarantees—or remain static:**

1. **Zero mount flash or `(0, 0)` fly-in:** default active tabs, icons, toggles,
   and step-1 views must paint in their settled state on frame 0 (including SSR
   and hydration). Measured sliding indicators must show a static active
   fallback until measured and enable `transition` only on the frame *after*
   initial measurement (`data-ready` → next-rAF `data-animate`), and animation
   groups must set `initial={false}` on stateful UI.
2. **Live `ResizeObserver` sync without lag:** any measured pill or underline
   must re-measure via `ResizeObserver` (and `document.fonts.ready`) when fonts
   swap, labels change, or the viewport resizes, updating geometry immediately
   with transitions temporarily suppressed during resize.
3. **Bulletproof mid-flight interruption:** clicking 5× in a second, switching
   to tab C while tab B is mid-slide, or pressing `Escape` at 30% open must
   retarget smoothly from the live on-screen position. Use CSS transitions (or
   velocity-preserving springs), never `@keyframes` on rapidly re-triggered UI,
   never `isAnimating` click locks, and set `pointer-events: none` the instant
   an overlay begins closing so clicks behind it are never swallowed.
4. **Legible at every intermediate frame:** active text must never turn
   unreadable while a dark or accent pill slides underneath it (use dual-layer
   `clip-path` masking when active text inverts color against the pill).
5. **Zero layout shift:** animate only compositor-friendly properties
   (`transform`, `opacity`, `clip-path`, subtle `filter: blur(<= 8px)`) plus
   `grid-template-rows` for disclosures. Never animate `width`, `height`, `top`,
   `left`, `margin`, `padding`, `border-width`, or `box-shadow` on surrounding
   flow.
6. **Clean reduced-motion & pointer gating:** ship `@media (prefers-reduced-motion: reduce)`
   and `@media (hover: hover) and (pointer: fine)` alongside the rule, never as
   an afterthought.

## 3. Easing decision tree, timing & origin

Easing distributes speed over time—built-in CSS `ease-out` is too weak for
spatial motion, and **`ease-in` is never valid for UI entrances** (it stalls at
the start, right when the user is watching). Follow one strict decision tree
using the project's motion tokens (or these custom curves):

- **Entering or exiting the viewport → strong custom `ease-out`:**
  `cubic-bezier(0.23, 1, 0.32, 1)` (accelerates immediately for perceived speed,
  settles cleanly). Exits run ~25–35% shorter than entrances with small fixed
  travel (`-8px` to `-12px`, never full container height).
- **Moving or morphing an element already on screen → custom `ease-in-out` /
  critically damped glide:** `cubic-bezier(0.22, 1, 0.36, 1)` or
  `cubic-bezier(0.77, 0, 0.175, 1)` (or critically damped spring `damping 0.9–1.0`
  with zero overshoot on clipped tracks).
- **Drawers & bottom sheets → native sheet curve:**
  `cubic-bezier(0.32, 0.72, 0, 1)`.
- **In-place color, border & opacity feedback → quick color curve:**
  `100–150ms` `cubic-bezier(0.2, 0, 0, 1)` or `ease`.
- **Constant progress, sweeps & deliberate hold-to-confirm → `linear`:**
  pair deliberate slow user holds (`1.5–2s linear` on `:active`) with snappy
  system snap-back (`200ms ease-out` on release).

**Durations by component:**
- Press down (`:active:not(:disabled)`): `0–80ms` down, `160ms` release (`scale(0.97–0.985)`, never `< 0.95`, never on menu triggers, cards, or large containers where `0.97` moves edges several pixels).
- Tooltips: `125–150ms` enter after ~350ms hover delay, `100ms` exit (`0ms` delay and `0ms` duration when `[data-instant]` warm).
- Context menus: `0ms` open, `100–120ms` opacity exit.
- Menus, selects & popovers: `150–200ms` enter, `110–140ms` exit, anchored to `transform-origin` (`var(--transform-origin)` / `var(--radix-popover-content-transform-origin)`), starting from `scale(0.96)` + `opacity: 0` (never `scale(0)`—real objects never vanish to zero volume).
- Sliding segmented/tab indicators & disclosures: `180–240ms`.
- Modals (`transform-origin: center`): `200–250ms` enter, `150ms` exit.
- Drawers & stacked toasts: `320–450ms` (keep all standard UI controls under `300ms`).

## 4. Compositor performance, gestures & reduced motion

- **Exact `transition-property` on the base selector:** never declare transitions
  only on `:hover` (snaps on pointer leave) and never use `transition: all`.
- **Direct style writes during drag/gesture:** never drive a parent's inherited
  CSS custom property (`--swipe-y`) on `pointermove`—inherited variables trigger
  style recalculation for every descendant and drop frames on lists `> 20` items.
  Write `el.style.transform = "translate3d(...)"` directly on the moving node,
  use `setPointerCapture`, dismiss on flick velocity (`> 0.11 px/ms`) as well as
  distance, and damp movement progressively past boundaries.
- **Freeze transitions during theme switches:** temporarily suppress `* { transition: none !important }`
  for one paint frame when toggling light/dark mode so backgrounds, borders, and
  text flip together instead of smearing at mismatched speeds.
- **SVG, blur & list exit gotchas:** keep animated `filter: blur()` `<= 8px`
  (values `>= 20px` stall mobile/WebKit GPU layers); set `transform-box: fill-box; transform-origin: center`
  on animated SVG `<g>`/`<path>` elements; in `framer-motion` / `motion`,
  prefer `AnimatePresence mode="popLayout"` for chip/row removal so siblings
  reflow immediately (`mode="wait"` serializes exit + enter and doubles latency)
  and avoid pre-14.2 `x`/`y` shorthand under heavy CPU load.
- **Reduced motion preserves comprehension:** under
  `@media (prefers-reduced-motion: reduce)` (and `matchMedia` in JS), collapse
  spatial travel, bounce, sliding pills, and staggers into instant state updates
  or brief (`<= 150ms`) opacity crossfades—never leaving elements stuck at
  `opacity: 0` and resetting `scroll-behavior: auto`.
