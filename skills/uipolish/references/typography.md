# Typography

Goal: hierarchy you can feel at a glance, effortless reading comfort, and zero
numeric or font-load jitter, working strictly inside the project's existing
typefaces and scale.

## 1. Scale, hierarchy & line-height

- **Consolidate stray sizes:** snap one-off `13px`, `15px`, `18px`, or `19px`
  literals onto the project's type scale. Every `font-size` declaration needs an
  intentional `line-height`.
- **Line-height by role:**
  - Display & section headings: `1.1–1.25` (headings inheriting `1.5` body
    leading look detached and loose).
  - UI copy & multi-line descriptions: `1.35–1.45` (any text wrapping to 3+
    lines needs at least `1.4`).
  - Long-form reading prose: `1.5–1.65` (prefer unitless values so leading scales
    cleanly if font size changes).
  - Single-line controls (buttons, badges, chips, tabs): `line-height: 1` so
    vertical padding centers labels cleanly.
- **Weight restraint:** preserve the project's chosen emphasis weights (`500`,
  `600`, or `700`), collapse accidental weight sprawl across sibling components,
  and never use weights below `400` on UI text under `18px`.

## 2. Letter-spacing & OpenType properties

- **Leave body text untracked:** do not apply positive or negative
  `letter-spacing` to body copy under `20px`. Non-zero tracking disables
  contextual alternates and ligatures in modern engines and fights variable-font
  optical sizing.
- **Headings & uppercase restraint:** display headings (`>= 24px`) may use subtle
  negative tracking (`-0.015em` to `-0.03em`). Do not sprinkle gratuitous
  all-caps eyebrow headers above self-explanatory titles; where the project's
  design system intentionally uses compact uppercase labels, apply slight
  positive tracking (`0.05em–0.08em`) via `text-transform: uppercase` over
  natural-case source strings.
- **High-level CSS properties over raw tags:** use `font-weight`,
  `font-optical-sizing: auto`, and `font-variant-numeric: tabular-nums` rather
  than raw `font-variation-settings` or `font-feature-settings` tags, so
  fallback fonts still honor them.

## 3. Wrapping, measure & truncation

- **Deliberate wrapping:**
  - `text-wrap: balance` on headings (`h1–h6`), short card titles, dialog headers,
    and empty-state titles (1–3 lines).
  - `text-wrap: pretty` on body copy and descriptions to avoid single-word
    orphans on the final line.
  - `white-space: nowrap` on buttons, status badges, and compact table headers.
- **Cap reading measure:** limit paragraphs, list items, and help text to
  `60–68ch` (`max-width: 65ch`). Let data tables, grids, and code blocks use
  wider containers while prose above and below stays capped.
- **Truncate only where height is fixed:** let names, titles, filenames, and
  chips wrap naturally. Reserve single-line `text-overflow: ellipsis` or
  `-webkit-line-clamp` for fixed-height rows, tokens, or URLs, and keep the full
  string reachable.
- **Underlines that clear descenders:** style prose links with
  `text-underline-offset: 0.18em`, `text-decoration-thickness: from-font`, and
  `text-decoration-skip-ink: auto` so underlines never slice through `g`, `p`,
  or `y`.

## 4. Numbers, code & micro-typography

- **Tabular figures on changing or aligned numbers:** apply
  `font-variant-numeric: tabular-nums` to counters, timers, prices, percentages,
  pagination ranges, file sizes, and numeric table columns so digits align and
  never shift surrounding text. Scope it to numeric elements rather than body
  paragraphs.
- **Strict monospace discipline:** reserve monospace strictly for literal
  machine-readable text—code snippets, CLI commands, order IDs, API keys, commit
  hashes, file paths, and verification codes (or `font-variant-numeric: tabular-nums slashed-zero`
  so `0`/`O` and `1`/`l`/`I` never collide). Never style ordinary UI labels,
  dropdown/menu options, navigation links, or prose metadata in monospace as
  decoration.
- **Monospace balance:** monospace glyphs run wider per character than sans-serif;
  size inline `<code>` around `0.875em–0.9em` with subtle padding/fill, and set
  `font-variant-ligatures: none` on `code`, `pre`, `kbd`, and `samp` so `!=` and
  `=>` render literally.
- **Real punctuation in UI strings:** use curly quotes and apostrophes (`’`,
  `“`, `”`), real ellipsis (`…`), en-dash (`–`) for ranges, multiplication sign
  (`×`) for dimensions, and non-breaking spaces (`\u00A0`) between numbers and
  short units (`16\u00A0px`, `24\u00A0MB`); keep straight quotes inside code.

## 5. Font loading, mobile inputs & icon pairing

- **Zero font-swap layout shift & zero faux weights:** keep `font-display: swap`
  (or `optional` on fast app shells), serve `.woff2` only, load every weight the
  CSS actually declares so browsers never synthesize blurry faux-bold, and use
  framework font helpers (e.g. `next/font` or metric-matched `size-adjust`
  fallbacks) so headings and buttons do not jump when webfonts arrive. Never add
  unrequested font families.
- **Diacritic & descender clearance:** never combine tight `line-height` (`< 1.2`)
  with `overflow: hidden` on single-line headings or names—it slices descenders
  (`g`, `p`, `y`) and stacked diacritics (`Đặng`, `Ólafur`). Add block padding +
  negative margin or relax leading before clipping, and set `dir="auto"` on
  user-supplied names and messages so RTL text aligns and punctuates naturally.
- **Minimum `16px` on mobile inputs, spellcheck & translation guards:** keep
  `<input>`, `<textarea>`, and `<select>` at `>= 16px` on touch viewports so iOS
  Safari never auto-zooms on focus (never lock zoom with `maximum-scale=1` or
  `user-scalable=no`). Set `spellcheck="false"` (`spellCheck={false}`) and
  `autocapitalize="off"` on emails, usernames, URLs, codes, and API keys, and
  put `translate="no"` on brand names, `<kbd>` shortcuts, and code tokens so
  browser auto-translate never garbles them.
- **Sticky anchor clearance:** headings targeted by `#hash` links beneath sticky
  headers need `scroll-margin-top` matching header height plus breathing room.
- **Match icon weight and size to text:** pair `16px` icons with `14–16px` text
  (`14px` icons with `12–13px` text), `flex-shrink: 0`, `currentColor`, and one
  consistent stroke width matched to the text weight (`~1.5px` beside regular
  `400`, `~1.75–2px` beside medium/semibold `500–600`).
