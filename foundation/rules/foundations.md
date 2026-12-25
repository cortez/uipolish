# Foundations

Goal: establish clean global defaults, consolidate existing tokens and primitives,
and fix foundational interaction and semantic defects, working strictly inside
the project's existing stack and design language.

## 1. Token & primitive consolidation

Read the project's existing tokens, theme config, and component library before
editing anything. Extend and consolidate rather than introducing a parallel
system.

- **Unify repeated literals:** three ad-hoc grays, border colors, radii, shadows,
  or transition durations doing the same job belong in one semantic token inside
  the project's existing theme config (`:root`, Tailwind `@theme`, CSS variables,
  or theme object).
- **Consolidate duplicate controls:** unify ad-hoc buttons, cards, badges,
  inputs, modals, and tooltips scattered across routes into the project's own
  canonical shared components, extending existing variants/props cleanly.
- **Preserve brand identity:** keep the project's palette, font families, corner
  personality (sharp, rounded, or pill), and border/shadow language intact.
- **Do not rename established tokens** unless collapsing clear duplicates.

## 2. Focus (visible everywhere, keyboard-only)

The most common accessibility and polish defect is `outline: none` with nothing
replacing it, or focus rings that vanish on dark or accent surfaces.

- Every interactive element (`button`, `a`, `input`, `select`, `textarea`,
  `[role="button"]`, custom controls) must show a clear, un-animated
  `:focus-visible` indicator with `>= 3:1` contrast on every surface it sits on.
- Use `:focus-visible` (not `:focus`) on buttons and links so pointer clicks do
  not leave sticky rings; text fields may show focus on `:focus` as well.
- Use one consistent focus ring treatment across the app rather than mixing
  unrelated outlines and glows.
- **Never clip focus rings:** audit parent wrappers for `overflow: hidden` that
  cuts off outlines or shadows; switch to `overflow: clip` with padding or inset
  the focus ring cleanly when geometry requires clipping.
- Never animate focus rings; keyboard users need instant spatial feedback.

## 3. Global rendering hygiene

Apply these high-signal defaults once at the root stylesheet if missing:

```css
html {
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  -webkit-tap-highlight-color: transparent;
  text-size-adjust: 100%;
  scrollbar-gutter: stable; /* prevents width jump when overlays lock scroll */
}
```

- **Flex/grid & sticky-safe overflow guard:** ensure flex and grid children
  holding text, URLs, code, or tables set `min-width: 0` so long content wraps
  or scrolls locally instead of pushing the viewport sideways. Prefer
  `overflow-x: clip` over `overflow-x: hidden` on page/section wrappers so
  `position: sticky` descendants and focus rings keep working.
- **Text selection:** ensure `::selection` is legible in both light and dark
  themes, and never set `user-select: none` on `body`—users copy addresses, IDs,
  tables, code, and error messages.
- **Color scheme, native `<select>` & status bar:** set `color-scheme: light`,
  `dark`, or `light dark` on `:root` (synced with any theme attribute) so native
  scrollbars, form controls, and autofill tints match the active theme; set
  explicit `background-color` and `color` on native `<select>` (prevents
  unreadable white-on-white option menus in Windows dark mode); and provide
  light + dark `<meta name="theme-color" media="(prefers-color-scheme: ...)">`
  values matched to the top page canvas.
- **Smooth scroll:** if `scroll-behavior: smooth` is set, always reset it inside
  `@media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } }`.
- **Overlay scroll lock:** prevent background scroll chaining with
  `overscroll-behavior: contain` on scrollable drawers, menus, and dialogs
  (never non-passive `touchmove` + `preventDefault()`), and mark background
  content `inert` while a modal is open.

## 4. Interaction affordances & touch

- **Honest cursors:** interactive elements take `cursor: pointer` (or native
  control defaults); static cards, badges, and headings never take
  `cursor: pointer`.
- **Tap feedback when tap highlight is removed:** removing
  `-webkit-tap-highlight-color` requires an explicit `:active:not(:disabled)`
  state (subtle fill/border shift or `scale(0.97–0.985)`) so touch taps never
  feel dead.
- **Touch targets & zero dead zones:** interactive controls need at least a
  `40×40px` (`44×44px` ideal) hit area on coarse pointers
  (`@media (pointer: coarse)`). Expand compact icon buttons with an invisible
  `::after { content: ""; position: absolute; inset: -6px; }` hit target rather
  than enlarging the visual glyph, and ensure checkboxes/radios share one
  continuous hit area with their `<label>` (zero dead gap between box and text).
- **Control selection, callouts & tap delay:** set `user-select: none`,
  `-webkit-user-select: none`, `-webkit-touch-callout: none`, and
  `touch-action: manipulation` on buttons, tabs, chips, and drag handles so
  long-presses and rapid taps never select control labels or wait for double-tap
  zoom.

## 5. Semantic baseline

Pair CSS hygiene with semantic HTML (see [accessibility.md](accessibility.md)
for full keyboard, focus-trap, ARIA, and forced-colors rules):

- Native `<button type="button">` for actions and `<a href>` for navigation
  (never clickable `<div>` or `<span>`, and never `<button>` without `type`
  inside a `<form>`, which defaults to `type="submit"`).
- Explicit `width`/`height` or `aspect-ratio` on all images and video embeds to
  eliminate cumulative layout shift (CLS).
- Proper landmarks (`<header>`, `<nav>`, `<main>`, `<footer>`), one `<h1>` per
  screen, and descending heading levels with zero skipped steps.
