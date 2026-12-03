import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/salon";
import { BLOG_POSTS } from "@/lib/seo/blog";
import { SEO_SERVICES } from "@/lib/seo/services";

// /sitemap.xml — every public page, so search engines find and index all of them.
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const page = (path: string, priority: number, changeFrequency: "weekly" | "monthly" = "monthly"): MetadataRoute.Sitemap[number] => ({
    url: `${SITE_URL}${path}`,
    lastModified: now,
    changeFrequency,
    priority,
  });

  return [
    page("/", 1, "weekly"),
    page("/services", 0.9, "weekly"),
    page("/ladies-salon-in-baner", 0.9),
    page("/mens-salon-in-baner", 0.9),
    ...SEO_SERVICES.map((service) => page(`/services/${service.slug}`, 0.8)),
    page("/offers", 0.8, "weekly"),
    page("/about", 0.7),
    page("/contact", 0.7),
    page("/faq", 0.6),
    page("/areas-we-serve", 0.6),
    page("/blog", 0.6, "weekly"),
    ...BLOG_POSTS.map((post) => ({
      url: `${SITE_URL}/blog/${post.slug}`,
      lastModified: new Date(post.updated ?? post.published),
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
  ];
}
