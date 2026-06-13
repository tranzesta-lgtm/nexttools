import type { MetadataRoute } from "next";
import { TOOLS, SITE_URL } from "@/lib/tools";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: SITE_URL,
      changeFrequency: "weekly",
      priority: 1,
    },
    ...TOOLS.map((t) => ({
      url: `${SITE_URL}/${t.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}
