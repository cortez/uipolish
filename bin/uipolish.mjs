#!/usr/bin/env node
// Zero-dependency static frontend craft scanner for UI Polish.
// Usage:
//   npx github:cortez/uipolish [path...] [--diff [base]] [--markdown | --json] [--fail-on high|medium|low]

import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, relative, resolve } from "node:path";

const UI_EXTS = new Set([".css", ".scss", ".sass", ".less", ".tsx", ".jsx", ".vue", ".svelte", ".astro", ".html"]);
const IGNORE_DIRS = new Set([
  "node_modules",
  ".git",
  ".next",
  ".nuxt",
  ".svelte-kit",
  ".astro",
  "dist",
  "build",
  "out",
  "coverage",
  ".vercel",
  ".turbo",
]);

const RULES = [
  {
    id: "no-zoom-lock",
    severity: "HIGH",
    topic: "accessibility",
    pattern: /\b(user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*1(\.0)?)\b/i,
    fix: "Remove pinch-zoom locks so mobile users can zoom freely.",
  },
  {
    id: "no-100vh",
    severity: "HIGH",
    topic: "spacing",
    pattern: /\b(100vh|min-h-screen|h-screen)\b/,
    fix: "Use 100dvh or 100svh (h-dvh / min-h-dvh) so mobile browser bars do not clip content.",
    ignore: (line) => /100[ds]vh/.test(line),
  },
  {
    id: "no-outline-none",
    severity: "HIGH",
    topic: "accessibility",
    pattern: /(\boutline\s*:\s*(none|0)\b|\boutline-none\b)/,
    fix: "Never strip focus outlines without an accessible :focus-visible replacement (>= 3:1 contrast).",
    ignore: (_line, allLines, idx) => {
      const windowText = allLines.slice(Math.max(0, idx - 2), Math.min(allLines.length, idx + 4)).join("\n");
      return /focus-visible|box-shadow|ring-|\bmain:focus\b/.test(windowText);
    },
  },
  {
    id: "no-clickable-div",
    severity: "HIGH",
    topic: "accessibility",
    pattern: /<(div|span)\b[^>]*\bonClick\b/,
    fix: 'Use a native <button type="button"> or <a href> instead of a clickable <div>/<span>.',
    ignore: (line) => /\brole\s*=/.test(line),
  },
  {
    id: "no-positive-tabindex",
    severity: "HIGH",
    topic: "accessibility",
    pattern: /\btab[Ii]ndex\s*=\s*[{"']?[1-9]\d*[}"']?/,
    fix: "Avoid positive tabIndex values; use 0 or -1 and follow natural DOM order.",
  },
  {
    id: "no-missing-img-alt",
    severity: "HIGH",
    topic: "accessibility",
    pattern: /<img\b(?![^>]*\balt\s*=)[^>]*>/i,
    fix: 'Add a meaningful alt attribute (or alt="" if purely decorative).',
  },
  {
    id: "no-transition-all",
    severity: "MEDIUM",
    topic: "motion",
    pattern: /(\btransition\s*:\s*all\b|\btransition-property\s*:\s*all\b|\btransition-all\b)/,
    fix: "Declare exact properties (e.g. transform, opacity, background-color) instead of transitioning all.",
  },
  {
    id: "no-layout-transition",
    severity: "MEDIUM",
    topic: "motion",
    pattern: /\btransition(?:-property)?\s*:[^;]*\b(width|height|top|left|right|bottom|margin|padding)\b/,
    fix: "Animate compositor properties (transform, opacity) instead of layout properties.",
  },
  {
    id: "no-small-mobile-input",
    severity: "MEDIUM",
    topic: "accessibility",
    pattern: /<(input|textarea|select)\b[^>]*\btext-(xs|\[1[0-5]px\])\b/i,
    fix: "Keep mobile form inputs >= 16px (text-base on mobile) to prevent iOS focus zoom.",
    ignore: (line) =>
      /\btext-base\b|\bsm:text-/.test(line) &&
      !/\btext-xs\b/.test(
        line
          .split(/\s+/)
          .filter((t) => !t.includes(":"))
          .join(" "),
      ),
  },
  {
    id: "no-vague-button-label",
    severity: "MEDIUM",
    topic: "copy",
    pattern: /<button\b[^>]*>\s*(OK|Submit|Click here|Yes|Confirm)\s*<\/button>/i,
    fix: "Use a specific verb + noun label (e.g. 'Save changes', 'Delete key') instead of generic copy.",
  },
  {
    id: "no-z-index-sprawl",
    severity: "LOW",
    topic: "antipatterns",
    pattern: /(\bz-index\s*:\s*\d{4,}\b|\bz-\[\d{4,}\])/,
    fix: "Replace magic z-index values (>= 1000) with a small, consistent layer scale.",
  },
  {
    id: "no-scale-zero",
    severity: "LOW",
    topic: "motion",
    pattern: /(\bscale\(\s*0\s*\)|\bscale-0\b)/,
    fix: "Avoid entering popovers/menus from scale(0); start around scale(0.95-0.98) with opacity: 0.",
  },
  {
    id: "no-target-blank-unsafe",
    severity: "LOW",
    topic: "accessibility",
    pattern: /<a\b[^>]*\btarget\s*=\s*["']_blank["'](?![^>]*\brel\s*=\s*["'][^"']*noopener)[^>]*>/i,
    fix: 'Add rel="noopener noreferrer" on target="_blank" links.',
  },
  {
    id: "no-ascii-ellipsis",
    severity: "LOW",
    topic: "copy",
    pattern: />[^<>{}]*[A-Za-z]\.\.\.[^<>{}]*</,
    fix: "Use the real typographic ellipsis character (…) instead of three dots (...) in UI copy.",
  },
];

const SEVERITY_ORDER = { HIGH: 0, MEDIUM: 1, LOW: 2 };

function printHelp() {
  console.log(`UI Polish — deterministic frontend craft scanner (https://uipolish.com)

Usage:
  uipolish [paths...] [options]

Options:
  --diff [base]             Scan only UI files changed vs git base (default: main)
  --markdown                Output a Markdown table (ready for PR comments)
  --json                    Output machine-readable JSON
  --fail-on <level>         Exit 1 if findings >= level (high | medium | low)
  -h, --help                Show this help

Fix findings automatically with your coding agent:
  npx skills add cortez/uipolish
  MCP server: https://uipolish.com/mcp`);
}

function walk(target, out) {
  let st;
  try {
    st = statSync(target);
  } catch {
    return;
  }
  if (st.isFile()) {
    if (UI_EXTS.has(extname(target).toLowerCase())) out.push(target);
    return;
  }
  if (!st.isDirectory()) return;
  for (const entry of readdirSync(target, { withFileTypes: true })) {
    if (IGNORE_DIRS.has(entry.name)) continue;
    const full = join(target, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (entry.isFile() && UI_EXTS.has(extname(entry.name).toLowerCase())) out.push(full);
  }
}

function diffFiles(base) {
  const cwd = process.cwd();
  const names = new Set();
  for (const args of [
    ["diff", "--name-only", `${base}...HEAD`],
    ["diff", "--name-only"],
    ["diff", "--name-only", "--cached"],
  ]) {
    try {
      const out = execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
      for (const line of out.split(/\r?\n/)) {
        const clean = line.trim();
        if (clean && UI_EXTS.has(extname(clean).toLowerCase())) names.add(resolve(cwd, clean));
      }
    } catch {
      // ignore if ref does not exist
    }
  }
  return [...names];
}

function scanFile(filePath, cwd) {
  let content;
  try {
    content = readFileSync(filePath, "utf8");
  } catch {
    return [];
  }
  const lines = content.split(/\r?\n/);
  const findings = [];
  const rel = relative(cwd, filePath) || filePath;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("//") || trimmed.startsWith("/*") || trimmed.startsWith("*")) continue;
    for (const rule of RULES) {
      const m = rule.pattern.exec(line);
      if (!m) continue;
      if (rule.ignore?.(line, lines, i)) continue;
      findings.push({
        file: rel,
        line: i + 1,
        rule: rule.id,
        severity: rule.severity,
        topic: rule.topic,
        match: m[0].trim().slice(0, 80),
        fix: rule.fix,
      });
    }
  }
  return findings;
}

const args = process.argv.slice(2);
let format = "text";
let failOn = null;
let useDiff = false;
let diffBase = "main";
const targets = [];

for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === "-h" || a === "--help") {
    printHelp();
    process.exit(0);
  } else if (a === "--json") {
    format = "json";
  } else if (a === "--markdown" || a === "--md") {
    format = "markdown";
  } else if (a === "--fail-on" && args[i + 1]) {
    failOn = args[++i].toUpperCase();
  } else if (a === "--diff") {
    useDiff = true;
    if (args[i + 1] && !args[i + 1].startsWith("-")) diffBase = args[++i];
  } else if (!a.startsWith("-")) {
    targets.push(a);
  }
}

