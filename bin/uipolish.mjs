#!/usr/bin/env node
// Zero-dependency CLI, project initializer, and offline stdio MCP server for UI Polish.
// Usage:
//   npx github:cortez/uipolish [paths...] [--diff [base]] [--markdown | --json | --prompt] [--fail-on high|medium|low]
//   npx github:cortez/uipolish init [--mcp-only | --skill-only]
//   npx github:cortez/uipolish mcp

import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, extname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  SEVERITY_ORDER,
  auditCode,
  formatAuditMarkdown,
  formatBatchAuditMarkdown,
} from "../src/lib/scanner.mjs";

const PKG_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const BUNDLED_SKILL_DIR = join(PKG_ROOT, "skills", "uipolish");
const PKG_VERSION = JSON.parse(readFileSync(join(PKG_ROOT, "package.json"), "utf8")).version || "1.3.0";
const MCP_HTTP_URL = "https://uipolish.com/mcp";

const UI_EXTS = new Set([".css", ".scss", ".sass", ".less", ".tsx", ".jsx", ".vue", ".svelte", ".astro", ".html"]);
const IGNORE_DIRS = new Set([
  "node_modules",
  ".git",
  ".next",
  ".nuxt",
  ".output",
  ".svelte-kit",
  ".astro",
  "dist",
  "build",
  "out",
  "coverage",
  ".vercel",
  ".turbo",
  ".cache",
  ".parcel-cache",
  ".wrangler",
  "storybook-static",
  "playwright-report",
  "test-results",
  "vendor",
  ".agents",
  ".claude",
  ".cursor",
]);

function isUiFile(name) {
  const lower = name.toLowerCase();
  if (lower.endsWith(".min.css")) return false;
  return UI_EXTS.has(extname(lower));
}

function printHelp() {
  console.log(`UI Polish v${PKG_VERSION} — universal frontend craft scanner, installer & MCP (https://uipolish.com)

Usage:
  uipolish [paths...] [options]     Scan UI files for 38 deterministic UI/UX, geometry & CLS bugs
  uipolish init [options]           Configure MCP (.mcp.json) and local Agent Skill (.agents/skills/uipolish)
  uipolish mcp                      Run local offline stdio MCP server (JSON-RPC 2.0)

Scan options:
  --diff [base]                     Scan only UI files changed vs git base (default: main)
  --summary                         Print detected stack, shared primitives, routes & scan summary
  --markdown, --md                  Output a Markdown table (ready for PR comments)
  --json                            Output machine-readable JSON (includes project inventory)
  --prompt                          Output a complete single-run coding agent prompt with ledger + findings
  --ignore-rule <id[,id...]>        Ignore specific rule id(s)
  --fail-on <level>                 Exit 1 if findings >= level (high | medium | low)

Init options:
  --mcp-only                        Only configure MCP config (.mcp.json / .cursor / .vscode)
  --skill-only                      Only install local skill files (.agents/skills/uipolish)

Connect or install anywhere:
  npx skills add cortez/uipolish
  MCP server: ${MCP_HTTP_URL}`);
}

function walk(target, out) {
  let st;
  try {
    st = statSync(target);
  } catch {
    return;
  }
  if (st.isFile()) {
    if (isUiFile(target)) out.push(target);
    return;
  }
  if (!st.isDirectory()) return;
  for (const entry of readdirSync(target, { withFileTypes: true })) {
    if (IGNORE_DIRS.has(entry.name)) continue;
    const full = join(target, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (entry.isFile() && isUiFile(entry.name)) out.push(full);
  }
}

function diffFiles(base, cwd = process.cwd()) {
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
        if (!clean || !isUiFile(clean)) continue;
        if (clean.split(/[\\/]/).some((seg) => IGNORE_DIRS.has(seg))) continue;
        names.add(resolve(cwd, clean));
      }
    } catch {
      // ignore if git ref does not exist
    }
  }
  return [...names];
}

