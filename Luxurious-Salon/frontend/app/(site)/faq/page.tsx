import type { Metadata } from "next";
import Link from "next/link";
import { CtaBand, FaqList, JsonLd, PageHero } from "@/components/seo/Seo";
import { SEO_SERVICES } from "@/lib/seo/services";
import { GENERAL_FAQS, faqJsonLd } from "@/lib/seo/site";

export const metadata: Metadata = {
  title: "FAQ | Salon & Spa Questions Answered",
  description:
    "Answers to common questions about Luxurious Looks Salon, Baner: unisex services, timings, booking, products, hygiene, bridal packages and memberships.",
  alternates: { canonical: "/faq" },
  openGraph: { url: "/faq" },
};

export default function FaqPage() {
  return (
    <main id="main">
      <JsonLd data={faqJsonLd(GENERAL_FAQS)} />
      <PageHero
        eyebrow="Help"
        title="Frequently Asked Questions"
        lead="Everything you need to know before your visit to our salon and spa in Baner."
        crumbs={[{ name: "FAQ", path: "/faq" }]}
      />
      <section className="section seo-section">
        <div className="container narrow">
          <h2 className="seo-h2">About the salon</h2>
          <FaqList faqs={GENERAL_FAQS} />

          <h2 className="seo-h2 seo-h2-spaced">Questions about a specific service?</h2>
          <ul className="link-list">
            {SEO_SERVICES.map((service) => (
              <li key={service.slug}>
                <Link href={`/services/${service.slug}#faq-title`}>{service.name} FAQs</Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <CtaBand />
    </main>
  );
}