const cwd = process.cwd();
const files = [];
if (useDiff) {
  files.push(...diffFiles(diffBase));
} else {
  const roots = targets.length ? targets.map((t) => resolve(cwd, t)) : [cwd];
  for (const r of roots) walk(r, files);
}

const findings = [];
for (const f of files) findings.push(...scanFile(f, cwd));
findings.sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity] || a.file.localeCompare(b.file) || a.line - b.line);

const counts = { HIGH: 0, MEDIUM: 0, LOW: 0 };
for (const f of findings) counts[f.severity]++;

if (format === "json") {
  console.log(JSON.stringify({ filesScanned: files.length, counts, findings }, null, 2));
} else if (format === "markdown") {
  if (findings.length === 0) {
    console.log(`### UI Polish scan\n\nScanned **${files.length}** file${files.length === 1 ? "" : "s"} — no static craft defects found.`);
  } else {
    console.log(
      [
        `### UI Polish scan`,
        "",
        `Scanned **${files.length}** file${files.length === 1 ? "" : "s"}: **${findings.length}** finding${findings.length === 1 ? "" : "s"} (${counts.HIGH} high, ${counts.MEDIUM} medium, ${counts.LOW} low).`,
        "",
        "| Severity | Location | Rule | Found | Fix |",
        "| --- | --- | --- | --- | --- |",
        ...findings.map(
          (f) =>
            `| \`${f.severity}\` | \`${f.file}:${f.line}\` | \`${f.rule}\` | \`${f.match.replace(/\|/g, "\\|").replace(/`/g, "'")}\` | ${f.fix} |`,
        ),
        "",
        "_Fix automatically with your coding agent: `npx skills add cortez/uipolish` or connect `https://uipolish.com/mcp`._",
      ].join("\n"),
    );
  }
} else {
  if (findings.length === 0) {
    console.log(`UI Polish: scanned ${files.length} file${files.length === 1 ? "" : "s"} — 0 issues found.`);
  } else {
    console.log(
      `UI Polish: ${findings.length} issue${findings.length === 1 ? "" : "s"} in ${files.length} file${files.length === 1 ? "" : "s"} (${counts.HIGH} high, ${counts.MEDIUM} medium, ${counts.LOW} low)\n`,
    );
    for (const f of findings) {
      console.log(`  [${f.severity}] ${f.file}:${f.line}  (${f.rule})`);
      console.log(`    found: ${f.match}`);
      console.log(`    fix:   ${f.fix}`);
    }
    console.log(`\nFix automatically with your coding agent: npx skills add cortez/uipolish`);
    console.log(`MCP server: https://uipolish.com/mcp`);
  }
}

if (failOn && SEVERITY_ORDER[failOn] !== undefined) {
  const threshold = SEVERITY_ORDER[failOn];
  if (findings.some((f) => SEVERITY_ORDER[f.severity] <= threshold)) {
    process.exit(1);
  }
}