function detectProjectOverview(cwd, files) {
  const stack = [];
  const pkgPath = join(cwd, "package.json");
  if (existsSync(pkgPath)) {
    try {
      const pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
      const deps = { ...(pkg.dependencies ?? {}), ...(pkg.devDependencies ?? {}) };
      if (deps.next) stack.push("Next.js");
      else if (deps["@remix-run/react"] || deps["react-router"]) stack.push("React Router / Remix");
      if (deps.react && !stack.some((s) => s.startsWith("Next"))) stack.push("React");
      if (deps.vue || deps.nuxt) stack.push(deps.nuxt ? "Nuxt / Vue" : "Vue");
      if (deps.svelte || deps["@sveltejs/kit"]) stack.push("Svelte");
      if (deps.astro) stack.push("Astro");
      if (deps["solid-js"]) stack.push("SolidJS");
      if (deps["@angular/core"]) stack.push("Angular");
      if (deps.tailwindcss || deps["@tailwindcss/postcss"]) stack.push("Tailwind CSS");
      if (Object.keys(deps).some((k) => k.startsWith("@radix-ui/"))) stack.push("Radix UI");
      if (deps["@base-ui-components/react"] || deps["@base-ui/react"]) stack.push("Base UI");
      if (deps["react-aria-components"]) stack.push("React Aria");
      if (deps["@headlessui/react"] || deps["@headlessui/vue"]) stack.push("Headless UI");
      if (deps["framer-motion"] || deps.motion) stack.push("Motion");
    } catch {
      // ignore invalid package.json
    }
  }

  const primitives = [];
  const routes = [];
  const stylesheets = [];
  const components = [];

  for (const full of files) {
    const rel = (relative(cwd, full) || full).replace(/\\/g, "/");
    if (/\.(?:css|scss|sass|less)$/i.test(rel)) {
      stylesheets.push(rel);
    } else if (/(?:^|\/)(?:ui|primitives)\/|components\/ui\//i.test(rel)) {
      primitives.push(rel);
    } else if (
      /(?:^|\/)(?:app|pages|routes|views)\//i.test(rel) &&
      /(?:page|layout|index|route|\+page|\+layout)\.[^/]+$/i.test(rel)
    ) {
      routes.push(rel);
    } else if (/(?:^|\/)(?:pages|views)\/[^/]+\.(?:tsx|jsx|vue|svelte|astro|html)$/i.test(rel)) {
      routes.push(rel);
    } else {
      components.push(rel);
    }
  }

  if (!stack.length && stylesheets.some((s) => /\.module\./i.test(s))) stack.push("CSS Modules");
  else if (stylesheets.some((s) => /\.module\./i.test(s)) && !stack.includes("CSS Modules")) stack.push("CSS Modules");

  return {
    stack,
    primitives: primitives.sort(),
    routes: routes.sort(),
    components: components.sort(),
    stylesheets: stylesheets.sort(),
  };
}

