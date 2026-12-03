import type { Metadata } from "next";
import Link from "next/link";
import { CtaBand, FaqList, JsonLd, PageHero, ServiceCards, bookingHref } from "@/components/seo/Seo";
import { SEO_SERVICES, type Faq } from "@/lib/seo/services";
import { faqJsonLd } from "@/lib/seo/site";

const PATH = "/mens-salon-in-baner";

export const metadata: Metadata = {
  title: { absolute: "Men's Salon in Baner, Pune | Haircut, Beard, Facial & Spa | Luxurious Looks" },
  description:
    "Men's salon in Baner, Pune: haircuts, beard trim and styling, hair and beard colour, hair spa, facials, de-tan, waxing, manicure, pedicure and groom packages.",
  alternates: { canonical: PATH },
  openGraph: { url: PATH },
};

const FAQS: Faq[] = [
  { q: "Is there a men's salon near Baner?", a: "Yes. Luxurious Looks on Pancard Club Road, Baner is a unisex salon with a full men's menu: haircuts, beard grooming, colour, facials, spa and waxing." },
  { q: "Do men need to book in advance?", a: "Walk-ins are welcome when a stylist is free, but booking ahead guarantees your time — especially on evenings and weekends." },
  { q: "Do you have grooming packages for grooms?", a: "Yes. Groom packages combine a haircut, beard styling, facial, de-tan, manicure and pedicure, timed before the wedding." },
];

// Services that men book most, in a sensible order.
const MEN_SLUGS = [
  "mens-grooming-in-baner",
  "haircut-in-baner",
  "hair-colour-in-baner",
  "hair-spa-in-baner",
  "hair-treatments-in-baner",
  "keratin-treatment-in-baner",
  "facial-in-baner",
  "hydrafacial-in-baner",
  "bleach-detan-in-baner",
  "waxing-in-baner",
  "manicure-pedicure-in-baner",
  "spa-massage-in-baner",
];

export default function MensSalonPage() {
  const services = MEN_SLUGS.map((slug) => SEO_SERVICES.find((service) => service.slug === slug)!).filter(Boolean);
  return (
    <main id="main">
      <JsonLd data={faqJsonLd(FAQS)} />
      <PageHero
        eyebrow="For Men · Baner, Pune"
        title="Men's Salon & Grooming in Baner, Pune"
        lead="Sharp haircuts, beard grooming, colour, skin care and spa — a unisex salon where men are just as welcome."
        crumbs={[{ name: "Men's Salon", path: PATH }]}
      >
        <div className="hero-actions">
          <Link className="btn btn-primary" href={bookingHref("Hair Styling")}>
            Book a Men's Appointment
          </Link>
        </div>
      </PageHero>

      <section className="section seo-section">
        <div className="container">
          <div className="prose narrow-left">
            <p>
              Luxurious Looks Salon on Pancard Club Road is a complete men&apos;s salon in Baner. Choose a haircut from a stylist, senior stylist or art
              director, add a beard trim or beard styling, cover greys with natural-looking hair and beard colour, and finish with a clean-up,
              HydraFacial or de-tan. We also offer men&apos;s waxing, manicures, pedicures, hair spa, head massage and groom packages.
            </p>
            <p>
              Guests visit us from Baner, Balewadi, Pashan, Aundh, Sus, Mahalunge, Wakad and Hinjewadi. New to grooming? Read our{" "}
              <Link href="/blog/mens-grooming-guide">men&apos;s grooming guide</Link>.
            </p>
          </div>
          <h2 className="seo-h2 seo-h2-spaced">Men&apos;s services</h2>
          <ServiceCards services={services} />
        </div>
      </section>

      <section className="section seo-section seo-tint">
        <div className="container narrow">
          <h2 className="seo-h2">Questions from men</h2>
          <FaqList faqs={FAQS} />
        </div>
      </section>

      <CtaBand title="Book your grooming session in Baner" service="Hair Styling" />
    </main>
  );
}
