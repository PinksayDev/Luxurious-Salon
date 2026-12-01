import Image from "next/image";
import { BookServiceLink } from "@/components/site/BookServiceLink";
import { Reveal } from "@/components/ui/Reveal";
import { staggerDelay } from "@/lib/stagger";
import type { FeaturedTreatment } from "@/types/content";

export function FeaturedTreatments({ treatments }: { treatments: FeaturedTreatment[] }) {
  return (
    <section className="featured section" id="featured" aria-labelledby="featured-title">
      <div className="container">
        <Reveal as="header" className="section-head section-head-center featured-head">
          <p className="eyebrow">A little time for you</p>
          <h2 id="featured-title">
            Our Signature <em>Treatments</em>
          </h2>
          <p>Thoughtful beauty rituals, delivered with care and made to leave you feeling your best.</p>
        </Reveal>

        <div className="featured-grid">
          {treatments.map((treatment, index) => (
            <Reveal as="article" className="featured-card" delay={staggerDelay(index)} key={treatment.name}>
              <figure className="featured-card-photo">
                <Image
                  {...treatment.image}
                  sizes="(max-width: 640px) 100vw, (max-width: 960px) 50vw, 33vw"
                />
              </figure>
              <div className="featured-card-copy">
                <div className="featured-card-meta">
                  <span>{String(index + 1).padStart(2, "0")} &nbsp; / &nbsp; Signature ritual</span>
                  <span>{treatment.duration}</span>
                </div>
                <h3>{treatment.name}</h3>
                <p>{treatment.description}</p>
                <BookServiceLink className="link-arrow" service={treatment.bookingName}>
                  Book treatment <span aria-hidden="true">→</span>
                </BookServiceLink>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
