import type { Metadata } from "next";
import Link from "next/link";
import { ConnectCommand } from "@/components/connect-command";
import { JsonLd, homeLd } from "@/lib/seo/json-ld";
import { GITHUB_URL, SITE_DESCRIPTION, SITE_TITLE, pageMetadata } from "@/lib/seo/site";
import { formatCompactCount, getWeeklyMcpCalls } from "@/lib/stats";
import site from "./site.module.css";

export const revalidate = 3600;

export const metadata: Metadata = pageMetadata({
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  path: "/",
  absoluteTitle: true,
});

export default async function Home() {
  const weeklyCalls = await getWeeklyMcpCalls();
  const mcpCallsLabel = weeklyCalls ? `${formatCompactCount(weeklyCalls)} MCP calls past week` : undefined;

  return (
    <div className={site.home}>
      <JsonLd nodes={homeLd()} />

      <header id="connect" className={site.homeHero}>
        <h1 className={site.homeTitle}>
          Polish any frontend from your coding agent without touching your brand.
        </h1>

        <ConnectCommand mcpCallsLabel={mcpCallsLabel} />

        <nav className={site.homeLinks} aria-label="Links">
          <Link href="/docs/polish" className={site.footerLink}>
            Docs
          </Link>
          <a href={GITHUB_URL} target="_blank" rel="noopener" className={site.footerLink}>
            GitHub
          </a>
        </nav>
      </header>
    </div>
  );
}
