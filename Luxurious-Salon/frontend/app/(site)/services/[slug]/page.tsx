import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CtaBand, FaqList, JsonLd, PageHero, ServiceCards, bookingHref } from "@/components/seo/Seo";
import { SALON } from "@/lib/salon";
import { BLOG_POSTS } from "@/lib/seo/blog";
import { SEO_SERVICES, getSeoService } from "@/lib/seo/services";
import { AREAS_SERVED, faqJsonLd, serviceJsonLd } from "@/lib/seo/site";

// One page per service, built ahead of time (fast for visitors and search engines).
export const dynamicParams = false;

export function generateStaticParams() {
  return SEO_SERVICES.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({ params }: PageProps<"/services/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const service = getSeoService(slug);
  if (!service) return {};
  const path = `/services/${service.slug}`;
  return {
    title: { absolute: `${service.title} | ${SALON.name}` },
    description: service.description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      url: path,
      title: service.title,
      description: service.description,
      images: [{ url: service.image.src, alt: service.image.alt }],
    },
  };
}

export default async function ServicePage({ params }: PageProps<"/services/[slug]">) {
  const { slug } = await params;
  const service = getSeoService(slug);
  if (!service) notFound();

  const related = service.related.map(getSeoService).filter((item) => item !== undefined);
  const guides = BLOG_POSTS.filter((post) => post.services.includes(service.slug)).slice(0, 3);

  return (
    <main id="main">
      <JsonLd data={serviceJsonLd(service)} />
      <JsonLd data={faqJsonLd(service.faqs)} />

      <PageHero
        eyebrow={`${service.group} · For ${service.audience}`}
        title={service.h1}
        lead={service.summary}
        crumbs={[
          { name: "Services", path: "/services" },
          { name: service.name, path: `/services/${service.slug}` },
        ]}
      >
        <div className="hero-actions">
          <Link className="btn btn-primary" href={bookingHref(service.bookingName)}>
            Book {service.name}
          </Link>
          <a className="btn btn-outline" href={SALON.whatsappHref} target="_blank" rel="noopener noreferrer">
            Ask on WhatsApp
          </a>
        </div>
      </PageHero>

      <section className="section seo-section">
        <div className="container seo-split">
          <div className="prose">
            {service.intro.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}

            <h2 className="seo-h2">{service.name} menu at Luxurious Looks</h2>
            <ul className="tick-list">
              {service.menu.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <p className="muted">
              Prices depend on hair length, stylist level and the products used. Call{" "}
              <a href={SALON.phoneHref}>{SALON.phoneDisplay}</a> or WhatsApp us for current prices, or see our{" "}
              <Link href="/offers">offers and packages</Link>.
            </p>

            <h2 className="seo-h2">Who it is for</h2>
            <ul className="tick-list">
              {service.goodFor.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>

            <h2 className="seo-h2">What to expect</h2>
            <ol className="step-list">
              {service.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>

          <aside className="seo-aside">
            <figure className="seo-photo">
              <Image {...service.image} sizes="(max-width: 960px) 100vw, 420px" />
            </figure>
            <div className="info-card">
              <h2>Visit us</h2>
              <p>{SALON.addressLines[0]}</p>
              <p>{SALON.hoursSummary}</p>
              <p>
                <a href={SALON.phoneHref}>{SALON.phoneDisplay}</a>
              </p>
              <a className="link-arrow" href={SALON.mapsUrl} target="_blank" rel="noopener noreferrer">
                Get directions <span aria-hidden="true">↗</span>
              </a>
            </div>
          </aside>
        </div>
      </section>

      <section className="section seo-section seo-tint" aria-labelledby="faq-title">
        <div className="container narrow">
          <h2 id="faq-title" className="seo-h2">
            {service.name} — frequently asked questions
          </h2>
          <FaqList faqs={service.faqs} />
        </div>
      </section>

      <section className="section seo-section" aria-labelledby="related-title">
        <div className="container">
          <h2 id="related-title" className="seo-h2">
            Related services
          </h2>
          <ServiceCards services={related} />

          {guides.length > 0 && (
            <>
              <h2 className="seo-h2 seo-h2-spaced">Helpful guides</h2>
              <ul className="link-list">
                {guides.map((post) => (
                  <li key={post.slug}>
                    <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                  </li>
                ))}
              </ul>
            </>
          )}

          <p className="muted area-line">
            Serving guests from {AREAS_SERVED.map((area) => area.name).join(", ")} and across Pune.{" "}
            <Link href="/areas-we-serve">See areas we serve</Link>.
          </p>
        </div>
      </section>

      <CtaBand title={`Book ${service.name} in Baner`} service={service.bookingName} />
    </main>
  );
}
