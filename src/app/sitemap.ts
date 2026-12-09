import type { MetadataRoute } from "next";
import { CONTENT_UPDATED, abs } from "@/lib/seo/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: [string, number][] = [
    ["/", 1],
    ["/docs/polish", 0.9],
  ];
  return pages.map(([path, priority]) => ({
    url: abs(path),
    lastModified: CONTENT_UPDATED,
    changeFrequency: "weekly" as const,
    priority,
  }));
}
