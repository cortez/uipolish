// Bundles foundation/ into src/lib/content-bundle.json so the MCP server,
// REST API routes and Markdown twins do zero disk I/O at request time.
//
//   node scripts/bundle-content.mjs

import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const FOUNDATION_DIR = path.join(ROOT, "foundation");
const RULES_DIR = path.join(FOUNDATION_DIR, "rules");
const OUT = path.join(ROOT, "src", "lib", "content-bundle.json");

const read = (...p) => readFileSync(path.join(...p), "utf8");

const rules = {};
for (const file of readdirSync(RULES_DIR).filter((f) => f.endsWith(".md")).sort()) {
  rules[file.replace(/\.md$/, "")] = read(RULES_DIR, file);
}

const foundation = {
  "opinions.md": read(FOUNDATION_DIR, "opinions.md"),
  "checklist.md": read(FOUNDATION_DIR, "checklist.md"),
};

writeFileSync(OUT, JSON.stringify({ rules, foundation }));
