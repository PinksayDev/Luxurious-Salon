import Image from "next/image";
import { BookServiceLink } from "@/components/site/BookServiceLink";
import { Reveal } from "@/components/ui/Reveal";
import { staggerDelay } from "@/lib/stagger";
import type { SalonService } from "@/types/content";

export function Services({ services }: { services: SalonService[] }) {
  return (
    <section className="services section" id="services" aria-labelledby="services-title">
      <div className="container">
        <Reveal as="header" className="section-head section-head-center">
          <p className="eyebrow">Our Services</p>
          <h2 id="services-title">
            Find your kind of <em>beautiful</em>
          </h2>
          <p>Signature rituals for hair, skin, makeup, nails and spa, each tailored to you. Choose one to start your booking.</p>
        </Reveal>

        <div className="service-grid">
          {services.map((service, index) => (
            <Reveal as="article" className="service-card" delay={staggerDelay(index)} key={service.slug}>
              <BookServiceLink className="service-media" service={service.bookingName} tabIndex={-1} aria-hidden="true">
                <Image
                  {...service.image}
                  sizes="(max-width: 640px) 100vw, (max-width: 1080px) 50vw, 33vw"
                />
              </BookServiceLink>
              <div className="service-body">
                <p className="service-meta">
                  {String(index + 1).padStart(2, "0")} — {service.category}
                </p>
                <h3>{service.name}</h3>
                <p>{service.description}</p>
                <BookServiceLink className="link-arrow" service={service.bookingName}>
                  Book this service <span aria-hidden="true">→</span>
                </BookServiceLink>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
