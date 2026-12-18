# Surfaces, color & contrast

Goal: effortless visual separation, WCAG AA contrast in every theme, concentric
geometry, and restrained depth, working strictly inside the project's own
palette, border style, and corner personality.

## 1. Contrast & color restraint

- **WCAG AA in every theme:** body text must hold `>= 4.5:1` contrast against
  its rendered background; large text (`>= 24px` or `>= 18.66px` bold), icons,
  input borders, focus indicators, and active state cues must hold `>= 3:1` in
  both light and dark modes.
- **Eliminate hardcoded colors:** replace raw `#fff`, `#000`, and single-theme
  grays inside components with the project's semantic tokens (canvas, surface,
  foreground, muted, border, accent, success, warning, danger).
- **Accent & status discipline:** use one primary accent for primary actions and
  selected controls; reserve semantic green, amber, and red strictly for
  success, warning, and danger. Never rely on color alone to convey status: pair
  it with an icon, label, or shape change.
- **Smooth perceptual steps:** when deriving hover/active shades or tints, prefer
  `oklch()` or `color-mix(in oklch, ...)` so lightness steps stay uniform
  without muddy hue drift.

## 2. Page vs. surface & dark-mode physics

- **Clear surface separation:** cards, inputs, popovers, and code blocks must
  read distinctly from the page canvas via a clean surface step, hairline
  edge, or soft light-mode shadow.
- **Dark-mode elevation uses lightness, not dark shadows:** black drop shadows
  disappear or turn muddy on dark backgrounds. In dark mode, step elevated
  surfaces slightly *lighter* than the canvas (canvas < resting card < floating
  menu/modal) and define edges with crisp, subtle borders or inner rings.
- **Dark-mode tint & text parity:** low-opacity status tints (`10%` in light
  mode) vanish on dark surfaces and typically need higher alpha (`18–26%`) plus
  lighter status foregrounds (`L >= 0.76` in OKLCH) to pass `4.5:1` AA.
- **Zero theme flash on load:** if the app persists a user theme choice, set the
  theme attribute/class in a tiny synchronous inline `<script>` inside `<head>`
  before first paint so dark-mode users never get flashed with white.

## 3. Borders, shadows & image outlines

Respect whether the project uses CSS `border`, hairline `box-shadow` rings, or
flat tonal surfaces, and make that choice consistent across every view.

- **Unified line weight & collapsed seams:** keep one consistent border weight
  and neutral token hierarchy (e.g. a quiet divider token for structural frames,
  a slightly clearer control border token for inputs and outline buttons).
  Collapse adjacent borders in tables, lists, and segmented groups so two `1px`
  edges never double into a `2px` seam.
- **Restrained elevation ladder:** cap shadows at 2–3 tiers (resting control/card,
  raised popover/dropdown, floating modal/toast). Use layered, low-alpha contact
  + ambient shadows in light mode rather than a single dark blur, and keep
  shadows static on hover (shift fill or border tone instead of animating
  `box-shadow`).
- **Neutral inner outline on images & avatars:** add a subtle `1px` inner ring
  (`outline: 1px solid oklch(0 0 0 / 0.08); outline-offset: -1px` in light mode,
  `oklch(1 0 0 / 0.1)` in dark mode) on screenshots, user avatars, and product
  thumbnails. Always use pure neutral black/white alpha, never tinted slate or
  zinc, so white screenshots don't bleed into light pages and dark screenshots
  don't vanish into dark cards.

## 4. Radii & concentric corners

Preserve the project's corner personality (sharp `0px`, crisp `4–8px`, soft
`12–16px`, or pill) while fixing inconsistency and pinched nesting:

- **One radius scale:** snap stray `5px`, `7px`, `10px`, or `14px` literals to
  the project's established radius tokens.
- **Concentric nested corners (`inner = outer - padding`):** whenever a rounded
  card, menu, segmented track, or input holds a rounded child (image, active
  row, inner button), set `innerRadius = max(0px, outerRadius - gap)`. Matching
  radii on parent and child make corners look pinched and uneven.
- **Overlay inheritance:** give `::before` / `::after` highlight layers and
  media wrappers `border-radius: inherit`.

## 5. Overlays, glass & chrome

- **Glass restraint:** avoid heavy `backdrop-filter: blur()` over large cards,
  sidebars, or dense reading views. When used on compact floating menus or
  toasts, keep opacity high enough (`>= 90%`) that text passes AA against the
  fill alone, and fall back to a solid surface under
  `@media (prefers-reduced-transparency: reduce)`.
- **Modal scrims:** use a calm, flat translucent dim (`~20–35%` in light mode,
  `~50–65%` in dark mode) that keeps focus unmistakably on the dialog.
- **Icons:** use `currentColor`, `flex-shrink: 0`, outline by default (fill
  reserved for active/selected states where established), and never mix
  mismatched icon libraries on the same screen.
