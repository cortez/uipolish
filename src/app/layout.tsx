import type { Metadata, Viewport } from "next";
import { Google_Sans_Flex } from "next/font/google";
import { AUTHOR, OG_IMAGE, SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, siteUrl } from "@/lib/seo/site";
import "../../foundation/tokens.css";
import "./globals.css";
import site from "./site.module.css";

const googleSansFlex = Google_Sans_Flex({
  subsets: ["latin"],
  variable: "--font-google-sans-flex",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: SITE_TITLE, template: `%s · ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [AUTHOR],
  creator: AUTHOR.name,
  publisher: SITE_NAME,
  category: "technology",
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-snippet": -1, "max-image-preview": "large", "max-video-preview": -1 },
  },
  formatDetection: { telephone: false, address: false, email: false },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_US",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [OG_IMAGE],
  },
  twitter: { card: "summary_large_image", title: SITE_TITLE, description: SITE_DESCRIPTION, images: [OG_IMAGE] },
};

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f7f7" },
    { media: "(prefers-color-scheme: dark)", color: "#0d0d0d" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={googleSansFlex.variable}>
      <head>
        <link rel="alternate" type="text/plain" href="/llms.txt" title="UI Polish for language models" />
        <link rel="alternate" type="text/plain" href="/llms-full.txt" title="UI Polish full reference for language models" />
        <link rel="alternate" type="text/markdown" href="/skill.md" title="UI Polish agent skill" />
        <link rel="service-desc" type="application/openapi+json" href="/openapi.json" title="UI Polish OpenAPI specification" />
      </head>
      <body>
        <div className={site.shell}>
          <a className={site.skip} href="#content">
            Skip to content
          </a>
          <main id="content" tabIndex={-1} className={site.main}>
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
