import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { after, before, describe, test } from "node:test";
import { startServer } from "./server.mjs";

// What agents and visitors rely on: Markdown on the same URLs, Markdown 404s,
// the REST API with JSON errors, its OpenAPI description, llms.txt guidance,
// structured data, brand-neutral positioning, single-hop redirects, and MCP tools.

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

  test(".md suffixes, polish guide and rules file are brand-neutral and leak no --ui- tokens", async () => {
    for (const [path, heading] of [
      ["/docs/polish.md", "# UI Polish pass"],
      ["/rules/motion.md", "# Motion & microinteractions"],
      ["/index.md", "# UI Polish"],
      ["/rules.md", "# UI Polish"],
      ["/skill.md", "# UI Polish"],
    ]) {
      const res = await get(path);
      assert.equal(res.status, 200, path);
      assert.match(res.headers.get("content-type"), /^text\/markdown/, path);
      const body = await res.text();
      assert.ok(body.includes(heading), path);
      assert.doesNotMatch(body, /--ui-/, `${path} should not leak internal --ui-* tokens`);
    }
  });

  test("docs polish page offers to copy itself as Markdown", async () => {
    assert.match(await (await get("/docs/polish", html)).text(), /Copy page/);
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

  test("an unknown browser page redirects cleanly to / without looping", async () => {
    const res = await get("/__no-such-page-probe", html, { redirect: "manual" });
    assert.ok(res.status === 307 || res.status === 308, `expected redirect, got ${res.status}`);
    const loc = new URL(res.headers.get("location"), server.url);
    assert.equal(loc.pathname, "/");
    const home = await get(loc.pathname, html, { redirect: "manual" });
    assert.equal(home.status, 200);
  });
});

