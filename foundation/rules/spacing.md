# Spacing & layout

Goal: spacing that communicates structure — proximity encodes grouping, edges
align cleanly, and layouts collapse gracefully down to 375px with zero
horizontal overflow.

## 1. Spacing scale & grouping hierarchy

- **Snap to one scale:** use the project's existing spacing scale (typically
  4px/8px steps: `4, 8, 12, 16, 20, 24, 32, 40, 48, 64`). Replace arbitrary
  one-off literals (`13px`, `17px`, `22px`, `mt-[19px]`) with scale steps.
- **Grouping ratio (inner <= half outer):** space *inside* a group must be
  noticeably tighter than space *between* groups:
  - Label → field (`4–8px`) < field → field (`16–24px`) < section → section (`48–80px`).
  - Title → subtitle (`4–8px`) < header → content (`16–24px`).
- **Parent owns the gap:** prefer flex/grid `gap` over per-child `margin-top` /
  `margin-bottom` so spacing never leaks or collapses unexpectedly.
- **Prose headings attach forward:** in long-form text, space *before* a heading
  should be ~2–3× the space *after* it so the heading visually binds to what it
  introduces.

## 2. Alignment & control geometry

- **Share clean edges:** headings, body copy, cards, and form fields in a
  column should share one crisp left edge — ragged starts read as accidental.
- **Equal heights in shared rows:** controls sitting side-by-side in a toolbar,
  filter bar, or form row (buttons, inputs, selects, segmented controls) should
  share one consistent height (e.g. `32px`, `36px`, `40px`, or `44px` matching
  the project's scale).
- **Consistent card padding:** give cards uniform internal padding (rather than
  mismatched top/bottom/side values) and align multi-line text beside an avatar
  or checkbox to the first line (`align-items: flex-start`) rather than center.
- **Consistent icon + label gaps:** use `6–8px` between an icon and its label;
  ensure text never crowds a button or badge edge.
- **Dividers OR spacing, not both:** in lists and tables, use clean spacing or
  subtle dividers without stacking redundant margins on top of heavy borders.

## 3. Containers & gutters

- Use one consistent horizontal page gutter across the app (e.g. `16px` mobile,
  `24–32px` desktop) so headers, main content, and footers align.
- Reduce section padding cleanly on mobile (~50–65% of desktop) rather than
  removing it completely or leaving huge empty gaps.

## 4. Responsive & touch

- **Zero horizontal page scroll:** test down to `375px` width. Never let the
  page body scroll sideways:
  - Use fluid grid tracks (`minmax(0, 1fr)`) instead of bare `auto` or rigid
    fixed widths wider than `320px`.
  - Add `min-width: 0` on flex/grid children that hold long text, URLs, or code.
  - Wrap wide tables and code blocks in their own `overflow-x: auto` container
    (with keyboard scrollability).
- **Viewport height & safe areas:**
  - Replace `100vh` with `100dvh` (or `100svh`) so mobile browser chrome never
    clips full-height views or composers.
  - Pad fixed bottom bars, sheets, and floating buttons with
    `env(safe-area-inset-bottom)` (e.g. `max(1rem, env(safe-area-inset-bottom))`).
- **Touch targets & hover gating:**
  - Keep interactive touch targets `>= 40×40px` on coarse pointers.
  - Gate hover-only visual states with `@media (hover: hover)` so hover styles
    don't stick after tapping on touch screens.
  - Never hide essential actions behind hover alone — make them reachable on
    touch and keyboard.
- **Sticky restraint on short viewports:** disable sticky sidebars/headers on
  narrow or short viewports where they crowd the reading area.
