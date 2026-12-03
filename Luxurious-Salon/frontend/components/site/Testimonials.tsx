import { Roboto } from "next/font/google";
import { GoogleG, GoogleReviewsCarousel, GoogleStars } from "@/components/site/GoogleReviewsCarousel";
import { Reveal } from "@/components/ui/Reveal";
import { SALON } from "@/lib/salon";
import { staggerDelay } from "@/lib/stagger";
import type { GoogleReviewsData, Testimonial } from "@/types/content";

// Google's own typeface, so the review widget looks like Google's.
const roboto = Roboto({ subsets: ["latin"], weight: ["400", "500"], display: "swap" });

/** Google's words for an average rating. */
function ratingLabel(rating: number) {
  if (rating >= 4.5) return "EXCELLENT";
  if (rating >= 4) return "GREAT";
  if (rating >= 3) return "GOOD";
  return "AVERAGE";
}

// Shows Google reviews (live from Google, or entered in content/google-reviews.json) in a Google-style widget;
// otherwise genuine reviews added by hand (TESTIMONIALS in lib/content.ts); otherwise an honest "coming soon" note.
export function Testimonials({ testimonials, google }: { testimonials: Testimonial[]; google: GoogleReviewsData | null }) {
  const googleReviews = google?.status === "ok" ? google.reviews : [];
  const place = google?.status === "ok" ? google.place : null;
  const googleLink = place?.googleMapsUri ?? null;
  const writeLink = google?.writeReviewUri ?? googleLink;

  return (
    <section className="testimonials section" id="testimonials" aria-labelledby="testimonials-title">
      <div className="container">
        <Reveal as="header" className="section-head section-head-center">
          <p className="eyebrow">Kind Words</p>
          <h2 id="testimonials-title">
            Loved by our <em>guests</em>
          </h2>
        </Reveal>

        {googleReviews.length > 0 ? (
          <Reveal className={`g-widget ${roboto.className}`}>
            <div className="g-summary">
              <div className="g-summary-brand">
                <GoogleG size={34} />
                <div>
                  <p className="g-summary-title">Google Reviews</p>
                  {place?.name && <p className="g-summary-place">{place.name}</p>}
                </div>
              </div>
              {place?.rating !== null && place?.rating !== undefined && (
                <div className="g-summary-score">
                  <span className="g-summary-label">{ratingLabel(place.rating)}</span>
                  <span className="g-summary-number">{place.rating.toFixed(1)}</span>
                  <GoogleStars rating={place.rating} size={22} />
                  {place.userRatingCount !== null && (
                    <span className="g-summary-count">
                      Based on <strong>{place.userRatingCount}</strong> {place.userRatingCount === 1 ? "review" : "reviews"}
                    </span>
                  )}
                </div>
              )}
              {writeLink && (
                <a className="g-write" href={writeLink} target="_blank" rel="noopener noreferrer">
                  Review us on Google
                </a>
              )}
            </div>

            <GoogleReviewsCarousel reviews={googleReviews} />

            {googleLink && (
              <p className="g-footer">
                <a href={googleLink} target="_blank" rel="noopener noreferrer">
                  See all reviews on Google
                </a>
              </p>
            )}
          </Reveal>
        ) : testimonials.length > 0 ? (
          <div className="testimonial-grid">
            {testimonials.map((testimonial, index) => (
              <Reveal as="figure" className="testimonial" delay={staggerDelay(index)} key={testimonial.name + index}>
                <blockquote>{testimonial.quote}</blockquote>
                <figcaption>
                  <span className="t-name">{testimonial.name}</span>
                  <span className="t-detail">{testimonial.detail}</span>
                </figcaption>
              </Reveal>
            ))}
          </div>
        ) : (
          <Reveal className="testimonial testimonial-empty">
            <p className="testimonial-empty-text">
              Guest reviews will be shared here soon. Until then, see our latest hair, skin and makeup work on Instagram.
            </p>
            <a className="link-arrow" href={SALON.social.instagram} target="_blank" rel="noopener noreferrer">
              See our work on Instagram <span aria-hidden="true">↗</span>
            </a>
          </Reveal>
        )}
      </div>
    </section>
  );
}
