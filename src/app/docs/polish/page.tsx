import type { Metadata } from "next";
import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";
import { CopyPage } from "@/components/copy-page";
import { inline } from "@/lib/markdown";
import { POLISH_STEPS } from "@/lib/polish";
import { JsonLd, docsLd } from "@/lib/seo/json-ld";
import { CONTENT_UPDATED, GITHUB_URL, pageMetadata } from "@/lib/seo/site";
import site from "../../site.module.css";

export const dynamic = "force-static";

export const metadata: Metadata = pageMetadata({
  title: "Polish pass",
  description:
    "The 12 checks UI Polish runs from your coding agent via MCP or the uipolish skill: inventory, consolidating primitives, spacing, typography, color, states, accessibility, motion, responsive, copy, consistency, and report.",
  path: "/docs/polish",
  type: "article",
});

const RULE_TOPICS = [...new Set(POLISH_STEPS.flatMap((step) => step.rules))];

export default function PolishGuidePage() {
  const ld = docsLd({
    path: "/docs/polish",
    headline: "UI Polish pass",
    description: "Twelve ordered UI checks and fixes for coding agents.",
    dateModified: CONTENT_UPDATED,
    trail: [
      ["UI Polish", "/"],
      ["Polish pass", "/docs/polish"],
    ],
  });

  return (
    <article className={site.docs}>
      <JsonLd nodes={ld} />

      <div className={site.docsBrand}>
        <BrandMark />
      </div>

      <div className={site.docsContent}>
        <header className={site.splitIntro}>
          <h1 className={site.docHeading}>Polish pass</h1>
          <p className={site.lede}>
            Twelve ordered checks your coding agent runs via the <code>polish</code> MCP tool or{" "}
            <code>uipolish</code> skill, keeping your design system intact.
          </p>
          <nav className={site.inlineLinks} aria-label="Page actions">
            <CopyPage />
            <Link href="/" className={site.textLink}>
              Home
            </Link>
            <a href={GITHUB_URL} target="_blank" rel="noopener" className={site.textLink}>
              GitHub
            </a>
          </nav>
        </header>

        <ol className={site.steps}>
          {POLISH_STEPS.map((step) => (
            <li key={step.id} id={step.id} className={site.step}>
              <h2 className={site.stepHeading}>
                <a href={`#${step.id}`}>{step.title}</a>
              </h2>

              <p>{inline(step.summary)}</p>

              <div className={site.groups}>
                <div className={site.group}>
                  <span className={site.groupLabel}>Check</span>
                  <ul className={site.list}>
                    {step.checks.map((item, idx) => (
                      <li key={idx}>{inline(item)}</li>
                    ))}
                  </ul>
                </div>

                <div className={site.group}>
                  <span className={site.groupLabel}>Fix</span>
                  <ul className={site.list}>
                    {step.fixes.map((item, idx) => (
                      <li key={idx}>{inline(item)}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </li>
          ))}
        </ol>

        <section className={site.step} aria-labelledby="rules-heading">
          <h2 id="rules-heading" className={site.stepHeading}>
            Rule files
          </h2>
          <div className={site.inlineLinks}>
            {RULE_TOPICS.map((rule) => (
              <a key={rule} href={`/rules/${rule}.md`} className={site.textLink}>
                {rule[0].toUpperCase() + rule.slice(1)}
              </a>
            ))}
          </div>
        </section>

        <footer className={site.docsFooter}>
          <nav className={site.inlineLinks} aria-label="Agent files">
            <a href="/skill.md" className={site.textLink}>
              skill.md
            </a>
            <a href="/llms.txt" className={site.textLink}>
              llms.txt
            </a>
            <a href="/openapi.json" className={site.textLink}>
              openapi.json
            </a>
            <a href={GITHUB_URL} target="_blank" rel="noopener" className={site.textLink}>
              GitHub
            </a>
            <a
              href="https://glama.ai/mcp/connectors/com.uipolish/mcp"
              target="_blank"
              rel="noopener"
              className={site.textLink}
            >
              Glama
            </a>
          </nav>
        </footer>
      </div>
    </article>
  );
}