describe("REST API", () => {
  const errorShape = (body, code) => {
    assert.equal(body.error.code, code);
    for (const key of ["message", "hint", "docs"]) assert.equal(typeof body.error[key], "string", key);
  };

  test("errors are JSON with a code, message and hint", async () => {
    const cases = [
      ["/api/rules/no-such-topic", 404, "topic_not_found"],
      ["/api/components", 404, "not_found"],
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

    const post = await get("/api/rules", {}, { method: "POST" });
    assert.equal(post.status, 405);
    errorShape(await post.json(), "method_not_allowed");
  });

  test("serves rules, polish pass and checklist with CDN caching", async () => {
    const listRes = await get("/api/rules");
    const cc = listRes.headers.get("cache-control") ?? "";
    assert.ok(/s-maxage=86400/.test(cc) || (/\bpublic\b/.test(cc) && listRes.headers.has("x-vercel-cache")), cc);
    const { topics } = await listRes.json();
    assert.ok(topics.some((t) => t.topic === "motion"));
    assert.ok(topics.some((t) => t.topic === "polish"));
    assert.ok(topics.some((t) => t.topic === "checklist"));
    assert.ok(!topics.some((t) => t.topic === "tokens"));
    const polish = await (await get("/api/rules/polish")).json();
    assert.equal(polish.format, "markdown");
    assert.match(polish.content, /^# UI Polish pass/m);
    const motion = await (await get("/api/rules/motion")).json();
    assert.equal(motion.format, "markdown");
    assert.doesNotMatch(motion.content, /--ui-/);
    const review = await (await get("/api/rules/polish?mode=review&framework=next&focus=motion&includeRules=true")).json();
    assert.match(review.content, /^# UI Polish review/m);
    assert.match(review.content, /\| Severity \| Location \| Before \| After \| Why \|/);
    assert.match(review.content, /Stack note \(Next\.js\)/);
    assert.match(review.content, /## Bundled craft rules \(motion, details\)/);
    assert.doesNotMatch(review.content, /--ui-/);
  });
});

describe("OpenAPI", () => {
  test("is OpenAPI 3.1 with unique operations and only rules endpoints", async () => {
    const res = await get("/openapi.json");
    assert.equal(res.status, 200);
    const spec = await res.json();
    assert.equal(spec.openapi, "3.1.0");
    assert.equal(spec.paths["/api/screens"], undefined);
    assert.equal(spec.paths["/api/components"], undefined);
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
      const concrete = path.replace("{topic}", "motion");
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
    assert.match(text, /^Last updated: 2026-12-25$/m);
    assert.match(text, /MIT-licensed/i);
    assert.doesNotMatch(text, /for AI products/i);
    assert.doesNotMatch(text, /list_screens|get_screen|list_components|get_component|\/api\/screens|\/api\/components/i);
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

  test("Organization JSON-LD includes author and GitHub, and every @id resolves inside each page graph", async () => {
    const collectRefs = (val, refs = []) => {
      if (Array.isArray(val)) {
        for (const item of val) collectRefs(item, refs);
      } else if (val && typeof val === "object") {
        if (Object.keys(val).length === 1 && typeof val["@id"] === "string") {
          refs.push(val["@id"]);
        } else {
          for (const [k, v] of Object.entries(val)) {
            if (k !== "@id") collectRefs(v, refs);
          }
        }
      }
      return refs;
    };

    for (const path of ["/", "/docs/polish"]) {
      const page = await (await get(path, html)).text();
      const graphs = [...page.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) =>
        JSON.parse(m[1]),
      );
      const nodes = graphs.flatMap((g) => g["@graph"] ?? [g]);
      const definedIds = new Set(nodes.map((n) => n["@id"]).filter(Boolean));
      for (const refId of collectRefs(nodes)) {
        assert.ok(definedIds.has(refId), `${path} JSON-LD has dangling @id reference: ${refId}`);
      }

      const org = nodes.find((n) => n["@type"] === "Organization");
      assert.equal(org.founder.name, "Joseph Cortez");
      assert.ok(org.sameAs.includes("https://github.com/cortez/uipolish"));

      const sw = nodes.find((n) => n["@type"] === "SoftwareApplication");
      assert.ok(sw && Array.isArray(sw.featureList) && sw.featureList.length >= 5, `${path} SoftwareApplication.featureList`);
      assert.equal(sw.downloadUrl, "https://github.com/cortez/uipolish");

      if (path === "/docs/polish") {
        const article = nodes.find((n) => n["@type"] === "TechArticle");
        assert.ok(article.datePublished && article.dateModified);
        assert.equal(article.articleSection.length, 12);
        assert.ok(article.speakable);
      }
    }
  });

  test("SERP meta descriptions fit under 160 chars and expose Markdown alternates, Link headers, and AI robots rules", async () => {
    for (const [path, expectedMd] of [
      ["/", "/index.md"],
      ["/docs/polish", "/docs/polish.md"],
    ]) {
      const res = await get(path, html);
      assert.equal(res.status, 200, path);
      const linkHeader = res.headers.get("link") ?? "";
      assert.match(linkHeader, /<\/llms\.txt>;\s*rel="alternate"/);
      assert.match(linkHeader, /<\/skill\.md>;\s*rel="alternate"/);
      assert.match(linkHeader, /<\/openapi\.json>;\s*rel="service-desc"/);
      assert.match(linkHeader, /<\/\.well-known\/mcp\.json>;\s*rel="describedby"/);

      const page = await res.text();
      const desc =
        /<meta name="description" content="([^"]+)"/i.exec(page)?.[1] ??
        /<meta content="([^"]+)" name="description"/i.exec(page)?.[1] ??
        "";
      assert.ok(desc.length >= 100 && desc.length <= 160, `${path} description length is ${desc.length}: "${desc}"`);
      assert.match(page, /name="twitter:image:alt"/, `${path} twitter:image:alt`);
      assert.match(page, new RegExp(`rel="alternate"[^>]*type="text/markdown"[^>]*href="[^"]*${expectedMd}"`), path);
      assert.match(page, /rel="service-desc"[^>]*href="\/openapi\.json"/, path);
      if (path === "/docs/polish") {
        assert.match(page, /property="article:modified_time" content="2026-12-25"/);
      }

      const mdRes = await get(expectedMd);
      assert.equal(mdRes.status, 200, expectedMd);
      const expectedCanonical = path === "/" ? "https://uipolish.com/" : `https://uipolish.com${path}`;
      assert.match(mdRes.headers.get("link") ?? "", new RegExp(`<${expectedCanonical}>;\\s*rel="canonical"`));
    }

    const robots = await (await get("/robots.txt")).text();
    for (const bot of ["OAI-SearchBot", "Claude-SearchBot", "PerplexityBot", "GoogleOther", "Meta-ExternalFetcher", "ExaBot"]) {
      assert.ok(robots.includes(`User-Agent: ${bot}`), `robots.txt missing ${bot}`);
    }
    assert.match(robots, /Sitemap:\s*https:\/\/uipolish\.com\/sitemap\.xml/i);
  });

  test("the homepage serves its content as HTML, with one h1 and GitHub link", async () => {
    const page = await (await get("/", html)).text();
    assert.equal(page.match(/<h1\b/g)?.length, 1);
    const text = page.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
    assert.ok(text.length > 80);
    assert.match(text, /Polish any frontend from your coding agent/);
    assert.match(page, /href="https:\/\/github\.com\/cortez\/uipolish"/);
    assert.doesNotMatch(page, /Made by/);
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
    assert.match(page, /href="\/docs\/polish"/);
    assert.match(page, /href="\/skill\.md"/);
    assert.match(page, /href="\/llms\.txt"/);
  });

  test("OpenAPI info and MCP server metadata stay plain without old positioning", async () => {
    const spec = await (await get("/openapi.json")).json();
    assert.equal(spec.info.license?.identifier, "MIT");
    assert.doesNotMatch(spec.info.summary, /for AI products|^Free\b|Free, MIT-licensed|No account, no key|\b(now|still) free\b/i);
    assert.doesNotMatch(spec.info.description, /for AI products|Free, MIT-licensed|No account|no key|\b(now|still) free\b/i);
    const mcpInfo = await (await get("/mcp")).json();
    assert.equal(mcpInfo.serverInfo.version, "1.3.0");
    assert.match(mcpInfo.message, /Polish any frontend from your coding agent/);
    assert.doesNotMatch(mcpInfo.message, /for AI products|Free, MIT-licensed|No account|no key|\b(now|still) free\b/i);
    assert.equal(mcpInfo.tools[0].name, "polish");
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

  test("server.json is 1.3.0 with the new plain description", () => {
    const serverMeta = JSON.parse(readFileSync(new URL("../server.json", import.meta.url), "utf8"));
    assert.equal(serverMeta.$schema, "https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json");
    assert.equal(serverMeta.name, "com.uipolish/mcp");
    assert.equal(serverMeta.title, "UI Polish");
    assert.equal(serverMeta.version, "1.3.0");
    assert.equal(serverMeta.description, "Polish any frontend from your coding agent.");
    assert.equal(serverMeta.websiteUrl, "https://uipolish.com");
    assert.equal(serverMeta.repository?.url, "https://github.com/cortez/uipolish");
    assert.deepEqual(serverMeta.remotes, [{ type: "streamable-http", url: "https://uipolish.com/mcp" }]);
    assert.ok(serverMeta.description.length <= 100, `description is ${serverMeta.description.length} chars`);
  });

  test("well-known agent-skills and MCP discovery endpoints answer with valid digests", async () => {
    for (const indexPath of ["/.well-known/agent-skills/index.json", "/.well-known/skills/index.json"]) {
      const res = await get(indexPath);
      assert.equal(res.status, 200, indexPath);
      assert.match(res.headers.get("content-type") ?? "", /^application\/json/);
      const index = await res.json();
      assert.equal(index.$schema, "https://schemas.agentskills.io/discovery/0.2.0/schema.json");
      assert.equal(index.skills.length, 1);
      const entry = index.skills[0];
      assert.equal(entry.name, "uipolish");
      assert.equal(entry.type, "skill-md");

      const skillRes = await get(entry.url);
      assert.equal(skillRes.status, 200);
      const skillBody = await skillRes.text();
      assert.match(skillBody, /^---\nname: uipolish\n/);
      assert.doesNotMatch(skillBody, /--ui-/);
      const actualDigest = `sha256:${createHash("sha256").update(skillBody, "utf8").digest("hex")}`;
      assert.equal(entry.digest, actualDigest);
    }

    const mcpCardRes = await get("/.well-known/mcp.json");
    assert.equal(mcpCardRes.status, 200);
    const mcpCard = await mcpCardRes.json();
    assert.equal(mcpCard.name, "com.uipolish/mcp");
    assert.equal(mcpCard.version, "1.3.0");
    assert.equal(mcpCard.remotes[0].url, "https://uipolish.com/mcp");
  });
});

describe("MCP", () => {
  test("tools/list exposes polish, get_rules, and audit_code", async () => {
    const res = await rpc("tools/list", {});
    const names = res.result.tools.map((t) => t.name);
    assert.deepEqual(names, ["polish", "get_rules", "audit_code"]);
  });

  test("initialize leads with polish and reports 1.3.0", async () => {
    const res = await rpc("initialize", { protocolVersion: "2024-11-05", clientInfo: { name: "test" } });
    assert.equal(res.result.serverInfo.version, "1.3.0");
    assert.match(res.result.instructions, /Call polish to run/i);
    assert.doesNotMatch(res.result.instructions, /for AI products|list_screens|get_screen|list_components|get_component/i);
  });

  test("polish default output has all 12 brand-neutral sweep steps and excludes AI-specific checks", async () => {
    const res = await rpc("tools/call", { name: "polish", arguments: {} });
    assert.equal(res.result.isError, undefined);
    const out = res.result.content[0].text;
    assert.match(out, /^# UI Polish pass/m);
    for (const step of [
      "### 1. Inventory",
      "### 2. Consolidate UI primitives",
      "### 3. Layout, spacing and alignment",
      "### 4. Typography",
      "### 5. Color, contrast and theming",
      "### 6. States",
      "### 7. Focus, keyboard and accessibility",
      "### 8. Motion",
      "### 9. Responsive and touch",
      "### 10. Copy and microcopy",
      "### 11. Consistency and cleanup",
      "### 12. Report",
    ]) {
      assert.ok(out.includes(step), `missing step: ${step}`);
    }
    assert.match(out, /get_rules\("foundations"\)/);
    assert.match(out, /get_rules\("surfaces"\)/);
    assert.match(out, /get_rules\("typography"\)/);
    assert.match(out, /get_rules\("motion"\)/);
    assert.match(out, /get_rules\("details"\)/);
    assert.match(out, /Zero-Broken-Motion Contract/);
    assert.match(out, /Mandatory two-pass review gate/);
    assert.match(out, /innerRadius = max\(0px, outerRadius - inset\)/);
    assert.match(out, /Preserve the project's design system/i);
    assert.match(out, /Final report format/);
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
    assert.match(out, /### 4\. Typography/);
    assert.match(out, /### 8\. Motion/);
    assert.doesNotMatch(out, /### 1\. Inventory/);
    assert.doesNotMatch(out, /AI interface checks/i);
  });

  test("removed component and screen tools return method not found", async () => {
    for (const name of ["list_screens", "get_screen", "list_components", "get_component"]) {
      const res = await rpc("tools/call", { name, arguments: {} });
      assert.equal(res.error.code, -32601, name);
    }
  });

  test("every get_rules topic is brand-neutral with zero --ui- token leakage", async () => {
    for (const topic of ["foundations", "spacing", "typography", "surfaces", "states", "accessibility", "motion", "copy", "antipatterns", "details", "checklist"]) {
      const res = await rpc("tools/call", { name: "get_rules", arguments: { topic } });
      assert.equal(res.result.isError, undefined, topic);
      const out = res.result.content[0].text;
      assert.ok(out.length > 500, topic);
      assert.doesNotMatch(out, /--ui-/, `${topic} leaked --ui-* token`);
    }
  });

  test("polish supports read-only review mode and get_rules batches multiple topics", async () => {
    const review = await rpc("tools/call", {
      name: "polish",
      arguments: { mode: "review", framework: "astro", scope: "checkout" },
    });
    assert.equal(review.result.isError, undefined);
    const reviewOut = review.result.content[0].text;
    assert.match(reviewOut, /^# UI Polish review/m);
    assert.match(reviewOut, /Stack note \(Astro\)/);
    assert.match(reviewOut, /\| Severity \| Location \| Before \| After \| Why \|/);
    assert.doesNotMatch(reviewOut, /--ui-/);

    const batched = await rpc("tools/call", {
      name: "get_rules",
      arguments: { topics: ["typography", "motion"] },
    });
    assert.equal(batched.result.isError, undefined);
    const batchedOut = batched.result.content[0].text;
    assert.match(batchedOut, /# Typography/);
    assert.match(batchedOut, /# Motion & microinteractions/);
    assert.doesNotMatch(batchedOut, /--ui-/);
  });

  test("audit_code detects craft, geometry, and CLS defects, rejects shell substitutions, and passes clean code", async () => {
    const dirty = [
      ".hero { min-height: 100vh; width: 100vw; padding: 13px; border-radius: 11px; transition: all 0.3s ease; z-index: 9999; }",
      ".card { border-radius: 16px; padding: 8px; } .card-inner { border-radius: 16px; }",
      '<div className="rounded-xl p-3">',
      '  <div className="rounded-xl bg-white hover:border-2 hover:font-bold">',
      '    <textarea className="w-full rounded-lg p-2" />',
      '    <div onClick={save}><img src="/a.png" /><button>OK</button></div>',
      "  </div>",
      "</div>",
    ].join("\n");
    const res = await rpc("tools/call", {
      name: "audit_code",
      arguments: { code: dirty, filename: "Hero.tsx" },
    });
    assert.equal(res.result.isError, undefined);
    const out = res.result.content[0].text;
    assert.match(out, /# UI Polish audit: `Hero\.tsx`/);
    assert.match(out, /no-100vh/);
    assert.match(out, /no-100vw/);
    assert.match(out, /no-off-scale-spacing/);
    assert.match(out, /no-off-scale-radius/);
    assert.match(out, /no-pinched-nested-radius/);
    assert.match(out, /no-border-width-shift/);
    assert.match(out, /no-font-weight-shift/);
    assert.match(out, /no-uncontrolled-textarea-resize/);
    assert.match(out, /no-missing-img-dimensions/);
    assert.match(out, /no-transition-all/);
    assert.match(out, /no-clickable-div/);
    assert.match(out, /no-missing-img-alt/);
    assert.match(out, /no-vague-button-label/);
    assert.match(out, /no-z-index-sprawl/);
    assert.doesNotMatch(out, /--ui-/);

    const shellMisuse = await rpc("tools/call", {
      name: "audit_code",
      arguments: { code: "$(cat src/app/page.tsx)", filename: "src/app/page.tsx" },
    });
    assert.equal(shellMisuse.result.isError, true);
    assert.match(shellMisuse.result.content[0].text, /shell substitutions/);

    const pathMisuse = await rpc("tools/call", {
      name: "audit_code",
      arguments: { code: "src/app/page.tsx" },
    });
    assert.equal(pathMisuse.result.isError, true);
    assert.match(pathMisuse.result.content[0].text, /looks like a file path/);

    const clean = await rpc("tools/call", {
      name: "audit_code",
      arguments: {
        code: [
          ".btn { min-height: 100dvh; transition: opacity 160ms ease-out; }",
          '<div className="rounded-2xl p-2"><div className="rounded-lg"><textarea className="resize-none w-full" /><img src="/a.png" alt="" width={40} height={40} /></div></div>',
        ].join("\n"),
      },
    });
    assert.equal(clean.result.isError, undefined);
    assert.match(clean.result.content[0].text, /No deterministic craft defects detected/);

    const batchRes = await rpc("tools/call", {
      name: "audit_code",
      arguments: {
        files: [
          { filename: "A.tsx", code: '<div className="h-9 px-3"><kbd className="h-6">⌘K</kbd></div>' },
          { filename: "B.tsx", code: '<button onClick={close}><XIcon /></button>' },
        ],
      },
    });
    assert.equal(batchRes.result.isError, undefined);
    const batchOut = batchRes.result.content[0].text;
    assert.match(batchOut, /# UI Polish batch audit \(2 files\)/);
    assert.match(batchOut, /no-lopsided-3-sided-inset/);
    assert.match(batchOut, /no-icon-button-missing-label/);

    const bundledPass = await rpc("tools/call", {
      name: "polish",
      arguments: { focus: ["motion"] },
    });
    assert.equal(bundledPass.result.isError, undefined);
    assert.match(bundledPass.result.content[0].text, /## Bundled craft rules \(motion, details\)/);
    assert.doesNotMatch(bundledPass.result.content[0].text, /--ui-/);

    const outlineOnly = await rpc("tools/call", {
      name: "polish",
      arguments: { focus: ["motion"], includeRules: false },
    });
    assert.equal(outlineOnly.result.isError, undefined);
    assert.doesNotMatch(outlineOnly.result.content[0].text, /## Bundled craft rules/);
  });

  test("exposes MCP slash prompts and rule resources with zero external name or token leakage", async () => {
    const bannedNames =
      /\b(emil|kowalski|rauno|freiberg|jakub|krehel|koen|vaul|sonner|break-ui|fix-layout-shift|TextMorph|addy|osmani|gokhan|egri|gkurttech|gwevans|deslop-ui)\b/i;

    for (const path of ["/skill.md", "/rules.md", "/docs/polish.md", "/llms-full.txt"]) {
      const body = await (await get(path)).text();
      assert.doesNotMatch(body, bannedNames, `${path} should not mention external names or internal component identifiers`);
      assert.doesNotMatch(body, /--ui-/, `${path} should not leak --ui-* tokens`);
    }

    const prompts = await rpc("prompts/list", {});
    assert.deepEqual(
      prompts.result.prompts.map((p) => p.name),
      [
        "polish",
        "review",
        "polish-ai-app",
        "polish-diff",
        "review-diff",
        "polish-component",
        "polish-motion",
        "stress-test",
      ],
    );
    const gotPrompt = await rpc("prompts/get", { name: "review", arguments: { scope: "nav" } });
    assert.match(gotPrompt.result.messages[0].content.text, /^# UI Polish review/m);
    assert.match(gotPrompt.result.messages[0].content.text, /## Bundled craft rules/);
    const diffPrompt = await rpc("prompts/get", { name: "review-diff", arguments: { base: "main" } });
    assert.match(diffPrompt.result.messages[0].content.text, /git diff --name-only main\.\.\.HEAD/);
    assert.match(diffPrompt.result.messages[0].content.text, /# UI Polish review/);
    const compPrompt = await rpc("prompts/get", { name: "polish-component", arguments: { component: "Tabs.tsx" } });
    assert.match(compPrompt.result.messages[0].content.text, /component: Tabs\.tsx/);
    const motionPrompt = await rpc("prompts/get", { name: "polish-motion", arguments: { scope: "sidebar" } });
    assert.match(motionPrompt.result.messages[0].content.text, /### 8\. Motion/);
    const stressPrompt = await rpc("prompts/get", { name: "stress-test", arguments: { scope: "/members" } });
    assert.match(stressPrompt.result.messages[0].content.text, /Adversarial stress-test matrix/);
    assert.doesNotMatch(stressPrompt.result.messages[0].content.text, bannedNames);

    const resources = await rpc("resources/list", {});
    assert.ok(resources.result.resources.some((r) => r.uri === "uipolish://rules/motion"));
    const readRes = await rpc("resources/read", { uri: "uipolish://rules/motion" });
    assert.match(readRes.result.contents[0].text, /^# Motion & microinteractions/m);
    assert.doesNotMatch(readRes.result.contents[0].text, /--ui-/);
    assert.doesNotMatch(readRes.result.contents[0].text, bannedNames);
  });
});
