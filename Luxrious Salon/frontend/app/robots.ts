import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/salon";

// /robots.txt — lets search engines index the website but not the admin panel or API.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api"] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
