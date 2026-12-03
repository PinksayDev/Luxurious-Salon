import { z } from "zod";
import type { Review } from "@/lib/generated/prisma/client";
import type { GoogleReviewsData } from "@/types/content";
import { db } from "./db";
import { dateOnlyToDate, dateToDateOnly, isValidDateOnly } from "./dates";
import { HttpError } from "./http";

// Google reviews entered by hand in the admin panel, and the Google rating summary shown above them.
// The website shows them in the Google-style reviews section (components/site/Testimonials.tsx).

const DATE_TEXT = /^\d{4}-\d{2}-\d{2}$/;
const emptyToNull = (value: unknown) => (typeof value === "string" && value.trim() === "" ? null : value);
const httpsUrl = (label: string) =>
  z.preprocess(
    emptyToNull,
    z.url({ protocol: /^https$/, error: `${label} must be a full https:// link.` }).max(1000).nullable().optional(),
  );

export const reviewSchema = z.strictObject({
  authorName: z.string().trim().min(1, { error: "Please enter the reviewer's name." }).max(120),
  rating: z.coerce.number().int({ error: "Choose 1 to 5 stars." }).min(1, { error: "Choose 1 to 5 stars." }).max(5, { error: "Choose 1 to 5 stars." }),
  text: z.string().trim().min(1, { error: "Please paste the review text." }).max(4000, { error: "Keep the review under 4000 characters." }),
  reviewDate: z.preprocess(emptyToNull, z.string().regex(DATE_TEXT, { error: "Choose a valid date." }).nullable().optional()),
  photoUrl: httpsUrl("Photo link"),
  isVisible: z.boolean().optional(),
  sortOrder: z.coerce.number().int().min(0).max(10_000).optional(),
});

export const updateReviewSchema = reviewSchema.partial();

export const reviewSettingsSchema = z.strictObject({
  rating: z.preprocess(
    emptyToNull,
    z.coerce.number({ error: "Rating must be a number like 4.8." }).min(1, { error: "Rating must be between 1 and 5." }).max(5, { error: "Rating must be between 1 and 5." }).nullable(),
  ),
  totalReviews: z.preprocess(
    emptyToNull,
    z.coerce.number({ error: "Enter a whole number." }).int({ error: "Enter a whole number." }).min(0).max(1_000_000).nullable(),
  ),
  googleMapsUrl: httpsUrl("Google Maps link"),
  writeReviewUrl: httpsUrl("Review link"),
});

const SETTING_KEYS = {
  rating: "reviews.rating",
  totalReviews: "reviews.totalReviews",
  googleMapsUrl: "reviews.googleMapsUrl",
  writeReviewUrl: "reviews.writeReviewUrl",
} as const;

function toAdminReview(review: Review) {
  return {
    id: review.id,
    authorName: review.authorName,
    rating: review.rating,
    text: review.text,
    reviewDate: review.reviewDate ? dateToDateOnly(review.reviewDate) : null,
    photoUrl: review.photoUrl,
    isVisible: review.isVisible,
    sortOrder: review.sortOrder,
    createdAt: review.createdAt,
    updatedAt: review.updatedAt,
  };
}

const ORDER = [{ sortOrder: "asc" as const }, { reviewDate: "desc" as const }, { createdAt: "desc" as const }];

export async function listAllReviews() {
  return (await db().review.findMany({ orderBy: ORDER })).map(toAdminReview);
}

export async function createReview(input: z.infer<typeof reviewSchema>) {
  const date = checkDate(input.reviewDate);
  const sortOrder = input.sortOrder ?? (await db().review.count());
  const review = await db().review.create({
    data: {
      authorName: input.authorName,
      rating: input.rating,
      text: input.text,
      reviewDate: date,
      photoUrl: input.photoUrl ?? null,
      isVisible: input.isVisible ?? true,
      sortOrder,
    },
  });
  return toAdminReview(review);
}

export async function updateReview(id: string, input: z.infer<typeof updateReviewSchema>) {
  await findReview(id);
  const review = await db().review.update({
    where: { id },
    data: {
      ...(input.authorName !== undefined ? { authorName: input.authorName } : {}),
      ...(input.rating !== undefined ? { rating: input.rating } : {}),
      ...(input.text !== undefined ? { text: input.text } : {}),
      ...(input.reviewDate !== undefined ? { reviewDate: checkDate(input.reviewDate) } : {}),
      ...(input.photoUrl !== undefined ? { photoUrl: input.photoUrl } : {}),
      ...(input.isVisible !== undefined ? { isVisible: input.isVisible } : {}),
      ...(input.sortOrder !== undefined ? { sortOrder: input.sortOrder } : {}),
    },
  });
  return toAdminReview(review);
}

