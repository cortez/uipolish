import type { Metadata } from "next";
import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";
import { ConnectCommand } from "@/components/connect-command";
import { Mark } from "@/components/marks";
import { JsonLd, homeLd } from "@/lib/seo/json-ld";
import { GITHUB_URL, SITE_DESCRIPTION, SITE_TITLE, pageMetadata } from "@/lib/seo/site";
import { formatCompactCount, getWeeklyMcpCalls } from "@/lib/stats";
import { ButtonLink } from "@/ui/button/button-link";
import prose from "./docs/polish/prose.module.css";

export const revalidate = 3600;

export const metadata: Metadata = pageMetadata({
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  path: "/",
  absoluteTitle: true,
});

export default async function Home() {
  const weeklyCalls = await getWeeklyMcpCalls();

  return (
    <div className={prose.home}>
      <JsonLd nodes={homeLd()} />
      <header id="connect" className={prose.homeHero}>
        <BrandMark />
        <h1 className={prose.statement}>
          Polish any frontend from your coding agent without touching your brand.
        </h1>
        <div className={prose.homeActions}>
          <ConnectCommand />
          <ButtonLink href="/docs/polish" as={Link} variant="secondary">
            Docs
          </ButtonLink>
          <ButtonLink href={GITHUB_URL} target="_blank" rel="noopener" variant="secondary" aria-label="UI Polish on GitHub">
            <Mark name="github" size={16} />
          </ButtonLink>
        </div>
        {weeklyCalls ? (
          <p className={prose.homeMeta}>{formatCompactCount(weeklyCalls)} MCP calls this week</p>
        ) : null}
      </header>
    </div>
  );
}
