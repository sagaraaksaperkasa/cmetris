import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { portfolioProjects } from "@/data/portfolio";

export default function sitemap(): MetadataRoute.Sitemap {
  return site.routes.map((route) => ({
    url: new URL(route, site.url).toString(),
    ...(route === "/"
      ? {
          images: portfolioProjects.map((project) =>
            new URL(project.image.src, site.url).toString(),
          ),
        }
      : {}),
  }));
}
