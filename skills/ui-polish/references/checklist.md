# Pre-ship checklist

Run these yes/no checks over every screen or component in scope before calling a
polish sweep done. Each check names the rule topic that explains it.

## Brand & consolidation

1. Did we preserve the project's own brand palette, font families, corner style,
   and component library instead of imposing a rival design system? (foundations)
2. Were duplicated or hand-rolled UI primitives consolidated into the project's
   own canonical components and tokens? (foundations)

## Interaction & accessibility

3. Does every interactive element use native `<button>` or `<a>`, with clear
   hover, `:active`, and un-animated `:focus-visible` states — and do
   non-interactive elements have none of them? (foundations, antipatterns)
4. Are transitions declared on the base selector, with hover styles gated by
   `@media (hover: hover)` and no actions hidden behind hover alone?
   (antipatterns)
5. Do icon-only controls have `aria-label`, images have `alt`, dialogs trap and
   return focus on Escape, and silent status updates (Copied, Saved) use a
   `role="status"` live region? (foundations, antipatterns)
6. Are touch targets at least `40×40px` and mobile form inputs at least `16px`?
   (spacing, typography)

## States & copy

7. Does every async fetch and mutation handle idle, loading (delayed ~300ms,
   held >= 400ms), done, and failed with retry without discarding user input?
   (states)
8. Do buttons hold their width while busy, and do async containers and media
   reserve space so nothing shifts? (states)
9. Do empty lists, tables, and search/filter results show a helpful title,
   guidance, and next action (or "Clear filters") instead of bare "No data"?
   (states)
10. Do form errors validate on blur/submit (not keystroke), clear on fix, link
    via `aria-invalid` + `aria-describedby`, and use actionable wording? (states)
11. Do dialogs and buttons use specific action verbs ("Delete project", not
    "OK"), with safe default focus on destructive confirmations? (states)

## Layout, type & surfaces

12. Are spacing values snapped to the project's scale, with inner group gaps <=
    half outer gaps, parent `gap` replacing sibling margins, and equal control
    heights in shared rows? (spacing)
13. Are headings set with tight line-height and `text-wrap: balance`, body copy
    with `text-wrap: pretty` and ~65ch prose measure, body text under 20px
    untracked, and dynamic/aligned numbers using `tabular-nums`? (typography)
14. Does every text, icon, and UI border meet WCAG AA contrast in every theme
    the project ships, with zero hardcoded `#fff`/`#000` or light-only shadows
    breaking dark mode? (surfaces)
15. Are nested border-radii concentric (`inner = outer - padding`) and aligned
    to the project's radius scale? (surfaces)
16. Is there zero unintended horizontal scroll at 375px, `100dvh` instead of
    `100vh`, and `env(safe-area-inset-*)` on fixed bottom chrome?
    (spacing, antipatterns)

## Motion

17. Do animations animate only `transform`, `opacity`, `filter`, and colors (or
    `grid-template-rows` for disclosures), with exits faster than entrances and
    no `transition: all`? (motion)
18. Does every animation and smooth-scroll rule honor
    `@media (prefers-reduced-motion: reduce)` by resolving cleanly to its end
    state? (motion)
