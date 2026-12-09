import type { Metadata } from "next";
import Link from "next/link";
import { CopyPage } from "@/components/copy-page";
import { Logo } from "@/components/logo";
import { Mark } from "@/components/marks";
import { inline } from "@/lib/markdown";
import { POLISH_STEPS } from "@/lib/polish";
import { JsonLd, docsLd } from "@/lib/seo/json-ld";
import { CONTENT_UPDATED, GITHUB_URL, pageMetadata } from "@/lib/seo/site";
import { ButtonLink } from "@/ui/button/button-link";
import { ThemeToggle } from "@/ui/theme-toggle/theme-toggle";
import home from "../../home.module.css";
import prose from "./prose.module.css";

export const metadata: Metadata = pageMetadata({
  title: "Polish pass",
  description:
    "The 12 checks UI Polish runs from your coding agent: inventory, consolidating primitives, spacing, typography, color, states, accessibility, motion, responsive, copy, consistency, and report.",
  path: "/docs/polish",
  type: "article",
});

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
    <div className={prose.shell}>
      <JsonLd nodes={ld} />
      <a className={home.skip} href="#content">
        Skip to content
      </a>
      <main id="content" tabIndex={-1} className={prose.col}>
        <div className={prose.top}>
          <Link href="/" className={prose.homeLink} aria-label="UI Polish home">
            <Logo height={20} className={home.logo} />
          </Link>
          <div className={home.tools}>
            <ButtonLink href={GITHUB_URL} target="_blank" rel="noopener" variant="ghost" size="sm" aria-label="UI Polish on GitHub">
              <Mark name="github" size={15} />
            </ButtonLink>
            <ThemeToggle size="sm" />
          </div>
        </div>

        <header className={prose.intro}>
          <h1 className={prose.title}>Polish pass</h1>
          <p className={prose.lede}>
            Twelve ordered checks your coding agent runs via <code>polish</code>, keeping your design system intact.
          </p>
          <div className={prose.actions}>
            <CopyPage />
          </div>
        </header>

        <ol className={prose.steps}>
          {POLISH_STEPS.map((step) => (
            <li key={step.id} id={step.id} className={prose.step}>
              <div className={prose.stepHead}>
                <h2 className={prose.stepTitle}>
                  <a href={`#${step.id}`}>{step.title}</a>
                </h2>
                {step.rules.length > 0 && (
                  <div className={prose.rules}>
                    {step.rules.map((rule) => (
                      <a key={rule} href={`/api/rules/${rule}`} className={prose.rule}>
                        {rule[0].toUpperCase() + rule.slice(1)}
                      </a>
                    ))}
                  </div>
                )}
              </div>

              <p className={prose.summary}>{inline(step.summary)}</p>

              <div className={prose.groups}>
                <div className={prose.group}>
                  <span className={prose.label}>Check</span>
                  <ul className={prose.list}>
                    {step.checks.map((item, idx) => (
                      <li key={idx}>{inline(item)}</li>
                    ))}
                  </ul>
                </div>

                <div className={prose.group}>
                  <span className={prose.label}>Fix</span>
                  <ul className={prose.list}>
                    {step.fixes.map((item, idx) => (
                      <li key={idx}>{inline(item)}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </li>
          ))}
        </ol>

        <footer className={prose.footer}>
          <nav className={home.endpoints} aria-label="Agent files">
            <Link href="/" className={home.endpoint}>
              Home
            </Link>
            <a href="/skill.md" className={home.endpoint}>
              skill.md
            </a>
            <a href="/llms.txt" className={home.endpoint}>
              llms.txt
            </a>
            <a href="/openapi.json" className={home.endpoint}>
              openapi.json
            </a>
          </nav>
        </footer>
      </main>
    </div>
  );
}
