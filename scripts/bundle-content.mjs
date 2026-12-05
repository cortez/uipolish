// Bundles foundation/ and registry/ into src/lib/content-bundle.json so the
// MCP server, API routes, shadcn registry and Markdown twins never hit disk
// at request time.
//
//   node scripts/bundle-content.mjs

import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const FOUNDATION_DIR = path.join(ROOT, "foundation");
const RULES_DIR = path.join(FOUNDATION_DIR, "rules");
const REGISTRY_DIR = path.join(ROOT, "registry");
const OUT = path.join(ROOT, "src", "lib", "content-bundle.json");

const read = (...p) => readFileSync(path.join(...p), "utf8");

const rules = {};
for (const file of readdirSync(RULES_DIR).filter((f) => f.endsWith(".md")).sort()) {
  rules[file.replace(/\.md$/, "")] = read(RULES_DIR, file);
}

const foundation = {
  "tokens.css": read(FOUNDATION_DIR, "tokens.css"),
  "opinions.md": read(FOUNDATION_DIR, "opinions.md"),
  "checklist.md": read(FOUNDATION_DIR, "checklist.md"),
  "tailwind.md": read(FOUNDATION_DIR, "tailwind.md"),
  "tailwind.css": read(FOUNDATION_DIR, "tailwind.css"),
  "shadcn.md": read(FOUNDATION_DIR, "shadcn.md"),
  "shadcn.css": read(FOUNDATION_DIR, "shadcn.css"),
};

const components = {};
for (const entry of readdirSync(REGISTRY_DIR, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
  if (!entry.isDirectory()) continue;
  const dir = path.join(REGISTRY_DIR, entry.name);
  const meta = JSON.parse(read(dir, "meta.json"));
  const guide = read(dir, "guide.md");
  const files = readdirSync(dir)
    .filter((f) => /\.(tsx?|css)$/.test(f))
    .sort()
    .map((f) => ({ path: `${entry.name}/${f}`, content: read(dir, f) }));
  components[entry.name] = { meta, guide, files };
}

writeFileSync(OUT, JSON.stringify({ rules, foundation, components }));
