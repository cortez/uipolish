import type { Metadata } from "next";
import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";
import { ConnectCommand } from "@/components/connect-command";
import { PolishStage } from "@/components/polish-stage";
import { JsonLd, homeLd } from "@/lib/seo/json-ld";
import { GITHUB_URL, SITE_DESCRIPTION, SITE_TITLE, pageMetadata } from "@/lib/seo/site";
import site from "./site.module.css";

export const revalidate = 3600;

export const metadata: Metadata = pageMetadata({
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  path: "/",
  absoluteTitle: true,
});

export default function Home() {
  return (
    <div className={site.home}>
      <JsonLd nodes={homeLd()} />

      <header id="connect" className={site.splitTop}>
        <div className={site.splitBrand}>
          <BrandMark />
        </div>
        <div className={site.splitIntro}>
          <h1 className={site.homeDesc}>
            Polish any frontend from your coding agent without touching your brand.
          </h1>
          <nav className={site.inlineLinks} aria-label="Links">
            <ConnectCommand />
            <Link href="/docs/polish" className={site.textLink}>
              Docs
            </Link>
            <a href={GITHUB_URL} target="_blank" rel="noopener" className={site.textLink}>
              GitHub
            </a>
          </nav>
        </div>
      </header>

      <PolishStage />
    </div>
  );
}
