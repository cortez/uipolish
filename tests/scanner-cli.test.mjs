import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { auditCode } from "../src/lib/scanner.mjs";

const CLI = path.resolve("bin/uipolish.mjs");

test("40-rule scanner catches geometry, motion, UX, and accessibility defects with zero false positives", () => {
  const sample = [
    '<html className="scroll-smooth">',
    "<style>",
    "body { user-select: none; }",
    ".card:hover { transition: transform 200ms ease-in; transform: translateY(-4px); }",
    "</style>",
    '<div className="backdrop-blur-3xl">',
    '  <div className="border-l-4 border-blue-500 p-4">Order #12</div>',
    '  <button type="button" className="aria-selected:font-semibold">Let’s go!</button>',
    '  <dialog open><dialog open><p>Nested</p></dialog></dialog>',
    "  <p>Lorem ipsum dolor sit amet</p>",
    '  <div role="button" onClick={toggle}>Menu</div>',
    "  <form onSubmit={save}>",
    '    <input placeholder="Email" onPaste={(e) => e.preventDefault()} />',
    "    <button onClick={addTag}>Add tag</button>",
    '    <button onClick={close} className="px-4 py-1.5"><CloseIcon /></button>',
    '    <a href="#" onClick={open}>More</a>',
    '    <a href="/item"><button type="button">Delete</button></a>',
    '    <div className="flex items-center h-9 px-3 rounded-lg">',
    '      <input aria-label="Search" className="flex-1" />',
    '      <kbd className="h-6 px-1.5 rounded">⌘K</kbd>',
    "    </div>",
    "  </form>",
    "</div>",
    "</html>",
  ].join("\n");

  const rules = new Set(auditCode(sample).map((f) => f.rule));
  for (const expected of [
    "no-body-user-select-none",
    "no-hover-only-transition",
    "no-ease-in-ui",
    "no-ungated-hover-transform",
    "no-colored-accent-stripe",
    "no-font-weight-shift",
    "no-vague-button-label",
    "no-nested-modal",
    "no-blocked-paste",
    "no-unlabeled-input",
    "no-fake-button-missing-keyboard",
    "no-non-square-icon-button",
    "no-placeholder-lorem-copy",
    "no-heavy-backdrop-blur",
    "no-scroll-smooth-unreduced",
    "no-form-button-missing-type",
    "no-icon-button-missing-label",
    "no-hash-button-link",
    "no-nested-interactive",
    "no-lopsided-3-sided-inset",
  ]) {
    assert.ok(rules.has(expected), `expected rule ${expected} in [${[...rules].join(", ")}]`);
  }

  // Inline uipolish-ignore, Radix <Dialog><DialogContent>, blockquote left border, Svelte {id}, Vue v-bind, and SFC <script> blocks produce zero false positives
  const suppressed = [
    "<script>",
    "function helper() { const cfg = { transition: 'all' }; return cfg; }",
    "</script>",
    "// uipolish-ignore no-100vh",
    "<style>.hero { min-height: 100vh; }</style>",
    '<html className="scroll-smooth motion-reduce:scroll-auto">',
    '<blockquote className="border-l-4 border-blue-500 pl-4">Quote</blockquote>',
    "<Dialog><DialogContent><p>Single modal</p></DialogContent></Dialog>",
    '<div className="backdrop-blur-md flex items-center h-9 px-3 pe-1.5 rounded-xl">',
    '  <label><input type="email" /></label>',
    "  <input {id} />",
    '  <input v-bind="fieldProps" />',
    '  <kbd className="h-6 rounded-md">⌘K</kbd>',
    "</div>",
    '<form onSubmit={save}><button>Save changes</button><button type="button" onClick={cancel} aria-label="Close" className="size-9"><CloseIcon /></button></form>',
    "</html>",
  ].join("\n");
  assert.deepEqual(auditCode(suppressed), []);

  // Vue @click and Svelte on:click on <div>/<form><button> are detected cleanly
  const vueSvelteDirty = '<form><div @click="open">Open</div><button on:click={add}>Add</button></form>';
  const vsRules = new Set(auditCode(vueSvelteDirty).map((f) => f.rule));
  assert.ok(vsRules.has("no-clickable-div"));
  assert.ok(vsRules.has("no-form-button-missing-type"));
});

