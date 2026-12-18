import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { test } from "node:test";

// The skill folder is built from foundation/, and the README lists the same
// opinions: neither can drift from the source.

test("skills/uipolish matches foundation/", () => {
  execFileSync(process.execPath, ["scripts/build-skill.mjs", "--check"], { stdio: "pipe" });
});

test("the README lists every opinion, in order", () => {
  const titles = readFileSync("foundation/opinions.md", "utf8")
    .split("\n")
    .map((l) => /^- \*\*(.+?)\*\*/.exec(l)?.[1])
    .filter(Boolean);
  assert.equal(titles.length, 10);
  const readme = readFileSync("README.md", "utf8");
  titles.forEach((t, i) => assert.ok(readme.includes(`${i + 1}. ${t}`), t));
});

test("the skill has a name, a description and links that resolve", () => {
  const skill = readFileSync("skills/uipolish/SKILL.md", "utf8");
  assert.match(skill, /^---\nname: uipolish\ndescription: ".+"\n---\n/);
  for (const [, href] of skill.matchAll(/\]\((references\/[^)]+)\)/g)) {
    readFileSync(`skills/uipolish/${href}`);
  }
});

test("distribution manifests stay consistent on uipolish naming and paths", () => {
  const mcp = JSON.parse(readFileSync(".mcp.json", "utf8"));
  assert.equal(mcp.mcpServers.uipolish.url, "https://uipolish.com/mcp");

  const claudePlugin = JSON.parse(readFileSync(".claude-plugin/plugin.json", "utf8"));
  assert.equal(claudePlugin.name, "uipolish");
  assert.equal(claudePlugin.version, "1.1.0");
  readFileSync("skills/uipolish/SKILL.md");

  const marketplace = JSON.parse(readFileSync(".claude-plugin/marketplace.json", "utf8"));
  assert.equal(marketplace.name, "uipolish");
  assert.equal(marketplace.plugins[0].name, "uipolish");
  assert.deepEqual(marketplace.plugins[0].skills, ["./skills/uipolish"]);

  const geminiExt = JSON.parse(readFileSync("gemini-extension.json", "utf8"));
  assert.equal(geminiExt.name, "uipolish");
  assert.deepEqual(geminiExt.skills, ["skills/uipolish"]);
  assert.equal(geminiExt.mcpServers.uipolish.httpUrl, "https://uipolish.com/mcp");
});
