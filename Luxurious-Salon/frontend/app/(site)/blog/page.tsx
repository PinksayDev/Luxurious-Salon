import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CtaBand, PageHero } from "@/components/seo/Seo";
import { BLOG_POSTS } from "@/lib/seo/blog";

export const metadata: Metadata = {
  title: "Beauty Blog | Hair, Skin & Grooming Tips from Our Baner Salon",
  description:
    "Hair, skin, bridal and grooming advice from the team at Luxurious Looks Salon, Baner, Pune — keratin, facials, hair colour, waxing and more.",
  alternates: { canonical: "/blog" },
  openGraph: { url: "/blog" },
};

const dateFormat = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric" });

export default function BlogPage() {
  return (
    <main id="main">
      <PageHero
        eyebrow="Beauty Journal"
        title="Hair, Skin & Grooming Tips"
        lead="Honest advice from our stylists and therapists in Baner — so you can choose the right treatment and care for it at home."
        crumbs={[{ name: "Blog", path: "/blog" }]}
      />
      <section className="section seo-section">
        <div className="container">
          <ul className="blog-grid">
            {BLOG_POSTS.map((post) => (
              <li key={post.slug} className="blog-card">
                <Link href={`/blog/${post.slug}`} className="blog-card-media" tabIndex={-1} aria-hidden="true">
                  <Image {...post.image} sizes="(max-width: 640px) 100vw, (max-width: 1080px) 50vw, 33vw" />
                </Link>
                <p className="service-meta">
                  {post.category} · <time dateTime={post.published}>{dateFormat.format(new Date(post.published))}</time> · {post.readMinutes} min read
                </p>
                <h2>
                  <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                </h2>
                <p>{post.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <CtaBand />
    </main>
  );
}
