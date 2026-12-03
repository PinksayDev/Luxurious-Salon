import type { Metadata } from "next";
import Link from "next/link";
import { About } from "@/components/site/About";
import { CtaBand, PageHero, ServiceDirectory } from "@/components/seo/Seo";
import { SALON } from "@/lib/salon";

export const metadata: Metadata = {
  title: "About Us | Unisex Salon & Spa in Baner, Pune",
  description:
    "Luxurious Looks Salon, Baner — a unisex salon and spa founded by beauty expert Ritu Vishwakarma, offering premium hair, skin, nails, makeup and grooming.",
  alternates: { canonical: "/about" },
  openGraph: { url: "/about" },
};

export default function AboutPage() {
  return (
    <main id="main">
      <PageHero
        eyebrow="About Luxurious Looks"
        title="A Unisex Salon & Spa in the Heart of Baner"
        lead="Where beauty meets care, and self-care becomes an experience."
        crumbs={[{ name: "About", path: "/about" }]}
      />

      <section className="section seo-section">
        <div className="container prose narrow">
          <p>
            {SALON.name} is a unisex salon and spa on Pancard Club Road in Baner, Pune. It was founded and is led by{" "}
            <strong>{SALON.founder}</strong>, a beauty expert and skincare specialist, and is built on premium quality, advanced techniques and
            personalised care.
          </p>
          <p>
            Every service — from facials and waxing to hair colour, keratin, nail artistry and bridal makeup — is designed to deliver excellent
            results in a calm, soothing and hygienic space. Women and men are equally welcome, so the whole family can be looked after in one place.
          </p>
          <h2 className="seo-h2">Why guests choose us</h2>
          <ul className="tick-list">
            <li>International-standard treatments and professional products</li>
            <li>Highly trained stylists, colourists and skin therapists</li>
            <li>A personal consultation before every service</li>
            <li>Strict hygiene: sterilised tools and fresh towels for every guest</li>
            <li>A warm, comfortable and light-filled space</li>
            <li>Open every day, {SALON.hoursSummary.split(", ")[1]}</li>
          </ul>
          <p>
            Explore our <Link href="/services">services</Link>, see our <Link href="/offers">offers</Link>, or{" "}
            <Link href="/contact">get in touch</Link>.
          </p>
        </div>
      </section>

      <About />

      <section className="section seo-section seo-tint">
        <div className="container">
          <h2 className="seo-h2">Everything we offer</h2>
          <ServiceDirectory />
        </div>
      </section>

      <CtaBand />
    </main>
  );
}