export async function deleteReview(id: string) {
  await findReview(id);
  await db().review.delete({ where: { id } });
  return { deleted: true };
}

export async function getReviewSettings() {
  const rows = await db().siteSetting.findMany({ where: { key: { in: Object.values(SETTING_KEYS) } } });
  const value = (key: string) => rows.find((row) => row.key === key)?.value ?? null;
  const number = (key: string) => {
    const text = value(key);
    return text === null || text === "" || Number.isNaN(Number(text)) ? null : Number(text);
  };
  return {
    rating: number(SETTING_KEYS.rating),
    totalReviews: number(SETTING_KEYS.totalReviews),
    googleMapsUrl: value(SETTING_KEYS.googleMapsUrl),
    writeReviewUrl: value(SETTING_KEYS.writeReviewUrl),
  };
}

export async function updateReviewSettings(input: z.infer<typeof reviewSettingsSchema>) {
  const prisma = db();
  const entries: [string, string | number | null | undefined][] = [
    [SETTING_KEYS.rating, input.rating],
    [SETTING_KEYS.totalReviews, input.totalReviews],
    [SETTING_KEYS.googleMapsUrl, input.googleMapsUrl],
    [SETTING_KEYS.writeReviewUrl, input.writeReviewUrl],
  ];
  await prisma.$transaction(
    entries.map(([key, value]) =>
      value === null || value === undefined
        ? prisma.siteSetting.deleteMany({ where: { key } })
        : prisma.siteSetting.upsert({ where: { key }, create: { key, value: String(value) }, update: { value: String(value) } }),
    ),
  );
  return getReviewSettings();
}

/** The visible reviews, in the same shape as live Google reviews, for the website. */
export async function getPublishedReviews(): Promise<GoogleReviewsData> {
  const [reviews, summary] = await Promise.all([
    db().review.findMany({ where: { isVisible: true }, orderBy: ORDER }),
    getReviewSettings(),
  ]);
  const average = reviews.length ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length : null;
  const now = new Date();

  return {
    status: reviews.length ? "ok" : "not_configured",
    place: {
      name: "Luxurious Looks Salon",
      address: null,
      rating: summary.rating ?? (average !== null ? Math.round(average * 10) / 10 : null),
      userRatingCount: summary.totalReviews ?? reviews.length,
      googleMapsUri: summary.googleMapsUrl,
    },
    writeReviewUri: summary.writeReviewUrl ?? summary.googleMapsUrl,
    reviews: reviews.map((review) => ({
      authorName: review.authorName,
      authorUri: null,
      authorPhotoUri: review.photoUrl,
      rating: review.rating,
      text: review.text,
      relativeTime: review.reviewDate ? relativeTime(review.reviewDate, now) : null,
      publishTime: review.reviewDate ? dateToDateOnly(review.reviewDate) : null,
      reviewUri: null,
    })),
    fetchedAt: null,
  };
}

async function findReview(id: string) {
  const review = await db().review.findUnique({ where: { id } });
  if (!review) throw new HttpError(404, "Review not found.");
  return review;
}

function checkDate(value: string | null | undefined): Date | null {
  if (!value) return null;
  if (!isValidDateOnly(value)) throw new HttpError(400, "Choose a valid date.", { reviewDate: ["Choose a valid date."] });
  return dateOnlyToDate(value);
}

const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

/** "2 weeks ago", "a month ago"… like Google shows it. */
function relativeTime(date: Date, now: Date): string {
  const days = Math.max(0, Math.floor((now.getTime() - date.getTime()) / 86_400_000));
  if (days < 1) return "today";
  if (days < 7) return rtf.format(-days, "day");
  if (days < 30) return Math.floor(days / 7) === 1 ? "a week ago" : rtf.format(-Math.floor(days / 7), "week");
  if (days < 365) return Math.floor(days / 30) === 1 ? "a month ago" : rtf.format(-Math.floor(days / 30), "month");
  return Math.floor(days / 365) === 1 ? "a year ago" : rtf.format(-Math.floor(days / 365), "year");
}
