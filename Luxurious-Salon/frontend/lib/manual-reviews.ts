import data from "@/content/google-reviews.json";
import type { GoogleReviewsData } from "@/types/content";

// Google reviews entered by hand in content/google-reviews.json, in the same shape as live Google reviews,
// so the website shows them with the same Google-style design.

interface ManualReview {
  name: string;
  rating: number;
  date: string | null;
  photo: string | null;
  text: string;
}

const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

/** "2 weeks ago", "a month ago"… like Google shows it. */
function relativeTime(isoDate: string, now = new Date()): string {
  const days = Math.max(0, Math.floor((now.getTime() - new Date(isoDate).getTime()) / 86_400_000));
  if (days < 1) return "today";
  if (days < 7) return rtf.format(-days, "day");
  if (days < 30) return Math.floor(days / 7) === 1 ? "a week ago" : rtf.format(-Math.floor(days / 7), "week");
  if (days < 365) return Math.floor(days / 30) === 1 ? "a month ago" : rtf.format(-Math.floor(days / 30), "month");
  return Math.floor(days / 365) === 1 ? "a year ago" : rtf.format(-Math.floor(days / 365), "year");
}

export function getManualReviews(): GoogleReviewsData {
  const reviews = (data.reviews as ManualReview[]).filter((review) => review.name && review.text);
  const average = reviews.length ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length : null;
  const place = data.place as { name: string; rating: number | null; totalReviews: number | null; googleMapsUrl: string; writeReviewUrl: string };

  return {
    status: reviews.length ? "ok" : "not_configured",
    place: {
      name: place.name,
      address: null,
      rating: place.rating ?? (average !== null ? Math.round(average * 10) / 10 : null),
      userRatingCount: place.totalReviews ?? reviews.length,
      googleMapsUri: place.googleMapsUrl,
    },
    writeReviewUri: place.writeReviewUrl,
    reviews: reviews.map((review) => ({
      authorName: review.name,
      authorUri: null,
      authorPhotoUri: review.photo,
      rating: Math.min(5, Math.max(1, review.rating)),
      text: review.text,
      relativeTime: review.date ? relativeTime(review.date) : null,
      publishTime: review.date,
      reviewUri: null,
    })),
    fetchedAt: null,
  };
}
