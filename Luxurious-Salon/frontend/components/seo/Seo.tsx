import Link from "next/link";
import { SALON } from "@/lib/salon";
import type { Faq, SeoService, ServiceGroup } from "@/lib/seo/services";
import { SERVICE_GROUPS, servicesInGroup } from "@/lib/seo/services";
import { breadcrumbJsonLd } from "@/lib/seo/site";

// Building blocks shared by the service, blog and information pages.

/** Structured data for search engines. "<" is escaped so text can never close the script tag. */
export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

/** Link to the booking form on the home page, with the service already chosen. */
export function bookingHref(service?: string) {
  return service ? `/?service=${encodeURIComponent(service)}#booking` : "/#booking";
}

export function Breadcrumbs({ items }: { items: { name: string; path: string }[] }) {
  const all = [{ name: "Home", path: "/" }, ...items];
  return (
    <>
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <ol>
          {all.map((item, index) => (
            <li key={item.path}>
              {index < all.length - 1 ? <Link href={item.path}>{item.name}</Link> : <span aria-current="page">{item.name}</span>}
            </li>
          ))}
        </ol>
      </nav>
      <JsonLd data={breadcrumbJsonLd(all)} />
    </>
  );
}

/** Title band at the top of every inner page. */
export function PageHero({
  eyebrow,
  title,
  lead,
  crumbs,
  children,
}: {
  eyebrow: string;
  title: string;
  lead?: string;
  crumbs: { name: string; path: string }[];
  children?: React.ReactNode;
}) {
  return (
    <section className="page-hero">
      <div className="container">
        <Breadcrumbs items={crumbs} />
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        {lead && <p className="page-lead">{lead}</p>}
        {children}
      </div>
    </section>
  );
}

/** Questions and answers that open on click (no JavaScript needed). */
export function FaqList({ faqs, headingLevel = "h3" }: { faqs: Faq[]; headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;
  return (
    <div className="faq-list">
      {faqs.map((faq) => (
        <details className="faq-item" key={faq.q}>
          <summary>
            <Heading className="faq-q">{faq.q}</Heading>
          </summary>
          <p>{faq.a}</p>
        </details>
      ))}
    </div>
  );
}

/** Closing call-to-action band: book online, call or WhatsApp. */
export function CtaBand({ title = "Ready for your visit?", service }: { title?: string; service?: string }) {
  return (
    <section className="cta-band">
      <div className="container cta-band-inner">
        <div>
          <h2>{title}</h2>
          <p>
            {SALON.name}, Pancard Club Road, Baner, Pune · {SALON.hoursSummary}
          </p>
        </div>
        <div className="cta-actions">
          <Link className="btn btn-light" href={bookingHref(service)}>
            Book Appointment
          </Link>
          <a className="btn btn-outline-light" href={SALON.phoneHref}>
            Call {SALON.phoneDisplay}
          </a>
          <a className="btn btn-outline-light" href={SALON.whatsappHref} target="_blank" rel="noopener noreferrer">
            WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}

/** Every service page, grouped (Hair, Skin, Nails…). Used on the home page and the services hub. */
export function ServiceDirectory({ groups = SERVICE_GROUPS }: { groups?: ServiceGroup[] }) {
  return (
    <div className="service-directory">
      {groups.map((group) => (
        <div className="directory-group" key={group}>
          <h3>{group}</h3>
          <ul>
            {servicesInGroup(group).map((service) => (
              <li key={service.slug}>
                <Link href={`/services/${service.slug}`}>{service.name}</Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/** Cards linking to service pages. */
export function ServiceCards({ services }: { services: SeoService[] }) {
  return (
    <ul className="seo-card-grid">
      {services.map((service) => (
        <li key={service.slug} className="seo-card">
          <p className="service-meta">
            {service.group} · {service.audience}
          </p>
          <h3>
            <Link href={`/services/${service.slug}`}>{service.name}</Link>
          </h3>
          <p>{service.summary}</p>
          <Link className="link-arrow" href={`/services/${service.slug}`} aria-label={`${service.name} in Baner — details`}>
            View details <span aria-hidden="true">→</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
