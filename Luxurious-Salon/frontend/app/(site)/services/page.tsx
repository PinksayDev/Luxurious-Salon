import type { Metadata } from "next";
import Link from "next/link";
import { CtaBand, PageHero, ServiceCards } from "@/components/seo/Seo";
import { SERVICE_GROUPS, servicesInGroup } from "@/lib/seo/services";

export const metadata: Metadata = {
  title: "Salon & Spa Services in Baner, Pune | Hair, Skin, Nails, Makeup",
  description:
    "All salon and spa services at Luxurious Looks, Baner: haircuts, colour, keratin, hair spa, facials, HydraFacial, waxing, threading, nails, bridal makeup and men's grooming.",
  alternates: { canonical: "/services" },
  openGraph: { url: "/services" },
};

export default function ServicesPage() {
  return (
    <main id="main">
      <PageHero
        eyebrow="Unisex Salon & Spa · Baner, Pune"
        title="Salon & Spa Services in Baner, Pune"
        lead="Hair, skin, nails, makeup, grooming and spa for women and men — all under one roof on Pancard Club Road, Baner."
        crumbs={[{ name: "Services", path: "/services" }]}
      >
        <nav className="chip-nav" aria-label="Service categories">
          {SERVICE_GROUPS.map((group) => (
            <a key={group} href={`#${group.toLowerCase().replace(/[^a-z]+/g, "-")}`}>
              {group}
            </a>
          ))}
        </nav>
      </PageHero>

      {SERVICE_GROUPS.map((group) => (
        <section className="section seo-section" key={group} id={group.toLowerCase().replace(/[^a-z]+/g, "-")} aria-labelledby={`g-${group}`}>
          <div className="container">
            <h2 id={`g-${group}`} className="seo-h2">
              {group} services in Baner
            </h2>
            <ServiceCards services={servicesInGroup(group)} />
          </div>
        </section>
      ))}

      <section className="section seo-section">
        <div className="container prose">
          <h2 className="seo-h2">Looking for something specific?</h2>
          <p>
            Browse our <Link href="/ladies-salon-in-baner">services for women</Link> or our{" "}
            <Link href="/mens-salon-in-baner">services for men</Link>, see our <Link href="/offers">offers and packages</Link>, or read our{" "}
            <Link href="/blog">beauty guides</Link>. Not sure what you need? Call or WhatsApp us and we will help you choose.
          </p>
        </div>
      </section>

      <CtaBand title="Book your service in Baner" />
    </main>
  );
}