function formatOverviewMarkdown(overview, totalFiles) {
  const cap = (arr, limit = 15) =>
    arr.length <= limit ? arr.map((p) => `\`${p}\``).join(", ") : `${arr.slice(0, limit).map((p) => `\`${p}\``).join(", ")} (+${arr.length - limit} more)`;
  const lines = [
    `- **Detected stack:** ${overview.stack.length ? overview.stack.join(", ") : "HTML / CSS / JS"}`,
    `- **UI files in scope:** ${totalFiles} (${overview.primitives.length} shared primitives, ${overview.routes.length} routes/layouts, ${overview.components.length} feature components, ${overview.stylesheets.length} stylesheets)`,
  ];
  if (overview.primitives.length) lines.push(`- **Shared primitives (polish first):** ${cap(overview.primitives)}`);
  if (overview.routes.length) lines.push(`- **Routes & layouts:** ${cap(overview.routes)}`);
  return lines.join("\n");
}

function scanDiskFiles(files, cwd, ignoredRules = new Set()) {
  const findings = [];
  for (const filePath of files) {
    let content;
    try {
      content = readFileSync(filePath, "utf8");
    } catch {
      continue;
    }
    const rel = relative(cwd, filePath) || filePath;
    for (const f of auditCode(content)) {
      if (ignoredRules.has(f.rule)) continue;
      findings.push({ file: rel, ...f });
    }
  }
  findings.sort(
    (a, b) =>
      SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity] ||
      a.file.localeCompare(b.file) ||
      a.line - b.line,
  );
  return findings;
}

function mergeJsonFile(filePath, updater) {
  let obj = {};
  if (existsSync(filePath)) {
    try {
      obj = JSON.parse(readFileSync(filePath, "utf8"));
    } catch {
      return false;
    }
  }
  const updated = updater(obj);
  mkdirSync(dirname(filePath), { recursive: true });
  writeFileSync(filePath, JSON.stringify(updated, null, 2) + "\n", "utf8");
  return true;
}

function runInit(cliArgs) {
  const mcpOnly = cliArgs.includes("--mcp-only");
  const skillOnly = cliArgs.includes("--skill-only");
  const cwd = process.cwd();
  const written = [];

  if (!skillOnly) {
    if (
      mergeJsonFile(join(cwd, ".mcp.json"), (doc) => ({
        ...doc,
        mcpServers: {
          ...(doc.mcpServers ?? {}),
          uipolish: { type: "http", url: MCP_HTTP_URL },
        },
      }))
    ) {
      written.push(".mcp.json");
    }
    if (existsSync(join(cwd, ".cursor"))) {
      if (
        mergeJsonFile(join(cwd, ".cursor", "mcp.json"), (doc) => ({
          ...doc,
          mcpServers: {
            ...(doc.mcpServers ?? {}),
            uipolish: { url: MCP_HTTP_URL },
          },
        }))
      ) {
        written.push(".cursor/mcp.json");
      }
    }
    if (existsSync(join(cwd, ".vscode"))) {
      if (
        mergeJsonFile(join(cwd, ".vscode", "mcp.json"), (doc) => ({
          ...doc,
          servers: {
            ...(doc.servers ?? {}),
            uipolish: { type: "http", url: MCP_HTTP_URL },
          },
        }))
      ) {
        written.push(".vscode/mcp.json");
      }
    }
  }

  if (!mcpOnly && existsSync(BUNDLED_SKILL_DIR)) {
    const skillTargets = [join(cwd, ".agents", "skills", "uipolish")];
    if (existsSync(join(cwd, ".claude"))) skillTargets.push(join(cwd, ".claude", "skills", "uipolish"));
    if (existsSync(join(cwd, ".cursor"))) skillTargets.push(join(cwd, ".cursor", "skills", "uipolish"));
    for (const dest of skillTargets) {
      mkdirSync(dirname(dest), { recursive: true });
      cpSync(BUNDLED_SKILL_DIR, dest, { recursive: true, force: true });
      written.push(relative(cwd, dest));
    }
  }

  console.log(`UI Polish initialized (${written.join(", ")}).`);
  console.log('Ask your coding agent: "Run a complete UI Polish pass on this project and keep our brand intact."');
}

function runStdioMcp() {
  const refsDir = join(BUNDLED_SKILL_DIR, "references");
  const readRef = (name) => {
    const p = join(refsDir, `${name}.md`);
    return existsSync(p) ? readFileSync(p, "utf8") : null;
  };
  const ruleTopics = existsSync(refsDir)
    ? readdirSync(refsDir)
        .filter((f) => f.endsWith(".md") && f !== "polish.md" && f !== "checklist.md")
        .map((f) => f.replace(/\.md$/, ""))
        .sort()
    : [];

  const stdioTools = [
    {
      name: "polish",
      description:
        "Return the complete single-run 12-step UI & UX Polish sweep (preserves the project's brand and design system). Bundles all craft rule guides automatically unless includeRules: false.",
      inputSchema: {
        type: "object",
        properties: {
          scope: { type: "string", description: 'Target scope, e.g. "whole app" or "/settings".' },
          mode: { type: "string", enum: ["fix", "review"], description: '"fix" (default) or "review" (read-only audit).' },
          includeRules: { type: "boolean", description: "Defaults to true; set false to omit bundled craft rules." },
        },
      },
    },
    {
      name: "get_rules",
      description: `Load brand-neutral craft rules (${ruleTopics.join(", ")}, checklist, polish, all).`,
      inputSchema: {
        type: "object",
        properties: {
          topic: { type: "string" },
          topics: { type: "array", items: { type: "string" } },
        },
      },
    },
    {
      name: "audit_code",
      description: "Run the 38-rule deterministic static UI/UX craft scanner on `code` or `files: [{ filename, code }]`.",
      inputSchema: {
        type: "object",
        properties: {
          code: { type: "string" },
          filename: { type: "string" },
          files: {
            type: "array",
            items: {
              type: "object",
              required: ["code"],
              properties: { filename: { type: "string" }, code: { type: "string" } },
            },
          },
        },
      },
    },
    {
      name: "scan_project",
      description: "Discover project stack, shared primitives, and routes on disk and scan UI files with the 38-rule static craft scanner.",
      inputSchema: {
        type: "object",
        properties: {
          paths: { type: "array", items: { type: "string" }, description: "Directories or files to scan (defaults to cwd)." },
          diffBase: { type: "string", description: 'Optional git base branch to scan only changed files (e.g. "main").' },
        },
      },
    },
  ];

  function handleRpc(msg) {
    if (!msg || msg.jsonrpc !== "2.0" || typeof msg.method !== "string") return null;
    const ok = (result) => ({ jsonrpc: "2.0", id: msg.id ?? null, result });
    const err = (code, message) => ({ jsonrpc: "2.0", id: msg.id ?? null, error: { code, message } });

    if (msg.method === "initialize") {
      return ok({
        protocolVersion: "2024-11-05",
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: "uipolish", version: PKG_VERSION },
        instructions:
          "UI Polish local stdio MCP server. Call scan_project to map local routes/primitives and scan all UI files immediately, and call polish to run the full single-run UI & UX pass.",
      });
    }
    if (msg.method.startsWith("notifications/") || msg.method === "initialized") return null;
    if (msg.method === "ping") return ok({});
    if (msg.method === "tools/list") return ok({ tools: stdioTools });
    if (msg.method === "tools/call") {
      const name = msg.params?.name;
      const a = msg.params?.arguments ?? {};
      if (name === "polish") {
        let out = readRef("polish") ?? "# UI Polish pass";
        if (a.scope) out = `> Scope: ${a.scope}${a.mode === "review" ? " (mode: review — read-only)" : ""}\n\n${out}`;
        if (a.includeRules !== false) {
          const allRules = [...ruleTopics, "checklist"].map((t) => readRef(t)).filter(Boolean);
          out += `\n\n---\n\n${allRules.join("\n\n---\n\n")}\n`;
        }
        return ok({ content: [{ type: "text", text: out }] });
      }
      if (name === "get_rules") {
        const list = [];
        if (typeof a.topic === "string") list.push(...a.topic.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean));
        if (Array.isArray(a.topics)) list.push(...a.topics.map((s) => String(s).trim().toLowerCase()).filter(Boolean));
        const unique = [...new Set(list)];
        if (unique.length === 0) {
          return ok({ content: [{ type: "text", text: readRef("checklist") ?? "" }] });
        }
        if (unique.includes("all")) {
          const docs = ["polish", ...ruleTopics, "checklist"].map((t) => readRef(t)).filter(Boolean);
          return ok({ content: [{ type: "text", text: docs.join("\n\n---\n\n") }] });
        }
        const docs = [];
        for (const t of unique) {
          const d = readRef(t);
          if (!d) return ok({ isError: true, content: [{ type: "text", text: `Unknown topic "${t}".` }] });
          docs.push(d.trim());
        }
        return ok({ content: [{ type: "text", text: docs.join("\n\n---\n\n") }] });
      }
      if (name === "audit_code") {
        if (Array.isArray(a.files) && a.files.length > 0) {
          return ok({ content: [{ type: "text", text: formatBatchAuditMarkdown(a.files) }] });
        }
        if (typeof a.code === "string" && a.code.trim()) {
          return ok({ content: [{ type: "text", text: formatAuditMarkdown(a.code, a.filename) }] });
        }
        return ok({ isError: true, content: [{ type: "text", text: "Pass `code` or `files` to audit_code." }] });
      }
      if (name === "scan_project") {
        const cwd = process.cwd();
        const files = [];
        if (typeof a.diffBase === "string" && a.diffBase.trim()) {
          files.push(...diffFiles(a.diffBase.trim(), cwd));
        } else {
          const roots = Array.isArray(a.paths) && a.paths.length ? a.paths.map((p) => resolve(cwd, String(p))) : [cwd];
          for (const r of roots) walk(r, files);
        }
        const overview = detectProjectOverview(cwd, files);
        const overviewMd = formatOverviewMarkdown(overview, files.length);
        const findings = scanDiskFiles(files, cwd);
        if (!findings.length) {
          return ok({
            content: [
              {
                type: "text",
                text: `# UI Polish project scan\n\n${overviewMd}\n\nScanned **${files.length}** UI files — 0 static craft defects found.`,
              },
            ],
          });
        }
        const counts = { HIGH: 0, MEDIUM: 0, LOW: 0 };
        for (const f of findings) counts[f.severity]++;
        const md = [
          `# UI Polish project scan (${files.length} files)`,
          "",
          overviewMd,
          "",
          `Found **${findings.length}** issues (${counts.HIGH} high, ${counts.MEDIUM} medium, ${counts.LOW} low).`,
          "",
          "| Severity | Location | Rule | Found | Fix |",
          "| --- | --- | --- | --- | --- |",
          ...findings.map(
            (f) =>
              `| \`${f.severity}\` | \`${f.file}:${f.line}\` | \`${f.rule}\` | \`${f.match.replace(/\|/g, "\\|").replace(/`/g, "'")}\` | ${f.fix} |`,
          ),
        ].join("\n");
        return ok({ content: [{ type: "text", text: md }] });
      }
      return err(-32601, `Tool not found: ${name}`);
    }
    return err(-32601, `Method not found: ${msg.method}`);
  }

  let useFraming = false;
  let buffer = Buffer.alloc(0);

  function send(res) {
    if (!res) return;
    const json = JSON.stringify(res);
    if (useFraming) {
      process.stdout.write(`Content-Length: ${Buffer.byteLength(json, "utf8")}\r\n\r\n${json}`);
    } else {
      process.stdout.write(`${json}\n`);
    }
  }

  process.stdin.on("data", (chunk) => {
    buffer = Buffer.concat([buffer, chunk]);
    while (buffer.length > 0) {
      const head = buffer.subarray(0, Math.min(buffer.length, 64)).toString("utf8");
      if (/^Content-Length:/i.test(head)) {
        useFraming = true;
        const sep = buffer.indexOf("\r\n\r\n");
        if (sep === -1) return;
        const headerStr = buffer.subarray(0, sep).toString("utf8");
        const m = /Content-Length:\s*(\d+)/i.exec(headerStr);
        const len = m ? Number(m[1]) : 0;
        if (buffer.length < sep + 4 + len) return;
        const bodyStr = buffer.subarray(sep + 4, sep + 4 + len).toString("utf8");
        buffer = buffer.subarray(sep + 4 + len);
        try {
          send(handleRpc(JSON.parse(bodyStr)));
        } catch {
          // ignore malformed frame
        }
      } else {
        const nl = buffer.indexOf(10);
        if (nl === -1) return;
        const line = buffer.subarray(0, nl).toString("utf8").trim();
        buffer = buffer.subarray(nl + 1);
        if (!line) continue;
        try {
          send(handleRpc(JSON.parse(line)));
        } catch {
          // ignore malformed line
        }
      }
    }
  });
}

