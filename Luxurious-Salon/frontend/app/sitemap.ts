import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/salon";

// /sitemap.xml — tells search engines which pages exist.
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${SITE_URL}/`, changeFrequency: "monthly", priority: 1 }];
}
