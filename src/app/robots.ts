import type { MetadataRoute } from "next";
import { site } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: "/api/" },
      ...Object.values(site.crawlerPolicy).map(({ allowed, userAgents }) => ({
        userAgent: [...userAgents],
        ...(allowed ? { allow: "/" } : { disallow: "/" }),
        disallow: "/api/",
      })),
    ],
    sitemap: new URL("/sitemap.xml", site.url).toString(),
  };
}
