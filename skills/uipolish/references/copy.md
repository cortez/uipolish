# Copy & microcopy

Goal: clear, specific, human interface text that guides action and removes vague
or robotic filler without overwriting the product's voice.

## 1. Specific action verbs

- Name the exact outcome on buttons, menu items, and dialog actions:
  - Prefer `"Save changes"`, `"Delete project"`, `"Send invite"`, `"Export CSV"`,
    `"Create API key"`.
  - Replace generic labels like `"OK"`, `"Submit"`, `"Yes"`, `"Confirm"`,
    `"Continue"` (when final), or `"Click here"`.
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
- Never blame the user (`"You entered a bad URL"`), never use cute filler
  (`"Whoops! Something went wrong!"`), and never expose raw exception codes or
  JSON keys (`"field 'org_id' required"`).
- Name the active work in pending states (`"Saving…"`, `"Uploading 3 files…"`,
  `"Searching…"`) rather than generic `"Loading…"`.

## 3. Concise labels, counts & empty states

- Strip filler words from UI chrome:
  - `"Saved"` or `"Link copied"` instead of `"Your link has been successfully copied!"`
  - `"Download invoice"` instead of `"Click here to download your invoice"`
  - `"No results for “acme”"` + `"Clear filters"` instead of `"0 results found"`
- **Singular & plural grammar:** handle `0`, `1`, and `n` explicitly (`"1 item"`
  vs `"2 items"`, never `"1 items"` or `"1 results"`), and format large counts
  legibly (`"12,480"` via `Intl.NumberFormat`).
- **Three-beat empty states:** state what belongs here, give one short sentence
  of guidance, and offer the primary action when one exists.

## 4. Case, punctuation & tone

- **Consistent sentence case:** use sentence case across headings, buttons, tabs,
  menus, table headers, and form labels (capitalizing proper nouns and product
  names) rather than mixing random Title Case and sentence case on one screen.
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
