# Copy & microcopy

Goal: clear, specific, human interface text that guides action and removes vague
or robotic filler without overwriting the product's voice.

## 1. Specific action verbs

- Name the exact outcome on buttons, menu items, and dialog actions, and **keep
  one consistent verb + noun through the entire flow** (`"Publish"` →
  `"Publishing…"` → `"Published"`, never `"Submit"` → `"Processing..."` →
  `"Success!"`):
  - Prefer `"Save changes"`, `"Delete project"`, `"Send invite"`, `"Export CSV"`,
    `"Create API key"`, and add a trailing ellipsis (`"Rename…"`, `"Move to…"`)
    on menu items that open a follow-up dialog before acting.
  - Replace generic or cute labels like `"OK"`, `"Submit"`, `"Yes"`, `"Confirm"`,
    `"Let’s go!"`, `"Continue"` (when final), or `"Click here"`.
- In destructive confirmation dialogs, name what is being destroyed and whether
  it can be undone in one plain sentence, mirror the exact verb on the danger
  button (`"Delete workspace"` paired with `"Cancel"`), and keep default focus
  on the safe action.

## 2. Actionable errors & honest states

- Every error message answers two questions in plain language: **what failed**
  and **what to do next**:
  - `"Password must be at least 8 characters."` instead of `"Invalid input."`
  - `"Couldn’t save changes. Check your connection and try again."` instead of
    `"Error 500: Internal Server Error"` or `"Request failed with status 422"`.
- Never blame the user (`"You entered a bad URL"`), never apologize or use cute
  filler (`"Whoops! Something went wrong!"`), and never expose raw exception
  codes, internal schema names, or JSON keys (`"field 'org_id' required"`).
- Name the active work in pending states (`"Saving…"`, `"Uploading 3 files…"`,
  `"Searching…"`) rather than generic `"Loading…"`, and show example patterns in
  placeholders ending with `…` (`"Filter by name or email…"`).

## 3. Write less: strip unnecessary sublabels, slogans & filler

- **If the user can act without it, delete it:**
  - Inputs need **one clear label**. Delete redundant helper sublabels that merely
    restate an obvious field (`"Choose the account you want to export from"`) or
    button (`"Clicking this button will start your export"`). Keep inline text
    beneath a field strictly for non-obvious constraints or active validation
    errors, and move secondary reference hints (`"CSV for spreadsheets, PDF for printing"`)
    into an accessible info tooltip or disclosure.
  - State each fact once per screen. Remove chatty greeting banners (`"Welcome back, Sam. Here is what is happening today."`),
    echoed eyebrow headers, decorative `01 / 02 / 03` numbering, and repetitive
    row sub-copy unless the user acts on them.
- **Plain, literal terminology (one term per concept):**
  - Use straightforward customer words (`"Files"` and `"Upload files"` instead of
    cute slogans like `"Your files, finally free"` or `"Room to breathe"`), keep
    one consistent word per concept across every screen, and never leak internal
    codebase or backend jargon into UI chrome unless technical terms are the
    product itself.
  - Strip AI-slop clichés (`"seamless"`, `"supercharge"`, `"elevate"`, `"unlock"`,
    `"It’s not just X, it’s Y"`) and never invent placeholder social-proof stats
    (`"10,000+ happy customers"`, `"7× faster"`); show real data or actual UI:
    - `"Saved"` or `"Link copied"` instead of `"Your link has been successfully copied!"`
    - `"Download invoice"` instead of `"Click here to download your invoice"`
    - `"No results for “acme”"` + `"Clear filters"` instead of `"0 results found"`
- **Layout over inline separator glyphs:** avoid stringing distinct fields
  together with separator characters (`word · word`, `a | b`) or decorative
  symbols (`¶`, `§`) in headings and rows—use clean layout gaps or columns so
  each value scans independently.
- **Singular/plural grammar & `Intl` formatting:** handle `0`, `1`, and `n`
  explicitly (`"1 item"` vs `"2 items"`, never `"1 items"`), format numbers and
  currencies via `Intl.NumberFormat` (guarding `null`/`NaN` and floating-point
  `0.30000000000000004`), and format timestamps via `Intl.DateTimeFormat` /
  `Intl.RelativeTimeFormat` (`"just now"` instead of `"0 seconds ago"`, switching
  to absolute dates after ~7 days; never render raw epoch `1970-01-01`).
- **Smart middle truncation for filenames & IDs:** when fixed-height cells must
  truncate filenames (`Q3-Board-Deck-FINAL-v12.pdf`) or UUIDs/hashes, preserve
  both the start and the extension/tail (`Q3-Board…v12.pdf`) rather than hiding
  the distinguishing suffix behind end-ellipsis.
- **Value-oriented empty states:** state what lives here and what the user gets
  from the feature in one short sentence, and offer the primary action only when
  the user can act on it.

## 4. Case, punctuation & tone

- **Consistent sentence case (no gratuitous all-caps):** use sentence case across
  headings, buttons, tabs, menus, table headers, and form labels (capitalizing
  proper nouns and product names) rather than mixing random Title Case,
  sentence case, and all-caps eyebrow headers on one screen.
- **Real typographic punctuation in user-facing strings:**
  - Curly apostrophes and quotes (`’`, `“`, `”`) in UI prose; straight quotes in
    code snippets and CLI commands.
  - Real ellipsis (`…`), not three ASCII periods (`...`).
  - En-dash (`–`) for numeric and date ranges (`10–20 items`, `May–June`) and
    multiplication sign (`×`) for dimensions (`1200×630`).
  - Avoid overusing dashes as conversational filler in UI copy; prefer crisp
    periods, colons, or commas.
- **Calm, honest tone:** skip exclamation marks and marketing hyperbole inside
  routine product feedback (`"Project created"`, not `"Awesome! Project created!"`).
