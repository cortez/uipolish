# Typography

Goal: hierarchy you can feel at a glance, crisp readability, and zero text
jitter — working strictly inside the project's existing typefaces and type
scale.

## 1. Scale & hierarchy

- **Consolidate ad-hoc sizes:** if the project already has a type scale, snap
  one-off `13px`, `15px`, or `19px` literals to its steps. Never ship a bare
  `font-size` without a matching `line-height`.
- **Tighten heading line-height:** the most common miss is headings inheriting
  body `1.5` line-height. Display and section headings read best at `1.1–1.25`;
  UI body/controls at `1.35–1.45`; multi-line reading prose at `1.5–1.6`.
- **Controls use tight leading:** buttons, chips, and badges should use
  `line-height: 1` (or match the control's single-line box) so vertical padding
  centers the label reliably.
- **Keep the project's weights:** preserve the project's heading/emphasis weight
  choices (500, 600, or 700), but eliminate accidental weight sprawl across
  sibling components.

## 2. Letter-spacing & optical sizing

- **Leave body text untracked:** avoid `letter-spacing` on body text under
  `20px`. Non-zero tracking disables contextual forms and ligatures in Chromium
  and WebKit and fights optical sizing on modern sans-serifs.
- **Headings & uppercase only:** large display headings (`>= 24px`) may carry
  subtle negative tracking (`-0.015em` to `-0.03em`); short all-caps eyebrow
  labels need slight positive tracking (`0.05em–0.08em`).
- Never set `font-optical-sizing: none`.

## 3. Wrapping, measure & truncation

- **Root wrapping defaults:**
  - `text-wrap: pretty` on body copy (`html` or paragraphs) to prevent orphans.
  - `text-wrap: balance` on headings (`h1–h6`), short titles, captions, and
    empty-state messages (1–3 lines). Never put `balance` on long paragraphs.
- **Prose measure:** cap reading columns (paragraphs, lists, help copy) at
  `~60–68ch` (`max-width: 65ch`). Wider containers are fine for tables and code,
  not for prose lines.
- **Wrap readable labels:** names, titles, filenames, emails, and chips should
  wrap rather than getting cut with `...`. Reserve single-line truncation for
  fixed-height table cells or read-only values (URLs, tokens), and ensure the
  full value remains accessible.
- **Keep controls single-line:** use `white-space: nowrap` on buttons, badges,
  and table headers so labels don't awkwardly split mid-word.

## 4. Numbers, code & micro-typography

- **Tabular figures:** apply `font-variant-numeric: tabular-nums` to timers,
  counters, prices, file sizes, stats, and table columns so digits align and
  never jitter as values change. Apply it to the numeric element (not a whole
  paragraph) so word spacing isn't affected.
- **Real punctuation in UI copy:** use real apostrophes/quotes (`’`, `“`, `”`)
  and ellipsis (`…`) in user-facing strings; keep straight quotes in code.
- **Monospace sizing:** monospace faces read visually wider than sans-serif at
  the same pixel size — set inline code slightly smaller (`~0.875em`–`0.9em`)
  and disable ligatures (`font-variant-ligatures: none`) on code blocks so
  `!=` and `=>` stay distinct characters.

## 5. Responsive type & mobile inputs

- **Minimum 16px on mobile inputs:** form inputs (`input`, `textarea`, `select`)
  must be at least `16px` on touch devices so iOS Safari does not zoom the
  viewport on focus. Never disable pinch zoom (`user-scalable=no` or
  `maximum-scale=1`).
- **Sticky header offset:** anchor headings under a sticky header need
  `scroll-margin-top` matching the header height + breathing room.
- **Webfonts:** never add a new font dependency yourself; ensure existing
  webfonts use `font-display: swap` and `.woff2`.

## 6. Text contrast & icons beside text

- Every text tier (primary, secondary, muted, placeholder) must hold WCAG AA
  contrast (`>= 4.5:1` for normal text, `>= 3:1` for large text) in every theme
  the project ships.
- Size icons proportionally to adjacent text (e.g. `16px` beside `14–16px` text,
  `14px` beside `12–13px` text), keep `flex-shrink: 0`, and match stroke weight
  consistently across the icon set.
