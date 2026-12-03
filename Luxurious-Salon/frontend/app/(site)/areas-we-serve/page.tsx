import type { Metadata } from "next";
import Link from "next/link";
import { CtaBand, PageHero, ServiceDirectory } from "@/components/seo/Seo";
import { SALON } from "@/lib/salon";
import { AREAS_SERVED } from "@/lib/seo/site";

export const metadata: Metadata = {
  title: "Salon Near Balewadi, Aundh, Pashan & Sus | Areas We Serve",
  description:
    "Looking for a salon near you? Luxurious Looks on Pancard Club Road, Baner serves Balewadi, Aundh, Pashan, Sus, Mahalunge, Bavdhan, Wakad and Hinjewadi.",
  alternates: { canonical: "/areas-we-serve" },
  openGraph: { url: "/areas-we-serve" },
};

export default function AreasPage() {
  return (
    <main id="main">
      <PageHero
        eyebrow="Areas We Serve"
        title="Your Nearby Unisex Salon in Baner, Pune"
        lead="Guests visit us from across West Pune. Here is how we are placed for your neighbourhood."
        crumbs={[{ name: "Areas We Serve", path: "/areas-we-serve" }]}
      />

      <section className="section seo-section">
        <div className="container">
          <ul className="area-grid">
            {AREAS_SERVED.map((area) => (
              <li key={area.name} className="area-card">
                <h2>Salon near {area.name}</h2>
                <p>{area.note}</p>
              </li>
            ))}
          </ul>
          <div className="prose narrow-left">
            <p>
              Our address: <strong>{SALON.addressLines[0]}</strong>.{" "}
              <a href={SALON.mapsUrl} target="_blank" rel="noopener noreferrer">
                Get directions on Google Maps
              </a>{" "}
              or see the <Link href="/contact">map and contact details</Link>.
            </p>
          </div>
        </div>
      </section>

      <section className="section seo-section seo-tint">
        <div className="container">
          <h2 className="seo-h2">Services available to everyone in West Pune</h2>
          <ServiceDirectory />
        </div>
      </section>

      <CtaBand />
    </main>
  );
}
