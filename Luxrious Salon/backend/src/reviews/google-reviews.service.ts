import { Injectable, Logger } from '@nestjs/common';
import { AppConfig } from '../config/app-config.service';

/** One Google review, exactly as Google provides it (fields Google omits stay null). */
export interface GoogleReview {
  authorName: string | null;
  /** Link to the reviewer's Google Maps profile (required attribution). */
  authorUri: string | null;
  authorPhotoUri: string | null;
  rating: number | null;
  text: string | null;
  /** Google's own wording, e.g. "2 weeks ago". */
  relativeTime: string | null;
  publishTime: string | null;
  /** Link to this review on Google Maps. */
  reviewUri: string | null;
}

export interface GoogleReviewsResult {
  /** ok = live data · not_configured = API key / Place ID not set · unavailable = Google could not be reached */
  status: 'ok' | 'not_configured' | 'unavailable';
  place: {
    name: string | null;
    address: string | null;
    rating: number | null;
    userRatingCount: number | null;
    googleMapsUri: string | null;
  } | null;
  reviews: GoogleReview[];
  fetchedAt: string | null;
}

// Shapes of the parts of the Places API (New) response we read.
interface PlacesReview {
  rating?: number;
  text?: { text?: string };
  originalText?: { text?: string };
  relativePublishTimeDescription?: string;
  publishTime?: string;
  googleMapsUri?: string;
  authorAttribution?: { displayName?: string; uri?: string; photoUri?: string };
}
interface PlacesDetails {
  displayName?: { text?: string };
  formattedAddress?: string;
  rating?: number;
  userRatingCount?: number;
  googleMapsUri?: string;
  reviews?: PlacesReview[];
}

const PLACES_ENDPOINT = 'https://places.googleapis.com/v1/places/';
const FIELD_MASK = 'displayName,formattedAddress,rating,userRatingCount,googleMapsUri,reviews';
const REQUEST_TIMEOUT_MS = 8_000;
/** After a failed request, wait this long before asking Google again (protects quota and the page). */
const RETRY_AFTER_FAILURE_MS = 5 * 60_000;
/** If Google is down, keep showing the last good result for at most this long. */
const MAX_STALE_MS = 24 * 60 * 60_000;

/**
 * Reads the salon's public Google reviews from the Places API (New) — server side only, so the API key
 * never reaches the browser. Results are kept in memory (not in the database) for a short time, so
 * visitors don't each trigger a Google request. Google returns at most 5 reviews per place.
 */
@Injectable()
export class GoogleReviewsService {
  private readonly logger = new Logger(GoogleReviewsService.name);
  private cache: { result: GoogleReviewsResult; expiresAt: number; storedAt: number } | null = null;
  private inFlight: Promise<GoogleReviewsResult> | null = null;
  private retryNotBefore = 0;

  constructor(private readonly config: AppConfig) {}

  async getReviews(): Promise<GoogleReviewsResult> {
    const settings = this.config.googleReviews;
    if (!settings) return { status: 'not_configured', place: null, reviews: [], fetchedAt: null };

    const now = Date.now();
    if (this.cache && now < this.cache.expiresAt) return this.cache.result;
    if (now < this.retryNotBefore) return this.staleOrUnavailable(now);

    // Many visitors at once share a single Google request.
    this.inFlight ??= this.fetchFromGoogle(settings.apiKey, settings.placeId, settings.cacheMinutes).finally(() => {
      this.inFlight = null;
    });
    return this.inFlight;
  }

  private async fetchFromGoogle(apiKey: string, placeId: string, cacheMinutes: number): Promise<GoogleReviewsResult> {
    const now = Date.now();
    try {
      const response = await fetch(`${PLACES_ENDPOINT}${encodeURIComponent(placeId)}?languageCode=en`, {
        headers: { 'X-Goog-Api-Key': apiKey, 'X-Goog-FieldMask': FIELD_MASK },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
      if (!response.ok) {
        // Google's error message never contains the key; log it to help fix setup problems.
        const body = (await response.json().catch(() => null)) as { error?: { status?: string; message?: string } } | null;
        throw new Error(`Places API ${response.status} ${body?.error?.status ?? ''}: ${body?.error?.message ?? 'no details'}`);
      }
      const details = (await response.json()) as PlacesDetails;
      const result = this.toResult(details);
      this.cache = { result, storedAt: now, expiresAt: now + cacheMinutes * 60_000 };
      this.retryNotBefore = 0;
      return result;
    } catch (error) {
      this.logger.warn(`Could not load Google reviews: ${error instanceof Error ? error.message : String(error)}`);
      this.retryNotBefore = now + RETRY_AFTER_FAILURE_MS;
      return this.staleOrUnavailable(now);
    }
  }

  private staleOrUnavailable(now: number): GoogleReviewsResult {
    if (this.cache && now - this.cache.storedAt < MAX_STALE_MS) return this.cache.result;
    return { status: 'unavailable', place: null, reviews: [], fetchedAt: null };
  }

  private toResult(details: PlacesDetails): GoogleReviewsResult {
    const reviews = (details.reviews ?? [])
      .map<GoogleReview>((review) => ({
        authorName: review.authorAttribution?.displayName?.trim() || null,
        authorUri: review.authorAttribution?.uri || null,
        authorPhotoUri: review.authorAttribution?.photoUri || null,
        rating: typeof review.rating === 'number' ? review.rating : null,
        text: (review.text?.text ?? review.originalText?.text)?.trim() || null,
        relativeTime: review.relativePublishTimeDescription || null,
        publishTime: review.publishTime || null,
        reviewUri: review.googleMapsUri || null,
      }))
      // Only reviews with written feedback are shown as quotes.
      .filter((review) => review.text);

    return {
      status: 'ok',
      place: {
        name: details.displayName?.text ?? null,
        address: details.formattedAddress ?? null,
        rating: typeof details.rating === 'number' ? details.rating : null,
        userRatingCount: typeof details.userRatingCount === 'number' ? details.userRatingCount : null,
        googleMapsUri: details.googleMapsUri ?? null,
      },
      reviews,
      fetchedAt: new Date().toISOString(),
    };
  }
}
