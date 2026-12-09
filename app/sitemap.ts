import type { MetadataRoute } from "next";

const SITE_URL = "https://www.campussuccess.in";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_URL}/apply`, changeFrequency: "monthly", priority: 0.7 },
  ];
}
