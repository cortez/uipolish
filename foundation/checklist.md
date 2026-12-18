# Pre-ship checklist

Run these yes/no checks over every screen or component in scope before calling a
polish sweep done. Each check names the rule topic that explains it.

## Brand & consolidation

1. Did we preserve the project's own brand palette, font families, corner style,
   and component library instead of imposing a rival design system? (foundations)
2. Were duplicated or hand-rolled UI primitives, repeated literal values, and
   duplicate actions or echoed copy in the same view consolidated or removed?
   (foundations, antipatterns)

## Interaction & accessibility

3. Does every interactive element use native `<button>` or `<a>` (with zero
   nested interactives), clear hover, `:active`, and un-animated `:focus-visible`
   states, and do non-interactive elements have none of them?
   (foundations, antipatterns)
4. Are transitions declared on the base selector, with hover styles gated by
   `@media (hover: hover)` and no actions hidden behind hover alone?
   (antipatterns)
5. Do icon-only controls have `aria-label`, images have `alt`, modals trap focus
   and restore it on `Escape`, scrollable tables/code have keyboard access, and
   silent updates (Copied, Saved) use `role="status"`?
   (accessibility, antipatterns)
6. Are touch targets at least `40×40px`, mobile form inputs at least `16px`
   (with appropriate `autocomplete` and `inputMode`), and paste left enabled on
   all fields? (spacing, typography, accessibility)

## States & copy

7. Does every async fetch and mutation handle idle, loading (delayed ~300ms,
   held >= 400ms), done, and failed with retry without discarding user input?
   (states)
8. Do buttons hold their exact width while busy or swapping labels (e.g. grid
   cell stacking), do active tabs/inputs avoid border-width jumps, and do async
   containers and media reserve space so nothing shifts? (states)
9. Do empty lists, tables, and search/filter results show a clear title,
   guidance, and next action (or "Clear filters") instead of bare "No data"?
   (states)
10. Do form errors validate on blur/submit (not first-attempt keystrokes), focus
    the first invalid field on submit, clear immediately on fix, link via
    `aria-invalid` + `aria-describedby`, and state how to fix the error? (states)
11. Do buttons and dialogs use specific action verbs ("Delete project", not
    "OK"), singular/plural agreement ("1 item" vs "2 items"), real typographic
    punctuation, and safe default focus on destructive confirmations?
    (copy, states)

## Layout, type & surfaces

12. Are spacing values snapped to the project's scale, with inner group gaps <=
    half outer gaps, parent `gap` replacing sibling margins, optical icon
    alignment, and equal control heights in shared rows? (spacing)
13. Are headings set with tight line-height (`1.1–1.25`) and `text-wrap: balance`,
    body copy with `text-wrap: pretty` and ~65ch measure, body text under 20px
    untracked, and dynamic/aligned numbers using `font-variant-numeric: tabular-nums`?
    (typography)
14. Does every text, icon, and UI border meet WCAG AA contrast in every theme
    the project ships, with dark-mode elevation using surface lightness rather
    than dark drop shadows, and crisp neutral outlines on edge-bleeding images?
    (surfaces)
15. Are nested border-radii concentric (`inner = outer - padding`) and aligned
    to the project's radius scale? (surfaces)
16. Does the layout survive worst-case content (long unbroken emails/URLs,
    `0` items, `999,999+` counts, `200%` zoom) and `375px` mobile viewports with
    zero horizontal page scroll, `100dvh`, and `env(safe-area-inset-*)`?
    (spacing, antipatterns)

## Motion

17. Are high-frequency keyboard actions un-animated, interactive state changes
    using interruptible CSS transitions (never `transition: all`), popovers
    anchored to their trigger (`transform-origin`, never `scale(0)`), and exits
    faster than entrances? (motion)
18. Does every animation and smooth-scroll rule honor
    `@media (prefers-reduced-motion: reduce)` by resolving cleanly to its end
    state? (motion)
