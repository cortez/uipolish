import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { after, before, describe, test } from "node:test";
import { startServer } from "./server.mjs";

// What agents and visitors rely on: Markdown on the same URLs, Markdown 404s,
// the REST API with JSON errors, its OpenAPI description, llms.txt guidance,
// structured data, new positioning copy, single-hop redirects, and MCP tools.

let server;
const get = (path, headers = {}, init = {}) => fetch(server.url + path, { headers, redirect: "follow", ...init });
const md = { accept: "text/markdown" };
const html = { accept: "text/html,application/xhtml+xml,*/*;q=0.8" };

const rpc = async (method, params, headers = {}) => {
  const res = await fetch(server.url + "/mcp", {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  });
  return res.json();
};

before(async () => {
  server = await startServer();
});
after(async () => {
  await server.stop();
});

describe("Markdown content negotiation", () => {
  test("the homepage answers Markdown to Accept: text/markdown", async () => {
    const res = await get("/", md);
    assert.equal(res.status, 200);
    assert.match(res.headers.get("content-type"), /^text\/markdown/);
    assert.match(res.headers.get("vary") ?? "", /\bAccept\b/i);
    const body = await res.text();
    assert.match(body, /^# UI Polish/m);
    assert.match(body, /## When to use UI Polish/);
    assert.match(body, /## Polish pass/);
  });

  test("the homepage still answers HTML to a browser", async () => {
    const res = await get("/", html);
    assert.equal(res.status, 200);
    assert.match(res.headers.get("content-type"), /^text\/html/);
  });

  test(".md suffixes, polish guide and rules file", async () => {
    for (const [path, heading] of [
      ["/docs/polish.md", "# UI Polish pass"],
      ["/docs/button.md", "# Button"],
      ["/index.md", "# UI Polish"],
      ["/rules.md", "# UI Polish"],
      ["/skill.md", "# UI Polish"],
    ]) {
      const res = await get(path);
      assert.equal(res.status, 200, path);
      assert.match(res.headers.get("content-type"), /^text\/markdown/, path);
      assert.ok((await res.text()).includes(heading), path);
    }
  });

  test("docs pages offer to copy themselves as Markdown", async () => {
    for (const path of ["/docs/polish", "/docs/button", "/docs/dialog"]) {
      assert.match(await (await get(path, html)).text(), /Copy page/, path);
    }
  });

  test("an unknown page is a 404 with a Markdown body that points somewhere useful", async () => {
    const res = await get("/__no-such-page-probe", md);
    assert.equal(res.status, 404);
    assert.match(res.headers.get("content-type"), /^text\/markdown/);
    const body = await res.text();
    assert.ok(body.length >= 20);
    assert.match(body, /llms\.txt/);
    assert.match(body, /sitemap\.xml/);
  });

  test("an unknown page is still an HTML 404 for a browser", async () => {
    const res = await get("/__no-such-page-probe", html);
    assert.equal(res.status, 404);
    assert.match(res.headers.get("content-type"), /^text\/html/);
  });
});

describe("REST API", () => {
  const errorShape = (body, code) => {
    assert.equal(body.error.code, code);
    for (const key of ["message", "hint", "docs"]) assert.equal(typeof body.error[key], "string", key);
  };

  test("lists components", async () => {
    const res = await get("/api/components");
    assert.equal(res.status, 200);
    assert.match(res.headers.get("content-type"), /application\/json/);
    const { components } = await res.json();
    assert.ok(components.length > 10);
    assert.ok(components.every((c) => c.name && c.title && c.version && c.type === "component"));
  });

  test("returns a component with its files, dependencies first", async () => {
    const res = await get("/api/components/button");
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.name, "button");
    assert.ok(body.guide.length > 100);
    assert.ok(body.files.some((f) => f.path === "button/button.tsx"));
    assert.equal(body.files.at(-1).component, "button");
  });

  test("AI interface components are served with no key, with their packages", async () => {
    const { components } = await (await get("/api/components")).json();
    const kit = components.find((c) => c.kit === "agent");
    const res = await get(`/api/components/${kit.name}`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.ok(body.files.length > 0);
    assert.ok(Array.isArray(body.packages));
  });

  test("errors are JSON with a code, message and hint", async () => {
    const cases = [
      ["/api/components/no-such-thing", 404, "component_not_found"],
      ["/api/components/button?stack=vue", 400, "unsupported_stack"],
      ["/api/rules/no-such-topic", 404, "topic_not_found"],
      ["/api/screens", 404, "not_found"],
      ["/api/no/such/endpoint", 404, "not_found"],
    ];
    for (const [path, status, code] of cases) {
      const res = await get(path);
      assert.equal(res.status, status, path);
      assert.match(res.headers.get("content-type"), /application\/json/, path);
      errorShape(await res.json(), code);
    }
    const stats = await get("/api/stats");
    assert.equal(stats.status, 404);
    errorShape(await stats.json(), "not_found");

    const post = await get("/api/components", {}, { method: "POST" });
    assert.equal(post.status, 405);
    errorShape(await post.json(), "method_not_allowed");
  });

  test("serves a component's CSS for Tailwind on request", async () => {
    const plain = await (await get("/api/components/button")).json();
    const tw = await (await get("/api/components/button?tailwind=true")).json();
    const css = (body) => body.files.filter((f) => f.path.endsWith(".module.css"));
    assert.ok(css(plain).every((f) => !f.content.includes("@layer")));
    assert.ok(css(tw).length > 0 && css(tw).every((f) => f.content.startsWith("@layer theme, base, components, utilities;")));
    assert.match(tw.install, /api\/rules\/tailwind/);
    const bad = await get("/api/components/button?tailwind=yes");
    assert.equal(bad.status, 400);
    errorShape(await bad.json(), "invalid_parameter");
  });

  test("serves rules, polish pass and tokens with CDN caching", async () => {
    const listRes = await get("/api/rules");
    assert.match(listRes.headers.get("cache-control") ?? "", /s-maxage=86400/);
    const { topics } = await listRes.json();
    assert.ok(topics.some((t) => t.topic === "motion"));
    assert.ok(topics.some((t) => t.topic === "polish"));
    const polish = await (await get("/api/rules/polish")).json();
    assert.equal(polish.format, "markdown");
    assert.match(polish.content, /^# UI Polish pass/m);
    const motion = await (await get("/api/rules/motion")).json();
    assert.equal(motion.format, "markdown");
    const tokens = await (await get("/api/rules/tokens")).json();
    assert.equal(tokens.format, "css");
    assert.match(tokens.content, /--ui-/);
    const tailwind = await (await get("/api/rules/tailwind")).json();
    assert.match(tailwind.content, /@theme inline/);
    assert.ok(topics.some((t) => t.topic === "tailwind"));
  });
});

describe("OpenAPI", () => {
  test("is OpenAPI 3.1 with unique operations and no screen endpoints", async () => {
    const res = await get("/openapi.json");
    assert.equal(res.status, 200);
    const spec = await res.json();
    assert.equal(spec.openapi, "3.1.0");
    assert.equal(spec.paths["/api/screens"], undefined);
    const ops = Object.entries(spec.paths).flatMap(([path, item]) => Object.entries(item).map(([method, op]) => ({ path, method, op })));
    const ids = ops.map((o) => o.op.operationId);
    assert.equal(new Set(ids).size, ids.length);
    for (const { path, op } of ops) {
      assert.ok(op.operationId && op.summary && op.description, path);
      assert.ok(op.responses["200"].content["application/json"].schema, path);
      for (const p of op.parameters ?? []) assert.ok(p.schema?.type && p.description, `${path} ${p.name}`);
    }
    assert.ok(spec.components.schemas.ApiError);
  });

  test("every documented path answers", async () => {
    const spec = await (await get("/openapi.json")).json();
    for (const path of Object.keys(spec.paths)) {
      const concrete = path.replace("{name}", "button").replace("{topic}", "motion");
      assert.equal((await get(concrete)).status, 200, concrete);
    }
  });
});

describe("Agent guidance and structured data", () => {
  test("llms.txt exposes the polish pass and avoids old positioning", async () => {
    const text = await (await get("/llms.txt")).text();
    assert.match(text, /## When to use UI Polish/);
    assert.match(text, /## How to call it/);
    assert.match(text, /## Polish pass/);
    assert.match(text, /\/docs\/polish/);
    assert.match(text, /openapi\.json/);
    assert.match(text, /^Last updated: 2026-12-05$/m);
    assert.match(text, /MIT-licensed/i);
    assert.doesNotMatch(text, /for AI products/i);
    assert.doesNotMatch(text, /list_screens|get_screen|\/api\/screens/i);
    assert.doesNotMatch(text, /\b(now|still) free\b/i);
    assert.doesNotMatch(text, /No account, no key\.?/i);
    assert.doesNotMatch(text, /Free, MIT-licensed/i);
  });

  test("the polish doc page renders in HTML and Markdown", async () => {
    const page = await get("/docs/polish", html);
    assert.equal(page.status, 200);
    const body = await page.text();
    assert.match(body, /<h1[^>]*>Polish pass<\/h1>/);
    assert.match(body, /Inventory/);
    const markdown = await get("/docs/polish", md);
    assert.equal(markdown.status, 200);
    assert.match(markdown.headers.get("content-type"), /^text\/markdown/);
    assert.match(await markdown.text(), /^# UI Polish pass/m);
  });

  test("Organization JSON-LD includes author and GitHub", async () => {
    const page = await (await get("/", html)).text();
    const graphs = [...page.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
    const nodes = graphs.flatMap((g) => g["@graph"] ?? [g]);
    const org = nodes.find((n) => n["@type"] === "Organization");
    assert.equal(org.founder.name, "Joseph Cortez");
    assert.ok(org.sameAs.includes("https://github.com/cortez/uipolish"));
  });

  test("the homepage serves its content as HTML, with one h1 and footer note", async () => {
    const page = await (await get("/", html)).text();
    assert.equal(page.match(/<h1\b/g)?.length, 1);
    const text = page.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
    assert.ok(text.length > 100);
    assert.match(text, /Polish any frontend from your coding agent\./);
    assert.match(page, /Made by[\s\S]*Joseph Cortez/);
    assert.match(page, /href="https:\/\/cortez\.io"/);
    assert.match(page, /href="https:\/\/github\.com\/cortez\/uipolish"/);
    assert.doesNotMatch(page, />Support</);
  });
});

describe("Site copy and redirects", () => {
  test("homepage title, meta and hero match new positioning", async () => {
    const page = await (await get("/", html)).text();
    const h1 = /<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(page)?.[1] ?? "";
    const title = /<title>([\s\S]*?)<\/title>/i.exec(page)?.[1] ?? "";
    const hero = /<header\b[^>]*>(?:(?!<\/header>)[\s\S])*?<h1\b[\s\S]*?<\/header>/i.exec(page)?.[0] ?? "";
    const heroText = hero.replace(/<[^>]+>/g, " ");
    assert.ok(hero.length > 0, "homepage hero header found");
    assert.doesNotMatch(h1, /\bfree\b/i);
    assert.doesNotMatch(heroText, /\bfree\b/i);
    assert.doesNotMatch(title, /\bfree\b/i);
    assert.doesNotMatch(title, /for AI products/i);
    assert.doesNotMatch(page, /for AI products/i);
    assert.match(page, /property="og:title"[^>]*Polish any frontend from your coding agent/);
    assert.match(page, /property="og:image:alt"[^>]*Polish any frontend from your coding agent/);
    assert.doesNotMatch(page, /No account, no key\.?/i);
    assert.doesNotMatch(page, /Free, MIT-licensed/i);
    const visibleText = page.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " ");
    const freeHits = visibleText.match(/(?<!-)\bfree\b/gi) ?? [];
    assert.ok(freeHits.length <= 1, `expected at most 1 occurrence of "free" on home page, found ${freeHits.length}`);
    assert.doesNotMatch(visibleText, /Is it free\?/);
    assert.doesNotMatch(visibleText, /\b(now|still) free\b/i);
    assert.match(visibleText, /AI interfaces/);
  });

  test("OpenAPI info and MCP server metadata stay plain without old positioning", async () => {
    const spec = await (await get("/openapi.json")).json();
    assert.equal(spec.info.license?.identifier, "MIT");
    assert.doesNotMatch(spec.info.summary, /for AI products|^Free\b|Free, MIT-licensed|No account, no key|\b(now|still) free\b/i);
    assert.doesNotMatch(spec.info.description, /for AI products|Free, MIT-licensed|No account|no key|\b(now|still) free\b/i);
    const mcpInfo = await (await get("/mcp")).json();
    assert.equal(mcpInfo.serverInfo.version, "1.1.0");
    assert.match(mcpInfo.message, /Polish any frontend from your coding agent/);
    assert.doesNotMatch(mcpInfo.message, /for AI products|Free, MIT-licensed|No account|no key|\b(now|still) free\b/i);
    assert.equal(mcpInfo.tools[0].name, "polish");
  });

  test("removed routes and ?purchased variants 308 to / in one hop", async () => {
    for (const path of [
      "/screens",
      "/screens/inbox",
      "/screens/copper",
      "/screens.md",
      "/example",
      "/pro",
      "/pro/inbox",
      "/pro/copper",
      "/pro.md",
      "/pricing",
      "/thanks",
      "/contact",
      "/docs/plan-approval",
      "/docs/file-changes",
      "/?purchased=1",
      "/screens?purchased=1",
      "/screens/copper?purchased=1",
      "/screens.md?purchased=1",
      "/example?purchased=1",
      "/pro?purchased=1",
      "/pro/inbox?purchased=1",
      "/pro.md?purchased=1",
      "/pricing?purchased=1",
    ]) {
      const res = await get(path, html, { redirect: "manual" });
      assert.equal(res.status, 308, path);
      const loc = new URL(res.headers.get("location"), server.url);
      assert.equal(loc.pathname, "/", path);
      assert.equal(loc.search, "", `${path} should redirect to a clean / in one hop`);
    }

    // Markdown Accept header on removed paths also 308s to / in one hop.
    for (const path of ["/screens", "/pro", "/screens.md", "/pro.md"]) {
      const res = await get(path, md, { redirect: "manual" });
      assert.equal(res.status, 308, `${path} (markdown)`);
      const loc = new URL(res.headers.get("location"), server.url);
      assert.equal(loc.pathname, "/", `${path} (markdown)`);
    }

    const withOtherQuery = await get("/screens?purchased=1&ref=docs", html, { redirect: "manual" });
    assert.equal(withOtherQuery.status, 308);
    const withOtherLoc = new URL(withOtherQuery.headers.get("location"), server.url);
    assert.equal(withOtherLoc.pathname, "/");
    assert.equal(withOtherLoc.search, "?ref=docs");

    const onDoc = await get("/docs/button?purchased=1", html, { redirect: "manual" });
    assert.equal(onDoc.status, 308);
    const onDocLoc = new URL(onDoc.headers.get("location"), server.url);
    assert.equal(onDocLoc.pathname, "/docs/button");
    assert.equal(onDocLoc.search, "");
  });

  test("OG image is served in-repo as a 1200x630 PNG", async () => {
    const page = await (await get("/", html)).text();
    assert.doesNotMatch(page, /rstr\.in/);
    assert.match(page, /property="og:image"[^>]*\/opengraph-image/);
    assert.match(page, /name="twitter:image"[^>]*\/opengraph-image/);

    const img = await get("/opengraph-image");
    assert.equal(img.status, 200);
    assert.match(img.headers.get("content-type") ?? "", /^image\/png/);
    const buf = Buffer.from(await img.arrayBuffer());
    assert.equal(buf.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
    assert.equal(buf.readUInt32BE(16), 1200);
    assert.equal(buf.readUInt32BE(20), 630);
  });

  test("server.json is 1.1.0 with the new plain description", () => {
    const serverMeta = JSON.parse(readFileSync(new URL("../server.json", import.meta.url), "utf8"));
    assert.equal(serverMeta.$schema, "https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json");
    assert.equal(serverMeta.name, "com.uipolish/mcp");
    assert.equal(serverMeta.title, "UI Polish");
    assert.equal(serverMeta.version, "1.1.0");
    assert.equal(serverMeta.description, "Polish any frontend from your coding agent.");
    assert.equal(serverMeta.websiteUrl, "https://uipolish.com");
    assert.equal(serverMeta.repository?.url, "https://github.com/cortez/uipolish");
    assert.deepEqual(serverMeta.remotes, [{ type: "streamable-http", url: "https://uipolish.com/mcp" }]);
    assert.ok(serverMeta.description.length <= 100, `description is ${serverMeta.description.length} chars`);
  });

  test("a retired docs path explains the move in Markdown", async () => {
    const res = await get("/docs/plan-approval.md");
    assert.equal(res.status, 200);
    assert.match(res.headers.get("content-type"), /^text\/markdown/);
    const body = await res.text();
    assert.match(body, /has moved/i);
    assert.match(body, /MIT-licensed/i);
    assert.doesNotMatch(body, /No account|no key|\b(now|still) free\b/i);
  });
});

describe("MCP", () => {
  test("tools/list puts polish first and removes screen tools", async () => {
    const res = await rpc("tools/list", {});
    const names = res.result.tools.map((t) => t.name);
    assert.deepEqual(names, ["polish", "get_rules", "list_components", "get_component"]);
  });

  test("initialize leads with polish and reports 1.1.0", async () => {
    const res = await rpc("initialize", { protocolVersion: "2024-11-05", clientInfo: { name: "test" } });
    assert.equal(res.result.serverInfo.version, "1.1.0");
    assert.match(res.result.instructions, /Call polish to run/i);
    assert.doesNotMatch(res.result.instructions, /for AI products|list_screens|get_screen/i);
  });

  test("polish default output has all 11 generic steps and excludes AI-specific checks", async () => {
    const res = await rpc("tools/call", { name: "polish", arguments: {} });
    assert.equal(res.result.isError, undefined);
    const out = res.result.content[0].text;
    assert.match(out, /^# UI Polish pass/m);
    for (const step of [
      "### 1. Inventory",
      "### 2. Layout, spacing and alignment",
      "### 3. Typography",
      "### 4. Color, contrast and theming",
      "### 5. States",
      "### 6. Focus, keyboard and accessibility",
      "### 7. Motion",
      "### 8. Responsive and touch",
      "### 9. Copy and microcopy",
      "### 10. Consistency and cleanup",
      "### 11. Report",
    ]) {
      assert.ok(out.includes(step), `missing step: ${step}`);
    }
    assert.match(out, /get_rules\("foundations"\)/);
    assert.match(out, /get_rules\("typography"\)/);
    assert.match(out, /get_rules\("motion"\)/);
    assert.match(out, /Do not force-install UI Polish components/i);
    assert.match(out, /Final report format/);
    // AI-specific checks must NOT appear unless surface === "ai-app".
    assert.doesNotMatch(out, /AI interface checks/i);
    assert.doesNotMatch(out, /tool steps|human-in-the-loop|regenerate/i);
  });

  test("polish with surface=ai-app includes AI-specific checks", async () => {
    const res = await rpc("tools/call", {
      name: "polish",
      arguments: { surface: "ai-app", framework: "next", scope: "chat workspace" },
    });
    assert.equal(res.result.isError, undefined);
    const out = res.result.content[0].text;
    assert.match(out, /\*\*Scope:\*\* chat workspace/);
    assert.match(out, /\*\*Framework:\*\* next/);
    assert.match(out, /\*\*Surface:\*\* ai-app/);
    assert.match(out, /## AI interface checks/);
    assert.match(out, /Streaming & layout stability/);
    assert.match(out, /Agent states & tool steps/);
    assert.match(out, /Approvals & human-in-the-loop/);
    assert.match(out, /Stop, retry & regenerate/);
  });

  test("polish supports paths, non-React framework and focus filtering without AI checks", async () => {
    const res = await rpc("tools/call", {
      name: "polish",
      arguments: {
        framework: "vue",
        surface: "marketing",
        paths: ["src/pages/index.vue"],
        focus: ["typography", "motion"],
      },
    });
    const out = res.result.content[0].text;
    assert.match(out, /`src\/pages\/index\.vue`/);
    assert.match(out, /Stack note \(Vue\)/);
    assert.match(out, /Surface focus \(marketing\)/);
    assert.match(out, /### 3\. Typography/);
    assert.match(out, /### 7\. Motion/);
    assert.doesNotMatch(out, /### 1\. Inventory/);
    assert.doesNotMatch(out, /AI interface checks/i);
  });

  test("removed screen tools return method not found", async () => {
    for (const name of ["list_screens", "get_screen"]) {
      const res = await rpc("tools/call", { name, arguments: {} });
      assert.equal(res.error.code, -32601, name);
    }
  });

  test("get_component answers over JSON-RPC", async () => {
    const body = await rpc("tools/call", { name: "get_component", arguments: { name: "button" } });
    assert.match(body.result.content[0].text, /^# Button v/);
  });

  test("get_component takes tailwind, and get_rules has the Tailwind setup", async () => {
    const call = async (name, args) => (await rpc("tools/call", { name, arguments: args })).result.content[0].text;
    assert.match(await call("get_component", { name: "button", tailwind: true }), /@layer components \{/);
    assert.doesNotMatch(await call("get_component", { name: "button" }), /@layer components \{/);
    assert.match(await call("get_rules", { topic: "tailwind" }), /^# Tailwind CSS/);
  });

  test("list_components lists components and tags AI interfaces", async () => {
    const res = await rpc("tools/call", { name: "list_components", arguments: {} });
    const list = res.result.content[0].text;
    assert.match(list, /^- /);
    assert.match(list, /- model-picker \(AI interfaces\), v/);
    assert.match(list, /- button, v/);
  });
});
