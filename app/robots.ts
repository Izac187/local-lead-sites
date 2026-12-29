import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/config";

export default function robots(): MetadataRoute.Robots {
  const base = `https://${siteConfig.domain}`;
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/_next/", "/report"],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
