import type { Metadata } from "next";
import Link from "next/link";
import { CtaBand, FaqList, JsonLd, PageHero, ServiceCards, bookingHref } from "@/components/seo/Seo";
import { SEO_SERVICES, type Faq } from "@/lib/seo/services";
import { faqJsonLd } from "@/lib/seo/site";

const PATH = "/ladies-salon-in-baner";

export const metadata: Metadata = {
  title: { absolute: "Ladies Salon in Baner, Pune | Hair, Skin, Nails & Bridal | Luxurious Looks" },
  description:
    "Ladies beauty parlour and salon in Baner, Pune: haircuts, colour, balayage, keratin, facials, HydraFacial, waxing, threading, nail extensions and bridal makeup.",
  alternates: { canonical: PATH },
  openGraph: { url: PATH },
};

const FAQS: Faq[] = [
  { q: "Is there a good ladies salon in Baner?", a: "Luxurious Looks on Pancard Club Road, Baner offers a complete women's menu — hair, colour, keratin, facials, HydraFacial, waxing, threading, nails, makeup and bridal — in a calm, hygienic space." },
  { q: "Do you have female beauticians?", a: "Yes, our team includes experienced women therapists for skin, waxing, threading and body treatments. Tell us your preference when you book." },
  { q: "Can I book several services in one visit?", a: "Yes. Many guests combine a hair spa with a facial, or waxing with a manicure and pedicure. Call or WhatsApp us and we will plan the timing." },
];

const WOMEN_SLUGS = [
  "haircut-in-baner",
  "hair-colour-in-baner",
  "hair-highlights-balayage-in-baner",
  "keratin-treatment-in-baner",
  "hair-spa-in-baner",
  "hair-treatments-in-baner",
  "facial-in-baner",
  "hydrafacial-in-baner",
  "bleach-detan-in-baner",
  "waxing-in-baner",
  "threading-in-baner",
  "manicure-pedicure-in-baner",
  "nail-extensions-in-baner",
  "makeup-artist-in-baner",
  "bridal-makeup-in-baner",
  "body-polishing-in-baner",
  "spa-massage-in-baner",
];

export default function LadiesSalonPage() {
  const services = WOMEN_SLUGS.map((slug) => SEO_SERVICES.find((service) => service.slug === slug)!).filter(Boolean);
  return (
    <main id="main">
      <JsonLd data={faqJsonLd(FAQS)} />
      <PageHero
        eyebrow="For Women · Baner, Pune"
        title="Ladies Salon & Beauty Parlour in Baner, Pune"
        lead="Hair, skin, nails, makeup and bridal care, tailored to you — in a calm, light-filled salon on Pancard Club Road."
        crumbs={[{ name: "Ladies Salon", path: PATH }]}
      >
        <div className="hero-actions">
          <Link className="btn btn-primary" href={bookingHref()}>
            Book an Appointment
          </Link>
        </div>
      </PageHero>

      <section className="section seo-section">
        <div className="container">
          <div className="prose narrow-left">
            <p>
              Founded by beauty expert Ritu Vishwakarma, Luxurious Looks is a full-service ladies salon and beauty parlour in Baner. From a precision
              haircut, global colour or balayage to keratin, hair spa and L&apos;Oréal Professionnel treatments, our stylists start every service
              with a consultation.
            </p>
            <p>
              For skin, choose a clean-up, Vitamin C facial or HydraFacial; for smooth skin, waxing, threading, de-tan and body polishing; and for
              nails, manicures, pedicures, gel polish, extensions and nail art. Getting married? Plan your look with our{" "}
              <Link href="/services/bridal-makeup-in-baner">bridal makeup and pre-bridal packages</Link>.
            </p>
          </div>
          <h2 className="seo-h2 seo-h2-spaced">Services for women</h2>
          <ServiceCards services={services} />
        </div>
      </section>

      <section className="section seo-section seo-tint">
        <div className="container narrow">
          <h2 className="seo-h2">Questions from our guests</h2>
          <FaqList faqs={FAQS} />
        </div>
      </section>

      <CtaBand title="Book your appointment in Baner" />
    </main>
  );
}
