import type { Metadata } from "next";
import { HomeSpread } from "@/components/home-spread";
import { PolishAgent } from "@/spec/polish-agent";
import { JsonLd, homeLd } from "@/lib/seo/json-ld";
import { SITE_DESCRIPTION, SITE_TITLE, pageMetadata } from "@/lib/seo/site";
import styles from "./home.module.css";

export const metadata: Metadata = pageMetadata({
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  path: "/",
  absoluteTitle: true,
});

export default function Home() {
  return (
    <div className={styles.page}>
      <JsonLd nodes={homeLd()} />
      <a className={styles.skip} href="#content">
        Skip to content
      </a>
      <PolishAgent>
        <HomeSpread />
      </PolishAgent>
    </div>
  );
}
