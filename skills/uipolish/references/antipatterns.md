# Anti-patterns

Check these before cosmetic polish. Every item below is a broken promise where
the interface looks pinched, jumps unexpectedly, signals a false affordance, or
breaks under real data.

## 1. Geometry, padding & visual-noise traps

- **Pinched nested border-radii:** giving a parent card/menu/track and its
  inner child the same `border-radius` (e.g. `rounded-xl` inside `rounded-xl p-3`)
  makes corners look pinched and uneven. Enforce `innerRadius = max(0px, outerRadius - inset)`
  for insets `<= 24px`.
- **Lopsided 3-sided insets on trailing controls:** putting `px-3` (`12px`) on a
  `36px` search bar that holds a `24px` `<kbd>` or button (`6px` top/bottom gap
  vs `12px` right gap) looks misaligned. Match trailing inline padding to
  `(outerHeight - innerHeight) / 2`.
- **Box-in-a-box double containers & uneven paddings:** wrapping a bordered card
  inside another bordered wrapper, or mixing random `p-3`, `p-5`, and `px-4 py-6`
  insets across sibling cards/rows.
- **Mismatched sibling heights & non-square icon buttons:** a `36px` filter
  button next to a `40px` `+ Add` button, or an icon-only `...` trigger whose
  width differs from its height.
- **Uncontrolled `<textarea>` resize handles & clipped shadows:** leaving raw
  bidirectional browser resize grips on styled `<textarea>` fields, or cutting
  off card shadows, borders, and `:focus-visible` rings with `overflow: hidden`.
- **Duplicate actions, eyebrow clichés & `01 / 02 / 03` filler:** showing the
  same link or CTA twice in one view (e.g. header + footer on a single screen),
  repeating an eyebrow that echoes the heading beneath it, or stamping generic
  `01 / 02 / 03` decorative numbers onto simple cards.

## 2. Affordance lies

- **Hover, lift, or scale on static elements:** background shifts, `translateY`
  lifts, `scale()` zooms on cards or images, or `cursor: pointer` on
  non-clickable cards, table rows, badges, or headings. Conversely, interactive
  controls without hover, `:active`, and `:focus-visible` look dead.
- **Nested interactive elements:** placing a `<button>` inside a clickable `<a>`
  card (or `<a>` inside `<a>`). Use a static container with a stretched primary
  link (`::after { inset: 0 }`) and `position: relative; z-index: 1` on
  secondary controls.
- **Hover-only actions & `title` tooltips:** hiding edit/copy/delete/menu
  triggers behind `:hover` or essential explanations inside browser `title`
  attributes locks out touch and keyboard users.
- **Buttons inside `<form>` missing `type="button"`** or `<a href="#">` used
  where `<button type="button">` belongs.

## 3. Cumulative Layout Shift (CLS) & state traps

- **Load & hydration shifts:**
  - `<img>`, `<video>`, or inline `<svg>` without intrinsic `width`/`height` or
    `aspect-ratio`, or avatar `<img>` sized without sizing its wrapper.
  - Webfonts swapping without metric-matched fallbacks (`size-adjust` / `next/font`).
  - Skeleton rows sized to `font-size` instead of full `line-height`, or clearing
    a loaded table/list to a tiny spinner while filtering or sorting.
  - `if (!mounted) return null` client hydration pops, `100vw` (`w-screen`)
    scrollbar jumps, or missing `scrollbar-gutter: stable`.
- **Post-interaction shifts:**
  - Swapping `"Save changes"` or `"Copy"` for a spinner or `"Copied"` without
    stacking states in one `grid-area: 1 / 1` cell (`visibility: hidden`).
  - Inserting `"Continue"` buttons, inline field errors, or status text into
    tight flow so form controls jump while the user types or clicks.
  - Rendering autocomplete lists or dropdowns in-flow inside a modal so the
    modal resizes on every keystroke instead of using a floating overlay.
  - Growing `border-width` (`1px → 2px`) on focus/active, bolding active/hovered
    tabs or menu items without reserving bold width, or missing `tabular-nums`
    on dynamic counts, prices, and timers.
- **Silent async failures & inaudible updates:** stranding the user on a failed
  step without `Retry` / fallback while preserving input, or flipping a Copy
  icon without updating a mounted `role="status"` live region.

## 4. Broken-motion & loading traps

- **Sliding indicators that flash or fly from `(0, 0)` on mount:** enabling
  CSS transitions before initial measurement, skipping `ResizeObserver`, or
  sliding a dark pill behind dark text without a `clip-path` dual-layer mask.
- **Animating high-frequency keyboard actions** (command palettes, shortcut
  switches), **staggering children inside an already-animating container**, or
  **scaling dropdown triggers** on press.
- **Un-interruptible motion & click-swallowing exits:** `@keyframes` on toggles,
  `isAnimating` click guards, swapping two separate chevron SVGs instead of
  rotating one, or fading overlays without `pointer-events: none` on close.
- **Transitions declared only on `:hover`**, `transition: all`, `ease-in` on
  entrances, popovers scaling from `center` or `scale(0)`, sticky `:hover` on
  touch (missing `@media (hover: hover)`), or sub-300ms spinner flashes.

## 5. Worst-case content & mobile traps

- **Fragile happy-path layouts:** verify against 60-char unbroken emails/URLs
  (`min-width: 0` + `overflow-wrap: anywhere`), 1-char names, missing optional
  fields, `0` items, `"1 items"` plural bugs, and `999,999+` badge counts.
- **`100vh`, iOS auto-zoom & zoom locks:** use `100svh` (static sections) /
  `100dvh` (dynamic overlays) + `env(safe-area-inset-bottom)`, keep touch inputs
  `>= 16px`, never set `maximum-scale=1` / `user-scalable=no`, and replace
  `z-index: 99999` with a clean layer scale (`10`–`50`).