test("uipolish CLI scans own src/ cleanly with zero findings and detects stack + inventory", () => {
  const out = execFileSync(process.execPath, [CLI, "src", "--json"], { encoding: "utf8" });
  const parsed = JSON.parse(out);
  assert.ok(parsed.filesScanned >= 10);
  assert.ok(parsed.stack.includes("Next.js"));
  assert.ok(parsed.inventory.primitives.length >= 2);
  assert.ok(parsed.inventory.routes.length >= 2);
  assert.deepEqual(parsed.findings, []);

  const summary = execFileSync(process.execPath, [CLI, "src", "--summary"], { encoding: "utf8" });
  assert.match(summary, /Detected stack:.*Next\.js/);
  assert.match(summary, /Shared primitives \(polish first\):/);
});

test("uipolish init configures .mcp.json and local skill files without overwriting existing servers", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "uipolish-init-"));
  try {
    writeFileSync(
      path.join(dir, ".mcp.json"),
      JSON.stringify({ mcpServers: { existing: { url: "https://example.com/mcp" } } }, null, 2),
    );
    mkdirSync(path.join(dir, ".cursor"));

    const out = execFileSync(process.execPath, [CLI, "init"], { cwd: dir, encoding: "utf8" });
    assert.match(out, /UI Polish initialized/);

    const mcp = JSON.parse(readFileSync(path.join(dir, ".mcp.json"), "utf8"));
    assert.equal(mcp.mcpServers.existing.url, "https://example.com/mcp");
    assert.equal(mcp.mcpServers.uipolish.url, "https://uipolish.com/mcp");

    const cursorMcp = JSON.parse(readFileSync(path.join(dir, ".cursor", "mcp.json"), "utf8"));
    assert.equal(cursorMcp.mcpServers.uipolish.url, "https://uipolish.com/mcp");

    assert.ok(existsSync(path.join(dir, ".agents", "skills", "uipolish", "SKILL.md")));
    assert.ok(existsSync(path.join(dir, ".cursor", "skills", "uipolish", "SKILL.md")));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("uipolish --prompt outputs a pasteable single-run agent prompt with inventory and findings", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "uipolish-prompt-"));
  try {
    writeFileSync(path.join(dir, "Card.tsx"), '<div onClick={open} className="h-screen">Open</div>\n');
    const out = execFileSync(process.execPath, [CLI, dir, "--prompt"], { encoding: "utf8" });
    assert.match(out, /https:\/\/uipolish\.com\/mcp/);
    assert.match(out, /Project inventory:/);
    assert.match(out, /no-clickable-div/);
    assert.match(out, /no-100vh/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("uipolish mcp runs offline stdio JSON-RPC 2.0 server", async () => {
  const child = spawn(process.execPath, [CLI, "mcp"], { stdio: ["pipe", "pipe", "pipe"] });
  const lines = [];
  let buf = "";

  const nextLine = () =>
    new Promise((resolve) => {
      if (lines.length) return resolve(lines.shift());
      const onData = (chunk) => {
        buf += chunk.toString("utf8");
        let idx;
        while ((idx = buf.indexOf("\n")) !== -1) {
          const line = buf.slice(0, idx).trim();
          buf = buf.slice(idx + 1);
          if (line) lines.push(JSON.parse(line));
        }
        if (lines.length) {
          child.stdout.off("data", onData);
          resolve(lines.shift());
        }
      };
      child.stdout.on("data", onData);
    });

  try {
    child.stdin.write(JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: {} }) + "\n");
    const initRes = await nextLine();
    assert.equal(initRes.result.serverInfo.name, "uipolish");
    assert.equal(initRes.result.serverInfo.version, "1.3.0");

    child.stdin.write(
      JSON.stringify({
        jsonrpc: "2.0",
        id: 2,
        method: "tools/call",
        params: { name: "scan_project", arguments: { paths: ["src"] } },
      }) + "\n",
    );
    const scanRes = await nextLine();
    assert.match(scanRes.result.content[0].text, /0 static craft defects found/);
  } finally {
    child.kill();
  }
});
