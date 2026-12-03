import type { Metadata } from "next";
import Link from "next/link";
import { Contact } from "@/components/site/Contact";
import { CtaBand, PageHero } from "@/components/seo/Seo";
import { SALON } from "@/lib/salon";

export const metadata: Metadata = {
  title: "Contact & Directions | Salon on Pancard Club Road, Baner, Pune",
  description: `Visit Luxurious Looks Salon at Rachana Beverly Hills, Pancard Club Road, Baner, Pune 411045. Call ${SALON.phoneDisplay}, WhatsApp us or get directions.`,
  alternates: { canonical: "/contact" },
  openGraph: { url: "/contact" },
};

const mapEmbed = `https://www.google.com/maps?q=${encodeURIComponent(`${SALON.name}, ${SALON.addressLines[0]}`)}&output=embed`;

export default function ContactPage() {
  return (
    <main id="main">
      <PageHero
        eyebrow="Contact"
        title="Contact Luxurious Looks Salon, Baner"
        lead={`Call ${SALON.phoneDisplay}, message us on WhatsApp, or visit us on Pancard Club Road. We are open ${SALON.hoursSummary}.`}
        crumbs={[{ name: "Contact", path: "/contact" }]}
      >
        <div className="hero-actions">
          <Link className="btn btn-primary" href="/#booking">
            Book Online
          </Link>
          <a className="btn btn-outline" href={SALON.phoneHref}>
            Call Now
          </a>
        </div>
      </PageHero>

      <Contact />

      <section className="section seo-section">
        <div className="container">
          <h2 className="seo-h2">Find us on the map</h2>
          <div className="map-frame">
            <iframe
              title={`Map showing ${SALON.name} in Baner, Pune`}
              src={mapEmbed}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
          <p className="muted area-line">
            Near Balewadi, Pashan, Aundh, Sus and Mahalunge. <Link href="/areas-we-serve">See all areas we serve</Link>.
          </p>
        </div>
      </section>

      <CtaBand />
    </main>
  );
}
