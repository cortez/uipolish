---
name: ui-polish
description: "Polish any frontend from your coding agent: ordered frontend polish pass, framework-agnostic design rules (motion, states, typography, spacing, surfaces, focus, anti-patterns), and optional React components over MCP or the shadcn CLI. Use when polishing, writing, changing or reviewing any user interface."
---

# UI Polish

UI Polish helps coding agents polish any frontend — marketing sites, dashboards,
SaaS, e-commerce, mobile web, internal tools and AI apps — in whatever framework
and styling system the project already uses.

## Run a polish pass

When asked to polish or audit a frontend:

- **With MCP connected** (`https://uipolish.com/mcp`): call `polish` with any
  known `scope`, `paths`, `framework`, `surface` (pass `"ai-app"` only for AI
  apps), or `focus` steps, then follow the ordered pass and load each step's
  `get_rules(topic)` doc.
- **Without MCP**: follow [references/polish.md](references/polish.md) in order
  and read the referenced rule files below.

Always make fixes in the project's existing stack, tokens and conventions. Do
not force-install UI Polish components. Finish with a short report: issues
found, fixed, and left for the user.

## Optional React components

When the project uses React and the user wants ready-made components:

- **MCP**: `list_components` and `get_component(name)`. Pass `tailwind: true`
  in a Tailwind CSS v4 project.
- **shadcn CLI**: `npx shadcn@latest add https://uipolish.com/r/<name>.json`
- **HTTP**: `GET https://uipolish.com/api/components/<name>` returns the files,
  guide and npm packages to install.

Write every file at the path given, install the packages listed (usually
`@base-ui/react`), and add `references/tokens.css` to the global stylesheet
once (or map the `--ui-*` roles onto the project's existing variables). Read the
component's guide before using it. Everything is MIT-licensed.

## The rules

{{OPINIONS}}

Before writing or editing UI, read the reference for what you're touching:

| Working on | Read |
|---|---|
| Full frontend polish pass | [references/polish.md](references/polish.md) |
| Tokens, focus, global CSS | [references/foundations.md](references/foundations.md) |
| Text, sizes, numbers | [references/typography.md](references/typography.md) |
| Layout and gaps | [references/spacing.md](references/spacing.md) |
| Cards, borders, shadows, radius | [references/surfaces.md](references/surfaces.md) |
| Loading, empty, error, disabled | [references/states.md](references/states.md) |
| Anything that moves | [references/motion.md](references/motion.md) |
| Review before you ship | [references/antipatterns.md](references/antipatterns.md) |

The token roles every rule names are in
[references/tokens.css](references/tokens.css).

## Before calling UI done

Go through [references/checklist.md](references/checklist.md). Every item is
a yes or no.
