# Anti-patterns

Check these before cosmetic polish. Every item below is a broken promise where
the interface signals an affordance it fails to honor or breaks under real data.

## 1. Affordance lies

- **Hover or pointer styles on static elements:** background shifts, lifts, or
  `cursor: pointer` on non-clickable cards, badges, or headings falsely promise
  an action. Conversely, interactive controls without hover, `:active`, and
  `:focus-visible` look broken.
- **Nested interactive elements:** placing a `<button>` inside a clickable `<a>`
  card (or `<a>` inside `<a>`) breaks HTML parsing, screen readers, and keyboard
  focus. Use a static container with a stretched primary link (`::after { inset: 0 }`)
  and `position: relative; z-index: 1` on secondary controls.
- **Hover-only actions:** hiding delete, copy, edit, or menu triggers behind
  `:hover` locks out touch devices and makes keyboard discovery painful. Keep
  actions visible or reachable on `:focus-within` and touch.
- **`title` attributes as required UI:** browser `title` tooltips never open on
  touch or keyboard focus. Surface essential explanations visibly or in an
  accessible popover/tooltip.
- **Buttons inside `<form>` missing `type="button"`:** bare `<button>` elements
  inside forms default to `type="submit"` and trigger unintended form posts.
- **Disguised links or fake links:** inline links must remain distinguishable
  from surrounding prose (not by color alone if contrast < 3:1 against prose),
  and `<a href="#">` must never be used where `<button type="button">` belongs.
- **Duplicate actions or repeated content in the same view:** never show the
  same link, CTA, or statement twice on screen (e.g. a GitHub link in both the
  top bar and the footer of a single-viewport screen, an eyebrow echoing the
  subtitle beneath it, or two identical primary buttons). Pick one home per
  action and cut every echo.

## 2. State & layout-shift traps

- **Transitions declared only on `:hover`:** produces an eased hover-in and an
  abrupt, un-eased snap when the pointer leaves. Put `transition` on the base
  rule.
- **State changes that shift siblings:**
  - Swapping `"Save changes"` for a narrow spinner without locking button width
    (stack both in one `grid-area: 1 / 1` cell with `visibility: hidden`).
  - Growing `border-width` from `1px` to `2px` on focus/error instead of using
    `outline` or `box-shadow`.
  - Bolding an active tab or nav pill without reserving width, causing neighbors
    to jitter sideways.
  - Proportional digits in live timers, counters, pagination, or prices shifting
    layout on update (missing `font-variant-numeric: tabular-nums`).
- **Sticky `:hover` on touch:** hover fills left ungated by `@media (hover: hover)`
  stay stuck after every tap on mobile Safari and Chrome.
- **Silent async or clipboard failures:** fetches, saves, deletes, or
  `navigator.clipboard` calls with no `catch` / error UI leave controls appearing
  dead when offline or blocked.
- **Inaudible visual updates:** flipping a Copy icon to a Check without updating
  a mounted `role="status"` live region gives zero confirmation to screen-reader
  users.

## 3. Motion & loading traps

- **Animating high-frequency keyboard actions:** adding fade/scale animations to
  command palettes or keyboard-driven tab switches makes power tools feel laggy.
- **Keyframes on interruptible controls:** `@keyframes` restart from frame zero
  when interrupted; use CSS transitions (or velocity-preserving springs) for
  interactive toggles and overlays.
- **Popovers scaling from `center` or `scale(0)`:** anchored menus/popovers
  scaling from `center` instead of their trigger corner feel unmoored, and
  `scale(0)` looks jarring (start at `scale(0.95–0.98)` + `opacity: 0`).
- **Re-triggering scroll reveals & ambient loops:** re-running reveal animations
  on scroll-back or pulsing decorative badges next to prose steals reading focus.
- **Sub-300ms loading flashes:** flashing a spinner or skeleton on a `90ms`
  response makes fast apps feel slower than showing nothing.

## 4. Worst-case content & environmental traps

- **Fragile happy-path layouts:** test every component against worst-case real
  data:
  - 60-character unbroken email addresses, URLs, or hashes (needs `min-width: 0`
    on flex/grid parents + `overflow-wrap: anywhere` or contained truncation).
  - 1-character names/initials, missing avatars or optional subtitles, `0` items,
    `1` item (`"1 items"` bug), and `999,999+` counts inside badges.
- **`100vh` & missing safe areas on mobile:** `100vh` hides bottom bars under
  mobile browser chrome (use `100dvh`/`100svh`), and fixed bottom edges collide
  with the home indicator without `env(safe-area-inset-bottom)`.
- **iOS auto-zoom & zoom locks:** inputs below `16px` zoom the viewport on focus
  in iOS Safari, and `maximum-scale=1` / `user-scalable=no` breaks WCAG zoom.
- **Hardcoded single-theme values & dark shadows:** raw `#fff`, `#000`, tinted
  image borders, or dark drop shadows break dark-mode legibility.
- **Focus & popover clipping:** `overflow: hidden` on cards or layout rows
  silently clips `:focus-visible` outlines and anchored menus; fixed `height` on
  text boxes clips copy at `200%` zoom.
- **Z-index arms race:** replace arbitrary `z-index: 99999` values with a clean,
  documented stacking scale (`10` dropdown, `20` sticky, `30` backdrop, `40`
  modal, `50` toast) and local `isolation: isolate`.
