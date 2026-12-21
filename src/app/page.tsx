import type { Metadata } from "next";
import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";
import { ConnectCommand } from "@/components/connect-command";
import { Mark } from "@/components/marks";
import { PolishStage } from "@/components/polish-stage";
import { JsonLd, homeLd } from "@/lib/seo/json-ld";
import { GITHUB_URL, SITE_DESCRIPTION, SITE_TITLE, pageMetadata } from "@/lib/seo/site";
import { formatCompactCount, getWeeklyMcpCalls } from "@/lib/stats";
import { ButtonLink } from "@/ui/button/button-link";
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

  return (
    <div className={site.home}>
      <JsonLd nodes={homeLd()} />

      <PolishStage>
        <header id="connect" className={site.homeHero}>
          <div className={site.homeTop}>
            <BrandMark />
            {weeklyCalls ? (
              <p className={site.meta}>{formatCompactCount(weeklyCalls)} MCP calls / wk</p>
            ) : null}
          </div>

          <div className={site.homeBody}>
            <h1 className={site.homeTitle}>
              Polish any frontend from your coding agent without touching your brand.
            </h1>

            <div className={site.actions}>
              <ConnectCommand />
              <ButtonLink href="/docs/polish" as={Link}>
                Docs
              </ButtonLink>
              <ButtonLink
                href={GITHUB_URL}
                target="_blank"
                rel="noopener"
                aria-label="UI Polish on GitHub"
              >
                <Mark name="github" size={16} />
              </ButtonLink>
            </div>
          </div>
        </header>
      </PolishStage>
    </div>
  );
}
