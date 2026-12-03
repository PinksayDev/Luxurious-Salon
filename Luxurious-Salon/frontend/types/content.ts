// Shapes of the content shown on the public website.
// In Phase 7, services and gallery images will come from the backend in these same shapes.

export interface SiteImage {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface SalonService {
  /** Database ID from the backend — sent as `serviceId` when booking. Absent for the built-in fallback list. */
  id?: string;
  slug: string;
  /** Name shown on the service card, e.g. "Hair Styling". */
  name: string;
  /** Short label shown above the name, e.g. "Hair". */
  category: string;
  description: string;
  /** Value selected in the booking form when "Book this service" is clicked. */
  bookingName: string;
  image: SiteImage;
}

export interface FeaturedTreatment {
  name: string;
  duration: string;
  description: string;
  bookingName: string;
  image: SiteImage;
}

export interface GalleryImage extends SiteImage {
  caption: string;
}

export interface PublicService {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  imageUrl: string | null;
  imageAlt: string | null;
}

export interface PublicGalleryImage {
  id: string;
  title: string;
  description: string | null;
  altText: string;
  imageUrl: string;
  width: number | null;
  height: number | null;
}

export interface Testimonial {
  quote: string;
  name: string;
  detail: string;
}

/** One public Google review, as returned by the backend's GET /api/reviews. Missing fields are null. */
export interface GoogleReview {
  authorName: string | null;
  authorUri: string | null;
  authorPhotoUri: string | null;
  rating: number | null;
  text: string | null;
  relativeTime: string | null;
  publishTime: string | null;
  reviewUri: string | null;
}

export interface GoogleReviewsData {
  status: "ok" | "not_configured" | "unavailable";
  place: {
    name: string | null;
    address: string | null;
    rating: number | null;
    userRatingCount: number | null;
    googleMapsUri: string | null;
  } | null;
  reviews: GoogleReview[];
  /** Link for "Write a review" (hand-entered reviews only). */
  writeReviewUri?: string | null;
  fetchedAt: string | null;
}

export interface OpeningHours {
  days: string;
  time: string;
}
