"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { GoogleReview } from "@/types/content";

// Google-style review cards in a horizontal row: swipe on phones, arrows on desktop.

// Google's avatar colours for people without a profile photo.
const AVATAR_COLOURS = ["#1a73e8", "#d93025", "#188038", "#e37400", "#a142f4", "#007b83", "#c5221f", "#5f6368"];

function avatarColour(name: string) {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return AVATAR_COLOURS[hash % AVATAR_COLOURS.length];
}

export function GoogleG({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

/** Google's yellow stars; supports part-filled stars (e.g. 4.7). */
export function GoogleStars({ rating, size = 16 }: { rating: number; size?: number }) {
  return (
    <span className="g-stars" role="img" aria-label={`Rated ${rating} out of 5`} style={{ fontSize: size }}>
      {[0, 1, 2, 3, 4].map((index) => {
        const fill = Math.max(0, Math.min(1, rating - index));
        return (
          <span className="g-star" key={index} aria-hidden="true">
            ★<span className="g-star-fill" style={{ width: `${fill * 100}%` }}>★</span>
          </span>
        );
      })}
    </span>
  );
}

function VerifiedTick() {
  return (
    <svg className="g-verified" width="16" height="16" viewBox="0 0 24 24" aria-label="Verified review" role="img">
      <path fill="#1a73e8" d="M23 12l-2.44-2.79.34-3.69-3.61-.82-1.89-3.2L12 2.96 8.6 1.5 6.71 4.69 3.1 5.5l.34 3.7L1 12l2.44 2.79-.34 3.7 3.61.82L8.6 22.5l3.4-1.47 3.4 1.46 1.89-3.19 3.61-.82-.34-3.69L23 12z" />
      <path fill="#fff" d="M10.09 16.72l-3.8-3.81 1.48-1.48 2.32 2.33 5.85-5.87 1.48 1.48-7.33 7.35z" />
    </svg>
  );
}

function ReviewCard({ review }: { review: GoogleReview }) {
  const [expanded, setExpanded] = useState(false);
  const [overflowing, setOverflowing] = useState(false);
  const textRef = useRef<HTMLParagraphElement>(null);
  const name = review.authorName ?? "Google user";

  // Only offer "Read more" when the text is actually cut off.
  useEffect(() => {
    const element = textRef.current;
    if (element) setOverflowing(element.scrollHeight > element.clientHeight + 2);
  }, []);

  return (
    <li className="g-card">
      <div className="g-card-head">
        {review.authorPhotoUri ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="g-avatar" src={review.authorPhotoUri} alt="" width={40} height={40} loading="lazy" referrerPolicy="no-referrer" />
        ) : (
          <span className="g-avatar" style={{ background: avatarColour(name) }} aria-hidden="true">
            {name.charAt(0).toUpperCase()}
          </span>
        )}
        <div className="g-author">
          {review.authorUri ? (
            <a className="g-name" href={review.authorUri} target="_blank" rel="noopener noreferrer nofollow">
              {name}
            </a>
          ) : (
            <span className="g-name">{name}</span>
          )}
          {review.relativeTime && (
            <time className="g-date" dateTime={review.publishTime ?? undefined}>
              {review.relativeTime}
            </time>
          )}
        </div>
        <span className="g-card-logo" title="Posted on Google">
          <GoogleG />
        </span>
      </div>

      <div className="g-rating-row">
        {review.rating !== null && <GoogleStars rating={review.rating} />}
        <VerifiedTick />
      </div>

      <p ref={textRef} className={`g-text${expanded ? " is-expanded" : ""}`}>
        {review.text}
      </p>
      {(overflowing || expanded) && (
        <button type="button" className="g-more" onClick={() => setExpanded((open) => !open)} aria-expanded={expanded}>
          {expanded ? "Hide" : "Read more"}
        </button>
      )}
    </li>
  );
}

export function GoogleReviewsCarousel({ reviews }: { reviews: GoogleReview[] }) {
  const trackRef = useRef<HTMLUListElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const update = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    setCanPrev(track.scrollLeft > 4);
    setCanNext(track.scrollLeft + track.clientWidth < track.scrollWidth - 4);
  }, []);

  useEffect(() => {
    update();
    const track = trackRef.current;
    if (!track) return;
    track.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      track.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [update]);

  const scroll = (direction: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    const card = track.querySelector<HTMLElement>(".g-card");
    const step = card ? card.offsetWidth + 16 : track.clientWidth * 0.8;
    track.scrollBy({ left: direction * step, behavior: "smooth" });
  };

  return (
    <div className="g-carousel">
      <button type="button" className="g-arrow g-arrow-prev" onClick={() => scroll(-1)} disabled={!canPrev} aria-label="Previous reviews">
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
          <path fill="currentColor" d="M15.41 7.41 14 6l-6 6 6 6 1.41-1.41L10.83 12z" />
        </svg>
      </button>
      <ul ref={trackRef} className="g-track" aria-label="Google reviews" tabIndex={0}>
        {reviews.map((review, index) => (
          <ReviewCard review={review} key={`${review.authorName}-${review.publishTime}-${index}`} />
        ))}
      </ul>
      <button type="button" className="g-arrow g-arrow-next" onClick={() => scroll(1)} disabled={!canNext} aria-label="Next reviews">
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
          <path fill="currentColor" d="M8.59 16.59 10 18l6-6-6-6-1.41 1.41L13.17 12z" />
        </svg>
      </button>
    </div>
  );
}
