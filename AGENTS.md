# Working in this repo

UI Polish polishes any frontend from your coding agent: an MCP server with an
ordered polish pass, framework-agnostic design rules, and optional React
components, published from the same source files across the site and MCP server
(`src/`), the shadcn registry (`/r/*.json`), and the agent skill
(`skills/ui-polish`). Change the source once and every surface follows.

To *use* UI Polish in another project, see
[skills/ui-polish/SKILL.md](skills/ui-polish/SKILL.md) instead.

## Where things live

- `src/lib/polish.ts`: the ordered frontend polish pass shared by the MCP
  `polish` tool, `/docs/polish`, `/llms.txt`, and `skills/ui-polish`.
- `foundation/opinions.md`: the ten calls every rule and component shares.
- `foundation/rules/*.md`, `tokens.css`, `checklist.md`: the design rules.
- `foundation/skill.md`: the skill template. `npm run skill` writes
  `skills/ui-polish/` from it, the rules and `src/lib/polish.ts`; never edit
  `skills/` by hand.
- `scripts/bundle-content.mjs`: bundles `foundation/` and `registry/` into
  `src/lib/content-bundle.json` (gitignored) at build time so runtime handlers
  do zero disk reads.
- `registry/<name>/`: one React component (`<name>.tsx`, `<name>.module.css`,
  `guide.md`, `meta.json`).
- `src/previews/<name>.tsx`: the live demo on its docs page.

## Rules for a component change

- CSS modules read `--ui-*` tokens only. No literal colors, durations or
  easings; if a value is missing, it belongs in `foundation/tokens.css`.
- Behavior (focus, keyboard, positioning, dismissal) comes from Base UI
  (`@base-ui/react`). Look and motion are ours.
- Keep the props API stable; previews and other components depend on it.
- Update `guide.md` in the same change, and bump `version` in `meta.json`.
- An import from an npm package goes in `meta.json` `packages`
  (`tests/packages.test.mjs` checks it).
- Follow the rules in `foundation/` for anything you build here, the site
  included: the site is the first user of the components.

## Deploys and cost

Every build and every function costs money, and the plan includes $20 a month
for everything. Ship at most once a day: batch work on `main` and put `[deploy]`
on one commit (`scripts/vercel-ignore-build.sh`). Never add a dependency over a
few MB to a route that does not need it, and never run a function per request
where a cached or static answer will do.

## Checks

```sh
npm run typecheck
npm run lint
npm run build && npm test   # or BASE_URL=http://localhost:3000 npm test
```

`npm test` fails if `skills/ui-polish` is out of date with `foundation/`.
