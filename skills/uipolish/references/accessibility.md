# Accessibility & keyboard

Goal: every interactive flow works effortlessly by keyboard, screen reader,
touch, zoom, and forced-colors modes, without compromising visual clarity.

## 1. Semantic HTML & structure

- **Native interactive elements:** use `<button type="button">` for actions
  (explicitly setting `type` so buttons inside forms don't accidentally submit)
  and `<a href>` for navigation and URLs (preserving Cmd/Ctrl-click and
  middle-click to open in a new tab). Never use clickable `<div>` or `<span>`.
- **Zero nested interactives:** never place a `<button>` or `<a>` inside a
  clickable card `<a>` or `<button>`. Render the card as a static container
  (`position: relative`), stretch the primary `<a>` hit area via
  `::after { content: ""; position: absolute; inset: 0; }`, and lift secondary
  action buttons above it with `position: relative; z-index: 1`.
- **Landmarks & heading hierarchy:** include `<header>`, `<nav aria-label="…">`,
  `<main id="content" tabIndex={-1}>`, and `<footer>`; keep exactly one `<h1>`
  per view with descending heading levels (`h1` → `h2` → `h3`, never picking a
  tag for its font size); place a visually hidden `:focus-visible`
  skip-to-content link first in tab order on pages with navigation.

## 2. Focus rings & overlay focus traps

- **High-contrast, unobscured `:focus-visible` everywhere:** every interactive
  control needs a crisp, un-animated `:focus-visible` ring (`>= 3:1` against
  adjacent fills; use `:focus-within` on compound input shells) across light,
  dark, and accent surfaces. Never set `outline: none` without a visible
  replacement, never let `overflow: hidden` clip a ring, and ensure sticky
  headers, footers, or floating bars never cover the focused element
  (`scroll-padding-top` / `scroll-padding-bottom`).
- **Modals, drawers & sheets:**
  - Prefer native `<dialog>` (`showModal()`) or a battle-tested headless primitive
    (Radix, Base UI, React Aria, Headless UI).
  - Mark background siblings `inert` (or trap Tab/Shift+Tab cleanly inside).
  - Dismiss on `Escape` (unless an inner combobox/menu consumes `Escape` first).
  - Restore focus to the exact trigger element on close (or the next logical
    item if the trigger was deleted), and avoid `autoFocus` on mobile touch
    screens where unexpected virtual keyboards obscure half the dialog.
  - Lock background page scroll cleanly (`scrollbar-gutter: stable` +
    `overscroll-behavior: contain`) with zero horizontal jump.

## 3. Keyboard navigation & gesture alternatives

- **Natural tab order:** DOM order must follow visual reading order; never use
  positive `tabindex` (`tabindex="1"`).
- **Composite widgets (roving `tabindex`):** tab bars, menus, radio groups,
  segmented controls, and toolbars take a single Tab stop for the group, move
  between items with Arrow keys + `Home`/`End`, and activate with `Enter`/`Space`.
- **Tap & keyboard parity for every gesture:** swipe-to-dismiss, drag-to-reorder,
  pinch, and radial/long-press gestures must always have an obvious click/tap
  and keyboard equivalent (e.g. close button + `Escape`, move up/down actions).
- **Keyboard-scrollable regions:** horizontal `overflow-x: auto` wrappers around
  wide tables or `<pre>` code blocks that contain no focusable children need
  `tabindex="0"` and `role="region"` + `aria-label` so keyboard users can scroll
  them with Arrow keys.

## 4. Forms, mobile keyboards & live announcements

- **Explicit labels:** pair every field with a visible `<label htmlFor="…">`
  (or `aria-label` on self-evident search/filter bars). Placeholders vanish on
  input and never substitute for labels.
- **Grouping & error wiring:** wrap related checkboxes or radios in `<fieldset>`
  + `<legend>`; wire errors with `aria-invalid="true"` and `aria-describedby`
  pointing to the inline error's `id`.
- **Autofill & mobile virtual keyboards:** set accurate `autocomplete` tokens
  (`email`, `username`, `current-password`, `new-password`, `one-time-code`,
  `cc-number`, or `off` on non-auth search/filter fields so password managers
  don't pop over them), `inputMode` (`numeric`, `decimal`, `email`, `tel`,
  `search`, `url`), and `enterKeyHint` (`search`, `send`, `next`, `done`).
- **Non-text labels & live regions:** give icon-only controls a concise
  `aria-label` naming the action (`"Copy link"`, not `"Copy icon"`), mark
  decorative SVGs `aria-hidden="true"`, give meaningful images descriptive `alt`
  (or `alt=""` if purely decorative), and announce silent visual changes
  (`"Copied"`, `"Saved"`, filter result counts) inside a mounted `role="status"`
  live region (reserving `role="alert"` for urgent failures).

## 5. Forced colors, reduced transparency & zoom

- **Windows High Contrast (`@media (forced-colors: active)`):** controls that
  rely on `box-shadow` rings or subtle fills instead of CSS `border` vanish in
  forced-colors mode unless given `border: 1px solid transparent` (or an
  explicit forced-colors border/outline).
- **Reduced transparency & high contrast:** honor `@media (prefers-reduced-transparency: reduce)`
  by swapping translucent `backdrop-filter` chrome to solid surfaces, and honor
  `@media (prefers-contrast: more)` with crisp borders.
- **200% zoom & `320px` reflow:** use `min-height` rather than fixed `height` on
  text-bearing containers, fluid widths, and `rem`/scalable spacing so nothing
  clips or overlaps at `320px` width or `200%` browser zoom.
