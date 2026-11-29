import { Reveal } from "@/components/ui/Reveal";
import { SALON } from "@/lib/salon";
import { staggerDelay } from "@/lib/stagger";
import type { GoogleReview, GoogleReviewsData, Testimonial } from "@/types/content";

/** Five stars, filled to the nearest whole rating. Screen readers hear the exact rating instead. */
function Stars({ rating, className = "" }: { rating: number; className?: string }) {
  const filled = Math.round(rating);
  return (
    <span className={`review-stars ${className}`} role="img" aria-label={`Rated ${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <span key={star} aria-hidden="true" className={star <= filled ? "is-filled" : undefined}>
          ★
        </span>
      ))}
    </span>
  );
}

function GoogleReviewCard({ review, index }: { review: GoogleReview; index: number }) {
  const name = review.authorName ?? "Google user";
  return (
    <Reveal as="figure" className="testimonial review-card" delay={staggerDelay(index)}>
      <div className="review-meta">
        {review.rating !== null && <Stars rating={review.rating} />}
        {review.relativeTime && (
          <time className="review-date" dateTime={review.publishTime ?? undefined}>
            {review.relativeTime}
          </time>
        )}
      </div>
      <blockquote className="review-text">{review.text}</blockquote>
      <figcaption className="review-author">
        {review.authorPhotoUri ? (
          // Google's own profile photo URL, shown as Google provides it (attribution requirement).
          // eslint-disable-next-line @next/next/no-img-element
          <img className="review-avatar" src={review.authorPhotoUri} alt="" width={40} height={40} loading="lazy" referrerPolicy="no-referrer" />
        ) : (
          <span className="review-avatar review-avatar-initial" aria-hidden="true">
            {name.charAt(0).toUpperCase()}
          </span>
        )}
        <span className="review-author-text">
          {review.authorUri ? (
            <a className="t-name" href={review.authorUri} target="_blank" rel="noopener noreferrer nofollow">
              {name}
            </a>
          ) : (
            <span className="t-name">{name}</span>
          )}
          {review.reviewUri ? (
            <a className="t-detail" href={review.reviewUri} target="_blank" rel="noopener noreferrer nofollow">
              Review on Google
            </a>
          ) : (
            <span className="t-detail">Review on Google</span>
          )}
        </span>
      </figcaption>
    </Reveal>
  );
}

// Shows genuine Google reviews when the backend has them; otherwise genuine reviews added by hand
// (TESTIMONIALS in lib/content.ts); otherwise an honest "reviews coming soon" note. Nothing is invented.
export function Testimonials({ testimonials, google }: { testimonials: Testimonial[]; google: GoogleReviewsData | null }) {
  const googleReviews = google?.status === "ok" ? google.reviews : [];
  const place = google?.status === "ok" ? google.place : null;
  const googleLink = place?.googleMapsUri ?? null;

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
          <>
            {place?.rating !== null && place?.rating !== undefined && (
              <Reveal className="reviews-summary">
                <span className="reviews-score">{place.rating.toFixed(1)}</span>
                <span className="reviews-summary-text">
                  <Stars rating={place.rating} className="review-stars-lg" />
                  {place.userRatingCount !== null && (
                    <span>
                      Based on {place.userRatingCount} Google {place.userRatingCount === 1 ? "review" : "reviews"}
                    </span>
                  )}
                </span>
              </Reveal>
            )}

            <div className="testimonial-grid review-grid">
              {googleReviews.map((review, index) => (
                <GoogleReviewCard review={review} index={index} key={`${review.authorName}-${review.publishTime}-${index}`} />
              ))}
            </div>

            <div className="reviews-footer">
              <p className="google-attribution">
                Reviews from <span translate="no">Google Maps</span>
                {place?.userRatingCount && place.userRatingCount > googleReviews.length
                  ? ` · showing ${googleReviews.length} of ${place.userRatingCount}, as selected by Google`
                  : ""}
              </p>
              {googleLink && (
                <a className="btn btn-outline" href={googleLink} target="_blank" rel="noopener noreferrer">
                  Read More Reviews on Google
                </a>
              )}
            </div>
          </>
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