const args = process.argv.slice(2);
if (args[0] === "init") {
  runInit(args.slice(1));
  process.exit(0);
}
if (args[0] === "mcp" || args.includes("--mcp")) {
  runStdioMcp();
} else {
  const scanArgs = args[0] === "scan" ? args.slice(1) : args;
  let format = "text";
  let failOn = null;
  let useDiff = false;
  let diffBase = "main";
  const ignoredRules = new Set();
  const targets = [];

  for (let i = 0; i < scanArgs.length; i++) {
    const a = scanArgs[i];
    if (a === "-h" || a === "--help") {
      printHelp();
      process.exit(0);
    } else if (a === "-v" || a === "--version") {
      console.log(PKG_VERSION);
      process.exit(0);
    } else if (a === "--json") {
      format = "json";
    } else if (a === "--summary") {
      format = "summary";
    } else if (a === "--markdown" || a === "--md") {
      format = "markdown";
    } else if (a === "--prompt") {
      format = "prompt";
    } else if (a === "--ignore-rule" && scanArgs[i + 1]) {
      for (const r of scanArgs[++i].split(",")) {
        const clean = r.trim().toLowerCase();
        if (clean) ignoredRules.add(clean);
      }
    } else if (a === "--fail-on" && scanArgs[i + 1]) {
      failOn = scanArgs[++i].toUpperCase();
    } else if (a === "--diff") {
      useDiff = true;
      if (scanArgs[i + 1] && !scanArgs[i + 1].startsWith("-")) diffBase = scanArgs[++i];
    } else if (!a.startsWith("-")) {
      targets.push(a);
    }
  }

  const cwd = process.cwd();
  const files = [];
  if (useDiff) {
    files.push(...diffFiles(diffBase, cwd));
  } else {
    const roots = targets.length ? targets.map((t) => resolve(cwd, t)) : [cwd];
    for (const r of roots) walk(r, files);
  }

  const overview = detectProjectOverview(cwd, files);
  const findings = scanDiskFiles(files, cwd, ignoredRules);
  const counts = { HIGH: 0, MEDIUM: 0, LOW: 0 };
  for (const f of findings) counts[f.severity]++;

  if (format === "json") {
    console.log(
      JSON.stringify(
        {
          filesScanned: files.length,
          stack: overview.stack,
          inventory: {
            primitives: overview.primitives,
            routes: overview.routes,
            components: overview.components,
            stylesheets: overview.stylesheets,
          },
          counts,
          findings,
        },
        null,
        2,
      ),
    );
  } else if (format === "summary") {
    console.log(`UI Polish project summary\n\n${formatOverviewMarkdown(overview, files.length)}\n- **Static scan:** ${findings.length} issues (${counts.HIGH} high, ${counts.MEDIUM} medium, ${counts.LOW} low)`);
  } else if (format === "prompt") {
    const header = `Use ${MCP_HTTP_URL} if connected (call \`polish\`), or read https://uipolish.com/skill.md, and run a complete single-run UI & UX Polish pass across this project while preserving our brand and design system (polish shared primitives first, then every route, modal, form, and table end-to-end without stopping early).`;
    const overviewBlock = `Project inventory:\n${formatOverviewMarkdown(overview, files.length)}`;
    if (findings.length === 0) {
      console.log(
        `${header}\n\n${overviewBlock}\n\n(Static scan across ${files.length} UI files found 0 deterministic rule violations; perform the full visual hierarchy, UX control/flow, concentric-geometry, CLS, motion, accessibility, and adversarial stress-test sweep.)`,
      );
    } else {
      console.log(
        [
          header,
          "",
          overviewBlock,
          "",
          `Fix these ${findings.length} static craft findings first, then complete the full two-pass UI & UX Polish sweep across shared primitives and every view:`,
          ...findings.map((f) => `- [${f.severity}] ${f.file}:${f.line} (${f.rule}): ${f.fix} [found: ${f.match}]`),
        ].join("\n"),
      );
    }
  } else if (format === "markdown") {
    if (findings.length === 0) {
      console.log(
        `### UI Polish scan\n\nScanned **${files.length}** file${files.length === 1 ? "" : "s"} — no static craft defects found.`,
      );
    } else {
      console.log(
        [
          "### UI Polish scan",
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
          `_Fix automatically with your coding agent: \`npx skills add cortez/uipolish\` or connect \`${MCP_HTTP_URL}\`._`,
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
      console.log(`\nOne-command agent setup: npx github:cortez/uipolish init`);
      console.log(`Install skill:           npx skills add cortez/uipolish`);
      console.log(`Remote MCP server:       ${MCP_HTTP_URL}`);
    }
  }

  if (failOn && SEVERITY_ORDER[failOn] !== undefined) {
    const threshold = SEVERITY_ORDER[failOn];
    if (findings.some((f) => SEVERITY_ORDER[f.severity] <= threshold)) {
      process.exit(1);
    }
  }
}
