# Pre-ship checklist

Run these yes/no checks over **every** route, modal, and component in scope
before calling a polish sweep done. Fix every "no"—including `LOW` visual and
geometric details—before reporting.

## Brand & consolidation

1. Did we inspect every view and component in scope (not just a few grep hits)
   while preserving the project's brand palette, fonts, corner personality, and
   component library? (foundations)
2. Were duplicated or hand-rolled UI primitives, repeated literal values,
   box-in-a-box double containers, and duplicate actions or echoed copy in the
   same view consolidated or removed? (foundations, spacing, antipatterns)

## Geometry, padding & surfaces

3. Are nested border-radii strictly concentric (`innerRadius = max(0, outerRadius - inset)`
   for insets `<= 24px`, or pill-in-pill) across every card, modal, menu,
   popover, segmented control, and input—with zero matching parent/child radii?
   (surfaces)
4. Are container paddings uniform across sibling cards, rows, and modals, snapped
   to the spacing scale (inner group gap `<=` half outer gap, parent `gap` over
   child margins), with equal top, bottom, and inline-edge clearance on inner
   buttons, chips, and `<kbd>` hints (`inlineInset = (outerHeight - innerHeight) / 2`)?
   (spacing, surfaces)
5. Do all buttons, inputs, selects, switches, and `1 : 1` square/circle
   icon-only buttons sharing a header, toolbar, or row share one exact pixel
   height, align to shared outer column edges, keep `<textarea>` resize handles
   tamed (`resize: none`), and avoid `overflow: hidden` clipping shadows or
   rings? (spacing, surfaces)
6. Does every text, icon, and UI border meet WCAG AA contrast in every shipped
   theme, using surface lightness (not dark drop shadows) for dark-mode
   elevation and pure neutral `1px` inner outlines on edge-bleeding images?
   (surfaces)

## Zero CLS & async states

7. Is initial-load and hydration CLS zero: matched webfont fallbacks, explicit
   `width`/`height` or `aspect-ratio` on every `<img>`, `<video>`, inline
   `<svg>`, and avatar wrapper, line-height-matched skeletons, `keepPreviousData`
   on filter/sort, `scrollbar-gutter: stable`, no `100vw`, and zero
   `if (!mounted) return null` swaps? (states, spacing)
8. Is post-interaction CLS zero: `1 / 1` CSS grid-stacked busy/copy labels,
   `tabular-nums` on dynamic/aligned numbers, reserved bold width on tabs/menus,
   constant border width (no `1px → 2px` jump), reserved or out-of-flow
   conditional buttons/errors/counts, floating overlays for modal autocompletes,
   and zero hover lift/scale on cards or images? (states, antipatterns)
9. Does every async fetch and mutation handle idle, loading (delayed `~300ms`,
   held `>= 400ms`), done, and failed with retry/fallback without stranding the
   user or discarding input, reflect filter/tab/search state in the URL, and do
   empty states give a clear title, guidance, and action (or "Clear filters")?
   (states)
10. Do form errors validate on blur/submit (clearing immediately on fix), focus
    the first invalid field, wire `aria-invalid` + `aria-describedby`, allow
    paste everywhere, warn on unsaved multi-field edits, keep one consistent
    verb + noun across the flow ("Publish" → "Publishing…" → "Published", never
    "OK"), format numbers/dates via `Intl`, and handle `0`/`1`/`n` plurals and
    real typographic punctuation? (states, copy)

## Typography, accessibility & touch

11. Are headings set with tight line-height (`1.1–1.25`) and `text-wrap: balance`,
    body copy with `text-wrap: pretty`, `~65ch` measure, and zero tracking under
    `20px`, without clipping stacked diacritics/descenders or prematurely
    truncating readable labels with `...`? (typography)
12. Does every interactive element use native `<button>` or `<a>` (with `type="button"`
    in forms, zero nested interactives, click/keyboard alternatives for every
    gesture, and zero hover/pointer styles on static elements), with crisp,
    unobscured `:focus-visible` (`>= 3:1`), `aria-label` on icon controls, `alt`
    on images, modal `inert` focus traps + `Escape` restore, and mounted
    `role="status"` announcements? (foundations, accessibility, antipatterns)
13. Does the layout hold down to `320–375px` mobile and `200%` zoom with zero
    horizontal scroll, `100svh`/`100dvh`, `viewport-fit=cover` +
    `env(safe-area-inset-*)`, dual light/dark `theme-color`, `>= 40×40px` touch
    targets (`touch-action: manipulation`, `user-select: none` on controls only,
    never on `body`), `>= 16px` touch inputs (`autocomplete` + `inputMode`),
    `@media (hover: hover) and (pointer: fine)` gating, and adversarial
    `break-ui` data (60-char emails/URLs, CJK/RTL `dir="auto"`, ZWJ emoji
    graphemes, `0`/`999,999+`, 404 avatars)? (spacing, accessibility, antipatterns)

## Fail-safe motion

14. Are high-frequency keyboard actions and context-menu entrances instant
    (`0ms`), while tabs/segmented controls, disclosures (`grid-template-rows` +
    rotating chevron), popovers (`transform-origin`, never `scale(0)` or
    `ease-in`), drawers/toasts (direct `transform`, velocity flick, paused
    timers when hidden), and stateful icon swaps (`blur(2px)`) use interruptible
    CSS transitions on base selectors that **never** flash or fly from `(0, 0)`
    on mount, lag on resize (`ResizeObserver`), smear on theme toggle, swallow
    clicks while closing (`pointer-events: none`), desync text contrast, or
    ignore `@media (prefers-reduced-motion: reduce)`? (motion, details)
