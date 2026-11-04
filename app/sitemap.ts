import type { MetadataRoute } from "next";

import { absoluteUrl } from "@/lib/site";
import { getWebsiteProjects } from "@/lib/website-projects";

export const revalidate = 3600; // Revalidate every hour (ISR)

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/") },
    { url: absoluteUrl("/services") },
    { url: absoluteUrl("/services/residential") },
    { url: absoluteUrl("/services/commercial") },
    { url: absoluteUrl("/services/architectural") },
    { url: absoluteUrl("/projects") },
    { url: absoluteUrl("/about") },
    { url: absoluteUrl("/how-we-work") },
    { url: absoluteUrl("/contact") },
    { url: absoluteUrl("/privacy") },
  ];

  try {
    const projects = await getWebsiteProjects({
      includeDrafts: false,
    });

    const projectRoutes: MetadataRoute.Sitemap = projects
      .filter((project) => project.slug && project.isPublished)
      .map((project) => ({
        url: absoluteUrl(`/projects/${encodeURIComponent(project.slug)}`),
      }));

    return [...staticRoutes, ...projectRoutes];
  } catch (error) {
    console.error("Sitemap generation failed:", error);
    return staticRoutes;
  }
}
