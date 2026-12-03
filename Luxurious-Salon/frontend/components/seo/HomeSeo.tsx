import Link from "next/link";
import { FaqList, JsonLd, ServiceDirectory } from "@/components/seo/Seo";
import { BLOG_POSTS } from "@/lib/seo/blog";
import { GENERAL_FAQS, faqJsonLd } from "@/lib/seo/site";

// Home-page section that tells visitors (and search engines) everything the salon offers,
// with links to every service page, men's and women's pages, guides and common questions.
export function HomeSeo() {
  const faqs = GENERAL_FAQS.slice(0, 6);
  return (
    <section className="section home-seo" id="all-services" aria-labelledby="home-seo-title">
      <JsonLd data={faqJsonLd(faqs)} />
      <div className="container">
        <header className="section-head section-head-center">
          <p className="eyebrow">Unisex Salon &amp; Spa · Baner, Pune</p>
          <h2 id="home-seo-title">
            Everything for <em>her and him</em>, under one roof
          </h2>
          <p>
            Luxurious Looks is a unisex beauty salon and spa on Pancard Club Road, Baner — close to Balewadi, Pashan, Aundh and Sus. Explore every
            service for <Link href="/ladies-salon-in-baner">women</Link> and <Link href="/mens-salon-in-baner">men</Link>.
          </p>
        </header>

        <ServiceDirectory />

        <div className="home-seo-links">
          <Link className="btn btn-outline" href="/services">
            View all services
          </Link>
          <Link className="btn btn-outline" href="/offers">
            Offers &amp; packages
          </Link>
        </div>

        <div className="home-seo-split">
          <div>
            <h2 className="seo-h2">Frequently asked questions</h2>
            <FaqList faqs={faqs} />
            <Link className="link-arrow" href="/faq">
              All questions <span aria-hidden="true">→</span>
            </Link>
          </div>
          <div>
            <h2 className="seo-h2">From our beauty journal</h2>
            <ul className="link-list">
              {BLOG_POSTS.slice(0, 5).map((post) => (
                <li key={post.slug}>
                  <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                </li>
              ))}
            </ul>
            <Link className="link-arrow" href="/blog">
              Read the blog <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
