# Surfaces, color & contrast

Goal: effortless visual separation, WCAG AA contrast in every theme, exact
concentric corner geometry, and restrained depth, working strictly inside the
project's own palette, border style, and corner personality.

## 1. Visual hierarchy, contrast & color restraint

- **One primary focal action per surface:** give each screen, dialog, or card
  header at most **one** high-contrast primary-filled CTA. Step sibling actions
  down to secondary/outline or ghost treatments, and keep inline destructive
  triggers calm (neutral/muted until hovered or inside an explicit confirmation
  step) so screens never turn into competing colored buttons.
- **Three-tier text contrast hierarchy (all WCAG AA):** avoid rendering titles,
  descriptions, and metadata at identical opacity. Separate primary foreground
  (titles, key values, body prose), secondary muted foreground (supporting
  descriptions, field hints), and tertiary subtle foreground (timestamps, counts,
  breadcrumbs)—while holding `>= 4.5:1` contrast for body text and `>= 3:1` for
  large text (`>= 24px` or `>= 18.66px` bold), icons, input borders, focus
  indicators, and active cues in every theme.
- **Eliminate hardcoded colors:** replace raw `#fff`, `#000`, and single-theme
  grays inside components with the project's semantic tokens (canvas, surface,
  foreground, muted, border, accent, success, warning, danger).
- **Badges & status colors are for exceptions, never defaults:** build hierarchy
  with type size, weight, and spacing first; use color only for meaning. If every
  row in a list or table carries a green `"Delivered"` or blue `"Active"` pill,
  nobody reads any of them—remove default-state badges (or render normal status
  as plain text) and reserve colored badges strictly for exceptions the user must
  notice (`"Delayed"`, `"Failed"`, `"Past due"`). Never rely on color alone to
  convey status: pair it with an icon, label, or shape change.
- **Strip non-brand AI decoration:** unless explicitly established by the
  project's brand identity, remove glowing borders, decorative colored left
  accent stripes (`border-l-4`) on cards and list rows, gratuitous background
  gradients, pulsing dots on static items, and low-value KPI tiles nobody acts
  on.
- **Smooth perceptual steps & clean gradients:** when deriving hover/active
  shades or tints, prefer `oklch()` or `color-mix(in oklch, ...)` so lightness
  steps stay uniform without muddy hue drift (avoid washed-out low-opacity
  yellow/amber hover washes). Never put neutral gray secondary text on a
  saturated colored surface—mix secondary text from that surface's hue/ink so it
  stays harmonious; and interpolate multi-hue CSS gradients `in oklab` or
  `in oklch` so midpoints never dip through muddy gray.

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

- **Minimal borders, never nested & collapsed seams:** use the fewest borders
  needed—never nest a bordered box inside another bordered box, and never slap
  thick colored left borders onto rows or cards as decoration. Keep one
  consistent border weight and neutral token hierarchy (a quiet divider token for
  structural frames, a slightly clearer control border token for inputs and
  outline buttons), and collapse adjacent borders in tables, lists, and segmented
  groups so two `1px` edges never double into a `2px` seam.
- **Restrained elevation ladder & unclipped shadows:** cap shadows at 2–3 tiers
  (resting control/card, raised popover/dropdown, floating modal/toast). Use
  layered, low-alpha contact + ambient shadows in light mode rather than a
  single dark blur, keep shadows static on hover, and audit parent wrappers so
  `overflow: hidden` never slices off a card's shadow or rounded border corners.
- **Neutral inner outline on images & avatars:** add a subtle `1px` inner ring
  (`outline: 1px solid oklch(0 0 0 / 0.08); outline-offset: -1px` in light mode,
  `oklch(1 0 0 / 0.1)` in dark mode) on screenshots, user avatars, and product
  thumbnails. Always use pure neutral black/white alpha, never tinted slate or
  zinc, so white screenshots don't bleed into light pages and dark screenshots
  don't vanish into dark cards.

## 4. Radii, concentric corners & form box hygiene

Preserve the project's corner personality (sharp `0px`, crisp `4–8px`, soft
`12–16px`, or pill) while fixing every pinched or mismatched nested corner:

- **One radius scale:** snap stray `5px`, `7px`, `9px`, `11px`, or `13px`
  literals to the project's established radius tokens.
- **Exact concentric nested corners (`outerRadius = innerRadius + inset`):**
  whenever a rounded card, modal, popover, menu, segmented track, or input holds
  a rounded child (image, inner panel, menu row, tab pill, trailing button, or
  `<kbd>`) within an inset/padding `<= 24px`, calculate:
  `innerRadius = max(0px, outerRadius - inset)`
  - `24px` (`rounded-3xl`) outer with `8px` (`p-2`) → `16px` (`rounded-2xl`) inner; with `12px` (`p-3`) → `12px` (`rounded-xl`) inner.
  - `20px` outer with `12px` (`p-3`) → `8px` (`rounded-lg`) inner.
  - `16px` (`rounded-2xl`) outer with `4px` (`p-1`) → `12px` (`rounded-xl`) inner; with `8px` (`p-2`) → `8px` (`rounded-lg`) inner.
  - `14px` menu/popover outer with `6px` (`p-1.5`) → `8px` (`rounded-lg`) inner row.
  - `12px` (`rounded-xl`) outer with `4px` (`p-1`) → `8px` (`rounded-lg`) inner; with `6px` (`p-1.5`) → `6px` (`rounded-md`) inner.
  - `9999px` (`rounded-full`) pill outer holding an inner chip, count badge, or button → inner stays `rounded-full` with equal top, bottom, and inline inset.
  - When padding exceeds `24px`, treat outer and inner containers as separate surfaces and pick radii independently from the token scale.
  - **Never give closely nested parent and child the same `border-radius`** (e.g. `rounded-xl` inside `rounded-xl p-3`), and if you change a container's padding, recalculate its concentric radius pair immediately.
- **Overlay inheritance:** give `::before` / `::after` highlight layers and
  media wrappers `border-radius: inherit`.
- **Textarea resize discipline:** disable raw bidirectional browser resize grips
  (`resize: none`) on styled `<textarea>` controls so users cannot drag fields
  outside their container's grid or break concentric padding; use smooth
  content-driven auto-grow (`field-sizing: content` with `min-height`/`max-height`
  or measured height) or intentional `resize: vertical` where manual sizing is
  explicitly needed.

## 5. Overlays, glass & chrome

- **Glass restraint:** avoid heavy `backdrop-filter: blur()` over large cards,
  sidebars, or dense reading views. When used on compact floating menus, sticky
  headers, or sheets, keep surface contrast legible across scrolling backgrounds
  and fall back to an opaque surface under `@media (prefers-reduced-transparency: reduce)`.
- **Modal scrims:** use a calm, flat translucent dim (`~20–35%` in light mode,
  `~50–65%` in dark mode) that keeps focus unmistakably on the dialog.
- **Icons & brand marks:** use `currentColor`, `flex-shrink: 0`, outline by
  default (fill reserved for active/selected states where established), and one
  consistent SVG icon set across the app—never use emojis (`🔥`, `💸`, `⚙️`) as
  UI or navigation icons, never sprinkle generic sparkle icons on non-AI actions,
  and prefer recognizable brand/integration logos over wordy labels when listing
  external providers.
