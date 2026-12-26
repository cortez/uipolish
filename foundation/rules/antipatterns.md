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
- **Competing primary CTAs, flat contrast & default-state badge soup:** placing
  two or more solid primary-filled buttons in the same view/dialog, rendering
  titles, descriptions, and timestamps at identical text contrast, or putting
  green/blue status pills (`"Delivered"`, `"On time"`, `"Active"`) on every
  normal row instead of reserving badges strictly for exceptions (`"Delayed"`,
  `"Failed"`).
- **AI-slop visual chrome & decorative monospace:** slapping colored left accent
  borders (`border-l-4`) onto cards or list rows, glowing borders, gratuitous
  gradients, pulsing dots on static items, sparkle icons on non-AI controls,
  emojis (`🔥`, `💸`, `⚙️`) used as UI/navigation icons, vanity KPI tiles nobody
  acts on, or monospace fonts applied to ordinary dropdown options and UI labels.
- **Wrong control, domain-backwards order & nested modals:** hiding 2–3 mutually
  exclusive choices behind a `<select>` dropdown instead of a 1-click segmented
  control or radio group, mixing auto-saving toggle switches inside an
  explicit-Save form, left-aligning numeric/currency table columns, placing
  order totals above shipping inputs instead of right above `"Place order"`, or
  opening a stacked modal dialog on top of an already-open modal.
- **Redundant helper sublabels, cute slogans & inline `word · word` separators:**
  adding sublabels under self-explanatory inputs/buttons, chatty greeting
  banners, cute marketing headings inside product views, leaked backend jargon,
  invented placeholder stats (`"10,000+ happy users"`), echoed all-caps
  eyebrows, `01 / 02 / 03` filler numbers, `word · word` / `a | b` inline
  separators where layout spacing belongs, or showing the same CTA twice on one
  screen.

## 2. Affordance lies

- **Hover, lift, or scale on static elements:** background shifts, `translateY`
  lifts, `scale()` zooms on cards or images, or `cursor: pointer` on
  non-clickable cards, table rows, badges, or headings. Conversely, interactive
  controls without hover, `:active`, and `:focus-visible` look dead.
- **Tiny `"View"` links on navigable rows:** forcing users to aim at a small
  `"View"` link on the far right of a list/table row instead of making the full
  row clickable (`::after { inset: 0 }` on the primary link) with a visible
  pre-hover chevron (`›`).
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
  - Mismatched or chained skeletons (e.g. a 2×2 card-grid skeleton morphing into
    a vertical list), flashing an empty state (`"No messages yet"`) before the
    initial fetch finishes, skeleton rows sized to `font-size` instead of full
    `line-height`, or clearing a loaded table/list to a tiny spinner while
    filtering or sorting.
  - `if (!mounted) return null` client hydration pops, `100vw` (`w-screen`)
    scrollbar jumps, or missing `scrollbar-gutter: stable`.
- **Post-interaction shifts:**
  - Swapping `"Save changes"` or `"Copy"` for a spinner or `"Copied"` without
    stacking states in one `grid-area: 1 / 1` cell (`visibility: hidden`).
  - Inserting `"Continue"` buttons, inline field errors, or status text into
    tight flow so form controls jump while the user types or clicks.
  - Rendering autocomplete lists or dropdowns in-flow inside a modal so the
    modal resizes on every keystroke instead of using a floating overlay.
  - Growing `border-width` (`1px → 2px`) on focus/active, bolding
    active/selected/hovered tabs or menu items without reserving bold width, or
    missing `tabular-nums` on dynamic counts, prices, and timers.
- **Silent async failures, dead-end views & inaudible updates:** stranding the
  user on a failed step without `Retry` / fallback while preserving input,
  shipping detail sub-pages with no clear Back/breadcrumb return path, or
  flipping a Copy icon without updating a mounted `role="status"` live region.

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
  touch (missing `@media (hover: hover) and (pointer: fine)`), driving parent
  inherited CSS variables during `pointermove` drag (forces child style
  recalculation), smearing transitions across a light/dark theme toggle, or
  sub-300ms spinner flashes.

## 5. Adversarial stress-test matrix & mobile traps

Never verify a component only with `"Jane Doe"` and 3 tidy rows. Stress-test
every view against these exact edge cases before calling it done:

- **Names, scripts & emoji graphemes:**
  - Compound/diacritics: `"Aleksandra Wiśniewska-Kowalczyk"` & `"Đặng Thị Ngọc Hân"` (wraps cleanly; diacritics never clipped by tight `line-height` + `overflow: hidden`).
  - Short/missing: `"J"` or missing name (avatar initials fall back cleanly; click target stays `>= 40px`).
  - CJK, RTL & ZWJ emoji: `"王秀英"`, `"نور الهدى عبد الرحمن"` (`dir="auto"` keeps icons/punctuation aligned), and `"👩‍💻 Priya"` (use `Intl.Segmenter` for initials, never `.charAt(0)`, which splits surrogate pairs into ``).
- **Unbreakable strings & paths:**
  - `"bartholomew.fitzgerald@northwind-industries-holdings.example.com"`, 100-char query URLs, and 30-char compounds (`"Benachrichtigungseinstellungen"`) require `min-width: 0` on flex/grid parents + `overflow-wrap: anywhere`.
  - `"Q3 Board Deck — FINAL (revised) v12.pdf"` keeps its `.pdf` extension visible via wrap or middle truncation.
- **Numbers, collections & media:**
  - `0` (three-beat empty state, no division-by-zero `NaN%`), `1` (`"1 item"`, never `"1 items"`), `$12,345,678.90`, `-42.5%`, `99 → 100` live ticks (`tabular-nums`), and 12 tags on one row (`+N` overflow).
  - 404 broken avatar URL (falls back to same-size initials box, never raw broken-image icon), `4000×200` panorama (`object-fit: cover`), and dark transparent logo on dark surface.
- **Environment & mobile traps:**
  - `320px–375px` viewport, `200%` browser zoom, dark mode, forced-colors High Contrast (`forced-colors: active`), and `user-select: none` mistakenly set on `body`.
  - `100vh` / `100vw` bugs (use `100svh` static / `100dvh` overlays, `width: 100%`, `viewport-fit=cover` + `env(safe-area-inset-bottom)`), `< 16px` mobile inputs, `maximum-scale=1` zoom locks, blocked `onPaste`, leftover `Lorem ipsum`, and `z-index: 99999` sprawl (`10–50` layer scale).
