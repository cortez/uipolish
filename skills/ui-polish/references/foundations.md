# Foundations

Goal: establish clean global defaults, consolidate existing tokens, and fix
foundational interaction and semantic defects — strictly inside the project's
existing stack and design language.

## 1. Token inventory & consolidation

Read the project's existing tokens, theme config, and component library before
editing anything. Extend and consolidate — never introduce a parallel system.

- **Unify repeated literals:** three ad-hoc grays, border colors, radii, or
  transition durations doing the same job become one token in the project's
  existing theme config (`:root`, Tailwind `@theme`, CSS variables, etc.).
- **Preserve brand tokens:** keep the project's palette, font families, corner
  style (sharp, rounded, or pill), and border/shadow conventions intact.
- **Do not rename existing tokens** unless consolidating obvious duplicates.

## 2. Focus (visible everywhere, keyboard-only)

The most common accessibility and polish defect is `outline: none` with nothing
replacing it, or focus rings that disappear on dark/colored surfaces.

- Every interactive element (`button`, `a`, `input`, `select`, `textarea`,
  `[role="button"]`, custom controls) must have a clear, un-animated
  `:focus-visible` indicator visible on every surface it sits on.
- Prefer `:focus-visible` over `:focus` on buttons and links so mouse clicks
  don't paint a focus ring; text inputs may show focus on `:focus` as well.
- Match the project's focus ring style (outline or box-shadow ring) and use it
  consistently across every interactive control — never mix three different
  focus treatments in one app.
- Ensure focus rings are not clipped by an ancestor's `overflow: hidden`.
- Never animate focus rings; never remove them without a high-contrast
  replacement (WCAG AA >= 3:1 against adjacent colors).

## 3. Global rendering hygiene

Cheap, high-signal defaults — apply once at the root stylesheet if missing:

```css
html {
  -webkit-font-smoothing: antialiased;
  -webkit-tap-highlight-color: transparent;
  scrollbar-gutter: stable; /* prevents width jump when modals lock scroll */
}
```

- **Flex/grid overflow guard:** ensure flex and grid children that contain
  text, code, or tables have `min-width: 0` so they shrink instead of pushing
  the page sideways.
- **Text selection:** ensure `::selection` is clearly visible and readable in
  both light and dark themes.
- **Color scheme:** set `color-scheme: light`, `dark`, or `light dark` to match
  the active theme so native scrollbars, inputs, and date pickers align.
- **Smooth scroll:** if the project sets `scroll-behavior: smooth`, always pair
  it with `@media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } }`.
- **Modal scroll lock:** prevent background scroll when overlays open
  (`overscroll-behavior: contain` on scrollable drawers/dialogs; lock root
  scroll cleanly without layout shift).

## 4. Interaction affordances & touch

- **Honest cursors:** interactive elements take `cursor: pointer`; non-interactive
  cards, static badges, and headings never take `cursor: pointer`.
- **Touch targets:** interactive controls must have at least a `40×40px`
  (ideally `44×44px`) hit area on touch screens. Expand small icon buttons with
  padding or an invisible pseudo-element (`::after { inset: -8px }`) rather than
  scaling up the icon.
- **No accidental chrome selection:** set `user-select: none` on button labels,
  tabs, and toolbar controls; never on readable content, tables, or code.
- **Tap responsiveness:** `touch-action: manipulation` on buttons eliminates
  legacy double-tap delay on mobile browsers.

## 5. Semantic baseline

Pair global CSS hygiene with semantic HTML (see [accessibility.md](accessibility.md)
for full keyboard, focus-trap, ARIA, and forced-colors rules):

- Native `<button type="button">` and `<a href>` over clickable `<div>`s.
- Explicit `width`/`height` or `aspect-ratio` on images to prevent layout shift.
- One `<h1>` per view and no skipped heading levels.
