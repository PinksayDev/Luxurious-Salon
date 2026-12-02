import type { AppointmentStatus } from "@/lib/generated/prisma/client";

export const INITIAL_ADMIN_SETUP_LOCK_KEY = 2_026_112_401;

/** Booking time slots — must match the options in the website's booking form. */
export const TIME_SLOTS = [
  "Morning (10am – 12pm)",
  "Midday (12pm – 3pm)",
  "Afternoon (3pm – 6pm)",
  "Evening (6pm – 8pm)",
] as const;

/** How far ahead guests may request a date. */
export const MAX_BOOKING_DAYS_AHEAD = 180;

/** Which status changes the admin may make. Completed is final; a cancelled booking can be reopened. */
export const STATUS_TRANSITIONS: Record<AppointmentStatus, AppointmentStatus[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["COMPLETED", "CANCELLED"],
  COMPLETED: [],
  CANCELLED: ["PENDING"],
};

/** Name of the admin login cookie (unchanged, so existing logins keep working). */
export const SESSION_COOKIE = "ll_session";

/** Header the admin panel sends with every change, to block cross-site request forgery. */
export const CSRF_HEADER = "x-csrf-token";

/** Image hosts the website is allowed to display (matches next.config.ts). */
export const ALLOWED_IMAGE_HOSTS = ["images.unsplash.com", "res.cloudinary.com"];

/** Uploaded photos: maximum size and accepted formats. */
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
export const ALLOWED_IMAGE_FORMATS = ["jpg", "jpeg", "png", "webp"] as const;
